"use client";

import { ArrowTopRightOnSquareIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Button from "@/components/atoms/Button/Button";
import { darkGradientButtonStyle } from "@/components/atoms/Button/darkGradientStyle";
import { QuotedNote } from "@/components/molecules/QuotedNote";
import { ProofForm } from "@/components/organisms/ProofForm";
import { resolveContentType } from "@/lib/content-types";
import type { Shop } from "@/lib/data/schema";
import type { ProofOfPost } from "@/lib/store/creator-store";

interface DealStageProps {
  shop: Shop;
  /** Whether the creator has already started putting a draft together. */
  draftStarted: boolean;
  onStartDraft: () => void;
  onSendProof: (proof: ProofOfPost) => void;
}

function Heading({ title, icon, children }: { title: string; icon?: ReactNode; children?: ReactNode }) {
  return (
    <div>
      <div className="flex items-start gap-2">
        {icon}
        <h2 className="text-[16px] leading-6 font-semibold tracking-[-0.02em] text-balance text-neutral-950">{title}</h2>
      </div>
      {children ? <p className="mt-0.5 text-[14px] leading-5 text-pretty text-neutral-500">{children}</p> : null}
    </div>
  );
}

/** What just happened on a shop, and the one thing the creator can do about it. */
export default function DealStage({ shop, draftStarted, onStartDraft, onSendProof }: DealStageProps) {
  const router = useRouter();
  const { brand, product, deadline, brandNote } = shop;
  const { label, platform } = resolveContentType(shop.tier);
  const article = /^([aeiou]|x )/i.test(label) ? "an" : "a";

  const action = (text: string, onClick: () => void) => (
    <Button variant="dark" fullWidth onClick={onClick} className="mt-4 min-h-11" style={darkGradientButtonStyle}>
      {text}
    </Button>
  );

  switch (shop.state) {
    case "pending":
      return (
        <>
          <Heading title={`${brand} is reviewing your profile`}>If they approve you, you&apos;ll get a deadline and anything you need to make your post.</Heading>
        </>
      );
    case "approved":
      return (
        <>
          {brandNote ? (
            <>
              <Heading title={`${brand} asked for changes`} icon={<PencilSquareIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-neutral-950" strokeWidth={1.8} />}>Update your post, then send the draft again{deadline ? ` by ${deadline}` : ""}.</Heading>
              <QuotedNote label={`Note from ${brand}`} note={brandNote} />
            </>
          ) : (
            <Heading title="You're approved. Make your post.">
              Create {article} {label} for {product} in any app you like, then send the draft here{deadline ? ` by ${deadline}` : ""}.{shop.creatorAccess ? "" : ` ${product}'s free plan is enough to make it.`}
            </Heading>
          )}
          {action(brandNote ? "Update your draft" : draftStarted ? "Continue your draft" : "Send your draft", onStartDraft)}
        </>
      );
    case "draft":
      return (
        <>
          <Heading title={`${brand} is reviewing your draft`}>Hold off on posting until they approve it. If they want changes, their note shows up here.</Heading>
        </>
      );
    case "ready":
      return (
        <>
          <Heading title={brandNote ? `${brand} sent your post back` : "Draft approved. Time to post."}>
            Post it on {platform}
            {deadline ? ` by ${deadline}` : ""}, then add it here so {brand} can unlock your access.
          </Heading>
          {brandNote ? <QuotedNote label={`Note from ${brand}`} note={brandNote} /> : null}
          <div className="mt-5">
            <ProofForm shop={shop} onSubmit={onSendProof} />
          </div>
        </>
      );
    case "posted":
      return (
        <>
          <Heading title={`${brand} is checking your post`}>Keep it live and public. Your access unlocks as soon as they confirm it.</Heading>
          {shop.proofUrl ? (
            <a
              href={shop.proofUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg text-[14px] font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:decoration-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
            >
              View your post
              <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-3.5" />
            </a>
          ) : null}
        </>
      );
    case "active":
      return (
        <>
          <Heading title={`Your ${product} access is ready`}>{brand} confirmed your post.{shop.accessEnd ? ` It's yours until ${shop.accessEnd}.` : ""}</Heading>
          {action("Get your access", () => router.push(`/shops/${shop.id}/access`))}
        </>
      );
    case "overdue":
      return (
        <>
          <Heading title="Your post is overdue">
            {deadline ? `It was due ${deadline}. ` : ""}Message {brand} to sort out what happens next.
          </Heading>
          {action(`Message ${brand}`, () => router.push(`/messages?thread=${shop.listingSlug}`))}
        </>
      );
    case "expired":
      return (
        <>
          <Heading title="Your access has ended">Want it back? Shop {product} again and pay with another post.</Heading>
          {action("Shop again", () => router.push(`/software/${shop.listingSlug}`))}
        </>
      );
    case "declined":
    case "withdrawn":
      return (
        <>
          <Heading title={shop.state === "declined" ? `${brand} passed this time` : "This shop was withdrawn"}>There&apos;s nothing left to do here. Plenty more in the shop.</Heading>
          {action("Browse the shop", () => router.push("/explore"))}
        </>
      );
  }
}
