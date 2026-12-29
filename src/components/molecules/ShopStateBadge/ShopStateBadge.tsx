import type { ShopState } from "@/lib/mock-creator";
import StatusPill, { type StatusTone } from "@/components/molecules/StatusPill/StatusPill";

const copy: Record<ShopState, string> = { pending: "Shop in review", approved: "Shop approved", draft: "Draft in review", ready: "Draft approved", posted: "Proof in review", active: "Access active", expired: "Access expired", overdue: "Post overdue", declined: "Shop declined", withdrawn: "Shop withdrawn" };

const tone: Record<ShopState, StatusTone> = {
  pending: "waiting",
  approved: "success",
  draft: "progress",
  ready: "success",
  posted: "progress",
  active: "success",
  expired: "muted",
  overdue: "danger",
  declined: "danger",
  withdrawn: "neutral",
};

/** `sentBack` is for a draft or post the brand returned with a note. */
export default function ShopStateBadge({ state, sentBack = false }: { state: ShopState; sentBack?: boolean }) {
  if (sentBack && state === "approved") return <StatusPill tone="waiting" label="Changes requested" />;
  if (sentBack && state === "ready") return <StatusPill tone="waiting" label="Post sent back" />;
  return <StatusPill tone={tone[state]} label={copy[state]} />;
}
