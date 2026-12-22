"use client";

import { useFrame } from "@react-three/fiber";
import { BallCollider, CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { InstancedGLTF, type InstanceTransform } from "@/game/assets/InstancedGLTF";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { CreatureSystem } from "@/game/creatures/CreatureSystem";
import { FloatingMotes } from "@/game/environment/AtmosphericEffects";
import { VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import {
  AbandonedWatermill,
  CanopyLeafDrift,
  KindlableBrazier,
  SoaringBirds,
  SwayingBanner,
} from "@/game/environment/LivingWorldEffects";
import { PortalVortex } from "@/game/environment/PortalVortex";
import { GlowingRuneFloor, SkyDome, SunbeamShaft } from "@/game/environment/SkyAtmosphere";
import { MosslightWaterfall, StylizedVerdantStream } from "@/game/environment/StylizedWater";
import {
  getTerrainHeight,
  getVerdantPathCenterX,
  getVerdantStreamCenterZ,
} from "@/game/environment/terrain";
import { TerrainMesh } from "@/game/environment/TerrainMesh";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function isClearOfLandmarks(x: number, z: number): boolean {
  const pathX = getVerdantPathCenterX(z);
  if (z > -45 && z < 45 && Math.abs(x - pathX) < 5.6) return false;

  const streamZ = getVerdantStreamCenterZ(x);
  if (x > -24 && Math.abs(z - streamZ) < 4.5) return false;

  if (Math.hypot(x - 0, z - 42) < 10) return false; // Arrival Glade
  if (Math.hypot(x + 28, z - 8) < 13.5) return false; // Abandoned Hamlet
  if (Math.hypot(x - 30, z - 4) < 11.2) return false; // Mosslight Cave
  if (Math.hypot(x - 0, z + 18) < 13.5) return false; // Whispering Shrine
  if (Math.hypot(x - 0, z + 44) < 10.5) return false; // Rootbound Gate
  if (Math.hypot(x + 15.5, z - 6.8) < 7.2) return false; // Abandoned Watermill
  if (Math.hypot(x + 19, z + 24) < 7.5) return false; // Sunken Stone Colossus Glade
  if (Math.hypot(x - 38, z + 32) < 7.5) return false; // Distant Ridge Watchtower Ruin
  if (Math.hypot(x - 11.5, z - 15.6) < 4.5) return false; // Moored Riverside Canoe
  if (Math.hypot(x - 2.4, z - 22.0) < 3.0) return false; // Oldroot Crossroads Signpost
  if (Math.hypot(x + 3.4, z - 25.5) < 3.0) return false; // Oldroot Trail Brazier
  if (Math.hypot(x + 23.2, z - 11.4) < 3.0) return false; // Hamlet Hearth Brazier
  if (Math.hypot(x - 4.2, z + 2.8) < 3.0) return false; // Sanctuary Path Brazier

  if (x < 0 && x > -28 && Math.abs(z - THREE.MathUtils.lerp(20, 8, Math.abs(x) / 28)) < 3.6) {
    return false;
  }
  if (x > 0 && x < 30 && Math.abs(z - THREE.MathUtils.lerp(18, 4, x / 30)) < 3.6) {
    return false;
  }

  return true;
}

function VerdantSigilPedestal({ collected }: { collected: boolean }) {
  const sigilRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const y = getTerrainHeight("region.verdant_hollow", 5.5, -15.5);

  useFrame((state) => {
    if (!sigilRef.current || collected) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    sigilRef.current.rotation.y = t * 1.1;
    sigilRef.current.position.y = 2.05 + Math.sin(t * 2.2) * 0.16;
  });

  return (
    <group position={[5.5, y, -15.5]}>
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueRing}
        position={[0, 0, 0]}
        scale={2.25}
        tint="#95bfa9"
        collider={{ shape: "cylinder", radius: 0.36, halfHeight: 0.45 }}
      />
      <GlowingRuneFloor
        position={[0, 0.06, 0]}
        radius={1.85}
        color={collected ? "#479c84" : "#62f2c3"}
        intensity={collected ? 0.3 : 1.4}
      />
      {!collected ? (
        <group ref={sigilRef} position={[0, 2.05, 0]}>
          <mesh castShadow>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#62f2c3"
              emissive="#47d9aa"
              emissiveIntensity={2.0}
              roughness={0.18}
              metalness={0.35}
              flatShading
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.58, 0.055, 6, 16]} />
            <meshStandardMaterial
              color="#e4c37b"
              emissive="#d6b779"
              emissiveIntensity={1.5}
              roughness={0.28}
              flatShading
            />
          </mesh>
          <pointLight color="#5cf0c2" intensity={4.8} distance={11} decay={2} />
        </group>
      ) : null}
    </group>
  );
}

