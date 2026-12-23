"use client";

import { CylinderCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGameUIStore } from "@/stores/game-ui.store";

interface AncientForestTreeProps {
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  variant?: "emerald" | "sunlit" | "deep";
  hasVines?: boolean;
}

const CANOPY_PALETTES = {
  emerald: { low: "#246646", mid: "#338759", high: "#4da86d" },
  sunlit: { low: "#2c7349", mid: "#42995d", high: "#66ba71" },
  deep: { low: "#1d5744", mid: "#2a7558", high: "#3e946e" },
} as const;

/**
 * Sculpted stylized low-poly Hero Woodland Elder tree with a fluted warm-cedar trunk,
 * 5 sweeping gnarled buttress roots hugging the terrain, arched primary boughs,
 * multi-tiered faceted sunlit-emerald canopy crowns, hanging moss vines, and crisp shadows.
 */
export function AncientForestTree({
  position,
  scale = 1,
  rotationY = 0,
  variant = "emerald",
  hasVines = true,
}: AncientForestTreeProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const castShadows = qualityPreset !== "low";
  const palette = CANOPY_PALETTES[variant];

  const trunkGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.42, 0.88, 5.4, 7, 5);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = (y + 2.7) / 5.4;
      const angle = Math.atan2(z, x);
      const flute = 1 + Math.cos(angle * 5 + t * 1.8) * (0.14 * (1 - t * 0.5));
      const swayX = Math.sin(t * Math.PI) * 0.16;
      pos.setXYZ(i, x * flute + swayX, y + 2.7, z * flute);
    }
    const faceted = geo.toNonIndexed();
    faceted.computeVertexNormals();
    geo.dispose();
    return faceted;
  }, []);

  const crownGeo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = 0.88 + Math.sin(vx * 3.4 + vz * 2.9) * 0.14;
      pos.setXYZ(i, vx * n, vy * (vy > 0 ? 0.85 : 0.62) * n, vz * n);
    }
    const faceted = g.toNonIndexed();
    faceted.computeVertexNormals();
    g.dispose();
    return faceted;
  }, []);

  useEffect(() => {
    return () => {
      trunkGeo.dispose();
      crownGeo.dispose();
    };
  }, [trunkGeo, crownGeo]);

  const boughs: {
    angle: number;
    reach: number;
    y: number;
    crownScale: [number, number, number];
  }[] = [
    { angle: 0.2, reach: 2.35, y: 5.1, crownScale: [2.35, 1.55, 2.25] },
    { angle: 1.45, reach: 2.6, y: 5.55, crownScale: [2.5, 1.6, 2.4] },
    { angle: 2.75, reach: 2.2, y: 4.95, crownScale: [2.15, 1.4, 2.15] },
    { angle: 4.05, reach: 2.5, y: 5.35, crownScale: [2.4, 1.55, 2.3] },
    { angle: 5.3, reach: 2.15, y: 5.2, crownScale: [2.1, 1.45, 2.1] },
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Solid non-walkthrough trunk collider */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[2.6 * scale, 0.82 * scale]} position={[0, 2.6 * scale, 0]} />
      </RigidBody>

      <group scale={scale}>
        {/* Fluted warm cedar trunk */}
        <mesh geometry={trunkGeo} castShadow={castShadows} receiveShadow>
          <meshStandardMaterial color="#6e4d37" roughness={0.9} flatShading />
        </mesh>

        {/* Five gnarled buttress roots plunging organically into the forest floor */}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2 + 0.3;
          return (
            <mesh
              key={`elder-root-${i}`}
              position={[Math.cos(a) * 1.05, 0.55, Math.sin(a) * 1.05]}
              rotation={[Math.sin(a) * 0.68, -a, -Math.cos(a) * 0.68]}
              castShadow={castShadows}
              receiveShadow
            >
              <cylinderGeometry args={[0.18, 0.42, 2.2, 5]} />
              <meshStandardMaterial color="#5c4230" roughness={0.92} flatShading />
            </mesh>
          );
        })}

        {/* Arched primary boughs & stratified emerald umbrella canopy */}
        {boughs.map((b, i) => {
          const bx = Math.cos(b.angle) * b.reach;
          const bz = Math.sin(b.angle) * b.reach;
          return (
            <group key={`elder-bough-${i}`}>
              <mesh
                position={[bx * 0.48, b.y - 0.55, bz * 0.48]}
                rotation={[Math.sin(b.angle) * 0.62, -b.angle, -Math.cos(b.angle) * 0.62]}
                castShadow={castShadows}
              >
                <cylinderGeometry args={[0.14, 0.28, b.reach * 1.05, 5]} />
                <meshStandardMaterial color="#684a36" roughness={0.9} flatShading />
              </mesh>
              <mesh
                geometry={crownGeo}
                position={[bx, b.y + 0.45, bz]}
                scale={b.crownScale}
                rotation={[0.08, b.angle, 0.05]}
                castShadow={castShadows}
                receiveShadow
              >
                <meshStandardMaterial
                  color={i % 2 === 0 ? palette.mid : palette.low}
                  emissive={palette.low}
                  emissiveIntensity={0.09}
                  roughness={0.82}
                  flatShading
                />
              </mesh>
            </group>
          );
        })}

        {/* Sunlit upper crown dome */}
        <mesh
          geometry={crownGeo}
          position={[0.1, 7.15, -0.05]}
          scale={[3.15, 2.1, 3.05]}
          castShadow={castShadows}
          receiveShadow
        >
          <meshStandardMaterial
            color={palette.high}
            emissive={palette.mid}
            emissiveIntensity={0.1}
            roughness={0.78}
            flatShading
          />
        </mesh>

        {/* Hanging woodland moss vines */}
        {hasVines
          ? [0, 1, 2, 3].map((v) => {
              const va = (v / 4) * Math.PI * 2 + 0.65;
              const vr = 2.15 + (v % 2) * 0.4;
              return (
                <mesh
                  key={`elder-vine-${v}`}
                  position={[Math.cos(va) * vr, 4.15 - (v % 2) * 0.25, Math.sin(va) * vr]}
                >
                  <coneGeometry args={[0.11, 1.35 + (v % 2) * 0.35, 4]} />
                  <meshStandardMaterial color="#45915e" roughness={0.85} flatShading />
                </mesh>
              );
            })
          : null}
      </group>
    </group>
  );
}
