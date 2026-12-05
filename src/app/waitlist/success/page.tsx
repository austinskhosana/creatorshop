"use client";

import { useState } from "react";
import DitherTransition from "@/components/organisms/WaitlistForm/DitherTransition";
import styles from "./success.module.css";

export default function WaitlistSuccessPage() {
  const [revealing, setRevealing] = useState(true);

  return (
    <main className={styles.page} aria-live="polite">
      <div className={styles.content}>
        <h1 className={styles.title}>You&apos;re on the list</h1>
      </div>

      {revealing ? (
        <DitherTransition direction="reveal" onComplete={() => setRevealing(false)} />
      ) : null}
    </main>
  );
}
