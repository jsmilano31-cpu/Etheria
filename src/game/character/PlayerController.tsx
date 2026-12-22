"use client";

import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { audioManager } from "@/game/audio/AudioManager";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { getTerrainHeight } from "@/game/environment/terrain";
import {
  playerRuntimeRef,
  resetPlayerRuntimeRef,
  runtimeMetricsRef,
} from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { CanonicalRegionId, RegionSpawnPoint } from "@/types/game";
import { PlayerModel } from "./PlayerModel";

interface PlayerControllerProps {
  regionId: CanonicalRegionId;
  spawn: RegionSpawnPoint;
}

const WALK_SPEED = 5.6;
const RUN_SPEED = 9.4;
const JUMP_IMPULSE = 6.9;
const ACCEL = 16;
const DECEL = 14;
const CAPSULE_CENTER_OFFSET = 0.82;

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function PlayerController({ regionId, spawn }: PlayerControllerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualGroupRef = useRef<THREE.Group>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const jumpQueuedRef = useRef(false);
  const lastGroundedTimeRef = useRef(0);
  const wasGroundedRef = useRef(true);
  const footstepTimerRef = useRef(0);
  const hasMovedRef = useRef(false);

  const avatarKey = useGameUIStore((state) => state.settings.avatarKey);
  const manifest = getRegionManifest(regionId);

  // Sync spawn on region mount or spawn change
  useEffect(() => {
    const groundY = getTerrainHeight(regionId, spawn.position[0], spawn.position[2]);
    const safeY = Math.max(spawn.position[1], groundY + CAPSULE_CENTER_OFFSET + 0.15);
    resetPlayerRuntimeRef(spawn.position[0], safeY, spawn.position[2], spawn.rotation);

    const body = bodyRef.current;
    if (body) {
      body.setTranslation({ x: spawn.position[0], y: safeY, z: spawn.position[2] }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [regionId, spawn]);

  // Keyboard bindings with automatic modal / input-focus suppression
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableElement(e.target)) return;
      const ui = useGameUIStore.getState();
      if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
        return;
      }

      const code = e.code;
      keysRef.current.add(code);
      if (code === "Space") {
        jumpQueuedRef.current = true;
      }
      audioManager.unlock();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
      jumpQueuedRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const dt = Math.min(delta, 0.05);
    const now = state.clock.elapsedTime;
    const ui = useGameUIStore.getState();
    const inputLocked =
      ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none";

    if (inputLocked) {
      keysRef.current.clear();
      jumpQueuedRef.current = false;
    }

    const pos = body.translation();
    const vel = body.linvel();

    // Fall safety recovery (never let player fall infinitely off The Nexus floating island)
    if (pos.y < -10) {
      const groundY = getTerrainHeight(regionId, spawn.position[0], spawn.position[2]);
      body.setTranslation(
        { x: spawn.position[0], y: groundY + CAPSULE_CENTER_OFFSET + 0.5, z: spawn.position[2] },
        true,
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    // Soft region bounds check (prevents walking off Nexus precipice or escaping valley ridges)
    let clampedX = pos.x;
    let clampedZ = pos.z;
    let outOfBounds = false;
    if (manifest.bounds.shape === "circle" && manifest.bounds.radius) {
      const dist = Math.hypot(pos.x, pos.z);
      const maxR = manifest.bounds.radius - 1.2;
      if (dist > maxR) {
        const ratio = maxR / dist;
        clampedX = pos.x * ratio;
        clampedZ = pos.z * ratio;
        outOfBounds = true;
      }
    } else if (manifest.bounds.shape === "box") {
      const maxX = (manifest.bounds.halfExtentX ?? 54) - 1;
      const maxZ = (manifest.bounds.halfExtentZ ?? 54) - 1;
      if (Math.abs(pos.x) > maxX) {
        clampedX = Math.sign(pos.x) * maxX;
        outOfBounds = true;
      }
      if (Math.abs(pos.z) > maxZ) {
        clampedZ = Math.sign(pos.z) * maxZ;
        outOfBounds = true;
      }
    }

    if (outOfBounds) {
      body.setTranslation({ x: clampedX, y: pos.y, z: clampedZ }, true);
    }

    // Compute camera-relative input direction
    const keys = keysRef.current;
    let moveForward = 0;
    let moveRight = 0;
    if (!inputLocked) {
      if (keys.has("KeyW") || keys.has("ArrowUp")) moveForward += 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) moveForward -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) moveRight += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) moveRight -= 1;
    }

    const inputLen = Math.hypot(moveForward, moveRight);
    const sprinting =
      !inputLocked && (keys.has("ShiftLeft") || keys.has("ShiftRight")) && inputLen > 0;
    const maxSpeed = sprinting ? RUN_SPEED : WALK_SPEED;

    let targetVx = 0;
    let targetVz = 0;

    if (inputLen > 0.01) {
      const nf = moveForward / inputLen;
      const nr = moveRight / inputLen;
      const camYaw = playerRuntimeRef.cameraYaw;

      // Forward along -sin(camYaw), -cos(camYaw); Right along cos(camYaw), -sin(camYaw)
      const dirX = -Math.sin(camYaw) * nf + Math.cos(camYaw) * nr;
      const dirZ = -Math.cos(camYaw) * nf - Math.sin(camYaw) * nr;

      targetVx = dirX * maxSpeed;
      targetVz = dirZ * maxSpeed;

      // Smoothly turn character toward movement direction & record turn rate for cloak banking
      const desiredYaw = Math.atan2(dirX, dirZ);
      const yawStep = shortestAngleDelta(playerRuntimeRef.yaw, desiredYaw);
      const appliedYaw = yawStep * Math.min(1, dt * 11);
      playerRuntimeRef.yaw += appliedYaw;
      const instantTurnRate = THREE.MathUtils.clamp(appliedYaw / Math.max(0.016, dt), -6, 6);
      playerRuntimeRef.turnRate = THREE.MathUtils.lerp(
        playerRuntimeRef.turnRate,
        instantTurnRate,
        Math.min(1, dt * 10),
      );

      if (!hasMovedRef.current && ui.controlsHintVisible) {
        hasMovedRef.current = true;
        ui.dismissControlsHint();
      }
    } else {
      playerRuntimeRef.turnRate = THREE.MathUtils.lerp(
        playerRuntimeRef.turnRate,
        0,
        Math.min(1, dt * 9),
      );
    }

    const rate = inputLen > 0.01 ? ACCEL : DECEL;
    const nextVx = THREE.MathUtils.lerp(vel.x, targetVx, Math.min(1, dt * rate));
    const nextVz = THREE.MathUtils.lerp(vel.z, targetVz, Math.min(1, dt * rate));

    // Stable ground detection combining terrain surface height and vertical velocity
    const terrainY = getTerrainHeight(regionId, clampedX, clampedZ);
    const feetY = pos.y - CAPSULE_CENTER_OFFSET;
    const nearGround = feetY <= terrainY + 0.32 && Math.abs(vel.y) < 1.35;

    if (!wasGroundedRef.current && nearGround) {
      playerRuntimeRef.landImpactTime = now;
    }
    wasGroundedRef.current = nearGround;

    if (nearGround) {
      lastGroundedTimeRef.current = now;
    }
    const canJump = now - lastGroundedTimeRef.current < 0.14;

    let nextVy = vel.y;
    if (jumpQueuedRef.current && canJump && !inputLocked) {
      nextVy = JUMP_IMPULSE;
      lastGroundedTimeRef.current = -10;
      audioManager.playFootstep(regionId === "region.nexus" ? "stone" : "grass");
    }
    jumpQueuedRef.current = false;

    body.setLinvel({ x: nextVx, y: nextVy, z: nextVz }, true);

    // Update shared mutable runtime ref (zero React renders!)
    const horizSpeed = Math.hypot(nextVx, nextVz);
    playerRuntimeRef.x = clampedX;
    playerRuntimeRef.y = feetY;
    playerRuntimeRef.z = clampedZ;
    playerRuntimeRef.vx = nextVx;
    playerRuntimeRef.vy = nextVy;
    playerRuntimeRef.vz = nextVz;
    playerRuntimeRef.grounded = nearGround;
    playerRuntimeRef.sprinting = sprinting && horizSpeed > 5.8;

    // Determine locomotion state for AnimationMixer
    if (now < playerRuntimeRef.interactAnimUntil) {
      playerRuntimeRef.locomotion = "interact";
    } else if (now < playerRuntimeRef.inspectAnimUntil) {
      playerRuntimeRef.locomotion = "inspect";
    } else if (!nearGround && nextVy > 0.8) {
      playerRuntimeRef.locomotion = "jump";
    } else if (!nearGround && nextVy < -1.2) {
      playerRuntimeRef.locomotion = "fall";
    } else if (horizSpeed > 6.4) {
      playerRuntimeRef.locomotion = "run";
    } else if (horizSpeed > 0.45) {
      playerRuntimeRef.locomotion = "walk";
    } else {
      playerRuntimeRef.locomotion = "idle";
    }

    // Subtle footstep cadence
    if (nearGround && horizSpeed > 1.2) {
      footstepTimerRef.current += dt * (sprinting ? 1.55 : 1);
      if (footstepTimerRef.current >= 0.42) {
        footstepTimerRef.current = 0;
        audioManager.playFootstep(regionId === "region.nexus" ? "stone" : "grass");
      }
    } else {
      footstepTimerRef.current = 0.25;
    }

    // Apply visual yaw
    if (visualGroupRef.current) {
      visualGroupRef.current.rotation.y = playerRuntimeRef.yaw;
    }

    // Keep test-only debug hook updated if needed
    if (typeof window !== "undefined") {
      (window as unknown as { __ETHERIA_DEBUG__?: unknown }).__ETHERIA_DEBUG__ = {
        getPosition: () => ({
          x: playerRuntimeRef.x,
          y: playerRuntimeRef.y,
          z: playerRuntimeRef.z,
        }),
        getRegion: () => usePlayerStore.getState().currentRegionId,
        getMetrics: () => ({ ...runtimeMetricsRef }),
        teleport: (x: number, z: number) => {
          const gy = getTerrainHeight(usePlayerStore.getState().currentRegionId, x, z);
          body.setTranslation({ x, y: gy + CAPSULE_CENTER_OFFSET + 0.2, z }, true);
          body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        },
      };
    }
  });

  const initialGroundY = getTerrainHeight(regionId, spawn.position[0], spawn.position[2]);
  const initialY = Math.max(spawn.position[1], initialGroundY + CAPSULE_CENTER_OFFSET + 0.15);

  return (
    <RigidBody
      ref={bodyRef}
      type="dynamic"
      colliders={false}
      lockRotations
      position={[spawn.position[0], initialY, spawn.position[2]]}
      linearDamping={0.2}
      friction={0.1}
      name="player-body"
    >
      <CapsuleCollider args={[0.45, 0.34]} />
      <group ref={visualGroupRef} position={[0, -CAPSULE_CENTER_OFFSET, 0]}>
        <PlayerModel avatarKey={avatarKey} />
      </group>
    </RigidBody>
  );
}
