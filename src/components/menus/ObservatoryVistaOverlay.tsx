"use client";

import { useEffect } from "react";
import { getObservatoryVista, OBSERVATORY_REALM_VISTAS } from "@/game/camera/observatoryVista";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

/**
 * Unobtrusive astronomical HUD framing the live zoomed-out 3D Observatory Horizon Vista.
 * Lets players drag-orbit around The Nexus floating island and focus any of the 5 realm conduits
 * without blocking the 3D scene behind opaque text cards.
 */
export function ObservatoryVistaOverlay() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const realmId = useGameUIStore((state) => state.observatoryRealmId);
  const setRealmId = useGameUIStore((state) => state.setObservatoryRealmId);
  const closeModal = useGameUIStore((state) => state.closeModal);
  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );

  useEffect(() => {
    if (activeModal !== "observatory_vista") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "KeyE") {
        e.preventDefault();
        closeModal();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        const idx = OBSERVATORY_REALM_VISTAS.findIndex((v) => v.id === realmId);
        const next = OBSERVATORY_REALM_VISTAS[(idx + 1) % OBSERVATORY_REALM_VISTAS.length]!;
        setRealmId(next.id);
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        const idx = OBSERVATORY_REALM_VISTAS.findIndex((v) => v.id === realmId);
        const prev =
          OBSERVATORY_REALM_VISTAS[
            (idx - 1 + OBSERVATORY_REALM_VISTAS.length) % OBSERVATORY_REALM_VISTAS.length
          ]!;
        setRealmId(prev.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModal, realmId, setRealmId, closeModal]);

  if (activeModal !== "observatory_vista") return null;

  const activeVista = getObservatoryVista(realmId);

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Observatory Celestial Horizon Vista"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-7"
    >
      {/* Top Astronomical Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto border border-[#d6b779]/30 bg-[#060f0e]/72 px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#62f2c3] shadow-[0_0_8px_#62f2c3]" />
            <p className="text-[10px] tracking-[0.34em] text-[#d6b779] uppercase">
              The Observatory · Alignment of the Five Paths
            </p>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-base tracking-[0.22em] text-[#eef2ea] uppercase sm:text-lg">
              {activeVista.name}
            </h2>
            <span
              className={`border px-2 py-0.5 text-[10px] tracking-[0.22em] uppercase ${
                activeVista.status === "active"
                  ? "border-[#62f2c3]/45 bg-[#62f2c3]/12 text-[#8ff5d4]"
                  : activeVista.status === "hub"
                    ? "border-[#d6b779]/45 bg-[#d6b779]/12 text-[#f0d89d]"
                    : "border-[#eef2ea]/20 bg-[#eef2ea]/5 text-[#9eb3aa]"
              }`}
            >
              {activeVista.status === "active"
                ? hasVerdantSigil
                  ? "Conduit Resonant"
                  : "Conduit Active"
                : activeVista.status === "hub"
                  ? "1 / 5 Conduits Active"
                  : "Severed · Great Silence"}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <span className="hidden border border-[#eef2ea]/15 bg-[#060f0e]/65 px-3 py-2 text-[10px] tracking-[0.2em] text-[#9eb3aa] uppercase md:inline-block">
            Drag to Orbit · Scroll to Zoom
          </span>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#d6b779]/45 bg-[#071210]/85 px-4 py-2 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#62f2c3] hover:bg-[#0d221c]"
          >
            Return [Esc / E]
          </button>
        </div>
      </div>

      {/* Bottom Geographic Caption & 5-Realm Ley-Line Focus Dock */}
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-3">
        <div className="pointer-events-auto w-full max-w-2xl border border-[#d6b779]/25 bg-[#060f0e]/78 px-5 py-3 text-center shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
          <p className="font-[family-name:var(--font-serif)] text-sm text-[#e6ede8] italic sm:text-base">
            &ldquo;{activeVista.geographicNote}&rdquo;
          </p>
          <p className="mt-1 text-[10px] tracking-[0.24em] text-[#8ea59c] uppercase">
            {activeVista.subtitle} · Full Record Saved in Field Journal
          </p>
        </div>

        <nav
          aria-label="Observatory realm conduits"
          className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 border border-[#d6b779]/25 bg-[#060f0e]/80 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
        >
          {OBSERVATORY_REALM_VISTAS.map((vista) => {
            const selected = vista.id === realmId;
            return (
              <button
                key={vista.id}
                type="button"
                onClick={() => setRealmId(vista.id)}
                aria-pressed={selected}
                className={`flex cursor-pointer items-center gap-2 border px-3 py-1.5 font-[family-name:var(--font-display)] text-[10px] tracking-[0.2em] uppercase transition sm:text-xs ${
                  selected
                    ? "border-[#d6b779] bg-[#d6b779]/18 text-[#f7f4eb]"
                    : "border-transparent bg-transparent text-[#9bb0a7] hover:border-[#eef2ea]/20 hover:text-[#eef2ea]"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: vista.accentColor,
                    opacity: vista.status === "severed" ? 0.55 : 1,
                    boxShadow:
                      vista.status === "active" ? `0 0 8px ${vista.accentColor}` : undefined,
                  }}
                />
                <span>{vista.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
