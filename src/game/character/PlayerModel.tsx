"use client";

import { useGLTF } from "@react-three/drei";
import { createPortal, useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { MODEL_PATHS, type AvatarKey } from "@/game/assets/assetCatalog";
import { OUTFIT_THEMES, type OutfitTheme } from "@/game/character/outfitThemes";
import { disposeObject3D } from "@/game/runtime/disposeResources";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { PlayerLocomotionState } from "@/types/game";

const LOCOMOTION_TO_CLIP: Record<PlayerLocomotionState, string[]> = {
  idle: ["idle", "static"],
  walk: ["walk"],
  run: ["sprint", "walk"],
  jump: ["jump", "fall"],
  fall: ["fall", "jump"],
  interact: ["interact-right", "pick-up", "emote-yes"],
  inspect: ["emote-yes", "pick-up", "idle"],
};

class CharacterErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  public override state = { hasError: false };
  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  public override componentDidCatch(error: Error): void {
    console.warn("[ETHERIA PlayerModel] Falling back to stylized traveler:", error.message);
  }
  public override render(): ReactNode {
    return this.state.hasError ? <StylizedExplorerFallback /> : this.props.children;
  }
}

/**
 * Cohesive hooded low-poly fallback traveler if GLB fails to download.
 */
function StylizedExplorerFallback() {
  const groupRef = useRef<THREE.Group>(null);
  const cloakRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const isMoving =
      playerRuntimeRef.locomotion === "walk" || playerRuntimeRef.locomotion === "run";
    const speed = playerRuntimeRef.locomotion === "run" ? 11 : 6.5;
    groupRef.current.position.y = isMoving
      ? Math.abs(Math.sin(state.clock.elapsedTime * speed)) * 0.1
      : Math.sin(state.clock.elapsedTime * 2) * 0.02;
    if (cloakRef.current) {
      cloakRef.current.rotation.x = isMoving ? 0.32 : 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow position={[0, 0.72, 0]}>
        <coneGeometry args={[0.38, 1.0, 7]} />
        <meshStandardMaterial color="#245746" roughness={0.82} flatShading />
      </mesh>
      <mesh ref={cloakRef} castShadow position={[0, 0.76, -0.22]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[0.48, 0.84, 0.08]} />
        <meshStandardMaterial color="#1d4639" roughness={0.85} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.32, 0]}>
        <dodecahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial color="#e6ccb2" roughness={0.75} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.44, -0.04]} rotation={[-0.22, 0, 0]}>
        <coneGeometry args={[0.28, 0.38, 6]} />
        <meshStandardMaterial color="#245746" roughness={0.82} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.12, 0]}>
        <torusGeometry args={[0.24, 0.07, 6, 10]} />
        <meshStandardMaterial color="#d6b779" roughness={0.68} flatShading />
      </mesh>
    </group>
  );
}

/**
 * Bone-mounted fantasy explorer gear attached directly to the animated torso joint:
 * articulated 2-segment flowing cloak, fluttering golden scarf tails, archetype shoulder mantle/pauldrons,
 * explorer's waist belt & compass satchel, weathered expedition backpack, swinging brass lantern
 * (brightening near interactables), and diegetic Verdant Sigil charm.
 */