function WhisperingShrineStructure({ activated }: { activated: boolean }) {
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const baseY = getTerrainHeight("region.verdant_hollow", 0, -18);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const speed = activated ? 1.15 : 0.28;
    if (ringARef.current) {
      ringARef.current.rotation.y = t * speed;
      ringARef.current.rotation.x = Math.sin(t * 0.6) * 0.25;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * speed * 1.3;
      ringBRef.current.rotation.z = Math.cos(t * 0.5) * 0.28;
    }
  });

  const pillarAngles = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2 + Math.PI / 6);

  return (
    <group position={[0, baseY, -18]}>
      {/* Glowing concentric sanctuary runes */}
      <GlowingRuneFloor
        position={[0, 0.08, 0]}
        radius={6.2}
        color={activated ? "#62f2c3" : "#74c2a8"}
        intensity={activated ? 1.8 : 0.55}
      />

      {/* Ancient stone circle ground medallion & central altar with chalice relic */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.pathStoneCircle}
        position={[0, 0.03, 0]}
        scale={[5.6, 1.0, 5.6]}
        tint="#7a948a"
        castShadow={false}
      />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.3, 0.85, 0.9]} position={[0, 0.85, 0]} />
      </RigidBody>
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.altarStone}
        position={[0, 0, 0]}
        scale={2.35}
        tint={activated ? "#a7d5c2" : "#899c94"}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.detailChalice}
        position={[0, 1.52, 0]}
        scale={2.2}
        tint="#e8cf8a"
        emissive={activated ? "#62f2c3" : "#d6b779"}
        emissiveIntensity={activated ? 1.15 : 0.45}
        castShadow={false}
      />

      {/* Grand southern approach handrail stairs & swaying emerald banners */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.stairsWideHandrail}
        position={[0, -0.72, 9.5]}
        rotation={[0, Math.PI, 0]}
        scale={[3.2, 1.6, 2.8]}
        tint="#8ca098"
      />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.25, 1.0, 1.4]} position={[-1.75, 0.4, 9.5]} />
        <CuboidCollider args={[0.25, 1.0, 1.4]} position={[1.75, 0.4, 9.5]} />
      </RigidBody>
      <SwayingBanner position={[-4.5, 0, 7.6]} rotationY={0.3} scale={2.8} />
      <SwayingBanner position={[4.5, 0, 7.6]} rotationY={-0.3} scale={2.8} />

      {/* Ring of ancient monolith pillars & weathered walls */}
      {pillarAngles.map((angle, idx) => {
        const px = Math.cos(angle) * 7.4;
        const pz = Math.sin(angle) * 7.4;
        return (
          <group key={`shrine-pillar-${idx}`} position={[px, 0, pz]} rotation={[0, -angle, 0]}>
            <RigidBody type="fixed" colliders={false}>
              <CuboidCollider args={[0.55, 2.4, 0.55]} position={[0, 2.4, 0]} />
            </RigidBody>
            <SafeGLTFModel
              url={idx % 2 === 0 ? MODEL_PATHS.ruins.pillarLarge : MODEL_PATHS.ruins.pillarObelisk}
              scale={4.2}
              tint="#879e95"
            />
          </group>
        );
      })}

      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallCurve}
        position={[-5.2, 0, -5.2]}
        rotation={[0, 0.65, 0]}
        scale={3.6}
        tint="#7f958d"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.22] }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallDamaged}
        position={[5.4, 0, -4.8]}
        rotation={[0, -0.65, 0]}
        scale={3.6}
        tint="#7f958d"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.16] }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.debris}
        position={[-4.8, 0, 5.4]}
        rotation={[0, 0.8, 0]}
        scale={2.4}
        tint="#7a9188"
        collider={{ shape: "ball", radius: 0.28 }}
        castShadow={false}
      />

      {/* Flickering braziers framing approach */}
      {[-3.2, 3.2].map((bx) => (
        <group key={`brazier-${bx}`} position={[bx, 0, 5.2]}>
          <SafeGLTFModel
            url={MODEL_PATHS.ruins.fireBasket}
            scale={2.4}
            emissive={activated ? "#62f2c3" : "#e5b961"}
            emissiveIntensity={activated ? 1.1 : 0.45}
            collider={{ shape: "cylinder", radius: 0.24, halfHeight: 0.45 }}
            castShadow={false}
          />
          <mesh position={[0, 1.45, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshBasicMaterial color={activated ? "#7cf5d2" : "#ffcf78"} />
          </mesh>
        </group>
      ))}

      {/* Hovering runic rings above the altar */}
      <group position={[0, 3.1, 0]}>
        <mesh ref={ringARef}>
          <torusGeometry args={[1.45, 0.08, 6, 18]} />
          <meshStandardMaterial
            color="#d6b779"
            emissive={activated ? "#5cf0c2" : "#d6b779"}
            emissiveIntensity={activated ? 1.85 : 0.48}
            roughness={0.35}
            flatShading
          />
        </mesh>
        <mesh ref={ringBRef}>
          <torusGeometry args={[0.92, 0.06, 6, 14]} />
          <meshStandardMaterial
            color="#5cf0c2"
            emissive="#5cf0c2"
            emissiveIntensity={activated ? 2.2 : 0.45}
            roughness={0.3}
            flatShading
          />
        </mesh>
        <pointLight
          color={activated ? "#5cf0c2" : "#f0cf8b"}
          intensity={activated ? 12 : 3.6}
          distance={activated ? 30 : 16}
          decay={2}
        />
      </group>

      {/* Skyward resonance beam once awakened with the Verdant Sigil */}
      {activated ? (
        <mesh position={[0, 16, 0]}>
          <cylinderGeometry args={[0.32, 1.05, 32, 10, 1, true]} />
          <meshBasicMaterial
            color="#62f2c3"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function AbandonedHamletCluster() {
  const y = getTerrainHeight("region.verdant_hollow", -28, 8);

  return (
    <group position={[-28, y, 8]}>
      {/* Cottage 1 (north-west) */}
      <group position={[-5.2, 0, -4.4]} rotation={[0, 0.55, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.7, 1.8, 1.7]} position={[0, 1.8, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallDoor}
          position={[0, 0, 1.4]}
          scale={2.8}
          tint="#b2baa6"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWindow}
          position={[0, 0, -1.4]}
          rotation={[0, Math.PI, 0]}
          scale={2.8}
          tint="#aeb6a2"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWood}
          position={[1.4, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={2.8}
          tint="#a8b09c"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWood}
          position={[-1.4, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={2.8}
          tint="#a8b09c"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.roofHighGable}
          position={[0, 2.75, 0]}
          scale={2.8}
          tint="#8ea190"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.chimney}
          position={[0.85, 3.7, -0.45]}
          scale={2.2}
          tint="#8b978d"
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.chimneyTop}
          position={[0.85, 5.15, -0.45]}
          scale={2.2}
          tint="#8b978d"
          castShadow={false}
        />
      </group>

      {/* Cottage 2 (south-west) */}
      <group position={[-5.8, 0, 4.8]} rotation={[0, 1.25, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.7, 1.8, 1.7]} position={[0, 1.8, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallDoor}
          position={[0, 0, 1.4]}
          scale={2.8}
          tint="#a7b29d"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWood}
          position={[0, 0, -1.4]}
          rotation={[0, Math.PI, 0]}
          scale={2.8}
          tint="#a3ad9a"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWindow}
          position={[1.4, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={2.8}
          tint="#a7b29d"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.wallWood}
          position={[-1.4, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={2.8}
          tint="#a3ad9a"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.roofGable}
          position={[0, 2.75, 0]}
          scale={2.8}
          tint="#879c8b"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.chimney}
          position={[-0.75, 3.5, 0.55]}
          scale={2.0}
          tint="#89968c"
          castShadow={false}
        />
      </group>

      {/* Ruined third cottage stone corner & moss-draped overhang (north) */}
      <group position={[1.8, 0, -7.2]} rotation={[0, -0.35, 0]}>
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.stoneWallDamaged}
          position={[0, 0, 0]}
          scale={3.1}
          tint="#8c9d90"
          collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.16] }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.pillarWood}
          position={[-1.8, 0, 1.2]}
          scale={2.6}
          tint="#9ca694"
          collider={{ shape: "cylinder", radius: 0.15, halfHeight: 0.5 }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.stallBench}
          position={[0.4, 0, 1.6]}
          scale={2.4}
          tint="#9fa894"
          collider={{ shape: "cuboid", halfExtents: [0.35, 0.24, 0.2] }}
          castShadow={false}
        />
      </group>

      {/* Weathered emerald market stall & timber log pile framing the village square */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.stallGreen}
        position={[5.2, 0, -0.8]}
        rotation={[0, -1.25, 0]}
        scale={2.4}
        tint="#8eb89d"
        collider={{ shape: "cuboid", halfExtents: [0.46, 0.55, 0.46] }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.logStackLarge}
        position={[-2.8, 0, -6.2]}
        rotation={[0, 0.4, 0]}
        scale={2.4}
        tint="#9fa694"
        collider={{ shape: "cuboid", halfExtents: [0.32, 0.19, 0.35] }}
      />

      {/* Central dry village fountain & Hearth Ledger Slate */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.6, 0.7, 1.6]} position={[0.6, 0.7, 0]} />
      </RigidBody>
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fountainRound}
        position={[0.6, 0, 0]}
        scale={1.7}
        tint="#9cb0a5"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarObelisk}
        position={[1.0, 0.1, -0.5]}
        scale={2.1}
        tint="#8ec4b0"
        emissive="#47d9aa"
        emissiveIntensity={0.42}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.55 }}
      />

      {/* Abandoned cart, broken fences, benches & flickering warm lantern */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.cart}
        position={[4.2, 0, 3.6]}
        rotation={[0, -0.8, 0]}
        scale={2.2}
        tint="#adb29c"
        collider={{ shape: "cuboid", halfExtents: [0.42, 0.3, 0.52] }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fenceBroken}
        position={[4.8, 0, -3.5]}
        rotation={[0, 0.3, 0]}
        scale={2.6}
        tint="#9ca692"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.28, 0.12] }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fence}
        position={[2.2, 0, -5.2]}
        rotation={[0, 0.15, 0]}
        scale={2.6}
        tint="#9ca692"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.28, 0.12] }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.bench}
        position={[-1.8, 0, 4.4]}
        rotation={[0, 0.5, 0]}
        scale={2.2}
        tint="#a3ad9a"
        collider={{ shape: "cuboid", halfExtents: [0.38, 0.22, 0.18] }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[3.2, 0, 0.4]}
        scale={2.2}
        emissive="#f4cc7a"
        emissiveIntensity={0.85}
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
        castShadow={false}
      />
      <pointLight
        position={[3.2, 2.8, 0.4]}
        color="#ffd88a"
        intensity={3.8}
        distance={14}
        decay={2}
      />
    </group>
  );
}

