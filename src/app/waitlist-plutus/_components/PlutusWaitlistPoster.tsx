"use client";

import Image from "next/image";
import { useRef } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import { CloudHeadline } from "./CloudHeadline";
import styles from "./PlutusWaitlistPoster.module.css";

export default function PlutusWaitlistPoster() {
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

      <section className={styles.hero} aria-labelledby="plutus-headline">
        <div className={styles.composition}>
          <div className={styles.introHeadline} aria-hidden="true">
            <CloudHeadline text={"Meet Plutus\nThe Greek God of Wealth"} />
          </div>

          <div className={styles.illustrationFrame}>
            <Image
              className={styles.illustration}
              src="/plutus-greek-renaissance-v10.png"
              alt="Plutus, Greek god of wealth, taking a selfie while seated on a cloud with a golden cornucopia"
              fill
              sizes="(max-width: 767px) 78vw, 390px"
              priority
            />
          </div>

          <div className={styles.copy}>
            <h1 id="plutus-headline" className={styles.headline}>
              <span className={styles.visuallyHidden}>
                Meet Plutus, the Greek God of Wealth. Even he knows posts are
                the new cash.
              </span>
              <CloudHeadline text={"Even he knows\nPosts are the new cash"} />
            </h1>
          </div>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="plutus-waitlist-title"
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

          <h2 id="plutus-waitlist-title" className={styles.dialogTitle}>
            Join the waitlist
          </h2>
          <p className={styles.dialogCopy}>
            Tell us where you create. We will let you know when your access to
            Creatorshop is ready.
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
