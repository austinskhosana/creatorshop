import { useMemo, useSyncExternalStore } from "react";
import type { AccessMonths, BrandShop, Pitch, PriceTier } from "@/lib/data/brand-schema";
import type { CartItem, CreatorProfile, CreatorState, Shop, ShopDraft } from "@/lib/data/schema";
import { formatAccess, getListingOffers, listingGoal } from "@/lib/listings/offers";
import { CREATOR, CREATOR_SHOPS } from "@/lib/mock-creator";
import { GENIE_INDEX, toBrandKey } from "@/lib/mock-genie-index";
import { MOCK_LISTINGS } from "@/lib/mock-listings";
import { brandStore, useBrandState } from "@/lib/store/brand-store";
import { withBrandSide } from "@/lib/store/deals";
import { getCatalog, resolveOffer, useCatalog, type ResolvedOffer } from "@/lib/store/catalog";

/**
 * The signed-in creator's profile, cart, wishes and shops — a stand-in for their Supabase rows.
 *
 * It persists to localStorage so the shell behaves like a real app across reloads, except the sample
 * shops, which start over (see withFreshSamples). Every write
 * goes through one of the `creatorStore` actions below; when Supabase lands, each action becomes
 * an insert/update/delete on the matching table and the hooks keep their shape.
 */

const STORAGE_KEY = "creatorshop:creator-state";

function seedCartItem(listingSlug: string, addedAt: string): CartItem {
  const listing = MOCK_LISTINGS.find((item) => item.slug === listingSlug);
  const offerId = listing ? getListingOffers(listing)[0].id : "";
  return { listingSlug, offerId, addedAt };
}

const SEED_PROFILE: CreatorProfile = {
  displayName: CREATOR.name,
  username: CREATOR.handle.replace(/^@/, ""),
  avatar: CREATOR.avatar,
  bio: CREATOR.bio,
  niches: CREATOR.niches,
  coverId: "shader",
  coverImage: null,
  coverImageName: null,
  socials: { Instagram: "jordanmakes", TikTok: "jordanmakes", YouTube: "jordanmakes", X: "" },
  showEarnings: true,
  showLocation: true,
  discoverable: true,
};

/** Fictional starting data so a fresh browser shows a lived-in account. */
export const SEED_STATE: CreatorState = {
  version: 3,
  profile: SEED_PROFILE,
  cart: [seedCartItem("cursor", "2026-09-30T10:00:00.000Z"), seedCartItem("higgsfield", "2026-09-30T10:05:00.000Z")],
  wishes: [{ brandKey: "capcut", brandName: "CapCut", website: "capcut.com", wishedAt: "2026-09-27T08:00:00.000Z" }],
  shops: CREATOR_SHOPS,
};

let state: CreatorState = SEED_STATE;
let loaded = false;
const listeners = new Set<() => void>();

/** Sample avatars that have since been removed from `public/`. */
const RETIRED_AVATARS = ["/creators/meng-to.png"];

/** Saved profile fields over the sample ones, so fields added since it was saved get a value. */
function withSeedProfile(profile: Partial<CreatorProfile> | undefined): CreatorProfile {
  const merged = { ...SEED_PROFILE, ...profile };
  return RETIRED_AVATARS.includes(merged.avatar) ? { ...merged, avatar: SEED_PROFILE.avatar } : merged;
}

/**
 * The sample shops go back to where they started on every page load, so each one always shows its
 * step, starting with sending a first draft. Shops the creator checked out themselves are kept.
 */
function withFreshSamples(current: CreatorState): CreatorState {
  const own = current.shops.filter((shop) => !CREATOR_SHOPS.some((sample) => sample.id === shop.id));
  return { ...current, shops: [...own, ...CREATOR_SHOPS] };
}

