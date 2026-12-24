"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";

interface FollowSunLightProps {
  /** Relative offset from tracked target to sun/moon directional source */
  sunOffset: [number, number, number];
  intensity: number;
  color: string;
  /** Half-extent of the orthographic shadow camera frustum in world meters */
  shadowExtent?: number;
  shadowNear?: number;
  shadowFar?: number;
}

/**
 * Texel-snapped player-following directional light providing crisp, jitter-free,
 * soft-edged shadows across large worlds without stretching a single static shadow map.
 */
export function FollowSunLight({
  sunOffset,
  intensity,
  color,
  shadowExtent = 34,
  shadowNear = 4,
  shadowFar = 145,
}: FollowSunLightProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  const presetSpec = QUALITY_PRESET_CONFIGS[qualityPreset];
  const castShadow = presetSpec.shadowsEnabled;
  const mapSize = presetSpec.shadowMapSize;

  useEffect(() => {
    const light = lightRef.current;
    const target = targetRef.current;
    if (!light || !target) return;
    light.target = target;
    light.shadow.camera.updateProjectionMatrix();
  }, [shadowExtent, shadowNear, shadowFar, mapSize]);

  useFrame(() => {
    const light = lightRef.current;
    const target = targetRef.current;
    if (!light || !target) return;

    // Snap target to exact shadow-map world texel increments to prevent shadow swimming
    const texelSize = (shadowExtent * 2) / mapSize;
    const snapX = Math.round(playerRuntimeRef.x / texelSize) * texelSize;
    const snapZ = Math.round(playerRuntimeRef.z / texelSize) * texelSize;

    target.position.set(snapX, 0, snapZ);
    target.updateMatrixWorld();

    light.position.set(snapX + sunOffset[0], sunOffset[1], snapZ + sunOffset[2]);
  });

  return (
    <>
      <object3D ref={targetRef} position={[0, 0, 0]} />
      <directionalLight
        ref={lightRef}
        position={sunOffset}
        intensity={intensity}
        color={color}
        castShadow={castShadow}
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-camera-near={shadowNear}
        shadow-camera-far={shadowFar}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-bias={-0.00025}
        shadow-normalBias={0.045}
        shadow-radius={2.5}
      />
    </>
  );
}
