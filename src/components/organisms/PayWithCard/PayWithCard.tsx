"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { CheckIcon } from "@heroicons/react/24/solid";
import Button from "@/components/atoms/Button/Button";
import { CampaignBrief } from "@/components/molecules/CampaignBrief";
import PaymentOptionRow from "@/components/molecules/PaymentOptionRow/PaymentOptionRow";
import { CAMPAIGN_DAYS, formatAccess, getListingOffers, isOnShelf } from "@/lib/listings/offers";
import { creatorStore, useCartItem } from "@/lib/store/creator-store";
import type { Listing } from "@/lib/listings/types";

interface PayWithCardProps {
  listing: Listing;
  onAddToCart?: (offerId: string) => void;
}

function CartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
      <circle cx="9" cy="20" r="1.1" />
      <circle cx="17" cy="20" r="1.1" />
      <path d="M2.5 3.5h2.1l1.8 10.9a1.75 1.75 0 0 0 1.73 1.47h8.6a1.75 1.75 0 0 0 1.73-1.47L19.9 7.5H5.9" />
    </svg>
  );
}

export default function PayWithCard({ listing, onAddToCart }: PayWithCardProps) {
  const { slotsRemaining } = listing;
  const offers = getListingOffers(listing);
  const cartItem = useCartItem(listing.slug);
  // Null until the creator picks one, so the selection follows the cart's choice after hydration.
  const [pickedOfferId, setPickedOfferId] = useState<string | null>(null);
  const selectedOfferId = pickedOfferId ?? cartItem?.offerId ?? offers[0]?.id;
  const [justAdded, setJustAdded] = useState(false);
  const router = useRouter();
  const selectedOffer = offers.find((offer) => offer.id === selectedOfferId) ?? offers[0];
  const soldOut = slotsRemaining === 0;
  // Only the brand can open a page that isn't in the shop.
  const hidden = !isOnShelf(listing);
  const inCart = cartItem?.offerId === selectedOfferId;
  const cartIconControls = useAnimationControls();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!justAdded) return;
    const timeout = setTimeout(() => setJustAdded(false), 1800);
    return () => clearTimeout(timeout);
  }, [justAdded]);

  async function handleAddToCart() {
    if (inCart && !justAdded) {
      router.push("/cart");
      return;
    }
    if (!selectedOfferId) return;
    if (reduceMotion) {
      await cartIconControls.start({ opacity: [1, 0.4, 1], transition: { duration: 0.3, ease: "easeOut" } });
    } else {
      await cartIconControls.start({ scale: 1.3, rotate: -12, transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } });
      await cartIconControls.start({ scale: 1, rotate: 0, transition: { type: "spring", duration: 0.4, bounce: 0.3 } });
    }
    creatorStore.addToCart(listing.slug, selectedOfferId);
    setJustAdded(true);
    onAddToCart?.(selectedOfferId);
  }

  return (
    <div className="w-full rounded-[14px] border border-neutral-200 bg-white p-5 sm:p-[22px]">
      <CampaignBrief
        listing={listing}
        rows={[
          { label: "Timeline", value: `${listing.deadlineDays ?? CAMPAIGN_DAYS} days` },
          { label: "Access", value: formatAccess(selectedOffer?.months ?? listing.months) },
          { label: "Retail value", value: `$${selectedOffer?.retailValue ?? listing.retailValue}` },
        ]}
      />

      <p className="mt-6 text-[11px] font-semibold tracking-[0.1em] text-neutral-400 uppercase">Pay with</p>

      <div role="radiogroup" aria-label="Pay with" className="mt-2.5 flex flex-col gap-2">
        {offers.map((offer) => (
          <PaymentOptionRow
            key={offer.id}
            label={offer.label}
            meta={`Access for ${offer.months} month${offer.months === 1 ? "" : "s"}`}
            selected={selectedOfferId === offer.id}
            onSelect={() => setPickedOfferId(offer.id)}
            showPrice={false}
          />
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Button
          variant="dark"
          size="lg"
          fullWidth
          disabled={soldOut || hidden}
          onClick={handleAddToCart}
          iconLeft={
            justAdded ? (
              <CheckIcon aria-hidden="true" className="h-4 w-4" />
            ) : (
              <motion.span className="inline-flex" animate={cartIconControls}>
                <CartIcon />
              </motion.span>
            )
          }
          className="min-h-[48px] rounded-[9px] text-[14px] tracking-[-0.01em]"
          style={{
            borderRadius: "9px",
            padding: "8px 14px",
            fontWeight: 500,
            letterSpacing: "normal",
            background: "linear-gradient(180deg, #323232 0%, #222222 100%)",
            boxShadow: [
              "inset 0 0.5px 1px rgba(255,255,255,0.15)",
              "inset 0 -1px 1.2px 0.35px rgba(18,18,18,1)",
              "0 2px 3px -1px rgba(13,13,13,0.5)",
              "0 0 0 1px rgba(51,51,51,1)",
            ].join(", "),
          }}
        >
          {soldOut ? "Sold out" : justAdded ? "Added to cart" : inCart ? "In cart · View cart" : cartItem ? "Update cart" : "Add to cart"}
        </Button>
      </div>
    </div>
  );
}
