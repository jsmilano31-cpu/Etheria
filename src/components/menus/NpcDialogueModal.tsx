"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { getNpcById, type NpcDialogueChoice } from "@/game/data/npcs";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

/**
 * Diegetic lower-stage interactive NPC dialogue panel framed in engraved brass & emerald
 * so the 3D NPC remains clearly visible in front of the traveler during conversation.
 */
export function NpcDialogueModal() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const activeNpcId = useGameUIStore((state) => state.activeNpcId);
  const dialogueNonce = useGameUIStore((state) => state.dialogueNonce);
  const closeModal = useGameUIStore((state) => state.closeModal);

  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const shrineActivated = usePlayerStore((state) =>
    Boolean(state.regionStates["region.verdant_hollow"]?.shrineActivated),
  );
  const discoveredCount = usePlayerStore((state) => Object.keys(state.discoveries).length);

  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [visitedChoices, setVisitedChoices] = useState<Set<string>>(() => new Set());
  const [lastDialogueKey, setLastDialogueKey] = useState<string | null>(null);

  const npc = getNpcById(activeNpcId);
  const isOpen = activeModal === "npc_dialogue" && Boolean(npc);

  // Reset selected choice cleanly whenever a new NPC conversation opens
  const currentKey = isOpen ? `${activeNpcId}:${dialogueNonce}` : null;
  if (currentKey !== lastDialogueKey) {
    setLastDialogueKey(currentKey);
    setSelectedChoiceId(null);
    setVisitedChoices(new Set());
  }

  const progressCtx = useMemo(
    () => ({ hasVerdantSigil, shrineActivated, discoveredCount }),
    [hasVerdantSigil, shrineActivated, discoveredCount],
  );

  const selectChoice = useCallback((choice: NpcDialogueChoice) => {
    audioManager.playInteract();
    setSelectedChoiceId(choice.id);
    setVisitedChoices((prev) => {
      const next = new Set(prev);
      next.add(choice.id);
      return next;
    });
  }, []);

  // Release pointer lock & bind 1-4 topic hotkeys + Esc to close
  useEffect(() => {
    if (!isOpen || !npc) return;
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      const numMatch = e.code.match(/^Digit([1-4])$/);
      if (numMatch) {
        const idx = Number(numMatch[1]) - 1;
        const choice = npc.choices[idx];
        if (choice) {
          e.preventDefault();
          selectChoice(choice);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, npc, closeModal, selectChoice]);

  if (!isOpen || !npc) return null;

  const activeChoice = npc.choices.find((c) => c.id === selectedChoiceId) ?? null;
  const paragraphs = activeChoice
    ? activeChoice.getResponse(progressCtx)
    : npc.getGreeting(progressCtx);

  const statusBadge = shrineActivated
    ? "World Tree Awakened"
    : hasVerdantSigil
      ? "Verdant Sigil Bearer"
      : npc.regionId === "region.nexus"
        ? "Sanctuary Vigil"
        : "Forest Trail";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Conversation with ${npc.name}`}
      className="pointer-events-auto fixed inset-0 z-40 flex items-end justify-center bg-gradient-to-t from-[#030706]/82 via-[#030706]/28 to-transparent p-4 sm:p-6"
    >
      <article className="etheria-console-stage relative w-full max-w-3xl border border-[#d6b779]/40 px-6 py-5 sm:px-8 sm:py-6">
        {/* Engraved Observatory brass corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#d6b779]/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#d6b779]/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#d6b779]/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 border-r-2 border-b-2 border-[#d6b779]/80"
        />

        {/* Speaker header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef2ea]/12 pb-3.5">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center border bg-[#07110e]"
              style={{ borderColor: `${npc.accentColor}80` }}
            >
              <span
                className="h-3 w-3 rotate-45"
                style={{
                  backgroundColor: npc.accentColor,
                  boxShadow: `0 0 12px ${npc.accentColor}`,
                }}
              />
            </span>
            <div>
              <p
                className="font-mono text-[10px] tracking-[0.26em] uppercase"
                style={{ color: npc.accentColor }}
              >
                {npc.title}
              </p>
              <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-xl tracking-[0.18em] text-[#eef2ea] uppercase">
                {npc.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="border border-[#eef2ea]/15 bg-[#081310] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#9eb2a9] uppercase">
              {statusBadge}
            </span>
            <button
              type="button"
              onClick={closeModal}
              className="cursor-pointer border border-[#d6b779]/40 bg-[#081210] px-3.5 py-1 font-[family-name:var(--font-display)] text-[10px] tracking-[0.22em] text-[#e5cfa0] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/15 hover:text-[#eef2ea]"
            >
              Farewell [ESC]
            </button>
          </div>
        </div>

        {/* Spoken prose */}
        <div className="mt-4 space-y-2.5 font-[family-name:var(--font-serif)] text-lg leading-relaxed text-[#e1ece6] sm:text-xl">
          {paragraphs.map((line, idx) => (
            <p key={`${selectedChoiceId ?? "greeting"}-${idx}`}>{line}</p>
          ))}
        </div>

        {/* Interactive dialogue choices */}
        <div className="mt-5 border-t border-[#eef2ea]/10 pt-4">
          <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.26em] text-[#82998f] uppercase">
            Ask {npc.name}
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {npc.choices.map((choice, idx) => {
              const isSelected = selectedChoiceId === choice.id;
              const isVisited = visitedChoices.has(choice.id);
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => selectChoice(choice)}
                  className={`flex cursor-pointer items-start justify-between gap-2.5 border px-3.5 py-2.5 text-left transition ${
                    isSelected
                      ? "border-[#62f2c3]/75 bg-[#4b947a]/22 text-[#eef2ea]"
                      : isVisited
                        ? "border-[#eef2ea]/10 bg-[#07110e]/70 text-[#8ea59b] hover:border-[#d6b779]/40 hover:text-[#eef2ea]"
                        : "border-[#d6b779]/24 bg-[#0a1613]/85 text-[#dce8e2] hover:border-[#d6b779]/70 hover:bg-[#d6b779]/10"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <kbd className="mt-0.5 shrink-0 border border-[#d6b779]/40 bg-[#081210] px-1.5 py-0.5 font-mono text-[9.5px] text-[#e8d09a]">
                      {idx + 1}
                    </kbd>
                    <span className="text-xs leading-snug">{choice.prompt}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[9px] tracking-[0.12em] text-[#7d9288] uppercase">
                    {isVisited ? "✓" : choice.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </article>
    </div>
  );
}
