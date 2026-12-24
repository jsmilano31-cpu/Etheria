"use client";

import { useFrame } from "@react-three/fiber";
import { BallCollider, CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { InstancedGLTF, type InstanceTransform } from "@/game/assets/InstancedGLTF";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { ROOT_GUARDIAN_PATROL_WAYPOINTS } from "@/game/creatures/CreatureAI";
import { CreatureSystem } from "@/game/creatures/CreatureSystem";
import { AncientForestTree } from "@/game/environment/AncientForestTree";
import { FloatingMotes } from "@/game/environment/AtmosphericEffects";
import { FollowSunLight } from "@/game/environment/FollowSunLight";
import { VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import {
  AbandonedWatermill,
  CanopyLeafDrift,
  KindlableBrazier,
  SoaringBirds,
  SwayingBanner,
} from "@/game/environment/LivingWorldEffects";
import { OldrootArchBridge } from "@/game/environment/OldrootArchBridge";
import { PortalVortex } from "@/game/environment/PortalVortex";
import { GlowingRuneFloor, SkyDome, SunbeamShaft } from "@/game/environment/SkyAtmosphere";
import {
  MosslightSpringPool,
  MosslightWaterfall,
  StylizedVerdantStream,
} from "@/game/environment/StylizedWater";
import {
  getTerrainHeight,
  getVerdantBridgeCoords,
  getVerdantPathCenterX,
  getVerdantStreamCenterZ,
  VERDANT_WATER_LEVEL,
} from "@/game/environment/terrain";
import { TerrainMesh } from "@/game/environment/TerrainMesh";
import { NpcSystem } from "@/game/npcs/NpcSystem";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function distToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

function isClearOfLandmarks(x: number, z: number): boolean {
  const pathX = getVerdantPathCenterX(z);
  if (z > -45 && z < 45 && Math.abs(x - pathX) < 5.8) return false;

  const streamZ = getVerdantStreamCenterZ(x);
  if (x > -26 && Math.abs(z - streamZ) < 5.6) return false;

  if (Math.hypot(x - 0, z - 42) < 11.2) return false; // Arrival Glade
  if (Math.hypot(x + 28, z - 8) < 15.2) return false; // Abandoned Hamlet
  if (Math.hypot(x - 30, z - 4) < 12.0) return false; // Mosslight Cave
  if (Math.hypot(x - 0, z + 18) < 14.5) return false; // Whispering Shrine
  if (Math.hypot(x - 0, z + 44) < 11.5) return false; // Rootbound Gate
  if (Math.hypot(x + 15.5, z - 6.8) < 8.0) return false; // Abandoned Watermill
  if (Math.hypot(x + 19, z + 24) < 8.5) return false; // Sunken Stone Colossus Glade
  if (Math.hypot(x - 38, z + 32) < 9.5) return false; // Silent Ridge Belltower
  if (Math.hypot(x - 11.5, z - 15.6) < 6.5) return false; // River Dock & Moored Canoe
  if (Math.hypot(x - 2.4, z - 22.0) < 3.4) return false; // Oldroot Crossroads Signpost
  if (Math.hypot(x + 3.4, z - 25.5) < 3.2) return false; // Oldroot Trail Brazier
  if (Math.hypot(x + 23.2, z - 11.4) < 3.2) return false; // Hamlet Hearth Brazier
  if (Math.hypot(x - 4.2, z + 2.8) < 3.2) return false; // Sanctuary Path Brazier

  // Keep branch trails clear to Hamlet, Mosslight Cave, Sunken Colossus, and Silent Ridge Belltower
  if (distToSegment2D(x, z, 1.5, 21, -24, 8) < 3.4) return false;
  if (distToSegment2D(x, z, 2.5, 19, 27, 4) < 3.4) return false;
  if (distToSegment2D(x, z, -3, -15, -17, -23) < 3.0) return false;
  if (distToSegment2D(x, z, 5, -18, 35, -30) < 3.0) return false;

  // Keep a clear 2.7m woodland glade corridor for the roaming Root Guardian patrol loop
  for (let i = 0; i < ROOT_GUARDIAN_PATROL_WAYPOINTS.length; i++) {
    const a = ROOT_GUARDIAN_PATROL_WAYPOINTS[i]!;
    const b = ROOT_GUARDIAN_PATROL_WAYPOINTS[(i + 1) % ROOT_GUARDIAN_PATROL_WAYPOINTS.length]!;
    if (distToSegment2D(x, z, a[0], a[1], b[0], b[1]) < 2.7) return false;
  }

  return true;
}

function VerdantSigilPedestal({ collected }: { collected: boolean }) {
  const sigilRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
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
        castShadow={castShadows}
      />
      <GlowingRuneFloor
        position={[0, 0.06, 0]}
        radius={1.85}
        color={collected ? "#479c84" : "#62f2c3"}
        intensity={collected ? 0.3 : 1.4}
      />
      {!collected ? (
        <group ref={sigilRef} position={[0, 2.05, 0]}>
          <mesh castShadow={castShadows}>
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
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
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

  // Flush, ground-hugging mossy stepping flagstones ascending the gentle southern shrine slope
  const approachStones = useMemo(() => {
    return [7.4, 8.6, 9.8, 11.0, 12.2, 13.4].map((dz, idx) => {
      const worldZ = -18 + dz;
      const y = getTerrainHeight("region.verdant_hollow", 0, worldZ) - baseY;
      const yPrev = getTerrainHeight("region.verdant_hollow", 0, worldZ - 0.5) - baseY;
      const yNext = getTerrainHeight("region.verdant_hollow", 0, worldZ + 0.5) - baseY;
      const pitch = Math.atan2(yPrev - yNext, 1.0);
      return { dz, y, pitch, width: 3.3 + idx * 0.12 };
    });
  }, [baseY]);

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
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.detailChalice}
        position={[0, 1.52, 0]}
        scale={2.2}
        tint="#e8cf8a"
        emissive={activated ? "#62f2c3" : "#d6b779"}
        emissiveIntensity={activated ? 1.15 : 0.45}
        castShadow={castShadows}
      />

      {/* Flush terrain-hugging mossy sanctuary stepping flagstones replacing the old floating stairs */}
      {approachStones.map((stone, idx) => (
        <mesh
          key={`shrine-step-${idx}`}
          position={[0, stone.y - 0.04, stone.dz]}
          rotation={[stone.pitch, 0, 0]}
          castShadow={castShadows}
          receiveShadow
        >
          <boxGeometry args={[stone.width, 0.28, 0.96]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#5a7268" : "#4f665d"}
            roughness={0.9}
            flatShading
          />
        </mesh>
      ))}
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
              castShadow={castShadows}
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
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallDamaged}
        position={[5.4, 0, -4.8]}
        rotation={[0, -0.65, 0]}
        scale={3.6}
        tint="#7f958d"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.16] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.debris}
        position={[-4.8, 0, 5.4]}
        rotation={[0, 0.8, 0]}
        scale={2.4}
        tint="#7a9188"
        collider={{ shape: "ball", radius: 0.28 }}
        castShadow={castShadows}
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
            castShadow={castShadows}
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

/**
 * Storybook Abandoned Hamlet rebuilt with curated CC0 Quaternius teal-shingle half-timbered
 * stone cottages and barn framing a paved central village square & fountain.
 */
function AbandonedHamletCluster() {
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
  const y = getTerrainHeight("region.verdant_hollow", -28, 8);
  const groundY = (lx: number, lz: number, offset = 0) =>
    getTerrainHeight("region.verdant_hollow", -28 + lx, 8 + lz) - y + offset;

  return (
    <group position={[-28, y, 8]}>
      {/* Cobblestone village square center medallion */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.pathStoneCircle}
        position={[0.2, groundY(0.2, 0, 0.03), 0]}
        scale={[6.4, 1.0, 6.4]}
        tint="#7d948a"
        castShadow={false}
      />

      {/* Storybook Cottage 1 (west-northwest): Quaternius CC0 Teal-Shingle Fantasy House */}
      <group position={[-6.4, groundY(-6.4, -4.6, -0.05), -4.6]} rotation={[0, 0.58, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.35, 3.2, 2.85]} position={[0, 3.2, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.fantasy.fantasyHouse}
          scale={2.15}
          tint="#dde8e0"
          castShadow={castShadows}
          receiveShadow
        />
      </group>

      {/* Storybook Cottage 2 (south-west): Quaternius CC0 Teal-Shingle Fantasy House */}
      <group position={[-6.8, groundY(-6.8, 5.2, -0.05), 5.2]} rotation={[0, 1.32, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.35, 3.2, 2.85]} position={[0, 3.2, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.fantasy.fantasyHouse}
          scale={2.05}
          tint="#d6e2da"
          castShadow={castShadows}
          receiveShadow
        />
      </group>

      {/* Northern Hamlet Timber Barn & Stone Chimney: Quaternius CC0 Fantasy Stable */}
      <group position={[1.2, groundY(1.2, -7.8, -0.05), -7.8]} rotation={[0, -0.25, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[3.9, 2.3, 2.7]} position={[-2.1, 2.3, 0.3]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.fantasy.fantasyStable}
          scale={1.8}
          tint="#d8e3db"
          castShadow={castShadows}
          receiveShadow
        />
      </group>

      {/* Sheltering Hero Ancient Woodland Tree framing the western edge of the village */}
      <AncientForestTree
        position={[-11.8, groundY(-11.8, 0.5, -0.15), 0.5]}
        scale={0.95}
        rotationY={0.7}
        variant="sunlit"
      />

      {/* Weathered emerald market stall & timber log pile set cleanly back on the dry village terrace */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.stallGreen}
        position={[2.0, groundY(2.0, -3.2), -3.2]}
        rotation={[0, -0.65, 0]}
        scale={2.4}
        tint="#8eb89d"
        collider={{ shape: "cuboid", halfExtents: [0.46, 0.55, 0.46] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.logStackLarge}
        position={[-2.8, groundY(-2.8, -6.0), -6.0]}
        rotation={[0, 0.4, 0]}
        scale={2.4}
        tint="#9fa694"
        collider={{ shape: "cuboid", halfExtents: [0.32, 0.19, 0.35] }}
        castShadow={castShadows}
      />

      {/* Central dry village fountain & Hearth Ledger Obelisk */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.6, 0.7, 1.6]} position={[0.4, 0.7, 0]} />
      </RigidBody>
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fountainRound}
        position={[0.4, groundY(0.4, 0), 0]}
        scale={1.75}
        tint="#9cb0a5"
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarObelisk}
        position={[0.8, groundY(0.8, -0.5, 0.1), -0.5]}
        scale={2.1}
        tint="#8ec4b0"
        emissive="#47d9aa"
        emissiveIntensity={0.42}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.55 }}
        castShadow={castShadows}
      />

      {/* Abandoned cart, rustic fences, bench, wildflowers & lanterns grounded well clear of the river */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.cart}
        position={[1.2, groundY(1.2, 4.6), 4.6]}
        rotation={[0, -0.65, 0]}
        scale={2.2}
        tint="#adb29c"
        collider={{ shape: "cuboid", halfExtents: [0.42, 0.3, 0.52] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fenceBroken}
        position={[-4.4, groundY(-4.4, 2.2), 2.2]}
        rotation={[0, 1.4, 0]}
        scale={2.4}
        tint="#9ca692"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.28, 0.12] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fence}
        position={[-1.2, groundY(-1.2, 6.0), 6.0]}
        rotation={[0, -0.18, 0]}
        scale={2.6}
        tint="#9ca692"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.28, 0.12] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.bench}
        position={[-2.2, groundY(-2.2, 3.6), 3.6]}
        rotation={[0, 0.55, 0]}
        scale={2.2}
        tint="#a3ad9a"
        collider={{ shape: "cuboid", halfExtents: [0.38, 0.22, 0.18] }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[2.4, groundY(2.4, 0.8), 0.8]}
        scale={2.2}
        emissive="#f4cc7a"
        emissiveIntensity={0.9}
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[-3.4, groundY(-3.4, 1.4), 1.4]}
        scale={2.1}
        emissive="#f4cc7a"
        emissiveIntensity={0.85}
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.flowerYellow}
        position={[-3.2, groundY(-3.2, -1.8), -1.8]}
        scale={2.6}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.flowerPurple}
        position={[2.0, groundY(2.0, 3.2), 3.2]}
        scale={2.5}
        castShadow={false}
      />
      <pointLight
        position={[2.4, 2.8, 0.8]}
        color="#ffd88a"
        intensity={4.2}
        distance={16}
        decay={2}
      />
      <pointLight
        position={[-3.4, 2.6, 1.4]}
        color="#ffd07c"
        intensity={3.0}
        distance={13}
        decay={2}
      />
    </group>
  );
}

