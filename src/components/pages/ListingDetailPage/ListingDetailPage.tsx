"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppShell from "@/components/templates/AppShell/AppShell";
import CategoryNavList from "@/components/molecules/CategoryNavList/CategoryNavList";
import ListingHeader from "@/components/organisms/ListingHeader/ListingHeader";
import PayWithCard from "@/components/organisms/PayWithCard/PayWithCard";
import CampaignReferences from "@/components/organisms/CampaignReferences/CampaignReferences";
import { CATEGORY_LABELS } from "@/lib/listings/explore";
import { useCatalog } from "@/lib/store/catalog";
import { cn } from "@/lib/utils";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Listing } from "@/lib/listings/types";

function SparkleIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-[15px] w-[15px]"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" /></svg>;
}

function DesignIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-[15px] w-[15px]"><path d="M4 20l4.5-1.5L19 8a2.12 2.12 0 0 0-3-3L5.5 15.5 4 20Z" /></svg>;
}

function MarketingIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-[15px] w-[15px]"><path d="M3.5 10v4a1 1 0 0 0 1 1h2l7 4V5l-7 4h-2a1 1 0 0 0-1 1Z" /><path d="M17 9.5a3.5 3.5 0 0 1 0 5" /></svg>;
}

function DevToolsIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-[15px] w-[15px]"><path d="M9 18l-6-6 6-6M15 6l6 6-6 6" /></svg>;
}

function ProductivityIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-[15px] w-[15px]"><path d="M13 3 4 14h6l-1 7 9-11h-6l1-7Z" /></svg>;
}

const CATEGORY_ICONS = {
  "AI Tools": <SparkleIcon />,
  Design: <DesignIcon />,
  Marketing: <MarketingIcon />,
  "Dev Tools": <DevToolsIcon />,
  Productivity: <ProductivityIcon />,
};

interface ListingDetailPageProps {
  listing: Listing;
  /** Above the page, for the brand whose product it is. */
  notice?: ReactNode;
}

/** The one product page, for sample listings and brands' own products alike. */
export default function ListingDetailPage({ listing, notice }: ListingDetailPageProps) {
  const router = useRouter();
  const catalog = useCatalog();
  const categories = [
    { id: "all", label: "All products", count: catalog.length },
    ...CATEGORY_LABELS.map((label) => ({
      id: label,
      label,
      icon: CATEGORY_ICONS[label],
      count: catalog.filter((item) => item.category === label).length,
    })),
  ];

  function goToExplore(params: URLSearchParams) {
    router.push(params.size ? `/explore?${params.toString()}` : "/explore");
  }

  return (
    <AppShell
      activeHref="/explore"
      searchValue=""
      onSearchChange={(value) => {
        const params = new URLSearchParams();
        if (value) params.set("q", value);
        goToExplore(params);
      }}
      sidebarChildren={
        <CategoryNavList
          categories={categories}
          activeId="all"
          onChange={(category) => {
            const params = new URLSearchParams();
            if (category !== "all") params.set("category", category);
            goToExplore(params);
          }}
        />
      }
    >
      <div className="h-full px-5 sm:px-8">
        <div className={cn("mx-auto grid min-h-full w-full max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(384px,484px)]", notice ? "grid-rows-[auto_1fr]" : undefined)}>
          {notice ? <div className="pt-6 sm:pt-8 lg:col-span-2">{notice}</div> : null}
          <div className="min-w-0 py-6 sm:py-8 lg:pr-6">
            <Breadcrumb>
              <BreadcrumbList className="gap-2 text-[13px] text-neutral-400 sm:gap-2">
                <BreadcrumbItem>
                  <BreadcrumbLink asChild className="text-neutral-400 hover:text-neutral-600">
                    <Link href="/explore">Shop</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-neutral-400" />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild className="text-neutral-400 hover:text-neutral-600">
                    {listing.brandSlug ? <Link href={`/store/${listing.brandSlug}`}>{listing.brandName}</Link> : <Link href="/explore">Software</Link>}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-neutral-400" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-medium text-neutral-900">{listing.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex min-w-0 flex-col items-start gap-8 pt-16 pb-10">
              <ListingHeader
                logoSlug={listing.brandSlug ?? listing.slug}
                brandName={listing.brandName}
                title={listing.title}
                description={listing.description}
                category={listing.category}
                align="left"
              />
              <div className="w-full max-w-xl">
                <PayWithCard listing={listing} />
              </div>
            </div>
          </div>

          <div className="hidden border-l border-neutral-200 pt-[116px] pr-2 pb-10 pl-10 lg:block">
            <CampaignReferences listing={listing} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
