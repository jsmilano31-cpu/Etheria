"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRapier } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  INTRO_REDUCED_DURATION,
  INTRO_TOTAL_DURATION,
  sampleIntroCameraPose,
  sampleShrineCinematicPose,
  SHRINE_CINEMATIC_DURATION,
} from "@/game/camera/introCinematic";
import { getTerrainHeight } from "@/game/environment/terrain";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import type { CanonicalRegionId } from "@/types/game";

const MIN_PITCH = -0.22;
const MAX_PITCH = 1.05;
const MIN_DISTANCE = 4.5;
const MAX_DISTANCE = 11.0;

interface ThirdPersonCameraProps {
  regionId: CanonicalRegionId;
}

export function ThirdPersonCamera({ regionId }: ThirdPersonCameraProps) {
  const { camera, gl } = useThree();
  const { rapier, world } = useRapier();

  const targetDistanceRef = useRef(useGameUIStore.getState().settings.cameraDistance);
  const currentDistanceRef = useRef(useGameUIStore.getState().settings.cameraDistance);
  const smoothedLookAtRef = useRef(new THREE.Vector3(0, 1.5, 16));
  const smoothedCamPosRef = useRef(new THREE.Vector3(0, 4.5, 22));
  const isDraggingRef = useRef(false);
  const lastSeenCinematicNonceRef = useRef(0);
  const cinematicElapsedRef = useRef(0);

  const activeCinematic = useGameUIStore((state) => state.activeCinematic);
  const cinematicNonce = useGameUIStore((state) => state.cinematicNonce);

  // Release pointer lock & align camera angles whenever a cinematic starts or replays
  useEffect(() => {
    if (activeCinematic !== "none") {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      if (activeCinematic === "intro") {
        playerRuntimeRef.cameraYaw = 0;
        playerRuntimeRef.cameraPitch = 0.34;
      }
    }
  }, [activeCinematic, cinematicNonce]);

  // Sync camera distance when changed in Settings
  const settingsCameraDistance = useGameUIStore((state) => state.settings.cameraDistance);
  useEffect(() => {
    targetDistanceRef.current = THREE.MathUtils.clamp(
      settingsCameraDistance,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );
  }, [settingsCameraDistance]);

  // Reset camera anchor smoothly when region switches
  useEffect(() => {
    smoothedLookAtRef.current.set(
      playerRuntimeRef.x,
      playerRuntimeRef.y + 1.45,
      playerRuntimeRef.z,
    );
  }, [regionId]);

  useEffect(() => {
    const domElement = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      const ui = useGameUIStore.getState();
      if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
        return;
      }
      isDraggingRef.current = true;

      // Request pointer lock on primary click inside the game canvas for seamless camera look
      if (e.button === 0 && document.pointerLockElement !== domElement) {
        try {
          domElement.requestPointerLock?.();
        } catch {
          // Pointer lock optional; drag fallback stays active
        }
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const ui = useGameUIStore.getState();
      if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
        return;
      }

      const isLocked = document.pointerLockElement === domElement;
      if (!isLocked && !isDraggingRef.current) return;

      const sensitivity = 0.0024 * ui.settings.mouseSensitivity;
      playerRuntimeRef.cameraYaw -= e.movementX * sensitivity;
      playerRuntimeRef.cameraPitch = THREE.MathUtils.clamp(
        playerRuntimeRef.cameraPitch + e.movementY * sensitivity,
        MIN_PITCH,
        MAX_PITCH,
      );
    };

    const onWheel = (e: WheelEvent) => {
      const ui = useGameUIStore.getState();
      if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
        return;
      }
      targetDistanceRef.current = THREE.MathUtils.clamp(
        targetDistanceRef.current + Math.sign(e.deltaY) * 0.55,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    };

    const onPointerLockChange = () => {
      useGameUIStore.getState().setPointerLocked(document.pointerLockElement === domElement);
    };

    domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);
    domElement.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("pointerlockchange", onPointerLockChange);

    return () => {
      domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      domElement.removeEventListener("wheel", onWheel);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
    };
  }, [gl.domElement]);

  // Release pointer lock automatically when any modal opens
  const activeModal = useGameUIStore((state) => state.activeModal);
  useEffect(() => {
    if (activeModal !== "none" && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [activeModal]);

  const idealPos = useRef(new THREE.Vector3());
  const pivotPos = useRef(new THREE.Vector3());
  const rayDir = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const ui = useGameUIStore.getState();
    const reducedMotion = ui.settings.reducedMotion;

    // ======================== REAL-TIME 3D CINEMATIC CAMERA ========================
    if (ui.activeCinematic !== "none") {
      if (lastSeenCinematicNonceRef.current !== ui.cinematicNonce) {
        lastSeenCinematicNonceRef.current = ui.cinematicNonce;
        cinematicElapsedRef.current = 0;
      }
      // Cap per-frame advance so GPU/shader hitches never skip past the opening beats
      cinematicElapsedRef.current += Math.min(delta, 0.1);
      const elapsed = cinematicElapsedRef.current;

      if (ui.activeCinematic === "intro" && regionId === "region.nexus") {
        const duration = reducedMotion ? INTRO_REDUCED_DURATION : INTRO_TOTAL_DURATION;
        const playerPos: [number, number, number] = [
          playerRuntimeRef.x,
          playerRuntimeRef.y,
          playerRuntimeRef.z,
        ];
        const pose = sampleIntroCameraPose(
          reducedMotion ? INTRO_TOTAL_DURATION : elapsed,
          playerPos,
          targetDistanceRef.current,
        );

        smoothedCamPosRef.current.set(pose.position[0], pose.position[1], pose.position[2]);
        smoothedLookAtRef.current.set(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
        camera.position.copy(smoothedCamPosRef.current);
        camera.lookAt(smoothedLookAtRef.current);

        if (elapsed >= duration) {
          ui.finishCinematic();
        }
        return;
      }

      if (ui.activeCinematic === "shrine_awakening" && regionId === "region.verdant_hollow") {
        const shrineBaseY = getTerrainHeight("region.verdant_hollow", 0, -18);
        const pose = sampleShrineCinematicPose(elapsed, shrineBaseY, [
          playerRuntimeRef.x,
          playerRuntimeRef.y,
          playerRuntimeRef.z,
        ]);

        smoothedCamPosRef.current.set(pose.position[0], pose.position[1], pose.position[2]);
        smoothedLookAtRef.current.set(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
        camera.position.copy(smoothedCamPosRef.current);
        camera.lookAt(smoothedLookAtRef.current);

        if (elapsed >= SHRINE_CINEMATIC_DURATION) {
          ui.finishCinematic();
        }
        return;
      }
    }

    pivotPos.current.set(playerRuntimeRef.x, playerRuntimeRef.y + 1.48, playerRuntimeRef.z);

    const yaw = playerRuntimeRef.cameraYaw;
    const pitch = playerRuntimeRef.cameraPitch;
    const desiredDist = targetDistanceRef.current;

    // Centered behind character
    const horizDist = Math.cos(pitch) * desiredDist;
    const vertOffset = Math.sin(pitch) * desiredDist;

    idealPos.current.set(
      pivotPos.current.x + Math.sin(yaw) * horizDist,
      pivotPos.current.y + vertOffset + 0.35,
      pivotPos.current.z + Math.cos(yaw) * horizDist,
    );

    // 1. Rapier raycast collision avoidance against walls, ruins, and terrain
    let safeDist = desiredDist;
    rayDir.current.subVectors(idealPos.current, pivotPos.current);
    const rawLength = rayDir.current.length();
    if (rawLength > 0.1) {
      rayDir.current.divideScalar(rawLength);
      const ray = new rapier.Ray(
        { x: pivotPos.current.x, y: pivotPos.current.y, z: pivotPos.current.z },
        { x: rayDir.current.x, y: rayDir.current.y, z: rayDir.current.z },
      );
      const hit = world.castRay(ray, rawLength, true);
      if (hit && hit.timeOfImpact > 0.65 && hit.timeOfImpact < rawLength) {
        safeDist = Math.max(1.8, hit.timeOfImpact - 0.45);
      }
    }

    // 2. Terrain surface clearance check along the camera ray
    const clampedRatio = safeDist / Math.max(0.01, rawLength);
    const camX = THREE.MathUtils.lerp(pivotPos.current.x, idealPos.current.x, clampedRatio);
    const camZ = THREE.MathUtils.lerp(pivotPos.current.z, idealPos.current.z, clampedRatio);
    let camY = THREE.MathUtils.lerp(pivotPos.current.y, idealPos.current.y, clampedRatio);

    const terrainUnderCam = getTerrainHeight(regionId, camX, camZ);
    if (camY < terrainUnderCam + 0.7) {
      camY = terrainUnderCam + 0.7;
    }

    // Smooth camera pull-in faster than relax-out so obstacles never clip even briefly
    const distLerpSpeed = safeDist < currentDistanceRef.current ? 18 : 6;
    currentDistanceRef.current = THREE.MathUtils.lerp(
      currentDistanceRef.current,
      safeDist,
      Math.min(1, dt * distLerpSpeed),
    );

    const followLerp = reducedMotion ? 1 : Math.min(1, dt * 10);
    smoothedLookAtRef.current.lerp(pivotPos.current, followLerp);
    smoothedCamPosRef.current.lerp(new THREE.Vector3(camX, camY, camZ), followLerp);

    camera.position.copy(smoothedCamPosRef.current);
    camera.lookAt(smoothedLookAtRef.current);
  });

  return null;
}
