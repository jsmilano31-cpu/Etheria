"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { getVerdantBridgeCoords, VERDANT_WATER_LEVEL } from "@/game/environment/terrain";
import { useGameUIStore } from "@/stores/game-ui.store";

/**
 * Arched low-poly timber-and-stone footbridge spanning Verdant Hollow's carved flowing river
 * cleanly along Oldroot Path's direction (with curved left/right guardrails, mossy stone bank
 * abutments, corner lanterns, and smooth 3-segment walkable arch Rapier colliders).
 */
export function OldrootArchBridge() {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const castShadows = qualityPreset !== "low";
  const { x, z, pathYaw } = useMemo(() => getVerdantBridgeCoords(), []);

  // Bridge deck crests at y ≈ +0.68m above world 0 -> +0.86m clear open water above VERDANT_WATER_LEVEL (-0.18m)
  const deckBaseY = VERDANT_WATER_LEVEL + 0.08;

  return (
    <group name="oldroot-arch-bridge" position={[x, deckBaseY, z]} rotation={[0, pathYaw, 0]}>
      {/* Smooth 3-segment arched walkable deck + solid Left/Right railing guardrails */}
      <RigidBody type="fixed" colliders={false}>
        {/* South approach ramp (rising gently north from bank to center span) */}
        <CuboidCollider
          args={[1.95, 0.14, 1.55]}
          position={[0, 0.42, 3.05]}
          rotation={[0.21, 0, 0]}
        />
        {/* Level arched center span over open flowing water */}
        <CuboidCollider args={[1.95, 0.14, 1.7]} position={[0, 0.72, 0]} />
        {/* North exit ramp (descending gently north to bank) */}
        <CuboidCollider
          args={[1.95, 0.14, 1.55]}
          position={[0, 0.42, -3.05]}
          rotation={[-0.21, 0, 0]}
        />
        {/* Left & Right solid timber railing barriers (never across the walking path) */}
        <CuboidCollider args={[0.2, 0.9, 4.35]} position={[-2.05, 1.05, 0]} />
        <CuboidCollider args={[0.2, 0.9, 4.35]} position={[2.05, 1.05, 0]} />
      </RigidBody>

      {/* Sourced CC0 Quaternius Arched Timber Bridge rotated PI/2 so span aligns N-S and rails flank Left/Right */}
      <SafeGLTFModel
        url={MODEL_PATHS.fantasy.archedTimberBridge}
        position={[0, -0.34, 0]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.34, 1.02, 1.54]}
        barkTint="#8a603e"
        tint="#c7b69d"
        castShadow={castShadows}
        receiveShadow
      />

      {/* Mossy stone riverbank masonry abutments embedding both ends solidly into the banks */}
      {[-4.35, 4.35].map((az, idx) => (
        <group key={`abutment-${idx}`} position={[0, -0.22, az]}>
          <mesh position={[0, 0.18, 0]} castShadow={castShadows} receiveShadow>
            <boxGeometry args={[4.5, 0.95, 1.45]} />
            <meshStandardMaterial color="#586d66" roughness={0.92} flatShading />
          </mesh>
          {/* Left & Right carved stone corner piers framing the bridge entry */}
          {[-2.15, 2.15].map((px, pIdx) => (
            <mesh
              key={`pier-${idx}-${pIdx}`}
              position={[px, 0.78, 0]}
              castShadow={castShadows}
              receiveShadow
            >
              <cylinderGeometry args={[0.38, 0.48, 1.15, 6]} />
              <meshStandardMaterial color="#657c74" roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      ))}

      {/* Warm sanctuary lanterns perched cleanly on opposite corner stone piers */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[-2.15, 0.98, 4.35]}
        scale={1.85}
        emissive="#f4d284"
        emissiveIntensity={0.95}
        castShadow={castShadows}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.lantern}
        position={[2.15, 0.98, -4.35]}
        scale={1.85}
        emissive="#f4d284"
        emissiveIntensity={0.95}
        castShadow={castShadows}
      />
      <pointLight
        position={[-2.15, 2.5, 4.35]}
        color="#ffd992"
        intensity={2.6}
        distance={11}
        decay={2}
      />
      <pointLight
        position={[2.15, 2.5, -4.35]}
        color="#ffd992"
        intensity={2.6}
        distance={11}
        decay={2}
      />
    </group>
  );
}
