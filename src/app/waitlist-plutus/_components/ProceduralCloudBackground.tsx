"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import styles from "./PlutusWaitlistPoster.module.css";

// Adapted from Robert Borghesi's Codrops Procedural Clouds shader.

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uShape;
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 driftA = vec2(uTime * 0.007, -uTime * 0.009);
    vec2 driftB = vec2(-uTime * 0.004, uTime * 0.006);

    vec2 warpA = texture2D(
      uNoise,
      fract(vUv * vec2(1.8, 1.35) + driftA + uSeed)
    ).rg - 0.5;
    vec2 warpB = texture2D(
      uNoise,
      fract(vUv * vec2(4.4, 3.3) + driftB + vec2(uSeed * 0.37))
    ).rg - 0.5;
    vec2 cloudUv = vUv + warpA * 0.075 + warpB * 0.025;

    float shape = texture2D(uShape, cloudUv).r;
    float noiseA = texture2D(
      uNoise,
      fract(vUv * vec2(1.25, 1.0) + driftA + uSeed)
    ).r;
    float noiseB = texture2D(
      uNoise,
      fract(vUv * vec2(2.7, 2.1) + driftB + vec2(0.19 + uSeed))
    ).r;
    float density = (noiseA + noiseB) * 0.6;
    density = pow(clamp((density - 0.18) / 0.52, 0.0, 1.0), 2.1);

    float alpha = shape * density * uOpacity;
    vec3 shade = mix(
      vec3(0.79, 0.89, 0.96),
      vec3(1.0),
      0.62 + density * 0.38
    );
    gl_FragColor = vec4(shade, alpha);
  }
`;

type CloudConfig = {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  seed: number;
};

const desktopClouds: CloudConfig[] = [
  { x: -0.34, y: 0.24, width: 0.46, height: 0.3, opacity: 0.5, seed: 0.13 },
  { x: 0.36, y: 0.2, width: 0.4, height: 0.26, opacity: 0.44, seed: 0.47 },
  { x: -0.4, y: -0.3, width: 0.34, height: 0.22, opacity: 0.28, seed: 0.71 },
  { x: 0.41, y: -0.34, width: 0.38, height: 0.24, opacity: 0.3, seed: 0.92 },
];

export function ProceduralCloudBackground() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.z = 5;

    const loader = new THREE.TextureLoader();
    let loadedTextures = 0;
    const renderWhenReady = () => {
      loadedTextures += 1;
      if (reduceMotion && loadedTextures === 2) {
        renderer.render(scene, camera);
      }
    };
    const shape = loader.load(
      "/procedural-cloud-shape.jpg",
      renderWhenReady,
    );
    const noise = loader.load(
      "/procedural-cloud-noise.jpg",
      renderWhenReady,
    );
    shape.minFilter = THREE.LinearFilter;
    shape.magFilter = THREE.LinearFilter;
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
    noise.minFilter = THREE.LinearFilter;
    noise.magFilter = THREE.LinearFilter;

    const geometry = new THREE.PlaneGeometry(1, 1);
    const materials: THREE.ShaderMaterial[] = [];
    const meshes: THREE.Mesh[] = [];

    desktopClouds.forEach((cloud) => {
      const material = new THREE.ShaderMaterial({
        depthTest: false,
        fragmentShader,
        transparent: true,
        uniforms: {
          uNoise: { value: noise },
          uOpacity: { value: cloud.opacity },
          uSeed: { value: cloud.seed },
          uShape: { value: shape },
          uTime: { value: reduceMotion ? 18 : 0 },
        },
        vertexShader,
      });
      const mesh = new THREE.Mesh(geometry, material);
      materials.push(material);
      meshes.push(mesh);
      scene.add(mesh);
    });

    let animationFrame = 0;
    let lastTime = performance.now();

    const render = (now = performance.now()) => {
      if (!reduceMotion) {
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        materials.forEach((material) => {
          material.uniforms.uTime.value += delta;
        });
        lastTime = now;
      }
      renderer.render(scene, camera);
      if (!reduceMotion) animationFrame = window.requestAnimationFrame(render);
    };

    const resize = () => {
      window.cancelAnimationFrame(animationFrame);
      const { width, height } = root.getBoundingClientRect();
      const canvasWidth = Math.max(1, Math.round(width));
      const canvasHeight = Math.max(1, Math.round(height));

      renderer.setSize(canvasWidth, canvasHeight, false);
      camera.left = -canvasWidth / 2;
      camera.right = canvasWidth / 2;
      camera.top = canvasHeight / 2;
      camera.bottom = -canvasHeight / 2;
      camera.updateProjectionMatrix();

      const mobileScale = canvasWidth < 620 ? 1.45 : 1;
      desktopClouds.forEach((cloud, index) => {
        meshes[index].position.set(
          cloud.x * canvasWidth,
          cloud.y * canvasHeight,
          0,
        );
        meshes[index].scale.set(
          cloud.width * canvasWidth * mobileScale,
          cloud.height * canvasHeight * mobileScale,
          1,
        );
      });

      lastTime = performance.now();
      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    resize();

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(animationFrame);
      meshes.forEach((mesh) => scene.remove(mesh));
      materials.forEach((material) => material.dispose());
      geometry.dispose();
      shape.dispose();
      noise.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={styles.proceduralCloudBackground}
      aria-hidden="true"
    />
  );
}
