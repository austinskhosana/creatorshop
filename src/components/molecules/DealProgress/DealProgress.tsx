import type { ShopState } from "@/lib/data/schema";
import { cn } from "@/lib/utils";

const STEPS = ["Get approved", "Send your draft", "Draft review", "Post it", "Unlock access"] as const;

/** Shops that ended early have no next step, so they show no progress. */
const STEP_BY_STATE: Partial<Record<ShopState, number>> = { pending: 0, approved: 1, overdue: 1, draft: 2, ready: 3, posted: 4, active: 4 };

/** How far a shop is through the barter, in the same bars as brand sign-up. */
export default function DealProgress({ state }: { state: ShopState }) {
  const step = STEP_BY_STATE[state];
  if (step === undefined) return null;

  return (
    <div>
      <p className="text-xs font-medium text-neutral-500">
        Step <span className="tabular-nums">{step + 1}</span> of {STEPS.length} · {STEPS[step]}
      </p>
      <ol className="mt-2.5 grid grid-cols-5 gap-1.5" aria-label="Shop progress">
        {STEPS.map((label, index) => (
          <li key={label} aria-current={index === step ? "step" : undefined} className="h-1 overflow-hidden rounded-full bg-neutral-100">
            <span className={cn("block h-full rounded-full bg-neutral-900 transition-[width] duration-300 ease-out motion-reduce:transition-none", index <= step ? "w-full" : "w-0")} />
            <span className="sr-only">
              {label}
              {index < step ? " (done)" : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
