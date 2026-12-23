"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";

export interface FairyFlightSample {
  position: [number, number, number];
  yaw: number;
  bankZ: number;
  curiousBlend: number;
}

/**
 * Pure deterministic flight trajectory for the Ethereal World Tree Fairy Sprite.
 * Orbits and weaves organically around the World Tree boughs (staying outside trunk r >= 2.8m),
 * and gently swoops down toward eye level when a traveler walks onto the dais.
 */
export function sampleFairyFlightState(
  time: number,
  playerPos: [number, number, number],
  awakened: boolean,
): FairyFlightSample {
  const speed = awakened ? 0.56 : 0.42;
  const t = time * speed;

  // Base 3D Lissajous / figure-8 orbital weave around the World Tree
  const orbitRadius = 5.4 + Math.sin(t * 1.35) * 2.1 + Math.cos(t * 0.65) * 0.7;
  const baseAngle = t * 0.92 + Math.sin(t * 0.45) * 0.6;
  const orbitX = Math.cos(baseAngle) * orbitRadius;
  const orbitZ = Math.sin(baseAngle) * orbitRadius;
  const orbitY = 3.6 + Math.sin(t * 1.7) * 1.85 + Math.cos(t * 0.85) * 0.55;

  // Curious greeting blend when traveler approaches the World Tree dais (r < 9.5m)
  const playerDistToTree = Math.hypot(playerPos[0], playerPos[2]);
  const curiosityCycle = 0.5 + 0.5 * Math.sin(time * 0.34);
  const curiousBlend =
    playerDistToTree < 9.5
      ? THREE.MathUtils.clamp((1 - playerDistToTree / 9.5) * 1.2, 0, 1) *
        (0.45 + 0.55 * curiosityCycle)
      : 0;

  // Playful hover circle around the traveler at comfortable eye level
  const greetAngle = time * 1.15;
  const greetX = playerPos[0] + Math.cos(greetAngle) * 2.25;
  const greetZ = playerPos[2] + Math.sin(greetAngle) * 2.25;
  const greetY = Math.max(1.5, playerPos[1] + 0.95 + Math.sin(time * 3.1) * 0.28);

  let x = THREE.MathUtils.lerp(orbitX, greetX, curiousBlend);
  let y = THREE.MathUtils.lerp(orbitY, greetY, curiousBlend);
  let z = THREE.MathUtils.lerp(orbitZ, greetZ, curiousBlend);

  // Enforce safe clearance outside the solid World Tree trunk (r >= 2.85m)
  const r = Math.hypot(x, z);
  if (r < 2.85) {
    const push = 2.85 / Math.max(0.01, r);
    x *= push;
    z *= push;
  }
  y = Math.max(1.45, y);

  // Finite-difference heading for natural banking and facing direction
  const eps = 0.08;
  const tNext = (time + eps) * speed;
  const nextR = 5.4 + Math.sin(tNext * 1.35) * 2.1 + Math.cos(tNext * 0.65) * 0.7;
  const nextA = tNext * 0.92 + Math.sin(tNext * 0.45) * 0.6;
  const nx = THREE.MathUtils.lerp(
    Math.cos(nextA) * nextR,
    playerPos[0] + Math.cos((time + eps) * 1.15) * 2.25,
    curiousBlend,
  );
  const nz = THREE.MathUtils.lerp(
    Math.sin(nextA) * nextR,
    playerPos[2] + Math.sin((time + eps) * 1.15) * 2.25,
    curiousBlend,
  );

  const vx = nx - x;
  const vz = nz - z;
  const yaw = Math.atan2(vx, vz);
  const bankZ = THREE.MathUtils.clamp(-Math.sin(t * 1.35) * 0.22, -0.28, 0.28);

  return {
    position: [x, y, z],
    yaw,
    bankZ,
    curiousBlend,
  };
}

