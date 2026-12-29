import { redirect } from "next/navigation";

/** Drafts are sent from the shop itself now. Keeps old links working. */
export default async function Page({ params }: PageProps<"/post-builder/[shopId]">) {
  const { shopId } = await params;
  redirect(`/shops/${encodeURIComponent(shopId)}`);
}