function MosslightCaveGrotto() {
  const y = getTerrainHeight("region.verdant_hollow", 30, 4);

  return (
    <group position={[30, y, 4]}>
      {/* Dramatic rocky crag overhang framing the eastern grotto */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[2.5, 4, 5.5]} position={[5.5, 4, 0]} />
        <CuboidCollider args={[4.5, 3.5, 2]} position={[1, 3.5, -6.5]} />
      </RigidBody>
      <SafeGLTFModel
        url={MODEL_PATHS.nature.cliffCave}
        position={[4.2, -0.3, -1.2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[7.8, 7.8, 6.8]}
        tint="#5f7a78"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.cliffLarge}
        position={[2.0, -0.4, -5.8]}
        rotation={[0, -0.4, 0]}
        scale={[6.0, 6.4, 6.0]}
        tint="#597373"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.cliffWaterfall}
        position={[4.1, -0.3, 1.3]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[6.2, 6.2, 5.2]}
        tint="#557577"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.rockTallB}
        position={[3.6, -0.2, 5.4]}
        rotation={[0, 0.7, 0]}
        scale={5.4}
        tint="#587070"
        collider={{ shape: "cylinder", radius: 0.3, halfHeight: 0.52 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.rockLargeC}
        position={[-1.5, -0.1, -6.4]}
        rotation={[0, 1.1, 0]}
        scale={4.8}
        tint="#627d79"
        collider={{ shape: "ball", radius: 0.34 }}
      />

      {/* Cascading spring waterfall feeding the glowing grotto pool */}
      <MosslightWaterfall position={[3.4, 0.1, 1.1]} />

      {/* Shallow bioluminescent spring pool */}
      <mesh position={[0.4, 0.08, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.7, 18]} />
        <meshStandardMaterial
          color="#3cd8c9"
          emissive="#2ab5ad"
          emissiveIntensity={0.75}
          transparent
          opacity={0.8}
          roughness={0.16}
        />
      </mesh>

      {/* Luminous teal crystal clusters growing along the grotto walls (solid) */}
      <RigidBody type="fixed" colliders={false}>
        <BallCollider args={[0.52]} position={[-2.8, 0.6, -3.4]} />
        <BallCollider args={[0.52]} position={[2.8, 0.7, 3.6]} />
        <BallCollider args={[0.52]} position={[2.9, 0.9, -2.5]} />
      </RigidBody>
      {[
        [-2.8, 0.6, -3.4, 0.25, 0.35],
        [2.8, 0.7, 3.6, -0.2, 0.4],
        [2.9, 0.9, -2.5, 0.3, -0.25],
      ].map(([cx, cy, cz, rx, rz], idx) => (
        <mesh
          key={`cave-crystal-${idx}`}
          position={[cx!, cy!, cz!]}
          rotation={[rx!, 0.4 * idx, rz!]}
        >
          <octahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial
            color="#7df5e6"
            emissive="#42e8d8"
            emissiveIntensity={1.65}
            roughness={0.18}
            flatShading
          />
        </mesh>
      ))}

      {/* Bioluminescent mushroom clusters */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanTall}
        position={[-2.2, 0, -2.4]}
        scale={4.4}
        tint="#6bf5e1"
        emissive="#3ee0cd"
        emissiveIntensity={1.1}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomRedGroup}
        position={[2.4, 0, 2.8]}
        scale={4.2}
        tint="#7df2c8"
        emissive="#42d9b8"
        emissiveIntensity={1.0}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanGroup}
        position={[-1.4, 0, 3.6]}
        scale={3.8}
        tint="#f2d488"
        emissive="#e5b961"
        emissiveIntensity={0.85}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanTall}
        position={[2.6, 0, -3.0]}
        scale={5.0}
        tint="#5eead4"
        emissive="#2dd4bf"
        emissiveIntensity={1.15}
        castShadow={false}
      />

      {/* Carved Luminous Cave Mural obelisk (interactable & solid) */}
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarObelisk}
        position={[1.5, 0, -0.8]}
        rotation={[0, -0.8, 0]}
        scale={3.4}
        tint="#82d9ce"
        emissive="#3ee0cd"
        emissiveIntensity={0.7}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.6 }}
      />
      <pointLight
        position={[1.0, 2.6, 0]}
        color="#4ef2e0"
        intensity={8.2}
        distance={20}
        decay={2}
      />
    </group>
  );
}

