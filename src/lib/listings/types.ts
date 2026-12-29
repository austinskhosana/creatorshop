import type { ProductPageStatus } from "@/lib/data/brand-schema";
import type { ListingOffer } from "@/lib/data/schema";

export interface Listing {
  slug: string;
  brandName: string;
  websiteUrl?: string;
  title: string;
  description: string;
  deliverables: string[];
  retailValue: number;
  months: number;
  slotsRemaining: number;
  totalSlots: number;
  category?: string | null;
  platform?: string | null;
  /** What the brand wants from the post. Unset on sample listings, which share a placeholder. */
  goal?: string;
  /** Days from approval to deliver the post. Unset on sample listings. */
  deadlineDays?: number;
  /** What a creator can pay with. Sample listings spell theirs out in `deliverables` instead. */
  offers?: ListingOffer[];
  /** The next three come with a brand's own product page, and are unset on sample listings. */
  productId?: string;
  /** The brand's storefront, which is also what its logo is filed under. */
  brandSlug?: string;
  status?: ProductPageStatus;
}
