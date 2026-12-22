"use client";

import { useEffect, useState } from "react";
import { ARTIFACTS } from "@/game/data/artifacts";
import { CREATURES } from "@/game/data/creatures";
import { LANDMARKS } from "@/game/data/locations";
import { LORE_ENTRIES } from "@/game/data/lore";
import { getMysteryClueById, MYSTERIES, MYSTERY_CLUES } from "@/game/data/mysteries";
import { FUTURE_REGIONS, REGION_MANIFESTS } from "@/game/data/regions/manifests";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { BestiaryStage, CanonicalRegionId, JournalSection } from "@/types/game";

const SECTIONS: { id: JournalSection; label: string }[] = [
  { id: "atlas", label: "Atlas" },
  { id: "bestiary", label: "Bestiary" },
  { id: "artifacts", label: "Artifacts" },
  { id: "memories", label: "Memories" },
  { id: "mysteries", label: "Mysteries" },
];

const STAGE_STEPS: BestiaryStage[] = ["observed", "documented", "understood"];

type MemoryFilter = "all" | CanonicalRegionId;

export function JournalModal() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const section = useGameUIStore((state) => state.journalSection);
  const setSection = useGameUIStore((state) => state.setJournalSection);
  const closeModal = useGameUIStore((state) => state.closeModal);

  const discoveries = usePlayerStore((state) => state.discoveries);
  const artifacts = usePlayerStore((state) => state.artifacts);
  const bestiaryStages = usePlayerStore((state) => state.bestiaryStages);
  const clueIds = usePlayerStore((state) => state.clueIds);
  const regionStates = usePlayerStore((state) => state.regionStates);

  const [memoryFilter, setMemoryFilter] = useState<MemoryFilter>("all");
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);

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
  const worldTreeStatus = shrineAwakened ? "Radiant" : hasSigil ? "Stirring" : "Dormant";

  const filteredMemories =
    memoryFilter === "all"
      ? LORE_ENTRIES
      : LORE_ENTRIES.filter((entry) => entry.regionId === memoryFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Explorer's Journal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/82 p-4 backdrop-blur-md sm:p-8"
    >
      <div className="flex h-[84vh] w-full max-w-5xl flex-col overflow-hidden border border-[#d6b779]/30 bg-[#0b1512]/95 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
        {/* Archive Header */}
        <header className="flex items-center justify-between border-b border-[#d6b779]/20 px-6 py-4">
          <div>
            <p className="text-[10px] tracking-[0.34em] text-[#d6b779] uppercase">The Archive</p>
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-[0.22em] text-[#eef2ea] uppercase">
              Traveler&apos;s Journal
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#eef2ea]/20 px-4 py-1.5 text-xs tracking-[0.2em] text-[#b4c4bc] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
          >
            Close [Esc]
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          {/* Left Archive Navigation */}
          <nav
            aria-label="Journal sections"
            className="flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-[#eef2ea]/10 bg-[#08100e]/70 p-3 sm:w-56 sm:flex-col sm:border-r sm:border-b-0 sm:p-4"
          >
            {SECTIONS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left font-[family-name:var(--font-display)] text-xs tracking-[0.22em] uppercase transition ${
                    active
                      ? "border-l-2 border-[#d6b779] bg-[#d6b779]/12 text-[#eef2ea]"
                      : "border-l-2 border-transparent text-[#8ea198] hover:bg-[#eef2ea]/5 hover:text-[#eef2ea]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-sans text-[10px] tracking-[0.12em] text-[#7a948a]">
                    {tabCounts[item.id]}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Main Readable Content Pane */}
          <main className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
            {/* ======================== ATLAS ======================== */}
            {section === "atlas" ? (
              <div className="space-y-8">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.24em] text-[#d6b779] uppercase">
                    World Atlas
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
                    Charted regions and landmarks across Etheria.
                  </p>
                </div>

                {(["region.nexus", "region.verdant_hollow"] as const).map((regionId) => {
                  const manifest = REGION_MANIFESTS[regionId];
                  const regionLandmarks = LANDMARKS.filter((l) => l.regionId === regionId);
                  const foundCount = regionLandmarks.filter((l) =>
                    Boolean(discoveries[l.discoveryId]),
                  ).length;

                  return (
                    <section key={regionId} className="space-y-4 border-t border-[#eef2ea]/10 pt-5">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <h4 className="font-[family-name:var(--font-display)] text-lg tracking-[0.16em] text-[#eef2ea]">
                            {manifest.name}
                          </h4>
                          <p className="text-xs tracking-[0.18em] text-[#8ea198] uppercase">
                            {manifest.subtitle}
                          </p>
                        </div>
                        <span className="text-xs tracking-[0.18em] text-[#d6b779] uppercase">
                          {foundCount} / {regionLandmarks.length} Discovered
                        </span>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        {regionLandmarks.map((lm) => {
                          const found = Boolean(discoveries[lm.discoveryId]);
                          return (
                            <article
                              key={lm.id}
                              className={`border p-4 ${
                                found
                                  ? "border-[#d6b779]/25 bg-[#0e1c18]/75"
                                  : "border-[#eef2ea]/8 bg-[#08100e]/60 opacity-65"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <h5 className="font-[family-name:var(--font-display)] text-sm tracking-[0.14em] text-[#eef2ea]">
                                  {found
                                    ? lm.name
                                    : lm.isSecret
                                      ? "Hidden Sanctuary"
                                      : "Uncharted Landmark"}
                                </h5>
                                {found ? (
                                  <span className="text-[10px] tracking-[0.2em] text-[#62f2c3] uppercase">
                                    Recorded
                                  </span>
                                ) : (
                                  <span className="text-[10px] tracking-[0.2em] text-[#6d8178] uppercase">
                                    Unvisited
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-[#9eb0a7]">
                                {found ? lm.atlasDescription : lm.shortDescription}
                              </p>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}

                {/* Distant Uncharted Realms (Worldbuilding context) */}
                <section className="space-y-3 border-t border-[#eef2ea]/10 pt-5">
                  <h4 className="font-[family-name:var(--font-display)] text-sm tracking-[0.22em] text-[#8ea198] uppercase">
                    Sealed Realms Beyond The Great Silence
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {FUTURE_REGIONS.map((reg) => (
                      <div
                        key={reg.id}
                        className="border border-[#eef2ea]/10 bg-[#08100e]/60 p-3.5 opacity-85"
                      >
                        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.18em] text-[#d6b779] uppercase">
                          {reg.name} · {reg.subtitle}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#8ea198]">
                          {reg.description}
                        </p>
                        <p className="mt-2 border-t border-[#eef2ea]/8 pt-2 font-[family-name:var(--font-serif)] text-xs italic text-[#7bbba7]">
                          Lingering question: {reg.mysteryHint}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            ) : null}

            {/* ======================== BESTIARY ======================== */}
            {section === "bestiary" ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.24em] text-[#d6b779] uppercase">
                    Bestiary
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
                    Inhabitants observed across the woodlands and ancient sanctuaries.
                  </p>
                </div>

                <div className="space-y-4">
                  {CREATURES.map((c) => {
                    const stage = bestiaryStages[c.id] ?? "unknown";
                    const stageIndex =
                      stage === "unknown"
                        ? -1
                        : stage === "observed"
                          ? 0
                          : stage === "documented"
                            ? 1
                            : 2;

                    return (
                      <article
                        key={c.id}
                        className={`border p-5 ${
                          stage !== "unknown"
                            ? "border-[#d6b779]/30 bg-[#0e1c18]/80"
                            : "border-[#eef2ea]/10 bg-[#08100e]/60 opacity-70"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-[family-name:var(--font-display)] text-lg tracking-[0.16em] text-[#eef2ea]">
                              {stage === "unknown" ? "Unknown Silhouette" : c.name}
                            </h4>
                            <p className="text-xs tracking-[0.18em] text-[#8ea198] uppercase">
                              {c.creatureClass} · {c.habitat}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {STAGE_STEPS.map((step, idx) => (
                              <span
                                key={step}
                                className={`border px-2 py-0.5 text-[10px] tracking-[0.18em] uppercase ${
                                  idx <= stageIndex
                                    ? "border-[#62f2c3]/60 bg-[#62f2c3]/12 text-[#62f2c3]"
                                    : "border-[#eef2ea]/12 text-[#6d8178]"
                                }`}
                              >
                                {step}
                              </span>
                            ))}
                          </div>
                        </div>

                        {stage === "unknown" ? (
                          <p className="mt-3 text-xs italic text-[#7a8f86]">
                            Explore {c.habitat} carefully to observe this inhabitant.
                          </p>
                        ) : (
                          <div className="mt-4 space-y-2 text-xs leading-relaxed text-[#b4c4bc]">
                            <p>{c.shortDescription}</p>
                            <p className="border-l border-[#d6b779]/40 pl-3 text-[#d5e0da]">
                              {c.stageNotes.observed}
                            </p>
                            {stageIndex >= 1 ? (
                              <p className="border-l border-[#62f2c3]/40 pl-3 text-[#d5e0da]">
                                {c.stageNotes.documented}
                              </p>
                            ) : null}
                            {stageIndex >= 2 ? (
                              <p className="border-l border-[#62f2c3] pl-3 text-[#eef2ea]">
                                {c.stageNotes.understood}
                              </p>
                            ) : null}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* ======================== ARTIFACTS ======================== */}
            {section === "artifacts" ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.24em] text-[#d6b779] uppercase">
                    Artifacts
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
                    Ancient resonance objects tied to the World Tree network.
                  </p>
                </div>

                {/* Live World Tree Resonance Card */}
                <div className="border border-[#d6b779]/25 bg-[#0a1714] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-xs tracking-[0.22em] text-[#d6b779] uppercase">
                      World Tree Resonance
                    </span>
                    <span
                      className={`text-xs tracking-[0.2em] uppercase ${
                        shrineAwakened
                          ? "text-[#62f2c3]"
                          : hasSigil
                            ? "text-[#e5c67e]"
                            : "text-[#7a9087]"
                      }`}
                    >
                      {worldTreeStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#9eb0a7]">
                    {shrineAwakened
                      ? "Verdant Hollow's channel sings cleanly into The Nexus. Emerald-gold heartwood veins and spirit blossoms illuminate the entire canopy."
                      : hasSigil
                        ? "The Verdant Sigil stirs faint golden blossoms high in the World Tree. Awaken Whispering Shrine to restore full branch resonance."
                        : "The World Tree sleeps in quiet twilight. Recover the Verdant Sigil in Verdant Hollow to rekindle its first living branch."}
                  </p>
                </div>

                {ARTIFACTS.map((art) => {
                  const rec = artifacts[art.id];
                  const shrineOn = Boolean(regionStates["region.verdant_hollow"]?.shrineActivated);
                  return (
                    <article
                      key={art.id}
                      className={`border p-6 ${
                        rec
                          ? "border-[#62f2c3]/40 bg-[#0e1f1a]/85"
                          : "border-[#eef2ea]/10 bg-[#08100e]/60 opacity-70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#eef2ea]">
                          {rec ? art.name : "Unclaimed Relic of Verdant Hollow"}
                        </h4>
                        <span
                          className={`text-xs tracking-[0.2em] uppercase ${
                            shrineOn ? "text-[#62f2c3]" : rec ? "text-[#d6b779]" : "text-[#6d8178]"
                          }`}
                        >
                          {shrineOn ? "Resonant" : rec ? "Recovered" : "Undiscovered"}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#b4c4bc]">
                        {rec
                          ? art.description
                          : "Rumor speaks of a luminous sigil resting near the Whispering Shrine in Verdant Hollow."}
                      </p>
                      {rec ? (
                        <p className="mt-4 border-t border-[#eef2ea]/10 pt-4 text-xs text-[#62f2c3]">
                          Resonance: {art.resonanceEffect}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            ) : null}

            {/* ======================== MEMORIES ======================== */}
            {section === "memories" ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.24em] text-[#d6b779] uppercase">
                      Memories &amp; Records
                    </h3>
                    <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
                      Inscriptions, hearth ledgers, and echoes preserved from before The Great
                      Silence.
                    </p>
                  </div>

                  {/* Region filter pills */}
                  <div
                    className="flex items-center gap-1.5"
                    role="group"
                    aria-label="Filter memories by region"
                  >
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "region.nexus", label: "The Nexus" },
                        { id: "region.verdant_hollow", label: "Verdant Hollow" },
                      ] as const
                    ).map((pill) => {
                      const active = memoryFilter === pill.id;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setMemoryFilter(pill.id)}
                          aria-pressed={active}
                          className={`cursor-pointer border px-3 py-1 text-[10px] tracking-[0.18em] uppercase transition ${
                            active
                              ? "border-[#d6b779] bg-[#d6b779]/15 text-[#eef2ea]"
                              : "border-[#eef2ea]/14 text-[#8ea198] hover:border-[#eef2ea]/30 hover:text-[#eef2ea]"
                          }`}
                        >
                          {pill.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredMemories.map((lore) => {
                    const unlocked = Boolean(discoveries[lore.discoveryId]);
                    const regionName = REGION_MANIFESTS[lore.regionId].name;
                    return (
                      <article
                        key={lore.id}
                        className={`border p-5 ${
                          unlocked
                            ? "border-[#d6b779]/25 bg-[#0e1b17]/80"
                            : "border-[#eef2ea]/10 bg-[#08100e]/60 opacity-65"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-[family-name:var(--font-display)] text-base tracking-[0.14em] text-[#eef2ea]">
                              {unlocked ? lore.title : "Unrecovered Fragment"}
                            </h4>
                            <p className="mt-0.5 text-[10px] tracking-[0.18em] text-[#7e968c] uppercase">
                              {regionName}
                              {lore.locationLabel ? ` · ${lore.locationLabel}` : ""}
                            </p>
                          </div>
                          <span className="text-[10px] tracking-[0.22em] text-[#d6b779] uppercase">
                            {lore.category}
                          </span>
                        </div>
                        {unlocked ? (
                          <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#b9c9c0]">
                            {lore.body.map((para, i) => (
                              <p key={i}>{para}</p>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 font-[family-name:var(--font-serif)] text-base italic text-[#768a81]">
                            &ldquo;{lore.excerpt}&rdquo;
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* ======================== MYSTERIES (CLUE GRAPH) ======================== */}
            {section === "mysteries" ? (
              <div className="space-y-7">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-base tracking-[0.24em] text-[#d6b779] uppercase">
                    Mysteries &amp; Clue Graph
                  </h3>
                  <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
                    Clues gathered in any order weave together the forgotten history of Etheria.
                    Select any uncovered node to trace its connections.
                  </p>
                </div>

                {/* Interactive SVG Clue Graph */}
                <div className="border border-[#d6b779]/25 bg-[#07110e] p-4">
                  <svg
                    viewBox="0 0 100 94"
                    className="h-64 w-full"
                    role="img"
                    aria-label="Mystery clue connection graph"
                  >
                    {/* Connection Edges */}
                    {MYSTERY_CLUES.flatMap((clue) =>
                      clue.connectsTo.map((targetId) => {
                        const target = getMysteryClueById(targetId);
                        if (!target || clue.id > target.id) return null;
                        const bothFound =
                          discoveredClueSet.has(clue.id) && discoveredClueSet.has(target.id);
                        const touchesSelected =
                          activeClueId !== null &&
                          (clue.id === activeClueId || target.id === activeClueId);
                        return (
                          <line
                            key={`${clue.id}-${target.id}`}
                            x1={clue.nodePosition.x}
                            y1={clue.nodePosition.y}
                            x2={target.nodePosition.x}
                            y2={target.nodePosition.y}
                            stroke={
                              touchesSelected && bothFound
                                ? "#e8c87e"
                                : bothFound
                                  ? "#62f2c3"
                                  : "#2c403a"
                            }
                            strokeWidth={
                              touchesSelected && bothFound ? 0.95 : bothFound ? 0.65 : 0.35
                            }
                            strokeDasharray={bothFound ? undefined : "1.5 1.5"}
                          />
                        );
                      }),
                    )}

                    {/* Interactive Clue Nodes */}
                    {MYSTERY_CLUES.map((clue) => {
                      const found = discoveredClueSet.has(clue.id);
                      const isSelected = activeClueId === clue.id;
                      return (
                        <g
                          key={clue.id}
                          role={found ? "button" : undefined}
                          tabIndex={found ? 0 : undefined}
                          aria-label={found ? `Inspect clue: ${clue.title}` : undefined}
                          aria-pressed={found ? isSelected : undefined}
                          onClick={() => {
                            if (found) setSelectedClueId(clue.id);
                          }}
                          onKeyDown={(e) => {
                            if (found && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              setSelectedClueId(clue.id);
                            }
                          }}
                          style={{ cursor: found ? "pointer" : "default" }}
                        >
                          {isSelected ? (
                            <circle
                              cx={clue.nodePosition.x}
                              cy={clue.nodePosition.y}
                              r={5.1}
                              fill="none"
                              stroke="#e8c87e"
                              strokeWidth="0.45"
                              strokeOpacity="0.8"
                            />
                          ) : null}
                          <circle
                            cx={clue.nodePosition.x}
                            cy={clue.nodePosition.y}
                            r={found ? 3.2 : 2.3}
                            fill={isSelected ? "#245749" : found ? "#153d34" : "#111c19"}
                            stroke={isSelected ? "#e8c87e" : found ? "#62f2c3" : "#4d615a"}
                            strokeWidth={isSelected ? "0.8" : "0.6"}
                          />
                          <text
                            x={clue.nodePosition.x}
                            y={clue.nodePosition.y + 6.4}
                            textAnchor="middle"
                            fill={isSelected ? "#f5e1a8" : found ? "#eef2ea" : "#6d8178"}
                            fontSize="2.55"
                            letterSpacing="0.1"
                          >
                            {found ? clue.title : "Unlinked Clue"}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Selected Clue Inspector Bar */}
                  <div className="mt-3 border-t border-[#eef2ea]/10 pt-3">
                    {activeClue ? (
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#e8c87e] uppercase">
                            ◆ {activeClue.title}
                          </p>
                          <span className="text-[10px] tracking-[0.18em] text-[#7bbba7] uppercase">
                            {REGION_MANIFESTS[activeClue.regionId].name}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#c6d6ce]">
                          {activeClue.summary}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs italic text-[#7a8f86]">
                        Investigate ruins, carvings, and ancient landmarks to illuminate nodes in
                        the clue web.
                      </p>
                    )}
                  </div>
                </div>

                {/* Mystery Entries */}
                <div className="space-y-4">
                  {MYSTERIES.map((mystery) => {
                    const collected = mystery.clueIds.filter((id) => discoveredClueSet.has(id));
                    const ratio = collected.length / mystery.clueIds.length;
                    const summary =
                      ratio >= 0.75
                        ? mystery.summaryConnected
                        : ratio > 0
                          ? mystery.summaryPartial
                          : mystery.summaryUnresolved;

                    return (
                      <article
                        key={mystery.id}
                        className="border border-[#d6b779]/25 bg-[#0e1c18]/80 p-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-[family-name:var(--font-display)] text-lg tracking-[0.16em] text-[#eef2ea]">
                            {mystery.title}
                          </h4>
                          <span className="text-xs tracking-[0.18em] text-[#62f2c3] uppercase">
                            {collected.length} / {mystery.clueIds.length} Clues Linked
                          </span>
                        </div>
                        <p className="mt-1 font-[family-name:var(--font-serif)] text-lg italic text-[#d6b779]">
                          {mystery.question}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[#b4c4bc]">{summary}</p>

                        {collected.length > 0 ? (
                          <ul className="mt-4 space-y-1.5 border-t border-[#eef2ea]/10 pt-3">
                            {collected.map((cid) => {
                              const clue = getMysteryClueById(cid);
                              if (!clue) return null;
                              return (
                                <li key={cid} className="text-xs text-[#9eb0a7]">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedClueId(cid)}
                                    className="cursor-pointer text-left hover:text-[#eef2ea]"
                                  >
                                    <span className="text-[#62f2c3]">◆ {clue.title}:</span>{" "}
                                    {clue.summary}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
