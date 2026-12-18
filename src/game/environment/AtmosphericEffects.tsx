"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGameUIStore } from "@/stores/game-ui.store";

interface FloatingMotesProps {
  count?: number;
  spreadX: number;
  spreadZ: number;
  minY: number;
  maxY: number;
  color: string;
  size?: number;
}

/**
 * Lightweight instanced drifting magical fireflies / starlight motes.
 * Single draw call; scales cleanly with graphics quality and reduced-motion settings.
 */
export function FloatingMotes({
  count = 64,
  spreadX,
  spreadZ,
  minY,
  maxY,
  color,
  size = 0.09,
}: FloatingMotesProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const effectiveCount =
    qualityPreset === "low"
      ? Math.max(12, Math.floor(count * 0.35))
      : qualityPreset === "medium"
        ? Math.floor(count * 0.7)
        : count;

  const seeds = useMemo(() => {
    const arr: { x: number; y: number; z: number; phase: number; speed: number; scale: number }[] =
      [];
    for (let i = 0; i < effectiveCount; i++) {
      const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.618) * 43758.5453;
      const s3 = Math.sin(i * 39.425 + 9.21) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr.push({
        x: (r1 - 0.5) * 2 * spreadX,
        y: minY + r2 * (maxY - minY),
        z: (r3 - 0.5) * 2 * spreadZ,
        phase: r1 * Math.PI * 2,
        speed: 0.35 + r2 * 0.65,
        scale: 0.6 + r3 * 0.85,
      });
    }
    return arr;
  }, [effectiveCount, spreadX, spreadZ, minY, maxY]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.OctahedronGeometry(size, 0), [size]);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    [color],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]!;
      const bobY = Math.sin(t * s.speed + s.phase) * 0.65;
      const driftX = Math.cos(t * s.speed * 0.6 + s.phase) * 0.45;
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.1 + s.phase);
      dummy.position.set(s.x + driftX, s.y + bobY, s.z);
      dummy.rotation.set(t * 0.6 + s.phase, t * 0.9, 0);
      dummy.scale.setScalar(s.scale * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, seeds.length]} frustumCulled={false} />
  );
}
