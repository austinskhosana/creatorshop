import { MakeAWishForm } from "@/components/organisms/MakeAWishForm";
import { CategoryCard } from "@/components/organisms/CategoryCard";
import { CreatorDirectoryCard } from "@/components/organisms/CreatorDirectoryCard";
import { ListingCard } from "@/components/organisms/ListingCard";
import { ListingHeader } from "@/components/organisms/ListingHeader";
import { PayWithCard } from "@/components/organisms/PayWithCard";
import { ListingsToolbarDemo } from "@/components/organisms/ListingsToolbar";
import { ListingGrid } from "@/components/organisms/ListingGrid";
import { TopBar } from "@/components/organisms/TopBar";
import { PromoBanner } from "@/components/organisms/PromoBanner";
import { CuratedRow } from "@/components/organisms/CuratedRow";
import { Sidebar } from "@/components/organisms/Sidebar";
import { MOCK_LISTINGS } from "@/lib/mock-listings";
import { toListing } from "@/lib/listings/from-product";
import { CampaignCard } from "@/components/organisms/CampaignCard";
import { SectionCard } from "@/components/organisms/SectionCard";
import { KeyReveal } from "@/components/organisms/KeyReveal";
import { DeliveryFormDemo } from "@/components/organisms/DeliveryForm";
import { ShopCard } from "@/components/organisms/ShopCard";
import { SwipeCard } from "@/components/organisms/SwipeCard";
import type { Application } from "@/components/organisms/SwipeCard";
import { CardStackDemo } from "@/components/organisms/CardStack";
import { ReviewedList } from "@/components/organisms/ReviewedList";
import { ReviewedPill } from "@/components/organisms/ReviewedPill";
import { ProfileHeaderDemo } from "@/components/organisms/ProfileHeader";
import { ServicesList } from "@/components/organisms/ServicesList";
import { SocialLinks } from "@/components/organisms/SocialLinks";
import type { SocialLink } from "@/components/organisms/SocialLinks";
import { SocialCapitalCard } from "@/components/organisms/SocialCapitalCard";
import { HeroSection } from "@/components/organisms/HeroSection";
import { BrandHeroSection } from "@/components/organisms/BrandHeroSection";
import { BrandMomentSection } from "@/components/organisms/BrandMomentSection";
import { FeatureGridSection } from "@/components/organisms/FeatureGridSection";
import { PricingSection } from "@/components/organisms/PricingSection";
import { BrandFAQSection } from "@/components/organisms/BrandFAQSection";
import { Navbar } from "@/components/organisms/Navbar";
import { HowItWorksSection } from "@/components/organisms/HowItWorksSection";
import { FAQSection } from "@/components/organisms/FAQSection";
import { Footer } from "@/components/organisms/Footer";
import { ConversationHeader } from "@/components/organisms/ConversationHeader";
import { ConversationThread } from "@/components/organisms/ConversationThread";
import { mockThreads } from "@/lib/mock-messages";
import { MessageComposerDemo } from "@/components/organisms/MessageComposer";
import { ThreadListDemo } from "@/components/organisms/ThreadList";
import { ReceiptPrinterHeader, ReceiptPrinterMachine, ReceiptPrinterOutput, ReceiptPrinterPaper, ReceiptPrinterRoot, ReceiptPrinterScreen, ReceiptPrinterStatus } from "@/components/organisms/ReceiptPrinter";
import { PitchPreview } from "@/components/organisms/PitchPreview";
import { ProductPageCard } from "@/components/organisms/ProductPageCard";
import { ShopperReviewCard } from "@/components/organisms/ShopperReviewCard";
import { COVER_OPTIONS } from "@/lib/profile-covers";
import { BrandShopCardDemo, IntroModalDemo, OutreachSettingsFormDemo, PriceTierEditorDemo, ProductPageCardManageDemo } from "./brand-previews";
import { DEMO_ACCOUNT as BRAND_DEMO_ACCOUNT, DEMO_PRODUCTS as BRAND_DEMO_PRODUCTS, SHOPPERS as BRAND_SHOPPERS } from "@/lib/mock-brand";
import { StorefrontCard } from "@/components/organisms/StorefrontCard";
import type { RegistryEntry } from "./types";

