import { useMemo, useSyncExternalStore } from "react";
import type { BrandState } from "@/lib/data/brand-schema";
import type { ListingOffer } from "@/lib/data/schema";
import { toListing } from "@/lib/listings/from-product";
import { getListingOffers, isOnShelf } from "@/lib/listings/offers";
import type { Listing } from "@/lib/listings/types";
import { DEMO_PRODUCTS } from "@/lib/mock-brand";
import { MOCK_LISTINGS } from "@/lib/mock-listings";
import { brandStore, remainingStock, storefronts, useBrandState } from "@/lib/store/brand-store";

/**
 * The one catalog: every listing in the shop, whether it's a sample or a product page a brand made.
 * The shop, the product page, the cart, checkout and a creator's shops all read listings from here,
 * so a product a brand publishes is on sale straight away. It becomes a query on `product_pages`
 * joined with `brands` when the backend lands.
 */

const isSample = (listing: Listing) => DEMO_PRODUCTS.some((product) => product.id === listing.productId);

/**
 * Newest first. Sample listings carry no dates, so anything a brand lists goes above them, and the
 * sample merchant's own products come after.
 */
function allListings(state: BrandState): Listing[] {
  const fromBrands = storefronts(state)
    .flatMap((store) => store.products.map((product) => ({ createdAt: product.createdAt, listing: toListing(product, store.account, remainingStock(product, store.shops)) })))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ listing }) => listing);
  return [...fromBrands.filter((listing) => !isSample(listing)), ...MOCK_LISTINGS, ...fromBrands.filter(isSample)];
}

export interface ResolvedOffer {
  listing: Listing;
  offer: ListingOffer;
}

/**
 * The listing and offer a cart item points at, falling back to the first offer if the id is stale.
 * Null once the listing has sold out or left the shop.
 */
export function resolveOffer(catalog: Listing[], listingSlug: string, offerId: string): ResolvedOffer | null {
  const listing = catalog.find((item) => item.slug === listingSlug);
  if (!listing || listing.slotsRemaining === 0) return null;
  const offers = getListingOffers(listing);
  const offer = offers.find((candidate) => candidate.id === offerId) ?? offers[0];
  return offer ? { listing, offer } : null;
}

/** What's in the shop right now. For event handlers; components use `useCatalog`. */
export function getCatalog() {
  return allListings(brandStore.getState()).filter(isOnShelf);
}

/** What's in the shop right now. */
export function useCatalog() {
  const state = useBrandState();
  return useMemo(() => allListings(state).filter(isOnShelf), [state]);
}

const subscribeNever = () => () => {};

/**
 * One listing by slug, including ones that have left the shop: a creator's existing shop still
 * points at them, and the brand can open its own drafts. `ready` stays false until the client has
 * read storage, so a product made in this browser isn't mistaken for a missing one.
 */
export function useListing(slug: string) {
  const state = useBrandState();
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  const listing = useMemo(() => allListings(state).find((item) => item.slug === slug), [state, slug]);
  const owned = listing?.brandSlug !== undefined && listing.brandSlug === state.account?.slug;
  return { ready, listing, owned };
}

/** A brand's public storefront: who they are, and what they have in the shop. */
export function useStorefront(brandSlug: string) {
  const state = useBrandState();
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  return useMemo(() => {
    const account = storefronts(state).find((store) => store.account.slug === brandSlug)?.account;
    return { ready, account, owned: state.account?.slug === brandSlug, listings: allListings(state).filter((listing) => listing.brandSlug === brandSlug && isOnShelf(listing)) };
  }, [state, brandSlug, ready]);
}
