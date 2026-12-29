import { DealRoute } from "@/components/pages/DealPage";

export const metadata = { title: "Reveal your access — Creatorshop" };

export default async function Page({ params }: PageProps<"/shops/[shopId]/access">) {
  const { shopId } = await params;
  return <DealRoute shopId={shopId} view="access" />;
}
