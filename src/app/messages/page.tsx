import { CreatorMessagesPage } from "@/components/pages/CreatorMessagesPage";
export const metadata = { title: "Messages — Creatorshop" };

export default async function Page({ searchParams }: PageProps<"/messages">) {
  const { thread } = await searchParams;
  return <CreatorMessagesPage threadId={typeof thread === "string" ? thread : undefined} />;
}
