import PromoBanner from "@/components/organisms/PromoBanner/PromoBanner";

export default function ExploreTicketShowcasePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-white px-16">
      <div data-recording-stage="explore-ticket-banner" className="w-full max-w-[1360px]">
        <PromoBanner
          eyebrow="A new way to shop. Built for creators."
          title="Pay with a post."
          description="Shop vetted software from real brands and pay with content. Add products to your cart, check out in one tap, and unlock access when your post goes live."
        />
      </div>
    </main>
  );
}
