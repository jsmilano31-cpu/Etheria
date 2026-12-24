"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GameHud } from "@/components/hud/GameHud";
import { JournalModal } from "@/components/journal/JournalModal";
import { RegionMapModal } from "@/components/map/RegionMapModal";
import { CinematicOverlay } from "@/components/menus/CinematicOverlay";
import { InspectOverlay } from "@/components/menus/InspectOverlay";
import { NpcDialogueModal } from "@/components/menus/NpcDialogueModal";
import { ObservatoryVistaOverlay } from "@/components/menus/ObservatoryVistaOverlay";
import { PauseMenu } from "@/components/menus/PauseMenu";
import { TravelersRestModal } from "@/components/menus/TravelersRestModal";
import { audioManager } from "@/game/audio/AudioManager";
import { GameCanvas } from "@/game/canvas/GameCanvas";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { detectWebGLSupport, type WebGLSupportReport } from "@/lib/webgl";
import { saveService } from "@/services/save/SaveService";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { CanonicalRegionId } from "@/types/game";
import { LoadingShell } from "./LoadingShell";

export default function PlayShell() {
  const shellPhase = useGameUIStore((state) => state.shellPhase);
  const statusMessage = useGameUIStore((state) => state.statusMessage);
  const loadingProgress = useGameUIStore((state) => state.loadingProgress);
  const isRegionTransitioning = useGameUIStore((state) => state.isRegionTransitioning);
  const transitionTargetName = useGameUIStore((state) => state.transitionTargetName);
  const settings = useGameUIStore((state) => state.settings);

  const setShellPhase = useGameUIStore((state) => state.setShellPhase);
  const setLoadingProgress = useGameUIStore((state) => state.setLoadingProgress);
  const setRegionTransition = useGameUIStore((state) => state.setRegionTransition);
  const hydrateSettingsFromStorage = useGameUIStore((state) => state.hydrateSettingsFromStorage);
  const resetShellState = useGameUIStore((state) => state.resetShellState);

  const [webglReport] = useState<WebGLSupportReport>(() => detectWebGLSupport());

  // Initialize session, check WebGL, hydrate save (continue vs new journey), and boot audio
  useEffect(() => {
    let active = true;
    resetShellState();
    hydrateSettingsFromStorage();

    if (!webglReport.supported) {
      setLoadingProgress(100, "WebGL unavailable in this browser.");
      setShellPhase("webgl_unavailable", "WebGL unavailable in this browser.");
      return () => {
        active = false;
      };
    }

    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");

    async function bootSession() {
      setLoadingProgress(30, "Consulting The Archive...");

      const player = usePlayerStore.getState();
      if (mode === "new") {
        const fresh = player.startNewJourney("local");
        saveService.clearLocalSave();
        saveService.scheduleSave(fresh, true);
      } else {
        const existing = await saveService.loadBestSave();
        if (existing) {
          player.loadFromSaveData(existing);
        } else {
          const fresh = player.startNewJourney("local");
          saveService.scheduleSave(fresh, true);
        }
      }

      if (!active) return;

      const regionId = usePlayerStore.getState().currentRegionId;
      const manifest = getRegionManifest(regionId);
      setLoadingProgress(75, `Entering ${manifest.name}...`);

      useGameUIStore
        .getState()
        .setCurrentLocationName(regionId === "region.nexus" ? "The World Tree" : "Arrival Glade");

      audioManager.syncSettings(useGameUIStore.getState().settings);
      audioManager.setRegionTheme(manifest.audio.theme);

      window.setTimeout(() => {
        if (!active) return;
        setLoadingProgress(100, `${manifest.name} ready.`);
        setShellPhase("ready", `${manifest.name} ready.`);
        const uiState = useGameUIStore.getState();
        uiState.showAudioCaption(manifest.audio.ambientLabel);
        if (mode === "new" && regionId === "region.nexus") {
          uiState.startIntroCinematic();
        } else {
          uiState.showRegionBanner("Returning to", manifest.name, manifest.subtitle);
        }
      }, 280);
    }

    void bootSession();

    return () => {
      active = false;
      audioManager.stopRegionAudio();
      resetShellState();
    };
  }, [
    hydrateSettingsFromStorage,
    resetShellState,
    setLoadingProgress,
    setShellPhase,
    webglReport.supported,
  ]);

  // Keep Web Audio volumes synced whenever settings update
  useEffect(() => {
    audioManager.syncSettings(settings);
  }, [settings]);

  // Global gameplay overlay hotkeys (J = Journal, M = Map, Esc = Pause/Close)
  useEffect(() => {
    if (shellPhase !== "ready") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        e.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      ) {
        return;
      }

      const ui = useGameUIStore.getState();
      if (ui.isRegionTransitioning || ui.activeCinematic !== "none") return;

      if (e.code === "KeyJ") {
        e.preventDefault();
        if (ui.activeModal === "journal") ui.closeModal();
        else if (ui.activeModal === "none") ui.openJournal("atlas");
      } else if (e.code === "KeyM") {
        e.preventDefault();
        if (ui.activeModal === "map") ui.closeModal();
        else if (ui.activeModal === "none") ui.setActiveModal("map");
      } else if (e.code === "Escape") {
        e.preventDefault();
        if (ui.activeModal === "none") {
          ui.setActiveModal("pause");
        } else if (ui.activeModal === "settings") {
          ui.setActiveModal("pause");
        } else {
          ui.closeModal();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shellPhase]);

  // Complete Region Transition Lifecycle (Blueprint Section 4.4 & 12)
  const handleRegionChange = useCallback(
    (targetRegionId: CanonicalRegionId, fromPortal: boolean) => {
      const player = usePlayerStore.getState();
      const targetManifest = getRegionManifest(targetRegionId);

      // 1. Save outgoing region progress immediately
      saveService.scheduleSave(
        player.toSaveData({
          position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
          rotation: playerRuntimeRef.yaw,
        }),
        true,
      );

      // 2. Lock controls & display themed loading transition
      setRegionTransition(true, targetManifest.name, `Traversing toward ${targetManifest.name}...`);
      setLoadingProgress(35, `Unloading previous region...`);

      window.setTimeout(() => {
        // 3. Switch active region (unmounts old region + disposes GPU & Rapier world)
        const destinationSpawn =
          fromPortal && targetRegionId === "region.nexus" && targetManifest.returnSpawn
            ? targetManifest.returnSpawn
            : targetManifest.spawn;

        usePlayerStore.getState().setCurrentRegion(targetRegionId, destinationSpawn);
        useGameUIStore
          .getState()
          .setCurrentLocationName(
            targetRegionId === "region.nexus" ? "Portal Grounds" : "Arrival Glade",
          );
        setLoadingProgress(80, `Awakening ${targetManifest.name}...`);

        // 4. Switch regional audio seamlessly without overlapping tracks
        audioManager.setRegionTheme(targetManifest.audio.theme);

        // 5. Save arrival region state & release player controls
        saveService.scheduleSave(usePlayerStore.getState().toSaveData(destinationSpawn), true);

        window.setTimeout(() => {
          setLoadingProgress(100, `${targetManifest.name} ready.`);
          setRegionTransition(false, null);
          const uiState = useGameUIStore.getState();
          uiState.showAudioCaption(targetManifest.audio.ambientLabel);
          uiState.showRegionBanner("Entering", targetManifest.name, targetManifest.subtitle);
        }, 420);
      }, 420);
    },
    [setLoadingProgress, setRegionTransition],
  );

  if (shellPhase === "booting") {
    return (
      <LoadingShell
        statusMessage={statusMessage}
        progress={loadingProgress}
        hint="The ancient passages remember those who wander."
      />
    );
  }

  if (shellPhase === "webgl_unavailable") {
    return (
      <main className="etheria-atmosphere flex min-h-screen w-full items-center justify-center px-6">
        <section className="max-w-lg border border-[#d6b779]/25 bg-[#0c1613]/85 px-8 py-10 text-center">
          <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.35em] text-[#d6b779] uppercase">
            Compatibility Notice
          </p>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl tracking-[0.12em] text-[#eef2ea]">
            WebGL Is Required
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#9eb0a7]">
            ETHERIA renders an interactive 3D world using WebGL. Enable hardware acceleration in
            your browser settings or use a modern desktop browser with WebGL2 support.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="inline-block border border-[#d6b779]/55 px-6 py-2.5 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/15"
            >
              Return to Title
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060b0a] select-none">
      <GameCanvas onRequestRegionChange={handleRegionChange} />
      <GameHud />
      <CinematicOverlay />
      <JournalModal />
      <RegionMapModal />
      <InspectOverlay />
      <NpcDialogueModal />
      <ObservatoryVistaOverlay />
      <TravelersRestModal />
      <PauseMenu onRequestRegionChange={handleRegionChange} />

      {/* Themed Region Loading Transition Overlay */}
      {isRegionTransitioning ? (
        <div className="fixed inset-0 z-50">
          <LoadingShell
            statusMessage={statusMessage}
            progress={loadingProgress}
            hint={
              transitionTargetName
                ? `Passing through the threshold into ${transitionTargetName}...`
                : "Traversing the pathways of Etheria..."
            }
          />
        </div>
      ) : null}
    </div>
  );
}
