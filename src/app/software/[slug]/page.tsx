import { ListingRoute } from "@/components/pages/ListingDetailPage";

export const metadata = { title: "Product — Creatorshop" };

export default async function SoftwareListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ListingRoute slug={decodeURIComponent(slug)} />;
}