function RootboundGateLandmark({ resonant }: { resonant: boolean }) {
  const y = getTerrainHeight("region.verdant_hollow", 0, -44.5);

  return (
    <group position={[0, y, -44.5]}>
      <GlowingRuneFloor
        position={[0, 0.08, 0]}
        radius={4.8}
        color={resonant ? "#62f2c3" : "#5bb89a"}
        intensity={resonant ? 1.55 : 0.55}
      />
      <PortalVortex
        position={[0, 0, 0]}
        rotationY={0}
        active
        accentColor={resonant ? "#62f2c3" : "#42c8a2"}
        secondaryColor="#e2c278"
        heightened={resonant}
      />

      {/* Colossal stylized roots & hanging moss vines cradling the northern arch (solid) */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[2.6, 0.55]} position={[-3.3, 2.6, 0.4]} />
        <CylinderCollider args={[2.6, 0.55]} position={[3.3, 2.6, 0.4]} />
      </RigidBody>
      <mesh position={[-3.3, 2.8, 0.4]} rotation={[0.1, 0.2, -0.35]} castShadow>
        <cylinderGeometry args={[0.25, 0.65, 6.2, 6]} />
        <meshStandardMaterial color="#4a3c2f" roughness={0.92} flatShading />
      </mesh>
      <mesh position={[3.3, 2.8, 0.4]} rotation={[0.1, -0.2, 0.35]} castShadow>
        <cylinderGeometry args={[0.25, 0.65, 6.2, 6]} />
        <meshStandardMaterial color="#4a3c2f" roughness={0.92} flatShading />
      </mesh>
      {[-1.5, -0.4, 0.8, 1.8].map((vx, i) => (
        <mesh key={`gate-vine-${i}`} position={[vx, 4.45 - (i % 2) * 0.25, 0.55]}>
          <coneGeometry args={[0.14, 1.35 + (i % 2) * 0.4, 5]} />
          <meshStandardMaterial color="#3c7d58" roughness={0.85} flatShading />
        </mesh>
      ))}

      {/* Flanking ancient giants, broken columns & inspectable lintel carving stone */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.treeFat}
        position={[-6.8, -0.2, 1.2]}
        scale={6.4}
        tint="#7fa88b"
        collider={{ shape: "cylinder", radius: 0.2, halfHeight: 0.55 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.treeFat}
        position={[6.8, -0.2, 1.2]}
        scale={6.4}
        tint="#7fa88b"
        collider={{ shape: "cylinder", radius: 0.2, halfHeight: 0.55 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumnDamaged}
        position={[5.4, 0, 2.5]}
        scale={3.1}
        tint="#89a69b"
        collider={{ shape: "cylinder", radius: 0.2, halfHeight: 0.5 }}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarObelisk}
        position={[-5.5, 0, 2.0]}
        rotation={[0, 0.5, 0]}
        scale={3.0}
        tint="#8fb8a8"
        emissive="#58d8b2"
        emissiveIntensity={0.42}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.6 }}
      />
    </group>
  );
}

/**
 * Hidden northwestern glade cradling a half-buried ancient stone colossus head & fallen columns.
 */
