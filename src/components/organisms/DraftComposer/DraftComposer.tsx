"use client";

import { PaperAirplaneIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Button from "@/components/atoms/Button/Button";
import { darkGradientButtonStyle } from "@/components/atoms/Button/darkGradientStyle";
import { QuotedNote } from "@/components/molecules/QuotedNote";
import { UploadZone } from "@/components/molecules/UploadZone";
import type { ContentType } from "@/lib/content-types";
import { releaseFile } from "@/lib/draft-files";
import { draftProblems, newThreadPost, toDraftMedia, type WorkingDraft } from "@/lib/working-draft";
import { cn } from "@/lib/utils";

interface DraftComposerProps {
  brand: string;
  contentType: ContentType;
  draft: WorkingDraft;
  onChange: (patch: Partial<WorkingDraft>) => void;
  current: number;
  onSelect: (index: number) => void;
  onCancel: () => void;
  onSend: () => void;
  /** What the brand asked to change, kept in view while the creator works through it. */
  note?: string;
  /** Shown just above the send button on small screens, where the side preview has no room. */
  preview: ReactNode;
}

const inputClassName =
  "mt-2 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-base text-neutral-900 outline-none transition-colors duration-150 placeholder:text-neutral-400 focus:border-neutral-900 sm:text-sm";

function FieldLabel({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <span className="flex items-center justify-between gap-3 text-sm font-semibold text-neutral-950">
      {children}
      {aside}
    </span>
  );
}

function Count({ count, limit, unit }: { count: number; limit: number; unit: string }) {
  const over = count > limit;
  return (
    <span className={cn("text-xs tabular-nums", over ? "font-medium text-red-600" : "font-normal text-neutral-400")}>
      {count.toLocaleString("en-US")} / {limit.toLocaleString("en-US")}
      <span className="sr-only"> {unit}{over ? ", over the limit" : ""}</span>
    </span>
  );
}

function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? <p id={id} role="alert" className="mt-2 text-[13px] leading-5 text-red-600">{children}</p> : null;
}

const MEDIA_COPY = {
  video: { label: "Video", add: "Add your video", hint: "Vertical, 9:16", accept: "video/*", unit: "videos", item: "video" },
  carousel: { label: "Slides", add: "Add your slides", hint: "Images or video, in order", accept: "image/*,video/*", unit: "slides", item: "slide" },
  story: { label: "Frames", add: "Add your frames", hint: "Vertical, 9:16, in order", accept: "image/*,video/*", unit: "frames", item: "frame" },
};

/**
 * Where a creator sends the post they made elsewhere, so the brand can see it before it goes live.
 * It takes files and words, and doesn't try to be an editor. What it asks for follows the content type.
 */