const CAVE_ARCH_OVERRIDES = {
  mat17: { color: "#769c96", emissive: "#245956", emissiveIntensity: 0.44, roughness: 0.86 },
  mat11: { color: "#8efff4", emissive: "#38e8d8", emissiveIntensity: 1.85, roughness: 0.16 },
};

const CAVE_CRAG_OVERRIDES = {
  Stone: { color: "#749891", emissive: "#22524f", emissiveIntensity: 0.4, roughness: 0.88 },
};

const CAVE_BOULDER_OVERRIDES = {
  Atlas: {
    clearMap: true,
    color: "#769991",
    emissive: "#1f4b48",
    emissiveIntensity: 0.34,
    roughness: 0.9,
  },
};

const CAVE_MONOLITH_OVERRIDES = {
  Atlas_Diffuse: {
    clearMap: true,
    color: "#769a93",
    emissive: "#1e4b49",
    emissiveIntensity: 0.32,
    roughness: 0.86,
  },
  Atlas_Unlit: {
    clearMap: true,
    color: "#c0fff9",
    emissive: "#4cf2e0",
    emissiveIntensity: 2.35,
    roughness: 0.14,
  },
};

const CAVE_CRYSTAL_CYAN_OVERRIDES = {
  "Material.004": {
    clearMap: true,
    color: "#7bf8ec",
    emissive: "#30e6d2",
    emissiveIntensity: 1.5,
    roughness: 0.18,
  },
};

