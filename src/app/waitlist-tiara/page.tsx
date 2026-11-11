import type { Metadata } from "next";
import TiaraWaitlistPoster from "./_components/TiaraWaitlistPoster";

export const metadata: Metadata = {
  title: "Internet royalty | Creatorshop",
  description: "Trade posts as payment. Join the Creatorshop creator waitlist.",
};

export default function TiaraWaitlistPage() {
  return <TiaraWaitlistPoster />;
}
