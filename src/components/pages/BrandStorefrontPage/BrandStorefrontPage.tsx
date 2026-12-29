"use client";

import { EyeIcon } from "@heroicons/react/24/outline";
import { EmptyStorefront } from "@/components/atoms/EmptyStorefront";
import { CreatorBreadcrumb } from "@/components/molecules/CreatorBreadcrumb";
import { EmptyState } from "@/components/molecules/EmptyState";
import { NoticeBanner } from "@/components/molecules/NoticeBanner";
import ListingGrid from "@/components/organisms/ListingGrid/ListingGrid";
import { StorefrontCard } from "@/components/organisms/StorefrontCard";
import { CreatorShell } from "@/components/templates/CreatorShell";
import { useStorefront } from "@/lib/store/catalog";

/** B8 — a brand's public store: who they are and every product creators can shop, on the same cards as the shop. */
export default function BrandStorefrontPage({ slug }: { slug: string }) {
  const { ready, account, owned, listings } = useStorefront(slug);

  if (!ready) return <CreatorShell><div aria-busy="true" className="h-screen" /></CreatorShell>;

  if (!account) {
    return (
      <CreatorShell>
        <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
          <EmptyState
            illustration={<EmptyStorefront />}
            title="Storefront not found"
            description="This store isn't open, or the link has changed. Browse the shop for everything that's live."
            action={{ label: "Browse the shop", href: "/explore" }}
          />
        </div>
      </CreatorShell>
    );
  }

  return (
    <CreatorShell>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        {owned ? (
          <div className="mb-7">
            <NoticeBanner
              icon={<EyeIcon className="size-5" strokeWidth={1.75} />}
              title="This is your storefront as creators see it"
              description="Drafts and paused pages stay hidden. Share this page anywhere you talk to creators."
              action={{ label: "Back to manager", href: "/brand" }}
            />
          </div>
        ) : null}

        <div>
          <CreatorBreadcrumb items={[{ label: "Shop", href: "/explore" }, { label: account.companyName }]} />
        </div>

        <StorefrontCard account={account} liveCount={listings.length} variant="public" titleAs="h1" className="mt-7" />

        <section className="mt-10">
          <h2 className="text-[16px] font-semibold text-neutral-900">Products</h2>
          <p className="mt-1 text-[13px] text-neutral-500">Pay with a post. Pick a product, add it to your cart, and unlock access when your post is confirmed.</p>
          {listings.length > 0 ? (
            <div className="mt-6">
              <ListingGrid listings={listings} />
            </div>
          ) : (
            <EmptyState
              className="mt-5"
              illustration={<EmptyStorefront />}
              title="Nothing in stock right now"
              description={`${account.companyName} hasn't listed a product yet. Check back soon.`}
              action={{ label: "Browse the shop", href: "/explore" }}
            />
          )}
        </section>
      </div>
    </CreatorShell>
  );
}