export default function DraftComposer({ brand, contentType, draft, onChange, current, onSelect, onCancel, onSend, note, preview }: DraftComposerProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // The button is always ready. Pressing it too early shows what's missing, instead of sitting greyed out.
  const [attempted, setAttempted] = useState(false);
  const { layout, platform, textLimit, range } = contentType;
  const problems = draftProblems(draft, contentType);
  const shown = attempted ? problems : {};
  const media = layout === "thread" ? null : MEDIA_COPY[layout];
  const maxMedia = layout === "video" ? 1 : range?.max ?? 1;
  const maxPosts = range?.max ?? 10;
  const minPosts = range?.min ?? 2;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    headingRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, []);

  function addMedia(files: File[]) {
    const added = files.slice(0, maxMedia - draft.media.length).map(toDraftMedia);
    onChange({ media: [...draft.media, ...added] });
    onSelect(draft.media.length);
  }

  function removeMedia(index: number) {
    releaseFile(draft.media[index]);
    onChange({ media: draft.media.filter((_, i) => i !== index) });
    onSelect(Math.max(0, index <= current ? current - 1 : current));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Object.keys(problems).length === 0) {
      onSend();
      return;
    }
    setAttempted(true);
    const first = (["media", "caption", "posts", "link"] as const).find((field) => problems[field]);
    formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] :is(textarea, input:not([type=file]), button)`)?.focus();
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="draft-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="draft-heading" ref={headingRef} tabIndex={-1} className="scroll-mt-6 text-[17px] leading-6 font-semibold tracking-[-0.02em] text-neutral-950 outline-none">
            {note ? "Update your draft" : "Send your draft"}
          </h2>
          <p className="mt-1 text-[13px] leading-5 text-neutral-500">Only {brand} sees this. Nothing gets posted from Creatorshop.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close the draft"
          className="-mt-1.5 -mr-1.5 grid size-10 shrink-0 place-items-center rounded-lg text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          <XMarkIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
        </button>
      </div>
      {note ? <QuotedNote label={`Note from ${brand}`} note={note} /> : null}

      {media ? (
        <div data-field="media" className="mt-6">
          <FieldLabel aside={maxMedia > 1 ? <Count count={draft.media.length} limit={maxMedia} unit={media.unit} /> : null}>{media.label}</FieldLabel>
          {draft.media.length === 0 ? (
            <UploadZone label={media.add} hint={media.hint} accept={media.accept} multiple={maxMedia > 1} onFiles={addMedia} invalid={Boolean(shown.media)} describedBy={shown.media ? "draft-media-error" : undefined} className="mt-2 min-h-40 w-full" />
          ) : (
            <ul className="mt-2 flex flex-wrap gap-3">
              {draft.media.map((item, index) => (
                <li
                  key={item.id}
                  className={cn(
                    "relative isolate w-24 overflow-hidden rounded-xl border bg-neutral-950",
                    layout === "carousel" ? "aspect-[4/5]" : "aspect-[9/16]",
                    maxMedia > 1 && index === current ? "border-neutral-900 ring-1 ring-neutral-900" : "border-neutral-200",
                  )}
                >
                  {item.kind === "video" ? (
                    // `#t=0.1` makes a paused video show a real frame instead of a blank box.
                    <video src={`${item.url}#t=0.1`} muted playsInline preload="metadata" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-cover" />
                  ) : (
                    // A local object URL, which next/image can't optimise.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" />
                  )}
                  {maxMedia > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelect(index)}
                        aria-label={`Show ${media.item} ${index + 1}`}
                        aria-pressed={index === current}
                        className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
                      />
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-neutral-950 tabular-nums">{index + 1}</span>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => removeMedia(index)}
                    aria-label={`Remove ${media.item}${maxMedia > 1 ? ` ${index + 1}` : ""}`}
                    className="absolute top-1.5 right-1.5 z-10 grid size-7 place-items-center rounded-full bg-white/90 text-neutral-700 shadow-sm ring-1 ring-black/10 transition-colors duration-150 after:absolute after:-inset-1.5 after:content-[''] hover:bg-white hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  >
                    <XMarkIcon aria-hidden="true" className="size-3.5" strokeWidth={2} />
                  </button>
                </li>
              ))}
              {draft.media.length < maxMedia ? (
                <li>
                  <UploadZone label="Add more" accept={media.accept} multiple onFiles={addMedia} className={cn("w-24", layout === "carousel" ? "aspect-[4/5]" : "aspect-[9/16]")} />
                </li>
              ) : null}
            </ul>
          )}
          <FieldError id="draft-media-error">{shown.media}</FieldError>
        </div>
      ) : null}

      {layout === "video" || layout === "carousel" ? (
        <label data-field="caption" className="mt-6 block">
          <FieldLabel aside={<Count count={draft.caption.length} limit={textLimit} unit="characters" />}>Caption</FieldLabel>
          <textarea
            value={draft.caption}
            onChange={(event) => onChange({ caption: event.target.value })}
            rows={4}
            placeholder={`Paste the caption you'll use on ${platform}, with #ad`}
            aria-invalid={Boolean(shown.caption)}
            aria-describedby={shown.caption ? "draft-caption-error" : undefined}
            className={cn(inputClassName, "resize-none leading-6", shown.caption && "border-red-400 focus:border-red-500")}
          />
          <FieldError id="draft-caption-error">{shown.caption}</FieldError>
        </label>
      ) : null}

      {layout === "thread" ? (
        <div data-field="posts" className="mt-6">
          <FieldLabel aside={<Count count={draft.posts.length} limit={maxPosts} unit="posts" />}>Posts</FieldLabel>
          <ol className="mt-2 flex flex-col gap-3">
            {draft.posts.map((post, index) => (
              <li key={post.id} className="rounded-xl border border-neutral-200 p-3.5 transition-colors duration-150 focus-within:border-neutral-900">
                <div className="flex min-h-7 items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-neutral-500">Post {index + 1}</span>
                  <span className="flex items-center gap-2">
                    <Count count={post.text.length} limit={textLimit} unit="characters" />
                    {draft.posts.length > minPosts ? (
                      <button
                        type="button"
                        onClick={() => onChange({ posts: draft.posts.filter((item) => item.id !== post.id) })}
                        aria-label={`Remove post ${index + 1}`}
                        className="relative grid size-7 place-items-center rounded-full text-neutral-400 transition-colors duration-150 after:absolute after:-inset-1.5 after:content-[''] hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                      >
                        <XMarkIcon aria-hidden="true" className="size-3.5" strokeWidth={2} />
                      </button>
                    ) : null}
                  </span>
                </div>
                <textarea
                  value={post.text}
                  onChange={(event) => onChange({ posts: draft.posts.map((item) => (item.id === post.id ? { ...item, text: event.target.value } : item)) })}
                  aria-label={`Post ${index + 1}`}
                  placeholder={index === 0 ? "Paste your first post, with #ad" : "Paste the next post"}
                  rows={3}
                  className="mt-1 w-full resize-none border-0 bg-transparent p-0 text-base leading-6 text-neutral-900 outline-none placeholder:text-neutral-400 sm:text-sm"
                />
              </li>
            ))}
          </ol>
          {draft.posts.length < maxPosts ? (
            <button
              type="button"
              onClick={() => onChange({ posts: [...draft.posts, newThreadPost()] })}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 text-[13px] font-medium text-neutral-600 transition-[background-color,border-color,transform] duration-150 hover:border-neutral-500 hover:bg-neutral-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              <PlusIcon aria-hidden="true" className="size-4" strokeWidth={2} />
              Add post
            </button>
          ) : null}
          <FieldError id="draft-posts-error">{shown.posts}</FieldError>
        </div>
      ) : null}

      {layout === "story" ? (
        <>
          <label className="mt-6 block">
            <FieldLabel>Brand mention</FieldLabel>
            <input value={draft.brandTag} onChange={(event) => onChange({ brandTag: event.target.value })} placeholder="@brand" className={inputClassName} />
          </label>
          <label data-field="link" className="mt-6 block">
            <FieldLabel aside={<span className="text-xs font-normal text-neutral-400">Optional</span>}>Link sticker</FieldLabel>
            <input
              value={draft.link}
              onChange={(event) => onChange({ link: event.target.value })}
              placeholder="https://"
              inputMode="url"
              aria-invalid={Boolean(shown.link)}
              aria-describedby={shown.link ? "draft-link-error" : undefined}
              className={cn(inputClassName, shown.link && "border-red-400 focus:border-red-500")}
            />
            <FieldError id="draft-link-error">{shown.link}</FieldError>
          </label>
        </>
      ) : null}

      <div className="mt-8 lg:hidden">
        <FieldLabel>Preview</FieldLabel>
        <div className="mt-3">{preview}</div>
      </div>

      <Button type="submit" variant="dark" size="lg" fullWidth iconLeft={<PaperAirplaneIcon aria-hidden="true" className="size-4" />} className="mt-8" style={{ ...darkGradientButtonStyle, padding: "14px 20px" }}>
        {note ? "Send updated draft" : `Send draft to ${brand}`}
      </Button>
    </form>
  );
}
