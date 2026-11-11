import type { Metadata } from "next";
import KnightWaitlistPoster from "./_components/KnightWaitlistPoster";

export const metadata: Metadata = {
  title: "King of the feed | Creatorshop",
  description: "Trade posts as payment. Join the Creatorshop creator waitlist.",
};

export default function KnightWaitlistPage() {
  return <KnightWaitlistPoster />;
}
