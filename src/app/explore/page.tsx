import { Suspense } from "react";
import { ExploreSoftwarePage } from "@/components/pages/ExploreSoftwarePage";

export const metadata = {
  title: "Shop — Creatorshop",
};

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ExploreSoftwarePage />
    </Suspense>
  );
}
