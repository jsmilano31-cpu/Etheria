"use client";

import { useFrame } from "@react-three/fiber";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { FloatingMotes } from "@/game/environment/AtmosphericEffects";
import { SoaringBirds, SwayingBanner } from "@/game/environment/LivingWorldEffects";
import { PortalVortex } from "@/game/environment/PortalVortex";
import { GlowingRuneFloor, SkyDome, SunbeamShaft } from "@/game/environment/SkyAtmosphere";
import { getTerrainHeight } from "@/game/environment/terrain";
import { TerrainMesh } from "@/game/environment/TerrainMesh";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

function WorldTreeMonument({
  awakened,
  shrineAwakened,
}: {
  awakened: boolean;
  shrineAwakened: boolean;
}) {
  const haloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const crownRef = useRef<THREE.Group>(null);
  const tendrilsRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  const radianceLevel = shrineAwakened ? 2 : awakened ? 1 : 0;

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const speed = radianceLevel === 2 ? 0.65 : radianceLevel === 1 ? 0.42 : 0.16;
    if (haloRef.current) {
      haloRef.current.rotation.y = t * speed;
      haloRef.current.rotation.x = Math.sin(t * 0.45) * 0.12;
    }
    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.y = -t * speed * 1.4;
      innerHaloRef.current.rotation.z = Math.cos(t * 0.35) * 0.18;
    }
    if (crownRef.current) {
      crownRef.current.position.y = 8.4 + Math.sin(t * 1.1) * 0.14;
    }
    if (tendrilsRef.current) {
      tendrilsRef.current.rotation.y = Math.sin(t * 0.45) * 0.08;
    }
  });

  const baseY = getTerrainHeight("region.nexus", 0, 0);

  return (
    <group position={[0, baseY, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[4.5, 2.2]} position={[0, 4.5, 0]} />
      </RigidBody>

      {/* Concentric glowing floor rune ring encircling the dais */}
      <GlowingRuneFloor
        position={[0, 0.08, 0]}
        radius={6.6}
        color={radianceLevel > 0 ? "#62f2c3" : "#74c2b5"}
        intensity={radianceLevel === 2 ? 1.85 : radianceLevel === 1 ? 1.25 : 0.55}
      />

      {/* Stone fountain plinth ring anchoring the World Tree */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fountainRound}
        position={[0, -0.1, 0]}
        scale={[3.1, 1.2, 3.1]}
        tint="#7fa09b"
      />

      {/* Grand stone handrail steps framing the southern & northern dais approaches */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.stairsWideHandrail}
        position={[0, -0.62, 7.6]}
        rotation={[0, Math.PI, 0]}
        scale={[3.0, 1.4, 2.4]}
        tint="#7d9a95"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.stairsWideHandrail}
        position={[0, -0.62, -7.6]}
        rotation={[0, 0, 0]}
        scale={[3.0, 1.4, 2.4]}
        tint="#7d9a95"
      />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.24, 0.9, 1.2]} position={[-1.65, 0.25, 7.6]} />
        <CuboidCollider args={[0.24, 0.9, 1.2]} position={[1.65, 0.25, 7.6]} />
        <CuboidCollider args={[0.24, 0.9, 1.2]} position={[-1.65, 0.25, -7.6]} />
        <CuboidCollider args={[0.24, 0.9, 1.2]} position={[1.65, 0.25, -7.6]} />
      </RigidBody>

      {/* Sculpted ancient low-poly World Tree trunk */}
      <mesh castShadow receiveShadow position={[0, 4.2, 0]}>
        <cylinderGeometry args={[1.15, 2.35, 8.6, 8]} />
        <meshStandardMaterial
          color="#463e37"
          emissive={radianceLevel > 0 ? "#2d9d7d" : "#18302c"}
          emissiveIntensity={radianceLevel === 2 ? 0.65 : radianceLevel === 1 ? 0.4 : 0.12}
          roughness={0.86}
          flatShading
        />
      </mesh>

      {/* Spreading ancient buttress roots & sweeping upper boughs */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        return (
          <group key={`root-bough-${i}`}>
            <mesh
              position={[Math.cos(angle) * 2.1, 1.35, Math.sin(angle) * 2.1]}
              rotation={[Math.sin(angle) * 0.45, -angle, -Math.cos(angle) * 0.45]}
              castShadow
            >
              <cylinderGeometry args={[0.28, 0.72, 3.8, 6]} />
              <meshStandardMaterial color="#3c352f" roughness={0.9} flatShading />
            </mesh>
            <mesh
              position={[Math.cos(angle) * 2.2, 7.2, Math.sin(angle) * 2.2]}
              rotation={[-Math.sin(angle) * 0.52, -angle, Math.cos(angle) * 0.52]}
            >
              <cylinderGeometry args={[0.2, 0.48, 3.6, 5]} />
              <meshStandardMaterial color="#453c34" roughness={0.88} flatShading />
            </mesh>
          </group>
        );
      })}

      {/* Luminous rune vein strips rising along trunk */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh
            key={`vein-${i}`}
            position={[Math.cos(angle) * 1.48, 3.8, Math.sin(angle) * 1.48]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.14, 6.2, 0.14]} />
            <meshStandardMaterial
              color={radianceLevel > 0 ? "#62f2c3" : "#7e9e96"}
              emissive={radianceLevel > 0 ? "#5cf0c2" : "#3a6b65"}
              emissiveIntensity={radianceLevel === 2 ? 2.1 : radianceLevel === 1 ? 1.45 : 0.35}
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {/* Layered stylized low-poly canopy crown + hanging luminous crystalline tendrils */}
      <group ref={crownRef} position={[0, 8.4, 0]}>
        <mesh castShadow position={[0, 1.2, 0]}>
          <icosahedronGeometry args={[4.7, 1]} />
          <meshStandardMaterial
            color={radianceLevel > 0 ? "#2e7f67" : "#22574c"}
            emissive={radianceLevel > 0 ? "#207860" : "#0e2925"}
            emissiveIntensity={radianceLevel === 2 ? 0.65 : radianceLevel === 1 ? 0.42 : 0.16}
            roughness={0.78}
            flatShading
          />
        </mesh>
        <mesh castShadow position={[-3.3, -0.3, 1.8]}>
          <dodecahedronGeometry args={[2.8, 0]} />
          <meshStandardMaterial
            color={radianceLevel > 0 ? "#3c9477" : "#286155"}
            roughness={0.8}
            flatShading
          />
        </mesh>
        <mesh castShadow position={[3.5, -0.2, -1.6]}>
          <dodecahedronGeometry args={[2.95, 0]} />
          <meshStandardMaterial
            color={radianceLevel > 0 ? "#398d72" : "#265d52"}
            roughness={0.8}
            flatShading
          />
        </mesh>
        <mesh castShadow position={[0.4, -0.4, -3.5]}>
          <dodecahedronGeometry args={[2.6, 0]} />
          <meshStandardMaterial
            color={radianceLevel > 0 ? "#4aa381" : "#2e685b"}
            roughness={0.8}
            flatShading
          />
        </mesh>

        {/* Swaying luminous hanging tendrils beneath the canopy */}
        <group ref={tendrilsRef}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            const r = 3.2 + (i % 2) * 1.1;
            const len = 1.6 + (i % 3) * 0.65;
            return (
              <mesh
                key={`tendril-${i}`}
                position={[Math.cos(a) * r, -1.6 - len * 0.35, Math.sin(a) * r]}
              >
                <cylinderGeometry args={[0.04, 0.015, len, 4]} />
                <meshStandardMaterial
                  color={radianceLevel > 0 ? "#7cf5cf" : "#d6b779"}
                  emissive={radianceLevel > 0 ? "#5cf0c2" : "#d6b779"}
                  emissiveIntensity={radianceLevel > 0 ? 1.5 : 0.75}
                  transparent
                  opacity={0.78}
                />
              </mesh>
            );
          })}
        </group>

        {/* Golden-emerald sigil blossoms revealed when Verdant Sigil is recovered */}
        {radianceLevel > 0
          ? [
              [-2.2, 2.2, 2.4],
              [2.6, 1.9, 1.6],
              [-1.4, 3.1, -2.1],
              [2.1, 2.9, -2.0],
              [0, 4.4, 0.4],
              [-3.2, 1.1, -1.4],
            ].map(([bx, by, bz], idx) => (
              <mesh key={`blossom-${idx}`} position={[bx!, by!, bz!]}>
                <octahedronGeometry args={[0.44, 0]} />
                <meshStandardMaterial
                  color="#f0d285"
                  emissive="#5cf0c2"
                  emissiveIntensity={radianceLevel === 2 ? 2.2 : 1.5}
                  roughness={0.25}
                  flatShading
                />
              </mesh>
            ))
          : null}
      </group>

      {/* Orbiting ancient rings around the World Tree */}
      <mesh ref={haloRef} position={[0, 6.2, 0]} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[5.4, 0.1, 6, 28]} />
        <meshStandardMaterial
          color="#d6b779"
          emissive={radianceLevel > 0 ? "#d6b779" : "#607c76"}
          emissiveIntensity={radianceLevel === 2 ? 1.8 : radianceLevel === 1 ? 1.15 : 0.32}
          roughness={0.35}
          flatShading
        />
      </mesh>
      <mesh ref={innerHaloRef} position={[0, 5.2, 0]} rotation={[Math.PI / 2.6, 0.4, 0]}>
        <torusGeometry args={[3.9, 0.08, 6, 22]} />
        <meshStandardMaterial
          color="#5cf0c2"
          emissive="#5cf0c2"
          emissiveIntensity={radianceLevel === 2 ? 2.0 : radianceLevel === 1 ? 1.3 : 0.35}
          roughness={0.3}
          flatShading
        />
      </mesh>

      <pointLight
        position={[0, 5.8, 0]}
        color={radianceLevel > 0 ? "#6bf5cf" : "#a8d8d0"}
        intensity={radianceLevel === 2 ? 14 : radianceLevel === 1 ? 9.5 : 5.0}
        distance={36}
        decay={2}
      />
      {radianceLevel > 0 ? (
        <mesh position={[0, 17, 0]}>
          <cylinderGeometry args={[0.38, 1.35, 30, 10, 1, true]} />
          <meshBasicMaterial
            color={radianceLevel === 2 ? "#7cf5cf" : "#d6b779"}
            transparent
            opacity={radianceLevel === 2 ? 0.24 : 0.15}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function ObservatoryOrrery({ position }: { position: [number, number, number] }) {
  const orreryRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!orreryRef.current || reducedMotion) return;
    orreryRef.current.rotation.y = state.clock.elapsedTime * 0.38;
  });

  const realms: { r: number; angle: number; y: number; color: string }[] = [
    { r: 1.05, angle: 0, y: 0.15, color: "#62f2c3" }, // Verdant Hollow
    { r: 1.25, angle: 1.3, y: 0.42, color: "#7ad6f5" }, // Aether Peaks
    { r: 1.15, angle: 2.5, y: -0.1, color: "#e8b86b" }, // Solmara
    { r: 1.3, angle: 3.8, y: -0.22, color: "#4ec4d8" }, // Nymora
    { r: 1.45, angle: 5.1, y: 0.3, color: "#c292f2" }, // Shattered Expanse
  ];

  return (
    <group position={position}>
      {/* Central bronze rings */}
      <mesh rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[1.15, 0.05, 6, 20]} />
        <meshStandardMaterial
          color="#d6b779"
          emissive="#d6b779"
          emissiveIntensity={0.75}
          flatShading
        />
      </mesh>
      <mesh rotation={[1.2, -0.5, 0.4]}>
        <torusGeometry args={[0.82, 0.04, 6, 18]} />
        <meshStandardMaterial
          color="#7ce8d8"
          emissive="#5ad8c8"
          emissiveIntensity={0.9}
          flatShading
        />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#f5df9c"
          emissive="#d6b779"
          emissiveIntensity={1.4}
          flatShading
        />
      </mesh>

      {/* Five orbiting realm spheres */}
      <group ref={orreryRef}>
        {realms.map((realm, idx) => (
          <mesh
            key={`realm-node-${idx}`}
            position={[Math.cos(realm.angle) * realm.r, realm.y, Math.sin(realm.angle) * realm.r]}
          >
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={realm.color}
              emissive={realm.color}
              emissiveIntensity={1.4}
              flatShading
            />
          </mesh>
        ))}
      </group>
      <pointLight color="#7ce8d8" intensity={3.0} distance={10} decay={2} />
    </group>
  );
}

