import type { ReactNode } from "react";
import { CreatorBreadcrumb } from "@/components/molecules/CreatorBreadcrumb";
import { cn } from "@/lib/utils";

interface DealLayoutProps {
  breadcrumb: { label: string; href?: string }[];
  header: ReactNode;
  /** The post, or what stands in for it. */
  aside: ReactNode;
  asideLabel: string;
  /** Where the post goes on small screens: before the details for whoever has to judge it, after them otherwise. */
  asideOnMobile?: "before" | "after" | "hidden";
  /** Centres everything in the window on desktop. Turn off when the aside is a long list, or the details grow while they're used. */
  centered?: boolean;
  children: ReactNode;
}

/** A deal on one page, whichever side is looking: the details on the left, the post on the right. */
export default function DealLayout({ breadcrumb, header, aside, asideLabel, asideOnMobile = "after", centered = true, children }: DealLayoutProps) {
  const post = (
    <section
      aria-label={asideLabel}
      className={cn(
        "min-w-0 pb-8 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:border-l lg:border-neutral-200 lg:pr-2 lg:pb-0 lg:pl-10",
        asideOnMobile === "hidden" && "hidden lg:block",
        asideOnMobile === "after" && "border-t border-neutral-200 pt-10 lg:border-t-0 lg:pt-0",
      )}
    >
      {aside}
    </section>
  );

  return (
    // `relative` keeps visually hidden labels inside the scroll area. Without it they stretch the document and the whole shell can scroll.
    <div className="relative h-full px-5 sm:px-8">
      {/* When centred, the outer rows share the spare height. The breadcrumb sits in the first one, so it stays at the top. */}
      <div
        className={cn(
          "mx-auto grid min-h-full w-full max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(384px,484px)]",
          centered ? "lg:grid-rows-[minmax(5.5rem,1fr)_auto_auto_minmax(2rem,1fr)]" : "lg:grid-rows-[6.5rem_auto_auto_minmax(2rem,1fr)]",
        )}
      >
        <div className="min-w-0 pt-6 sm:pt-8 lg:col-start-1 lg:row-start-1 lg:pr-6">
          <CreatorBreadcrumb items={breadcrumb} />
        </div>
        <div className="min-w-0 pt-8 pb-6 sm:pb-8 lg:col-start-1 lg:row-start-2 lg:p-0 lg:pr-6">{header}</div>
        {asideOnMobile === "before" ? post : null}
        <div className="flex min-w-0 flex-col lg:col-start-1 lg:row-start-3 lg:pt-10 lg:pr-6">{children}</div>
        {asideOnMobile === "before" ? null : post}
      </div>
    </div>
  );
}
