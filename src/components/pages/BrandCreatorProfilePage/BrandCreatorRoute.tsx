"use client";

import { EmptyBag } from "@/components/atoms/EmptyBag";
import { EmptyState } from "@/components/molecules/EmptyState";
import { BrandShell } from "@/components/templates/BrandShell";
import { CREATOR } from "@/lib/mock-creator";
import { useShopperLookup } from "@/lib/store/shoppers";
import BrandCreatorProfilePage from "./BrandCreatorProfilePage";

/** Finds a creator who isn't one of the samples. Their profile lives in the browser for now, so the server can't look it up. */
export default function BrandCreatorRoute({ handle }: { handle: string }) {
  const creator = useShopperLookup()(CREATOR.id);
  if (creator?.handle === handle) return <BrandCreatorProfilePage shopper={creator} />;

  return (
    <BrandShell>
      <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
        <EmptyState
          illustration={<EmptyBag />}
          title="Creator not found"
          description="They may have changed their username, or the link is wrong."
          action={{ label: "Browse creators", href: "/brand/creators" }}
        />
      </div>
    </BrandShell>
  );
}
