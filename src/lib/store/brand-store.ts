import { useMemo, useSyncExternalStore } from "react";
import type { BrandAccount, BrandShop, BrandState, CreatorInvite, Pitch, ProductPage, ProductPageStatus, Storefront } from "@/lib/data/brand-schema";
import type { ShopDraft } from "@/lib/data/schema";
import { DEMO_ACCOUNT, DEMO_PITCHES, DEMO_PRODUCTS, DEMO_SHOPS } from "@/lib/mock-brand";
import { MOCK_LISTINGS } from "@/lib/mock-listings";
import { tierPlatform } from "@/lib/brand-format";
import { logUpdate } from "@/lib/deal-updates";

/**
 * The signed-in brand's account, product pages, pitches and shops — a stand-in for their Supabase
 * rows, built the same way as `creator-store`: localStorage-backed, every write through a
 * `brandStore` action, hooks that keep their shape when the backend lands.
 *
 * Signed out is `account: null`. The brand landing page is the only way in: "Sign in" loads the
 * lived-in demo merchant, "Get started" creates an empty one.
 */

const STORAGE_KEY = "creatorshop:brand-state";
const DAY = 24 * 60 * 60 * 1000;

const SIGNED_OUT: BrandState = { version: 1, account: null, products: [], pitches: [], shops: [], invites: [] };

export const DEMO_STATE: BrandState = { version: 1, account: DEMO_ACCOUNT, products: DEMO_PRODUCTS, pitches: DEMO_PITCHES, shops: DEMO_SHOPS, invites: [] };

let state: BrandState = SIGNED_OUT;
let loaded = false;
const listeners = new Set<() => void>();

/** A product page runs on one platform: tiers on any other platform than the first are dropped. */
function onePlatform<Tier extends { name: string }>(tiers: Tier[]): Tier[] {
  if (tiers.length === 0) return tiers;
  const platform = tierPlatform(tiers[0].name);
  return tiers.filter((tier) => tierPlatform(tier.name) === platform);
}

