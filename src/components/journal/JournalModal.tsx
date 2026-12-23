"use client";

import { useEffect, useState } from "react";
import {
  CreatureInkSketch,
  PressedLeafCorner,
  SealedRealmEmblem,
  VerdantSigilInkPlate,
  WorldTreeInkSketch,
} from "@/components/journal/JournalIllustrations";
import { ARTIFACTS } from "@/game/data/artifacts";
import { CREATURES } from "@/game/data/creatures";
import { LANDMARKS } from "@/game/data/locations";
import { LORE_ENTRIES } from "@/game/data/lore";
import { getMysteryClueById, MYSTERIES, MYSTERY_CLUES } from "@/game/data/mysteries";
import { FUTURE_REGIONS, REGION_MANIFESTS } from "@/game/data/regions/manifests";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { BestiaryStage, CanonicalRegionId, JournalSection } from "@/types/game";

const SECTIONS: { id: JournalSection; label: string; ribbonBg: string }[] = [
  { id: "atlas", label: "Atlas", ribbonBg: "bg-[#284c3d]" },
  { id: "bestiary", label: "Bestiary", ribbonBg: "bg-[#4f3d26]" },
  { id: "artifacts", label: "Artifacts", ribbonBg: "bg-[#22524c]" },
  { id: "memories", label: "Memories", ribbonBg: "bg-[#5a312c]" },
  { id: "mysteries", label: "Mysteries", ribbonBg: "bg-[#3d3052]" },
];

const STAGE_STEPS: Exclude<BestiaryStage, "unknown">[] = ["observed", "documented", "understood"];

type MemoryFilter = "all" | CanonicalRegionId;

