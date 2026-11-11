"use client";

import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const MODEL_URL = "/models/tiara.glb";

function Tiara({ reduceMotion }: { reduceMotion: boolean }) {
  const { scene } = useGLTF(MODEL_URL);
  const tiaraRef = useRef<THREE.Group>(null);

  const tiara = useMemo(() => {
    const clone = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 2.55 / (Math.max(size.x, size.y, size.z) || 1);

    clone.position.sub(center);
    clone.scale.setScalar(scale);
    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (Array.isArray(child.material)) {
        child.material = child.material.map((material) => material.clone());
      } else {
        child.material = child.material.clone();
      }
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    return () => {
      tiara.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => material.dispose());
      });
    };
  }, [tiara]);

  useFrame((_, delta) => {
    if (!reduceMotion && tiaraRef.current) {
      tiaraRef.current.rotation.y += delta * 0.16;
    }
  });

  return (
    <group ref={tiaraRef} rotation={[-0.12, -0.34, 0.02]}>
      <primitive object={tiara} />
    </group>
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
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 5, 4]} intensity={2.8} color="#fffafc" />
      <directionalLight position={[-4, 1, 3]} intensity={2.2} color="#e6d8ff" />
      <directionalLight position={[2, -2, -3]} intensity={1.5} color="#ffe4d2" />

      <Suspense fallback={null}>
        <Tiara reduceMotion={reduceMotion} />
        <Environment resolution={256}>
          <Lightformer form="ring" intensity={4.5} color="#ffffff" position={[0, 4, 2]} scale={5} />
          <Lightformer form="rect" intensity={3.5} color="#f2e4ff" position={[-4, 1, 3]} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={2.5} color="#fff0da" position={[4, -1, -2]} scale={[4, 5, 1]} />
        </Environment>
      </Suspense>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.48}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.33}
        maxPolarAngle={Math.PI * 0.67}
      />
    </>
  );
}

export default function TiaraScene() {
  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="A slowly rotating, interactive tiara">
      <Canvas
        dpr={[1, 1.7]}
        camera={{ position: [0, 0.12, 4.8], fov: 30, near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.18;
        }}
        fallback={<div className="grid h-full place-items-center text-xs uppercase tracking-[0.16em] text-[#7a4867]/45">3D preview unavailable</div>}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
