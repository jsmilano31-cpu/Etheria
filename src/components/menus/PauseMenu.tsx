"use client";

import Link from "next/link";
import { SettingsPanel } from "@/components/shell/SettingsPanel";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { saveService } from "@/services/save/SaveService";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import { useSaveStore } from "@/stores/save.store";
import type { CanonicalRegionId } from "@/types/game";

interface PauseMenuProps {
  onRequestRegionChange: (target: CanonicalRegionId, fromPortal: boolean) => void;
}

export function PauseMenu({ onRequestRegionChange }: PauseMenuProps) {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const setActiveModal = useGameUIStore((state) => state.setActiveModal);
  const closeModal = useGameUIStore((state) => state.closeModal);
  const startIntroCinematic = useGameUIStore((state) => state.startIntroCinematic);
  const currentRegionId = usePlayerStore((state) => state.currentRegionId);
  const saveStatus = useSaveStore((state) => state.status);

  if (activeModal !== "pause" && activeModal !== "settings") return null;

  const handleSaveNow = () => {
    const save = usePlayerStore.getState().toSaveData({
      position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
      rotation: playerRuntimeRef.yaw,
    });
    saveService.scheduleSave(save, true);
  };

  if (activeModal === "settings") {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="In-Game Settings"
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/88 p-4 backdrop-blur-xs"
      >
        <div className="etheria-console-stage relative max-h-[88vh] w-full max-w-5xl overflow-y-auto border border-[#d6b779]/35 p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-[#d6b779]/20 pb-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#d6b779] uppercase">
                Observatory Calibration Console
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-[0.22em] text-[#eef2ea] uppercase">
                Settings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal("pause")}
              className="cursor-pointer border border-[#d6b779]/35 bg-[#081210] px-4 py-1.5 font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#e5cfa0] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
            >
              Back
            </button>
          </div>
          <SettingsPanel variant="modal" />
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pause Menu"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/86 p-4"
    >
      <section className="w-full max-w-md border border-[#d6b779]/30 bg-[#0b1613]/95 px-8 py-9 text-center shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
        <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.36em] text-[#d6b779] uppercase">
          Journey Paused
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.26em] text-[#eef2ea] uppercase">
          ETHERIA
        </h2>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#62f2c3]/60 bg-[#4b947a]/20 py-3 font-[family-name:var(--font-display)] text-xs tracking-[0.24em] text-[#eef2ea] uppercase transition hover:border-[#62f2c3] hover:bg-[#4b947a]/35"
          >
            Resume Exploration
          </button>

          <button
            type="button"
            onClick={handleSaveNow}
            className="cursor-pointer border border-[#eef2ea]/15 bg-[#08100e]/60 py-3 text-xs tracking-[0.22em] text-[#d5e0da] uppercase transition hover:border-[#d6b779]/60 hover:text-[#eef2ea]"
          >
            {saveStatus === "saving" ? "Saving..." : "Save Progress"}
          </button>

          {currentRegionId === "region.nexus" ? (
            <button
              type="button"
              onClick={() => startIntroCinematic()}
              className="cursor-pointer border border-[#d6b779]/35 bg-[#d6b779]/8 py-3 text-xs tracking-[0.22em] text-[#e8d4a0] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/18"
            >
              Replay Arrival Cinematic
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRequestRegionChange("region.nexus", true)}
              className="cursor-pointer border border-[#d6b779]/40 bg-[#d6b779]/10 py-3 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/20"
            >
              Return to The Nexus
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveModal("settings")}
            className="cursor-pointer border border-[#eef2ea]/15 bg-[#08100e]/60 py-3 text-xs tracking-[0.22em] text-[#d5e0da] uppercase transition hover:border-[#d6b779]/60 hover:text-[#eef2ea]"
          >
            Settings
          </button>

          <Link
            href="/"
            onClick={handleSaveNow}
            className="border border-[#eef2ea]/10 py-3 text-xs tracking-[0.22em] text-[#8ea198] uppercase transition hover:border-[#eef2ea]/30 hover:text-[#eef2ea]"
          >
            Save &amp; Return to Title
          </Link>
        </div>

        <p className="mt-6 text-[11px] tracking-[0.16em] text-[#6d8178]">
          Controls: WASD Move · Mouse Look · Shift Run · Space Jump · E Interact · J Journal · M Map
        </p>
      </section>
    </div>
  );
}