const MOCK_APPLICATION: Application = {
  id: "1",
  creatorId: "c1",
  displayName: "Jordan Lee",
  avatarUrl: null,
  bio: "Lifestyle and travel content creator working with software brands.",
  pitch: "I'll create a 60s TikTok walkthrough of your onboarding flow.",
  niches: ["Lifestyle", "Travel"],
  services: ["TikTok video"],
  audienceSize: "24K",
  deliverable: "TikTok video",
  platform: "TikTok",
  listingName: "Acme Tool",
  appliedAt: new Date().toISOString(),
  instagramUrl: null,
  tiktokUrl: "https://tiktok.com/@jordanlee",
  status: "PENDING",
};

const MOCK_REVIEWED: Application[] = [
  { ...MOCK_APPLICATION, id: "r1", displayName: "Jordan Lee", status: "APPROVED" },
  { ...MOCK_APPLICATION, id: "r2", displayName: "Priya Nair", status: "DENIED" },
  { ...MOCK_APPLICATION, id: "r3", displayName: "Sam Osei", status: "APPROVED" },
];

export const organismsEntries: RegistryEntry[] = [
  {
    name: "Category card",
    level: "organisms",
    description: "3D-tilt shop category tile with a hover gradient.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="grid w-full max-w-xl grid-cols-2 gap-4">
            <CategoryCard
              name="Apparel"
              description="Streetwear, footwear, and accessories."
              href="#"
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M8 4l4-1 4 1 3 3-3 3v11H5V10L2 7l3-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              }
            />
            <CategoryCard
              name="Electronics"
              description="Gadgets, audio, and smart devices."
              href="#"
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="16" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M9 20h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              }
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Creator directory card",
    level: "organisms",
    description: "A creator in the brand's directory, in the shop card's geometry: avatar, total audience, bio, niche tags, platforms, rating and completed shops. The whole card links to the profile.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-72">
            <CreatorDirectoryCard
              href="#"
              name="Theo Bramm"
              handle="theobramm"
              avatar="/creators/theo-bramm.png"
              bio="Notion templates and productivity systems for indie hackers."
              niches={["Productivity", "Indie hacking"]}
              platforms={["Instagram", "X"]}
              audience="130.4K"
              rating={5}
              completedShops={21}
            />
          </div>
        ),
      },
      {
        name: "New shopper",
        preview: (
          <div className="w-72">
            <CreatorDirectoryCard
              href="#"
              name="Kai Okafor"
              handle="kaibuilds"
              bio="Shipping small apps in public and reviewing the dev tools that make it possible."
              niches={["Dev tools", "Building in public"]}
              platforms={["X", "YouTube"]}
              audience="35.7K"
              rating={null}
              completedShops={0}
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Listing card",
    level: "organisms",
    description: "Grey image placeholder, stock count, a bookmark toggle, deliverable tags, retail value, and an Add to cart CTA.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-72">
            <ListingCard
              slug="acme-tool"
              title="Acme Pro"
              description="Automate the busywork so your team can focus on the work that matters."
              deliverables={["IG Reel · 3mo"]}
              retailValue={180}
              slotsRemaining={4}
              totalSlots={10}
            />
          </div>
        ),
      },
      {
        name: "Sold out",
        preview: (
          <div className="w-72">
            <ListingCard
              slug="acme-tool"
              title="Acme Pro"
              description="Automate the busywork so your team can focus on the work that matters."
              deliverables={["IG Reel · 3mo"]}
              retailValue={180}
              slotsRemaining={0}
              totalSlots={10}
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Listing header",
    level: "organisms",
    description: "Brand logo, category, title, and description, centered — sits above the pay-with panel on a listing's detail page.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-md">
            <ListingHeader logoSlug="paper" brandName="Paper" title="Paper Pro" description="An AI-native design canvas where what you draw is real HTML and CSS, not a proprietary file format." category="Design" />
          </div>
        ),
      },
    ],
  },
  {
    name: "Pay with card",
    level: "organisms",
    description: "The campaign brief and the posts a creator can pay with. Access and retail value follow the option picked.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-md">
            <PayWithCard listing={MOCK_LISTINGS[0]} />
          </div>
        ),
      },
      {
        name: "Multiple options",
        preview: (
          <div className="w-full max-w-md">
            <PayWithCard listing={toListing(BRAND_DEMO_PRODUCTS[0], BRAND_DEMO_ACCOUNT, 10)} />
          </div>
        ),
      },
      {
        name: "Sold out",
        preview: (
          <div className="w-full max-w-md">
            <PayWithCard listing={{ ...MOCK_LISTINGS[0], slotsRemaining: 0 }} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Listings toolbar",
    level: "organisms",
    description: "Platform, price-tier, and access-duration filters, an in-stock toggle, a live result count, and a sort dropdown.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-3xl">
            <ListingsToolbarDemo />
          </div>
        ),
      },
    ],
  },
  {
    name: "Listing grid",
    level: "organisms",
    description: "Responsive grid of listing cards with a built-in empty state.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-4xl">
            <ListingGrid
              listings={[
                {
                  slug: "acme-tool",
                  brandName: "Acme",
                  title: "Acme Pro — Workflow Tool",
                  description: "Automate the busywork so your team can focus on the work that matters.",
                  deliverables: ["IG Reel · 3mo"],
                  retailValue: 180,
                  months: 3,
                  slotsRemaining: 4,
                  totalSlots: 10,
                  category: "AI Tools",
                },
                {
                  slug: "beta-app",
                  brandName: "Beta",
                  title: "Beta Team — Design Systems",
                  description: "Keep every screen in sync with a single source of design truth.",
                  deliverables: ["YouTube review · 6mo"],
                  retailValue: 288,
                  months: 6,
                  slotsRemaining: 0,
                  totalSlots: 12,
                  category: "Design",
                },
                {
                  slug: "gamma-ai",
                  brandName: "Gamma",
                  title: "Gamma Growth — Email Marketing",
                  description: "Automated flows and segmentation for creators launching a product.",
                  deliverables: ["X thread · 1mo"],
                  retailValue: 96,
                  months: 3,
                  slotsRemaining: 2,
                  totalSlots: 8,
                  category: "Marketing",
                },
              ]}
            />
          </div>
        ),
      },
      {
        name: "Empty",
        preview: (
          <div className="w-full max-w-3xl">
            <ListingGrid listings={[]} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Promo banner",
    level: "organisms",
    description: "Shop page banner built on Ticket card — pay-with-a-post copy on the shader face, with an admit-one stub carrying the dithered money stack.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-3xl">
            <PromoBanner
              eyebrow="A new way to shop. Built for creators."
              title="Pay with a post."
              description="Shop vetted software from real brands and pay with content. Add products to your cart, check out in one tap, and unlock access when your post goes live."
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Curated row",
    level: "organisms",
    description: "A titled, horizontally-scrollable row of listing cards — used for Featured and Recently added sections on the shop page.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-4xl">
            <CuratedRow
              title="Featured products"
              subtitle="Hand-picked this week"
              listings={[
                {
                  slug: "acme-tool",
                  brandName: "Acme",
                  title: "Acme Pro — Workflow Tool",
                  description: "Automate the busywork so your team can focus on the work that matters.",
                  deliverables: ["IG Reel · 3mo"],
                  retailValue: 180,
                  months: 3,
                  slotsRemaining: 4,
                  totalSlots: 10,
                  category: "AI Tools",
                },
              ]}
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Top bar",
    level: "organisms",
    description: "Slim global header — logo and a cart icon with a live item-count badge.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-lg">
            <TopBar cartCount={2} />
          </div>
        ),
      },
      {
        name: "Empty cart",
        preview: (
          <div className="w-full max-w-lg">
            <TopBar cartCount={0} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Sidebar",
    level: "organisms",
    description: "Light-mode nav rail — search, role-filtered nav with Cart/Messages counts, an optional category slot, and an account block with a real sign-out control.",
    variants: [
      {
        name: "Creator",
        preview: (
          <div className="h-[600px]">
            <Sidebar role="CREATOR" activeHref="/explore" userName="Jordan Lee" cartCount={2} messagesCount={3} />
          </div>
        ),
      },
      {
        name: "Brand",
        preview: (
          <div className="h-[600px]">
            <Sidebar role="BRAND" activeHref="/applications" userName="Jordan Lee" />
          </div>
        ),
      },
      {
        name: "Both",
        preview: (
          <div className="h-[600px]">
            <Sidebar role="BOTH" activeHref="/shops" userName="Jordan Lee" />
          </div>
        ),
      },
    ],
  },
  {
    name: "Campaign card",
    level: "organisms",
    description: "One campaign in a history or list view — logo block, fill rate, delivery rate.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-80">
            <CampaignCard
              campaign={{
                id: "1",
                name: "Acme Tool campaign",
                planName: "Pro plan",
                createdAt: "2026-05-01",
                endedAt: "2026-06-01",
                totalSlots: 10,
                filled: 8,
                delivered: 6,
              }}
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Section card",
    level: "organisms",
    description: "Gradient icon-header content wrapper — was rebuilt separately 4 times before this one.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <SectionCard
              icon={
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97Z" />
                </svg>
              }
              title="Creator Brief"
              description="What the brand is asking for."
            >
              <p className="text-[14px] leading-relaxed text-gray-600">
                Post a 60-second walkthrough of the onboarding flow, highlighting the dashboard.
              </p>
            </SectionCard>
          </div>
        ),
      },
    ],
  },
  {
    name: "Key reveal",
    level: "organisms",
    description: "Masked → revealed access key, with copy-to-clipboard.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <KeyReveal accessKey="ACME-9X7K-2QRT" />
          </div>
        ),
      },
    ],
  },
  {
    name: "Delivery form",
    level: "organisms",
    description: "Link submission for a shop — the fetch to the old /api/shops route was removed; this now simulates the round trip.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <DeliveryFormDemo />
          </div>
        ),
      },
    ],
  },
  {
    name: "Shop card",
    level: "organisms",
    description: "Logo/gradient block, status badge, CTA — one shop in a creator's history.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-56">
            <ShopCard
              shop={{ id: "1", name: "Acme Tool", logoUrl: null, planName: "Pro plan", months: 3, status: "APPROVED" }}
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Swipe card",
    level: "organisms",
    description: "Draggable application card with swipe physics — drag left to pass, right to approve.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="relative h-[420px] w-80">
            <SwipeCard app={MOCK_APPLICATION} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Card stack",
    level: "organisms",
    description: "Swipeable deck of applications for brand review — drag the top card to advance the queue.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: <CardStackDemo />,
      },
    ],
  },
  {
    name: "Reviewed list",
    level: "organisms",
    description: "Collapsible list of already-reviewed applications.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-md">
            <ReviewedList reviewed={MOCK_REVIEWED} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Reviewed pill",
    level: "organisms",
    description: "Floating count pill (fixed to the viewport corner) that opens a bottom sheet — click it to see the real behavior.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: <ReviewedPill reviewed={MOCK_REVIEWED} />,
      },
    ],
  },
  {
    name: "Profile header",
    level: "organisms",
    description: "Avatar, name, location, audience badge, and edit action.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <ProfileHeaderDemo />
          </div>
        ),
      },
    ],
  },
  {
    name: "Services list",
    level: "organisms",
    description: "What a creator offers — a row of service tags.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <ServicesList services={["Instagram Reels", "Stories", "YouTube Reviews", "Blog Posts"]} />
          </div>
        ),
      },
    ],
  },
  {
    name: "Social links",
    level: "organisms",
    description: "A creator's platform links — was 3 inconsistent versions across profile pages.",
    stage: "before",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-96">
            <SocialLinks
              links={
                [
                  {
                    key: "instagramUrl",
                    label: "Instagram",
                    url: "https://instagram.com/ainojohansson",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    ),
                  },
                  {
                    key: "tiktokUrl",
                    label: "TikTok",
                    url: "https://tiktok.com/@ainojohansson",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06Z" />
                      </svg>
                    ),
                  },
                ] satisfies SocialLink[]
              }
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Social capital card",
    level: "organisms",
    description:
      "The core transaction unit as a credit card — card number, holder, expiry, and social handles, with a floating X badge accent. Gently floats in place.",
    variants: [
      {
        name: "Default",
        preview: <SocialCapitalCard />,
      },
    ],
  },
  {
    name: "Hero section",
    level: "organisms",
    description:
      "The landing page hero — logo lockup, the social capital card, a Sign Up CTA, and the pitch copy underneath.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <HeroSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Navbar",
    level: "organisms",
    description: "Marketing nav with a full default header and a compact variant (links + hamburger only, no logo/CTA) for embedding inside a hero.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <Navbar />
          </div>
        ),
      },
      {
        name: "Compact",
        preview: (
          <div className="w-full max-w-5xl bg-white p-6">
            <Navbar variant="compact" />
          </div>
        ),
      },
    ],
  },
  {
    name: "Brand moment section",
    level: "organisms",
    description: "Minimal brand-awareness moment for the top of the brands page — large 3D chrome logo, a heading, and one line of copy.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <BrandMomentSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Feature grid section",
    level: "organisms",
    description: "Placeholder grid of #FAFAFA rounded blocks, sized to match the other brand-page panels — sits after the brand moment scroll section.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <FeatureGridSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Pricing section",
    level: "organisms",
    description: "Brand-page pricing — a custom/enterprise plan next to the $50/month self-serve subscription, sits after the feature grid.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <PricingSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Brand FAQ section",
    level: "organisms",
    description: "FAQ section for the brands page — each question sits in a #FAFAFA rounded box, same treatment as the creator-page FAQ section.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <BrandFAQSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Brand hero section",
    level: "organisms",
    description:
      "The brand-facing landing page hero — centered headline and CTA row, with a gradient panel holding the brand card image.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <BrandHeroSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "How it works section",
    level: "organisms",
    description: "White section with three square-cornered brand-green poster cards walking through the browse → pitch → deliver flow.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl bg-white">
            <HowItWorksSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "FAQ section",
    level: "organisms",
    description: "White section holding a stack of #FAFAFA rounded FAQ items in a centered column, matching the brand-page FAQ section.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl">
            <FAQSection />
          </div>
        ),
      },
    ],
  },
  {
    name: "Footer",
    level: "organisms",
    description: "Super-minimal footer — copyright, Privacy Policy link, and text-only X / LinkedIn links.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="w-full max-w-5xl">
            <Footer />
          </div>
        ),
      },
    ],
  },
  {
    name: "Conversation header",
    level: "organisms",
    description: "The active-thread header above the message log — avatar, name, detail line, and search/more actions.",
    variants: [
      { name: "Default", preview: <ConversationHeader name="Paper" detail="Paper Pro · Instagram carousel" image="/logos/paper.jpeg" online /> },
      { name: "Official", preview: <ConversationHeader name="Austin at Creatorshop" detail="Creatorshop support" image="/Creatorshop Brand Symbol.webp" online official /> },
    ],
  },
  {
    name: "Conversation thread",
    level: "organisms",
    description: "Scrollable message log — groups runs by sender, adds day dividers, and follows the newest message unless you've scrolled up.",
    variants: [
      {
        name: "Default",
        preview: (
          <div className="flex h-[28rem] flex-col">
            <ConversationThread threadId="canva" messages={mockThreads[1].messages} senderName="Canva" senderImage="/logos/canva.jpg" />
          </div>
        ),
      },
      {
        name: "Empty",
        preview: (
          <div className="flex h-48 flex-col">
            <ConversationThread threadId="empty" messages={[]} senderName="Paper" />
          </div>
        ),
      },
    ],
  },
  {
    name: "Message composer",
    level: "organisms",
    description: "The message input row — attach, emoji, and send actions, with Enter-to-send and a disabled empty state.",
    variants: [{ name: "Default", preview: <MessageComposerDemo /> }],
  },
  {
    name: "Thread list",
    level: "organisms",
    description: "The inbox sidebar — header with a new-message action, search, unread filter, and the scrollable conversation list.",
    fullBleed: true,
    variants: [{ name: "Default", preview: <ThreadListDemo /> }],
  },
  {
    name: "Receipt printer",
    level: "organisms",
    description: "A printer that feeds a receipt out of its slot one line at a time — processing, printing, and complete stages. Compose Machine, Header, Status, Screen, Output, and Paper.",
    variants: [
      {
        name: "Processing",
        preview: (
          <ReceiptPrinterRoot stage="processing">
            <ReceiptPrinterMachine>
              <ReceiptPrinterHeader>
                <ReceiptPrinterStatus />
              </ReceiptPrinterHeader>
              <ReceiptPrinterScreen>
                <p className="font-mono text-lg text-white">Order #1042</p>
              </ReceiptPrinterScreen>
            </ReceiptPrinterMachine>
          </ReceiptPrinterRoot>
        ),
      },
      {
        name: "Complete · light",
        preview: (
          <ReceiptPrinterRoot stage="complete" tone="light" animate={false}>
            <ReceiptPrinterMachine>
              <ReceiptPrinterHeader>
                <ReceiptPrinterStatus />
              </ReceiptPrinterHeader>
              <ReceiptPrinterScreen>
                <p className="font-mono text-lg">Order #1042</p>
              </ReceiptPrinterScreen>
            </ReceiptPrinterMachine>
            <ReceiptPrinterOutput>
              <ReceiptPrinterPaper className="text-xs leading-5">
                <p className="text-center text-[11px] tracking-[0.14em] uppercase">Receipt</p>
                <div className="mt-4 flex justify-between"><span>Cursor Pro</span><span>$120</span></div>
                <div className="mt-1 flex justify-between"><span>Higgsfield Starter</span><span>$57</span></div>
                <div className="mt-4 flex justify-between font-bold"><span>Total</span><span>$177</span></div>
              </ReceiptPrinterPaper>
            </ReceiptPrinterOutput>
          </ReceiptPrinterRoot>
        ),
      },
      {
        name: "Complete",
        preview: (
          <ReceiptPrinterRoot stage="complete" animate={false}>
            <ReceiptPrinterMachine>
              <ReceiptPrinterHeader>
                <ReceiptPrinterStatus />
              </ReceiptPrinterHeader>
              <ReceiptPrinterScreen>
                <p className="font-mono text-lg text-white">Order #1042</p>
              </ReceiptPrinterScreen>
            </ReceiptPrinterMachine>
            <ReceiptPrinterOutput>
              <ReceiptPrinterPaper className="text-xs leading-5">
                <p className="text-center text-[11px] tracking-[0.14em] uppercase">Receipt</p>
                <div className="mt-4 flex justify-between"><span>Cursor Pro</span><span>$120</span></div>
                <div className="mt-1 flex justify-between"><span>Higgsfield Starter</span><span>$57</span></div>
                <div className="mt-4 flex justify-between font-bold"><span>Total</span><span>$177</span></div>
              </ReceiptPrinterPaper>
            </ReceiptPrinterOutput>
          </ReceiptPrinterRoot>
        ),
      },
    ],
  },
  {
    name: "Make a wish form",
    level: "organisms",
    description: "Ticket card form for wishing for software that isn't on Creatorshop — accepts a name or URL, catches brands already listed or already wished for. The stub counts the creator's wishes and carries a dithered genie lamp.",
    variants: [{ name: "Default", preview: <MakeAWishForm rows={[]} /> }],
  },
  {
    name: "Product page card",
    level: "organisms",
    description: "A brand's product page in the ListingCard geometry: status, price tiers, stock meter, retail value, Review and an action menu. Dashboard only; creators see the same product on a Listing card.",
    variants: [
      { name: "Live", preview: <ProductPageCardManageDemo /> },
      { name: "Draft", preview: <div className="w-80"><ProductPageCard product={BRAND_DEMO_PRODUCTS[4]} remaining={5} /></div> },
      { name: "Sold out", preview: <div className="w-80"><ProductPageCard product={BRAND_DEMO_PRODUCTS[2]} remaining={0} /></div> },
    ],
  },
  {
    name: "Storefront card",
    level: "organisms",
    description: "A brand's storefront as an object: logo, name, verified mark and tagline over a perforated tear line with cut-out notches, ticket-style facts, and a barcode stub on wide containers. Manage shows open/hidden status and how many pages are in store; public shows the website instead.",
    variants: [
      { name: "Manage", preview: <div className="w-full max-w-4xl"><StorefrontCard account={BRAND_DEMO_ACCOUNT} liveCount={3} /></div> },
      { name: "Public", preview: <div className="w-full max-w-4xl"><StorefrontCard account={BRAND_DEMO_ACCOUNT} liveCount={3} variant="public" /></div> },
      { name: "Hidden · new brand", preview: <div className="w-full max-w-4xl"><StorefrontCard account={{ ...BRAND_DEMO_ACCOUNT, subscription: "none", rating: null, completedShops: 0 }} liveCount={0} /></div> },
    ],
  },
  {
    name: "Brand shop card",
    level: "organisms",
    description: "One approved shop from the brand's side — the My Shops card geometry with the creator up top, a what's-next line, and Review proof / Message / Receipt actions.",
    variants: [
      { name: "Proof to review", preview: <BrandShopCardDemo shopIndex={0} /> },
      { name: "Draft to review", preview: <BrandShopCardDemo shopIndex={2} /> },
      { name: "Awaiting draft", preview: <BrandShopCardDemo shopIndex={1} /> },
      { name: "Overdue", preview: <BrandShopCardDemo shopIndex={4} /> },
      { name: "Access active", preview: <BrandShopCardDemo shopIndex={5} /> },
    ],
  },
  {
    name: "Price tier editor",
    level: "organisms",
    description: "Rows of price tiers — content type, access duration, retail value — with add/remove. Stacks below a 32rem container, so it fits a narrow form column.",
    variants: [{ name: "Default", preview: <PriceTierEditorDemo /> }],
  },
  {
    name: "Shopper review card",
    level: "organisms",
    description: "The one creator profile card — the creator's own profile, a brand's view of them, shopper review, the directory deck and the landing demo all render it from the same public-profile data. Inset banner (or the creator's chosen cover), track record beside the avatar, niches and audience in one row, two example posts; `full` shows the whole bio and every post for profile pages. Sized to fit one viewport, and grows into a taller slot banner-first. Stats drop under the handle below a 32rem container.",
    variants: [
      { name: "Returning shopper", preview: <div className="w-full max-w-[34rem]"><ShopperReviewCard shopper={BRAND_SHOPPERS[1]} showShader={false} /></div> },
      { name: "New shopper", preview: <div className="w-full max-w-[34rem]"><ShopperReviewCard shopper={BRAND_SHOPPERS[4]} showShader={false} /></div> },
      { name: "Profile page · full", preview: <div className="w-full max-w-[34rem]"><ShopperReviewCard shopper={BRAND_SHOPPERS[2]} showShader={false} full /></div> },
      { name: "Custom cover", preview: <div className="w-full max-w-[34rem]"><ShopperReviewCard shopper={{ ...BRAND_SHOPPERS[0], coverId: COVER_OPTIONS.find((option) => !option.shader)?.id }} showShader={false} /></div> },
    ],
  },
  {
    name: "Pitch preview",
    level: "organisms",
    description: "The creator's pitch at checkout, before it goes to brands: their public profile in the same card brands review, with a way to edit it.",
    variants: [
      { name: "Default", preview: <div className="w-full max-w-[34rem]"><PitchPreview profile={BRAND_SHOPPERS[1]} showShader={false} /></div> },
    ],
  },
  {
    name: "Intro modal",
    level: "organisms",
    description: "The brand's intro in one modal, wherever it comes up. The first right swipe and the deck's auto-send button run the same two steps — write the intro beside a live preview, then pick what a right swipe does and the campaign — ending in send or save. With an intro saved, a right swipe that doesn't auto-send opens it filled in for that creator. Nothing reaches a creator until the brand presses send; cancelling a swipe brings the card back.",
    variants: [
      { name: "First swipe · write your intro", preview: <IntroModalDemo /> },
      { name: "Auto-send button · edit", preview: <IntroModalDemo variant="edit" /> },
      { name: "Saved intro · review", preview: <IntroModalDemo variant="review" /> },
      { name: "Auto-send paused", preview: <IntroModalDemo variant="paused" /> },
    ],
  },
  {
    name: "Outreach settings form",
    level: "organisms",
    description: "Everything a right swipe sends, on one page: the intro beside its preview, review-each-one vs send-automatically, and the campaign that follows. Settings → Intro message. Built from the same pieces as the intro modal.",
    variants: [
      { name: "Starting draft", preview: <OutreachSettingsFormDemo /> },
      { name: "Saved · auto-send on", preview: <OutreachSettingsFormDemo saved /> },
    ],
  },
];
