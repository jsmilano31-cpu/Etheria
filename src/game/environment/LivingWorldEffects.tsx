"use client";

import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { SolidCollider } from "@/game/physics/SolidCollider";
import { useGameUIStore } from "@/stores/game-ui.store";

interface SoaringBirdsProps {
  count?: number;
  center?: [number, number, number];
  radius?: number;
  color?: string;
}

/**
 * Single-draw-call instanced flock of stylized low-poly birds gliding lazily above canopies/spires.
 */
export function SoaringBirds({
  count = 10,
  center = [0, 19, 0],
  radius = 34,
  color = "#ddeae4",
}: SoaringBirdsProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef(new THREE.Object3D());

  const activeCount = qualityPreset === "low" ? Math.max(4, Math.floor(count * 0.5)) : count;

  const birds = useMemo(
    () =>
      Array.from({ length: activeCount }, (_, i) => ({
        angleOffset: (i / activeCount) * Math.PI * 2,
        orbitRadius: radius * (0.55 + ((i * 37) % 10) * 0.06),
        altitudeOffset: ((i * 19) % 7) * 1.15,
        speed: 0.14 + ((i * 13) % 5) * 0.025,
        scale: 0.65 + ((i * 7) % 4) * 0.12,
      })),
    [activeCount, radius],
  );

  // Stylized V-wing bird silhouette geometry (3 triangles, ultra light)
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      // Left wing
      0, 0, 0.35, -0.85, 0.14, -0.2, 0, 0, -0.25,
      // Right wing
      0, 0, 0.35, 0, 0, -0.25, 0.85, 0.14, -0.2,
    ]);
    geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.8,
        side: THREE.DoubleSide,
        flatShading: true,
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
    const dummy = dummyRef.current;

    for (let i = 0; i < birds.length; i++) {
      const b = birds[i]!;
      const angle = b.angleOffset + t * b.speed;
      const x = center[0] + Math.cos(angle) * b.orbitRadius;
      const z = center[2] + Math.sin(angle) * b.orbitRadius;
      const y = center[1] + b.altitudeOffset + Math.sin(t * 1.4 + b.angleOffset) * 0.85;
      const flapScaleY = 0.55 + Math.abs(Math.sin(t * 4.2 + b.angleOffset * 2)) * 1.1;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -angle, Math.sin(t * 1.2 + b.angleOffset) * 0.16);
      dummy.scale.set(b.scale, b.scale * flapScaleY, b.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, birds.length]} frustumCulled={false} />
  );
}

interface SwayingBannerProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

/**
 * Gently swaying CC0 emerald banner mounted on a solid post.
 */
export function SwayingBanner({ position, rotationY = 0, scale = 2.6 }: SwayingBannerProps) {
  const bannerRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!bannerRef.current || reducedMotion) return;
    bannerRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.9 + position[0]) * 0.045;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <SolidCollider spec={{ shape: "cylinder", radius: 0.14, halfHeight: 0.55 }} scale={scale} />
      <group ref={bannerRef}>
        <SafeGLTFModel url={MODEL_PATHS.hamlet.bannerGreen} scale={scale} tint="#7cc2a2" />
      </group>
    </group>
  );
}

interface KindlableBrazierProps {
  position: [number, number, number];
  lit: boolean;
}

/**
 * Interactive ancient brazier with solid stone base collider that ignites with flickering warm flame
 * and point light when kindled with [E].
 */
export function KindlableBrazier({ position, lit }: KindlableBrazierProps) {
  const flameRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");

  useFrame((state) => {
    if (!flameRef.current || !lit || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const flicker = 0.88 + Math.sin(t * 9.5 + position[0]) * 0.16;
    flameRef.current.scale.set(flicker, 1 + Math.cos(t * 7.2) * 0.18, flicker);
    flameRef.current.rotation.y = t * 2.2;
  });

  return (
    <group position={position}>
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.fireBasket}
        scale={2.4}
        tint={lit ? "#c5b59d" : "#7b8a85"}
        emissive={lit ? "#ffae4d" : "#3a4542"}
        emissiveIntensity={lit ? 0.85 : 0.08}
        collider={{ shape: "cylinder", radius: 0.24, halfHeight: 0.45 }}
        castShadow={castShadows}
      />
      {lit ? (
        <group position={[0, 1.48, 0]}>
          <mesh ref={flameRef}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshBasicMaterial color="#ffd27d" />
          </mesh>
          <pointLight color="#ffb95c" intensity={4.8} distance={15} decay={2} />
        </group>
      ) : (
        <mesh position={[0, 1.35, 0]}>
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#3c4744" roughness={0.95} flatShading />
        </mesh>
      )}
    </group>
  );
}

