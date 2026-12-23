"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { InstancedGLTF, type InstanceTransform } from "@/game/assets/InstancedGLTF";
import { generateNexusFlagstones, generateNexusInlays } from "@/game/environment/nexusPathways";
import { getTerrainHeight } from "@/game/environment/terrain";

/**
 * Builds a subtly beveled stylized low-poly stone paver geometry with its top flush near +0.04
 * and solid base sunk downward so flagstones embed organically into hills without floating.
 */
function createBeveledPaverGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Slight inward taper on top face for crisp low-poly chiseled bevel edges
    if (y > 0) {
      pos.setXYZ(i, x * 0.9, y, z * 0.9);
    }
  }
  // Shift geometry downward so center pivot sits near the upper surface (base embeds cleanly)
  geo.translate(0, -0.35, 0);
  const faceted = geo.toNonIndexed();
  faceted.computeVertexNormals();
  geo.dispose();
  return faceted;
}

/**
 * Complete ground-hugging stylized low-poly stone & conduit pathway network for The Nexus:
 * - Circular Ring Promenade encircling the World Tree dais base
 * - 4 flush terrain-hugging slope climbs onto the World Tree terrace (replacing broken stairs)
 * - 8 radiant stone & realm-colored conduit pathways to all 4 Portals + 4 Landmarks
 * - Carved CC0 stone threshold medallions framing Arrival Terrace and sealed portal gates
 */
export function NexusPathwayNetwork({ awakened }: { awakened: boolean }) {
  const stonesRef = useRef<THREE.InstancedMesh>(null);
  const inlaysRef = useRef<THREE.InstancedMesh>(null);

  const sampleHeight = useMemo(
    () => (x: number, z: number) => getTerrainHeight("region.nexus", x, z),
    [],
  );

  const flagstones = useMemo(() => generateNexusFlagstones(sampleHeight), [sampleHeight]);
  const inlays = useMemo(() => generateNexusInlays(sampleHeight), [sampleHeight]);

  const stoneGeo = useMemo(() => createBeveledPaverGeometry(), []);
  const inlayGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => {
      stoneGeo.dispose();
      inlayGeo.dispose();
    };
  }, [stoneGeo, inlayGeo]);

  // Populate instanced flagstones with terrain-normal alignment & subtle per-slab slate tone
  useEffect(() => {
    const mesh = stonesRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < flagstones.length; i++) {
      const s = flagstones[i]!;
      dummy.position.set(s.position[0], s.position[1], s.position[2]);
      dummy.quaternion.set(s.quaternion[0], s.quaternion[1], s.quaternion[2], s.quaternion[3]);
      dummy.scale.set(s.scale[0], s.scale[1], s.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(s.tintHex);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [flagstones]);

  // Populate instanced recessed glowing conduit inlays colored by destination realm
  useEffect(() => {
    const mesh = inlaysRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < inlays.length; i++) {
      const item = inlays[i]!;
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      dummy.quaternion.set(
        item.quaternion[0],
        item.quaternion[1],
        item.quaternion[2],
        item.quaternion[3],
      );
      dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      color.set(item.colorHex);
      if (!item.isActive) {
        // Dormant sealed portal routes glow subtly dimmer until unlocked in future regions
        color.multiplyScalar(awakened ? 0.62 : 0.44);
      } else if (awakened) {
        color.multiplyScalar(1.22);
      }
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [inlays, awakened]);

  // Ground-flush CC0 carved stone circle medallions at Arrival Terrace and sealed portal gates
  const medallions = useMemo<InstanceTransform[]>(() => {
    const coords: [number, number, number][] = [
      [0, 16.2, 3.8], // Arrival Terrace spawn pad
      [11.4, -10.5, 3.1], // Aether Peaks gate threshold
      [15.6, -2.6, 3.1], // Solmara gate threshold
      [-15.6, -2.6, 3.1], // Nymora gate threshold
    ];
    return coords.map(([x, z, s], idx) => ({
      position: [x, getTerrainHeight("region.nexus", x, z) + 0.03, z],
      rotation: [0, idx * 0.7, 0],
      scale: [s, 1.0, s],
    }));
  }, []);

  return (
    <group name="nexus-pathway-network">
      {/* 1. Ground-hugging beveled sanctuary flagstones (1 draw call) */}
      <instancedMesh
        ref={stonesRef}
        args={[stoneGeo, undefined, flagstones.length]}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.86} metalness={0.08} flatShading />
      </instancedMesh>

      {/* 2. Recessed realm-colored conduit rune inlays (1 draw call) */}
      <instancedMesh
        ref={inlaysRef}
        args={[inlayGeo, undefined, inlays.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          emissive={awakened ? "#52d9b4" : "#bfa36a"}
          emissiveIntensity={awakened ? 1.15 : 0.62}
          roughness={0.3}
          flatShading
        />
      </instancedMesh>

      {/* 3. Threshold carved stone circles (1 instanced GLB batch) */}
      <InstancedGLTF
        url={MODEL_PATHS.nature.pathStoneCircle}
        instances={medallions}
        tint="#6d8c85"
        castShadow={false}
        receiveShadow
      />
    </group>
  );
}