const CAVE_CRYSTAL_MINT_OVERRIDES = {
  "Material.004": {
    clearMap: true,
    color: "#8ff7d4",
    emissive: "#38d9aa",
    emissiveIntensity: 1.35,
    roughness: 0.2,
  },
};

/**
 * Rebuilt organic bioluminescent Mosslight Cave Grotto combining curated Poly Pizza / Quaternius
 * / iPoly3D crystal-studded cave arches, faceted rock crags, carved spiral rune monolith,
 * multi-shard glowing crystals, animated waterfall, and rippling spring pool.
 */
function MosslightCaveGrotto() {
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
  const y = getTerrainHeight("region.verdant_hollow", 30, 4);

  return (
    <group position={[30, y, 4]}>
      {/* Solid Rapier cavern boundary colliders (back wall, north flank, south waterfall flank) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.9, 3.8, 5.4]} position={[5.6, 3.8, 0.2]} />
        <CuboidCollider args={[4.4, 3.0, 1.5]} position={[1.3, 3.0, -5.0]} />
        <CuboidCollider args={[4.0, 3.0, 1.6]} position={[2.2, 3.0, 5.0]} />
        <CylinderCollider args={[1.5, 0.72]} position={[1.5, 1.5, -0.8]} />
        <BallCollider args={[0.95]} position={[-3.3, 0.8, -3.7]} />
        <BallCollider args={[1.05]} position={[-2.9, 0.8, 4.4]} />
      </RigidBody>

      {/* Primary outer vaulted crystal-studded cave archway opening westward toward the trail */}
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalCaveArch}
        position={[-0.2, 2.35, 0.1]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[4.5, 4.9, 3.8]}
        materialOverrides={CAVE_ARCH_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Secondary deeper inner vaulted arch rib creating genuine cave depth & overhead crystals */}
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalCaveArch}
        position={[2.7, 2.5, -0.15]}
        rotation={[0, Math.PI / 2 + 0.14, 0]}
        scale={[4.2, 5.15, 3.65]}
        materialOverrides={CAVE_ARCH_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Organic sculpted Quaternius faceted rock crags enclosing the rear east & side cavern walls */}
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockCragCluster}
        position={[5.2, -0.25, -0.4]}
        rotation={[0, 1.85, 0]}
        scale={[8.6, 9.8, 9.2]}
        materialOverrides={CAVE_CRAG_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockCragCluster}
        position={[3.9, -0.25, -4.3]}
        rotation={[0, 0.7, 0]}
        scale={[7.8, 8.4, 7.6]}
        materialOverrides={CAVE_CRAG_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockCragCluster}
        position={[3.8, -0.25, 4.2]}
        rotation={[0, -1.05, 0]}
        scale={[7.8, 8.4, 7.6]}
        materialOverrides={CAVE_CRAG_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Sculpted low-poly mossy hillside ridge tucked seamlessly into the rear cavern crags */}
      <group position={[3.75, 3.95, -0.15]}>
        <mesh scale={[3.4, 1.45, 4.0]} castShadow={castShadows} receiveShadow>
          <dodecahedronGeometry args={[1.0, 1]} />
          <meshStandardMaterial
            color="#557d6e"
            emissive="#1a423d"
            emissiveIntensity={0.28}
            roughness={0.92}
            flatShading
          />
        </mesh>
        <mesh position={[-1.1, -0.55, -1.65]} scale={[2.1, 1.15, 2.2]} castShadow={castShadows}>
          <dodecahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial
            color="#628880"
            emissive="#1e4a47"
            emissiveIntensity={0.32}
            roughness={0.9}
            flatShading
          />
        </mesh>
        <mesh position={[-1.0, -0.5, 1.75]} scale={[2.0, 1.1, 2.2]} castShadow={castShadows}>
          <dodecahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial
            color="#5f867f"
            emissive="#1e4a47"
            emissiveIntensity={0.32}
            roughness={0.9}
            flatShading
          />
        </mesh>
        {/* Lush hillside pine & moss bushes growing naturally atop the rear cavern ridge */}
        <SafeGLTFModel
          url={MODEL_PATHS.nature.treePineTallA}
          position={[0.6, 1.05, -0.7]}
          rotation={[0, 0.6, 0]}
          scale={2.45}
          foliageTint="#2e7d5a"
          barkTint="#523f2f"
          castShadow={castShadows}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.bushDetailed}
          position={[-0.9, 0.95, 1.1]}
          scale={2.2}
          foliageTint="#3e9468"
          castShadow={false}
        />
      </group>

      {/* Hanging sculpted stalactites & emerald cave vines descending from the arch mouth */}
      {[
        [-0.85, 4.15, -1.35, 0.25, 1.25],
        [-0.45, 4.38, 0.75, 0.26, 1.35],
        [1.35, 4.42, -1.0, 0.25, 1.3],
        [1.45, 4.28, 1.15, 0.23, 1.15],
      ].map(([sx, sy, sz, rad, len], idx) => (
        <mesh
          key={`cave-stalactite-${idx}`}
          position={[sx!, sy!, sz!]}
          rotation={[Math.PI, idx * 0.7, 0]}
          castShadow={false}
        >
          <coneGeometry args={[rad!, len!, 5]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#749992" : "#688d88"}
            emissive="#245956"
            emissiveIntensity={0.42}
            roughness={0.85}
            flatShading
          />
        </mesh>
      ))}

      {/* Broad Quaternius boulders forming the waterfall spillway ledge & organic spring-pool rim */}
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockBoulderMoss}
        position={[3.6, 3.1, 1.65]}
        rotation={[0.08, -0.5, 0.12]}
        scale={[0.42, 0.38, 0.4]}
        materialOverrides={CAVE_BOULDER_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockBoulderMoss}
        position={[-3.3, -0.15, -3.7]}
        rotation={[0, 0.7, 0]}
        scale={[0.38, 0.42, 0.36]}
        materialOverrides={CAVE_BOULDER_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockBoulderMoss}
        position={[-2.9, -0.15, 4.4]}
        rotation={[0, -1.2, 0]}
        scale={[0.42, 0.46, 0.38]}
        materialOverrides={CAVE_BOULDER_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.rockBoulderMoss}
        position={[-0.6, -0.22, 4.35]}
        rotation={[0, 0.4, 0]}
        scale={[0.28, 0.25, 0.28]}
        materialOverrides={CAVE_BOULDER_OVERRIDES}
        castShadow={false}
        receiveShadow
      />

      {/* Draped Quaternius Weeping Willow framing the southern grotto approach */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.willowTree}
        position={[-5.4, -0.12, 6.2]}
        rotation={[0, 2.1, 0]}
        scale={2.45}
        foliageTint="#39997b"
        barkTint="#5e4736"
        collider={{ shape: "cylinder", radius: 0.3, halfHeight: 1.5 }}
        castShadow={castShadows}
      />

      {/* Cascading animated GLSL waterfall pouring from the crag spillway into the spring pool */}
      <MosslightWaterfall position={[3.15, 0.05, 1.5]} />

      {/* Organic animated bioluminescent spring pool with concentric splash ripples & caustics */}
      <MosslightSpringPool position={[0.45, 0.08, 1.05]} />

      {/* Mossy dry stepping flagstones guiding the traveler from the trail into the sanctuary */}
      {[
        [-3.2, 0.05, -0.45, 1.15, 0.85, 0.2],
        [-1.8, 0.07, -0.55, 1.05, 0.82, -0.15],
        [-0.35, 0.09, -0.65, 1.1, 0.88, 0.12],
      ].map(([fx, fy, fz, fw, fd, rotY], idx) => (
        <mesh
          key={`cave-step-${idx}`}
          position={[fx!, fy!, fz!]}
          rotation={[0, rotY!, 0]}
          castShadow={false}
          receiveShadow
        >
          <cylinderGeometry args={[fw! * 0.56, fd! * 0.62, 0.14, 7]} />
          <meshStandardMaterial color="#67867c" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Curated CC0 iPoly3D faceted multi-shard bioluminescent crystal clusters */}
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalClusterA}
        position={[-2.15, 0.02, -3.0]}
        rotation={[0.08, 0.6, 0.12]}
        scale={0.23}
        materialOverrides={CAVE_CRYSTAL_CYAN_OVERRIDES}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalClusterB}
        position={[-1.85, 0.02, 3.6]}
        rotation={[-0.08, 1.4, -0.1]}
        scale={0.24}
        materialOverrides={CAVE_CRYSTAL_MINT_OVERRIDES}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalClusterA}
        position={[3.15, 0.1, -2.55]}
        rotation={[0.14, -0.8, -0.12]}
        scale={0.26}
        materialOverrides={CAVE_CRYSTAL_CYAN_OVERRIDES}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.crystalClusterB}
        position={[3.4, 0.12, 3.15]}
        rotation={[-0.12, -1.9, 0.1]}
        scale={0.24}
        materialOverrides={CAVE_CRYSTAL_CYAN_OVERRIDES}
        castShadow={false}
      />

      {/* Bioluminescent mushroom groves & lush mossy cave-mouth ferns */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanTall}
        position={[-2.45, 0, -1.95]}
        scale={4.2}
        tint="#6bf5e1"
        emissive="#3ee0cd"
        emissiveIntensity={1.1}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomRedGroup}
        position={[2.1, 0, 3.1]}
        scale={4.0}
        tint="#7df2c8"
        emissive="#42d9b8"
        emissiveIntensity={1.0}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanGroup}
        position={[-1.4, 0, 3.15]}
        scale={3.6}
        tint="#f2d488"
        emissive="#e5b961"
        emissiveIntensity={0.85}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.mushroomTanTall}
        position={[2.35, 0, -2.95]}
        scale={4.6}
        tint="#5eead4"
        emissive="#2dd4bf"
        emissiveIntensity={1.15}
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.fernShort}
        position={[-3.6, 0, -2.1]}
        scale={2.8}
        foliageTint="#3e9c74"
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.fernShort}
        position={[-3.3, 0, 3.2]}
        scale={2.6}
        foliageTint="#3e9c74"
        castShadow={false}
      />

      {/* Warm amber explorer's threshold lantern creating warm-gold vs cool-bioluminescent contrast */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[-4.05, 0, -2.15]}
        scale={2.05}
        emissive="#f6cf7c"
        emissiveIntensity={1.15}
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.5 }}
        castShadow={castShadows}
      />

      {/* Centerpiece: Quaternius Carved Spiral-Rune Monolith (Luminous Cave Mural at [31.5, y, 3.2]) */}
      <GlowingRuneFloor
        position={[1.5, 0.1, -0.8]}
        radius={1.95}
        color="#56f5e3"
        intensity={1.35}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.cave.magicRuneStone}
        position={[1.5, 1.32, -0.8]}
        rotation={[0, -1.25, 0]}
        scale={1.68}
        materialOverrides={CAVE_MONOLITH_OVERRIDES}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Single balanced cavern light illuminating both the vaulted arch rim and interior sanctuary */}
      <pointLight
        position={[1.05, 2.5, -0.35]}
        color="#58f2e0"
        intensity={8.6}
        distance={24}
        decay={2}
      />
    </group>
  );
}

