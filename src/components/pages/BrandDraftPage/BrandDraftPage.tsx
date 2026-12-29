"use client";

import { useMemo, useState } from "react";
import Avatar from "@/components/atoms/Avatar/Avatar";
import { EmptyBag } from "@/components/atoms/EmptyBag";
import { DealFacts } from "@/components/molecules/DealFacts";
import { DealHeader } from "@/components/molecules/DealHeader";
import { EmptyState } from "@/components/molecules/EmptyState";
import { DraftPreview } from "@/components/organisms/DraftPreview";
import { DraftReview } from "@/components/organisms/DraftReview";
import { BrandShell } from "@/components/templates/BrandShell";
import { DealLayout } from "@/components/templates/DealLayout";
import { formatDate, formatMonths, formatUsd } from "@/lib/brand-format";
import { resolveContentType } from "@/lib/content-types";
import type { BrandAccount, BrandShop, ProductPage, Shopper } from "@/lib/data/brand-schema";
import { brandStore, useBrandState } from "@/lib/store/brand-store";
import { useStoredMedia } from "@/lib/draft-files";
import { useShopperLookup } from "@/lib/store/shoppers";
import { fromReceivedDraft } from "@/lib/working-draft";

interface BrandDraftViewProps {
  account: Pick<BrandAccount, "companyName" | "slug" | "website">;
  shop: BrandShop;
  shopper: Shopper;
  product?: ProductPage;
  next?: { href: string; creator: string };
}

/**
 * One creator's draft, as the brand reviews it — in the order they'd check it: the post as it will look,
 * its caption, what they asked for, then the decision. Only the decision gets a card.
 */
export function BrandDraftView({ account, shop, shopper, product, next }: BrandDraftViewProps) {
  const contentType = resolveContentType(shop.tierName);
  const [current, setCurrent] = useState(0);
  const { media, missing } = useStoredMedia(shop.draft?.media);
  const draft = useMemo(() => shop.draft && fromReceivedDraft({ ...shop.draft, media }), [shop.draft, media]);
  const first = shopper.name.split(" ")[0];
  const handle = shopper.platforms.find((platform) => platform.name === contentType.platform)?.handle ?? shopper.handle;

  return (
    <DealLayout
      breadcrumb={[{ label: "Shops", href: "/brand/shops" }, { label: shopper.name }]}
      header={
        <DealHeader
          image={<Avatar src={shopper.avatar} name={shopper.name} size="lg" className="border-neutral-200 ring-0" />}
          title={shopper.name}
          subtitle={`${contentType.label} for ${shop.productName}`}
          href={`/brand/creators/${shopper.handle}`}
          messageHref={`/brand/messages?thread=${shopper.id}`}
          messageName={first}
        />
      }
      asideLabel={`${first}'s draft`}
      asideOnMobile="before"
      aside={
        <div className="lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:py-8">
          {draft ? (
            <DraftPreview author={{ name: shopper.name, handle }} brand={account.companyName} contentType={contentType} draft={draft} current={current} onSelect={setCurrent} />
          ) : (
            <p className="mx-auto grid min-h-48 w-full max-w-[440px] place-items-center rounded-[16px] border border-dashed border-neutral-300 bg-white px-8 text-center text-[13px] leading-5 text-neutral-500 lg:min-h-[420px]">
              {shop.state === "approved" ? `${first}'s draft will show up here.` : "There's no draft on this shop."}
            </p>
          )}
          {missing ? <p className="mx-auto mt-4 max-w-xs text-center text-xs leading-5 text-neutral-400">This file isn&apos;t saved in this browser any more.</p> : null}
        </div>
      }
    >
      <div className="max-w-xl space-y-8">
        {/* The apps cut captions short, so the brand gets all of it here. */}
        {draft?.caption ? (
          <section>
            <h2 className="text-[13px] font-medium text-neutral-500">Caption</h2>
            <p className="mt-2 text-[17px] leading-7 tracking-[-0.01em] text-pretty break-words whitespace-pre-line text-neutral-950">{draft.caption}</p>
          </section>
        ) : null}
        <section>
          <h2 className="text-[13px] font-medium text-neutral-500">What you asked for</h2>
          {product ? <p className="mt-2 text-[15px] leading-6 text-pretty text-neutral-700">{product.goal || product.description}</p> : null}
        </section>
        <DealFacts
          facts={[
            ...(shop.draft ? [{ label: "Sent", value: formatDate(shop.draft.sentAt) }] : []),
            { label: "Due", value: formatDate(shop.deadline) },
            { label: "They get", value: `${formatMonths(shop.months)} access` },
            { label: "Retail value", value: formatUsd(shop.retailValue) },
          ]}
        />
      </div>

      {/* The decision stays in reach on desktop while the brief scrolls behind it. */}
      <div className="z-10 max-w-xl bg-linear-to-t from-white from-[calc(100%-2rem)] to-transparent pt-8 pb-8 lg:-mb-8 lg:[@media(min-height:700px)]:sticky lg:[@media(min-height:700px)]:bottom-0">
        <div className="rounded-[14px] border border-neutral-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <DraftReview
            shop={shop}
            shopper={shopper}
            next={next}
            onApprove={() => brandStore.approveDraft(shop.id)}
            onRequestChanges={(note) => brandStore.requestDraftChanges(shop.id, note)}
          />
        </div>
      </div>
    </DealLayout>
  );
}

function BrandDraft({ shopId }: { shopId: string }) {
  const { account, products, shops } = useBrandState();
  const getShopper = useShopperLookup();
  const shop = shops.find((item) => item.id === shopId);
  const shopper = shop && getShopper(shop.shopperId);

  if (!account) return null;
  if (!shop || !shopper) {
    return (
      <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
        <EmptyState illustration={<EmptyBag />} title="Shop not found" description="This shop isn't in your account, or the link has changed." action={{ label: "Back to shops", href: "/brand/shops" }} />
      </div>
    );
  }

  const waiting = shops.filter((item) => item.state === "draft" && item.id !== shop.id).sort((a, b) => a.deadline.localeCompare(b.deadline))[0];
  const nextShopper = waiting && getShopper(waiting.shopperId);

  return (
    <BrandDraftView
      key={shop.id}
      account={account}
      shop={shop}
      shopper={shopper}
      product={products.find((product) => product.id === shop.productId)}
      next={nextShopper ? { href: `/brand/shops/${waiting.id}`, creator: nextShopper.name.split(" ")[0] } : undefined}
    />
  );
}

export default function BrandDraftPage({ shopId }: { shopId: string }) {
  return (
    <BrandShell>
      <BrandDraft shopId={shopId} />
    </BrandShell>
  );
}
