import type { Metadata } from "next";
import BasketballWaitlistPoster from "./_components/BasketballWaitlistPoster";

export const metadata: Metadata = {
  title: "The ball is in your court — Creatorshop",
  description: "A new way to shop built for creators. Trade posts as payment.",
};

export default function BasketballWaitlistPage() {
  return <BasketballWaitlistPoster />;
}
