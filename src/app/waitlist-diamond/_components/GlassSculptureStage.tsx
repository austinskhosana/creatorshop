"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "../../../../glass-sculpture/renderer";
import { DEFAULT_CONTROLS } from "../../../../glass-sculpture/scene";

export default function GlassSculptureStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    const renderer = createRenderer(
      canvas,
      {
        ...DEFAULT_CONTROLS,
        shape: "diamond",
        glass: "clear",
        light: "noir",
        dispersion: true,
        spin: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        renderScale: 0.75,
      },
      { showGui: false },
    );

    void renderer.ready
      .then(() => {
        if (!cancelled) setStatus("ready");
      })
      .catch((error: unknown) => {
        console.error("Glass sculpture failed to initialize", error);
        if (!cancelled) setStatus("unavailable");
      });

    return () => {
      cancelled = true;
      renderer.dispose();
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" role="img" aria-label="An interactive rotating brilliant-cut glass diamond">
      <canvas
        ref={canvasRef}
        className={`block size-full touch-none transition-opacity duration-500 ${status === "ready" ? "opacity-100" : "opacity-0"}`}
      />
      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="size-36 animate-pulse rounded-full bg-white/10 blur-3xl motion-reduce:animate-none sm:size-52" />
        </div>
      ) : null}
      {status === "unavailable" ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-[10px] font-medium uppercase tracking-[0.16em] text-white/40">
          WebGPU preview unavailable
        </div>
      ) : null}
    </div>
  );
}
