"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useGameUIStore } from "@/stores/game-ui.store";
import type { CreatureAIState } from "@/types/game";

/**
 * Stylized low-poly Mossling: round moss-capped forest creature with leaf tuft & bright amber eyes.
 */
export function MosslingMesh({ aiState }: { aiState: CreatureAIState }) {
  const bodyRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!bodyRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const moving =
      aiState === "Wander" ||
      aiState === "Flee" ||
      aiState === "ReturnToHome" ||
      aiState === "ApproachInterest";
    const hopFreq = aiState === "Flee" ? 14 : 8;
    bodyRef.current.position.y = moving
      ? Math.abs(Math.sin(t * hopFreq)) * 0.28
      : Math.sin(t * 2.5) * 0.04;
    const squash = aiState === "Flee" ? 0.88 : 1;
    bodyRef.current.scale.set(1 / squash, squash, 1 / squash);
  });

  return (
    <group ref={bodyRef}>
      {/* Plump mossy body */}
      <mesh castShadow receiveShadow position={[0, 0.34, 0]}>
        <dodecahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color="#4a8c5c" roughness={0.85} flatShading />
      </mesh>
      {/* Lighter moss cap */}
      <mesh castShadow position={[0, 0.56, 0]}>
        <coneGeometry args={[0.34, 0.28, 7]} />
        <meshStandardMaterial color="#6db876" roughness={0.8} flatShading />
      </mesh>
      {/* Tiny leaf sprout */}
      <mesh position={[0, 0.76, 0]} rotation={[0.25, 0, 0.3]}>
        <coneGeometry args={[0.09, 0.24, 4]} />
        <meshStandardMaterial
          color="#9ae08b"
          emissive="#47a86b"
          emissiveIntensity={0.25}
          flatShading
        />
      </mesh>
      {/* Expressive glowing eyes */}
      <mesh position={[-0.12, 0.38, 0.3]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial color="#ffe599" emissive="#ffcf66" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.12, 0.38, 0.3]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial color="#ffe599" emissive="#ffcf66" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

/**
 * Stylized low-poly Lumen Moth: luminous cyan-and-gold winged forest spirit.
 */
export function LumenMothMesh() {
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (reducedMotion) return;
    const flap = Math.sin(state.clock.elapsedTime * 11) * 0.65;
    if (leftWingRef.current) leftWingRef.current.rotation.z = 0.25 + flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -0.25 - flap;
  });

  return (
    <group>
      <mesh>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial
          color="#f2e4b0"
          emissive="#ffe596"
          emissiveIntensity={1.5}
          flatShading
        />
      </mesh>
      <mesh ref={leftWingRef} position={[-0.24, 0.04, 0]} rotation={[0.2, 0, 0.25]}>
        <boxGeometry args={[0.42, 0.02, 0.32]} />
        <meshStandardMaterial
          color="#6bf5e4"
          emissive="#4ee8d8"
          emissiveIntensity={1.7}
          transparent
          opacity={0.85}
          flatShading
        />
      </mesh>
      <mesh ref={rightWingRef} position={[0.24, 0.04, 0]} rotation={[0.2, 0, -0.25]}>
        <boxGeometry args={[0.42, 0.02, 0.32]} />
        <meshStandardMaterial
          color="#6bf5e4"
          emissive="#4ee8d8"
          emissiveIntensity={1.7}
          transparent
          opacity={0.85}
          flatShading
        />
      </mesh>
      <pointLight color="#5cf0e0" intensity={2.4} distance={8} decay={2} />
    </group>
  );
}

/**
 * Stylized low-poly Root Guardian: monumental roaming stone-and-root sentinel patrolling Verdant Hollow.
 * Features articulated lumbering walk strides when patrolling, respectful pauses to observe travelers,
 * and a radiant emerald-gold ceremonial recognition bow when awakened by the Verdant Sigil.
 */
