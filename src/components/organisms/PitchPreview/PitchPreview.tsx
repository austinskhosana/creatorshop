import { EditProfileLink } from "@/components/atoms/EditProfileLink";
import { ShopperReviewCard } from "@/components/organisms/ShopperReviewCard";
import type { Shopper } from "@/lib/data/brand-schema";

interface PitchPreviewProps {
  profile: Shopper;
  /** Turn off the animated banner in previews. */
  showShader?: boolean;
}

/** The creator's pitch before they send it: their profile, in the card brands decide from. */
export default function PitchPreview({ profile, showShader }: PitchPreviewProps) {
  return (
    <section aria-labelledby="pitch-preview-heading">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 id="pitch-preview-heading" className="text-base font-semibold tracking-[-0.02em] text-neutral-950">Your pitch</h2>
          <p className="mt-0.5 text-[13px] leading-5 text-neutral-500">This is what brands see.</p>
        </div>
        <EditProfileLink />
      </div>
      <ShopperReviewCard shopper={profile} full showShader={showShader} className="mt-4" />
    </section>
  );
}