function TorsoFantasyGear({
  theme,
  hasVerdantSigil,
}: {
  theme: OutfitTheme;
  hasVerdantSigil: boolean;
}) {
  const upperCloakRef = useRef<THREE.Group>(null);
  const lowerCloakRef = useRef<THREE.Group>(null);
  const scarfLeftRef = useRef<THREE.Mesh>(null);
  const scarfRightRef = useRef<THREE.Mesh>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const lanternLightRef = useRef<THREE.PointLight>(null);
  const sigilCharmRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speed = Math.hypot(playerRuntimeRef.vx, playerRuntimeRef.vz);
    const airborne = !playerRuntimeRef.grounded;
    const turnLag = THREE.MathUtils.clamp(-playerRuntimeRef.turnRate * 0.09, -0.32, 0.32);
    const hasNearbyPrompt = Boolean(useGameUIStore.getState().activePrompt);

    // 1. Articulated 2-segment cloak: upper shoulder drape + independently lagging lower hem
    if (upperCloakRef.current) {
      const targetUpper = reducedMotion
        ? 0.14
        : airborne
          ? 0.62
          : 0.1 + Math.min(0.5, speed * 0.052) + Math.sin(t * (3.0 + speed * 0.75)) * 0.038;
      upperCloakRef.current.rotation.x = THREE.MathUtils.lerp(
        upperCloakRef.current.rotation.x,
        targetUpper,
        Math.min(1, dt * 8.5),
      );
      upperCloakRef.current.rotation.z = THREE.MathUtils.lerp(
        upperCloakRef.current.rotation.z,
        reducedMotion ? 0 : turnLag * 0.7,
        Math.min(1, dt * 6.5),
      );
    }

    if (lowerCloakRef.current) {
      const targetLower = reducedMotion
        ? 0.08
        : airborne
          ? 0.42
          : 0.06 + Math.min(0.45, speed * 0.048) + Math.sin(t * (3.6 + speed * 0.9) - 0.8) * 0.065;
      lowerCloakRef.current.rotation.x = THREE.MathUtils.lerp(
        lowerCloakRef.current.rotation.x,
        targetLower,
        Math.min(1, dt * 6.0),
      );
      lowerCloakRef.current.rotation.z = THREE.MathUtils.lerp(
        lowerCloakRef.current.rotation.z,
        reducedMotion ? 0 : turnLag,
        Math.min(1, dt * 5.0),
      );
    }

    // 2. Fluttering twin golden scarf tails trailing behind turns & strides
    if (!reducedMotion) {
      const flutter = 0.18 + Math.min(0.65, speed * 0.065) + (airborne ? 0.35 : 0);
      if (scarfLeftRef.current) {
        scarfLeftRef.current.rotation.x = flutter + Math.sin(t * (4.6 + speed * 0.9)) * 0.09;
        scarfLeftRef.current.rotation.z = 0.12 + turnLag * 0.9;
      }
      if (scarfRightRef.current) {
        scarfRightRef.current.rotation.x =
          flutter + 0.06 + Math.cos(t * (4.2 + speed * 0.85)) * 0.09;
        scarfRightRef.current.rotation.z = -0.14 + turnLag * 0.9;
      }
    }

    // 3. Gentle pendulum brass lantern sway + subtle warm brightening near discoveries
    if (lanternRef.current && !reducedMotion) {
      const swayAmp = 0.05 + Math.min(0.24, speed * 0.028);
      lanternRef.current.rotation.z = Math.sin(t * (2.6 + speed * 0.7)) * swayAmp + turnLag * 0.4;
      lanternRef.current.rotation.x = Math.cos(t * (2.2 + speed * 0.5)) * swayAmp * 0.6;
    }
    if (lanternLightRef.current) {
      const baseIntensity = hasNearbyPrompt ? 2.35 : 1.55;
      const flicker = reducedMotion ? 0 : Math.sin(t * 7.5) * 0.12;
      lanternLightRef.current.intensity = THREE.MathUtils.lerp(
        lanternLightRef.current.intensity,
        baseIntensity + flicker,
        Math.min(1, dt * 6),
      );
    }

    // 4. Diegetic Verdant Sigil charm hovering subtly behind the shoulder once recovered
    if (sigilCharmRef.current && hasVerdantSigil && !reducedMotion) {
      sigilCharmRef.current.rotation.y = t * (hasNearbyPrompt ? 2.8 : 1.6);
      sigilCharmRef.current.position.y = 0.28 + Math.sin(t * 2.5) * 0.025;
    }
  });

  return (
    <group>
      {/* Draped fantasy shoulder mantle & golden travel scarf */}
      <mesh castShadow position={[0, 0.155, 0.005]} rotation={[0.08, 0, 0]}>
        <cylinderGeometry args={[0.115, 0.188, 0.088, 7]} />
        <meshStandardMaterial color={theme.mantleColor} roughness={0.84} flatShading />
      </mesh>
      <mesh castShadow position={[0, 0.188, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.096, 0.028, 6, 10]} />
        <meshStandardMaterial color={theme.scarfColor} roughness={0.7} flatShading />
      </mesh>
      {/* Golden chest clasp emblem */}
      <mesh position={[0, 0.158, 0.114]}>
        <octahedronGeometry args={[0.028, 0]} />
        <meshStandardMaterial
          color={theme.trimColor}
          emissive={theme.trimColor}
          emissiveIntensity={0.45}
          metalness={0.48}
          roughness={0.3}
          flatShading
        />
      </mesh>

      {/* Archetype-specific shoulder & chest accents */}
      {theme.shoulderStyle === "stole" ? (
        <>
          <mesh position={[-0.055, 0.075, 0.092]}>
            <boxGeometry args={[0.044, 0.16, 0.018]} />
            <meshStandardMaterial color={theme.scarfColor} roughness={0.68} flatShading />
          </mesh>
          <mesh position={[0.055, 0.075, 0.092]}>
            <boxGeometry args={[0.044, 0.16, 0.018]} />
            <meshStandardMaterial color={theme.scarfColor} roughness={0.68} flatShading />
          </mesh>
        </>
      ) : null}

      {theme.shoulderStyle === "warden" ? (
        <>
          {[-1, 1].map((side) => (
            <group
              key={`pauldron-${side}`}
              position={[side * 0.165, 0.165, 0.01]}
              rotation={[0, 0, -side * 0.35]}
            >
              <mesh castShadow>
                <dodecahedronGeometry args={[0.068, 0]} />
                <meshStandardMaterial
                  color="#39524c"
                  metalness={0.38}
                  roughness={0.48}
                  flatShading
                />
              </mesh>
              <mesh position={[0, 0.042, 0.025]}>
                <octahedronGeometry args={[0.024, 0]} />
                <meshStandardMaterial
                  color={theme.trimColor}
                  emissive={theme.trimColor}
                  emissiveIntensity={0.7}
                  flatShading
                />
              </mesh>
            </group>
          ))}
        </>
      ) : null}

      {theme.shoulderStyle === "ranger" ? (
        <mesh castShadow position={[-0.135, 0.145, 0.015]} rotation={[0.1, 0, 0.42]}>
          <coneGeometry args={[0.095, 0.15, 5]} />
          <meshStandardMaterial color="#3c6e4c" roughness={0.86} flatShading />
        </mesh>
      ) : null}

      {/* Woven leather explorer's waist belt, side pouch & dangling golden compass charm */}
      <group position={[0, 0.028, 0]}>
        <mesh>
          <cylinderGeometry args={[0.118, 0.122, 0.036, 8]} />
          <meshStandardMaterial color="#4e3826" roughness={0.88} flatShading />
        </mesh>
        {/* Front golden belt buckle */}
        <mesh position={[0, 0, 0.118]}>
          <boxGeometry args={[0.046, 0.032, 0.018]} />
          <meshStandardMaterial color="#e0c27d" metalness={0.55} roughness={0.32} />
        </mesh>
        {/* Left hip leather field pouch */}
        <mesh castShadow position={[-0.12, -0.022, 0.025]}>
          <boxGeometry args={[0.045, 0.068, 0.062]} />
          <meshStandardMaterial color="#664b34" roughness={0.88} flatShading />
        </mesh>
        {/* Right hip dangling brass compass amulet */}
        <mesh position={[0.118, -0.028, 0.032]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.012, 8]} />
          <meshStandardMaterial
            color="#e4c37b"
            emissive="#d6b779"
            emissiveIntensity={0.35}
            metalness={0.55}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Dual fluttering scarf tails behind neck */}
      <mesh
        ref={scarfLeftRef}
        castShadow
        position={[-0.055, 0.165, -0.075]}
        rotation={[0.22, 0, 0.12]}
      >
        <boxGeometry args={[0.042, 0.19, 0.014]} />
        <meshStandardMaterial color={theme.scarfColor} roughness={0.74} flatShading />
      </mesh>
      <mesh
        ref={scarfRightRef}
        castShadow
        position={[0.055, 0.165, -0.078]}
        rotation={[0.26, 0, -0.14]}
      >
        <boxGeometry args={[0.036, 0.15, 0.014]} />
        <meshStandardMaterial color={theme.scarfColor} roughness={0.74} flatShading />
      </mesh>

      {/* Articulated 2-segment traveler's cloak pivoted from upper back shoulders */}
      <group ref={upperCloakRef} position={[0, 0.168, -0.072]}>
        {/* Upper cape drape */}
        <mesh castShadow position={[0, -0.115, -0.024]} rotation={[0.08, 0, 0]}>
          <boxGeometry args={[0.265, 0.23, 0.026]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.86} flatShading />
        </mesh>
        {/* Lower articulated cloak skirt trailing independently */}
        <group ref={lowerCloakRef} position={[0, -0.225, -0.036]}>
          <mesh castShadow position={[0, -0.085, -0.014]} rotation={[0.08, 0, 0]}>
            <coneGeometry args={[0.175, 0.2, 4]} />
            <meshStandardMaterial color={theme.cloakColor} roughness={0.88} flatShading />
          </mesh>
          {/* Embroidered golden hem trim */}
          <mesh position={[0, -0.055, -0.008]}>
            <boxGeometry args={[0.255, 0.022, 0.03]} />
            <meshStandardMaterial
              color={theme.trimColor}
              emissive={theme.trimColor}
              emissiveIntensity={0.22}
              roughness={0.5}
              flatShading
            />
          </mesh>
        </group>
      </group>

      {/* Weathered leather expedition backpack + archetype pack detail */}
      <group position={[0, 0.1, -0.108]}>
        <mesh castShadow>
          <boxGeometry args={[0.17, 0.18, 0.09]} />
          <meshStandardMaterial color="#594230" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 0.025, -0.048]}>
          <boxGeometry args={[0.15, 0.06, 0.016]} />
          <meshStandardMaterial color="#6e523a" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, -0.005, -0.058]}>
          <boxGeometry args={[0.036, 0.028, 0.014]} />
          <meshStandardMaterial color="#d6b779" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Pack crown accent by archetype */}
        {theme.packAccent === "rope" ? (
          <mesh castShadow position={[0, 0.115, 0.005]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.068, 0.024, 6, 10]} />
            <meshStandardMaterial color="#c4ab7e" roughness={0.9} flatShading />
          </mesh>
        ) : theme.packAccent === "twinScrolls" ? (
          <>
            <mesh castShadow position={[0, 0.115, 0.018]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 0.24, 7]} />
              <meshStandardMaterial color="#dfd1b0" roughness={0.82} flatShading />
            </mesh>
            <mesh castShadow position={[0, 0.145, -0.018]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.024, 0.024, 0.21, 7]} />
              <meshStandardMaterial color="#7bb8b0" roughness={0.78} flatShading />
            </mesh>
          </>
        ) : theme.packAccent === "relic" ? (
          <group position={[0, 0.12, 0]}>
            <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.034, 0.034, 0.22, 6]} />
              <meshStandardMaterial color="#3c4f49" roughness={0.7} flatShading />
            </mesh>
            <mesh position={[0, 0.038, 0]}>
              <octahedronGeometry args={[0.026, 0]} />
              <meshStandardMaterial
                color="#f0d285"
                emissive="#d6b779"
                emissiveIntensity={0.85}
                flatShading
              />
            </mesh>
          </group>
        ) : (
          <>
            <mesh castShadow position={[0, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.038, 0.038, 0.22, 7]} />
              <meshStandardMaterial color="#cbb994" roughness={0.85} flatShading />
            </mesh>
            <mesh position={[-0.065, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.041, 0.041, 0.018, 7]} />
              <meshStandardMaterial color="#4a3525" roughness={0.9} />
            </mesh>
            <mesh position={[0.065, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.041, 0.041, 0.018, 7]} />
              <meshStandardMaterial color="#4a3525" roughness={0.9} />
            </mesh>
          </>
        )}

        {/* Swinging warm brass explorer's lantern clipped to pack corner */}
        <group ref={lanternRef} position={[0.095, -0.05, -0.035]}>
          <mesh position={[0, -0.025, 0]}>
            <cylinderGeometry args={[0.026, 0.02, 0.018, 6]} />
            <meshStandardMaterial color="#735b3c" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.065, 0]}>
            <octahedronGeometry args={[0.034, 0]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffb84d"
              emissiveIntensity={1.95}
              roughness={0.2}
            />
          </mesh>
          <pointLight
            ref={lanternLightRef}
            position={[0, -0.065, -0.05]}
            color="#ffcb7a"
            intensity={1.55}
            distance={6.8}
            decay={2}
          />
        </group>
      </group>

      {/* Diegetic Verdant Sigil charm hovering above left shoulder once collected */}
      {hasVerdantSigil ? (
        <group ref={sigilCharmRef} position={[-0.14, 0.28, -0.05]}>
          <mesh>
            <octahedronGeometry args={[0.038, 0]} />
            <meshStandardMaterial
              color="#62f2c3"
              emissive="#47d9aa"
              emissiveIntensity={2.15}
              flatShading
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.058, 0.008, 5, 12]} />
            <meshStandardMaterial
              color="#e4c37b"
              emissive="#d6b779"
              emissiveIntensity={1.45}
              flatShading
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

/**
 * Fantasy headgear attached cleanly to the animated head bone.
 */
function HeadFantasyGear({ theme }: { theme: OutfitTheme }) {
  if (theme.headgear === "hood") {
    return (
      <group position={[0, 0.12, -0.015]}>
        <mesh castShadow position={[0, 0.06, -0.035]} rotation={[-0.36, 0, 0]}>
          <coneGeometry args={[0.168, 0.235, 6]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.84} flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.015, 0.01]} rotation={[0.15, 0, 0]}>
          <torusGeometry args={[0.12, 0.036, 6, 9]} />
          <meshStandardMaterial color={theme.mantleColor} roughness={0.84} flatShading />
        </mesh>
        <mesh position={[0, 0.125, 0.085]}>
          <octahedronGeometry args={[0.024, 0]} />
          <meshStandardMaterial
            color={theme.trimColor}
            emissive={theme.trimColor}
            emissiveIntensity={0.5}
            flatShading
          />
        </mesh>
      </group>
    );
  }

  if (theme.headgear === "circlet") {
    return (
      <group position={[0, 0.145, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.125, 0.015, 6, 14]} />
          <meshStandardMaterial
            color="#e0c27d"
            metalness={0.58}
            roughness={0.28}
            emissive="#d6b779"
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Subtle arched astrolabe brow bridge */}
        <mesh position={[0, 0.035, 0.08]} rotation={[0.45, 0, 0]}>
          <torusGeometry args={[0.06, 0.008, 5, 10, Math.PI]} />
          <meshStandardMaterial color="#e0c27d" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.014, 0.128]}>
          <octahedronGeometry args={[0.028, 0]} />
          <meshStandardMaterial
            color="#7ce8d8"
            emissive="#5ad8c8"
            emissiveIntensity={1.65}
            flatShading
          />
        </mesh>
      </group>
    );
  }

  if (theme.headgear === "cowl") {
    return (
      <group position={[0, 0.15, -0.02]}>
        <mesh castShadow position={[0, 0.01, 0]} rotation={[-0.08, 0, 0]}>
          <cylinderGeometry args={[0.195, 0.215, 0.024, 8]} />
          <meshStandardMaterial color={theme.mantleColor} roughness={0.86} flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.095, -0.015]} rotation={[-0.18, 0, 0]}>
          <coneGeometry args={[0.115, 0.195, 6]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.84} flatShading />
        </mesh>
        <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.112, 0.015, 5, 10]} />
          <meshStandardMaterial color={theme.scarfColor} roughness={0.7} />
        </mesh>
        {/* Stylized woodland feather plume tucked into hatband */}
        <mesh position={[0.11, 0.11, -0.03]} rotation={[-0.3, 0.2, -0.42]}>
          <coneGeometry args={[0.022, 0.14, 4]} />
          <meshStandardMaterial
            color="#7be0a8"
            emissive="#4dc488"
            emissiveIntensity={0.35}
            flatShading
          />
        </mesh>
      </group>
    );
  }

  // Shrine Warden ceremonial golden winged crest
  return (
    <group position={[0, 0.19, 0.01]}>
      <mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.122, 0.014, 5, 12]} />
        <meshStandardMaterial color="#e4c37b" metalness={0.52} roughness={0.32} />
      </mesh>
      <mesh position={[-0.088, 0.045, 0]} rotation={[0, 0, 0.48]}>
        <coneGeometry args={[0.028, 0.145, 4]} />
        <meshStandardMaterial color="#e4c37b" metalness={0.5} roughness={0.35} flatShading />
      </mesh>
      <mesh position={[0.088, 0.045, 0]} rotation={[0, 0, -0.48]}>
        <coneGeometry args={[0.028, 0.145, 4]} />
        <meshStandardMaterial color="#e4c37b" metalness={0.5} roughness={0.35} flatShading />
      </mesh>
      <mesh position={[0, 0.032, 0.068]}>
        <octahedronGeometry args={[0.032, 0]} />
        <meshStandardMaterial color="#62f2c3" emissive="#47d9aa" emissiveIntensity={1.35} />
      </mesh>
    </group>
  );
}

