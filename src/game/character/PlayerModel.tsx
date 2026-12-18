"use client";

import { useGLTF } from "@react-three/drei";
import { createPortal, useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { MODEL_PATHS, type AvatarKey } from "@/game/assets/assetCatalog";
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

interface OutfitTheme {
  cloakColor: string;
  mantleColor: string;
  scarfColor: string;
  trimColor: string;
  bodyTint: string;
  headgear: "hood" | "circlet" | "cowl" | "crest";
  staffCrystal: string;
}

const OUTFIT_THEMES: Record<AvatarKey, OutfitTheme> = {
  explorerA: {
    cloakColor: "#245746",
    mantleColor: "#1d4639",
    scarfColor: "#c8a45e",
    trimColor: "#e0c27d",
    bodyTint: "#d5e0d4",
    headgear: "hood",
    staffCrystal: "#62f2c3",
  },
  explorerB: {
    cloakColor: "#1f4e59",
    mantleColor: "#173c46",
    scarfColor: "#d6b779",
    trimColor: "#7ce8d8",
    bodyTint: "#d2dce0",
    headgear: "circlet",
    staffCrystal: "#7ce8d8",
  },
  raider: {
    cloakColor: "#355e43",
    mantleColor: "#4f402e",
    scarfColor: "#d9a962",
    trimColor: "#e6c98a",
    bodyTint: "#dcd8c8",
    headgear: "cowl",
    staffCrystal: "#9ef0b2",
  },
  knight: {
    cloakColor: "#1f4c41",
    mantleColor: "#2d3c3b",
    scarfColor: "#e4c37b",
    trimColor: "#f0d692",
    bodyTint: "#cfd9d4",
    headgear: "crest",
    staffCrystal: "#f0d285",
  },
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
 * flowing emerald cape, shoulder mantle, golden scarf clasp, weathered leather expedition pack,
 * rolled ancient parchment scroll, swinging brass lantern, and diegetic Verdant Sigil charm.
 * Coordinates are in Kenney Mini Character local bone units (scaled 1.85x by root).
 */
function TorsoFantasyGear({
  theme,
  hasVerdantSigil,
}: {
  theme: OutfitTheme;
  hasVerdantSigil: boolean;
}) {
  const cloakRef = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const sigilCharmRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speed = Math.hypot(playerRuntimeRef.vx, playerRuntimeRef.vz);
    const airborne = !playerRuntimeRef.grounded;

    // Smooth dynamic cloak billow responding to walking, sprinting, and jumping
    if (cloakRef.current) {
      const targetBillow = reducedMotion
        ? 0.14
        : airborne
          ? 0.68
          : 0.12 + Math.min(0.62, speed * 0.062) + Math.sin(t * (3.2 + speed * 0.8)) * 0.045;
      cloakRef.current.rotation.x = THREE.MathUtils.lerp(
        cloakRef.current.rotation.x,
        targetBillow,
        Math.min(1, dt * 8),
      );
    }

    // Gentle pendulum lantern sway while striding
    if (lanternRef.current && !reducedMotion) {
      const swayAmp = 0.05 + Math.min(0.24, speed * 0.028);
      lanternRef.current.rotation.z = Math.sin(t * (2.6 + speed * 0.7)) * swayAmp;
      lanternRef.current.rotation.x = Math.cos(t * (2.2 + speed * 0.5)) * swayAmp * 0.6;
    }

    // Diegetic Verdant Sigil charm hovering subtly behind the shoulder once recovered
    if (sigilCharmRef.current && hasVerdantSigil && !reducedMotion) {
      sigilCharmRef.current.rotation.y = t * 1.6;
      sigilCharmRef.current.position.y = 0.28 + Math.sin(t * 2.5) * 0.025;
    }
  });

  return (
    <group>
      {/* Draped fantasy shoulder mantle & golden travel scarf */}
      <mesh castShadow position={[0, 0.155, 0.005]} rotation={[0.08, 0, 0]}>
        <cylinderGeometry args={[0.115, 0.185, 0.085, 7]} />
        <meshStandardMaterial color={theme.mantleColor} roughness={0.85} flatShading />
      </mesh>
      <mesh castShadow position={[0, 0.188, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.095, 0.028, 6, 10]} />
        <meshStandardMaterial color={theme.scarfColor} roughness={0.72} flatShading />
      </mesh>
      {/* Golden chest clasp emblem */}
      <mesh position={[0, 0.158, 0.112]}>
        <octahedronGeometry args={[0.026, 0]} />
        <meshStandardMaterial
          color={theme.trimColor}
          emissive={theme.trimColor}
          emissiveIntensity={0.35}
          metalness={0.45}
          roughness={0.32}
          flatShading
        />
      </mesh>

      {/* Flowing layered traveler's cloak pivoted from upper back shoulders */}
      <group ref={cloakRef} position={[0, 0.165, -0.072]}>
        {/* Upper cape drape */}
        <mesh castShadow position={[0, -0.14, -0.028]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.26, 0.28, 0.028]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.86} flatShading />
        </mesh>
        {/* Tapered lower cloak tail */}
        <mesh castShadow position={[0, -0.29, -0.048]} rotation={[0.15, 0, 0]}>
          <coneGeometry args={[0.165, 0.19, 4]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.88} flatShading />
        </mesh>
        {/* Subtle golden embroidered cloak hem trim */}
        <mesh position={[0, -0.27, -0.036]}>
          <boxGeometry args={[0.25, 0.022, 0.032]} />
          <meshStandardMaterial color={theme.trimColor} roughness={0.55} flatShading />
        </mesh>
      </group>

      {/* Weathered leather expedition backpack + rolled map parchment */}
      <group position={[0, 0.1, -0.105]}>
        <mesh castShadow>
          <boxGeometry args={[0.17, 0.18, 0.09]} />
          <meshStandardMaterial color="#594230" roughness={0.9} flatShading />
        </mesh>
        {/* Brass buckle flap */}
        <mesh position={[0, 0.025, -0.048]}>
          <boxGeometry args={[0.15, 0.06, 0.016]} />
          <meshStandardMaterial color="#6e523a" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, -0.005, -0.058]}>
          <boxGeometry args={[0.036, 0.028, 0.014]} />
          <meshStandardMaterial color="#d6b779" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Rolled explorer's bedroll / parchment scroll atop pack */}
        <mesh castShadow position={[0, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.038, 0.038, 0.22, 7]} />
          <meshStandardMaterial color="#cbb994" roughness={0.85} flatShading />
        </mesh>
        {/* Straps around scroll */}
        <mesh position={[-0.065, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.041, 0.041, 0.018, 7]} />
          <meshStandardMaterial color="#4a3525" roughness={0.9} />
        </mesh>
        <mesh position={[0.065, 0.115, 0.005]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.041, 0.041, 0.018, 7]} />
          <meshStandardMaterial color="#4a3525" roughness={0.9} />
        </mesh>

        {/* Swinging warm brass explorer's lantern clipped to pack corner */}
        <group ref={lanternRef} position={[0.095, -0.05, -0.035]}>
          <mesh position={[0, -0.025, 0]}>
            <cylinderGeometry args={[0.026, 0.02, 0.018, 6]} />
            <meshStandardMaterial color="#735b3c" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.065, 0]}>
            <octahedronGeometry args={[0.032, 0]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffb84d"
              emissiveIntensity={1.9}
              roughness={0.2}
            />
          </mesh>
          <pointLight
            position={[0, -0.065, -0.05]}
            color="#ffcb7a"
            intensity={1.55}
            distance={6.5}
            decay={2}
          />
        </group>
      </group>

      {/* Diegetic Verdant Sigil charm hovering above left shoulder once collected */}
      {hasVerdantSigil ? (
        <group ref={sigilCharmRef} position={[-0.14, 0.28, -0.05]}>
          <mesh>
            <octahedronGeometry args={[0.036, 0]} />
            <meshStandardMaterial
              color="#62f2c3"
              emissive="#47d9aa"
              emissiveIntensity={2.1}
              flatShading
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.056, 0.008, 5, 12]} />
            <meshStandardMaterial
              color="#e4c37b"
              emissive="#d6b779"
              emissiveIntensity={1.4}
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
        {/* Sculpted pointed traveler's hood framing the head */}
        <mesh castShadow position={[0, 0.06, -0.035]} rotation={[-0.36, 0, 0]}>
          <coneGeometry args={[0.165, 0.23, 6]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.84} flatShading />
        </mesh>
        {/* Hood cowl brim */}
        <mesh castShadow position={[0, 0.015, 0.01]} rotation={[0.15, 0, 0]}>
          <torusGeometry args={[0.12, 0.036, 6, 9]} />
          <meshStandardMaterial color={theme.mantleColor} roughness={0.84} flatShading />
        </mesh>
        {/* Golden hood finial brooch */}
        <mesh position={[0, 0.125, 0.085]}>
          <octahedronGeometry args={[0.022, 0]} />
          <meshStandardMaterial
            color={theme.trimColor}
            emissive={theme.trimColor}
            emissiveIntensity={0.45}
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
          <torusGeometry args={[0.125, 0.014, 6, 14]} />
          <meshStandardMaterial
            color="#e0c27d"
            metalness={0.55}
            roughness={0.3}
            emissive="#d6b779"
            emissiveIntensity={0.3}
          />
        </mesh>
        <mesh position={[0, 0.01, 0.125]}>
          <octahedronGeometry args={[0.026, 0]} />
          <meshStandardMaterial
            color="#7ce8d8"
            emissive="#5ad8c8"
            emissiveIntensity={1.5}
            flatShading
          />
        </mesh>
      </group>
    );
  }

  if (theme.headgear === "cowl") {
    return (
      <group position={[0, 0.15, -0.02]}>
        {/* Stylized wide-brimmed woodland ranger hat */}
        <mesh castShadow position={[0, 0.01, 0]} rotation={[-0.08, 0, 0]}>
          <cylinderGeometry args={[0.19, 0.21, 0.024, 8]} />
          <meshStandardMaterial color={theme.mantleColor} roughness={0.86} flatShading />
        </mesh>
        <mesh castShadow position={[0, 0.095, -0.015]} rotation={[-0.18, 0, 0]}>
          <coneGeometry args={[0.115, 0.19, 6]} />
          <meshStandardMaterial color={theme.cloakColor} roughness={0.84} flatShading />
        </mesh>
        <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.112, 0.015, 5, 10]} />
          <meshStandardMaterial color={theme.scarfColor} roughness={0.7} />
        </mesh>
      </group>
    );
  }

  // Shrine Warden ceremonial golden crest
  return (
    <group position={[0, 0.19, 0.01]}>
      <mesh position={[-0.08, 0.04, 0]} rotation={[0, 0, 0.45]}>
        <coneGeometry args={[0.025, 0.13, 4]} />
        <meshStandardMaterial color="#e4c37b" metalness={0.5} roughness={0.35} flatShading />
      </mesh>
      <mesh position={[0.08, 0.04, 0]} rotation={[0, 0, -0.45]}>
        <coneGeometry args={[0.025, 0.13, 4]} />
        <meshStandardMaterial color="#e4c37b" metalness={0.5} roughness={0.35} flatShading />
      </mesh>
      <mesh position={[0, 0.03, 0.06]}>
        <octahedronGeometry args={[0.03, 0]} />
        <meshStandardMaterial color="#62f2c3" emissive="#47d9aa" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

/**
 * Carved ancient wayfarer walking staff mounted in the right hand/arm bone.
 * Crystal tip glows softly, intensifying once the Verdant Sigil is claimed.
 */
function WayfarerStaff({ crystalColor, resonant }: { crystalColor: string; resonant: boolean }) {
  return (
    <group position={[-0.055, -0.075, 0.06]} rotation={[0.22, 0, -0.08]}>
      {/* Carved timber shaft */}
      <mesh castShadow position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.014, 0.018, 0.72, 6]} />
        <meshStandardMaterial color="#594330" roughness={0.9} flatShading />
      </mesh>
      {/* Brass cradle ring */}
      <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.042, 0.009, 5, 10]} />
        <meshStandardMaterial color="#d6b779" metalness={0.55} roughness={0.32} />
      </mesh>
      {/* Floating runic crystal tip */}
      <mesh position={[0, 0.485, 0]}>
        <octahedronGeometry args={[0.034, 0]} />
        <meshStandardMaterial
          color={resonant ? "#62f2c3" : crystalColor}
          emissive={resonant ? "#47e6b5" : crystalColor}
          emissiveIntensity={resonant ? 2.2 : 1.05}
          roughness={0.2}
          flatShading
        />
      </mesh>
    </group>
  );
}

