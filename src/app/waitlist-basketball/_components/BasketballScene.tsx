"use client";

import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

function BasketballModel({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/basketball.glb");

  useEffect(() => {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }, [scene]);

  useFrame((state) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.82) * 0.035;
    groupRef.current.rotation.y = -0.08 + state.clock.elapsedTime * 0.75;
    groupRef.current.rotation.z = -0.055 + Math.sin(state.clock.elapsedTime * 0.5) * 0.009;
  });

  return (
    <group ref={groupRef} rotation={[0.04, -0.08, -0.055]}>
      <primitive object={scene} scale={0.93} />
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
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 5]} intensity={3.2} color="#fffaf2" />
      <directionalLight position={[-4, 1, 3]} intensity={1.4} color="#ffc38b" />
      <directionalLight position={[2, -3, -4]} intensity={0.85} color="#8a2d0c" />
      <BasketballModel reduceMotion={reduceMotion} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3.8} color="#fffdf8" position={[-4, 4, 4]} scale={[5, 5, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ffd1aa" position={[5, 0, 2]} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, -2, -4]} scale={6} />
      </Environment>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.42}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.66}
      />
    </>
  );
}

export default function BasketballScene() {
  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="A floating, rotatable basketball">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 5.45], fov: 34, near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        fallback={<div className="grid h-full place-items-center text-xs text-neutral-500">3D preview unavailable</div>}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/basketball.glb");