/** A slug nothing else in the shop uses, since every product shares `/software/{slug}`. */
function freeSlug(base: string, taken: string[]) {
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const SAMPLE_SLUGS = MOCK_LISTINGS.map((listing) => listing.slug);

/**
 * Brings pages saved by an older version up to date. They could mix platforms: demo pages take the
 * current demo tiers, anything else keeps the tiers on its first platform. The goal used to be part
 * of the description, so demo pages take both again. Slugs were only unique within one brand.
 */
function migrateProduct(product: ProductPage): ProductPage {
  const demo = DEMO_PRODUCTS.find((item) => item.id === product.id);
  const mixed = onePlatform(product.tiers).length !== product.tiers.length;
  return {
    ...product,
    slug: freeSlug(product.slug, SAMPLE_SLUGS),
    ...(mixed ? { tiers: demo ? demo.tiers : onePlatform(product.tiers) } : {}),
    ...(demo && product.goal === undefined ? { description: demo.description, goal: demo.goal } : {}),
  };
}

/**
 * Draft review arrived after v1 shipped. A shop whose proof was sent back used to return to
 * `approved`; that now means "no draft yet", so it moves to `ready`.
 */
function migrateShop(shop: BrandShop): BrandShop {
  return shop.state === "approved" && shop.proofDeclineReason ? { ...shop, state: "ready" } : shop;
}

/**
 * The demo merchant's sample shops go back to where they started on every page load, so there's
 * always a draft to review. Shops made by approving a shopper are kept.
 */
function withFreshSamples(saved: BrandState): BrandState {
  if (saved.account?.slug !== DEMO_ACCOUNT.slug) return saved;
  const without = <Row extends { id: string }>(rows: Row[], others: Row[]) => rows.filter((row) => !others.some((item) => item.id === row.id));
  // Pitches added to the samples since this was saved come along, as the shops point at them.
  return { ...saved, shops: [...without(saved.shops, DEMO_SHOPS), ...DEMO_SHOPS], pitches: [...saved.pitches, ...without(DEMO_PITCHES, saved.pitches)] };
}

function parse(raw: string | null): BrandState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as BrandState;
    // Invites arrived after v1 shipped; older saved states simply have none yet.
    return parsed?.version === 1 ? { ...parsed, invites: parsed.invites ?? [], products: parsed.products.map(migrateProduct), shops: parsed.shops.map(migrateShop), others: parsed.others ?? [] } : null;
  } catch {
    return null;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = withFreshSamples(parse(window.localStorage.getItem(STORAGE_KEY)) ?? SIGNED_OUT);
  } catch {
    // Storage can be blocked (private mode, sandboxed previews). Stay in memory.
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function commit(next: BrandState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // See load().
  }
  notify();
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  state = parse(event.newValue) ?? SIGNED_OUT;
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

function getServerSnapshot() {
  return SIGNED_OUT;
}

function update(recipe: (current: BrandState) => BrandState) {
  commit(recipe(getSnapshot()));
}

const now = () => new Date().toISOString();
const addDays = (iso: string, days: number) => new Date(new Date(iso).getTime() + days * DAY).toISOString();
const addMonths = (iso: string, months: number) => {
  const date = new Date(iso);
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
};

/** Changes a shop only while it's still in the state the action expects. */
function patchShop(shopId: string, from: BrandShop["state"], patch: (shop: BrandShop) => Partial<BrandShop>) {
  update((current) => ({ ...current, shops: current.shops.map((shop) => (shop.id === shopId && shop.state === from ? { ...shop, ...patch(shop) } : shop)) }));
}

/** Shops that hold a stock slot. A creator withdrawing after approval gives the slot back. */
function usedStock(current: Pick<BrandState, "shops">, productId: string) {
  return current.shops.filter((shop) => shop.productId === productId && shop.state !== "incomplete").length;
}

/** Creator spots left on a product page. */
export function remainingStock(product: ProductPage, shops: BrandShop[]) {
  return Math.max(0, product.stock - usedStock({ shops }, product.id));
}

/** Every storefront except the given brand's, with whoever is signed in put away among them. */
function storefrontsBesides(current: BrandState, brandSlug?: string): Storefront[] {
  const { account, products, pitches, shops, invites, others = [] } = current;
  const all = account ? [{ account, products, pitches, shops, invites }, ...others.filter((store) => store.account.slug !== account.slug)] : others;
  return all.filter((store) => store.account.slug !== brandSlug);
}

const DEMO_STOREFRONT: Storefront = { account: DEMO_ACCOUNT, products: DEMO_PRODUCTS, pitches: DEMO_PITCHES, shops: DEMO_SHOPS, invites: [] };

/** Every storefront in this browser. The sample merchant's is always open, signed in or not. */
export function storefronts(current: BrandState): Storefront[] {
  const open = storefrontsBesides(current);
  return open.some((store) => store.account.slug === DEMO_ACCOUNT.slug) ? open : [...open, DEMO_STOREFRONT];
}

/** Changes one brand's rows, whether or not that brand is the one signed in. For what creators do on their side. */
function updateStorefront(brandSlug: string, recipe: (store: Storefront) => Partial<Storefront>) {
  update((current) => {
    if (current.account?.slug === brandSlug) return { ...current, ...recipe({ ...current, account: current.account }) };
    const store = storefronts(current).find((item) => item.account.slug === brandSlug);
    return store ? { ...current, others: [...(current.others ?? []).filter((item) => item !== store), { ...store, ...recipe(store) }] } : current;
  });
}

/** Changes the shop a creator's deal became, while it's still in the state the action expects. */
function patchDeal(brandSlug: string, pitchId: string, from: BrandShop["state"], patch: Partial<BrandShop>) {
  updateStorefront(brandSlug, (store) => ({ shops: store.shops.map((shop) => (shop.pitchId === pitchId && shop.state === from ? { ...shop, ...patch } : shop)) }));
}

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function domainOf(value: string) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];
}

/** v1 verification: the work email's domain matches the website's. */
export function emailMatchesWebsite(email: string, website: string) {
  const emailDomain = email.split("@")[1]?.trim().toLowerCase();
  return Boolean(emailDomain) && emailDomain === domainOf(website);
}

export type OutreachSettings = Pick<BrandAccount, "introMessage" | "autoSendInvites" | "defaultInviteProductId">;

export type ProductDraft = Omit<ProductPage, "id" | "slug" | "status" | "createdAt" | "pausedFrom" | "pausedForBilling">;

