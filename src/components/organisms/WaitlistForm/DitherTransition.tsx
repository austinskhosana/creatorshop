"use client";

import { useEffect, useRef } from "react";
import styles from "./DitherTransition.module.css";

type DitherTransitionProps = {
  direction: "cover" | "reveal";
  onComplete: () => void;
  topLayer?: boolean;
};

const LEVELS = [
  { size: 1 / 8, share: 0.4 },
  { size: 1 / 16, share: 0.5 },
  { size: 1 / 32, share: 1 },
];

const BAYER = [
  0.03125, 0.53125, 0.15625, 0.65625,
  0.78125, 0.28125, 0.90625, 0.40625,
  0.21875, 0.71875, 0.09375, 0.59375,
  0.96875, 0.46875, 0.84375, 0.34375,
];

const DURATION = 1100;
const REDUCED_MOTION_DURATION = 180;
const STAGGER = 0.16;
const FILL = 0.2;

// Adapted from Codrops Interlude's MIT-licensed dither transition.

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hash(value: number) {
  const sine = Math.sin(value * 12.9898) * 43758.5453;
  return sine - Math.floor(sine);
}

function easeInOutQuad(value: number) {
  return value < 0.5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2;
}

export default function DitherTransition({
  direction,
  onComplete,
  topLayer = false,
}: DitherTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!topLayer) return;

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [topLayer]);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;

    const drawingContext = canvasElement.getContext("2d", { alpha: true });
    if (!drawingContext) return;

    const canvas = canvasElement;
    const context = drawingContext;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animationFrame = 0;
    let completionTimer = 0;
    let stopped = false;

    function sizeCanvas() {
      const dotRows = reduceMotion ? 1 : clamp(Math.round(window.innerHeight / 4), 144, 192);
      const dotColumns = reduceMotion
        ? 1
        : Math.max(1, Math.round(dotRows * (window.innerWidth / window.innerHeight)));

      canvas.width = dotColumns;
      canvas.height = dotRows;
      context.imageSmoothingEnabled = false;
    }

    function render(progress: number) {
      const width = canvas.width;
      const height = canvas.height;
      const frame = context.createImageData(width, height);
      const pixels = frame.data;
      const revealOffset = direction === "reveal" ? 104729 : 0;
      const span = 1 - STAGGER * (LEVELS.length - 1) - FILL;

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const positionX = x / height;
          const positionY = y / height;
          let density = 0;

          for (let level = 0; level < LEVELS.length; level += 1) {
            const { size, share } = LEVELS[level];
            const cellX = Math.floor(positionX / size);
            const cellY = Math.floor(positionY / size);
            const id = cellX + cellY * 997 + level * 7919 + revealOffset;

            if (hash(id) > share) continue;

            const moment = hash(id + 50021) * span + level * STAGGER;
            const filled = clamp((progress - moment) / FILL, 0, 1);
            density = Math.max(density, filled);
          }

          const threshold = BAYER[(y % 4) * 4 + (x % 4)];
          if (density < threshold) continue;

          const pixel = (y * width + x) * 4;
          pixels[pixel] = 10;
          pixels[pixel + 1] = 10;
          pixels[pixel + 2] = 10;
          pixels[pixel + 3] = 255;
        }
      }

      context.putImageData(frame, 0, 0);
    }

    sizeCanvas();

    if (reduceMotion) {
      context.fillStyle = "#0a0a0a";
      context.fillRect(0, 0, canvas.width, canvas.height);
      canvas.dataset.reducedMotion = direction;
      completionTimer = window.setTimeout(() => completeRef.current(), REDUCED_MOTION_DURATION);

      return () => {
        stopped = true;
        window.clearTimeout(completionTimer);
      };
    }

    if (direction === "reveal") {
      render(1);
      canvas.dataset.ready = "true";
    }

    const startedAt = performance.now();

    function animate(now: number) {
      if (stopped) return;

      const elapsed = clamp((now - startedAt) / DURATION, 0, 1);
      const eased = easeInOutQuad(elapsed);
      render(direction === "cover" ? eased : 1 - eased);

      if (elapsed < 1) {
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        completeRef.current();
      }
    }

    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      stopped = true;
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(completionTimer);
    };
  }, [direction]);

  const canvas = (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      data-direction={direction}
      aria-hidden="true"
    />
  );

  if (!topLayer) return canvas;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Opening confirmation"
      onCancel={(event) => event.preventDefault()}
    >
      {canvas}
    </dialog>
  );
}
