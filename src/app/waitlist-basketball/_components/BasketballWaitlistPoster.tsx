"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./BasketballWaitlistPoster.module.css";

const BasketballScene = dynamic(() => import("./BasketballScene"), {
  ssr: false,
  loading: () => <div className={styles.ballPlaceholder} aria-hidden="true" />,
});

export default function BasketballWaitlistPoster() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openWaitlist = () => dialogRef.current?.showModal();
  const closeWaitlist = () => dialogRef.current?.close();

  return (
    <main className={styles.poster}>
      <header className={styles.header}>
        <Link className={styles.logotype} href="/" aria-label="Creatorshop home">
          Creatorshop
        </Link>
        <button type="button" className={styles.cta} onClick={openWaitlist}>
          Join the waitlist
        </button>
      </header>

      <section className={styles.hero} aria-labelledby="basketball-headline">
        <h1 id="basketball-headline" className={styles.headline}>
          <span>Pay with cash or Pay with a Post?</span>
          <span>The ball is in your court</span>
        </h1>

        <div className={styles.ballComposition}>
          <div className={styles.ballShadow} aria-hidden="true" />
          <div className={styles.ballStage}>
            <BasketballScene />
          </div>
        </div>

        <div className={styles.supportingCopy} aria-label="A new way to shop built for creators. Trade posts as payment.">
          <span>A new way to shop</span>
          <span>built for creators</span>
          <span>Trade posts as payment.</span>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="basketball-waitlist-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWaitlist();
        }}
      >
        <div className={styles.dialogInner}>
          <button type="button" className={styles.closeButton} onClick={closeWaitlist} aria-label="Close waitlist form">
            ×
          </button>
          <h2 id="basketball-waitlist-title" className={styles.dialogTitle}>
            Join the waitlist
          </h2>
          <p className={styles.dialogCopy}>Tell us where you create. We&apos;ll let you know when your spot opens.</p>
          <div className={styles.formShell}>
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