function SunkenColossusGlade() {
  const y = getTerrainHeight("region.verdant_hollow", -19, -24);

  return (
    <group position={[-19, y, -24]}>
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueHead}
        position={[0, -0.35, 0]}
        rotation={[0.12, 0.72, -0.08]}
        scale={5.2}
        tint="#7ea095"
        collider={{ shape: "ball", radius: 0.4 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumn}
        position={[-3.6, 0, -1.6]}
        rotation={[0, 0.3, 0]}
        scale={3.6}
        tint="#7b9990"
        collider={{ shape: "cylinder", radius: 0.18, halfHeight: 0.52 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumnDamaged}
        position={[3.4, 0, 1.8]}
        rotation={[0, -0.5, 0]}
        scale={3.4}
        tint="#7b9990"
        collider={{ shape: "cylinder", radius: 0.18, halfHeight: 0.42 }}
      />
      {/* Walkable ferns and violet wildflowers framing the colossus */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.flowerPurple}
        position={[-1.8, 0, 2.2]}
        scale={2.6}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.flowerPurple}
        position={[2.0, 0, -1.9]}
        scale={2.4}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.fernShort}
        position={[-2.2, 0, 1.0]}
        scale={3.2}
        tint="#63a87d"
        castShadow={false}
      />
      <pointLight
        position={[0.4, 2.4, 1.2]}
        color="#68e8c8"
        intensity={2.4}
        distance={11}
        decay={2}
      />
    </group>
  );
}

/**
 * Ruined hexagonal watchtower rising along the northeastern forest ridge to deepen the skyline.
 */
