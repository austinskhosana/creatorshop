import { ListingDetailPage } from "@/components/pages/ListingDetailPage";
import { DealPage } from "@/components/pages/DealPage";
import { ExploreSoftwarePage } from "@/components/pages/ExploreSoftwarePage";
import { DEMO_ACCOUNT, DEMO_PRODUCTS } from "@/lib/mock-brand";
import { MOCK_LISTINGS } from "@/lib/mock-listings";
import { toListing } from "@/lib/listings/from-product";
import { GenieIndexPage } from "@/components/pages/GenieIndexPage";
import { CartPage } from "@/components/pages/CartPage";
import { MessagesPage } from "@/components/pages/MessagesPage";
import { BrandAuthPage } from "@/components/pages/BrandAuthPage";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { CREATOR_SHOPS } from "@/lib/mock-creator";
import { BrandDraftDemo } from "./brand-previews";
import type { Shop } from "@/lib/data/schema";
import type { RegistryEntry } from "./types";

/** A sample shop at a given stage, with nothing sent unless the stage says so. Its own id keeps previews from changing the creator's real shops. */
const dealPreview = (key: string, patch: Partial<Shop>): Shop => ({ ...CREATOR_SHOPS.find((shop) => shop.id === "canva")!, id: `preview-${key}`, draft: undefined, brandNote: undefined, ...patch });

export const pagesEntries: RegistryEntry[] = [
  {
    name: "Explore software",
    level: "pages",
    description: "The shop — creators browse software to pay for with a post. Sidebar search and category counts, an access-length/sort toolbar, and a grid of grey-placeholder product cards. Light mode, editorial density, Toolfolio-inspired.",
    fullBleed: true,
    variants: [
      {
        name: "Default",
        preview: <ExploreSoftwarePage />,
      },
    ],
  },
  {
    name: "The Genie Index",
    level: "pages",
    description: "Creators wish for software that isn't on Creatorshop yet — a Make a wish banner above The Genie Index heading, All / My wishes tabs, and a grid of wish cards.",
    fullBleed: true,
    variants: [
      {
        name: "Default",
        preview: <GenieIndexPage />,
      },
    ],
  },
  {
    name: "Cart",
    level: "pages",
    description: "The basket before checkout — line items with a remove action on the left, a sticky transaction summary and CTA on the right, and an empty state pointing back to Shop.",
    fullBleed: true,
    variants: [
      {
        name: "Default",
        preview: <CartPage />,
      },
      {
        name: "Empty",
        preview: <CartPage items={[]} />,
      },
    ],
  },
  {
    name: "Software listing",
    level: "pages",
    description: "The one product page, for sample listings and brands' own products alike: logo, description and the campaign brief with its pay-with options, beside the brand's references. A brand looking at its own product gets a notice with the way back to the editor.",
    fullBleed: true,
    variants: [
      {
        name: "Default",
        preview: <ListingDetailPage listing={MOCK_LISTINGS[0]} />,
      },
      {
        name: "Multiple deliverables",
        preview: <ListingDetailPage listing={toListing(DEMO_PRODUCTS[0], DEMO_ACCOUNT, 10)} />,
      },
    ],
  },
  {
    name: "Deal page",
    level: "pages",
    description: "One shop from approval to access, on the same layout as the brand's draft review. What just happened and what to do next come first, with the brief as plain text below. The draft sits alongside once there is one; before that, the brand's references do.",
    fullBleed: true,
    variants: [
      { name: "Waiting on the brand", preview: <DealPage shop={dealPreview("pending", { state: "pending", deadline: undefined, creatorAccess: undefined })} /> },
      { name: "Approved", preview: <DealPage shop={dealPreview("approved", {})} /> },
      { name: "Approved, X thread", preview: <DealPage shop={dealPreview("thread", { tier: "X thread" })} /> },
      { name: "Changes requested", preview: <DealPage shop={dealPreview("changes", { draft: CREATOR_SHOPS.find((shop) => shop.id === "higgsfield")!.draft, brandNote: "Love the opening. Could you show the product a little earlier?" })} /> },
      { name: "Draft in review", preview: <DealPage shop={dealPreview("draft", { state: "draft", draft: { caption: "Three templates I use every week. #ad", posts: [], brandTag: "", link: "", mediaCount: 0, sentAt: "2026-09-28T09:00:00.000Z" } })} /> },
      { name: "Draft approved", preview: <DealPage shop={dealPreview("ready", { state: "ready" })} /> },
      { name: "Access ready", preview: <DealPage shop={dealPreview("active", { state: "active", accessEnd: "Jan 3, 2027" })} /> },
    ],
  },
  {
    name: "Brand draft review",
    level: "pages",
    description: "The creator's draft as it will look once posted, then its caption, what the brand asked for, and one decision: approve it, or say what to change. Only the decision gets a card, and it stays in reach on desktop. Shown without the app shell, which needs a signed-in brand.",
    fullBleed: true,
    variants: [
      { name: "TikTok video", preview: <BrandDraftDemo shopIndex={2} /> },
      { name: "X thread", preview: <BrandDraftDemo shopIndex={3} /> },
      { name: "Changes requested", preview: <BrandDraftDemo shopIndex={2} patch={{ state: "approved", draftNote: "Could you show the template in the first 3 seconds?" }} /> },
      { name: "Approved", preview: <BrandDraftDemo shopIndex={2} patch={{ state: "ready" }} /> },
      { name: "Waiting for the draft", preview: <BrandDraftDemo shopIndex={1} /> },
    ],
  },
  {
    name: "Messages",
    level: "pages",
    description: "Inbox and conversation view — a thread list sidebar next to a message log with a composer, mirroring the shop's DM experience. With no threads at all it shows an empty envelope pointing back to the shop.",
    fullBleed: true,
    variants: [
      { name: "Default", preview: <MessagesPage /> },
      { name: "Empty", preview: <MessagesPage threads={[]} /> },
    ],
  },
  {
    name: "Not found",
    level: "pages",
    description: "The 404 for missing listings, profiles and shops and for any unknown URL: a lost compass over two ways back. The brand side swaps the actions for its own.",
    fullBleed: true,
    variants: [
      { name: "Default", preview: <NotFoundPage /> },
      { name: "Brand", preview: <NotFoundPage action={{ label: "Browse creators", href: "/brand/creators" }} secondaryAction={{ label: "Back to storefront", href: "/brand" }} /> },
    ],
  },
  {
    name: "Brand sign-up",
    level: "pages",
    description: "The way into the brand side from the /brands landing page: account → storefront → $50/month subscription, with the landing hero's card visual on the right. Sign-in variant opens the Fernpad demo merchant.",
    fullBleed: true,
    variants: [
      { name: "Sign up", preview: <BrandAuthPage mode="signup" /> },
      { name: "Sign in", preview: <BrandAuthPage mode="signin" /> },
    ],
  },
];
