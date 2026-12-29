"use client";

import { EditProfileLink } from "@/components/atoms/EditProfileLink";
import { ShopperReviewCard } from "@/components/organisms/ShopperReviewCard";
import { CreatorShell } from "@/components/templates/CreatorShell";
import { toPublicProfile } from "@/lib/public-profile";
import { useProfile } from "@/lib/store/creator-store";

/** The creator's own profile, in the same card and from the same data brands review them with. */
export default function CreatorProfilePage() {
  const profile = toPublicProfile(useProfile());

  return (
    <CreatorShell>
      <main className="relative min-h-screen w-full px-4 py-6 sm:px-5 sm:py-8">
        <div className="flex min-h-[calc(100vh-3rem)] w-full items-center justify-center sm:min-h-[calc(100vh-4rem)]">
          <div className="w-full max-w-[34rem]">
            <div className="flex justify-end">
              <EditProfileLink />
            </div>

            <ShopperReviewCard shopper={profile} full titleAs="h1" className="mt-3" />
          </div>
        </div>
      </main>
    </CreatorShell>
  );
}