/**
 * Carved ancient wayfarer walking staff mounted in the right hand/arm bone.
 * Crystal tip spins gently and brightens when standing near a discovery/interactable
 * or after claiming the Verdant Sigil.
 */
function WayfarerStaff({ crystalColor, resonant }: { crystalColor: string; resonant: boolean }) {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const hasPrompt = Boolean(useGameUIStore.getState().activePrompt);
    const interacting =
      playerRuntimeRef.locomotion === "interact" || playerRuntimeRef.locomotion === "inspect";

    if (!reducedMotion) {
      const spinSpeed = interacting ? 5.2 : hasPrompt ? 3.2 : 1.1;
      if (crystalRef.current) {
        crystalRef.current.rotation.y += dt * spinSpeed;
      }
      if (ringRef.current) {
        ringRef.current.rotation.z = state.clock.elapsedTime * (hasPrompt ? 2.4 : 0.9);
      }
    }

    if (matRef.current) {
      const targetIntensity = (resonant ? 2.15 : 1.05) + (interacting ? 1.1 : hasPrompt ? 0.75 : 0);
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        targetIntensity,
        Math.min(1, dt * 7),
      );
    }
  });

  return (
    <group position={[-0.055, -0.075, 0.06]} rotation={[0.22, 0, -0.08]}>
      {/* Carved timber shaft with wrapped grip */}
      <mesh castShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.014, 0.018, 0.74, 6]} />
        <meshStandardMaterial color="#594330" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.019, 0.019, 0.11, 6]} />
        <meshStandardMaterial color="#3c2d20" roughness={0.92} />
      </mesh>
      {/* Brass cradle ring */}
      <mesh ref={ringRef} position={[0, 0.445, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.044, 0.009, 5, 10]} />
        <meshStandardMaterial color="#d6b779" metalness={0.55} roughness={0.32} />
      </mesh>
      {/* Floating runic crystal tip */}
      <mesh ref={crystalRef} position={[0, 0.495, 0]}>
        <octahedronGeometry args={[0.036, 0]} />
        <meshStandardMaterial
          ref={matRef}
          color={resonant ? "#62f2c3" : crystalColor}
          emissive={resonant ? "#47e6b5" : crystalColor}
          emissiveIntensity={resonant ? 2.15 : 1.05}
          roughness={0.2}
          flatShading
        />
      </mesh>
    </group>
  );
}

