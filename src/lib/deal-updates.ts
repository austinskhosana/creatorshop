import type { MessageContent } from "@/components/molecules/MessageBubble";
import type { DealUpdate } from "@/lib/data/schema";

/** Adds a decision to a shop's history. */
export function logUpdate(updates: DealUpdate[] | undefined, kind: DealUpdate["kind"], note?: string): DealUpdate[] {
  return [...(updates ?? []), { id: crypto.randomUUID(), kind, at: new Date().toISOString(), ...(note ? { note } : {}) }];
}

const DID: Record<DealUpdate["kind"], string> = {
  "changes-requested": "asked for changes",
  "draft-approved": "approved the draft",
  "post-returned": "sent the post back",
};

/** A decision as a card in a thread. `who` is the brand's name, or "You" when the brand is reading. */
export function updateContent(update: DealUpdate, { who, deal, href }: { who: string; deal: string; href: string }): MessageContent {
  return { type: "update", title: `${who} ${DID[update.kind]}`, detail: deal, note: update.note, href, action: update.kind === "post-returned" ? "View shop" : "View draft" };
}