function RootboundGateLandmark({ resonant }: { resonant: boolean }) {
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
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
      <mesh position={[-3.3, 2.8, 0.4]} rotation={[0.1, 0.2, -0.35]} castShadow={castShadows}>
        <cylinderGeometry args={[0.25, 0.65, 6.2, 6]} />
        <meshStandardMaterial color="#5c4635" roughness={0.92} flatShading />
      </mesh>
      <mesh position={[3.3, 2.8, 0.4]} rotation={[0.1, -0.2, 0.35]} castShadow={castShadows}>
        <cylinderGeometry args={[0.25, 0.65, 6.2, 6]} />
        <meshStandardMaterial color="#5c4635" roughness={0.92} flatShading />
      </mesh>
      {[-1.5, -0.4, 0.8, 1.8].map((vx, i) => (
        <mesh key={`gate-vine-${i}`} position={[vx, 4.45 - (i % 2) * 0.25, 0.55]}>
          <coneGeometry args={[0.14, 1.35 + (i % 2) * 0.4, 5]} />
          <meshStandardMaterial color="#3c7d58" roughness={0.85} flatShading />
        </mesh>
      ))}

      {/* Sculpted Hero Ancient Woodland Trees framing the northern return gate */}
      <AncientForestTree position={[-7.6, -0.2, 1.6]} scale={1.15} rotationY={0.4} variant="deep" />
      <AncientForestTree position={[7.6, -0.2, 1.6]} scale={1.15} rotationY={-0.6} variant="deep" />

      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumnDamaged}
        position={[5.4, 0, 2.5]}
        scale={3.1}
        tint="#89a69b"
        collider={{ shape: "cylinder", radius: 0.2, halfHeight: 0.5 }}
        castShadow={castShadows}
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
        castShadow={castShadows}
      />
    </group>
  );
}