function createWingGeometry(upper: boolean): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  if (upper) {
    // Sweeping sculpted upper gossamer forewing
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.14, 0.24, 0.42, 0.42, 0.62, 0.34);
    shape.bezierCurveTo(0.7, 0.22, 0.56, 0.02, 0.34, -0.06);
    shape.bezierCurveTo(0.18, -0.1, 0.06, -0.05, 0, 0);
  } else {
    // Delicate tapered lower hindwing
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.12, -0.04, 0.36, -0.14, 0.44, -0.34);
    shape.bezierCurveTo(0.36, -0.44, 0.16, -0.36, 0.06, -0.18);
    shape.bezierCurveTo(0.02, -0.1, 0, -0.04, 0, 0);
  }
  return new THREE.ShapeGeometry(shape, 5);
}

const TRAIL_COUNT = 24;

/**
 * Sculpted, wing-animated, stardust-trailing Ethereal Fairy Sprite that floats and roams
 * playfully around The World Tree in The Nexus.
 */
export function WorldTreeFairy({
  awakened,
  shrineAwakened,
}: {
  awakened: boolean;
  shrineAwakened: boolean;
}) {
  const fairyRef = useRef<THREE.Group>(null);
  const leftUpperWingRef = useRef<THREE.Mesh>(null);
  const rightUpperWingRef = useRef<THREE.Mesh>(null);
  const leftLowerWingRef = useRef<THREE.Mesh>(null);
  const rightLowerWingRef = useRef<THREE.Mesh>(null);
  const ribbonRef = useRef<THREE.Group>(null);
  const wispARef = useRef<THREE.Mesh>(null);
  const wispBRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.InstancedMesh>(null);
  const trailHistoryRef = useRef<THREE.Vector3[]>(
    Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector3(5.2, 3.6, 0)),
  );
  const trailTimerRef = useRef(0);
  const dummyRef = useRef(new THREE.Object3D());

  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const isRadiant = awakened || shrineAwakened;

  const upperWingGeo = useMemo(() => createWingGeometry(true), []);
  const lowerWingGeo = useMemo(() => createWingGeometry(false), []);
  const sparkleGeo = useMemo(() => new THREE.OctahedronGeometry(0.075, 0), []);
  const sparkleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isRadiant ? "#96ffe4" : "#f7e1a0",
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    [isRadiant],
  );

  useEffect(() => {
    return () => {
      upperWingGeo.dispose();
      lowerWingGeo.dispose();
      sparkleGeo.dispose();
      sparkleMat.dispose();
    };
  }, [upperWingGeo, lowerWingGeo, sparkleGeo, sparkleMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 1.8 : state.clock.elapsedTime;

    const flight = sampleFairyFlightState(
      t,
      [playerRuntimeRef.x, playerRuntimeRef.y, playerRuntimeRef.z],
      isRadiant,
    );

    if (fairyRef.current) {
      const targetPos = new THREE.Vector3(
        flight.position[0],
        flight.position[1],
        flight.position[2],
      );
      fairyRef.current.position.lerp(targetPos, reducedMotion ? 1 : Math.min(1, dt * 4.5));

      // Shortest-angle smooth yaw turning
      let diff = ((flight.yaw - fairyRef.current.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      fairyRef.current.rotation.y += diff * (reducedMotion ? 1 : Math.min(1, dt * 5));
      fairyRef.current.rotation.z = THREE.MathUtils.lerp(
        fairyRef.current.rotation.z,
        flight.bankZ,
        Math.min(1, dt * 4),
      );
      fairyRef.current.rotation.x = 0.14 + Math.sin(t * 2.6) * 0.06;
    }

    // Articulated 4-wing rapid gossamer flutter with upper/lower phase lag
    const flapUpper = reducedMotion ? 0.35 : Math.sin(t * 15.5) * 0.68;
    const flapLower = reducedMotion ? 0.25 : Math.sin(t * 15.5 - 0.65) * 0.54;
    if (leftUpperWingRef.current) leftUpperWingRef.current.rotation.y = 0.35 + flapUpper;
    if (rightUpperWingRef.current)
      rightUpperWingRef.current.rotation.y = Math.PI - 0.35 - flapUpper;
    if (leftLowerWingRef.current) leftLowerWingRef.current.rotation.y = 0.28 + flapLower;
    if (rightLowerWingRef.current)
      rightLowerWingRef.current.rotation.y = Math.PI - 0.28 - flapLower;

    if (ribbonRef.current && !reducedMotion) {
      ribbonRef.current.rotation.x = 0.32 + Math.sin(t * 5.2) * 0.14;
    }

    // Companion micro-wisps spiraling delicately around the fairy when awakened
    if (wispARef.current) {
      wispARef.current.position.set(
        Math.cos(t * 3.1) * 0.62,
        0.15 + Math.sin(t * 2.4) * 0.22,
        Math.sin(t * 3.1) * 0.62,
      );
    }
    if (wispBRef.current) {
      wispBRef.current.position.set(
        Math.cos(-t * 2.6 + 2.1) * 0.55,
        -0.12 + Math.cos(t * 2.8) * 0.2,
        Math.sin(-t * 2.6 + 2.1) * 0.55,
      );
    }

    // Update trailing 24-mote fairy-dust ribbon in local World Tree coordinates
    if (trailRef.current && fairyRef.current) {
      trailTimerRef.current += dt;
      if (trailTimerRef.current >= 0.045) {
        trailTimerRef.current = 0;
        const hist = trailHistoryRef.current;
        for (let i = hist.length - 1; i > 0; i--) {
          hist[i]!.copy(hist[i - 1]!);
        }
        hist[0]!.copy(fairyRef.current.position);
      }

      const dummy = dummyRef.current;
      const hist = trailHistoryRef.current;
      for (let i = 0; i < hist.length; i++) {
        const pt = hist[i]!;
        const age = i / hist.length;
        const drift = Math.sin(t * 3.4 + i * 0.9) * 0.11 * age;
        const scale = Math.max(0.01, (1 - age) * (0.95 + Math.sin(t * 7 + i) * 0.25));
        dummy.position.set(
          pt.x + drift,
          pt.y - age * 0.28 + Math.cos(t * 2.8 + i) * 0.06,
          pt.z - drift,
        );
        dummy.rotation.set(t * 2 + i, t * 1.6 + i * 0.5, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        trailRef.current.setMatrixAt(i, dummy.matrix);
      }
      trailRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const coreColor = shrineAwakened ? "#8fffe2" : isRadiant ? "#7ef7d4" : "#f7e3a8";
  const wingColor = shrineAwakened ? "#7efce0" : isRadiant ? "#7af2d6" : "#a6f0e4";
  const dressColor = shrineAwakened ? "#45d8b2" : isRadiant ? "#58cfa6" : "#67b89c";

  return (
    <group name="nexus-world-tree-fairy">
      {/* Instanced stardust trail floating in World Tree space */}
      <instancedMesh
        ref={trailRef}
        args={[sparkleGeo, sparkleMat, TRAIL_COUNT]}
        frustumCulled={false}
      />

      {/* Sculpted articulated Ethereal Fairy Sprite */}
      <group ref={fairyRef} position={[5.2, 3.6, 0]}>
        {/* Soft glowing outer ethereal aura shell */}
        <mesh>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial
            color={coreColor}
            transparent
            opacity={isRadiant ? 0.18 : 0.12}
            depthWrite={false}
          />
        </mesh>

        {/* Sculpted porcelain-starlight head + delicate golden circlet halo */}
        <mesh position={[0, 0.3, 0]}>
          <dodecahedronGeometry args={[0.145, 0]} />
          <meshStandardMaterial
            color="#fff6e0"
            emissive="#f5dda0"
            emissiveIntensity={0.65}
            roughness={0.35}
            flatShading
          />
        </mesh>
        {/* Golden crown circlet */}
        <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.018, 5, 14]} />
          <meshStandardMaterial
            color="#f5d98a"
            emissive="#e8c36c"
            emissiveIntensity={1.6}
            roughness={0.25}
            flatShading
          />
        </mesh>
        {/* Expressive bright eyes */}
        <mesh position={[-0.05, 0.31, 0.125]}>
          <octahedronGeometry args={[0.022, 0]} />
          <meshBasicMaterial color="#6bf5d6" />
        </mesh>
        <mesh position={[0.05, 0.31, 0.125]}>
          <octahedronGeometry args={[0.022, 0]} />
          <meshBasicMaterial color="#6bf5d6" />
        </mesh>

        {/* Flowing emerald-gold hair ribbons trailing gently behind head */}
        <group ref={ribbonRef} position={[0, 0.32, -0.1]}>
          <mesh position={[-0.04, -0.14, -0.08]} rotation={[0.45, 0, 0.18]}>
            <coneGeometry args={[0.045, 0.32, 4]} />
            <meshStandardMaterial
              color="#78e8c6"
              emissive="#58d8b5"
              emissiveIntensity={0.9}
              flatShading
            />
          </mesh>
          <mesh position={[0.04, -0.16, -0.09]} rotation={[0.5, 0, -0.18]}>
            <coneGeometry args={[0.04, 0.34, 4]} />
            <meshStandardMaterial
              color="#f2d68a"
              emissive="#e5be6c"
              emissiveIntensity={0.9}
              flatShading
            />
          </mesh>
        </group>

        {/* Radiant inner bodice & layered faceted blossom-petal gown */}
        <mesh position={[0, 0.11, 0]}>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={1.55}
            roughness={0.22}
            flatShading
          />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <coneGeometry args={[0.24, 0.42, 6]} />
          <meshStandardMaterial
            color={dressColor}
            emissive={dressColor}
            emissiveIntensity={0.85}
            roughness={0.35}
            flatShading
          />
        </mesh>
        {/* Outer translucent gold petal overskirt */}
        <mesh position={[0, -0.06, 0]} rotation={[0, Math.PI / 6, 0]}>
          <coneGeometry args={[0.27, 0.28, 6]} />
          <meshStandardMaterial
            color="#f5df9c"
            emissive="#e6c473"
            emissiveIntensity={0.95}
            transparent
            opacity={0.72}
            flatShading
          />
        </mesh>

        {/* Tiny graceful outstretched arms */}
        <mesh position={[-0.17, 0.12, 0.04]} rotation={[0.2, 0, 0.72]}>
          <cylinderGeometry args={[0.022, 0.016, 0.22, 5]} />
          <meshStandardMaterial color="#fff3d6" emissive="#f0d598" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.17, 0.12, 0.04]} rotation={[0.2, 0, -0.72]}>
          <cylinderGeometry args={[0.022, 0.016, 0.22, 5]} />
          <meshStandardMaterial color="#fff3d6" emissive="#f0d598" emissiveIntensity={0.6} />
        </mesh>

        {/* 4 Independently Hinged Sculpted Gossamer Butterfly Wings */}
        <group position={[0, 0.14, -0.1]}>
          <mesh ref={leftUpperWingRef} geometry={upperWingGeo} position={[0.03, 0.02, 0]}>
            <meshStandardMaterial
              color={wingColor}
              emissive={wingColor}
              emissiveIntensity={1.55}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={rightUpperWingRef} geometry={upperWingGeo} position={[-0.03, 0.02, 0]}>
            <meshStandardMaterial
              color={wingColor}
              emissive={wingColor}
              emissiveIntensity={1.55}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={leftLowerWingRef} geometry={lowerWingGeo} position={[0.03, -0.02, 0]}>
            <meshStandardMaterial
              color="#f5df9c"
              emissive="#e8c36c"
              emissiveIntensity={1.35}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={rightLowerWingRef} geometry={lowerWingGeo} position={[-0.03, -0.02, 0]}>
            <meshStandardMaterial
              color="#f5df9c"
              emissive="#e8c36c"
              emissiveIntensity={1.35}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Companion orbiting micro-wisps revealed when World Tree stirs */}
        {isRadiant ? (
          <>
            <mesh ref={wispARef}>
              <octahedronGeometry args={[0.065, 0]} />
              <meshBasicMaterial color="#96ffe4" />
            </mesh>
            <mesh ref={wispBRef}>
              <octahedronGeometry args={[0.055, 0]} />
              <meshBasicMaterial color="#ffe49e" />
            </mesh>
          </>
        ) : null}

        {/* Soft dancing sanctuary fairy light illuminating nearby World Tree bark */}
        <pointLight color={coreColor} intensity={isRadiant ? 4.4 : 2.8} distance={12} decay={2} />
      </group>
    </group>
  );
}
