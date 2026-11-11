"use client";

import Image from "next/image";
import { useRef } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./KnightWaitlistPoster.module.css";

export default function KnightWaitlistPoster() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openWaitlist = () => dialogRef.current?.showModal();
  const closeWaitlist = () => dialogRef.current?.close();

  return (
    <div className={styles.poster}>
      <header className={styles.header}>
        <Image
          className={styles.brandLogo}
          src="/Logo.svg"
          alt="Creatorshop"
          width={142}
          height={41}
          priority
        />
        <button type="button" onClick={openWaitlist} className={styles.cta}>
          Join the waitlist
        </button>
      </header>

      <section className={styles.hero} aria-labelledby="knight-headline">
        <div className={styles.composition}>
          <div className={styles.illustrationFrame}>
            <Image
              className={styles.illustration}
              src="/knight-selfie-crayon.png"
              alt="A crayon-drawn young knight sitting on a throne and taking a selfie"
              fill
              sizes="(max-width: 767px) 78vw, 390px"
              priority
            />
          </div>

          <div className={styles.copy}>
            <h1 id="knight-headline" className={styles.headline}>
              <span>King of the feed,</span>
              <span>pay in post instead of cash</span>
            </h1>
            <p className={styles.supportingCopy}>
              A new way to shop built for creators. Trade posts as payment.
            </p>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="knight-waitlist-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeWaitlist();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWaitlist();
        }}
      >
        <div className={styles.dialogInner}>
          <button
            type="button"
            onClick={closeWaitlist}
            aria-label="Close waitlist form"
            className={styles.closeButton}
          >
            <span aria-hidden="true">×</span>
          </button>

          <h2 id="knight-waitlist-title" className={styles.dialogTitle}>
            Join the waitlist
          </h2>
          <p className={styles.dialogCopy}>
            Tell us where you create. We will let you know when the next access batch opens.
          </p>

          <div className={styles.formShell} style={{ borderTop: 0, paddingTop: 0 }}>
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
    </div>
  );
}