/**
 * Hidden northwestern glade framed by Kay Lousberg's Cracked Ancient Stone Archway,
 * cradling the half-buried stone colossus head, fallen columns & violet wildflowers.
 */
function SunkenColossusGlade() {
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
  const y = getTerrainHeight("region.verdant_hollow", -19, -24);

  return (
    <group position={[-19, y, -24]}>
      <SafeGLTFModel
        url={MODEL_PATHS.nature.pathStoneCircle}
        position={[0, 0.03, 0]}
        scale={[4.8, 1.0, 4.8]}
        tint="#6d877f"
        castShadow={false}
      />
      {/* Cracked ancient stone archway framing the secret glade entrance */}
      <group position={[4.2, -0.1, 3.6]} rotation={[0, 0.72, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.5, 2.4, 0.5]} position={[-2.2, 2.4, 0]} />
          <CuboidCollider args={[0.5, 2.4, 0.5]} position={[2.2, 2.4, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ancientRuinArch}
          scale={1.25}
          tint="#89a69d"
          castShadow={castShadows}
        />
      </group>
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueHead}
        position={[0, -0.35, 0]}
        rotation={[0.12, 0.72, -0.08]}
        scale={5.2}
        tint="#7ea095"
        collider={{ shape: "ball", radius: 0.4 }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumn}
        position={[-3.6, 0, -1.6]}
        rotation={[0, 0.3, 0]}
        scale={3.6}
        tint="#7b9990"
        collider={{ shape: "cylinder", radius: 0.18, halfHeight: 0.52 }}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueColumnDamaged}
        position={[3.4, 0, 1.8]}
        rotation={[0, -0.5, 0]}
        scale={3.4}
        tint="#7b9990"
        collider={{ shape: "cylinder", radius: 0.18, halfHeight: 0.42 }}
        castShadow={castShadows}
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
        intensity={2.8}
        distance={12}
        decay={2}
      />
    </group>
  );
}

/**
 * Silent Ridge Belltower on the northeastern overlook:
 * Replaces the old broken floating 3-part castle stack with a cohesive single-mesh
 * CC0 Quaternius Bell Tower (slate stonework, silent golden bell, teal shingle roof)
 * framed by Kay Lousberg's Cracked Ancient Archway and mossy ridge ruins.
 */
function SilentRidgeBelltower() {
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
  const y = getTerrainHeight("region.verdant_hollow", 38, -32);

  return (
    <group position={[38, y, -32]} rotation={[0, -0.58, 0]}>
      {/* Leveled mossy stone ridge foundation plinth */}
      <mesh position={[0, -0.25, 0]} castShadow={castShadows} receiveShadow>
        <cylinderGeometry args={[4.4, 5.2, 0.9, 8]} />
        <meshStandardMaterial color="#586d67" roughness={0.92} flatShading />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[2.55, 5.8, 2.75]} position={[0, 5.8, 0]} />
      </RigidBody>

      {/* Single-mesh CC0 Quaternius Bell Tower (zero floating roof gaps!) */}
      <SafeGLTFModel
        url={MODEL_PATHS.fantasy.bellTower}
        position={[0, 0.12, 0]}
        scale={2.55}
        tint="#d8e6df"
        castShadow={castShadows}
        receiveShadow
      />

      {/* Warm sanctuary beacon glow illuminating the silent golden bell inside the belfry */}
      <pointLight
        position={[0, 7.6, 0.6]}
        color="#ffd98c"
        intensity={6.5}
        distance={18}
        decay={2}
      />

      {/* Kay Lousberg CC0 Ancient Stone Arch framing the ridge overlook approach */}
      <group position={[-0.4, -0.15, 6.2]} rotation={[0, 0.08, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.5, 2.4, 0.5]} position={[-2.2, 2.4, 0]} />
          <CuboidCollider args={[0.5, 2.4, 0.5]} position={[2.2, 2.4, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ancientRuinArch}
          scale={1.3}
          tint="#84a097"
          castShadow={castShadows}
        />
      </group>

      {/* Supporting low weathered ruin wall, lantern & swaying emerald banner */}
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.stoneWallDamaged}
        position={[-4.6, -0.1, 2.6]}
        rotation={[0, 0.7, 0]}
        scale={3.0}
        tint="#799189"
        collider={{ shape: "cuboid", halfExtents: [0.48, 0.45, 0.16] }}
        castShadow={castShadows}
      />
      <SwayingBanner position={[3.8, -0.1, 3.8]} rotationY={-0.3} scale={2.5} />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[-2.8, 0.1, 3.2]}
        scale={2.1}
        emissive="#f4d284"
        emissiveIntensity={0.9}
        collider={{ shape: "cylinder", radius: 0.14, halfHeight: 0.45 }}
        castShadow={castShadows}
      />
    </group>
  );
}

