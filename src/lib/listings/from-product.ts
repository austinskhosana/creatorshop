import { productPlatform } from "@/lib/brand-format";
import type { BrandAccount, ProductPage } from "@/lib/data/brand-schema";
import type { Listing } from "@/lib/listings/types";

/** A brand's product page as creators shop it. */
export function toListing(product: ProductPage, account: BrandAccount, remaining: number): Listing {
  return {
    slug: product.slug,
    productId: product.id,
    brandSlug: account.slug,
    brandName: account.companyName,
    websiteUrl: account.website,
    title: product.name,
    description: product.description,
    goal: product.goal ?? "",
    deadlineDays: product.deadlineDays,
    status: product.status,
    offers: product.tiers.map((tier) => ({ id: tier.id, listingSlug: product.slug, label: tier.name, months: tier.months, retailValue: tier.retailValue })),
    deliverables: product.tiers.map((tier) => `${tier.name} · ${tier.months}mo`),
    retailValue: Math.min(...product.tiers.map((tier) => tier.retailValue)),
    months: Math.max(...product.tiers.map((tier) => tier.months)),
    slotsRemaining: product.status === "sold_out" ? 0 : remaining,
    totalSlots: product.stock,
    category: account.category,
    platform: productPlatform(product),
  };
}