export const brandStore = {
  getState: getSnapshot,

  /**
   * Opens the brand that signed up with this email. Any other email gets the sample merchant, back
   * where it started, along with products added to it and what creators have sent it since.
   */
  signIn(email: string) {
    const current = getSnapshot();
    const known = storefronts(current).find((store) => store.account.workEmail.toLowerCase() === email.trim().toLowerCase());
    if (known && known.account.slug !== DEMO_ACCOUNT.slug) {
      commit({ version: 1, ...known, others: storefrontsBesides(current, known.account.slug) });
      return;
    }
    const saved = storefronts(current).find((store) => store.account.slug === DEMO_ACCOUNT.slug)!;
    const own = <Row extends { id: string }>(rows: Row[], samples: Row[]) => rows.filter((row) => !samples.some((sample) => sample.id === row.id));
    commit({
      ...DEMO_STATE,
      products: [...own(saved.products, DEMO_PRODUCTS), ...DEMO_PRODUCTS],
      pitches: [...DEMO_PITCHES, ...own(saved.pitches, DEMO_PITCHES)],
      // Approving a sample shopper makes a shop, which goes back with them.
      shops: [...own(saved.shops, DEMO_SHOPS).filter((shop) => !DEMO_PITCHES.some((pitch) => pitch.id === shop.pitchId)), ...DEMO_SHOPS],
      others: storefrontsBesides(current, DEMO_ACCOUNT.slug),
    });
  },

  /** A brand-new merchant: their account, nothing listed yet. */
  signUp(account: BrandAccount) {
    commit({ ...SIGNED_OUT, account, others: storefrontsBesides(getSnapshot(), account.slug) });
  },

  /** The brand's products stay in the shop. */
  signOut() {
    commit({ ...SIGNED_OUT, others: storefrontsBesides(getSnapshot()) });
  },

  updateAccount(patch: Partial<BrandAccount>) {
    update((current) => (current.account ? { ...current, account: { ...current.account, ...patch } } : current));
  },

  /**
   * Starting or ending the subscription. Lapsing pauses every live page; resubscribing restores
   * them exactly as they were. Nothing is deleted either way.
   */
  setSubscription(subscription: BrandAccount["subscription"]) {
    update((current) => {
      if (!current.account) return current;
      const products = current.products.map((product): ProductPage => {
        if (subscription === "paused" && product.status !== "paused" && product.status !== "draft" && product.status !== "closed") {
          return { ...product, status: "paused", pausedFrom: product.status, pausedForBilling: true };
        }
        if (subscription === "active" && product.status === "paused" && product.pausedForBilling) {
          return { ...product, status: product.pausedFrom ?? "live", pausedFrom: undefined, pausedForBilling: undefined };
        }
        return product;
      });
      return { ...current, account: { ...current.account, subscription }, products };
    });
  },

  /** Creates or edits a product page. Editing never touches approved shops — their terms were copied at approval. */
  saveProduct(input: ProductDraft, options: { id?: string; publish: boolean }): ProductPage {
    const draft = { ...input, tiers: onePlatform(input.tiers) };
    const current = getSnapshot();
    const existing = options.id ? current.products.find((product) => product.id === options.id) : undefined;
    const taken = [...current.products, ...(current.others ?? []).flatMap((store) => store.products), ...DEMO_PRODUCTS].filter((product) => product.id !== existing?.id);
    // Once a page has been published its link is out there, so renaming it keeps the slug.
    const slug = existing && existing.status !== "draft" ? existing.slug : freeSlug(slugify(draft.name) || "product", [...SAMPLE_SLUGS, ...taken.map((product) => product.slug)]);

    const status: ProductPageStatus = options.publish
      ? usedStock(current, existing?.id ?? "") >= draft.stock && existing ? "sold_out" : "live"
      : existing?.status ?? "draft";
    const product: ProductPage = existing
      ? { ...existing, ...draft, slug, status }
      : { ...draft, id: crypto.randomUUID(), slug, status, createdAt: now() };

    const products = existing ? current.products.map((item) => (item.id === product.id ? product : item)) : [product, ...current.products];
    commit({ ...current, products });
    return product;
  },

  pauseProduct(id: string) {
    update((current) => ({
      ...current,
      products: current.products.map((product) =>
        product.id === id && product.status !== "paused" ? { ...product, status: "paused", pausedFrom: product.status } : product,
      ),
    }));
  },

  reopenProduct(id: string) {
    update((current) => ({
      ...current,
      products: current.products.map((product) => {
        if (product.id !== id) return product;
        if (product.status === "paused") return { ...product, status: product.pausedFrom ?? "live", pausedFrom: undefined, pausedForBilling: undefined };
        if (product.status === "closed") return { ...product, status: usedStock(current, id) >= product.stock ? "sold_out" : "live" };
        return product;
      }),
    }));
  },

  /** Closing stops new shoppers. Pending pitches decline; approved shops carry on, protected. */
  closeProduct(id: string) {
    update((current) => ({
      ...current,
      products: current.products.map((product) => (product.id === id ? { ...product, status: "closed", pausedFrom: undefined, pausedForBilling: undefined } : product)),
      pitches: current.pitches.map((pitch) => (pitch.productId === id && pitch.status === "pending" ? { ...pitch, status: "declined" } : pitch)),
    }));
  },

  duplicateProduct(id: string) {
    const source = getSnapshot().products.find((product) => product.id === id);
    if (!source) return;
    const { name, description, goal, tiers, accessMethod, accessPayload, accessInstructions, creatorAccess, stock, deadlineDays } = source;
    const copyId = crypto.randomUUID();
    brandStore.saveProduct(
      { name: `${name} (copy)`, description, goal, tiers: tiers.map((tier) => ({ ...tier, id: `${copyId}-${tier.id}` })), accessMethod, accessPayload, accessInstructions, creatorAccess, stock, deadlineDays },
      { publish: false },
    );
  },

  /**
   * Approving creates a protected shop, takes a stock slot, and starts the delivery deadline.
   * The last slot sells the page out and declines everyone still waiting.
   */
  decidePitch(pitchId: string, approve: boolean) {
    update((current) => {
      const pitch = current.pitches.find((item) => item.id === pitchId);
      const product = pitch && current.products.find((item) => item.id === pitch.productId);
      if (!pitch || !product || pitch.status !== "pending") return current;

      if (!approve) {
        return { ...current, pitches: current.pitches.map((item) => (item.id === pitchId ? { ...item, status: "declined" } : item)) };
      }

      const tier = pitch.tier ?? product.tiers.find((item) => item.id === pitch.tierId) ?? product.tiers[0];
      const approvedAt = now();
      const shop: BrandShop = {
        id: crypto.randomUUID(),
        pitchId,
        productId: product.id,
        productName: product.name,
        tierName: tier.name,
        months: tier.months,
        retailValue: tier.retailValue,
        shopperId: pitch.shopperId,
        state: "approved",
        approvedAt,
        deadline: addDays(approvedAt, product.deadlineDays),
      };
      const soldOut = usedStock(current, product.id) + 1 >= product.stock;
      return {
        ...current,
        shops: [shop, ...current.shops],
        products: soldOut ? current.products.map((item) => (item.id === product.id ? { ...item, status: "sold_out" } : item)) : current.products,
        pitches: current.pitches.map((item) => {
          if (item.id === pitchId) return { ...item, status: "approved" };
          if (soldOut && item.productId === product.id && item.status === "pending") return { ...item, status: "declined" };
          return item;
        }),
      };
    });
  },

  /** Clears the creator to post. */
  approveDraft(shopId: string) {
    patchShop(shopId, "draft", (shop) => ({ state: "ready", draftNote: undefined, updates: logUpdate(shop.updates, "draft-approved") }));
  },

  /** Sends the draft back with a note, which also lands in the thread. The deadline stays where it was. */
  requestDraftChanges(shopId: string, note: string) {
    patchShop(shopId, "draft", (shop) => ({ state: "approved", draftNote: note, updates: logUpdate(shop.updates, "changes-requested", note) }));
  },

  /** One callable confirm, so a social-API check can replace the manual tap later. Releases access. */
  confirmProof(shopId: string) {
    update((current) => ({
      ...current,
      shops: current.shops.map((shop) => {
        if (shop.id !== shopId) return shop;
        const accessStart = now();
        return { ...shop, state: "active", proofDeclineReason: undefined, accessStart, accessEnd: addMonths(accessStart, shop.months) };
      }),
    }));
  },

  /** Sends proof back with a reason. The deadline stays where it was. */
  declineProof(shopId: string, reason: string) {
    patchShop(shopId, "posted", (shop) => ({ state: "ready", proofUrl: undefined, proofScreenshot: undefined, proofDeclineReason: reason, updates: logUpdate(shop.updates, "post-returned", reason) }));
  },

  /** Ends an overdue shop without releasing access. The note goes to the creator's thread. */
  closeShop(shopId: string, note: string) {
    update((current) => ({
      ...current,
      shops: current.shops.map((shop) => (shop.id === shopId && shop.state === "overdue" ? { ...shop, state: "incomplete", closeNote: note } : shop)),
    }));
  },

  /**
   * Swiping right on a creator: the intro, already filled in with their name, goes out with the
   * campaign the brand picked, if any.
   */
  inviteCreator(shopperId: string, message: string, productId?: string): CreatorInvite {
    const invite: CreatorInvite = { id: crypto.randomUUID(), shopperId, sentAt: now(), message, ...(productId ? { productId } : {}) };
    update((current) => ({ ...current, invites: [...current.invites, invite] }));
    return invite;
  },

  /** Swipe mode's undo: takes the intro (and any campaign) back out of the thread. */
  withdrawInvite(inviteId: string) {
    update((current) => ({ ...current, invites: current.invites.filter((invite) => invite.id !== inviteId) }));
  },

  /** The swipe-right intro, whether right swipes send it without asking, and the campaign that goes with it. */
  saveOutreach(settings: Partial<OutreachSettings>) {
    brandStore.updateAccount(settings);
  },

  /**
   * Takes back the last decision, using the state from just before it. Anything creators have sent
   * since then stays.
   */
  undoDecision(pitchId: string, before: BrandState) {
    update((current) => ({
      ...current,
      products: current.products.map((product) => (product.status === "sold_out" ? before.products.find((item) => item.id === product.id) ?? product : product)),
      pitches: current.pitches.map((pitch) => before.pitches.find((item) => item.id === pitch.id) ?? pitch),
      shops: current.shops.filter((shop) => shop.pitchId !== pitchId),
    }));
  },

  /** A creator checked out. Their request waits in the brand's review queue. */
  receivePitch(brandSlug: string, pitch: Pitch) {
    updateStorefront(brandSlug, (store) => ({ pitches: [...store.pitches, pitch] }));
  },

  /** A creator sent a draft, or sent it again after changes. */
  receiveDraft(brandSlug: string, pitchId: string, draft: ShopDraft) {
    patchDeal(brandSlug, pitchId, "approved", { state: "draft", draft: { ...draft, media: draft.media ?? [] }, draftNote: undefined });
  },

  /** A creator posted. Stories come with a screenshot instead of a link. */
  receiveProof(brandSlug: string, pitchId: string, proof: Pick<BrandShop, "proofUrl" | "proofScreenshot">) {
    patchDeal(brandSlug, pitchId, "ready", { state: "posted", proofUrl: undefined, proofScreenshot: undefined, ...proof, proofDeclineReason: undefined });
  },
};

