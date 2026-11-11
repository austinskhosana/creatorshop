"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./CarWaitlistPoster.module.css";

const CarScene = dynamic(() => import("./CarScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="h-[38%] w-[68%] animate-pulse rounded-[50%] bg-neutral-100 blur-2xl motion-reduce:animate-none" />
    </div>
  ),
});

function FlipLabel({ children }: { children: string }) {
  return (
    <>
      <span className={styles.labelViewport} aria-hidden="true">
        <span className={styles.labelStack}>
          <span className={styles.labelPrimary}>{children}</span>
          <span className={styles.labelSecondary}>{children}</span>
        </span>
      </span>
      <span className="sr-only">{children}</span>
    </>
  );
}

function WaitlistDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const [rendered, setRendered] = useState(open);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let renderFrame = 0;
    let activeFrame = 0;
    let closeTimer = 0;

    if (open) {
      renderFrame = window.requestAnimationFrame(() => {
        setRendered(true);
        activeFrame = window.requestAnimationFrame(() => setActive(true));
      });
    } else if (rendered) {
      activeFrame = window.requestAnimationFrame(() => setActive(false));
      closeTimer = window.setTimeout(() => setRendered(false), 160);
    }

    return () => {
      window.cancelAnimationFrame(renderFrame);
      window.cancelAnimationFrame(activeFrame);
      window.clearTimeout(closeTimer);
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute("hidden"));
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;

      if (event.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocusedRef.current?.focus({ preventScroll: true });
    };
  }, [onClose, open]);

  if (!rendered) return null;

  return (
    <div
      className={`${styles.modalBackdrop} ${active ? styles.modalBackdropOpen : "pointer-events-none"} fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-[1px] sm:p-6`}
      aria-hidden={!open}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="car-waitlist-title"
        className={`${styles.modalPanel} ${active ? styles.modalPanelOpen : ""} relative max-h-[92svh] w-full max-w-[460px] overflow-y-auto rounded-[24px] border border-neutral-200 bg-white px-5 py-6 sm:p-8`}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close waitlist form"
          className="absolute top-5 right-5 grid size-8 place-items-center text-xl leading-none text-neutral-500 transition-[color,transform] duration-150 hover:text-neutral-950 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
        >
          <span aria-hidden="true">×</span>
        </button>

        <h2 id="car-waitlist-title" className="pr-12 text-3xl font-semibold tracking-[-0.045em] text-neutral-950">
          Join the waitlist
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-600">
          Tell us where you create. We&apos;ll let you know when the next batch opens.
        </p>
        <p className="mt-4 text-xs text-neutral-400">All fields are required.</p>

        <div className="mt-6 [&_button[type='submit']]:!rounded-full [&_input]:border-neutral-200 [&_input]:py-3 [&_input:focus]:border-neutral-950 [&_input:focus]:ring-neutral-200">
          <WaitlistForm
            audience="creator"
            compact
            showIntro={false}
            showRequiredIndicators={false}
            submitLabel="Join the waitlist"
            submitContent={<FlipLabel>Join the waitlist</FlipLabel>}
            submitButtonClassName={`${styles.flipButton} overflow-hidden !bg-neutral-900 hover:!bg-neutral-900`}
          />
        </div>
      </section>
    </div>
  );
}