export function VerdantHollowRegion() {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const presetSpec = QUALITY_PRESET_CONFIGS[qualityPreset];
  const castShadows = presetSpec.shadowsEnabled;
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

  const densityMultiplier = presetSpec.foliageDensityMultiplier;

  // Deterministic multi-species instanced woodland canopy, rocks, ferns, flowers, logs & branch pavers
  const foliage = useMemo(() => {
    const oaks: InstanceTransform[] = [];
    const darkOaks: InstanceTransform[] = [];
    const detailedTrees: InstanceTransform[] = [];
    const roundPines: InstanceTransform[] = [];
    const pinesA: InstanceTransform[] = [];
    const pinesB: InstanceTransform[] = [];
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

    const maxAttempts = Math.round(500 * densityMultiplier);

    for (let i = 0; i < maxAttempts; i++) {
      const rx = seededRandom(i * 3.17 + 1);
      const rz = seededRandom(i * 7.31 + 2);
      const rs = seededRandom(i * 11.43 + 3);
      const rot = seededRandom(i * 17.89 + 4) * Math.PI * 2;

      const x = (rx - 0.5) * 108;
      const z = (rz - 0.5) * 108;
      if (!isClearOfLandmarks(x, z)) continue;

      const y = getTerrainHeight("region.verdant_hollow", x, z);
      const nearRim = Math.abs(x) > 38 || Math.abs(z) > 38;

      const bucket = i % 10;
      if (bucket === 0) {
        oaks.push({ position: [x, y - 0.14, z], rotation: [0, rot, 0], scale: 5.2 + rs * 3.0 });
      } else if (bucket === 1) {
        detailedTrees.push({
          position: [x, y - 0.14, z],
          rotation: [0, rot, 0],
          scale: 5.0 + rs * 2.8,
        });
      } else if (bucket === 2) {
        if (nearRim) {
          pinesA.push({
            position: [x, y - 0.14, z],
            rotation: [0, rot, 0],
            scale: 6.4 + rs * 3.4,
          });
        } else {
          roundPines.push({
            position: [x, y - 0.14, z],
            rotation: [0, rot, 0],
            scale: 4.8 + rs * 2.4,
          });
        }
      } else if (bucket === 3) {
        if (nearRim) {
          pinesB.push({
            position: [x, y - 0.14, z],
            rotation: [0, rot, 0],
            scale: 6.0 + rs * 3.0,
          });
        } else {
          darkOaks.push({
            position: [x, y - 0.14, z],
            rotation: [0, rot, 0],
            scale: 4.9 + rs * 2.6,
          });
        }
      } else if (bucket === 4 && rs > 0.35) {
        detailedTrees.push({
          position: [x, y - 0.14, z],
          rotation: [0, rot, 0],
          scale: 5.5 + rs * 2.6,
        });
      } else if (bucket === 5) {
        rocksLarge.push({
          position: [x, y - 0.08, z],
          rotation: [0, rot, 0],
          scale: 2.2 + rs * 3.2,
        });
      } else if (bucket === 6 && nearRim) {
        rocksTall.push({
          position: [x, y - 0.12, z],
          rotation: [0, rot, 0],
          scale: 3.4 + rs * 3.0,
        });
      } else if (bucket === 7 && !nearRim) {
        bushes.push({ position: [x, y - 0.05, z], rotation: [0, rot, 0], scale: 2.4 + rs * 1.9 });
        if (rs > 0.5) {
          flowersYellow.push({
            position: [
              x + 1.0,
              getTerrainHeight("region.verdant_hollow", x + 1.0, z + 0.6),
              z + 0.6,
            ],
            rotation: [0, rot, 0],
            scale: 2.3 + rs * 1.3,
          });
        } else if (rs < 0.4) {
          flowersPurple.push({
            position: [
              x - 1.0,
              getTerrainHeight("region.verdant_hollow", x - 1.0, z + 0.8),
              z + 0.8,
            ],
            rotation: [0, rot, 0],
            scale: 2.3 + rs * 1.3,
          });
        }
      } else if (!nearRim) {
        ferns.push({ position: [x, y - 0.04, z], rotation: [0, rot, 0], scale: 2.9 + rs * 2.2 });
        if (rs > 0.64) {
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

    // Mossy stone pavers along Oldroot Path (avoiding stream crossing and shrine terrace)
    for (let z = 36; z >= -38; z -= 3.8) {
      const streamZ = getVerdantStreamCenterZ(getVerdantPathCenterX(z));
      if (Math.abs(z - streamZ) < 5.2) continue;
      if (Math.abs(z + 18) < 12.5) continue;
      const px = getVerdantPathCenterX(z) + Math.sin(z * 0.7) * 0.7;
      const py = getTerrainHeight("region.verdant_hollow", px, z);
      pathPavers.push({
        position: [px, py - 0.01, z],
        rotation: [0, z * 0.6, 0],
        scale: [2.2, 0.8, 2.0],
      });
    }

    // Subtle stepping-stone branch trails guiding explorers to Hamlet, Mosslight Cave, Colossus & Belltower
    const branchTrails: [[number, number], [number, number], number][] = [
      [[-2.5, 20.5], [-21.5, 9.5], 6], // Crossroads -> Abandoned Hamlet
      [[4.5, 19.5], [23.5, 6.2], 6], // Crossroads -> Mosslight Cave
      [[-5.5, -16.5], [-14.5, -21.5], 4], // Shrine -> Sunken Colossus
      [[8.5, -19.5], [32.0, -29.0], 7], // Shrine -> Silent Ridge Belltower
    ];
    for (const [start, end, steps] of branchTrails) {
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const bx = THREE.MathUtils.lerp(start[0], end[0], t);
        const bz = THREE.MathUtils.lerp(start[1], end[1], t);
        const sz = getVerdantStreamCenterZ(bx);
        if (Math.abs(bz - sz) < 4.5) continue;
        const by = getTerrainHeight("region.verdant_hollow", bx, bz);
        pathPavers.push({
          position: [bx, by - 0.01, bz],
          rotation: [0, s * 1.1, 0],
          scale: [1.9, 0.75, 1.8],
        });
      }
    }

    // Mossy riverbank rocks lining the carved flowing stream naturally
    for (let rx = -22; rx <= 44; rx += 5.5) {
      const sz = getVerdantStreamCenterZ(rx);
      if (Math.abs(rx - getVerdantBridgeCoords().x) < 5.5) continue;
      if (Math.abs(rx + 15.5) < 5.0) continue;
      if (Math.abs(rx - 11.5) < 4.5) continue;
      const side = Math.sin(rx * 1.7) >= 0 ? 1 : -1;
      const bankZ = sz + side * (3.7 + Math.abs(Math.cos(rx)) * 0.9);
      const bankY = getTerrainHeight("region.verdant_hollow", rx, bankZ);
      rocksLarge.push({
        position: [rx, bankY - 0.14, bankZ],
        rotation: [0, rx * 0.8, 0],
        scale: 1.9 + Math.abs(Math.sin(rx * 2.3)) * 1.4,
      });
    }

    return {
      oaks,
      darkOaks,
      detailedTrees,
      roundPines,
      pinesA,
      pinesB,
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
  const archGladeY = getTerrainHeight("region.verdant_hollow", getVerdantPathCenterX(32.5), 32.5);
  const waystoneY = getTerrainHeight("region.verdant_hollow", -4.5, 36.5);
  const signY = getTerrainHeight("region.verdant_hollow", 2.4, 22.0);
  const millY = getTerrainHeight("region.verdant_hollow", -15.5, 6.8);
  const bridge = useMemo(() => getVerdantBridgeCoords(), []);
  const shrineY = getTerrainHeight("region.verdant_hollow", 0, -18);
  const hamletY = getTerrainHeight("region.verdant_hollow", -28, 8);
  const brazierOldrootY = getTerrainHeight("region.verdant_hollow", -3.4, 25.5);
  const brazierHamletY = getTerrainHeight("region.verdant_hollow", -23.2, 11.4);
  const brazierNorthY = getTerrainHeight("region.verdant_hollow", 4.2, -2.8);

  // Riverbank weeping willows framing the carved stream, Watermill pool, River Dock & Bridge
  const riverbankWillows = useMemo<InstanceTransform[]>(() => {
    const spots: [number, number, number, number][] = [
      [-10.2, getVerdantStreamCenterZ(-10.2) - 4.8, 0.2, 2.25], // East of Watermill leaning over stream
      [-21.2, getVerdantStreamCenterZ(-21.2) + 5.8, 3.0, 1.9], // West mill pond willow (clear of Hamlet trail)
      [18.2, getVerdantStreamCenterZ(18.2) + 4.8, 2.9, 2.3], // East of River Dock overhanging canoe cove
      [-2.8, getVerdantStreamCenterZ(-2.8) + 4.9, 3.2, 2.15], // West bank near Oldroot Bridge
      [25.5, getVerdantStreamCenterZ(25.5) - 4.6, 0.4, 2.3], // Upstream curve toward eastern crags
    ];
    return spots.map(([wx, wz, rotY, sc]) => ({
      position: [wx, getTerrainHeight("region.verdant_hollow", wx, wz) - 0.12, wz],
      rotation: [0, rotY, 0],
      scale: sc,
    }));
  }, []);

  // Wooden River Dock anchored just east of the Moored Canoe so the canoe floats cleanly alongside the pier
  const dockStreamZ = getVerdantStreamCenterZ(14.0);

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

      {/* Mood-driven atmospheric lighting with texel-snapped player-following crisp shadows */}
      <ambientLight intensity={mood.ambientIntensity} color={mood.ambientColor} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity]} />
      <FollowSunLight
        sunOffset={mood.sunPosition}
        intensity={mood.sunIntensity}
        color={mood.sunColor}
        shadowExtent={36}
        shadowNear={5}
        shadowFar={150}
      />

      {/* Volumetric canopy sunbeams highlighting key clearings (positioned clear of bridge planks) */}
      <SunbeamShaft
        position={[0, gladeY, 41]}
        height={22}
        radiusTop={1.6}
        radiusBottom={5.2}
        color={mood.sunbeamColor}
        opacity={mood.sunbeamOpacity}
      />
      <SunbeamShaft
        position={[bridge.x + 6.5, 0.2, bridge.z - 5.2]}
        height={24}
        radiusTop={1.3}
        radiusBottom={4.0}
        color={mood.sunbeamColor}
        opacity={mood.sunbeamOpacity * 0.72}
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

      {/* Drifting sunlit pollen + glowing teal motes */}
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
        {/* Sculpted Hero Ancient Woodland Elders framing the glade threshold */}
        <AncientForestTree
          position={[-9.4, -0.2, -3.2]}
          scale={1.15}
          rotationY={0.4}
          variant="sunlit"
        />
        <AncientForestTree
          position={[9.4, -0.2, -3.2]}
          scale={1.15}
          rotationY={-0.7}
          variant="emerald"
        />

        <SafeGLTFModel
          url={MODEL_PATHS.nature.campfireStones}
          position={[4.2, 0, 1.5]}
          scale={2.4}
          collider={{ shape: "cylinder", radius: 0.34, halfHeight: 0.2 }}
          castShadow={castShadows}
        />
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
          castShadow={castShadows}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.logLarge}
          position={[3.2, 0, 3.6]}
          rotation={[0, 0.5, 0]}
          scale={2.4}
          collider={{ shape: "cuboid", halfExtents: [0.32, 0.15, 0.15] }}
          castShadow={castShadows}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.logStackLarge}
          position={[5.2, 0, 0.1]}
          rotation={[0, 0.8, 0]}
          scale={2.3}
          tint="#a8b09c"
          collider={{ shape: "cuboid", halfExtents: [0.32, 0.19, 0.35] }}
          castShadow={castShadows}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.lanternGlass}
          position={[-3.2, 0, -2.5]}
          scale={2.5}
          emissive="#f4d284"
          emissiveIntensity={0.85}
          collider={{ shape: "cylinder", radius: 0.16, halfHeight: 0.45 }}
          castShadow={castShadows}
        />
        <pointLight
          position={[4.2, 1.1, 1.5]}
          color="#ffbe6b"
          intensity={2.8}
          distance={10}
          decay={2}
        />
      </group>

      {/* Kay Lousberg CC0 Ancient Stone Arch welcoming explorers from Arrival Glade onto Oldroot Path */}
      <group
        position={[getVerdantPathCenterX(32.5), archGladeY - 0.15, 32.5]}
        rotation={[0, -0.18, 0]}
      >
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.55, 2.6, 0.55]} position={[-2.5, 2.6, 0]} />
          <CuboidCollider args={[0.55, 2.6, 0.55]} position={[2.5, 2.6, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.ruins.ancientRuinArch}
          scale={1.4}
          tint="#89a89d"
          castShadow={castShadows}
        />
      </group>

      {/* Inspectable Glade Waystone anchored on a mossy stone circle pad */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.pathStoneCircle}
        position={[-4.5, waystoneY + 0.02, 36.5]}
        scale={[2.2, 1.0, 2.2]}
        tint="#769087"
        castShadow={false}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.nature.statueObelisk}
        position={[-4.5, waystoneY, 36.5]}
        rotation={[0, 0.4, 0]}
        scale={3.0}
        tint="#9bc2b2"
        emissive="#58d8b2"
        emissiveIntensity={0.34}
        collider={{ shape: "cylinder", radius: 0.22, halfHeight: 0.65 }}
        castShadow={castShadows}
      />

      {/* ======================== LANDMARK 2: OLDROOT PATH, ARCHED BRIDGE, RIVER DOCK & WATERMILL ======================== */}
      <SafeGLTFModel
        url={MODEL_PATHS.nature.sign}
        position={[2.4, signY, 22.0]}
        rotation={[0, -0.5, 0]}
        scale={3.6}
        tint="#b0aa94"
        collider={{ shape: "cylinder", radius: 0.08, halfHeight: 0.24 }}
        castShadow={castShadows}
      />

      {/* Eastern Riverbank Wooden Pier (Quaternius CC0) extending alongside the Moored Explorer's Canoe */}
      <group position={[14.0, VERDANT_WATER_LEVEL, dockStreamZ - 2.3]} rotation={[0, 0.12, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.35, 0.16, 2.9]} position={[0, 0.42, 0]} />
        </RigidBody>
        <SafeGLTFModel
          url={MODEL_PATHS.fantasy.woodenDock}
          position={[0, -0.78, 0]}
          scale={0.28}
          barkTint="#825b3d"
          castShadow={castShadows}
          receiveShadow
        />
        <SafeGLTFModel
          url={MODEL_PATHS.hamlet.lantern}
          position={[-1.1, 0.55, 2.4]}
          scale={1.65}
          emissive="#f4d284"
          emissiveIntensity={0.95}
          castShadow={castShadows}
        />
        <pointLight
          position={[-1.1, 1.9, 2.4]}
          color="#ffd88a"
          intensity={2.4}
          distance={10}
          decay={2}
        />
      </group>

      {/* Moored Explorer's Canoe & Paddle floating gently beside the wooden pier in open flowing water */}
      <group position={[11.2, VERDANT_WATER_LEVEL + 0.04, 15.6]} rotation={[0.02, 0.45, -0.02]}>
        <SafeGLTFModel
          url={MODEL_PATHS.nature.canoe}
          scale={3.4}
          tint="#b8a68a"
          collider={{ shape: "cuboid", halfExtents: [0.18, 0.14, 0.56] }}
          castShadow={castShadows}
        />
        <SafeGLTFModel
          url={MODEL_PATHS.nature.canoePaddle}
          position={[0.45, 0.22, 0.1]}
          rotation={[0.2, 0.6, 0.5]}
          scale={3.0}
          tint="#bfa98b"
          castShadow={castShadows}
        />
      </group>

      {/* Abandoned Wooden Watermill with paddlewheel dipping into the carved flowing river */}
      <AbandonedWatermill position={[-15.5, millY, 6.8]} rotationY={-Math.PI / 2} />

      {/* Arched Quaternius Timber Footbridge spanning cleanly over open flowing water */}
      <OldrootArchBridge />

      {/* Hero Ancient Woodland Elder overlooking the Oldroot Bridge crossing */}
      <AncientForestTree
        position={[
          bridge.x + 9.2,
          getTerrainHeight("region.verdant_hollow", bridge.x + 9.2, bridge.z - 8.2) - 0.15,
          bridge.z - 8.2,
        ]}
        scale={1.08}
        rotationY={1.1}
        variant="emerald"
      />

      {/* Draped Quaternius Weeping Willows overhanging the continuous flowing stream */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.willowTree}
        instances={riverbankWillows}
        foliageTint="#3e9468"
        barkTint="#634836"
        foliageEmissive="#18422d"
        foliageEmissiveIntensity={0.1}
        colorVariation={0.12}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.28, halfHeight: 1.4 }}
      />

      {/* Floating lily pads anchored cleanly to VERDANT_WATER_LEVEL across the continuous river */}
      {[-19.5, -11.8, -5.2, 8.2, 16.5, 22.8, 30.5].map((lx, i) => (
        <SafeGLTFModel
          key={`lily-${i}`}
          url={MODEL_PATHS.nature.lilyLarge}
          position={[
            lx,
            VERDANT_WATER_LEVEL + 0.02,
            getVerdantStreamCenterZ(lx) + (i % 2 === 0 ? 1.05 : -0.95),
          ]}
          rotation={[0, i * 1.15, 0]}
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
      <SilentRidgeBelltower />

      {/* ======================== INSTANCED FOREST CANOPY, BOULDERS & FLORA (ALL CAST SHADOWS) ======================== */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.treeOak}
        instances={foliage.oaks}
        foliageTint="#469e66"
        barkTint="#75523b"
        foliageEmissive="#1a452b"
        foliageEmissiveIntensity={0.09}
        colorVariation={0.16}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treeDetailed}
        instances={foliage.detailedTrees}
        foliageTint="#52ab6a"
        barkTint="#7c573d"
        foliageEmissive="#1e4d2e"
        foliageEmissiveIntensity={0.1}
        colorVariation={0.18}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.12, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treeOakDark}
        instances={foliage.darkOaks}
        foliageTint="#34845c"
        barkTint="#664734"
        foliageEmissive="#143b29"
        foliageEmissiveIntensity={0.08}
        colorVariation={0.15}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePineRound}
        instances={foliage.roundPines}
        foliageTint="#3c8f64"
        barkTint="#6e4d37"
        foliageEmissive="#163e2a"
        foliageEmissiveIntensity={0.08}
        colorVariation={0.14}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePineTallA}
        instances={foliage.pinesA}
        foliageTint="#2f7d5b"
        barkTint="#634532"
        foliageEmissive="#113325"
        foliageEmissiveIntensity={0.07}
        colorVariation={0.14}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.treePineTallB}
        instances={foliage.pinesB}
        foliageTint="#287054"
        barkTint="#5e412f"
        foliageEmissive="#0f2e22"
        foliageEmissiveIntensity={0.07}
        colorVariation={0.14}
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.11, halfHeight: 0.45 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockLargeA}
        instances={foliage.rocksLarge}
        tint="#7e948c"
        castShadow={castShadows}
        collider={{ shape: "ball", radius: 0.34 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockTallA}
        instances={foliage.rocksTall}
        tint="#677c77"
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.28, halfHeight: 0.55 }}
      />
      {/* Lush undergrowth, bushes, wildflowers, mushrooms, stumps & trail stepping stones */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.bushDetailed}
        instances={foliage.bushes}
        foliageTint="#4ea66a"
        foliageEmissive="#1b422a"
        foliageEmissiveIntensity={0.07}
        colorVariation={0.15}
        castShadow={castShadows}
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
        barkTint="#6e4f38"
        castShadow={castShadows}
        collider={{ shape: "cylinder", radius: 0.24, halfHeight: 0.24 }}
      />
      <InstancedGLTF
        url={MODEL_PATHS.nature.rockSmallFlat}
        instances={foliage.pathPavers}
        tint="#8ea197"
        castShadow={false}
      />

      {/* ======================== MVP CREATURES (INCLUDING ROAMING ROOT GUARDIAN) ======================== */}
      <CreatureSystem />

      {/* ======================== FREE-ROAMING VERDANT HOLLOW WAYFARER NPC ======================== */}
      <NpcSystem regionId="region.verdant_hollow" />
    </group>
  );
}
