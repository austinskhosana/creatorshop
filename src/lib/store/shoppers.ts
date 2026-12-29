import { useMemo } from "react";
import type { Shopper } from "@/lib/data/brand-schema";
import { getShopper } from "@/lib/mock-brand";
import { CREATOR } from "@/lib/mock-creator";
import { toPublicProfile } from "@/lib/public-profile";
import { useProfile } from "@/lib/store/creator-store";

export type ShopperLookup = (id: string) => Shopper | undefined;

/**
 * Finds a creator for the brand's screens: the sample ones, and the creator using this browser, whose
 * profile is always their current one.
 */
export function useShopperLookup(): ShopperLookup {
  const profile = useProfile();
  return useMemo(() => {
    const creator = toPublicProfile(profile);
    return (id) => (id === CREATOR.id ? creator : getShopper(id));
  }, [profile]);
}
