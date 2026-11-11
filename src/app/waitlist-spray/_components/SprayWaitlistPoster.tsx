"use client";

import Image from "next/image";
import { useRef } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./SprayWaitlistPoster.module.css";

export default function SprayWaitlistPoster() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const openWaitlist = () => {
    dialogRef.current?.showModal();
    titleRef.current?.focus();
  };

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
        <button
          ref={triggerRef}
          type="button"
          onClick={openWaitlist}
          className={styles.cta}
        >
          Join the waitlist
        </button>
      </header>

      <section className={styles.hero} aria-labelledby="spray-headline">
        <div className={styles.composition}>
          <div className={styles.posterStage}>
            <h1
              id="spray-headline"
              className={styles.headline}
              aria-label="Screw cash, pay with a post instead"
            >
              <span className={styles.lineOne}>Screw cash,</span>
              <span className={styles.lineTwo}>
                pay with a <span className={styles.sprayedWord}>post<span className={styles.sprayDust} aria-hidden="true" /></span>
              </span>
              <span className={styles.lineThree}>instead</span>
            </h1>

            <div className={styles.illustrationFrame}>
              <Image
                className={styles.illustration}
                src="/spray-artist-v15.webp"
                alt="A crayon-drawn street artist leaning toward the headline with a spray can"
                fill
                sizes="(max-width: 900px) 72vw, (max-width: 1199px) 38vw, 470px"
                priority
              />
            </div>
          </div>

          <p className={styles.supportingCopy}>
            A new way to shop built for creators. Trade posts as payment.
          </p>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="spray-waitlist-title"
        aria-describedby="spray-waitlist-description"
        onClose={() => triggerRef.current?.focus()}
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

          <h2
            ref={titleRef}
            tabIndex={-1}
            id="spray-waitlist-title"
            className={styles.dialogTitle}
          >
            Join the waitlist
          </h2>
          <p id="spray-waitlist-description" className={styles.dialogCopy}>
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
