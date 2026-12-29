"use client";

import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import BrandLogo from "@/components/atoms/BrandLogo/BrandLogo";
import { CreatorAccessCard } from "@/components/molecules/CreatorAccessCard";
import { DealFacts } from "@/components/molecules/DealFacts";
import { DealHeader } from "@/components/molecules/DealHeader";
import { DealProgress } from "@/components/molecules/DealProgress";
import CampaignReferences from "@/components/organisms/CampaignReferences/CampaignReferences";
import { DealStage } from "@/components/organisms/DealStage";
import { DraftComposer } from "@/components/organisms/DraftComposer";
import { DraftPreview } from "@/components/organisms/DraftPreview";
import { PrintedReceipt } from "@/components/organisms/PrintedReceipt";
import { CreatorShell } from "@/components/templates/CreatorShell";
import { DealLayout } from "@/components/templates/DealLayout";
import { formatDate } from "@/lib/brand-format";
import { resolveContentType } from "@/lib/content-types";
import type { Shop } from "@/lib/data/schema";
import { campaignGoal } from "@/lib/listings/offers";
import { useListing } from "@/lib/store/catalog";
import { creatorStore } from "@/lib/store/creator-store";
import { useStoredMedia } from "@/lib/draft-files";
import { loadWorkingDraft, saveWorkingDraft, toShopDraft, type WorkingDraft } from "@/lib/working-draft";

/**
 * One shop, from approval to access. What just happened and what to do about it come first, with
 * the brief below, except on a new approval, when the brief is what they need to start. The draft
 * sits alongside once there is one; before that, the brand's references do.
 */
export default function DealPage({ shop }: { shop: Shop }) {
  const contentType = resolveContentType(shop.tier);
  const { listing } = useListing(shop.listingSlug);
  const [savedDraft, setDraft] = useState<WorkingDraft>(() => loadWorkingDraft(shop, contentType));
  const stored = useStoredMedia(savedDraft.media);
  const draft = { ...savedDraft, media: stored.media };
  const [current, setCurrent] = useState(0);
  const [composing, setComposing] = useState(false);
  const [receipt, setReceipt] = useState(false);

  const hasContent = draft.media.length > 0 || draft.caption.trim() !== "" || draft.posts.some((post) => post.text.trim() !== "");
  const isComposing = composing && shop.state === "approved";
  const showsPreview = isComposing || (shop.draft !== undefined && (["draft", "ready", "posted"].includes(shop.state) || (shop.state === "approved" && shop.brandNote !== undefined)));
  const filesDropped = !isComposing && (stored.missing || (savedDraft.media.length === 0 && (shop.draft?.mediaCount ?? 0) > 0));

  function changeDraft(patch: Partial<WorkingDraft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    saveWorkingDraft(shop.id, next);
  }

  function sendDraft() {
    creatorStore.sendDraft(shop.id, toShopDraft(draft));
    setComposing(false);
    setReceipt(true);
  }

  if (receipt) {
    return (
      <CreatorShell>
        <PrintedReceipt
          title="Draft receipt"
          statusLabels={{ processing: "Sending your draft", printing: "Printing your receipt", complete: "Draft sent for review" }}
          screenLabel="Draft"
          screenValue={`1 post · $${shop.value}`}
          items={[shop]}
          paidWith="To be paid with a post."
          reviewTitle="Draft in review"
          reviewNote={`${shop.brand} reviews your draft first. Once it's approved, post it yourself and add the link to your shop.`}
          backHref={`/shops/${shop.id}`}
          backLabel="Back to your shop"
          onBack={() => setReceipt(false)}
        />
      </CreatorShell>
    );
  }

  const preview = <DraftPreview brand={shop.brand} contentType={contentType} draft={draft} current={current} onSelect={setCurrent} />;

  // Just approved and nothing made yet, so the brief is what they need. After that it's only there to check against.
  const briefFirst = shop.state === "approved" && shop.brandNote === undefined && !isComposing;
  // The key to make the post with: before the send button on a new approval, out of the way after that.
  const access =
    shop.state === "approved" && shop.creatorAccess ? <CreatorAccessCard brand={shop.brand} product={shop.product} deadline={shop.deadline} access={shop.creatorAccess} /> : null;
  const brief = (
    <>
      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[13px] font-medium text-neutral-500">The brief</h2>
          {listing?.websiteUrl ? (
            <a
              href={listing.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="-my-2.5 inline-flex min-h-10 items-center gap-1.5 rounded-lg text-[13px] font-medium text-neutral-500 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              Visit site
              <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            </a>
          ) : null}
        </div>
        <p className="mt-2 text-[15px] leading-6 text-pretty whitespace-pre-line text-neutral-700">{shop.brief ?? campaignGoal(shop.brand)}</p>
      </section>
      <DealFacts
        facts={[
          ...(shop.draft ? [{ label: "Sent", value: formatDate(shop.draft.sentAt) }] : []),
          ...(shop.deadline ? [{ label: "Due", value: shop.deadline }] : []),
          { label: "You get", value: `${shop.access} access` },
          { label: "Retail value", value: `$${shop.value}` },
        ]}
      />
    </>
  );

  return (
    <CreatorShell>
      <DealLayout
        breadcrumb={[{ label: "My Shops", href: "/shops" }, { label: shop.product }]}
        header={
          <DealHeader
            image={<BrandLogo slug={shop.brandSlug ?? shop.listingSlug} name={shop.brand} size={48} />}
            title={shop.product}
            subtitle={`${contentType.label} for ${shop.access} access`}
            href={`/software/${shop.listingSlug}`}
            messageHref={`/messages?thread=${shop.listingSlug}`}
            messageName={shop.brand}
          />
        }
        centered={showsPreview && !isComposing}
        asideLabel={showsPreview ? "Your draft" : "Campaign references"}
        // While composing on a small screen, the preview sits in the form, above the send button.
        asideOnMobile={isComposing ? "hidden" : "after"}
        aside={
          showsPreview ? (
            <div className="lg:sticky lg:top-0 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:py-8">
              {preview}
              {filesDropped ? <p className="mx-auto mt-4 max-w-xs text-center text-xs leading-5 text-neutral-400">This file isn&apos;t saved in this browser any more.</p> : null}
            </div>
          ) : listing ? (
            <div className="lg:py-[6.5rem]">
              <CampaignReferences listing={listing} />
            </div>
          ) : null
        }
      >
        <div className="max-w-xl space-y-8 pb-10 lg:pb-0">
          {briefFirst ? (
            <>
              <DealProgress state={shop.state} />
              {brief}
            </>
          ) : null}
          <div className="space-y-5">
            {briefFirst ? access : <DealProgress state={shop.state} />}
            <div className="rounded-[14px] border border-neutral-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              {isComposing ? (
                <DraftComposer
                  brand={shop.brand}
                  contentType={contentType}
                  draft={draft}
                  onChange={changeDraft}
                  current={current}
                  onSelect={setCurrent}
                  onCancel={() => setComposing(false)}
                  onSend={sendDraft}
                  note={shop.brandNote}
                  preview={preview}
                />
              ) : (
                <DealStage shop={shop} draftStarted={hasContent} onStartDraft={() => setComposing(true)} onSendProof={(proof) => creatorStore.sendProof(shop.id, proof)} />
              )}
            </div>
            {briefFirst ? null : access}
          </div>

          {briefFirst ? null : brief}
        </div>
      </DealLayout>
    </CreatorShell>
  );
}
