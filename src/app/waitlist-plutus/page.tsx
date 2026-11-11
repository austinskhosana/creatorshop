import type { Metadata } from "next";
import { Jacquard_12 } from "next/font/google";
import PlutusWaitlistPoster from "./_components/PlutusWaitlistPoster";

const jacquard = Jacquard_12({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jacquard",
});

export const metadata: Metadata = {
  title: "Rich in influence | Creatorshop",
  description:
    "Creatorshop turns creator influence into buying power. Trade posts as payment.",
};

export default function PlutusWaitlistPage() {
  return (
    <div className={jacquard.variable}>
      <PlutusWaitlistPoster />
    </div>
  );
}
