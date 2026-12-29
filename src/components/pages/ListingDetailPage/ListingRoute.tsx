"use client";

import { EyeIcon } from "@heroicons/react/24/outline";
import { EmptyBox } from "@/components/atoms/EmptyBox";
import { EmptyState } from "@/components/molecules/EmptyState";
import { NoticeBanner } from "@/components/molecules/NoticeBanner";
import { CreatorShell } from "@/components/templates/CreatorShell";
import { PRODUCT_STATUS } from "@/lib/brand-format";
import { isOnShelf } from "@/lib/listings/offers";
import { useListing } from "@/lib/store/catalog";
import ListingDetailPage from "./ListingDetailPage";

/**
 * Finds the product for `/software/{slug}`. Creators only reach what's in the shop. The brand whose
 * product it is can open it at any stage, with the way back into the editor.
 */
export default function ListingRoute({ slug }: { slug: string }) {
  const { ready, listing, owned } = useListing(slug);

  if (listing && (owned || isOnShelf(listing))) {
    const inShop = isOnShelf(listing);
    return (
      <ListingDetailPage
        listing={listing}
        notice={
          owned ? (
            <NoticeBanner
              icon={<EyeIcon className="size-5" strokeWidth={1.75} />}
              title={inShop ? "This is your product page as creators see it" : `${PRODUCT_STATUS[listing.status!].label}. Creators can't see this page.`}
              description={inShop ? "Edits apply to new shoppers. Shops you've already approved keep their terms." : "It shows up in the shop once it's live."}
              action={{ label: "Edit product page", href: `/brand/products/${listing.productId}` }}
            />
          ) : undefined
        }
      />
    );
  }

  if (!ready) return <CreatorShell><div aria-busy="true" className="h-full" /></CreatorShell>;

  return (
    <CreatorShell>
      <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
        <EmptyState
          illustration={<EmptyBox />}
          title="Product not found"
          description="This product isn't in the shop, or the link has changed."
          action={{ label: "Browse the shop", href: "/explore" }}
        />
      </div>
    </CreatorShell>
  );
}