function DistantFloatingArchipelago() {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.32) * 0.7;
  });

  const islands: {
    pos: [number, number, number];
    radius: number;
    depth: number;
    hasSpire?: boolean;
    accent?: string;
  }[] = [
    { pos: [-46, 5, -36], radius: 7.5, depth: 11, hasSpire: true, accent: "#62f2c3" },
    { pos: [50, 9, -32], radius: 8.5, depth: 13, hasSpire: true, accent: "#7ad6f5" },
    { pos: [2, 16, -64], radius: 6.5, depth: 17, hasSpire: true, accent: "#d6b779" }, // Distant Shattered Expanse spire
    { pos: [-56, -4, 16], radius: 6.2, depth: 9 },
    { pos: [52, 2, 24], radius: 5.5, depth: 8.5 },
    { pos: [-26, 12, -56], radius: 4.2, depth: 7 },
    { pos: [30, 14, -52], radius: 4.8, depth: 8 },
  ];

  return (
    <group ref={groupRef}>
      {islands.map((isl, idx) => (
        <group key={`archipelago-${idx}`} position={isl.pos}>
          {/* Rocky tapered floating base */}
          <mesh position={[0, -isl.depth * 0.5, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[isl.radius, isl.depth, 7]} />
            <meshStandardMaterial color="#182a2e" roughness={0.95} flatShading />
          </mesh>
          {/* Mossy cap */}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[isl.radius * 0.96, isl.radius, 0.7, 7]} />
            <meshStandardMaterial color="#25423d" roughness={0.9} flatShading />
          </mesh>
          {isl.hasSpire ? (
            <group position={[0, 0.7, 0]}>
              <mesh position={[0, 2.8, 0]}>
                <cylinderGeometry args={[0.35, 1.1, 5.6, 5]} />
                <meshStandardMaterial color="#2c4447" roughness={0.9} flatShading />
              </mesh>
              <mesh position={[0, 6.4, 0]}>
                <octahedronGeometry args={[0.75, 0]} />
                <meshStandardMaterial
                  color={isl.accent ?? "#d6b779"}
                  emissive={isl.accent ?? "#d6b779"}
                  emissiveIntensity={1.2}
                  flatShading
                />
              </mesh>
            </group>
          ) : null}
        </group>
      ))}
    </group>
  );
}

