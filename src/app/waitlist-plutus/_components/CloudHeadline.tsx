"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import styles from "./PlutusWaitlistPoster.module.css";

// Adapted from Codrops' WebGL Typing Tutorial clouds effect (MIT).

type CloudHeadlineProps = {
  text: string;
};

type CloudParticle = {
  x: number;
  y: number;
  scale: number;
  maxScale: number;
  growth: number;
  age: number;
  ageDelta: number;
  rotation: number;
  rotationDelta: number;
};

const SAMPLE_STEP = 2;

export function CloudHeadline({ text }: CloudHeadlineProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.z = 20;

    let textureLoaded = false;
    const texture = new THREE.TextureLoader().load("/cloud-smoke.png", () => {
      textureLoaded = true;
      if (mesh) {
        root.dataset.cloudReady = "true";
        renderParticles();
      }
    });
    texture.colorSpace = THREE.SRGBColorSpace;

    const geometry = new THREE.PlaneGeometry(14, 14);
    const material = new THREE.MeshBasicMaterial({
      alphaMap: texture,
      color: 0xffffff,
      depthTest: false,
      opacity: 0.68,
      transparent: true,
    });

    const textCanvas = document.createElement("canvas");
    const textContext = textCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    const dummy = new THREE.Object3D();
    let mesh: THREE.InstancedMesh | null = null;
    let particles: CloudParticle[] = [];
    let animationFrame = 0;

    const renderParticles = () => {
      if (!mesh) return;

      particles.forEach((particle, index) => {
        if (!prefersReducedMotion) {
          particle.age += particle.ageDelta;
          particle.rotation += particle.rotationDelta;
          particle.scale = Math.min(
            particle.maxScale,
            particle.scale + particle.growth,
          );

          if (particle.scale === particle.maxScale) {
            particle.scale =
              particle.maxScale + 0.12 * Math.sin(particle.age);
          }
        }

        dummy.position.set(particle.x, particle.y, 0);
        dummy.rotation.set(0, 0, particle.rotation);
        dummy.scale.setScalar(particle.scale);
        dummy.updateMatrix();
        mesh?.setMatrixAt(index, dummy.matrix);
      });

      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        animationFrame = window.requestAnimationFrame(renderParticles);
      }
    };

    const rebuild = () => {
      if (!textContext) return;

      window.cancelAnimationFrame(animationFrame);

      const { width, height } = root.getBoundingClientRect();
      const canvasWidth = Math.max(1, Math.round(width));
      const canvasHeight = Math.max(1, Math.round(height));
      const isCompact = canvasWidth < 620;
      const explicitLines = text.split(/\r?\n/);
      const lines =
        explicitLines.length > 1
          ? explicitLines
          : isCompact
            ? ["Posts are the", "new cash"]
            : explicitLines;
      let fontSize = isCompact
        ? Math.min(84, canvasWidth * 0.19)
        : Math.min(116, canvasWidth * 0.1);

      renderer.setSize(canvasWidth, canvasHeight, false);
      camera.left = -canvasWidth / 2;
      camera.right = canvasWidth / 2;
      camera.top = canvasHeight / 2;
      camera.bottom = -canvasHeight / 2;
      camera.updateProjectionMatrix();

      textCanvas.width = canvasWidth;
      textCanvas.height = canvasHeight;
      textContext.clearRect(0, 0, canvasWidth, canvasHeight);
      textContext.fillStyle = "#ffffff";
      textContext.font = `900 ${fontSize}px Verdana, sans-serif`;
      const widestLine = Math.max(
        ...lines.map((line) => textContext.measureText(line).width),
      );
      fontSize *= Math.min(1, (canvasWidth * 0.9) / widestLine);
      const lineHeight = fontSize * 0.9;
      textContext.font = `900 ${fontSize}px Verdana, sans-serif`;
      textContext.textAlign = "center";
      textContext.textBaseline = "middle";

      const blockHeight = lineHeight * lines.length;
      lines.forEach((line, index) => {
        const y = canvasHeight / 2 - blockHeight / 2 + lineHeight * (index + 0.5);
        textContext.fillText(line, canvasWidth / 2, y);
      });

      const pixels = textContext.getImageData(
        0,
        0,
        canvasWidth,
        canvasHeight,
      ).data;
      particles = [];

      for (let y = 0; y < canvasHeight; y += SAMPLE_STEP) {
        for (let x = 0; x < canvasWidth; x += SAMPLE_STEP) {
          const alpha = pixels[(x + y * canvasWidth) * 4 + 3];
          if (alpha < 90) continue;

          const maxScale = 0.3 + 1.45 * Math.pow(Math.random(), 10);
          particles.push({
            x: x - canvasWidth / 2 + 1.5 * (Math.random() - 0.5),
            y: canvasHeight / 2 - y + 1.5 * (Math.random() - 0.5),
            scale: prefersReducedMotion ? maxScale : 0.01,
            maxScale,
            growth: 0.025 + 0.025 * Math.random(),
            age: Math.PI * Math.random(),
            ageDelta: 0.01 + 0.02 * Math.random(),
            rotation: 0.5 * Math.random() * Math.PI,
            rotationDelta: 0.01 * (Math.random() - 0.5),
          });
        }
      }

      if (mesh) {
        scene.remove(mesh);
        mesh.dispose();
      }

      mesh = new THREE.InstancedMesh(geometry, material, particles.length);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);

      if (textureLoaded) {
        root.dataset.cloudReady = "true";
        renderParticles();
      }
    };

    const resizeObserver = new ResizeObserver(rebuild);
    resizeObserver.observe(root);
    rebuild();

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(animationFrame);
      delete root.dataset.cloudReady;
      mesh?.dispose();
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [text]);

  return (
    <div ref={rootRef} className={styles.cloudHeadline} aria-hidden="true">
      <span className={styles.cloudFallback}>{text}</span>
    </div>
  );
}
