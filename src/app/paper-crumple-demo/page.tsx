"use client";

import Link from "next/link";
import { SpeakerWaveIcon, SpeakerXMarkIcon } from "@heroicons/react/24/solid";
import { useRef, useState } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./paper-crumple-demo.module.css";

export default function PaperCrumpleDemo() {
  const sceneRef = useRef<HTMLIFrameElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  function openWaitlist() {
    dialogRef.current?.showModal();
    titleRef.current?.focus();
  }

  function closeWaitlist() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    ctaRef.current?.focus();
  }

  function syncSound(enabled: boolean) {
    sceneRef.current?.contentWindow?.postMessage(
      { type: "paper-sound", enabled },
      window.location.origin,
    );
  }

  function toggleSound() {
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    syncSound(nextEnabled);
  }

  return (
    <main className={styles.page}>
      <iframe
        ref={sceneRef}
        className={styles.scene}
        src="/paper-crumple/index.html"
        title="Interactive crumpled paper scene"
        allow="fullscreen"
        onLoad={() => syncSound(soundEnabled)}
      />

      <header className={styles.header}>
        <Link href="/" className={styles.logoLink} aria-label="Creatorshop home">
          <span className={styles.logo}>Creatorshop</span>
        </Link>

        <button ref={ctaRef} type="button" className={styles.cta} onClick={openWaitlist}>
          Join waitlist
        </button>
      </header>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="paper-waitlist-title"
        aria-describedby="paper-waitlist-description"
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeWaitlist();
        }}
      >
        <div className={styles.dialogInner}>
          <button type="button" className={styles.closeButton} onClick={closeWaitlist} aria-label="Close waitlist form">
            <span aria-hidden="true">×</span>
          </button>
          <h2 ref={titleRef} tabIndex={-1} id="paper-waitlist-title" className={styles.dialogTitle}>
            Join the waitlist
          </h2>
          <p id="paper-waitlist-description" className={styles.dialogCopy}>
            Tell us where you create. We will let you know when the next access batch opens.
          </p>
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

      <button
        type="button"
        className={styles.soundToggle}
        onClick={toggleSound}
        aria-label={soundEnabled ? "Mute sound" : "Turn sound on"}
        aria-pressed={soundEnabled}
      >
        {soundEnabled ? (
          <SpeakerWaveIcon aria-hidden="true" />
        ) : (
          <SpeakerXMarkIcon aria-hidden="true" />
        )}
      </button>
    </main>
  );
}
