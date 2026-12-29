import type { ContentType } from "@/lib/content-types";
import type { ReceivedDraft } from "@/lib/data/brand-schema";
import type { Shop, ShopDraft } from "@/lib/data/schema";

/** A file the creator picked, shown from memory. */
export interface DraftMedia {
  id: string;
  url: string;
  kind: "image" | "video";
}

/** A draft as it's being put together: what gets sent, plus the files themselves. */
export interface WorkingDraft {
  caption: string;
  posts: { id: string; text: string }[];
  brandTag: string;
  link: string;
  media: DraftMedia[];
}

/**
 * Drafts by shop id, for as long as the tab is open, so leaving a shop and coming back keeps the
 * work. Files are too big for localStorage: a refresh drops them until uploads land in real storage.
 */
const drafts = new Map<string, WorkingDraft>();

export const saveWorkingDraft = (shopId: string, draft: WorkingDraft) => void drafts.set(shopId, draft);

const newPost = (text = "") => ({ id: crypto.randomUUID(), text });
export { newPost as newThreadPost };

/** The draft in progress, else the one last sent, else an empty one. */
export function loadWorkingDraft(shop: Shop, contentType: ContentType): WorkingDraft {
  const saved = drafts.get(shop.id);
  if (saved) return saved;
  const sent = shop.draft;
  const minPosts = contentType.layout === "thread" ? contentType.range?.min ?? 2 : 0;
  return {
    caption: sent?.caption ?? "",
    posts: sent?.posts.length ? sent.posts.map(newPost) : Array.from({ length: minPosts }, () => newPost()),
    brandTag: sent?.brandTag ?? `@${shop.brand.toLowerCase().replace(/[^a-z0-9._]/g, "")}`,
    link: sent?.link ?? "",
    media: sent?.media ?? [],
  };
}

export function toDraftMedia(file: File): DraftMedia {
  return { id: crypto.randomUUID(), url: URL.createObjectURL(file), kind: file.type.startsWith("video/") ? "video" : "image" };
}

export function toShopDraft(draft: WorkingDraft): Omit<ShopDraft, "sentAt"> {
  // Fresh uploads are blob: URLs, which stop working once the tab closes.
  const stored = draft.media.filter((media) => !media.url.startsWith("blob:"));
  return { caption: draft.caption.trim(), posts: draft.posts.map((post) => post.text.trim()), brandTag: draft.brandTag.trim(), link: draft.link.trim(), mediaCount: draft.media.length, media: stored.length === draft.media.length ? stored : undefined };
}

/** A draft the brand received, in the shape the preview draws. */
export function fromReceivedDraft(draft: ReceivedDraft): WorkingDraft {
  return { caption: draft.caption, posts: draft.posts.map((text, index) => ({ id: String(index), text })), brandTag: draft.brandTag, link: draft.link, media: draft.media };
}

export function isLink(value: string) {
  return /^https?:\/\/\S+\.\S+/.test(value.trim());
}

export interface DraftProblems {
  media?: string;
  caption?: string;
  posts?: string;
  link?: string;
}

/** Everything that stops a draft being sent, by field. Empty when it's ready. */
export function draftProblems(draft: WorkingDraft, contentType: ContentType): DraftProblems {
  const { layout, textLimit, range } = contentType;
  const problems: DraftProblems = {};
  const min = layout === "video" ? 1 : range?.min ?? 1;

  if (layout === "thread") {
    if (draft.posts.some((post) => post.text.trim() === "")) problems.posts = "Every post needs some text.";
    else if (draft.posts.some((post) => post.text.length > textLimit)) problems.posts = `Shorten any post over ${textLimit} characters.`;
    return problems;
  }

  if (draft.media.length < min) {
    problems.media =
      layout === "video" ? "Add your video." : layout === "story" ? "Add at least 1 frame." : min === 1 ? "Add an image or video." : `Add at least ${min} slides.`;
  }
  if (layout === "story") {
    if (draft.link.trim() !== "" && !isLink(draft.link)) problems.link = "Enter a full link, like https://example.com.";
  } else if (draft.caption.trim() === "") {
    problems.caption = "Add the caption you'll post with.";
  } else if (draft.caption.length > textLimit) {
    problems.caption = `Shorten your caption to ${textLimit.toLocaleString("en-US")} characters or fewer.`;
  }
  return problems;
}
