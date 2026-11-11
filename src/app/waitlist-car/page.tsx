import type { Metadata } from "next";
import CarWaitlistPoster from "./_components/CarWaitlistPoster";

export const metadata: Metadata = {
  title: "Get in, loser. We pay with posts now. — Creatorshop",
  description: "Trade social media posts for the software you use. Join the Creatorshop creator waitlist.",
};

export default function CarWaitlistPage() {
  return <CarWaitlistPoster />;
}