const subscribeNever = () => () => {};

export function useBrandState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * The signed-in account once the client has read storage. `ready` stays false through hydration,
 * so a guard never bounces a signed-in brand off the page during the server-rendered first pass.
 */
export function useBrandSession() {
  const { account } = useBrandState();
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  return { ready, account };
}

export interface ProductStats {
  remaining: number;
  pending: number;
  activeShops: number;
}

/** Stock left, shoppers waiting, and shops in flight, per product page. */
export function useProductStats() {
  const { products, pitches, shops } = useBrandState();
  return useMemo(() => {
    const stats: Record<string, ProductStats> = {};
    for (const product of products) {
      const productShops = shops.filter((shop) => shop.productId === product.id);
      stats[product.id] = {
        remaining: remainingStock(product, shops),
        pending: pitches.filter((pitch) => pitch.productId === product.id && pitch.status === "pending").length,
        activeShops: productShops.filter((shop) => !["expired", "incomplete"].includes(shop.state)).length,
      };
    }
    return stats;
  }, [products, pitches, shops]);
}

export interface LiveCampaign {
  product: ProductPage;
  /** Creator spots left on the page. */
  remaining: number;
}

/** Live product pages — the only campaigns a new creator can be invited to. */
export function useLiveCampaigns(): LiveCampaign[] {
  const { products } = useBrandState();
  const stats = useProductStats();
  return useMemo(
    () => products.filter((product) => product.status === "live").map((product) => ({ product, remaining: stats[product.id]?.remaining ?? product.stock })),
    [products, stats],
  );
}

/** Pending pitches on pages that can still sell. Paused and closed pages accept no new shoppers. */
export function usePendingPitches() {
  const { products, pitches } = useBrandState();
  return useMemo(() => {
    const open = new Set(products.filter((product) => product.status === "live").map((product) => product.id));
    return pitches.filter((pitch) => pitch.status === "pending" && open.has(pitch.productId));
  }, [products, pitches]);
}