function DistantRidgeWatchtower() {
  const y = getTerrainHeight("region.verdant_hollow", 38, -32);

  return (
    <group position={[38, y - 0.3, -32]} rotation={[0, -0.45, 0]}>
      <SafeGLTFModel
        url={MODEL_PATHS.castle.towerHexBase}
        position={[0, 0, 0]}
        scale={4.2}
        tint="#7a928a"
        collider={{ shape: "cylinder", radius: 0.48, halfHeight: 1.4 }}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.castle.towerHexMid}
        position={[0, 4.1, 0]}
        scale={4.2}
        tint="#7c948c"
      />
      <SafeGLTFModel
        url={MODEL_PATHS.castle.towerHexRoof}
        position={[0, 8.1, 0]}
        scale={4.2}
        tint="#6e8c84"
      />
      <mesh position={[0, 11.4, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial
          color="#f0d38b"
          emissive="#e5be6d"
          emissiveIntensity={1.45}
          flatShading
        />
      </mesh>
    </group>
  );
}

export function VerdantHollowRegion() {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const lightingMood = useGameUIStore((state) => state.settings.lightingMood);
  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const shrineActivated = usePlayerStore((state) =>
    Boolean(state.regionStates["region.verdant_hollow"]?.shrineActivated),
  );
  const litBraziersList = usePlayerStore(
    (state) => state.regionStates["region.verdant_hollow"]?.litBraziers,
  );
  const litBraziers = useMemo(() => new Set(litBraziersList ?? []), [litBraziersList]);
  const mood = VERDANT_LIGHTING_MOODS[lightingMood];

  const densityMultiplier = qualityPreset === "low" ? 0.45 : qualityPreset === "medium" ? 0.8 : 1.0;

  // Deterministic multi-species instanced woodland canopy, rocks, ferns, flowers, logs & path pavers
  const foliage = useMemo(() => {
    const oaks: InstanceTransform[] = [];
    const darkOaks: InstanceTransform[] = [];
    const pinesA: InstanceTransform[] = [];
    const pinesB: InstanceTransform[] = [];
    const plateauTrees: InstanceTransform[] = [];
    const rocksLarge: InstanceTransform[] = [];
    const rocksTall: InstanceTransform[] = [];
    const bushes: InstanceTransform[] = [];
    const ferns: InstanceTransform[] = [];
    const flowersYellow: InstanceTransform[] = [];
    const flowersPurple: InstanceTransform[] = [];
    const mushroomsRed: InstanceTransform[] = [];
    const mushroomsTan: InstanceTransform[] = [];
    const stumps: InstanceTransform[] = [];
    const pathPavers: InstanceTransform[] = [];

    const maxAttempts = Math.round(460 * densityMultiplier);

    for (let i = 0; i < maxAttempts; i++) {
      const rx = seededRandom(i * 3.17 + 1);
      const rz = seededRandom(i * 7.31 + 2);
      const rs = seededRandom(i * 11.43 + 3);
      const rot = seededRandom(i * 17.89 + 4) * Math.PI * 2;

      const x = (rx - 0.5) * 108;
      const z = (rz - 0.5) * 108;
      if (!isClearOfLandmarks(x, z)) continue;

      const y = getTerrainHeight("region.verdant_hollow", x, z);
      const nearRim = Math.abs(x) > 43 || Math.abs(z) > 43;

      const bucket = i % 9;
      if (bucket === 0) {
        oaks.push({ position: [x, y - 0.12, z], rotation: [0, rot, 0], scale: 5.0 + rs * 3.2 });
      } else if (bucket === 1) {
        pinesA.push({
          position: [x, y - 0.12, z],
          rotation: [0, rot, 0],
          scale: (nearRim ? 6.6 : 4.8) + rs * 3.5,
        });
      } else if (bucket === 2) {
        pinesB.push({
          position: [x, y - 0.12, z],
          rotation: [0, rot, 0],
          scale: (nearRim ? 6.2 : 4.5) + rs * 3.2,
        });
      } else if (bucket === 3 && !nearRim) {
        darkOaks.push({ position: [x, y - 0.12, z], rotation: [0, rot, 0], scale: 4.8 + rs * 2.8 });
      } else if (bucket === 4 && rs > 0.45) {
        plateauTrees.push({
          position: [x, y - 0.14, z],
          rotation: [0, rot, 0],
          scale: 5.8 + rs * 3.0,
        });
      } else if (bucket === 5) {
        rocksLarge.push({
          position: [x, y - 0.08, z],
          rotation: [0, rot, 0],
          scale: 2.2 + rs * 3.4,
        });
      } else if (bucket === 6 && nearRim) {
        rocksTall.push({
          position: [x, y - 0.12, z],
          rotation: [0, rot, 0],
          scale: 3.4 + rs * 3.0,
        });
      } else if (bucket === 7 && !nearRim) {
        bushes.push({ position: [x, y - 0.05, z], rotation: [0, rot, 0], scale: 2.3 + rs * 1.9 });
        if (rs > 0.55) {
          flowersYellow.push({
            position: [
              x + 1.0,
              getTerrainHeight("region.verdant_hollow", x + 1.0, z + 0.6),
              z + 0.6,
            ],
            rotation: [0, rot, 0],
            scale: 2.2 + rs * 1.4,
          });
        } else if (rs < 0.35) {
          flowersPurple.push({
            position: [
              x - 1.0,
              getTerrainHeight("region.verdant_hollow", x - 1.0, z + 0.8),
              z + 0.8,
            ],
            rotation: [0, rot, 0],
            scale: 2.2 + rs * 1.3,
          });
        }
      } else if (!nearRim) {
        ferns.push({ position: [x, y - 0.04, z], rotation: [0, rot, 0], scale: 2.8 + rs * 2.2 });
        if (rs > 0.65) {
          mushroomsRed.push({
            position: [x + 0.7, y, z - 0.6],
            rotation: [0, rot, 0],
            scale: 2.0 + rs * 1.5,
          });
        } else if (rs < 0.28) {
          mushroomsTan.push({
            position: [x - 0.7, y, z + 0.5],
            rotation: [0, rot, 0],
            scale: 2.2 + rs * 1.6,
          });
        } else if (rs > 0.42 && rs < 0.5) {
          stumps.push({ position: [x, y - 0.05, z], rotation: [0, rot, 0], scale: 2.4 + rs * 1.4 });
        }
      }
    }

    // Mossy stone pavers subtly guiding along Oldroot Path
    for (let z = 36; z >= -38; z -= 4.2) {
      const streamZ = getVerdantStreamCenterZ(getVerdantPathCenterX(z));
      if (Math.abs(z - streamZ) < 4.8) continue;
      if (Math.abs(z + 18) < 9.5) continue;
      const px = getVerdantPathCenterX(z) + Math.sin(z * 0.7) * 0.75;
      const py = getTerrainHeight("region.verdant_hollow", px, z);
      pathPavers.push({
        position: [px, py - 0.02, z],
        rotation: [0, z * 0.6, 0],
        scale: [2.2, 0.8, 2.0],
      });
    }

    return {
      oaks,
      darkOaks,
      pinesA,
      pinesB,
      plateauTrees,
      rocksLarge,
      rocksTall,
      bushes,
      ferns,
      flowersYellow,
      flowersPurple,
      mushroomsRed,
      mushroomsTan,
      stumps,
      pathPavers,
    };
  }, [densityMultiplier]);

  const gladeY = getTerrainHeight("region.verdant_hollow", 0, 42);
  const waystoneY = getTerrainHeight("region.verdant_hollow", -4.5, 36.5);
  const signY = getTerrainHeight("region.verdant_hollow", 2.4, 22.0);
  const canoeY = getTerrainHeight("region.verdant_hollow", 11.5, 15.6);
  const millY = getTerrainHeight("region.verdant_hollow", -15.5, 6.8);
  const bridgeX = getVerdantPathCenterX(13);
  const bridgeZ = getVerdantStreamCenterZ(bridgeX);
  const shrineY = getTerrainHeight("region.verdant_hollow", 0, -18);
  const hamletY = getTerrainHeight("region.verdant_hollow", -28, 8);
  const brazierOldrootY = getTerrainHeight("region.verdant_hollow", -3.4, 25.5);
  const brazierHamletY = getTerrainHeight("region.verdant_hollow", -23.2, 11.4);
  const brazierNorthY = getTerrainHeight("region.verdant_hollow", 4.2, -2.8);

  return (
    <group name="region-verdant-hollow">
      {/* Stylized forest sky dome driven by selectable atmospheric lighting mood */}
      <SkyDome
        topColor={mood.skyTop}
        midColor={mood.skyMid}
        horizonColor={mood.skyHorizon}
        sunDirection={mood.sunDirection}
        sunColor={mood.sunColor}
        showStars={mood.showStars}
      />

      <TerrainMesh regionId="region.verdant_hollow" />
      <StylizedVerdantStream />

      {/* Mood-driven atmospheric canopy lighting */}
      <ambientLight intensity={mood.ambientIntensity} color={mood.ambientColor} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity]} />
      <directionalLight
        position={mood.sunPosition}
        intensity={mood.sunIntensity}
        color={mood.sunColor}
        castShadow={qualityPreset !== "low"}
        shadow-mapSize-width={qualityPreset === "high" ? 2048 : 1024}
        shadow-mapSize-height={qualityPreset === "high" ? 2048 : 1024}
        shadow-camera-near={5}
        shadow-camera-far={140}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
        shadow-bias={-0.0005}
      />

      {/* Volumetric canopy sunbeams highlighting key landmarks */}
      <SunbeamShaft
        position={[0, gladeY, 41]}
        height={22}
        radiusTop={1.6}
        radiusBottom={5.2}
        color={mood.sunbeamColor}
        opacity={mood.sunbeamOpacity}
      />
      <SunbeamShaft
        position={[bridgeX, 0, bridgeZ]}
        height={24}
        radiusTop={1.4}
        radiusBottom={4.5}
        color={mood.sunbeamColor}
        opacity={mood.sunbeamOpacity * 0.85}
      />
      <SunbeamShaft
        position={[0, shrineY, -18]}
        height={28}
        radiusTop={1.8}
        radiusBottom={6.2}
        color={shrineActivated ? "#96ffe0" : mood.sunbeamColor}
        opacity={shrineActivated ? 0.13 : mood.sunbeamOpacity}
      />
      <SunbeamShaft
        position={[-27, hamletY, 8]}
        height={22}
        radiusTop={1.3}
        radiusBottom={4.4}
        color={mood.sunbeamColor}
        opacity={mood.sunbeamOpacity * 0.8}
      />

      {/* Soaring woodland birds & mood-tinted drifting canopy leaves */}
      <SoaringBirds
        count={10}
        center={[0, 21, 0]}
        radius={40}
        color={lightingMood === "twilight" ? "#a6d2dc" : "#e3efe8"}
      />
      <CanopyLeafDrift
        count={46}
        spreadX={46}
        spreadZ={46}
        color={
          lightingMood === "dusk" ? "#e8b468" : lightingMood === "twilight" ? "#6ce6d4" : "#8ce09e"
        }
      />

      {/* Drifting sunlit pollen + glowing teal motes near cave & shrine */}
      <FloatingMotes
        count={76}
        spreadX={48}
        spreadZ={48}
        minY={0.8}
        maxY={8.5}
        color={lightingMood === "twilight" ? "#7bf5e4" : "#d2f7dd"}
        size={0.08}
      />
      <FloatingMotes
        count={34}
        spreadX={38}
        spreadZ={34}
        minY={1.0}
        maxY={6.0}
        color="#ffe39a"
        size={0.075}
      />

      {/* ======================== INTERACTIVE KINDLABLE TRAIL BRAZIERS ======================== */}
      <KindlableBrazier
        position={[-3.4, brazierOldrootY, 25.5]}
        lit={litBraziers.has("interact.verdant.brazier_oldroot")}
      />
      <KindlableBrazier
        position={[-23.2, brazierHamletY, 11.4]}
        lit={litBraziers.has("interact.verdant.brazier_hamlet")}
      />
      <KindlableBrazier
        position={[4.2, brazierNorthY, -2.8]}
        lit={litBraziers.has("interact.verdant.brazier_north")}
      />

      {/* ======================== LANDMARK 1: ARRIVAL GLADE ======================== */}
      <group position={[0, gladeY, 42]}>
        {/* Flanking sentinel ancient trees framing the glade entry with gnarled mossy roots */}
        {[-9.2, 9.2].map((gx, idx) => (
          <group key={`glade-guardian-tree-${idx}`} position={[gx, -0.2, -3.5]}>
            <SafeGLTFModel
              url={MODEL_PATHS.nature.treeFat}
              scale={6.2}
              tint="#7bb88e"
              collider={{ shape: "cylinder", radius: 0.19, halfHeight: 0.55 }}
            />
            {[0, 1, 2].map((rIdx) => {
              const ra = (rIdx / 3) * Math.PI * 2 + idx * 0.6;
              return (
                <mesh
                  key={`root-flare-${rIdx}`}
                  position={[Math.cos(ra) * 1.15, 0.55, Math.sin(ra) * 1.15]}
                  rotation={[Math.sin(ra) * 0.6, -ra, -Math.cos(ra) * 0.6]}
                  castShadow
                >
                  <cylinderGeometry args={[0.14, 0.34, 1.9, 5]} />
                  <meshStandardMaterial color="#463a2e" roughness={0.92} flatShading />
                </mesh>
              );
            })}
            <mesh position={[idx === 0 ? 1.4 : -1.4, 4.2, 0.6]}>
              <coneGeometry args={[0.12, 1.5, 5]} />
              <meshStandardMaterial color="#3c825a" roughness={0.85} flatShading />
            </mesh>
          </group>
        ))}
        <SafeGLTFModel
          url={MODEL_PATHS.nature.campfireStones}
          position={[4.2, 0, 1.5]}
          scale={2.4}
          collider={{ shape: "cylinder", radius: 0.34, halfHeight: 0.2 }}
          castShadow={false}
        />
        {/* Warm campfire ember core */}
        <mesh position={[4.2, 0.35, 1.5]}>
          <dodecahedronGeometry args={[0.32, 0]} />
          <meshBasicMaterial color="#ffb85c" />
        </mesh>
        <SafeGLTFModel
          url={MODEL_PATHS.nature.tentOpen}
          position={[6.5, 0, 3.2]}
          rotation={[0, -0.9, 0]}
          scale={2.6}
          tint="#b6c4b0"
          collider={{ shape: "cuboid", halfExtents: [0.42, 0.3, 0.34] }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.logLarge}
          position={[3.2, 0, 3.6]}
          rotation={[0, 0.5, 0]}
          scale={2.4}
          collider={{ shape: "cuboid", halfExtents: [0.32, 0.15, 0.15] }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.logStackLarge}
          position={[5.2, 0, 0.1]}
          rotation={[0, 0.8, 0]}
          scale={2.3}
          tint="#a8b09c"
          collider={{ shape: "cuboid", halfExtents: [0.32, 0.19, 0.35] }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.lanternGlass}
          position={[-3.2, 0, -2.5]}
          scale={2.5}
          emissive="#f4d284"
          emissiveIntensity={0.85}
          collider={{ shape: "cylinder", radius: 0.16, halfHeight: 0.45 }}
          castShadow={false}
        />
        <pointLight
          position={[4.2, 1.1, 1.5]}
          color="#ffbe6b"
          intensity={2.8}
          distance={10}
          decay={2}
        />
      </group>
      {/* Inspectable Glade Waystone (solid) */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueObelisk}
        position={[-4.5, waystoneY, 36.5]}
        rotation={[0, 0.4, 0]}
        scale={3.0}
        tint="#9bc2b2"
        emissive="#58d8b2"
        emissiveIntensity={0.34}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.65 }}
      />

      {/* ======================== LANDMARK 2: OLDROOT PATH, BRIDGE, SIGNPOST & RIVERBANK ======================== */}
      {/* Oldroot Crossroads Signpost (inspectable & solid) */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.sign}
        position={[2.4, signY, 22.0]}
        rotation={[0, -0.5, 0]}
        scale={3.6}
        tint="#b0aa94"
        collider={{ shape: "cylinder", radius: 0.08, halfHeight: 0.24 }}
      />

      {/* Moored Explorer's Canoe & Paddle resting by the eastern riverbank */}
      <group position={[11.5, canoeY, 15.6]} rotation={[0, 0.35, 0]}>
        <SafeGLTFModel
          url={MODEL_PATHS.nature.canoe}
          scale={3.4}
          tint="#ab9e84"
          collider={{ shape: "cuboid", halfExtents: [0.18, 0.14, 0.56] }}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.canoePaddle}
          position={[0.45, 0.22, 0.1]}
          rotation={[0.2, 0.6, 0.5]}
          scale={3.0}
          tint="#b5a689"
          castShadow={false}
        />
      </group>

      {/* Abandoned Wooden Watermill turning beside the western stream bank */}
      <AbandonedWatermill position={[-15.5, millY, 6.8]} rotationY={-Math.PI / 2} />

      <group position={[bridgeX, -0.05, bridgeZ]} rotation={[0, 0.12, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.3, 0.25, 3.8]} position={[0, 0.35, 0]} />
          {/* Solid bridge side guardrails so travelers cannot walk sideways through timber rails */}
          <CuboidCollider args={[0.18, 0.65, 3.7]} position={[-2.25, 0.95, 0]} />
          <CuboidCollider args={[0.18, 0.65, 3.7]} position={[2.25, 0.95, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.nature.bridgeWood}
          position={[0, 0, -1.6]}
          scale={[3.8, 2.4, 3.4]}
          tint="#b5a88e"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.bridgeWood}
          position={[0, 0, 1.6]}
          scale={[3.8, 2.4, 3.4]}
          tint="#b5a88e"
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.lantern}
          position={[-2.5, 0, 3.6]}
          scale={2.1}
          emissive="#f4d284"
          emissiveIntensity={0.8}
          collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.45 }}
          castShadow={false}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.lantern}
          position={[2.5, 0, -3.6]}
          scale={2.1}
          emissive="#f4d284"
          emissiveIntensity={0.8}
          collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.45 }}
          castShadow={false}
        />
      </group>
      {/* Floating lily pads & mossy stones along the stream */}
      {[5.5, -6.2, 12.5, -12.5, 19.2].map((dx, i) => (
        <SafeGLTFModel
          key={`lily-${i}`}
          url={MODEL_PATHS.nature.lilyLarge}
          position={[
            bridgeX + dx,
            -0.29,
            getVerdantStreamCenterZ(bridgeX + dx) + (i % 2 === 0 ? 0.7 : -0.6),
          ]}
          rotation={[0, i * 1.1, 0]}
          scale={2.4 + (i % 3) * 0.35}
          castShadow={false}
        />
      ))}

      {/* ======================== LANDMARK 3: ABANDONED HAMLET ======================== */}
      <AbandonedHamletCluster />

      {/* ======================== LANDMARK 4: MOSSLIGHT CAVE ======================== */}
      <MosslightCaveGrotto />

      {/* ======================== LANDMARK 5: WHISPERING SHRINE & VERDANT SIGIL ======================== */}
      <WhisperingShrineStructure activated={shrineActivated} />
      <VerdantSigilPedestal collected={hasVerdantSigil} />

      {/* ======================== LANDMARK 6: THE ROOTBOUND GATE ======================== */}
      <RootboundGateLandmark resonant={hasVerdantSigil || shrineActivated} />

      {/* ======================== HIDDEN GLADES & HORIZON LANDMARKS ======================== */}
      <SunkenColossusGlade />
      <DistantRidgeWatchtower />

      {/* ======================== INSTANCED FOREST CANOPY, BOULDERS & FLORA ======================== */}
      {/* Solid non-walkthrough tree trunks, boulders & stumps */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.treeOak}
        instances={foliage.oaks}
        tint="#8cc79c"
        castShadow={qualityPreset !== "low"}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treeOakDark}
        instances={foliage.darkOaks}
        tint="#6ea88c"
        castShadow={false}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePineTallA}
        instances={foliage.pinesA}
        tint="#72b393"
        castShadow={qualityPreset !== "low"}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePineTallB}
        instances={foliage.pinesB}
        tint="#63a488"
        castShadow={false}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePlateauDark}
        instances={foliage.plateauTrees}
        tint="#78b392"
        castShadow={false}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockLargeA}
        instances={foliage.rocksLarge}
        tint="#7e948c"
        castShadow={false}
        collider={{ shape: "ball", radius: 0.34 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockTallA}
        instances={foliage.rocksTall}
        tint="#677c77"
        castShadow={false}
        collider={{ shape: "cylinder", radius: 0.28, halfHeight: 0.55 }}
      />
      {/* Walkable soft undergrowth, wildflowers, mushrooms & flat stepping pavers */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.bushDetailed}
        instances={foliage.bushes}
        tint="#7db88d"
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.fernShort}
        instances={foliage.ferns}
        tint="#69ae7f"
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.flowerYellow}
        instances={foliage.flowersYellow}
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.flowerPurple}
        instances={foliage.flowersPurple}
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.mushroomRedGroup}
        instances={foliage.mushroomsRed}
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.mushroomTanGroup}
        instances={foliage.mushroomsTan}
        castShadow={false}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.stumpOld}
        instances={foliage.stumps}
        castShadow={false}
        collider={{ shape: "cylinder", radius: 0.24, halfHeight: 0.24 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockSmallFlat}
        instances={foliage.pathPavers}
        tint="#8ea197"
        castShadow={false}
      />

      {/* ======================== MVP CREATURES ======================== */}
      <CreatureSystem />
    </group>
  );
}
