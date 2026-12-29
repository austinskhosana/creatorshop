import { BrandDraftPage } from "@/components/pages/BrandDraftPage";

export const metadata = { title: "Draft — Creatorshop for brands" };

export default async function Page({ params }: PageProps<"/brand/shops/[shopId]">) {
  const { shopId } = await params;
  return <BrandDraftPage shopId={shopId} />;
}
