"use client";

import { CheckIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Button from "@/components/atoms/Button/Button";
import { darkGradientButtonStyle } from "@/components/atoms/Button/darkGradientStyle";
import { QuotedNote } from "@/components/molecules/QuotedNote";
import { formatDate, formatMonths } from "@/lib/brand-format";
import { resolveContentType } from "@/lib/content-types";
import type { BrandShop, Shopper } from "@/lib/data/brand-schema";
import { cn } from "@/lib/utils";

const NOTE_LIMIT = 500;

interface DraftReviewProps {
  shop: BrandShop;
  shopper: Shopper;
  onApprove: () => void;
  onRequestChanges: (note: string) => void;
  /** Another draft waiting, offered once this one is decided. */
  next?: { href: string; creator: string };
}

/** Side by side with the main action on the right; stacked with it on top on small screens. */
const actions = "mt-4 flex flex-col-reverse gap-2.5 sm:flex-row";
const quietButton = { borderRadius: "8px", fontWeight: 500, letterSpacing: "normal" };
const linkStyle =
  "flex min-h-11 flex-1 items-center justify-center rounded-lg px-5 text-sm font-medium transition-[background-color,border-color,filter,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2";

/** Where a shop stands for the brand, and the decision on its draft: approve it, or say what to change. */
export default function DraftReview({ shop, shopper, onApprove, onRequestChanges, next }: DraftReviewProps) {
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState("");
  const [attempted, setAttempted] = useState(false);
  const noteId = useId();
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastState = useRef(shop.state);

  const first = shopper.name.split(" ")[0];
  const { platform } = resolveContentType(shop.tierName);
  const due = formatDate(shop.deadline);
  const missing = attempted && note.trim() === "";

  // The buttons that had focus are gone once a decision lands, so move it to the outcome.
  useEffect(() => {
    if (lastState.current === shop.state) return;
    lastState.current = shop.state;
    headingRef.current?.focus({ preventScroll: true });
  }, [shop.state]);

  useEffect(() => {
    if (writing) noteRef.current?.focus();
  }, [writing]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (note.trim() === "") {
      setAttempted(true);
      noteRef.current?.focus();
      return;
    }
    onRequestChanges(note.trim());
    setWriting(false);
    setNote("");
    setAttempted(false);
  }

  const heading = (title: string, body: ReactNode) => (
    <div>
      <h2 ref={headingRef} tabIndex={-1} className="text-[16px] leading-6 font-semibold tracking-[-0.02em] text-balance text-neutral-950 focus:outline-none">{title}</h2>
      <p className="mt-0.5 text-[14px] leading-5 text-pretty text-neutral-500">{body}</p>
    </div>
  );
  const onward = (
    <div className={actions}>
      <Link href="/brand/shops" className={cn(linkStyle, "border border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300 hover:bg-neutral-50")}>
        Back to shops
      </Link>
      {next ? (
        <Link href={next.href} className={cn(linkStyle, "text-white hover:brightness-125")} style={darkGradientButtonStyle}>
          Review {next.creator}&apos;s draft
        </Link>
      ) : null}
    </div>
  );

  switch (shop.state) {
    case "draft":
      return writing ? (
        <form onSubmit={submit} noValidate>
          {heading("Ask for changes", `${first} gets your note on the draft and in Messages. It's still due ${due}.`)}
          <div className="mt-4 flex items-baseline justify-between gap-4">
            <label htmlFor={noteId} className="text-[13px] font-semibold text-neutral-900">What should change?</label>
            <span className="text-xs tabular-nums text-neutral-400">{note.length} / {NOTE_LIMIT}</span>
          </div>
          <textarea
            ref={noteRef}
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={NOTE_LIMIT}
            aria-invalid={missing}
            aria-describedby={missing ? `${noteId}-error` : undefined}
            placeholder="Be specific, like “Show the product in the first 3 seconds”"
            className={cn(
              "mt-2 w-full resize-none rounded-xl border bg-white px-3.5 py-3 text-base leading-6 text-neutral-900 outline-none transition-colors duration-150 placeholder:text-neutral-400 focus:border-neutral-900 sm:text-sm",
              missing ? "border-red-400" : "border-neutral-200",
            )}
          />
          {missing ? <p id={`${noteId}-error`} role="alert" className="mt-1.5 text-[13px] text-red-600">Tell {first} what to change.</p> : null}
          <div className={actions}>
            <Button type="button" variant="secondary" onClick={() => setWriting(false)} className="min-h-11 flex-1" style={quietButton}>
              Cancel
            </Button>
            <Button type="submit" variant="dark" className="min-h-11 flex-1" style={darkGradientButtonStyle}>
              Send note to {first}
            </Button>
          </div>
        </form>
      ) : (
        <>
          {heading(`Ready for ${first} to post?`, `Nothing is live yet. If you approve, it goes on ${platform} by ${due}.`)}
          <div className={actions}>
            <Button variant="secondary" onClick={() => setWriting(true)} className="min-h-11 flex-1" style={quietButton}>
              Ask for changes
            </Button>
            <Button variant="dark" iconLeft={<CheckIcon aria-hidden="true" className="size-4" strokeWidth={2.2} />} onClick={onApprove} className="min-h-11 flex-1" style={darkGradientButtonStyle}>
              Approve draft
            </Button>
          </div>
        </>
      );
    case "approved":
      return shop.draftNote ? (
        <>
          {heading("You asked for changes", `${first} is updating the draft. You'll review it here again before it goes live.`)}
          <QuotedNote label="Your note" note={shop.draftNote} />
          {onward}
        </>
      ) : (
        <>
          {heading(`Waiting for ${first}'s draft`, `${first} sends it here before posting. The post is due ${due}.`)}
          {onward}
        </>
      );
    case "ready":
      return (
        <>
          {shop.proofDeclineReason
            ? heading("You sent the post back", `${first} needs to fix it and send the link again. It's still due ${due}.`)
            : heading("Draft approved", `${first} can post it on ${platform} now. You'll check the live post before releasing access.`)}
          {shop.proofDeclineReason ? <QuotedNote label="Your note" note={shop.proofDeclineReason} /> : null}
          {onward}
        </>
      );
    case "posted":
      return (
        <>
          {heading(`${first} posted it`, `Check the live post against the draft, then release access. You'll find it under "Needs you" in your shops.`)}
          {onward}
        </>
      );
    case "overdue":
      return (
        <>
          {heading("The post is overdue", `It was due ${due}. Message ${first}, or close the shop from your shops list.`)}
          {onward}
        </>
      );
    default:
      return (
        <>
          {heading("Nothing left to review", `This shop was for ${formatMonths(shop.months)} of ${shop.productName}.`)}
          {onward}
        </>
      );
  }
}
