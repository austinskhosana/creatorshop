"use client";

import { useReducedMotion } from "framer-motion";
import { useState } from "react";
import type { ContentType } from "@/lib/content-types";
import { isLink, type DraftMedia, type WorkingDraft } from "@/lib/working-draft";
import { cn } from "@/lib/utils";
import { PhoneFrame } from "./PhoneFrame";
import { EmptyMedia, InstagramPost, ReelsFeed, StoryViewer, TikTokFeed, XPost, type PostAuthor } from "./PlatformPreviews";

/** The signed-in creator, until accounts exist. */
const DEMO_AUTHOR: PostAuthor = { name: "Jordan Lee", handle: "jordanmakes" };

interface DraftPreviewProps {
  /** Whose post it is. Defaults to the signed-in creator. */
  author?: PostAuthor;
  brand: string;
  contentType: ContentType;
  draft: WorkingDraft;
  /** The slide or frame on show. */
  current: number;
  onSelect: (index: number) => void;
  className?: string;
}

/** The file itself, filling its frame. Some phone formats can't play in every browser, so it says so rather than going blank. */
function MediaFill({ media }: { media: DraftMedia }) {
  const [failed, setFailed] = useState(false);
  const reduceMotion = useReducedMotion();
  const className = "pointer-events-none absolute inset-0 size-full bg-neutral-950 object-cover";

  if (failed) {
    return (
      <p className="absolute inset-0 grid place-items-center bg-neutral-900 px-10 text-center text-xs leading-5 text-neutral-400">
        This browser can&apos;t preview this file.
      </p>
    );
  }
  if (media.kind === "video") {
    return <video src={media.url} muted loop playsInline autoPlay={!reduceMotion} aria-label="Draft video" onError={() => setFailed(true)} className={className} />;
  }
  // A local object URL, which next/image can't optimise.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media.url} alt="Draft image" onError={() => setFailed(true)} className={className} />;
}

function linkHost(value: string) {
  try {
    return new URL(value.trim()).host;
  } catch {
    return null;
  }
}

/** A draft as it will look in the app it's headed for. Creators check it before sending, and the brand reviews the same thing. */
export default function DraftPreview({ author = DEMO_AUTHOR, brand, contentType, draft, current, onSelect, className }: DraftPreviewProps) {
  const { layout, platform } = contentType;
  const count = draft.media.length;
  const active = draft.media[Math.min(current, Math.max(count - 1, 0))];
  const position = active ? draft.media.indexOf(active) : 0;

  let preview;
  if (layout === "thread") {
    preview = (
      <ol className="max-h-[560px] overflow-y-auto rounded-[16px] border border-neutral-200 bg-white">
        {draft.posts.map((post, index) => (
          <XPost key={post.id} author={author} text={post.text} isLast={index === draft.posts.length - 1} />
        ))}
      </ol>
    );
  } else if (layout === "carousel" && platform !== "TikTok") {
    preview = (
      <InstagramPost author={author} caption={draft.caption} brand={brand} count={count} current={position} onSelect={onSelect}>
        {active ? <MediaFill key={active.id} media={active} /> : <EmptyMedia />}
      </InstagramPost>
    );
  } else {
    preview = (
      <PhoneFrame>
        {active ? <MediaFill key={active.id} media={active} /> : <EmptyMedia dark />}
        {layout === "story" ? (
          <StoryViewer author={author} count={Math.max(count, 1)} current={position} onSelect={onSelect} brandTag={draft.brandTag} link={isLink(draft.link) ? linkHost(draft.link) : null} />
        ) : platform === "TikTok" ? (
          <TikTokFeed author={author} caption={draft.caption} brand={brand} photos={layout === "carousel" && count > 0 ? { count, current: position, onSelect } : undefined} />
        ) : (
          <ReelsFeed author={author} caption={draft.caption} brand={brand} />
        )}
      </PhoneFrame>
    );
  }

  return <div className={cn("mx-auto w-full max-w-[440px]", className)}>{preview}</div>;
}
