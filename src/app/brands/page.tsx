import { Navbar } from "@/components/organisms/Navbar";
import { BrandMomentSection } from "@/components/organisms/BrandMomentSection";
import { BrandHeroSection } from "@/components/organisms/BrandHeroSection";
import { CreatorArmySection } from "@/components/organisms/CreatorArmySection";
import { FeatureGridSection } from "@/components/organisms/FeatureGridSection";
import { PricingSection } from "@/components/organisms/PricingSection";
import { BrandFAQSection } from "@/components/organisms/BrandFAQSection";
import { Footer } from "@/components/organisms/Footer";
import { WaitlistModalProvider } from "@/components/organisms/WaitlistModal";

export default function BrandsPage() {
  return (
    <WaitlistModalProvider audience="brand">
      <div>
        <Navbar cta={{ label: "Join waitlist", href: "/brand/signup", opensWaitlist: true }} signInHref="/brand/signin" />
        <BrandHeroSection />
        <BrandMomentSection />
        <CreatorArmySection />
        <FeatureGridSection />
        <PricingSection />
        <BrandFAQSection />
        <Footer />
      </div>
    </WaitlistModalProvider>
  );
}