function CreditsDisclosure() {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [active, setActive] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let renderFrame = 0;
    let activeFrame = 0;
    let closeTimer = 0;

    if (open) {
      renderFrame = window.requestAnimationFrame(() => {
        setRendered(true);
        activeFrame = window.requestAnimationFrame(() => setActive(true));
      });
    } else if (rendered) {
      activeFrame = window.requestAnimationFrame(() => setActive(false));
      closeTimer = window.setTimeout(() => setRendered(false), 120);
    }

    return () => {
      window.cancelAnimationFrame(renderFrame);
      window.cancelAnimationFrame(activeFrame);
      window.clearTimeout(closeTimer);
    };
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const focusFrame = window.requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;
      const links = Array.from(panelRef.current.querySelectorAll<HTMLAnchorElement>('a[href]'));
      const first = links[0];
      const last = links.at(-1);
      if (!first || !last) return;

      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <div className={`${styles.creditsAnchor} fixed z-40 flex flex-col items-end`}>
      {rendered ? (
        <div
          ref={panelRef}
          id="car-credits-dialog"
          role="dialog"
          aria-labelledby="car-credits-title"
          aria-hidden={!open}
          tabIndex={-1}
          className={`${styles.creditsPanel} ${active ? styles.creditsPanelOpen : ""} absolute right-0 bottom-[calc(100%+9px)] w-[258px] max-w-[calc(100vw-40px)] rounded-[9px] border border-neutral-200/90 bg-white/95 p-4 text-left font-mono text-[10px] leading-[1.6] text-neutral-500 backdrop-blur-sm focus:outline-none`}
        >
          <p id="car-credits-title" className="text-[10px] font-normal text-neutral-500">
            Credits
          </p>

          <div className="mt-3.5">
            <p className="text-[11px] font-medium text-neutral-950">ferrari 458 italia</p>
            <p className="mt-1">
              model by{" "}
              <a
                href="https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6"
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-950 underline decoration-neutral-300 underline-offset-2 transition-colors hover:decoration-neutral-700 focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-neutral-500"
              >
                vicent091036
              </a>
            </p>
          </div>

          <div className="mt-3.5 whitespace-nowrap text-neutral-500">
            <p>
              licensed under{" "}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-950 underline decoration-neutral-300 underline-offset-2 transition-colors hover:decoration-neutral-700 focus-visible:rounded-[2px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-neutral-500"
              >
                cc by 4.0
              </a>
              .
            </p>
            <p>materials and presentation modified.</p>
          </div>
        </div>
      ) : null}

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="car-credits-dialog"
        aria-label="Credits"
        onClick={() => setOpen((current) => !current)}
        className="text-[13px] leading-none font-normal text-neutral-400/70 transition-colors duration-150 hover:text-neutral-600 focus-visible:rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-neutral-500"
      >
        <span aria-hidden="true">ⓘ</span>
      </button>
    </div>
  );
}

export default function CarWaitlistPoster() {
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  return (
    <main className="relative isolate flex min-h-[100svh] overflow-hidden bg-white text-neutral-950">
      <div className="mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-5 py-5 sm:px-8 sm:py-7 lg:px-12">
        <header className="relative z-20 flex min-h-10 items-center justify-center">
          <Image
            src="/Logo.svg"
            alt="Creatorshop"
            width={142}
            height={41}
            priority
            className="h-auto w-[124px] sm:w-[142px]"
          />
        </header>

        <section className="relative flex min-h-0 flex-1 flex-col items-center">
          <div className="relative z-20 mx-auto mt-[13svh] w-full text-center sm:mt-[13svh]">
            <h1 className="mx-auto max-w-[1100px] px-4 text-balance font-pixel text-[clamp(1.75rem,3.8vw,3.8rem)] leading-[0.98] font-normal tracking-[-0.04em] sm:px-0">
              <span className="block">Get in, loser.</span>
              <span className="block">We pay with posts now.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-[470px] text-balance text-sm leading-6 text-neutral-600 sm:mt-5 sm:text-base">
              A new way to shop built for creators. Trade posts as payment.
            </p>
            <button
              type="button"
              onClick={() => setWaitlistOpen(true)}
              className={`${styles.flipButton} mt-6 inline-flex min-h-12 w-[170px] items-center justify-center overflow-hidden rounded-full bg-neutral-950 px-7 py-3 text-sm font-medium whitespace-nowrap text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4`}
            >
              <FlipLabel>Join the waitlist</FlipLabel>
            </button>
          </div>

          <div className="relative -mt-14 min-h-[310px] w-full flex-1 sm:-mt-9 sm:min-h-[390px]">
            <div className="absolute inset-0 -translate-y-7 sm:-translate-y-11">
              <CarScene />
            </div>
          </div>
        </section>
      </div>

      <WaitlistDialog open={waitlistOpen} onClose={() => setWaitlistOpen(false)} />
      <CreditsDisclosure />
    </main>
  );
}
