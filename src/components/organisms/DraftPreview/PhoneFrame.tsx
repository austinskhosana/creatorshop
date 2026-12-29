import type { ReactNode } from "react";

/**
 * A phone around a preview: dark bezel, side buttons, dynamic island, status bar
 * and home indicator, drawn for the dark app UIs (TikTok, Reels, Stories) that go inside it. The screen is taller than 9:16, like a real phone, so the
 * video fills it edge to edge the way TikTok and Reels do.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[280px]">
      <span aria-hidden="true" className="absolute top-[74px] -left-[3px] h-6 w-[3px] rounded-l-sm bg-neutral-800" />
      <span aria-hidden="true" className="absolute top-[112px] -left-[3px] h-10 w-[3px] rounded-l-sm bg-neutral-800" />
      <span aria-hidden="true" className="absolute top-[158px] -left-[3px] h-10 w-[3px] rounded-l-sm bg-neutral-800" />
      <span aria-hidden="true" className="absolute top-[124px] -right-[3px] h-14 w-[3px] rounded-r-sm bg-neutral-800" />
      <div className="rounded-[40px] bg-neutral-950 p-[7px] shadow-[0_0_0_1px_rgba(255,255,255,0.1)_inset,0_0_0_1.5px_#3f3f3f,0_28px_48px_-24px_rgba(10,10,10,0.55),0_10px_18px_-10px_rgba(10,10,10,0.35)]">
        <div className="relative isolate aspect-[9/19] overflow-hidden rounded-[33px] bg-white">
          {children}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-11">
            <span className="absolute top-3 left-6 text-[10px] font-semibold text-white tabular-nums">9:41</span>
            <span className="absolute top-2.5 left-1/2 h-[22px] w-[68px] -translate-x-1/2 rounded-full bg-neutral-950" />
            <span className="absolute top-[13px] right-6 flex items-center gap-1">
              <span className="flex items-end gap-[1.5px]">
                <span className="h-[3px] w-[2px] rounded-[1px] bg-white" />
                <span className="h-[5px] w-[2px] rounded-[1px] bg-white" />
                <span className="h-[7px] w-[2px] rounded-[1px] bg-white" />
                <span className="h-[9px] w-[2px] rounded-[1px] bg-white" />
              </span>
              <span className="relative h-[9px] w-[17px] rounded-[3px] border border-white/70 p-[1px]">
                <span className="block size-full rounded-[1.5px] bg-white" />
              </span>
            </span>
          </div>
          <span aria-hidden="true" className="absolute bottom-2 left-1/2 z-20 h-1 w-[84px] -translate-x-1/2 rounded-full bg-white/85" />
        </div>
      </div>
    </div>
  );
}
