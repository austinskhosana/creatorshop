"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./DiamondWaitlistPoster.module.css";

const GlassSculptureStage = dynamic(() => import("./GlassSculptureStage"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="size-36 animate-pulse rounded-full bg-white/10 blur-2xl motion-reduce:animate-none sm:size-52" />
    </div>
  ),
});

export default function DiamondWaitlistPoster() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openWaitlist = () => dialogRef.current?.showModal();
  const closeWaitlist = () => dialogRef.current?.close();

  return (
    <main className={`${styles.poster} relative isolate min-h-[100svh] overflow-hidden text-white`}>
      <GlassSculptureStage />
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1600px] flex-col px-5 py-5 sm:px-10 sm:py-7 lg:px-14 lg:py-9">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <header className="relative z-20 flex h-16 shrink-0 items-center justify-between sm:h-20">
            <span className={styles.brandWordmark}>Creatorshop</span>
            <button
              type="button"
              onClick={openWaitlist}
              className={`${styles.cta} pointer-events-auto inline-flex min-h-10 items-center justify-center rounded-full bg-white px-5 py-2 text-xs font-medium text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black sm:min-h-11 sm:px-6 sm:text-sm`}
            >
              Join the waitlist
            </button>
          </header>

          <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center sm:-translate-y-[5svh]">
            <div className="relative h-[29svh] min-h-[180px] max-h-[235px] w-full shrink-0 sm:mt-7 sm:h-[35svh] sm:min-h-[270px] sm:max-h-none lg:h-[38svh] lg:max-h-[430px]" aria-hidden="true" />

            <div className="relative z-10 -mt-1 flex w-full flex-col items-center sm:-mt-3">
              <h1 className={`${styles.headline} mt-3 max-w-[360px] text-balance text-[clamp(2.15rem,4.2vw,4.5rem)] leading-[0.9] font-medium tracking-[-0.035em] sm:mt-4 sm:max-w-[1200px]`}>
                <span className="block sm:whitespace-nowrap">Your posts are the new currency.</span>
                <span className="block sm:whitespace-nowrap">Keep the diamonds.</span>
              </h1>
              <p className="mt-3 max-w-[300px] text-balance text-sm leading-[1.25] text-white/60 sm:mt-5 sm:max-w-[520px] sm:text-base sm:leading-[1.3]">
                A new way to shop built for creators. Trade posts as payment.
              </p>
            </div>
          </section>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="diamond-waitlist-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWaitlist();
        }}
      >
        <div className="relative p-5 sm:p-8">
          <button
            type="button"
            onClick={closeWaitlist}
            aria-label="Close waitlist form"
            className="absolute top-4 right-4 grid size-8 place-items-center border-0 bg-transparent text-xl leading-none text-white/60 transition-[color,transform] duration-150 hover:text-white active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:top-6 sm:right-6"
          >
            <span aria-hidden="true">×</span>
          </button>

          <h2 id="diamond-waitlist-title" className="max-w-[330px] pr-10 text-3xl leading-[0.95] font-semibold tracking-[-0.045em] sm:text-4xl">
            Join the waitlist
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-white/60">
            Tell us where you create. We will let you know when your invitation is ready.
          </p>

          <div className={`${styles.formShell} mt-7`}>
            <WaitlistForm
              audience="creator"
              compact
              showIntro={false}
              showRequiredIndicators={false}
              submitLabel="Join the waitlist"
            />
          </div>
        </div>
      </dialog>
    </main>
  );
}
