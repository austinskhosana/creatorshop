import type { Metadata } from "next";
import DiamondWaitlistPoster from "./_components/DiamondWaitlistPoster";

export const metadata: Metadata = {
  title: "Your mind is worth more than diamonds | Creatorshop",
  description: "Trade posts for the software you use. Join the Creatorshop creator waitlist.",
};

export default function DiamondWaitlistPage() {
  return (
    <>
      <link rel="preload" href="/models/diamond.glb" as="fetch" crossOrigin="anonymous" />
      <DiamondWaitlistPoster />
    </>
  );
}