/**
 * Weathered abandoned wooden watermill beside Verdant Hollow's stream with solid building collision
 * and a slowly turning stylized paddle wheel.
 */
export function AbandonedWatermill({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (wheelRef.current) {
      wheelRef.current.rotation.x += Math.min(delta, 0.05) * 0.72;
    }
    if (foamRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 5.2) * 0.12;
      foamRef.current.scale.set(pulse, 0.45, pulse);
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Solid mill structure collider */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.6, 2.2, 2.4]} position={[0, 2.2, 0]} />
      </RigidBody>
      {/* Mossy stone riverbank foundation plinth anchoring the watermill dry above the water */}
      <mesh position={[0, -0.35, 0]} castShadow={castShadows} receiveShadow>
        <boxGeometry args={[3.4, 0.9, 4.6]} />
        <meshStandardMaterial color="#586c66" roughness={0.92} flatShading />
      </mesh>
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.watermill}
        position={[0, 0, 0]}
        scale={2.7}
        tint="#b0bca6"
        castShadow={castShadows}
      />
      {/* Stylized animated wooden waterwheel dipping directly into the flowing stream */}
      <group ref={wheelRef} position={[1.75, 0.88, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={castShadows}>
          <torusGeometry args={[1.28, 0.1, 6, 12]} />
          <meshStandardMaterial color="#6a4e36" roughness={0.9} flatShading />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={`paddle-${i}`}
              position={[0, Math.cos(a) * 1.24, Math.sin(a) * 1.24]}
              rotation={[a, 0, 0]}
              castShadow={castShadows}
            >
              <boxGeometry args={[0.56, 0.08, 0.36]} />
              <meshStandardMaterial color="#7d5e42" roughness={0.88} flatShading />
            </mesh>
          );
        })}
      </group>
      {/* Animated whitewater splash foam churning where paddles enter the river */}
      <mesh ref={foamRef} position={[1.82, -0.38, 0]}>
        <dodecahedronGeometry args={[0.85, 0]} />
        <meshBasicMaterial color="#e0fff6" transparent opacity={0.48} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Single-draw-call instanced falling woodland leaves drifting down through sunlit clearings.
 * Adapts smoothly to lighting mood & quality presets.
 */
export function CanopyLeafDrift({
  count = 44,
  spreadX = 46,
  spreadZ = 46,
  color = "#8de0a8",
}: {
  count?: number;
  spreadX?: number;
  spreadZ?: number;
  color?: string;
}) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef(new THREE.Object3D());

  const activeCount = qualityPreset === "low" ? Math.max(14, Math.floor(count * 0.45)) : count;

  const leaves = useMemo(
    () =>
      Array.from({ length: activeCount }, (_, i) => {
        const s1 = Math.sin(i * 17.31 + 3.1) * 43758.5453;
        const s2 = Math.sin(i * 43.17 + 9.4) * 43758.5453;
        const rx = s1 - Math.floor(s1);
        const rz = s2 - Math.floor(s2);
        return {
          baseX: (rx - 0.5) * spreadX * 2,
          baseZ: (rz - 0.5) * spreadZ * 2,
          phase: (i / activeCount) * Math.PI * 2,
          fallSpeed: 0.48 + ((i * 19) % 7) * 0.08,
          scale: 0.14 + ((i * 11) % 4) * 0.035,
        };
      }),
    [activeCount, spreadX, spreadZ],
  );

  const geo = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.6, 0);
    g.scale(1.1, 0.2, 0.55);
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.72,
        flatShading: true,
      }),
    [color],
  );

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reducedMotion ? 1.2 : state.clock.elapsedTime;
    const dummy = dummyRef.current;

    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i]!;
      const cycle = (((t * leaf.fallSpeed * 0.1 + leaf.phase / (Math.PI * 2)) % 1) + 1) % 1;
      const y = 11.5 - cycle * 10.8;
      const swayX = Math.sin(t * 0.85 + leaf.phase) * 1.4;
      const swayZ = Math.cos(t * 0.72 + leaf.phase * 1.3) * 1.1;

      dummy.position.set(leaf.baseX + swayX, y, leaf.baseZ + swayZ);
      dummy.rotation.set(t * 1.4 + leaf.phase, t * 0.9, Math.sin(t * 1.6 + leaf.phase) * 0.8);
      dummy.scale.setScalar(Math.max(0.001, Math.sin(cycle * Math.PI) * leaf.scale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geo, mat, leaves.length]} frustumCulled={false} />;
}