/**
 * Lightweight stylized low-poly footstep dust puffs during sprinting or jump landing.
 * Gains a subtle emerald-gold shimmer when carrying the Verdant Sigil.
 */
function ExplorerStepDust({ resonant }: { resonant: boolean }) {
  const puffsRef = useRef<THREE.InstancedMesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const particlesRef = useRef(
    Array.from({ length: 12 }, () => ({
      life: 0,
      maxLife: 0.45,
      x: 0,
      y: -10,
      z: 0,
      vy: 0,
    })),
  );
  const spawnAccumRef = useRef(0);
  const nextIdxRef = useRef(0);
  const wasGroundedRef = useRef(true);
  const dummyRef = useRef(new THREE.Object3D());
  const geo = useMemo(() => new THREE.DodecahedronGeometry(0.11, 0), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: resonant ? "#a5f0d4" : "#cfd9cc",
        transparent: true,
        opacity: resonant ? 0.48 : 0.42,
        depthWrite: false,
      }),
    [resonant],
  );

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((_, delta) => {
    const mesh = puffsRef.current;
    if (!mesh || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const particles = particlesRef.current;
    const dummy = dummyRef.current;

    const landed = !wasGroundedRef.current && playerRuntimeRef.grounded;
    wasGroundedRef.current = playerRuntimeRef.grounded;

    const speed = Math.hypot(playerRuntimeRef.vx, playerRuntimeRef.vz);
    spawnAccumRef.current += dt;

    if (
      (playerRuntimeRef.sprinting && playerRuntimeRef.grounded && spawnAccumRef.current > 0.11) ||
      landed
    ) {
      spawnAccumRef.current = 0;
      const count = landed ? 4 : 1;
      for (let k = 0; k < count; k++) {
        const p = particles[nextIdxRef.current % particles.length]!;
        nextIdxRef.current += 1;
        p.life = 0.001;
        p.maxLife = landed ? 0.56 : 0.42;
        p.x = (Math.random() - 0.5) * 0.48;
        p.y = 0.08;
        p.z = -0.22 - Math.random() * 0.25;
        p.vy = 0.55 + Math.random() * 0.48;
      }
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]!;
      if (p.life > 0) {
        p.life += dt;
        p.y += p.vy * dt;
        p.z -= speed * 0.08 * dt;
        if (p.life >= p.maxLife) {
          p.life = 0;
        }
      }

      if (p.life > 0) {
        const progress = p.life / p.maxLife;
        const s = Math.sin(progress * Math.PI) * 1.15;
        dummy.position.set(p.x, p.y, p.z);
        dummy.scale.setScalar(Math.max(0.001, s));
      } else {
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.001);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={puffsRef} args={[geo, mat, 12]} frustumCulled={false} />;
}

function RiggedExplorer({ avatarKey }: { avatarKey: AvatarKey }) {
  const url = MODEL_PATHS.characters[avatarKey];
  const theme = OUTFIT_THEMES[avatarKey];
  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const gltf = useGLTF(url);
  const bodyMotionRef = useRef<THREE.Group>(null);

  const { clonedScene, torsoBone, headBone, rightArmBone } = useMemo(() => {
    const cloned = cloneSkinned(gltf.scene);
    const tintColor = new THREE.Color(theme.bodyTint);

    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        if (obj.material instanceof THREE.MeshStandardMaterial) {
          obj.material = obj.material.clone();
          obj.material.color.multiply(tintColor);
          obj.material.roughness = 0.82;
          obj.material.flatShading = true;
          obj.material.needsUpdate = true;
        }
      }
    });

    return {
      clonedScene: cloned,
      torsoBone: cloned.getObjectByName("torso") ?? null,
      headBone: cloned.getObjectByName("head") ?? null,
      rightArmBone: cloned.getObjectByName("arm-right") ?? null,
    };
  }, [gltf.scene, theme.bodyTint]);

  const mixer = useMemo(() => new THREE.AnimationMixer(clonedScene), [clonedScene]);
  const actionsRef = useRef<Map<string, THREE.AnimationAction>>(new Map());
  const currentClipRef = useRef<string | null>(null);

  useEffect(() => {
    const map = new Map<string, THREE.AnimationAction>();
    for (const clip of gltf.animations) {
      map.set(clip.name, mixer.clipAction(clip));
    }
    actionsRef.current = map;

    const idle = map.get("idle") ?? map.values().next().value;
    if (idle) {
      idle.reset().play();
      currentClipRef.current = idle.getClip().name;
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      disposeObject3D(clonedScene);
    };
  }, [gltf.animations, mixer, clonedScene]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    mixer.update(clampedDelta);

    // Expressive kinetic body polish: sprint forward lean, turn banking, idle breath, landing squash
    if (bodyMotionRef.current) {
      if (reducedMotion) {
        bodyMotionRef.current.rotation.set(0, 0, 0);
        bodyMotionRef.current.scale.set(1, 1, 1);
      } else {
        const t = state.clock.elapsedTime;
        const speed = Math.hypot(playerRuntimeRef.vx, playerRuntimeRef.vz);
        const targetPitch = playerRuntimeRef.sprinting ? 0.09 : speed > 0.6 ? 0.035 : 0;
        const targetBank = THREE.MathUtils.clamp(-playerRuntimeRef.turnRate * 0.025, -0.1, 0.1);

        bodyMotionRef.current.rotation.x = THREE.MathUtils.lerp(
          bodyMotionRef.current.rotation.x,
          targetPitch,
          Math.min(1, clampedDelta * 8),
        );
        bodyMotionRef.current.rotation.z = THREE.MathUtils.lerp(
          bodyMotionRef.current.rotation.z,
          targetBank,
          Math.min(1, clampedDelta * 8),
        );

        // Elastic landing squash/settle (~0.22s) + subtle idle breathing
        const sinceLand = t - playerRuntimeRef.landImpactTime;
        let scaleY = 1;
        let scaleXZ = 1;
        if (sinceLand >= 0 && sinceLand < 0.22) {
          const squash = Math.sin((sinceLand / 0.22) * Math.PI) * 0.095;
          scaleY = 1 - squash;
          scaleXZ = 1 + squash * 0.6;
        } else if (speed < 0.3 && playerRuntimeRef.grounded) {
          scaleY = 1 + Math.sin(t * 2.1) * 0.012;
        }
        bodyMotionRef.current.scale.set(scaleXZ, scaleY, scaleXZ);
      }
    }

    const desiredCandidates = LOCOMOTION_TO_CLIP[playerRuntimeRef.locomotion];
    let targetName: string | null = null;
    for (const candidate of desiredCandidates) {
      if (actionsRef.current.has(candidate)) {
        targetName = candidate;
        break;
      }
    }

    if (targetName && targetName !== currentClipRef.current) {
      const prev = currentClipRef.current ? actionsRef.current.get(currentClipRef.current) : null;
      const next = actionsRef.current.get(targetName);
      if (next) {
        if (
          targetName === "interact-right" ||
          targetName === "emote-yes" ||
          targetName === "jump"
        ) {
          next.setLoop(THREE.LoopOnce, 1);
          next.clampWhenFinished = true;
        } else {
          next.setLoop(THREE.LoopRepeat, Infinity);
        }
        next.reset().fadeIn(0.16).play();
        if (prev && prev !== next) {
          prev.fadeOut(0.16);
        }
        currentClipRef.current = targetName;
      }
    }
  });

  return (
    <group>
      <group ref={bodyMotionRef}>
        <primitive object={clonedScene} scale={1.92} />
      </group>
      {torsoBone
        ? createPortal(
            <TorsoFantasyGear theme={theme} hasVerdantSigil={hasVerdantSigil} />,
            torsoBone,
          )
        : null}
      {headBone ? createPortal(<HeadFantasyGear theme={theme} />, headBone) : null}
      {rightArmBone
        ? createPortal(
            <WayfarerStaff crystalColor={theme.staffCrystal} resonant={hasVerdantSigil} />,
            rightArmBone,
          )
        : null}
      <ExplorerStepDust resonant={hasVerdantSigil} />
    </group>
  );
}

export function PlayerModel({ avatarKey }: { avatarKey: AvatarKey }) {
  return (
    <CharacterErrorBoundary>
      <Suspense fallback={<StylizedExplorerFallback />}>
        <RiggedExplorer avatarKey={avatarKey} />
      </Suspense>
    </CharacterErrorBoundary>
  );
}
