"use client";

import { MessagesPage } from "@/components/pages/MessagesPage";
import type { Shop } from "@/lib/data/schema";
import { updateContent } from "@/lib/deal-updates";
import { foldMessages, mockThreads, stamp, type ChatMessage, type InboxThread } from "@/lib/mock-messages";
import { useShops } from "@/lib/store/creator-store";
import { getBrandLogo } from "@/components/atoms/BrandLogo/BrandLogo";

const threadFor = (shop: Shop): Omit<InboxThread, "id" | "messages"> => ({ participant: "brand", name: shop.brand, detail: `${shop.product} · ${shop.tier}`, image: getBrandLogo(shop.brandSlug ?? shop.listingSlug) });

/**
 * The creator's inbox: one thread per brand, with that brand's decisions on their drafts and posts.
 * "Message" from a shop opens the brand's thread, starting an empty one if they haven't talked yet.
 */
export default function CreatorMessagesPage({ threadId }: { threadId?: string }) {
  const shops = useShops();
  const received = new Map<string, ChatMessage[]>();
  const decisions = shops.flatMap((shop) => (shop.updates ?? []).map((update) => ({ shop, update }))).sort((a, b) => a.update.at.localeCompare(b.update.at));
  for (const { shop, update } of decisions) {
    const content = updateContent(update, { who: shop.brand, deal: `${shop.product} · ${shop.tier}`, href: `/shops/${shop.id}` });
    received.set(shop.listingSlug, [...(received.get(shop.listingSlug) ?? []), { id: update.id, from: "them", ...stamp(update.at), content }]);
  }
  const folded = foldMessages(mockThreads, received, (id) => threadFor(shops.find((shop) => shop.listingSlug === id)!));
  const opened = shops.find((shop) => shop.listingSlug === threadId);
  const threads = opened && !folded.some((thread) => thread.id === threadId) ? [{ id: opened.listingSlug, messages: [], ...threadFor(opened) }, ...folded] : folded;
  // The inbox picks its open thread once. A thread for a shop saved in this browser only exists after hydration, so remount when it appears.
  const found = threads.some((thread) => thread.id === threadId);

  return <MessagesPage key={`${threadId ?? "inbox"}:${found}`} threads={threads} initialThreadId={threadId} />;
}
