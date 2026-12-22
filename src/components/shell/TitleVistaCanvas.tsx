"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { FloatingMotes } from "@/game/environment/AtmosphericEffects";
import { FloatingIslandMesh } from "@/game/environment/FloatingIslandMesh";
import { SoaringBirds } from "@/game/environment/LivingWorldEffects";
import { GlowingRuneFloor, SkyDome } from "@/game/environment/SkyAtmosphere";
import { WorldTreeSilhouette } from "@/game/environment/WorldTreeMonument";
import { detectWebGLSupport } from "@/lib/webgl";

function TitleCameraGlide({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  const startWallRef = useRef<number | null>(null);
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.55, 0));

  useFrame((state) => {
    if (reducedMotion) {
      camera.position.set(0, 3.9, 18.8);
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

    const baseX = Math.sin(t * 0.16) * 0.8 * ease;
    const baseY = THREE.MathUtils.lerp(9.0, 3.9, ease) + Math.sin(t * 0.34) * 0.18 * ease;
    const baseZ = THREE.MathUtils.lerp(25.5, 18.8, ease);

    camera.position.set(baseX, baseY, baseZ);
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

/**
 * Cascading luminous teal waterfall spilling off the floating island cliff lip into the mist below.
 */
function FloatingIslandWaterfall({ reducedMotion }: { reducedMotion: boolean }) {
  const curtainRef = useRef<THREE.Mesh>(null);
  const mistRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (curtainRef.current) {
      curtainRef.current.scale.x = 1 + Math.sin(t * 4.4) * 0.06;
    }
    if (mistRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.14;
      mistRef.current.scale.set(s, 0.65, s);
    }
  });

  return (
    <group>
      {/* Luminous spring pool resting on the grassy eastern terrace */}
      <mesh position={[2.15, 0.04, 1.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.05, 14]} />
        <meshStandardMaterial
          color="#4bf0e2"
          emissive="#2ed6ca"
          emissiveIntensity={1.05}
          transparent
          opacity={0.86}
          roughness={0.16}
        />
      </mesh>
      {/* Cascading glowing water ribbon pouring off the cliff edge */}
      <mesh ref={curtainRef} position={[2.95, -2.25, 1.92]} rotation={[0.05, 0.42, -0.04]}>
        <planeGeometry args={[0.72, 4.65, 2, 6]} />
        <meshStandardMaterial
          color="#6bf7ec"
          emissive="#35dfd2"
          emissiveIntensity={1.25}
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
          roughness={0.18}
          flatShading
        />
      </mesh>
      {/* Soft misty crest at the lip and base of the waterfall */}
      <mesh ref={mistRef} position={[2.88, 0.05, 1.78]}>
        <dodecahedronGeometry args={[0.45, 0]} />
        <meshBasicMaterial color="#c4fff8" transparent opacity={0.36} depthWrite={false} />
      </mesh>
      <mesh position={[2.95, -4.55, 1.95]}>
        <dodecahedronGeometry args={[0.56, 0]} />
        <meshBasicMaterial color="#8ffcf2" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Orbiting smaller satellite floating islets using curated CC-BY floating spire GLBs.
 */
function SatelliteFloatingIslets({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      child.position.y = (idx === 0 ? 2.4 : 1.7) + Math.sin(t * 0.7 + idx * 1.9) * 0.28;
    });
  });

  const islets: {
    pos: [number, number, number];
    scale: [number, number, number];
    rotY: number;
    crystalColor: string;
  }[] = [
    { pos: [-9.8, 2.4, -4.4], scale: [1.5, 1.8, 1.5], rotY: 0.5, crystalColor: "#62f2c3" },
    { pos: [10.0, 1.7, -4.0], scale: [1.35, 1.65, 1.35], rotY: -0.9, crystalColor: "#e8c474" },
  ];

  return (
    <group ref={groupRef}>
      {islets.map((isl, idx) => (
        <group key={`title-islet-${idx}`} position={isl.pos} rotation={[0, isl.rotY, 0]}>
          <FloatingIslandMesh
            variant="spire"
            scale={isl.scale}
            grassColor="#2a6852"
            rockColor="#32464d"
          />
          {/* Small ancient crystal spire crowning each drifting satellite */}
          <mesh position={[0, isl.scale[1] + 0.52, 0]} rotation={[0.15, idx * 0.8, 0.1]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color={isl.crystalColor}
              emissive={isl.crystalColor}
              emissiveIntensity={1.45}
              roughness={0.22}
              flatShading
            />
          </mesh>
        </group>
      ))}
    </group>
  );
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
      islandRef.current.rotation.y = Math.sin(t * 0.085) * 0.32 + t * 0.025;
      islandRef.current.position.y = 0.15 + Math.sin(t * 0.45) * 0.2;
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
        topColor="#06101a"
        midColor="#112f38"
        horizonColor="#27585b"
        sunDirection={[0.45, 0.48, -0.3]}
        sunColor="#f2d394"
        showStars
      />
      <fog attach="fog" args={["#0d2226", 16, 48]} />

      {/* Three-point fantasy diorama lighting sculpting cliffs, waterfall & World Tree */}
      <ambientLight intensity={0.68} color="#c4ebe2" />
      <hemisphereLight args={["#8adbd0", "#1c3837", 1.15]} />
      <directionalLight position={[12, 16, 13]} intensity={2.35} color="#ffe7ba" />
      <directionalLight position={[-12, 5, -9]} intensity={1.55} color="#5cf0c2" />

      <FloatingMotes
        count={52}
        spreadX={15}
        spreadZ={14}
        minY={-4}
        maxY={8}
        color="#f0d592"
        size={0.075}
      />
      <FloatingMotes
        count={28}
        spreadX={12}
        spreadZ={12}
        minY={-5}
        maxY={5}
        color="#74f5d5"
        size={0.065}
      />
      <SoaringBirds count={7} center={[0, 5.4, 0]} radius={8.4} color="#bfece0" />

      <group ref={islandRef} position={[0, 0.15, 0]}>
        {/* Sourced multi-faceted low-poly Floating Island (Corey Daniels, CC-BY 3.0) */}
        {/* Main grass top maxY=0.555 * 8.4 = 4.66 -> offset -4.66 seats terrace flush at y=0 */}
        <FloatingIslandMesh
          variant="hero"
          position={[0, -4.66, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={8.4}
          grassColor="#317e62"
          rockColor="#48616b"
          rockEmissive="#1a3d42"
          rockEmissiveIntensity={0.34}
        />

        {/* Glowing emerald levitation crystal cluster emerging beneath the jagged cliff */}
        {[
          { pos: [0.05, -7.5, 0.0] as [number, number, number], r: 0.72, rot: [0.1, 0.3, 0.08] },
          { pos: [-1.15, -5.4, 0.75] as [number, number, number], r: 0.42, rot: [0.2, 1.1, 0.3] },
          { pos: [1.25, -4.9, -0.65] as [number, number, number], r: 0.38, rot: [-0.2, 0.5, -0.3] },
          { pos: [0.45, -4.2, 1.45] as [number, number, number], r: 0.32, rot: [0.3, 2.0, -0.2] },
        ].map((c, idx) => (
          <mesh
            key={`under-crystal-${idx}`}
            position={c.pos}
            rotation={[c.rot[0]!, c.rot[1]!, c.rot[2]!]}
          >
            <octahedronGeometry args={[c.r, 0]} />
            <meshStandardMaterial
              color="#7cf5dc"
              emissive="#47e6c4"
              emissiveIntensity={1.85}
              roughness={0.2}
              flatShading
            />
          </mesh>
        ))}
        {/* Radiant underside cyan-emerald bounce light sculpting the rocky cliff bottom */}
        <pointLight
          position={[0.2, -4.8, 3.6]}
          color="#5cf0c8"
          intensity={11.5}
          distance={20}
          decay={2}
        />

        {/* Luminous sanctuary rune ring & sculpted World Tree centered on the island */}
        <GlowingRuneFloor
          position={[0, 0.06, -0.1]}
          radius={2.85}
          color="#62f2c3"
          intensity={1.45}
        />
        <group position={[0, -0.06, -0.1]}>
          <WorldTreeSilhouette scale={0.41} />
        </group>

        {/* Cascading magical waterfall spilling off the eastern rim */}
        <FloatingIslandWaterfall reducedMotion={reducedMotion} />

        {/* Miniature sanctuary ruins, glowing portal archway & warm lantern dressing the island */}
        <Suspense fallback={null}>
          {/* Miniature emerald portal archway on the western terrace */}
          <group position={[-2.55, -0.04, -1.35]} rotation={[0, 0.55, 0]}>
            <SafeGLTFModel
              url={MODEL_PATHS.castle.towerArch}
              scale={[1.05, 1.2, 0.65]}
              tint="#9bbdb0"
              castShadow={false}
            />
            <mesh position={[0, 0.62, 0]}>
              <circleGeometry args={[0.34, 16]} />
              <meshStandardMaterial
                color="#62f2c3"
                emissive="#47e6b8"
                emissiveIntensity={1.6}
                transparent
                opacity={0.72}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>

          {/* Standing weathered obelisks & warm golden sanctuary lantern */}
          <SafeGLTFModel
            url={MODEL_PATHS.ruins.pillarObelisk}
            position={[2.35, -0.04, -1.55]}
            rotation={[0, -0.4, 0]}
            scale={0.95}
            tint="#8bb2a8"
            castShadow={false}
          />
          <SafeGLTFModel
            url={MODEL_PATHS.ruins.pillarObelisk}
            position={[-2.05, -0.04, 1.75]}
            rotation={[0, 0.6, 0]}
            scale={0.78}
            tint="#8bb2a8"
            castShadow={false}
          />
          <SafeGLTFModel
            url={MODEL_PATHS.ruins.lanternGlass}
            position={[1.45, -0.02, 1.75]}
            scale={0.82}
            emissive="#ffd580"
            emissiveIntensity={1.2}
            castShadow={false}
          />
          <pointLight
            position={[1.45, 0.85, 1.75]}
            color="#ffd17a"
            intensity={3.2}
            distance={8}
            decay={2}
          />

          {/* Mossy stones, glowing mushrooms & woodland blooms grounding the tree */}
          <SafeGLTFModel
            url={MODEL_PATHS.nature.rockSmallA}
            position={[-2.85, -0.06, 0.65]}
            rotation={[0, 0.9, 0]}
            scale={1.35}
            tint="#6e8d89"
            castShadow={false}
          />
          <SafeGLTFModel
            url={MODEL_PATHS.nature.rockSmallA}
            position={[2.8, -0.06, -0.35]}
            rotation={[0, -0.7, 0]}
            scale={1.15}
            tint="#6e8d89"
            castShadow={false}
          />
          <SafeGLTFModel
            url={MODEL_PATHS.nature.mushroomTanGroup}
            position={[1.35, -0.02, -1.75]}
            scale={1.55}
            tint="#6df2df"
            emissive="#3ee0cd"
            emissiveIntensity={1.0}
            castShadow={false}
          />
          <SafeGLTFModel
            url={MODEL_PATHS.nature.flowerYellow}
            position={[-1.15, -0.02, 2.05]}
            scale={1.35}
            castShadow={false}
          />
        </Suspense>

        {/* Orbiting golden & emerald sanctuary rings framing the World Tree */}
        <mesh ref={ringRef} position={[0, 3.15, -0.1]} rotation={[Math.PI / 2.35, 0.18, 0]}>
          <torusGeometry args={[3.35, 0.055, 6, 30]} />
          <meshStandardMaterial
            color="#e2c278"
            emissive="#d6b779"
            emissiveIntensity={1.15}
            flatShading
          />
        </mesh>
        <mesh ref={innerRingRef} position={[0, 2.85, -0.1]} rotation={[Math.PI / 2.65, -0.32, 0]}>
          <torusGeometry args={[2.55, 0.04, 6, 24]} />
          <meshStandardMaterial
            color="#62f2c3"
            emissive="#62f2c3"
            emissiveIntensity={1.2}
            flatShading
          />
        </mesh>
        <pointLight
          position={[0, 3.4, 0.8]}
          color="#72f5cf"
          intensity={6.8}
          distance={20}
          decay={2}
        />

        {/* Orbiting sculpted satellite floating spires */}
        <SatelliteFloatingIslets reducedMotion={reducedMotion} />
      </group>
    </>
  );
}

/**
 * Lightweight standalone Nexus floating sanctuary diorama for the title screen (`/`).
 * Loads only tiny curated floating-island & sanctuary props (~100 KB total) — zero full region data.
 */
export function TitleVistaCanvas() {
  const [canRender] = useState(() => detectWebGLSupport().supported);

  if (!canRender) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-90">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.6, 17.6], fov: 44 }}
        gl={{
          antialias: true,
          powerPreference: "low-power",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <VistaScene />
      </Canvas>
    </div>
  );
}