export function RootGuardianMesh({
  awakened,
  aiState = "Idle",
}: {
  awakened: boolean;
  aiState?: CreatureAIState;
}) {
  const upperBodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const isWalking = aiState === "Wander";
    const isBowing = aiState === "SpecialReaction";
    const stride = isWalking ? Math.sin(t * 2.4) : 0;
    const stompLift = isWalking ? Math.abs(Math.sin(t * 2.4)) * 0.14 : 0;
    const lerpSpeed = Math.min(1, dt * 6);

    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        stride * 0.34,
        lerpSpeed,
      );
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        -stride * 0.34,
        lerpSpeed,
      );
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        isBowing ? -0.35 : -stride * 0.32 + 0.08,
        lerpSpeed,
      );
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        isBowing ? -0.35 : stride * 0.32 + 0.08,
        lerpSpeed,
      );
    }
    if (upperBodyRef.current) {
      const targetRise = (awakened ? 0.24 : 0) + stompLift + Math.sin(t * 1.4) * 0.05;
      const targetBowX = isBowing ? 0.24 : isWalking ? 0.06 : 0;
      const targetRollZ = isWalking ? stride * 0.055 : 0;
      upperBodyRef.current.position.y = THREE.MathUtils.lerp(
        upperBodyRef.current.position.y,
        targetRise,
        lerpSpeed,
      );
      upperBodyRef.current.rotation.x = THREE.MathUtils.lerp(
        upperBodyRef.current.rotation.x,
        targetBowX,
        lerpSpeed,
      );
      upperBodyRef.current.rotation.z = THREE.MathUtils.lerp(
        upperBodyRef.current.rotation.z,
        targetRollZ,
        lerpSpeed,
      );
    }
    if (headRef.current) {
      const targetTilt = isBowing
        ? 0.42
        : aiState === "ObservePlayer"
          ? 0.12
          : awakened
            ? 0.08 + Math.sin(t * 1.1) * 0.05
            : 0.16;
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetTilt,
        lerpSpeed,
      );
    }
  });

  return (
    <group>
      {/* Articulated hip-mounted stone-and-root legs */}
      <group ref={leftLegRef} position={[-0.75, 1.75, 0]}>
        <mesh castShadow receiveShadow position={[0, -0.85, 0]}>
          <cylinderGeometry args={[0.42, 0.62, 1.8, 6]} />
          <meshStandardMaterial color="#4e5953" roughness={0.92} flatShading />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.75, 1.75, 0]}>
        <mesh castShadow receiveShadow position={[0, -0.85, 0]}>
          <cylinderGeometry args={[0.42, 0.62, 1.8, 6]} />
          <meshStandardMaterial color="#4e5953" roughness={0.92} flatShading />
        </mesh>
      </group>

      <group ref={upperBodyRef}>
        {/* Monolith torso wrapped in mossy roots */}
        <mesh castShadow receiveShadow position={[0, 2.55, 0]}>
          <dodecahedronGeometry args={[1.38, 0]} />
          <meshStandardMaterial color="#586860" roughness={0.88} flatShading />
        </mesh>
        {/* Mossy shoulder mantle */}
        <mesh castShadow receiveShadow position={[0, 3.45, -0.1]}>
          <cylinderGeometry args={[1.45, 1.1, 0.55, 7]} />
          <meshStandardMaterial color="#3c7353" roughness={0.85} flatShading />
        </mesh>
        {/* Chest rune core */}
        <mesh position={[0, 2.55, 1.12]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color={awakened ? "#6bf5cf" : "#5e766e"}
            emissive={awakened ? "#5cf0c2" : "#244038"}
            emissiveIntensity={awakened ? 2.2 : 0.25}
            flatShading
          />
        </mesh>
        {/* Articulated shoulder-pivoted stone arms */}
        <group ref={leftArmRef} position={[-1.65, 3.0, 0.1]}>
          <mesh castShadow receiveShadow position={[0, -0.9, 0.05]} rotation={[0.05, 0, 0.14]}>
            <boxGeometry args={[0.62, 2.0, 0.68]} />
            <meshStandardMaterial color="#52615a" roughness={0.9} flatShading />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[1.65, 3.0, 0.1]}>
          <mesh castShadow receiveShadow position={[0, -0.9, 0.05]} rotation={[0.05, 0, -0.14]}>
            <boxGeometry args={[0.62, 2.0, 0.68]} />
            <meshStandardMaterial color="#52615a" roughness={0.9} flatShading />
          </mesh>
        </group>

        {/* Crowned stone head */}
        <group ref={headRef} position={[0, 4.1, 0.18]}>
          <mesh castShadow receiveShadow>
            <dodecahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial color="#62736b" roughness={0.85} flatShading />
          </mesh>
          {/* Twin antlers / ancient root crown */}
          <mesh castShadow position={[-0.45, 0.62, -0.05]} rotation={[0, 0, 0.42]}>
            <cylinderGeometry args={[0.07, 0.14, 0.9, 5]} />
            <meshStandardMaterial color="#4a3c2f" roughness={0.9} flatShading />
          </mesh>
          <mesh castShadow position={[0.45, 0.62, -0.05]} rotation={[0, 0, -0.42]}>
            <cylinderGeometry args={[0.07, 0.14, 0.9, 5]} />
            <meshStandardMaterial color="#4a3c2f" roughness={0.9} flatShading />
          </mesh>
          {/* Glowing guardian eyes */}
          <mesh position={[-0.22, 0.08, 0.56]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color={awakened ? "#f4d88c" : "#628278"}
              emissive={awakened ? "#f4d88c" : "#2e4f47"}
              emissiveIntensity={awakened ? 2.4 : 0.3}
            />
          </mesh>
          <mesh position={[0.22, 0.08, 0.56]}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color={awakened ? "#f4d88c" : "#628278"}
              emissive={awakened ? "#f4d88c" : "#2e4f47"}
              emissiveIntensity={awakened ? 2.4 : 0.3}
            />
          </mesh>
        </group>

        {awakened ? (
          <pointLight
            position={[0, 3.2, 1.5]}
            color="#6bf5cf"
            intensity={6.5}
            distance={15}
            decay={2}
          />
        ) : null}
      </group>
    </group>
  );
}
