import { ArrowTopRightOnSquareIcon, BanknotesIcon } from "@heroicons/react/24/outline";
import { listingGoal } from "@/lib/listings/offers";
import type { Listing } from "@/lib/listings/types";

interface CampaignBriefProps {
  listing: Pick<Listing, "slug" | "brandName" | "websiteUrl" | "goal">;
  /** The terms under the goal. They differ before and after a creator shops the listing. */
  rows: { label: string; value: string }[];
}

/** What the brand wants and what it's worth, on the product page and on every shop made from it. */
export default function CampaignBrief({ listing, rows }: CampaignBriefProps) {
  const goal = listingGoal(listing);
  const softwareUrl = listing.websiteUrl ?? `/software/${listing.slug}`;

  return (
    <section aria-labelledby="campaign-brief-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="campaign-brief-heading" className="flex items-center gap-2 text-[17px] leading-5 font-semibold tracking-[-0.02em] text-neutral-950">
          <BanknotesIcon aria-hidden="true" className="h-[19px] w-[19px] text-neutral-600" strokeWidth={1.8} />
          Campaign brief
        </h2>
        <a
          href={softwareUrl}
          target={listing.websiteUrl ? "_blank" : undefined}
          rel={listing.websiteUrl ? "noreferrer" : undefined}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-[12px] font-medium text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
        >
          Visit site
          <ArrowTopRightOnSquareIcon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
        </a>
      </div>

      <div aria-hidden="true" className="mt-5 h-px bg-neutral-200" />

      <dl className="mt-5 space-y-4">
        {goal ? (
          <div className="grid items-start gap-1.5 sm:grid-cols-[128px_1fr] sm:gap-3">
            <dt className="text-[11px] leading-5 font-semibold tracking-[0.1em] text-neutral-400 uppercase">Campaign goal</dt>
            <dd className="min-w-0 text-[14px] leading-6 font-normal tracking-[-0.01em] whitespace-pre-line text-neutral-700">{goal}</dd>
          </div>
        ) : null}
        {rows.map((row) => (
          <div key={row.label} className="grid items-start gap-1.5 sm:grid-cols-[128px_1fr] sm:gap-3">
            <dt className="text-[11px] leading-5 font-semibold tracking-[0.1em] text-neutral-400 uppercase">{row.label}</dt>
            <dd className="text-[14px] leading-6 font-medium tracking-[-0.01em] tabular-nums text-neutral-700">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
