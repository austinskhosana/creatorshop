import { DealRoute } from "@/components/pages/DealPage";

export const metadata = { title: "Your shop — Creatorshop" };

export default async function Page({ params }: PageProps<"/shops/[shopId]">) {
  const { shopId } = await params;
  return <DealRoute shopId={shopId} />;
}
