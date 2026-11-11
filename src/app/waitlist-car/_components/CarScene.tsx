"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Grid, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const MODEL_URL = "/models/ferrari.glb";
const BRAND_GREEN = "rgb(55, 255, 0)";
const CAR_HEADING = 0;
const GRID_CELL_SIZE = 0.68;
const GRID_SECTION_SIZE = 3.4;
const GRID_SPEED = 2.2;

function Car({ reduceMotion }: { reduceMotion: boolean }) {
  const { scene } = useGLTF(MODEL_URL, "/draco/");
  const carRef = useRef<THREE.Group>(null);

  const { car, ownedMaterials, wheels } = useMemo(() => {
    const clone = scene.clone(true);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: BRAND_GREEN,
      metalness: 0.18,
      roughness: 0.42,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.36,
    });
    const detailMaterial = new THREE.MeshStandardMaterial({
      color: "#111111",
      metalness: 0.92,
      roughness: 0.22,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: "#d9e4df",
      metalness: 0.12,
      roughness: 0.08,
      transmission: 0.72,
      transparent: true,
      opacity: 0.76,
    });

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      child.castShadow = true;
      child.receiveShadow = true;

      if (child.name === "body") child.material = bodyMaterial;
      if (["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].includes(child.name)) {
        child.material = detailMaterial;
      }
      if (child.name === "glass") child.material = glassMaterial;
    });

    const initialBox = new THREE.Box3().setFromObject(clone);
    const initialSize = initialBox.getSize(new THREE.Vector3());
    const scale = 5.5 / (Math.max(initialSize.x, initialSize.y, initialSize.z) || 1);
    clone.scale.setScalar(scale);
    clone.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(clone);
    const center = scaledBox.getCenter(new THREE.Vector3());
    clone.position.set(-center.x, -scaledBox.min.y, -center.z);

    return {
      car: clone,
      ownedMaterials: [bodyMaterial, detailMaterial, glassMaterial],
      wheels: ["wheel_fl", "wheel_fr", "wheel_rr", "wheel_rl"]
        .map((name) => clone.getObjectByName(name))
        .filter((wheel): wheel is THREE.Object3D => Boolean(wheel)),
    };
  }, [scene]);

  useEffect(() => {
    return () => ownedMaterials.forEach((material) => material.dispose());
  }, [ownedMaterials]);

  useFrame((state, delta) => {
    if (reduceMotion) return;

    wheels.forEach((wheel) => {
      wheel.rotation.x -= delta * 8;
    });

    if (carRef.current) {
      const roadPulse = Math.sin(state.clock.elapsedTime * 9);
      carRef.current.position.y = -0.72 + roadPulse * 0.006;
      carRef.current.rotation.z = roadPulse * 0.0015;
    }
  });

  return (
    <group ref={carRef} position={[0, -0.72, 0]} rotation={[0, CAR_HEADING, 0]}>
      <primitive object={car} />
    </group>
  );
}

function FloorGrid({ reduceMotion }: { reduceMotion: boolean }) {
  const gridRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reduceMotion || !gridRef.current) return;

    gridRef.current.position.z = (gridRef.current.position.z + delta * GRID_SPEED) % GRID_SECTION_SIZE;
  });

  return (
    <Grid
      ref={gridRef}
      position={[0, -0.7, 0]}
      args={[16, 16]}
      cellSize={GRID_CELL_SIZE}
      cellThickness={0.5}
      cellColor="#626b60"
      sectionSize={GRID_SECTION_SIZE}
      sectionThickness={0}
      sectionColor="#626b60"
      fadeDistance={8.5}
      fadeStrength={1.65}
      fadeFrom={0}
    />
  );
}

function SoftCarShadow() {
  const shadowTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;

    const context = canvas.getContext("2d");
    if (!context) return null;

    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.38)");
    gradient.addColorStop(0.42, "rgba(0, 0, 0, 0.22)");
    gradient.addColorStop(0.76, "rgba(0, 0, 0, 0.065)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }, []);

  useEffect(() => {
    return () => shadowTexture?.dispose();
  }, [shadowTexture]);

  if (!shadowTexture) return null;

  return (
    <mesh position={[0, -0.69, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.8, 5.4, 1]} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Scene() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 7, -3]} intensity={1.05} color="#ffffff" />
      <directionalLight position={[-5, 3, 4]} intensity={0.25} color={BRAND_GREEN} />
      <Suspense fallback={null}>
        <FloorGrid reduceMotion={reduceMotion} />
        <SoftCarShadow />
        <Car reduceMotion={reduceMotion} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={0.9} color="#d9ddd7" position={[0, 5, 3]} scale={[10, 5, 1]} />
          <Lightformer form="rect" intensity={0.55} color="#bdc5bb" position={[-5, 1, 2]} scale={[5, 7, 1]} />
          <Lightformer form="rect" intensity={0.45} color={BRAND_GREEN} position={[5, 0, -2]} scale={[5, 7, 1]} />
          <Lightformer form="ring" intensity={0.42} color="#dfe4dc" position={[0, 1, -5]} scale={9} />
        </Environment>
      </Suspense>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        enablePan={false}
        enableZoom
        zoomSpeed={0.72}
        minDistance={4.6}
        maxDistance={12.5}
        minPolarAngle={Math.PI * 0.32}
        maxPolarAngle={Math.PI * 0.5}
        target={[0, 0.12, 0]}
      />
    </>
  );
}

export default function CarScene() {
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPortrait(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="Rotatable green sports car driving in place">
      <Canvas
        key={isPortrait ? "portrait" : "landscape"}
        shadows
        dpr={[1, 1.75]}
        camera={{
          position: isPortrait ? [6.3, 2.15, -8.1] : [4.4, 1.55, -5.7],
          fov: isPortrait ? 42 : 31,
          near: 0.1,
          far: 100,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 0.78;
        }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        fallback={<div className="grid h-full place-items-center text-sm text-neutral-500">3D preview unavailable</div>}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL, "/draco/");
