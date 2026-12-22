"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { FloatingMotes } from "@/game/environment/AtmosphericEffects";
import { SkyDome } from "@/game/environment/SkyAtmosphere";
import { WorldTreeSilhouette } from "@/game/environment/WorldTreeMonument";
import { detectWebGLSupport } from "@/lib/webgl";

function TitleCameraGlide({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  const startWallRef = useRef<number | null>(null);
  const lookTargetRef = useRef(new THREE.Vector3(0, 1.35, 0));

  useFrame((state) => {
    if (reducedMotion) {
      camera.position.set(0, 3.8, 15.5);
      camera.lookAt(lookTargetRef.current);
      return;
    }

    if (startWallRef.current === null) {
      startWallRef.current = performance.now();
    }
    const elapsed = (performance.now() - startWallRef.current) / 1000;
    const raw = Math.min(1, elapsed / 2.6);
    const ease = 1 - Math.pow(1 - raw, 3);
    const t = state.clock.elapsedTime;

    const baseX = Math.sin(t * 0.18) * 0.65 * ease;
    const baseY = THREE.MathUtils.lerp(8.6, 3.8, ease) + Math.sin(t * 0.35) * 0.16 * ease;
    const baseZ = THREE.MathUtils.lerp(22.5, 15.5, ease);

    camera.position.set(baseX, baseY, baseZ);
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

function VistaScene() {
  const islandRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const reducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (islandRef.current) {
      islandRef.current.rotation.y = t * 0.055;
      islandRef.current.position.y = -0.8 + Math.sin(t * 0.45) * 0.22;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.14;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.22;
    }
  });

  return (
    <>
      <TitleCameraGlide reducedMotion={reducedMotion} />
      <SkyDome
        topColor="#050b12"
        midColor="#0d2329"
        horizonColor="#1f4446"
        sunDirection={[0.4, 0.45, -0.3]}
        sunColor="#d6b779"
        showStars
      />
      <fog attach="fog" args={["#0b1c1f", 12, 40]} />
      <ambientLight intensity={0.48} color="#9adbc9" />
      <directionalLight position={[10, 14, 8]} intensity={1.45} color="#ffe3b3" />

      <FloatingMotes
        count={38}
        spreadX={12}
        spreadZ={12}
        minY={-1}
        maxY={7}
        color="#e5cc94"
        size={0.07}
      />

      <group ref={islandRef} position={[0, -0.8, 0]}>
        {/* Floating sanctuary island silhouette */}
        <mesh position={[0, -2.5, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[5.9, 5.4, 10]} />
          <meshStandardMaterial color="#152424" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[5.9, 5.5, 0.55, 10]} />
          <meshStandardMaterial color="#233d38" roughness={0.9} flatShading />
        </mesh>

        {/* Sculpted multi-tiered World Tree silhouette matching The Nexus centerpiece */}
        <group position={[0, 0.42, 0]}>
          <WorldTreeSilhouette scale={0.38} />
        </group>

        {/* Orbiting golden & emerald rings */}
        <mesh ref={ringRef} position={[0, 3.5, 0]} rotation={[Math.PI / 2.3, 0.2, 0]}>
          <torusGeometry args={[3.0, 0.055, 6, 28]} />
          <meshStandardMaterial
            color="#d6b779"
            emissive="#d6b779"
            emissiveIntensity={1.0}
            flatShading
          />
        </mesh>
        <mesh ref={innerRingRef} position={[0, 3.2, 0]} rotation={[Math.PI / 2.6, -0.35, 0]}>
          <torusGeometry args={[2.25, 0.04, 6, 22]} />
          <meshStandardMaterial
            color="#62f2c3"
            emissive="#62f2c3"
            emissiveIntensity={1.1}
            flatShading
          />
        </mesh>
        <pointLight
          position={[0, 3.4, 0]}
          color="#62f2c3"
          intensity={5.6}
          distance={18}
          decay={2}
        />
      </group>
    </>
  );
}

/**
 * Lightweight standalone Nexus vista for the title screen.
 * Loads zero playable region assets so `/` arrives almost instantaneously.
 */
export function TitleVistaCanvas() {
  const [canRender] = useState(() => detectWebGLSupport().supported);

  if (!canRender) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-75">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.8, 15.5], fov: 44 }}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <VistaScene />
      </Canvas>
    </div>
  );
}