function parse(raw: string | null): CreatorState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as
      | CreatorState
      | (Pick<CreatorState, "cart" | "shops"> & { version: 1 | 2; profile?: CreatorProfile });
    if (parsed?.version === SEED_STATE.version) return { ...parsed, profile: withSeedProfile(parsed.profile) };
    // v1 predates the profile and v2 had saved listings instead of wishes: keep the cart and shops.
    if (parsed?.version === 1 || parsed?.version === 2) {
      return { version: 3, profile: withSeedProfile(parsed.profile), cart: parsed.cart, shops: parsed.shops, wishes: SEED_STATE.wishes };
    }
    return null;
  } catch {
    return null;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = withFreshSamples(parse(window.localStorage.getItem(STORAGE_KEY)) ?? SEED_STATE);
  } catch {
    // Storage can be blocked (private mode, sandboxed previews). The seed still works in memory.
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function commit(next: CreatorState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // See load(): stay in memory.
  }
  notify();
}

/** Keeps other tabs in step when one of them writes. */
function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  state = parse(event.newValue) ?? SEED_STATE;
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

/** The server always renders the seed; React swaps in the stored state right after hydration. */
function getServerSnapshot() {
  return SEED_STATE;
}

function update(recipe: (current: CreatorState) => CreatorState) {
  commit(recipe(getSnapshot()));
}

const now = () => new Date().toISOString();

function patchShop(shopId: string, patch: (shop: Shop) => Partial<Shop>) {
  update((current) => ({ ...current, shops: current.shops.map((shop) => (shop.id === shopId ? { ...shop, ...patch(shop) } : shop)) }));
}

export type ProofOfPost = Pick<BrandShop, "proofUrl" | "proofScreenshot">;

const brandOf = (shopId: string) => getSnapshot().shops.find((shop) => shop.id === shopId)?.brandSlug;

export const creatorStore = {
  updateProfile(patch: Partial<CreatorProfile>) {
    update((current) => ({ ...current, profile: { ...current.profile, ...patch } }));
  },

  /** Adds a listing, or swaps the chosen offer if it's already in the cart. */
  addToCart(listingSlug: string, offerId: string) {
    update((current) => {
      const existing = current.cart.find((item) => item.listingSlug === listingSlug);
      const cart = existing
        ? current.cart.map((item) => (item.listingSlug === listingSlug ? { ...item, offerId } : item))
        : [...current.cart, { listingSlug, offerId, addedAt: now() }];
      return { ...current, cart };
    });
  },

  removeFromCart(listingSlug: string) {
    update((current) => ({ ...current, cart: current.cart.filter((item) => item.listingSlug !== listingSlug) }));
  },

  clearCart() {
    update((current) => ({ ...current, cart: [] }));
  },

  /** Adds the creator's wish for a brand. Wishing twice for the same brand is a no-op. */
  makeWish(brandName: string, website?: string) {
    const brandKey = toBrandKey(brandName);
    if (!brandKey) return;
    update((current) => {
      if (current.wishes.some((wish) => wish.brandKey === brandKey)) return current;
      return { ...current, wishes: [...current.wishes, { brandKey, brandName: brandName.trim(), website, wishedAt: now() }] };
    });
  },

  withdrawWish(brandKey: string) {
    update((current) => ({ ...current, wishes: current.wishes.filter((wish) => wish.brandKey !== brandKey) }));
  },

  /** Turns every cart item into a pending shop, sends each brand its request, and empties the cart. Returns the new shops. */
  checkout(): Shop[] {
    const current = getSnapshot();
    const createdAt = now();
    const catalog = getCatalog();
    const requests: { brandSlug: string; pitch: Pitch }[] = [];
    const placed = current.cart.flatMap((item): Shop[] => {
      const resolved = resolveOffer(catalog, item.listingSlug, item.offerId);
      if (!resolved) return [];
      const { listing, offer } = resolved;
      const id = crypto.randomUUID();
      if (listing.brandSlug && listing.productId) {
        const tier: PriceTier = { id: offer.id, name: offer.label, months: offer.months as AccessMonths, retailValue: offer.retailValue };
        requests.push({ brandSlug: listing.brandSlug, pitch: { id, productId: listing.productId, tierId: tier.id, tier, shopperId: CREATOR.id, status: "pending", createdAt } });
      }
      return [{
        id,
        listingSlug: listing.slug,
        offerId: offer.id,
        brandSlug: listing.brandSlug,
        state: "pending",
        product: listing.title,
        brand: listing.brandName,
        description: listing.description,
        brief: listingGoal(listing) || undefined,
        tier: offer.label,
        value: offer.retailValue,
        access: formatAccess(offer.months),
        createdAt,
      }];
    });
    commit({ ...current, cart: [], shops: [...placed, ...current.shops] });
    for (const { brandSlug, pitch } of requests) brandStore.receivePitch(brandSlug, pitch);
    return placed;
  },

  /** Sends a draft to the brand. It can be sent again after the brand asks for changes. */
  sendDraft(shopId: string, draft: Omit<ShopDraft, "sentAt">) {
    const sent = { ...draft, sentAt: now() };
    patchShop(shopId, () => ({ state: "draft", draft: sent, brandNote: undefined }));
    const brandSlug = brandOf(shopId);
    if (brandSlug) brandStore.receiveDraft(brandSlug, shopId, sent);
  },

  /** Sends the live post for the brand to confirm. Stories have no link, so they send a screenshot. */
  sendProof(shopId: string, { proofUrl, proofScreenshot }: ProofOfPost) {
    patchShop(shopId, () => ({ state: "posted", proofUrl, brandNote: undefined }));
    const brandSlug = brandOf(shopId);
    if (brandSlug) brandStore.receiveProof(brandSlug, shopId, { proofUrl, proofScreenshot });
  },

  /** Puts the seed data back — handy while prototyping. */
  reset() {
    commit(SEED_STATE);
  },
};

