import { redirect } from "next/navigation";

/** Products used to have a second page here. Links to it open the one in the shop. */
export default async function Page({ params }: { params: Promise<{ brand: string; product: string }> }) {
  const { product } = await params;
  redirect(`/software/${product}`);
}
