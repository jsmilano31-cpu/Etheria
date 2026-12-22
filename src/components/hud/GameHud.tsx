"use client";

import { useEffect } from "react";
import { RegionArrivalBanner } from "@/components/hud/RegionArrivalBanner";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import { useSaveStore } from "@/stores/save.store";

export function GameHud() {
  const currentRegionId = usePlayerStore((state) => state.currentRegionId);
  const currentLocationName = useGameUIStore((state) => state.currentLocationName);
  const activePrompt = useGameUIStore((state) => state.activePrompt);
  const discoveryToast = useGameUIStore((state) => state.discoveryToast);
  const audioCaption = useGameUIStore((state) => state.audioCaption);
  const activeModal = useGameUIStore((state) => state.activeModal);
  const activeCinematic = useGameUIStore((state) => state.activeCinematic);
  const controlsHintVisible = useGameUIStore((state) => state.controlsHintVisible);
  const showDiscoveryToast = useGameUIStore((state) => state.showDiscoveryToast);
  const openJournal = useGameUIStore((state) => state.openJournal);
  const setActiveModal = useGameUIStore((state) => state.setActiveModal);

  const saveStatus = useSaveStore((state) => state.status);

  const manifest = getRegionManifest(currentRegionId);

  // Auto-dismiss discovery toast cleanly
  useEffect(() => {
    if (!discoveryToast) return;
    const timer = window.setTimeout(() => {
      showDiscoveryToast(null);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [discoveryToast, showDiscoveryToast]);

  // Auto-fade audio clue caption
  useEffect(() => {
    if (!audioCaption) return;
    const timer = window.setTimeout(() => {
      useGameUIStore.setState((state) =>
        state.audioCaption?.id === audioCaption.id ? { audioCaption: null } : state,
      );
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [audioCaption]);

  if (activeModal !== "none" || activeCinematic !== "none") {
    return null;
  }

  return (
    <>
      <RegionArrivalBanner />
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
        {/* Top row: Region/Location (top-left) + Compact Menu triggers (top-right) */}
        <div className="flex items-start justify-between gap-4">
          <div className="bg-gradient-to-r from-[#060b0a]/65 via-[#060b0a]/35 to-transparent px-4 py-2.5 backdrop-blur-[2px]">
            <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.28em] text-[#eef2ea] uppercase">
              {manifest.name}
            </p>
            <p className="mt-0.5 text-xs tracking-[0.18em] text-[#d6b779] uppercase">
              {currentLocationName}
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openJournal("atlas")}
                aria-label="Open Journal (J)"
                className="cursor-pointer border border-[#eef2ea]/15 bg-[#081210]/70 px-3.5 py-1.5 text-xs tracking-[0.2em] text-[#d5e0da] uppercase backdrop-blur-sm transition hover:border-[#d6b779]/70 hover:text-[#eef2ea]"
              >
                Journal <span className="ml-1 text-[#d6b779]">[J]</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("map")}
                aria-label="Open Map (M)"
                className="cursor-pointer border border-[#eef2ea]/15 bg-[#081210]/70 px-3.5 py-1.5 text-xs tracking-[0.2em] text-[#d5e0da] uppercase backdrop-blur-sm transition hover:border-[#d6b779]/70 hover:text-[#eef2ea]"
              >
                Map <span className="ml-1 text-[#d6b779]">[M]</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal("pause")}
                aria-label="Pause Menu (Esc)"
                className="cursor-pointer border border-[#eef2ea]/15 bg-[#081210]/70 px-3.5 py-1.5 text-xs tracking-[0.2em] text-[#d5e0da] uppercase backdrop-blur-sm transition hover:border-[#d6b779]/70 hover:text-[#eef2ea]"
              >
                Menu <span className="ml-1 text-[#9eb0a7]">[Esc]</span>
              </button>
            </div>

            {saveStatus !== "idle" ? (
              <p className="px-1 text-[10px] tracking-[0.22em] text-[#9eb0a7]/80 uppercase">
                {saveStatus === "saving"
                  ? "Recording progress..."
                  : saveStatus === "error"
                    ? "Save warning"
                    : "Saved Locally"}
              </p>
            ) : null}
          </div>
        </div>

        {/* Bottom row: Discovery toast & captions (bottom-left) + Contextual prompt (bottom-center) */}
        <div className="relative flex items-end justify-between">
          {/* Bottom-left notifications */}
          <div className="flex max-w-sm flex-col gap-2">
            {discoveryToast ? (
              <div
                role="status"
                aria-live="polite"
                className="border-l-2 border-[#62f2c3] bg-[#081311]/85 px-4 py-3 backdrop-blur-sm"
              >
                <p className="text-[10px] tracking-[0.28em] text-[#62f2c3] uppercase">Discovery</p>
                <p className="mt-0.5 font-[family-name:var(--font-display)] text-sm tracking-[0.12em] text-[#eef2ea]">
                  {discoveryToast.title}
                </p>
                {discoveryToast.subtitle ? (
                  <p className="mt-0.5 text-xs text-[#9eb0a7]">{discoveryToast.subtitle}</p>
                ) : null}
              </div>
            ) : null}

            {audioCaption ? (
              <p
                role="status"
                aria-live="polite"
                className="bg-[#060b0a]/70 px-3 py-1.5 font-[family-name:var(--font-serif)] text-sm italic text-[#b6c9bf] backdrop-blur-xs"
              >
                ♪ {audioCaption.text}
              </p>
            ) : null}
          </div>

          {/* Bottom-center contextual prompt or subtle initial controls guide */}
          <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2">
            {activePrompt ? (
              <div
                role="status"
                className="flex items-center gap-3 border border-[#d6b779]/55 bg-[#081310]/85 px-5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-sm"
              >
                <span className="flex h-6 w-6 items-center justify-center border border-[#d6b779] font-[family-name:var(--font-display)] text-xs text-[#d6b779]">
                  E
                </span>
                <span className="text-xs tracking-[0.18em] text-[#eef2ea] uppercase">
                  {activePrompt.actionVerb} {activePrompt.label}
                </span>
              </div>
            ) : controlsHintVisible ? (
              <div className="bg-[#060b0a]/65 px-5 py-2 text-center text-[11px] tracking-[0.18em] text-[#b4c6bc] uppercase backdrop-blur-xs">
                WASD Move · Click/Drag Look · Shift Run · Space Jump · E Interact
              </div>
            ) : null}
          </div>

          <div className="hidden w-40 sm:block" />
        </div>
      </div>
    </>
  );
}
