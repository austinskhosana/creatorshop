"use client";

import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const MODEL_URL = "/models/diamond.glb";

function Diamond({ reduceMotion }: { reduceMotion: boolean }) {
  const { scene } = useGLTF(MODEL_URL);
  const diamondRef = useRef<THREE.Group>(null);

  const { diamond, crystalMaterial } = useMemo(() => {
    const clone = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 2.65 / (Math.max(size.x, size.y, size.z) || 1);

    const material = new THREE.MeshPhysicalMaterial({
      color: "#f7fbff",
      metalness: 0,
      roughness: 0.04,
      transmission: 0.96,
      thickness: 1.25,
      ior: 2.42,
      dispersion: 0.28,
      iridescence: 0.18,
      iridescenceIOR: 1.3,
      envMapIntensity: 3.8,
      attenuationColor: new THREE.Color("#eef5ff"),
      attenuationDistance: 3.5,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
    });

    clone.position.sub(center);
    clone.scale.setScalar(scale);

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = material;
    });

    return { diamond: clone, crystalMaterial: material };
  }, [scene]);

  useEffect(() => () => crystalMaterial.dispose(), [crystalMaterial]);

  useFrame((_, delta) => {
    if (!reduceMotion && diamondRef.current) {
      diamondRef.current.rotation.y += delta * 0.23;
    }
  });

  return (
    <group ref={diamondRef} rotation={[-0.08, -0.42, -0.035]}>
      <primitive object={diamond} />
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
      <directionalLight position={[4, 5, 4]} intensity={3.4} color="#ffffff" />
      <directionalLight position={[-4, 0, 3]} intensity={1.8} color="#c6d7ff" />
      <directionalLight position={[2, -3, -4]} intensity={1.1} color="#fff1cf" />

      <Suspense fallback={null}>
        <Diamond reduceMotion={reduceMotion} />
        <Environment resolution={256}>
          <Lightformer form="ring" intensity={5} color="#ffffff" position={[0, 4, 2]} scale={6} />
          <Lightformer form="rect" intensity={4} color="#dce7ff" position={[-4, 0, 3]} scale={[4, 7, 1]} />
          <Lightformer form="rect" intensity={3} color="#fff0d0" position={[4, -1, -2]} scale={[5, 5, 1]} />
        </Environment>
      </Suspense>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.55}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.72}
      />
    </>
  );
}

export default function DiamondScene() {
  return (
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="A slowly rotating, interactive diamond">
      <Canvas
        dpr={[1, 1.8]}
        camera={{ position: [0, 0.15, 5.1], fov: 34, near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.15;
        }}
        fallback={<div className="grid h-full place-items-center text-xs uppercase tracking-[0.16em] text-black/45">3D preview unavailable</div>}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
