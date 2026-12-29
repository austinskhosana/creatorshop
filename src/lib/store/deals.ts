import { accessMethodLabel, formatDate, formatMonths } from "@/lib/brand-format";
import type { BrandShop, BrandShopState, BrandState, ProductPage } from "@/lib/data/brand-schema";
import type { Shop, ShopCreatorAccess, ShopState } from "@/lib/data/schema";
import { storefronts } from "@/lib/store/brand-store";

/**
 * A deal has two sides: the creator's shop, and the brand's pitch and shop. A checkout sends the
 * pitch under the creator's shop id, and from then on the brand's rows say where the deal stands. The
 * creator's side is worked out from them here rather than copied, so both always agree, even when
 * the brand undoes a decision. With a real backend they're one row.
 */

/** The brand's stages in the creator's words. The brand can't close a shop the creator still has open, so `incomplete` stays overdue. */
const CREATOR_STATE: Record<BrandShopState, ShopState> = {
  approved: "approved",
  draft: "draft",
  ready: "ready",
  posted: "posted",
  under_review: "posted",
  confirmed: "active",
  active: "active",
  expired: "expired",
  overdue: "overdue",
  incomplete: "overdue",
};

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** What the creator makes the post with. Only for approved shops: it's a live code. */
function creatorAccess({ creatorAccess: access }: ProductPage): ShopCreatorAccess | undefined {
  return access && { ...(access.payload ? { label: accessMethodLabel(access.method), value: access.payload } : {}), instructions: access.instructions };
}

/** The access itself. Only for shops whose post is confirmed. */
function fullAccess(product: ProductPage, website: string): Partial<Shop> {
  const link = product.accessMethod === "invite_link";
  return {
    accessCode: link ? undefined : product.accessPayload || undefined,
    redemptionUrl: link ? product.accessPayload : product.accessPayload ? website : undefined,
    accessInstructions: product.accessInstructions || undefined,
  };
}

function fromBrandShop(shop: BrandShop, product: ProductPage | undefined, website: string): Partial<Shop> {
  const state = CREATOR_STATE[shop.state];
  return {
    state,
    tier: shop.tierName,
    value: shop.retailValue,
    access: formatMonths(shop.months),
    deadline: formatDate(shop.deadline),
    accessEnd: shop.accessEnd && longDate(shop.accessEnd),
    creatorAccess: product && creatorAccess(product),
    ...(product && state === "active" ? fullAccess(product, website) : {}),
    draft: shop.draft,
    brandNote: shop.draftNote ?? shop.proofDeclineReason,
    updates: shop.updates,
    proofUrl: shop.proofUrl,
  };
}

/** A creator's shop with the brand's side filled in. Shops from sample listings have no brand to answer and stay as they are. */
export function withBrandSide(shop: Shop, brands: BrandState): Shop {
  const store = shop.brandSlug ? storefronts(brands).find((item) => item.account.slug === shop.brandSlug) : undefined;
  const pitch = store?.pitches.find((item) => item.id === shop.id);
  if (!store || !pitch) return shop;
  if (pitch.status !== "approved") return { ...shop, state: pitch.status };
  const brandShop = store.shops.find((item) => item.pitchId === pitch.id);
  return brandShop ? { ...shop, ...fromBrandShop(brandShop, store.products.find((item) => item.id === pitch.productId), store.account.website) } : shop;
}