function useCreatorState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** A cart item joined with the catalog rows it points at. */
export interface CartLine extends ResolvedOffer {
  item: CartItem;
}

export function useCart() {
  const { cart } = useCreatorState();
  const catalog = useCatalog();
  const lines = useMemo(
    () =>
      cart.flatMap((item): CartLine[] => {
        const resolved = resolveOffer(catalog, item.listingSlug, item.offerId);
        return resolved ? [{ item, ...resolved }] : [];
      }),
    [cart, catalog],
  );
  const total = lines.reduce((sum, line) => sum + line.offer.retailValue, 0);
  return { lines, total, count: lines.length };
}

/** The cart item for one listing, if it's in the cart. */
export function useCartItem(listingSlug: string) {
  const { cart } = useCreatorState();
  return cart.find((item) => item.listingSlug === listingSlug);
}

/** One brand on the Genie Index, and whether this creator has wished for it. */
export interface GenieIndexRow {
  brandKey: string;
  brandName: string;
  website?: string;
  description?: string;
  category?: string;
  wished: boolean;
}

/** The Genie Index: brands the creator added themselves first (newest first), then the curated list. */
export function useGenieIndex() {
  const { wishes } = useCreatorState();
  return useMemo(() => {
    const wished = new Set(wishes.map((wish) => wish.brandKey));
    const curated = new Set(GENIE_INDEX.map((entry) => entry.brandKey));
    const added: GenieIndexRow[] = wishes
      .filter((wish) => !curated.has(wish.brandKey))
      .reverse()
      .map((wish) => ({ brandKey: wish.brandKey, brandName: wish.brandName, website: wish.website, wished: true }));
    return [...added, ...GENIE_INDEX.map((entry) => ({ ...entry, wished: wished.has(entry.brandKey) }))];
  }, [wishes]);
}

export function useProfile() {
  return useCreatorState().profile;
}

/** The creator's shops, each where its brand has it (see `deals`). */
export function useShops() {
  const { shops } = useCreatorState();
  const brands = useBrandState();
  return useMemo(() => shops.map((shop) => withBrandSide(shop, brands)), [shops, brands]);
}

const subscribeNever = () => () => {};

/**
 * One shop by id. `ready` stays false until the client has read storage, so a shop created in this
 * browser isn't mistaken for a missing one during the server-rendered first pass.
 */
export function useShop(shopId: string) {
  const shops = useShops();
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  return { ready, shop: shops.find((shop) => shop.id === shopId) };
}
