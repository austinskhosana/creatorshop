import type { Metadata } from "next";
import SprayWaitlistPoster from "./_components/SprayWaitlistPoster";

export const metadata: Metadata = {
  title: "Pay with a post | Creatorshop",
  description: "Trade posts as payment. Join the Creatorshop creator waitlist.",
};

export default function SprayWaitlistPage() {
  return <SprayWaitlistPoster />;
}
