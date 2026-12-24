"use client";

import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect } from "react";
import * as THREE from "three";
import { ThirdPersonCamera } from "@/game/camera/ThirdPersonCamera";
import { PlayerController } from "@/game/character/PlayerController";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import { NexusRegion } from "@/game/regions/NexusRegion";
import { VerdantHollowRegion } from "@/game/regions/VerdantHollowRegion";
import { RuntimeCoordinator } from "@/game/runtime/RuntimeCoordinator";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { CanonicalRegionId } from "@/types/game";

interface GameCanvasProps {
  onRequestRegionChange: (targetRegionId: CanonicalRegionId, fromPortal: boolean) => void;
}

export function GameCanvas({ onRequestRegionChange }: GameCanvasProps) {
  const currentRegionId = usePlayerStore((state) => state.currentRegionId);
  const activeSpawn = usePlayerStore((state) => state.activeSpawn);
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const lightingMood = useGameUIStore((state) => state.settings.lightingMood);
  const isRegionTransitioning = useGameUIStore((state) => state.isRegionTransitioning);
  const activeModal = useGameUIStore((state) => state.activeModal);

  const manifest = getRegionManifest(currentRegionId);
  const activeFogColor =
    currentRegionId === "region.verdant_hollow"
      ? VERDANT_LIGHTING_MOODS[lightingMood].fogColor
      : manifest.environment.fogColor;

  const presetSpec = QUALITY_PRESET_CONFIGS[qualityPreset];
  const dpr: [number, number] = [presetSpec.dprRange[0], presetSpec.dprRange[1]];
  const baseFogFar = manifest.environment.fogFar * presetSpec.fogDistanceScale;

  // Expand sky clarity during Observatory Celestial Horizon Vista so distant floating realms shine crisply
  const inObservatory = activeModal === "observatory_vista";
  const fogNear = inObservatory ? 68 : manifest.environment.fogNear;
  const fogFar = inObservatory ? 195 : baseFogFar;

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#060b0a]">
      <Canvas
        shadows={presetSpec.shadowsEnabled}
        dpr={dpr}
        camera={{ fov: 56, near: 0.25, far: fogFar + 65, position: [0, 5, 22] }}
        gl={{
          antialias: presetSpec.antialias,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={[activeFogColor]} />
        <fog attach="fog" args={[activeFogColor, fogNear, fogFar]} />

        <Suspense fallback={null}>
          {/* Keying Physics on currentRegionId guarantees clean Rapier world teardown on region switch */}
          <Physics
            key={currentRegionId}
            gravity={[0, -18, 0]}
            paused={isRegionTransitioning || activeModal !== "none"}
          >
            {currentRegionId === "region.nexus" ? <NexusRegion /> : null}
            {currentRegionId === "region.verdant_hollow" ? <VerdantHollowRegion /> : null}

            <PlayerController regionId={currentRegionId} spawn={activeSpawn} />
            <ThirdPersonCamera regionId={currentRegionId} />
          </Physics>

          <RuntimeCoordinator
            regionId={currentRegionId}
            onRequestRegionChange={onRequestRegionChange}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
