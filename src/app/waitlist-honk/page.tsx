import type { Metadata } from "next";
import HonkWaitlist from "./_components/HonkWaitlist";

export const metadata: Metadata = {
  title: "You set this page on fire | Creatorshop",
  description: "Pay with a post instead. Join the Creatorshop creator waitlist.",
};

export default function HonkWaitlistPage() {
  return <HonkWaitlist />;
}
