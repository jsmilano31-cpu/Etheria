"use client";

import { useEffect, useState } from "react";
import { getLandmarksByRegion } from "@/game/data/locations";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { LandmarkDefinition } from "@/types/game";

export function RegionMapModal() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const closeModal = useGameUIStore((state) => state.closeModal);
  const currentRegionId = usePlayerStore((state) => state.currentRegionId);
  const discoveries = usePlayerStore((state) => state.discoveries);

  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkDefinition | null>(null);

  useEffect(() => {
    if (activeModal !== "map") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "KeyM") {
        e.preventDefault();
        closeModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModal, closeModal]);

  if (activeModal !== "map") return null;

  const manifest = getRegionManifest(currentRegionId);
  const landmarks = getLandmarksByRegion(currentRegionId);

  // Convert live player world coordinates into 0..100 SVG map space
  const isNexus = currentRegionId === "region.nexus";
  const extent = isNexus ? 27 : 56;
  const playerMapX = Math.min(92, Math.max(8, 50 + (playerRuntimeRef.x / extent) * 42));
  const playerMapY = Math.min(92, Math.max(8, 50 + (playerRuntimeRef.z / extent) * 42));
  const playerAngleDeg = (playerRuntimeRef.yaw * 180) / Math.PI;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${manifest.name} Illustrated Map`}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/82 p-4 backdrop-blur-md sm:p-8"
    >
      <div className="flex w-full max-w-4xl flex-col overflow-hidden border border-[#d6b779]/30 bg-[#0b1512]/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
        <header className="flex items-center justify-between border-b border-[#d6b779]/20 px-6 py-4">
          <div>
            <p className="text-[10px] tracking-[0.34em] text-[#d6b779] uppercase">
              Cartographer&apos;s Folio
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.22em] text-[#eef2ea] uppercase">
              {manifest.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#eef2ea]/20 px-4 py-1.5 text-xs tracking-[0.2em] text-[#b4c4bc] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
          >
            Close [M]
          </button>
        </header>

        <div className="grid gap-6 p-6 md:grid-cols-[1.5fr_1fr]">
          {/* Illustrated Parchment-on-Slate SVG Region Map */}
          <div className="relative border border-[#d6b779]/25 bg-[#091210] p-3">
            <svg
              viewBox="0 0 100 100"
              className="aspect-square w-full"
              role="img"
              aria-label={`Map of ${manifest.name}`}
            >
              {/* Compass Rose */}
              <g opacity="0.55" transform="translate(88 12)">
                <line x1="0" y1="-5" x2="0" y2="5" stroke="#d6b779" strokeWidth="0.4" />
                <line x1="-5" y1="0" x2="5" y2="0" stroke="#d6b779" strokeWidth="0.4" />
                <text x="0" y="-6.2" textAnchor="middle" fill="#d6b779" fontSize="3.1">
                  N
                </text>
              </g>

              {isNexus ? (
                <>
                  {/* The Nexus Floating Sanctuary Contours */}
                  <circle
                    cx="50"
                    cy="50"
                    r="41"
                    fill="#10211e"
                    stroke="#2f524a"
                    strokeWidth="0.6"
                    strokeDasharray="2 1.5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="35"
                    fill="#132925"
                    stroke="#3c675d"
                    strokeWidth="0.5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="14"
                    fill="#1c3b35"
                    stroke="#d6b779"
                    strokeWidth="0.45"
                    opacity="0.8"
                  />
                  {/* Stone walkways */}
                  <line
                    x1="50"
                    y1="18"
                    x2="50"
                    y2="82"
                    stroke="#4c6b63"
                    strokeWidth="2.2"
                    opacity="0.6"
                  />
                  <line
                    x1="22"
                    y1="58"
                    x2="78"
                    y2="58"
                    stroke="#4c6b63"
                    strokeWidth="1.8"
                    opacity="0.55"
                  />
                </>
              ) : (
                <>
                  {/* Verdant Hollow Bounded Valley Contours */}
                  <rect
                    x="7"
                    y="7"
                    width="86"
                    height="86"
                    rx="14"
                    fill="#10221a"
                    stroke="#365c49"
                    strokeWidth="0.8"
                  />
                  <rect
                    x="13"
                    y="13"
                    width="74"
                    height="74"
                    rx="11"
                    fill="#142d22"
                    stroke="#2b4f3e"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                  />
                  {/* Winding emerald stream */}
                  <path
                    d="M 28 60 Q 45 56, 56 62 T 89 58"
                    fill="none"
                    stroke="#3ca79e"
                    strokeWidth="2.6"
                    opacity="0.7"
                    strokeLinecap="round"
                  />
                  {/* Oldroot Path & branching trails */}
                  <path
                    d="M 50 86 Q 54 72, 50 61 T 50 34 L 50 13"
                    fill="none"
                    stroke="#8c7a57"
                    strokeWidth="1.5"
                    strokeDasharray="2 1.2"
                  />
                  <path
                    d="M 48 64 Q 36 60, 24 56"
                    fill="none"
                    stroke="#8c7a57"
                    strokeWidth="1.1"
                    strokeDasharray="1.5 1.2"
                  />
                  <path
                    d="M 52 60 Q 65 56, 78 52"
                    fill="none"
                    stroke="#8c7a57"
                    strokeWidth="1.1"
                    strokeDasharray="1.5 1.2"
                  />
                  {/* Whispering Shrine plateau */}
                  <circle
                    cx="50"
                    cy="34"
                    r="9"
                    fill="#214034"
                    stroke="#62f2c3"
                    strokeWidth="0.45"
                    opacity="0.65"
                  />
                </>
              )}

              {/* Landmarks */}
              {landmarks.map((lm) => {
                const discovered = Boolean(discoveries[lm.discoveryId]);
                const isSelected = selectedLandmark?.id === lm.id;
                return (
                  <g key={lm.id} className="cursor-pointer" onClick={() => setSelectedLandmark(lm)}>
                    <circle
                      cx={lm.mapCoords.x}
                      cy={lm.mapCoords.y}
                      r={isSelected ? 3.2 : 2.3}
                      fill={discovered ? "#194338" : "#111b18"}
                      stroke={discovered ? "#d6b779" : "#5a6e66"}
                      strokeWidth={isSelected ? "0.8" : "0.55"}
                    />
                    <text
                      x={lm.mapCoords.x}
                      y={lm.mapCoords.y + 5.6}
                      textAnchor="middle"
                      fill={discovered ? "#eef2ea" : "#70857c"}
                      fontSize="2.7"
                    >
                      {discovered ? lm.name : "?"}
                    </text>
                  </g>
                );
              })}

              {/* Live Player Marker */}
              <g
                transform={`translate(${playerMapX} ${playerMapY}) rotate(${180 - playerAngleDeg})`}
              >
                <circle r="3.4" fill="#62f2c3" opacity="0.22" />
                <polygon
                  points="0,-2.6 2.1,2.2 0,1.2 -2.1,2.2"
                  fill="#62f2c3"
                  stroke="#06120e"
                  strokeWidth="0.35"
                />
              </g>
            </svg>
          </div>

          {/* Map Legend & Selected Landmark Details */}
          <aside className="flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] tracking-[0.24em] text-[#d6b779] uppercase">
                  Region Notes
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#9eb0a7]">
                  {manifest.description}
                </p>
              </div>

              <div className="border-t border-[#eef2ea]/10 pt-4">
                <p className="text-[11px] tracking-[0.24em] text-[#d6b779] uppercase">
                  {selectedLandmark ? "Selected Landmark" : "Landmarks"}
                </p>

                {selectedLandmark ? (
                  <div className="mt-2 space-y-2">
                    <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.14em] text-[#eef2ea]">
                      {discoveries[selectedLandmark.discoveryId]
                        ? selectedLandmark.name
                        : "Uncharted Location"}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#b4c4bc]">
                      {discoveries[selectedLandmark.discoveryId]
                        ? selectedLandmark.atlasDescription
                        : selectedLandmark.shortDescription}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#8ea198]">
                    Select any landmark marker on the chart to read its field notes.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#eef2ea]/10 pt-4 text-[11px] text-[#8ea198]">
              <p>
                <span className="inline-block h-2 w-2 rounded-full bg-[#62f2c3] align-middle" />{" "}
                Your Position
              </p>
              <p>
                <span className="inline-block h-2 w-2 rounded-full border border-[#d6b779] bg-[#194338] align-middle" />{" "}
                Discovered Landmark
              </p>
              <p>
                <span className="inline-block h-2 w-2 rounded-full border border-[#5a6e66] bg-[#111b18] align-middle" />{" "}
                Uncharted Area
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
