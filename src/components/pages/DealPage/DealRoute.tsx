"use client";

import { EmptyBag } from "@/components/atoms/EmptyBag";
import { EmptyState } from "@/components/molecules/EmptyState";
import { AccessRevealPage } from "@/components/pages/AccessRevealPage";
import { CreatorShell } from "@/components/templates/CreatorShell";
import { useShop } from "@/lib/store/creator-store";
import DealPage from "./DealPage";

/** Finds the creator's shop for a URL. Shops live in the browser for now, so the server can't look them up. */
export default function DealRoute({ shopId, view = "deal" }: { shopId: string; view?: "deal" | "access" }) {
  const { ready, shop } = useShop(shopId);

  if (!ready) {
    return (
      <CreatorShell>
        <div aria-busy="true" aria-label="Loading your shop" className="h-full" />
      </CreatorShell>
    );
  }
  if (!shop || (view === "access" && !(shop.accessCode || shop.redemptionUrl || shop.accessInstructions))) {
    return (
      <CreatorShell>
        <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
          <EmptyState
            illustration={<EmptyBag />}
            title={shop ? "Your access isn't ready yet" : "Shop not found"}
            description={shop ? `It unlocks once ${shop.brand} confirms your post.` : "This shop isn't in your account, or the link has changed."}
            action={shop ? { label: "Back to your shop", href: `/shops/${shop.id}` } : { label: "Back to My Shops", href: "/shops" }}
          />
        </div>
      </CreatorShell>
    );
  }
  return view === "access" ? <AccessRevealPage shop={shop} /> : <DealPage key={shop.id} shop={shop} />;
}