/**
 * Inlaid glowing floor rune lines connecting the central World Tree to key Nexus landmarks.
 */
function NexusRuneWalkways({ awakened }: { awakened: boolean }) {
  const color = awakened ? "#62f2c3" : "#d6b779";
  const intensity = awakened ? 1.25 : 0.55;

  const rays: { pos: [number, number, number]; length: number; rotY: number }[] = [
    { pos: [0, 0.09, -11.5], length: 9.0, rotY: 0 }, // North to Verdant Hollow Portal
    { pos: [0, 0.09, 11.5], length: 8.5, rotY: 0 }, // South to Arrival Terrace
    { pos: [-9.5, 0.09, 3.6], length: 8.8, rotY: -Math.PI / 2.25 }, // West to Archive
    { pos: [9.5, 0.09, 3.6], length: 8.8, rotY: Math.PI / 2.25 }, // East to Traveler's Rest
  ];

  return (
    <group>
      {rays.map((ray, i) => (
        <mesh key={`walkway-rune-${i}`} position={ray.pos} rotation={[-Math.PI / 2, 0, ray.rotY]}>
          <planeGeometry args={[0.26, ray.length]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={intensity}
            transparent
            opacity={0.48}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function NexusRegion() {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const shrineActivated = usePlayerStore((state) =>
    Boolean(state.regionStates["region.verdant_hollow"]?.shrineActivated),
  );

  const archiveY = getTerrainHeight("region.nexus", -14, 5);
  const restY = getTerrainHeight("region.nexus", 14, 5);
  const obsY = getTerrainHeight("region.nexus", -13, -12);
  const portalY = getTerrainHeight("region.nexus", 0, -16);
  const aetherY = getTerrainHeight("region.nexus", 13, -12);
  const solmaraY = getTerrainHeight("region.nexus", 18, -3);
  const nymoraY = getTerrainHeight("region.nexus", -18, -3);

  return (
    <group name="region-nexus">
      {/* Astral twilight gradient sky dome with twinkling stars */}
      <SkyDome
        topColor="#060f17"
        midColor="#112b32"
        horizonColor="#295254"
        sunDirection={[0.42, 0.58, 0.32]}
        sunColor={hasVerdantSigil ? "#a6ffde" : "#f5dca4"}
        showStars
      />

      <TerrainMesh regionId="region.nexus" />
      <NexusRuneWalkways awakened={hasVerdantSigil || shrineActivated} />

      {/* Sculpted rocky floating island underside & crystalline anchor core */}
      <mesh position={[0, -9.5, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[26.5, 18, 12]} />
        <meshStandardMaterial color="#172427" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0, -19.2, 0]}>
        <octahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial
          color="#62f2c3"
          emissive="#45d8ae"
          emissiveIntensity={hasVerdantSigil ? 1.8 : 0.7}
          flatShading
        />
      </mesh>

      <DistantFloatingArchipelago />

      {/* Ethereal twilight sanctuary lighting */}
      <ambientLight intensity={0.58} color="#c2e8e2" />
      <hemisphereLight args={["#85cfc9", "#1d2c26", 0.78]} />
      <directionalLight
        position={[22, 34, 16]}
        intensity={1.65}
        color="#ffe4b5"
        castShadow={qualityPreset !== "low"}
        shadow-mapSize-width={qualityPreset === "high" ? 2048 : 1024}
        shadow-mapSize-height={qualityPreset === "high" ? 2048 : 1024}
        shadow-camera-near={4}
        shadow-camera-far={95}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0005}
      />

      {/* Soft ethereal light shaft descending on the World Tree */}
      <SunbeamShaft
        position={[0, 1.2, 0]}
        height={30}
        radiusTop={2.2}
        radiusBottom={7.2}
        color={hasVerdantSigil ? "#8ff5d4" : "#f5dca4"}
        opacity={hasVerdantSigil ? 0.11 : 0.065}
      />

      {/* Soaring ethereal sanctuary birds circling high above The Nexus archipelago */}
      <SoaringBirds count={8} center={[0, 18, -12]} radius={36} color="#a8e6d8" />

      {/* Drifting starlight motes across The Nexus */}
      <FloatingMotes
        count={hasVerdantSigil ? 92 : 58}
        spreadX={26}
        spreadZ={26}
        minY={1.0}
        maxY={12.0}
        color={hasVerdantSigil ? "#8ff5d4" : "#e5cc94"}
        size={0.085}
      />

      {/* ======================== 1. THE WORLD TREE ======================== */}
      <WorldTreeMonument awakened={hasVerdantSigil} shrineAwakened={shrineActivated} />

      {/* Ceremonial swaying banners framing the northern walk toward Verdant Hollow */}
      <SwayingBanner
        position={[-3.6, getTerrainHeight("region.nexus", -3.6, -10.5), -10.5]}
        rotationY={0.25}
        scale={2.7}
      />
      <SwayingBanner
        position={[3.6, getTerrainHeight("region.nexus", 3.6, -10.5), -10.5]}
        rotationY={-0.25}
        scale={2.7}
      />

      {/* ======================== 2. THE ARCHIVE (WEST) ======================== */}
      <group position={[-14, archiveY, 5]} rotation={[0, 0.55, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.1, 0.85, 0.8]} position={[0, 0.85, 0]} />
        </RigidBody>
        <GlowingRuneFloor position={[0, 0.06, 0]} radius={2.6} color="#d6b779" intensity={0.75} />
        <SafeGLTFModel url={MODEL_PATHS.ruins.altarStone} scale={2.1} tint="#8cb8ae" />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.pillarObelisk}
          position={[-2.2, 0, -1.5]}
          scale={3.1}
          tint="#7e9e99"
          collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.58 }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.pillarObelisk}
          position={[2.2, 0, -1.5]}
          scale={3.1}
          tint="#7e9e99"
          collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.58 }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.candleMultiple}
          position={[0.7, 1.0, 0]}
          scale={2.2}
          emissive="#f4d284"
          emissiveIntensity={0.95}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.detailChalice}
          position={[-0.75, 1.0, 0.1]}
          scale={2.0}
          tint="#e8cf8a"
          emissive="#d6b779"
          emissiveIntensity={0.55}
          castShadow={false}
        />
        <mesh position={[0, 1.85, 0]} rotation={[0.4, 0.7, 0]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial
            color="#f0d38b"
            emissive="#d6b779"
            emissiveIntensity={1.5}
            flatShading
          />
        </mesh>
        <pointLight
          position={[0, 2.2, 0]}
          color="#f0d38b"
          intensity={3.8}
          distance={11}
          decay={2}
        />
      </group>

      {/* ======================== 3. TRAVELER'S REST (EAST) ======================== */}
      <group position={[14, restY, 5]} rotation={[0, -0.55, 0]}>
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.bench}
          position={[0, 0, -0.6]}
          scale={2.3}
          tint="#a8b5aa"
          collider={{ shape: "cuboid", halfExtents: [0.38, 0.22, 0.18] }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.campfireStones}
          position={[0, 0, 1.6]}
          scale={2.3}
          collider={{ shape: "cylinder", radius: 0.34, halfHeight: 0.2 }}
          castShadow={false}
        />
        <mesh position={[0, 0.35, 1.6]}>
          <dodecahedronGeometry args={[0.3, 0]} />
          <meshBasicMaterial color="#ffb85c" />
        </mesh>
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.lantern}
          position={[-2.1, 0, -0.4]}
          scale={2.2}
          emissive="#f4cf7e"
          emissiveIntensity={0.9}
          collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.tentOpen}
          position={[2.8, 0, -1.4]}
          rotation={[0, -0.7, 0]}
          scale={2.4}
          tint="#96b2a6"
          collider={{ shape: "cuboid", halfExtents: [0.42, 0.3, 0.34] }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.logStackLarge}
          position={[2.4, 0, 1.5]}
          rotation={[0, 0.45, 0]}
          scale={2.1}
          tint="#8fa69d"
          collider={{ shape: "cuboid", halfExtents: [0.32, 0.19, 0.35] }}
          castShadow={false}
        />
        <pointLight
          position={[0, 1.2, 1.6]}
          color="#ffb966"
          intensity={3.6}
          distance={12}
          decay={2}
        />
      </group>

      {/* ======================== 4. THE OBSERVATORY (NORTHWEST) ======================== */}
      <group position={[-13, obsY, -12]} rotation={[0, 0.7, 0]}>
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.fountainRound}
          scale={1.7}
          tint="#7f9ca0"
          collider={{ shape: "cylinder", radius: 0.85, halfHeight: 0.45 }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.pillarObelisk}
          position={[-2.2, 0, -1.8]}
          scale={3.6}
          tint="#7a9aa1"
          collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.58 }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.pillarObelisk}
          position={[2.2, 0, -1.8]}
          scale={3.6}
          tint="#7a9aa1"
          collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.58 }}
        />
        {/* Wrought-iron cliffside observatory railings (solid) */}
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ironFenceBorder}
          position={[-3.3, 0, -4.1]}
          rotation={[0, 0.35, 0]}
          scale={3.0}
          tint="#6d8c91"
          collider={{ shape: "cuboid", halfExtents: [0.48, 0.44, 0.12] }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ironFenceDamaged}
          position={[0, 0, -4.6]}
          rotation={[0, 0, 0]}
          scale={3.0}
          tint="#6d8c91"
          collider={{ shape: "cuboid", halfExtents: [0.48, 0.44, 0.14] }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ironFenceBorder}
          position={[3.3, 0, -4.1]}
          rotation={[0, -0.35, 0]}
          scale={3.0}
          tint="#6d8c91"
          collider={{ shape: "cuboid", halfExtents: [0.48, 0.44, 0.12] }}
          castShadow={false}
        />
        <ObservatoryOrrery position={[0, 2.0, 0]} />
      </group>

      {/* ======================== 5. PORTAL GROUNDS ======================== */}
      <group position={[0, portalY, -16]}>
        <GlowingRuneFloor
          position={[0, 0.08, 0.6]}
          radius={3.8}
          color="#58ebb9"
          intensity={hasVerdantSigil ? 1.65 : 0.9}
        />
      </group>
      <PortalVortex
        position={[0, portalY, -16]}
        rotationY={0}
        active
        accentColor="#58ebb9"
        secondaryColor="#e0be74"
        heightened={hasVerdantSigil}
      />

      <PortalVortex
        position={[13, aetherY, -12]}
        rotationY={-0.65}
        active={false}
        accentColor="#7ad6f5"
      />
      <PortalVortex
        position={[18, solmaraY, -3]}
        rotationY={-1.35}
        active={false}
        accentColor="#e8b86b"
      />
      <PortalVortex
        position={[-18, nymoraY, -3]}
        rotationY={1.35}
        active={false}
        accentColor="#4ec4d8"
      />

      {/* Sanctuary rim balustrades, wrought-iron cliff railings, stone lanterns & tranquil saplings (all solid) */}
      {[
        [-8, 17, 0.3],
        [8, 17, -0.3],
        [-19, 13, 0.8],
        [19, 13, -0.8],
      ].map(([px, pz, rot], idx) => {
        const py = getTerrainHeight("region.nexus", px!, pz!);
        return (
          <group key={`rim-prop-${idx}`} position={[px!, py, pz!]} rotation={[0, rot!, 0]}>
            <SafeGLTFModel
              url={MODEL_PATHS.ruins.pillarLarge}
              scale={3.6}
              tint="#6e8c89"
              collider={{ shape: "cylinder", radius: 0.24, halfHeight: 0.65 }}
            />
            <SafeGLTFModel
              url={MODEL_PATHS.ruins.lanternGlass}
              position={[1.1, 0, 0.6]}
              scale={2.4}
              emissive="#f0cf88"
              emissiveIntensity={0.85}
              collider={{ shape: "cylinder", radius: 0.16, halfHeight: 0.45 }}
              castShadow={false}
            />
          </group>
        );
      })}
      {[
        [-14.5, 19.2, 0.62, false],
        [14.5, 19.2, -0.62, true],
        [-22.0, 3.2, 1.48, false],
        [22.0, 3.2, -1.48, true],
      ].map(([fx, fz, frot, damaged], idx) => (
        <SafeGLTFModel
          key={`rim-fence-${idx}`}
          url={damaged ? MODEL_PATHS.ruins.ironFenceDamaged : MODEL_PATHS.ruins.ironFenceBorder}
          position={[
            fx as number,
            getTerrainHeight("region.nexus", fx as number, fz as number),
            fz as number,
          ]}
          rotation={[0, frot as number, 0]}
          scale={3.2}
          tint="#638083"
          collider={{ shape: "cuboid", halfExtents: [0.48, 0.44, 0.12] }}
          castShadow={false}
        />
      ))}
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallCurve}
        position={[-5.5, getTerrainHeight("region.nexus", -5.5, 22), 22]}
        rotation={[0, 2.9, 0]}
        scale={3.8}
        tint="#587474"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.22] }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallCurve}
        position={[5.5, getTerrainHeight("region.nexus", 5.5, 22), 22]}
        rotation={[0, -2.9, 0]}
        scale={3.8}
        tint="#587474"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.22] }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.treeDetailedDark}
        position={[-11, getTerrainHeight("region.nexus", -11, 14), 14]}
        scale={4.2}
        tint="#5ea18c"
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.treeDetailedDark}
        position={[11, getTerrainHeight("region.nexus", 11, 14), 14]}
        scale={4.4}
        tint="#5ea18c"
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.rockLargeA}
        position={[-20, getTerrainHeight("region.nexus", -20, 8), 8]}
        scale={3.6}
        tint="#5d787a"
        collider={{ shape: "ball", radius: 0.34 }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.rockLargeB}
        position={[20, getTerrainHeight("region.nexus", 20, 8), 8]}
        scale={3.6}
        tint="#5d787a"
        collider={{ shape: "ball", radius: 0.34 }}
        castShadow={false}
      />
    </group>
  );
}
