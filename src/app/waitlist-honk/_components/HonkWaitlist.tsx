"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { WaitlistForm } from "@/components/organisms/WaitlistForm";
import styles from "./HonkWaitlist.module.css";

export default function HonkWaitlist() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const openWaitlist = () => {
    setWaitlistOpen(true);
  };

  const closeWaitlist = () => {
    setWaitlistOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!waitlistOpen) return;
    requestAnimationFrame(() => titleRef.current?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWaitlist();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [waitlistOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let gridWidth = 0;
    let gridHeight = 0;
    const pixelSize = 5;
    const colors = [
      [5, 5, 5],
      [34, 14, 12],
      [83, 23, 14],
      [151, 39, 16],
      [231, 66, 24],
      [255, 111, 40],
      [255, 181, 35],
      [255, 230, 76],
      [255, 255, 255],
    ] as const;
    const maxIntensity = colors.length - 1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let trailPixels = new Uint8Array(0);
    let nextTrailPixels = new Uint8Array(0);
    let imageData: ImageData | null = null;
    let pointer = { x: 0, y: 0 };
    let previousPointer = { x: 0, y: 0 };
    let active = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      gridWidth = Math.ceil(width / pixelSize);
      gridHeight = Math.ceil(height / pixelSize);
      canvas.width = gridWidth;
      canvas.height = gridHeight;
      trailPixels = new Uint8Array(gridWidth * gridHeight);
      nextTrailPixels = new Uint8Array(gridWidth * gridHeight);
      imageData = context.createImageData(gridWidth, gridHeight);
      context.fillStyle = "#050505";
      context.fillRect(0, 0, gridWidth, gridHeight);
    };

    const move = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!active) previousPointer = pointer;
      active = true;
    };

    const leave = () => { active = false; };
    const seed = (x: number, y: number, radius = 5) => {
      const gridX = Math.floor(x / pixelSize);
      const gridY = Math.floor(y / pixelSize);
      for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
        for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
          if (offsetX * offsetX + offsetY * offsetY > radius * radius) continue;
          const index = (gridY + offsetY) * gridWidth + gridX + offsetX;
          if (index >= 0 && index < trailPixels.length && Math.random() > 0.08) {
            trailPixels[index] = Math.random() > 0.28 ? maxIntensity : maxIntensity - 1;
          }
        }
      }
    };

    const draw = () => {
      if (active && !reduceMotion) {
        const distance = Math.hypot(pointer.x - previousPointer.x, pointer.y - previousPointer.y);
        const steps = Math.max(1, Math.ceil(distance / (pixelSize * 0.65)));
        for (let step = 0; step <= steps; step += 1) {
          const progress = step / steps;
          seed(
            previousPointer.x + (pointer.x - previousPointer.x) * progress,
            previousPointer.y + (pointer.y - previousPointer.y) * progress,
            2,
          );
        }
        previousPointer = pointer;
      }

      nextTrailPixels.fill(0);
      for (let y = 0; y < gridHeight - 1; y += 1) {
        for (let x = 0; x < gridWidth; x += 1) {
          const index = y * gridWidth + x;
          const drift = Math.floor(Math.random() * 5) - 2;
          const sourceX = Math.max(0, Math.min(gridWidth - 1, x + drift));
          const risingSource = trailPixels[(y + 1) * gridWidth + sourceX];
          const lingeringSource = Math.max(0, trailPixels[index] - (Math.random() > 0.38 ? 1 : 0));
          const source = Math.max(risingSource, lingeringSource);
          const decay = Math.random() > 0.6 ? 1 : 0;
          nextTrailPixels[index] = Math.max(0, source - decay);
        }
      }
      [trailPixels, nextTrailPixels] = [nextTrailPixels, trailPixels];

      if (imageData) {
        const data = imageData.data;
        for (let index = 0; index < trailPixels.length; index += 1) {
          const color = colors[trailPixels[index]];
          const dataIndex = index * 4;
          data[dataIndex] = color[0];
          data[dataIndex + 1] = color[1];
          data[dataIndex + 2] = color[2];
          data[dataIndex + 3] = 255;
        }
        context.putImageData(imageData, 0, 0);
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <main className={styles.page}>
      <canvas ref={canvasRef} className={styles.trail} aria-hidden="true" />
      <header className={styles.header}>
        <div className={styles.logo} aria-label="Creatorshop">CREATORSHOP</div>
      </header>

      <section className={styles.hero} aria-labelledby="honk-headline">
        <div ref={copyRef} className={styles.copy}>
          <div className={styles.coinWrap}>
            <Image className={styles.coin} src="/arcade-coin-dollar.png" alt="" width={160} height={160} priority />
          </div>
          <h1 id="honk-headline" className={styles.headline}>
            <span>WE HEARD A RUMOUR</span>
            <span>YOU’RE SO HOT ONLINE</span>
            <span className={styles.fireLine}>YOU SET THIS PAGE</span>
            <span className={styles.fireLine}>ON FIRE.</span>
          </h1>
          <p className={styles.bodyCopy}>
            Why pay cash when you are the ad space?<br />
            <strong>Pay with a post instead.</strong>
          </p>
          <button ref={triggerRef} type="button" className={styles.cta} onClick={openWaitlist}>
            <span className={styles.ctaLabel}>Join the waitlist</span>
            <span className={styles.ctaArrow} aria-hidden="true">↗</span>
          </button>
        </div>
      </section>

      {waitlistOpen && <div
        className={styles.dialogBackdrop}
        aria-labelledby="honk-dialog-title"
        onClick={(event) => { if (event.target === event.currentTarget) closeWaitlist(); }}
      >
        <div className={styles.dialog} role="dialog" aria-modal="true">
          <div className={styles.dialogInner}>
          <button type="button" onClick={closeWaitlist} className={styles.close} aria-label="Close waitlist form">×</button>
          <h2 ref={titleRef} tabIndex={-1} id="honk-dialog-title">Join the waitlist</h2>
          <p>Tell us where you create. We’ll let you know when the next access batch opens.</p>
          <div className={styles.formShell} style={{ borderTop: 0, paddingTop: 0 }}>
            <WaitlistForm audience="creator" compact showIntro={false} showRequiredIndicators={false} submitLabel="Join the waitlist" />
          </div>
          </div>
        </div>
      </div>}
    </main>
  );
}
