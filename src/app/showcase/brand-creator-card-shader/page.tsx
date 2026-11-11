import { ShopperReviewCard } from "@/components/organisms/ShopperReviewCard";
import { SHOPPERS } from "@/lib/mock-brand";

const creator = SHOPPERS.find((shopper) => shopper.id === "theo")!;

export default function BrandCreatorCardShaderShowcase() {
  return (
    <main className="grid min-h-screen place-items-center bg-white px-8 py-12">
      <div data-recording-stage="brand-creator-card-shader" className="w-full max-w-[34rem]">
        <ShopperReviewCard shopper={creator} />
      </div>
    </main>
  );
}
