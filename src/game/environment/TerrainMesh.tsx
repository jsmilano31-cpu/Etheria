"use client";

import { RigidBody, TrimeshCollider } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import { buildTerrainGeometry } from "@/game/environment/terrain";
import { useGameUIStore } from "@/stores/game-ui.store";
import type { CanonicalRegionId } from "@/types/game";

interface TerrainMeshProps {
  regionId: CanonicalRegionId;
}

export function TerrainMesh({ regionId }: TerrainMeshProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);

  const terrain = useMemo(
    () => buildTerrainGeometry(regionId, qualityPreset),
    [regionId, qualityPreset],
  );

  useEffect(() => {
    return () => {
      terrain.geometry.dispose();
    };
  }, [terrain]);

  return (
    <RigidBody type="fixed" colliders={false} name={`terrain-${regionId}`}>
      <TrimeshCollider args={[terrain.colliderVertices, terrain.colliderIndices]} />
      <mesh geometry={terrain.geometry} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.92} metalness={0.04} flatShading />
      </mesh>
    </RigidBody>
  );
}