/**
 * Lightweight stylized low-poly footstep dust puffs during sprinting or jump landing.
 */
function ExplorerStepDust() {
  const puffsRef = useRef<THREE.InstancedMesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const particlesRef = useRef(
    Array.from({ length: 10 }, () => ({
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
        color: "#cfd9cc",
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    [],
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
      (playerRuntimeRef.sprinting && playerRuntimeRef.grounded && spawnAccumRef.current > 0.12) ||
      landed
    ) {
      spawnAccumRef.current = 0;
      const count = landed ? 3 : 1;
      for (let k = 0; k < count; k++) {
        const p = particles[nextIdxRef.current % particles.length]!;
        nextIdxRef.current += 1;
        p.life = 0.001;
        p.maxLife = landed ? 0.55 : 0.42;
        p.x = (Math.random() - 0.5) * 0.45;
        p.y = 0.08;
        p.z = -0.25 - Math.random() * 0.25;
        p.vy = 0.55 + Math.random() * 0.45;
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

  return <instancedMesh ref={puffsRef} args={[geo, mat, 10]} frustumCulled={false} />;
}

function RiggedExplorer({ avatarKey }: { avatarKey: AvatarKey }) {
  const url = MODEL_PATHS.characters[avatarKey];
  const theme = OUTFIT_THEMES[avatarKey];
  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const gltf = useGLTF(url);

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

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    mixer.update(clampedDelta);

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
      <primitive object={clonedScene} scale={1.92} />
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
      <ExplorerStepDust />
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
