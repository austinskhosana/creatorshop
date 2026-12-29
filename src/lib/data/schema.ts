/**
 * Creatorshop's data model, shaped like the Supabase tables it will become.
 *
 * Postgres columns will be snake_case (`listing_slug`, `added_at`); the app keeps camelCase
 * and maps at the query layer. Timestamps are ISO strings, as Supabase returns them.
 *
 * Catalog rows (listings and their offers) are public reads. Everything else belongs to one
 * creator and will sit behind row-level security on `creator_id`, so the client-side rows
 * below leave that column out — they are always the signed-in creator's.
 */

import type { SocialHandles } from "@/lib/socials";

export type ISODateString = string;

/**
 * One way to pay for a listing: a deliverable in exchange for a length of access.
 * Table: `listing_offers` (listing_slug → listings.slug).
 */
export interface ListingOffer {
  id: string;
  listingSlug: string;
  /** The deliverable, e.g. "IG carousel" or "YouTube review". */
  label: string;
  /** Months of access the deliverable buys. */
  months: number;
  /** The retail price of that access, in USD. */
  retailValue: number;
}

/**
 * A listing the creator means to shop. Table: `cart_items`, unique on (creator_id, listing_slug) —
 * a listing sits in the cart once, and picking another offer replaces the choice.
 */
export interface CartItem {
  listingSlug: string;
  offerId: string;
  addedAt: ISODateString;
}

/**
 * A creator's wish for software that isn't on Creatorshop yet — one vote on the Genie Index.
 * Table: `wishes`, unique on (creator_id, brand_key).
 */
export interface Wish {
  /** Lowercased brand name, so "Figma" and "figma" land on the same entry. */
  brandKey: string;
  brandName: string;
  website?: string;
  wishedAt: ISODateString;
}

/**
 * Where a shop is in the barter: pending → approved (upload a draft) → draft (brand reviewing it)
 * → ready (draft approved: post it, then add proof of payment) → posted (brand checking the proof) → active.
 */
export type ShopState = "pending" | "approved" | "draft" | "ready" | "posted" | "active" | "expired" | "overdue" | "declined" | "withdrawn";

/**
 * One barter between a creator and a brand — created when the creator checks out a cart item.
 * Table: `shops`.
 *
 * The deal terms (product, deliverable, value, access) are copied from the listing at checkout,
 * like an order line keeps its price: the listing can change later without rewriting the deal.
 */
export interface Shop {
  id: string;
  listingSlug: string;
  /** The offer chosen at checkout. Absent on shops seeded before offers had ids. */
  offerId?: string;
  /** The brand's storefront, for its logo. Absent on sample listings, whose logo is filed under the listing. */
  brandSlug?: string;
  state: ShopState;
  product: string;
  brand: string;
  description: string;
  /** What the brand asked the post to show. Absent on shops made before briefs were copied over. */
  brief?: string;
  /** The deliverable the creator pays with, e.g. "TikTok" or "Instagram carousel". */
  tier: string;
  value: number;
  access: string;
  /** Delivery deadline, once a brand approves. */
  deadline?: string;
  accessEnd?: string;
  accessCode?: string;
  redemptionUrl?: string;
  /** How to use the access, in the brand's words. The whole of it when there's no code or link. */
  accessInstructions?: string;
  /**
   * Access for making the post, released on approval when the product has no free plan that
   * covers it. Display-ready, copied from the listing like the rest of the deal terms. Unset means
   * the free plan is enough.
   */
  creatorAccess?: ShopCreatorAccess;
  /** What the creator last sent for review. Files live in storage, so only their count is on the row. */
  draft?: ShopDraft;
  /** Why the brand sent a draft or a post link back. Cleared when the creator sends it again. */
  brandNote?: string;
  /** Every decision the brand has made on this shop, oldest first. */
  updates?: DealUpdate[];
  /** The live post the creator paid with. Unset for Stories, which are proven with a screenshot. */
  proofUrl?: string;
  createdAt: ISODateString;
}

/** A brand's decision on a draft or a live post. It's kept after the note on the shop clears, and shows up in the thread. */
export interface DealUpdate {
  id: string;
  kind: "changes-requested" | "draft-approved" | "post-returned";
  note?: string;
  at: ISODateString;
}

/** A draft post, made elsewhere and sent to the brand before it goes live. Which fields are used depends on the content type. */
export interface ShopDraft {
  caption: string;
  /** The posts of an X thread, in order. */
  posts: string[];
  /** A Story's mention and link stickers. */
  brandTag: string;
  link: string;
  mediaCount: number;
  /** Where the files are. Uploads are `stored:{id}` (see `draft-files`). Unset on drafts sent before files were kept. */
  media?: { id: string; url: string; kind: "image" | "video" }[];
  sentAt: ISODateString;
}

export interface ShopCreatorAccess {
  /** What `value` is, e.g. "Promo code" or "Invite link". Unset when the access is instructions only. */
  label?: string;
  value?: string;
  instructions: string;
}

/**
 * The creator's public profile — what Settings edits and /profile shows. Table: `profiles`, one row
 * per creator. Audience numbers come from connected platforms, so they live elsewhere.
 */
export interface CreatorProfile {
  displayName: string;
  /** Without the leading "@". */
  username: string;
  avatar: string;
  bio: string;
  niches: string[];
  /** A preset id from `COVER_OPTIONS`, or "upload" for `coverImage`. */
  coverId: string;
  /** The uploaded cover, as a data URL until storage exists. */
  coverImage: string | null;
  coverImageName: string | null;
  /** Handles shown as links on the profile, and checked against proof-of-post links. */
  socials: SocialHandles;
  showEarnings: boolean;
  showLocation: boolean;
  /** Whether brands can find the creator in discovery and invite them. */
  discoverable: boolean;
}

/** Everything the signed-in creator owns on the client. Bump `version` when a shape changes. */
export interface CreatorState {
  version: 3;
  profile: CreatorProfile;
  cart: CartItem[];
  wishes: Wish[];
  shops: Shop[];
}
