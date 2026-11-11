"use client";

import { useRef } from "react";
import Image from "next/image";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./TiaraWaitlistPoster.module.css";

export default function TiaraWaitlistPoster() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openWaitlist = () => dialogRef.current?.showModal();
  const closeWaitlist = () => dialogRef.current?.close();

  return (
    <main className={styles.poster}>
      <div className={styles.pearlShimmer} aria-hidden="true" />
      <div className={styles.lightBloom} aria-hidden="true" />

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
          <span>Join the waitlist</span>
        </button>
      </header>

      <section className={styles.hero} aria-labelledby="tiara-headline">
        <div className={styles.composition}>
          <div className={styles.tiaraBlock}>
            <div className={styles.tiaraFloat}>
              <div className={styles.tiaraStage}>
                <Image
                  className={styles.queenIllustration}
                  src="/queen-crayon.png"
                  alt="A crayon-drawn internet queen seated on a throne with a crown and sceptre"
                  fill
                  sizes="(max-width: 767px) 100vw, 620px"
                />
                <span className={`${styles.glint} ${styles.glintOne}`} aria-hidden="true" />
                <span className={`${styles.glint} ${styles.glintTwo}`} aria-hidden="true" />
                <span className={`${styles.glint} ${styles.glintThree}`} aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className={styles.copy}>
            <h1 id="tiara-headline" className={styles.headline}>
              <span>Babe you’re internet royalty,</span>
              <span>pay in post instead of cash</span>
            </h1>
            <p className={styles.supportingCopy}>
              A new way to shop built for creators. Trade posts as payment.
            </p>
          </div>

        </div>
      </section>

      <p className={styles.attribution}>
        <a
          href="https://grab3d.com/models/props/tiara/"
          target="_blank"
          rel="nofollow noopener noreferrer"
        >
          Tiara
        </a>{" "}
        from Grab3D · CC0 1.0
      </p>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="tiara-waitlist-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWaitlist();
        }}
      >
        <div className={styles.dialogInner}>
          <button type="button" onClick={closeWaitlist} aria-label="Close waitlist form" className={styles.closeButton}>
            <span aria-hidden="true">×</span>
          </button>

          <h2 id="tiara-waitlist-title" className={styles.dialogTitle}>
            Join the waitlist
          </h2>
          <p className={styles.dialogCopy}>
            Tell us where you create. We will let you know when your invitation is ready.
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
    </main>
  );
}