export function JournalModal() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const section = useGameUIStore((state) => state.journalSection);
  const setSection = useGameUIStore((state) => state.setJournalSection);
  const closeModal = useGameUIStore((state) => state.closeModal);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  const discoveries = usePlayerStore((state) => state.discoveries);
  const artifacts = usePlayerStore((state) => state.artifacts);
  const bestiaryStages = usePlayerStore((state) => state.bestiaryStages);
  const clueIds = usePlayerStore((state) => state.clueIds);
  const regionStates = usePlayerStore((state) => state.regionStates);

  const [memoryFilter, setMemoryFilter] = useState<MemoryFilter>("all");
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);

  useEffect(() => {
    if (activeModal !== "journal") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "KeyJ") {
        e.preventDefault();
        closeModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModal, closeModal]);

  if (activeModal !== "journal") return null;

  const discoveredClueSet = new Set(clueIds);
  const activeClueId =
    selectedClueId && discoveredClueSet.has(selectedClueId)
      ? selectedClueId
      : (clueIds[clueIds.length - 1] ?? null);
  const activeClue = activeClueId ? getMysteryClueById(activeClueId) : null;

  const atlasFound = LANDMARKS.filter((l) => Boolean(discoveries[l.discoveryId])).length;
  const bestiaryFound = CREATURES.filter(
    (c) => (bestiaryStages[c.id] ?? "unknown") !== "unknown",
  ).length;
  const artifactsFound = ARTIFACTS.filter((a) => Boolean(artifacts[a.id])).length;
  const memoriesFound = LORE_ENTRIES.filter((l) => Boolean(discoveries[l.discoveryId])).length;
  const cluesFound = MYSTERY_CLUES.filter((c) => discoveredClueSet.has(c.id)).length;

  const tabCounts: Record<JournalSection, string> = {
    atlas: `${atlasFound}/${LANDMARKS.length}`,
    bestiary: `${bestiaryFound}/${CREATURES.length}`,
    artifacts: `${artifactsFound}/${ARTIFACTS.length}`,
    memories: `${memoriesFound}/${LORE_ENTRIES.length}`,
    mysteries: `${cluesFound}/${MYSTERY_CLUES.length}`,
  };

  const hasSigil = Boolean(artifacts["artifact.verdant_sigil"]);
  const shrineAwakened = Boolean(regionStates["region.verdant_hollow"]?.shrineActivated);
  const worldTreeStatus: "Dormant" | "Stirring" | "Radiant" = shrineAwakened
    ? "Radiant"
    : hasSigil
      ? "Stirring"
      : "Dormant";

  const filteredMemories =
    memoryFilter === "all"
      ? LORE_ENTRIES
      : LORE_ENTRIES.filter((entry) => entry.regionId === memoryFilter);

  const discoveredMemories = filteredMemories.filter((e) => Boolean(discoveries[e.discoveryId]));
  const activeMemory =
    filteredMemories.find((e) => e.id === selectedMemoryId && discoveries[e.discoveryId]) ??
    discoveredMemories[0] ??
    null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Explorer's Journal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/84 p-3 sm:p-6"
    >
      <div
        className={`relative flex h-[88vh] w-full max-w-6xl flex-col ${
          reducedMotion ? "" : "etheria-journal-book"
        }`}
      >
        {/* Top Silk Ribbon Chapter Bookmarks tucked cleanly behind the leather book edge */}
        <div className="flex flex-wrap items-end justify-between gap-2 px-4 sm:px-7">
          <nav aria-label="Journal sections" className="flex flex-wrap items-end gap-1.5">
            {SECTIONS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  className={`flex cursor-pointer items-center gap-2 rounded-t-sm border-x border-t px-3.5 py-2 font-[family-name:var(--font-display)] text-[11px] tracking-[0.2em] uppercase transition ${
                    active
                      ? "z-10 translate-y-[2px] border-[#d6b779] bg-[#f4e8cd] text-[#2b1e12] shadow-[0_-4px_14px_rgba(0,0,0,0.35)]"
                      : `${item.ribbonBg} border-[#d6b779]/35 text-[#e8dec7] opacity-90 hover:opacity-100`
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-sans text-[10px] tracking-[0.08em] ${
                      active ? "text-[#7a5d3b]" : "text-[#d6b779]"
                    }`}
                  >
                    {tabCounts[item.id]}
                  </span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={closeModal}
            className="mb-1 cursor-pointer rounded-sm border border-[#d6b779]/55 bg-[#1e150e]/95 px-4 py-1.5 font-[family-name:var(--font-display)] text-[11px] tracking-[0.22em] text-[#f0e2c2] uppercase shadow-md transition hover:border-[#f0d38b] hover:bg-[#2c2016]"
          >
            Close Book [Esc]
          </button>
        </div>

        {/* Hand-Bound Embossed Leather Outer Cover with Brass Corners */}
        <div className="relative flex min-h-0 flex-1 flex-col rounded-sm border-2 border-[#7b5d38] bg-[#2a1d14] p-2.5 shadow-[0_28px_90px_rgba(0,0,0,0.82)] sm:p-3.5">
          {/* Decorative antique brass corner clasps */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 left-1 h-4 w-4 border-t-2 border-l-2 border-[#d6b779]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-1 h-4 w-4 border-t-2 border-r-2 border-[#d6b779]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1 h-4 w-4 border-b-2 border-l-2 border-[#d6b779]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1 bottom-1 h-4 w-4 border-r-2 border-b-2 border-[#d6b779]"
          />

          {/* Open Two-Page Warm Aged-Parchment Spread */}
          <div
            key={section}
            className={`relative grid min-h-0 flex-1 grid-cols-1 overflow-y-auto rounded-[2px] border border-[#b49669] bg-[#efe1c2] text-[#2a1f15] lg:grid-cols-2 lg:overflow-hidden ${
              reducedMotion ? "" : "etheria-journal-spread"
            }`}
          >
            {/* Stitched Center Spine Gutter (desktop two-page spread) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-4 -translate-x-1/2 lg:block"
              style={{
                background:
                  "linear-gradient(90deg, rgba(66,44,22,0) 0%, rgba(66,44,22,0.34) 45%, rgba(40,25,12,0.52) 50%, rgba(66,44,22,0.34) 55%, rgba(66,44,22,0) 100%)",
              }}
            />

            {/* ==================== 1. WORLD ATLAS SPREAD ==================== */}
            {section === "atlas" ? (
              <>
                {/* LEFT PAGE: Cartographer's Plate & Discovered Landmarks */}
                <section className="etheria-parchment-left relative overflow-y-auto p-6 sm:p-8 lg:pr-10">
                  <PressedLeafCorner className="absolute top-2 right-4 h-16 w-16 opacity-65" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio I · The Archive Field Journal
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    World Atlas
                  </h2>
                  <div className="my-3 h-px w-28 bg-[#9b7c50]/55" />

                  <div className="mb-5 rounded-sm border border-[#b89b6e]/65 bg-[#f6ecd7]/70 px-4 py-3">
                    <WorldTreeInkSketch status={worldTreeStatus} />
                    <div className="mt-2 flex items-center justify-between border-t border-[#b89b6e]/40 pt-2 text-[11px]">
                      <span className="font-[family-name:var(--font-serif)] text-sm text-[#4a3726] italic">
                        The World Tree of The Nexus
                      </span>
                      <span className="rounded-full border border-[#8e6e3e]/50 bg-[#e6d2a7] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] tracking-[0.2em] text-[#2b5241] uppercase">
                        {worldTreeStatus}
                      </span>
                    </div>
                  </div>

                  {(["region.nexus", "region.verdant_hollow"] as const).map((regionKey) => {
                    const manifest = REGION_MANIFESTS[regionKey];
                    const items = LANDMARKS.filter((l) => l.regionId === regionKey);
                    return (
                      <div key={regionKey} className="mb-5 last:mb-0">
                        <h3 className="font-[family-name:var(--font-display)] text-xs tracking-[0.24em] text-[#6d4f2b] uppercase">
                          {manifest.name} · {manifest.subtitle}
                        </h3>
                        <ul className="mt-2.5 space-y-2">
                          {items.map((landmark) => {
                            const found = Boolean(discoveries[landmark.discoveryId]);
                            return (
                              <li
                                key={landmark.id}
                                className="border-b border-[#bfa47a]/45 pb-2 last:border-b-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-[family-name:var(--font-display)] text-xs tracking-[0.14em] text-[#2a1d13] uppercase">
                                    {found ? landmark.name : "Uncharted Landmark"}
                                  </span>
                                  <span
                                    className={`text-[10px] tracking-[0.18em] uppercase ${
                                      found ? "font-semibold text-[#1f6b53]" : "text-[#8b7355]"
                                    }`}
                                  >
                                    {found ? "Recorded" : "Unvisited"}
                                  </span>
                                </div>
                                <p className="mt-1 font-[family-name:var(--font-serif)] text-[15px] leading-snug text-[#493726]">
                                  {found ? landmark.atlasDescription : landmark.shortDescription}
                                </p>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </section>

                {/* RIGHT PAGE: Sealed Realms Beyond The Great Silence */}
                <section className="etheria-parchment-right relative overflow-y-auto border-t border-[#bfa47a]/60 p-6 sm:p-8 lg:border-t-0 lg:pl-10">
                  <PressedLeafCorner className="absolute right-3 bottom-3 h-20 w-20 rotate-180 opacity-55" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio II · Horizon Cartography
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    Sealed Realms Beyond The Silence
                  </h3>
                  <p className="mt-2 font-[family-name:var(--font-serif)] text-base text-[#4f3b28] italic">
                    &ldquo;Four arches stand quiet along the rim of The Nexus. Their ley-lines
                    fracture mid-sky beyond the World Tree&apos;s reach.&rdquo;
                  </p>
                  <div className="my-4 h-px w-full bg-[#b49669]/50" />

                  <div className="space-y-4">
                    {FUTURE_REGIONS.map((region) => (
                      <article
                        key={region.id}
                        className="flex items-start gap-3.5 rounded-sm border border-[#bca074]/60 bg-[#f6ebd4]/70 p-4"
                      >
                        <SealedRealmEmblem regionId={region.id} />
                        <div>
                          <h4 className="font-[family-name:var(--font-display)] text-xs tracking-[0.18em] text-[#3a2817] uppercase">
                            {region.name} · {region.subtitle}
                          </h4>
                          <p className="mt-1.5 font-[family-name:var(--font-serif)] text-[15px] leading-snug text-[#4a3726]">
                            {region.description}
                          </p>
                          <p className="mt-2 font-[family-name:var(--font-serif)] text-sm text-[#7a5a32] italic">
                            Field query: {region.mysteryHint}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </>
            ) : null}

            {/* ==================== 2. BESTIARY SPREAD ==================== */}
            {section === "bestiary" ? (
              <>
                <section className="etheria-parchment-left relative overflow-y-auto p-6 sm:p-8 lg:pr-10">
                  <PressedLeafCorner className="absolute top-2 right-4 h-16 w-16 opacity-60" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio III · Naturalist Field Sketches
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    Bestiary
                  </h2>
                  <p className="mt-2 font-[family-name:var(--font-serif)] text-base text-[#4f3b28] italic">
                    Approach woodland creatures calmly to sketch their habits and record how they
                    answer the ancient network.
                  </p>
                  <div className="my-4 h-px w-full bg-[#b49669]/50" />

                  <div className="space-y-4">
                    {CREATURES.slice(0, 2).map((creature) => {
                      const stage = bestiaryStages[creature.id] ?? "unknown";
                      const stageIndex = stage === "unknown" ? -1 : STAGE_STEPS.indexOf(stage);
                      const discovered = stage !== "unknown";
                      return (
                        <article
                          key={creature.id}
                          className="rounded-sm border border-[#bca074]/65 bg-[#f7edd8]/75 p-4"
                        >
                          <div className="flex items-start gap-4">
                            <CreatureInkSketch creatureId={creature.id} discovered={discovered} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-[family-name:var(--font-display)] text-sm tracking-[0.16em] text-[#2a1d13] uppercase">
                                  {discovered ? creature.name : "Unobserved Creature"}
                                </h3>
                                <span className="border border-[#9b7c50]/50 bg-[#e7d4ab] px-2 py-0.5 text-[10px] tracking-[0.18em] text-[#4c3823] uppercase">
                                  {stage}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] tracking-[0.14em] text-[#7c5e3a] uppercase">
                                {creature.creatureClass} · {creature.habitat}
                              </p>
                              <p className="mt-2 font-[family-name:var(--font-serif)] text-[15px] leading-snug text-[#463423]">
                                {discovered
                                  ? creature.shortDescription
                                  : "Explore Verdant Hollow quietly to encounter this creature."}
                              </p>
                            </div>
                          </div>
                          {discovered ? (
                            <div className="mt-3 space-y-1.5 border-t border-[#bfa47a]/45 pt-2.5 font-[family-name:var(--font-serif)] text-sm text-[#4a3726]">
                              {STAGE_STEPS.map((step, idx) =>
                                idx <= stageIndex ? (
                                  <p key={step}>
                                    <span className="mr-1.5 font-sans text-[10px] font-semibold tracking-[0.18em] text-[#236b53] uppercase">
                                      [{step}]
                                    </span>
                                    {creature.stageNotes[step]}
                                  </p>
                                ) : null,
                              )}
                            </div>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section className="etheria-parchment-right relative overflow-y-auto border-t border-[#bfa47a]/60 p-6 sm:p-8 lg:border-t-0 lg:pl-10">
                  <PressedLeafCorner className="absolute right-3 bottom-3 h-20 w-20 rotate-180 opacity-55" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio IV · Guardians of the Hollow
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    Living Sentinels
                  </h3>
                  <div className="my-4 h-px w-full bg-[#b49669]/50" />

                  {CREATURES.slice(2).map((creature) => {
                    const stage = bestiaryStages[creature.id] ?? "unknown";
                    const stageIndex = stage === "unknown" ? -1 : STAGE_STEPS.indexOf(stage);
                    const discovered = stage !== "unknown";
                    return (
                      <article
                        key={creature.id}
                        className="rounded-sm border border-[#bca074]/70 bg-[#f7edd8]/80 p-5"
                      >
                        <div className="flex items-start gap-4">
                          <CreatureInkSketch creatureId={creature.id} discovered={discovered} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-[family-name:var(--font-display)] text-base tracking-[0.16em] text-[#2a1d13] uppercase">
                                {discovered ? creature.name : "Unobserved Sentinel"}
                              </h4>
                              <span className="border border-[#9b7c50]/55 bg-[#e7d4ab] px-2.5 py-0.5 text-[10px] tracking-[0.18em] text-[#236b53] uppercase">
                                {stage}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] tracking-[0.14em] text-[#7c5e3a] uppercase">
                              {creature.creatureClass} · {creature.habitat}
                            </p>
                            <p className="mt-2 font-[family-name:var(--font-serif)] text-base leading-relaxed text-[#463423]">
                              {discovered
                                ? creature.shortDescription
                                : "Roams quietly through the woodland glades surrounding Whispering Shrine."}
                            </p>
                          </div>
                        </div>

                        {discovered ? (
                          <div className="mt-4 space-y-2 border-t border-[#bfa47a]/45 pt-3 font-[family-name:var(--font-serif)] text-[15px] leading-relaxed text-[#463423]">
                            {STAGE_STEPS.map((step, idx) =>
                              idx <= stageIndex ? (
                                <p key={step}>
                                  <span className="mr-2 font-sans text-[10px] font-semibold tracking-[0.18em] text-[#1f6b53] uppercase">
                                    [{step}]
                                  </span>
                                  {creature.stageNotes[step]}
                                </p>
                              ) : null,
                            )}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}

                  <div className="mt-5 rounded-sm border border-dashed border-[#a68a5e]/70 bg-[#ebdbb7]/60 p-4 font-[family-name:var(--font-serif)] text-sm text-[#58422d] italic">
                    Margin Note: Press <strong>[E]</strong> near any observed creature to record
                    deeper behavioral sketches. Recovering the Verdant Sigil reveals how the Root
                    Guardian answers the rekindled shrine.
                  </div>
                </section>
              </>
            ) : null}

            {/* ==================== 3. ARTIFACTS SPREAD ==================== */}
            {section === "artifacts" ? (
              <>
                <section className="etheria-parchment-left relative flex flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:pr-10">
                  <div>
                    <PressedLeafCorner className="absolute top-2 right-4 h-16 w-16 opacity-60" />
                    <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                      Folio V · Illuminated Relic Plate
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-[0.18em] text-[#2a1d13] uppercase">
                      Artifacts
                    </h2>
                    <div className="my-4 h-px w-full bg-[#b49669]/50" />

                    <div className="my-6 flex flex-col items-center rounded-sm border border-[#bca074]/70 bg-[#f7edd8]/80 px-6 py-8">
                      <VerdantSigilInkPlate collected={hasSigil} />
                      <p className="mt-4 font-[family-name:var(--font-display)] text-sm tracking-[0.22em] text-[#2a1d13] uppercase">
                        {hasSigil ? "The Verdant Sigil" : "Unclaimed Relic"}
                      </p>
                      <span className="mt-2 rounded-full border border-[#8e6e3e]/55 bg-[#e6d3aa] px-3 py-0.5 text-[10px] font-semibold tracking-[0.22em] text-[#1f6b53] uppercase">
                        {hasSigil ? "Relic Recovered" : "Undiscovered"}
                      </span>
                    </div>
                  </div>

                  <p className="text-center font-[family-name:var(--font-serif)] text-sm text-[#614a33] italic">
                    &ldquo;Each sigil carries the chord of its homeland back to the roots of The
                    Nexus.&rdquo;
                  </p>
                </section>

                <section className="etheria-parchment-right relative overflow-y-auto border-t border-[#bfa47a]/60 p-6 sm:p-8 lg:border-t-0 lg:pl-10">
                  <PressedLeafCorner className="absolute right-3 bottom-3 h-20 w-20 rotate-180 opacity-55" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio VI · Resonance Ledger
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    Relic Notes &amp; World Tree
                  </h3>
                  <div className="my-4 h-px w-full bg-[#b49669]/50" />

                  <div className="space-y-4">
                    {ARTIFACTS.map((artifact) => {
                      const record = artifacts[artifact.id];
                      return (
                        <article
                          key={artifact.id}
                          className="rounded-sm border border-[#bca074]/70 bg-[#f7edd8]/80 p-5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.18em] text-[#2a1d13] uppercase">
                              {record ? artifact.name : "Unclaimed Ancient Artifact"}
                            </h3>
                            <span className="border border-[#9b7c50]/55 bg-[#e7d4ab] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.18em] text-[#1f6b53] uppercase">
                              {record ? "Resonant" : "Undiscovered"}
                            </span>
                          </div>
                          <p className="mt-3 font-[family-name:var(--font-serif)] text-base leading-relaxed text-[#463423]">
                            {record
                              ? artifact.description
                              : "Seek the ancient sanctuary deep within Verdant Hollow to uncover this lost relic."}
                          </p>
                          {record ? (
                            <p className="mt-3 border-t border-[#bfa47a]/45 pt-2.5 font-[family-name:var(--font-serif)] text-sm text-[#1e644e] italic">
                              Resonance Effect: {artifact.resonanceEffect}
                            </p>
                          ) : null}
                        </article>
                      );
                    })}

                    <div className="rounded-sm border border-[#bca074]/70 bg-[#f3e5c7]/80 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.22em] text-[#6d4f2b] uppercase">
                          World Tree State
                        </p>
                        <span className="border border-[#1f6b53]/40 bg-[#d5e8dc] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] tracking-[0.22em] text-[#1b5743] uppercase">
                          {worldTreeStatus}
                        </span>
                      </div>
                      <p className="mt-2 font-[family-name:var(--font-serif)] text-[15px] leading-relaxed text-[#463423]">
                        {worldTreeStatus === "Radiant"
                          ? "Both the Verdant Sigil and Whispering Shrine now answer in harmony. The World Tree's canopy shines across The Nexus."
                          : worldTreeStatus === "Stirring"
                            ? "The Verdant Sigil has begun to wake the World Tree's golden veins. Awaken Whispering Shrine to complete the chord."
                            : "The World Tree sleeps quietly at the center of The Nexus, awaiting the return of Verdant Hollow's lost sigil."}
                      </p>
                    </div>
                  </div>
                </section>
              </>
            ) : null}

            {/* ==================== 4. MEMORIES & LORE SPREAD ==================== */}
            {section === "memories" ? (
              <>
                {/* LEFT PAGE: Indexed Chronicle List with Region Wax-Stamp Filters */}
                <section className="etheria-parchment-left relative overflow-y-auto p-6 sm:p-8 lg:pr-10">
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio VII · Recovered Chronicles
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.18em] text-[#2a1d13] uppercase">
                      Memories
                    </h2>
                    <div
                      className="flex items-center gap-1"
                      role="group"
                      aria-label="Filter memories by region"
                    >
                      {(
                        [
                          { id: "all", label: "All" },
                          { id: "region.nexus", label: "Nexus" },
                          { id: "region.verdant_hollow", label: "Verdant" },
                        ] as { id: MemoryFilter; label: string }[]
                      ).map((tab) => {
                        const active = memoryFilter === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setMemoryFilter(tab.id)}
                            aria-pressed={active}
                            className={`cursor-pointer border px-2.5 py-1 text-[10px] tracking-[0.18em] uppercase transition ${
                              active
                                ? "border-[#6b4f2d] bg-[#6b4f2d] text-[#f7eed9]"
                                : "border-[#b49669] bg-[#f5e9cf] text-[#5e462d] hover:border-[#6b4f2d]"
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="my-3 h-px w-full bg-[#b49669]/50" />

                  <div className="space-y-2.5">
                    {filteredMemories.map((entry) => {
                      const found = Boolean(discoveries[entry.discoveryId]);
                      const isSelected = activeMemory?.id === entry.id;
                      return (
                        <article
                          key={entry.id}
                          onClick={() => {
                            if (found) setSelectedMemoryId(entry.id);
                          }}
                          className={`rounded-sm border p-3.5 transition ${
                            found
                              ? isSelected
                                ? "cursor-pointer border-[#7d5b32] bg-[#f9f1de] shadow-sm"
                                : "cursor-pointer border-[#c4a87d]/65 bg-[#f4e7cb]/75 hover:border-[#8c693c]"
                              : "border-[#c9b28d]/45 bg-[#ead9b7]/45 opacity-75"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.15em] text-[#2a1d13] uppercase">
                              {found ? entry.title : "Unrecovered Fragment"}
                            </p>
                            <span className="text-[10px] tracking-[0.16em] text-[#7c5e3a] uppercase">
                              {entry.category}
                            </span>
                          </div>
                          <p className="mt-1 font-[family-name:var(--font-serif)] text-sm text-[#57412d] italic">
                            {found
                              ? entry.excerpt
                              : `Undiscovered fragment near ${entry.locationLabel ?? "an ancient landmark"}.`}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </section>

                {/* RIGHT PAGE: Full Literary Reading Folio */}
                <section className="etheria-parchment-right relative overflow-y-auto border-t border-[#bfa47a]/60 p-6 sm:p-8 lg:border-t-0 lg:pl-10">
                  <PressedLeafCorner className="absolute right-3 bottom-3 h-20 w-20 rotate-180 opacity-55" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio VIII · Transcribed Entry
                  </p>
                  {activeMemory ? (
                    <div className="mt-2">
                      <h3 className="font-[family-name:var(--font-display)] text-xl tracking-[0.16em] text-[#2a1d13] uppercase">
                        {activeMemory.title}
                      </h3>
                      <p className="mt-1 text-[11px] tracking-[0.2em] text-[#7d5e39] uppercase">
                        {activeMemory.locationLabel ?? REGION_MANIFESTS[activeMemory.regionId].name}{" "}
                        · {activeMemory.category}
                      </p>
                      <div className="my-4 h-px w-32 bg-[#9b7c50]/60" />

                      <p className="mb-4 border-l-2 border-[#9b7c50] pl-3.5 font-[family-name:var(--font-serif)] text-base text-[#5a422b] italic">
                        &ldquo;{activeMemory.excerpt}&rdquo;
                      </p>

                      <div className="space-y-4 font-[family-name:var(--font-serif)] text-[17px] leading-relaxed text-[#362719]">
                        {activeMemory.body.map((paragraph, idx) => (
                          <p
                            key={idx}
                            className={
                              idx === 0
                                ? "first-letter:float-left first-letter:mr-2 first-letter:font-[family-name:var(--font-display)] first-letter:text-4xl first-letter:leading-none first-letter:text-[#6f4f28]"
                                : ""
                            }
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-8 rounded-sm border border-dashed border-[#b49669] bg-[#f4e7cb]/65 p-6 text-center">
                      <p className="font-[family-name:var(--font-serif)] text-base text-[#5e4730] italic">
                        Inspect ancient waystones, ruins, and the World Tree to transcribe lost
                        memories onto these parchment pages.
                      </p>
                    </div>
                  )}
                </section>
              </>
            ) : null}

            {/* ==================== 5. MYSTERIES CONSTELLATION SPREAD ==================== */}
            {section === "mysteries" ? (
              <>
                {/* LEFT PAGE: Interactive Sepia-Ink Mystery Constellation Graph */}
                <section className="etheria-parchment-left relative overflow-y-auto p-6 sm:p-8 lg:pr-10">
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio IX · Deduction Constellation
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.18em] text-[#2a1d13] uppercase">
                      Mysteries
                    </h2>
                    <span className="text-[11px] font-semibold tracking-[0.18em] text-[#1f6b53] uppercase">
                      {cluesFound}/{MYSTERY_CLUES.length} Clues Linked
                    </span>
                  </div>
                  <div className="my-3 h-px w-full bg-[#b49669]/50" />

                  <div className="rounded-sm border border-[#bca074]/75 bg-[#f7edd8]/85 p-3">
                    <svg
                      viewBox="0 0 100 66"
                      className="h-56 w-full"
                      role="img"
                      aria-label="Mystery clue connection graph"
                    >
                      {/* Drawn ink edges between connected mystery clues */}
                      {MYSTERY_CLUES.map((clue) =>
                        clue.connectsTo.map((targetId) => {
                          if (clue.id > targetId) return null;
                          const target = getMysteryClueById(targetId);
                          if (!target) return null;
                          const bothFound =
                            discoveredClueSet.has(clue.id) && discoveredClueSet.has(targetId);
                          const oneFound =
                            discoveredClueSet.has(clue.id) || discoveredClueSet.has(targetId);
                          return (
                            <line
                              key={`${clue.id}-${targetId}`}
                              x1={clue.nodePosition.x}
                              y1={clue.nodePosition.y * 0.62}
                              x2={target.nodePosition.x}
                              y2={target.nodePosition.y * 0.62}
                              stroke={bothFound ? "#1f785d" : oneFound ? "#8d6a3c" : "#b89f78"}
                              strokeWidth={bothFound ? "0.7" : "0.4"}
                              strokeDasharray={bothFound ? undefined : "1.5 1.5"}
                              opacity={bothFound ? 0.92 : oneFound ? 0.6 : 0.4}
                            />
                          );
                        }),
                      )}

                      {/* Clue constellation pins */}
                      {MYSTERY_CLUES.map((clue) => {
                        const found = discoveredClueSet.has(clue.id);
                        const isSelected = activeClue?.id === clue.id;
                        const cx = clue.nodePosition.x;
                        const cy = clue.nodePosition.y * 0.62;
                        return (
                          <g
                            key={clue.id}
                            role="button"
                            tabIndex={found ? 0 : -1}
                            aria-label={found ? `Inspect clue: ${clue.title}` : "Undiscovered clue"}
                            onClick={() => {
                              if (found) setSelectedClueId(clue.id);
                            }}
                            onKeyDown={(e) => {
                              if (found && (e.key === "Enter" || e.key === " ")) {
                                e.preventDefault();
                                setSelectedClueId(clue.id);
                              }
                            }}
                            className={found ? "cursor-pointer" : "cursor-default"}
                          >
                            {isSelected ? (
                              <circle
                                cx={cx}
                                cy={cy}
                                r="4.1"
                                fill="none"
                                stroke="#8d6129"
                                strokeWidth="0.55"
                              />
                            ) : null}
                            <circle
                              cx={cx}
                              cy={cy}
                              r={found ? "2.4" : "1.6"}
                              fill={found ? "#1f785d" : "#c7b18a"}
                              stroke={found ? "#2a1d13" : "#8b7454"}
                              strokeWidth="0.45"
                            />
                            <text
                              x={cx}
                              y={cy + 5.2}
                              textAnchor="middle"
                              fill={found ? "#2a1d13" : "#8c7556"}
                              fontSize="2.55"
                              fontWeight={isSelected ? "700" : "500"}
                            >
                              {found ? clue.title : "?"}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Active Clue Margin Card */}
                  {activeClue ? (
                    <div className="mt-4 rounded-sm border border-[#9b7c50]/70 bg-[#f6ead0] p-4">
                      <p className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[0.16em] text-[#1f6b53] uppercase">
                        ◆ {activeClue.title}
                      </p>
                      <p className="mt-1.5 font-[family-name:var(--font-serif)] text-[15px] leading-relaxed text-[#3f2e1e]">
                        {activeClue.summary}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-4 font-[family-name:var(--font-serif)] text-sm text-[#6b5338] italic">
                      Click any discovered ink node on the chart above to inspect how its evidence
                      connects across Etheria.
                    </p>
                  )}
                </section>

                {/* RIGHT PAGE: Three Canonical Mystery Threads */}
                <section className="etheria-parchment-right relative overflow-y-auto border-t border-[#bfa47a]/60 p-6 sm:p-8 lg:border-t-0 lg:pl-10">
                  <PressedLeafCorner className="absolute right-3 bottom-3 h-20 w-20 rotate-180 opacity-55" />
                  <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.34em] text-[#7c5d36] uppercase">
                    Folio X · Threads of Inquiry
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#2a1d13] uppercase">
                    The Great Silence
                  </h3>
                  <div className="my-4 h-px w-full bg-[#b49669]/50" />

                  <div className="space-y-4">
                    {MYSTERIES.map((mystery) => {
                      const matchedClues = mystery.clueIds.filter((id) =>
                        discoveredClueSet.has(id),
                      );
                      const status =
                        matchedClues.length === 0
                          ? "Unresolved"
                          : matchedClues.length >= mystery.clueIds.length
                            ? "Connected"
                            : "In Progress";
                      const summary =
                        status === "Connected"
                          ? mystery.summaryConnected
                          : status === "In Progress"
                            ? mystery.summaryPartial
                            : mystery.summaryUnresolved;

                      return (
                        <article
                          key={mystery.id}
                          className="rounded-sm border border-[#bca074]/70 bg-[#f7edd8]/80 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-[family-name:var(--font-display)] text-sm tracking-[0.16em] text-[#2a1d13] uppercase">
                              {mystery.title}
                            </h4>
                            <span className="border border-[#9b7c50]/55 bg-[#e7d4ab] px-2 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#1f6b53] uppercase">
                              {status} ({matchedClues.length}/{mystery.clueIds.length})
                            </span>
                          </div>
                          <p className="mt-1.5 font-[family-name:var(--font-serif)] text-sm text-[#7a5a32] italic">
                            {mystery.question}
                          </p>
                          <p className="mt-2 font-[family-name:var(--font-serif)] text-[15px] leading-relaxed text-[#3f2e1e]">
                            {summary}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
