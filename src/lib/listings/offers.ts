import type { ListingOffer } from "@/lib/data/schema";
import type { Listing } from "@/lib/listings/types";

/** Whether creators can find the listing in the shop. Drafts, paused and closed product pages are hidden. */
export function isOnShelf(listing: Pick<Listing, "status">) {
  return listing.status === undefined || listing.status === "live" || listing.status === "sold_out";
}

/**
 * A listing's offers. Sample listings store theirs as display strings ("IG carousel · 3mo"), which this
 * turns into `listing_offers` rows. Ids are derived from the label until the table hands out real ones.
 */
export function getListingOffers(listing: Listing): ListingOffer[] {
  if (listing.offers) return listing.offers;
  return listing.deliverables.map((deliverable) => {
    const [label, durationPart] = deliverable.split(" · ");
    const months = parseInt(durationPart ?? "", 10) || listing.months;
    const key = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return { id: `${listing.slug}--${key}-${months}mo`, listingSlug: listing.slug, label, months, retailValue: listing.retailValue };
  });
}

export function formatAccess(months: number) {
  return `${months} month${months === 1 ? "" : "s"}`;
}

/** Days from approval to deliver the post, on sample listings. Brands set their own. */
export const CAMPAIGN_DAYS = 7;

/** Placeholder goal for sample listings. Brands write their own on the product page. */
export function campaignGoal(brandName: string) {
  return `Show your audience how ${brandName} turns a design idea into a real, publishable website.`;
}

/** What the post should show. Empty on a brand's page that doesn't say yet. */
export function listingGoal(listing: Pick<Listing, "goal" | "brandName">) {
  return listing.goal ?? campaignGoal(listing.brandName);
}
