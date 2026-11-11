"use client";

import { useState } from "react";
import { ShopperReviewCard } from "@/components/organisms/ShopperReviewCard";
import { SwipeReviewActions, SwipeReviewCard } from "@/components/organisms/SwipeReview";
import { SHOPPERS } from "@/lib/mock-brand";

const CREATOR_IDS = ["theo", "nova", "marcus"];
const CREATORS = CREATOR_IDS.flatMap((id) => SHOPPERS.filter((shopper) => shopper.id === id));

export default function BrandCreatorCardShowcase() {
  const [queue, setQueue] = useState(CREATORS);
  const [hasSwiped, setHasSwiped] = useState(false);
  const [direction, setDirection] = useState<1 | -1 | null>(null);
  const [busy, setBusy] = useState(false);
  const activeCreator = queue[0];

  function handleSwiped() {
    setHasSwiped(true);
    setQueue((current) => {
      const [first, ...rest] = current;
      return [...rest, first];
    });
    setDirection(null);
    setBusy(false);
  }

  function swipe(nextDirection: 1 | -1) {
    if (busy) return;
    setBusy(true);
    setDirection(nextDirection);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-white px-8 py-12">
      <div data-recording-stage="brand-creator-card" className="flex w-full max-w-[760px] flex-col items-center">
        <div className="relative w-full max-w-[34rem]">
          <div aria-hidden className="invisible">
            <ShopperReviewCard shopper={activeCreator} showShader={false} />
          </div>
          <div key={activeCreator.id} className="absolute inset-x-0 top-0">
            <SwipeReviewCard
              onSwiped={handleSwiped}
              enterAfterSwipe={hasSwiped}
              programmaticDirection={direction}
              disabled={busy}
            >
              <ShopperReviewCard shopper={activeCreator} />
            </SwipeReviewCard>
          </div>
        </div>
        <SwipeReviewActions
          onDeny={() => swipe(-1)}
          onUndo={() => undefined}
          onApprove={() => swipe(1)}
          canUndo={false}
          disabled={busy}
          className="mt-10"
        />
      </div>
    </main>
  );
}
