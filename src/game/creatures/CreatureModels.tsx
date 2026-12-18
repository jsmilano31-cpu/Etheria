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
 * Stylized low-poly Root Guardian: monumental stone-and-root sentinel near Whispering Shrine.
 * Reacts visually with radiant emerald-gold eyes, glowing runes, and a ceremonial awakening nod
 * when the player obtains the Verdant Sigil.
 */
export function RootGuardianMesh({ awakened }: { awakened: boolean }) {
  const upperBodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    if (upperBodyRef.current) {
      const targetRise = awakened ? 0.35 + Math.sin(t * 1.4) * 0.08 : 0;
      upperBodyRef.current.position.y = THREE.MathUtils.lerp(
        upperBodyRef.current.position.y,
        targetRise,
        0.06,
      );
    }
    if (headRef.current) {
      const targetTilt = awakened ? 0.14 + Math.sin(t * 1.1) * 0.06 : 0.32;
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetTilt,
        0.06,
      );
    }
  });

  return (
    <group>
      {/* Rooted lower plinth legs */}
      <mesh castShadow receiveShadow position={[-0.75, 0.9, 0]}>
        <cylinderGeometry args={[0.42, 0.62, 1.8, 6]} />
        <meshStandardMaterial color="#4e5953" roughness={0.92} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0.75, 0.9, 0]}>
        <cylinderGeometry args={[0.42, 0.62, 1.8, 6]} />
        <meshStandardMaterial color="#4e5953" roughness={0.92} flatShading />
      </mesh>

      <group ref={upperBodyRef}>
        {/* Monolith torso wrapped in mossy roots */}
        <mesh castShadow receiveShadow position={[0, 2.55, 0]}>
          <dodecahedronGeometry args={[1.38, 0]} />
          <meshStandardMaterial color="#586860" roughness={0.88} flatShading />
        </mesh>
        {/* Mossy shoulder mantle */}
        <mesh castShadow position={[0, 3.45, -0.1]}>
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
        {/* Stone arms */}
        <mesh castShadow position={[-1.65, 2.1, 0.15]} rotation={[0.1, 0, 0.18]}>
          <boxGeometry args={[0.62, 2.0, 0.68]} />
          <meshStandardMaterial color="#52615a" roughness={0.9} flatShading />
        </mesh>
        <mesh castShadow position={[1.65, 2.1, 0.15]} rotation={[0.1, 0, -0.18]}>
          <boxGeometry args={[0.62, 2.0, 0.68]} />
          <meshStandardMaterial color="#52615a" roughness={0.9} flatShading />
        </mesh>

        {/* Crowned stone head */}
        <group ref={headRef} position={[0, 4.1, 0.18]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial color="#62736b" roughness={0.85} flatShading />
          </mesh>
          {/* Twin antlers / ancient root crown */}
          <mesh position={[-0.45, 0.62, -0.05]} rotation={[0, 0, 0.42]}>
            <cylinderGeometry args={[0.07, 0.14, 0.9, 5]} />
            <meshStandardMaterial color="#4a3c2f" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0.45, 0.62, -0.05]} rotation={[0, 0, -0.42]}>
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
