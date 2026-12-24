import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NpcDialogueModal } from "@/components/menus/NpcDialogueModal";
import { getNpcById, getNpcsByRegion, NPCS } from "@/game/data/npcs";
import { createInitialNpcSnapshot, stepNpcAI } from "@/game/npcs/NpcAI";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";

describe("NPC roaming AI, world definitions, and interactive dialogue", () => {
  beforeEach(() => {
    useGameUIStore.getState().resetShellState();
    usePlayerStore.getState().startNewJourney("local");
  });

  afterEach(() => {
    cleanup();
  });

  it("defines one Guardian NPC in The Nexus and one free-roaming Wayfarer NPC in Verdant Hollow", () => {
    expect(NPCS).toHaveLength(2);
    const nexusNpcs = getNpcsByRegion("region.nexus");
    const verdantNpcs = getNpcsByRegion("region.verdant_hollow");

    expect(nexusNpcs).toHaveLength(1);
    expect(nexusNpcs[0]?.id).toBe("npc.nexus.guardian");
    expect(nexusNpcs[0]?.waypoints.length).toBeGreaterThanOrEqual(4);

    expect(verdantNpcs).toHaveLength(1);
    expect(verdantNpcs[0]?.id).toBe("npc.verdant.wayfarer");
    expect(verdantNpcs[0]?.waypoints.length).toBeGreaterThanOrEqual(6);
  });

  it("transitions smoothly between PauseInspect, Patrol roaming, and GreetPlayer turn-to-face", () => {
    const wayfarer = getNpcById("npc.verdant.wayfarer")!;
    let snap = createInitialNpcSnapshot(wayfarer);
    expect(snap.state).toBe("PauseInspect");

    // Advance past pause duration with player far away -> enters Patrol and moves
    for (let i = 0; i < 120; i++) {
      const res = stepNpcAI(wayfarer, snap, {
        dt: 0.05,
        playerX: 40,
        playerZ: 40,
        dialogueOpenForMe: false,
      });
      snap = res.next;
    }
    expect(snap.state).toBe("Patrol");
    const movedDist = Math.hypot(
      snap.x - wayfarer.homePosition[0],
      snap.z - wayfarer.homePosition[2],
    );
    expect(movedDist).toBeGreaterThan(0.5);

    // Move player within greetRadius -> NPC pauses and greets
    const greetRes = stepNpcAI(wayfarer, snap, {
      dt: 0.05,
      playerX: snap.x + 2.5,
      playerZ: snap.z + 1.0,
      dialogueOpenForMe: false,
    });
    expect(greetRes.next.state).toBe("GreetPlayer");
    expect(greetRes.enteredState).toBe("GreetPlayer");
  });

  it("renders interactive dialogue choices and reacts to Verdant Sigil / Shrine progression", () => {
    useGameUIStore.getState().openNpcDialogue("npc.nexus.guardian");
    render(<NpcDialogueModal />);

    expect(screen.getByRole("dialog", { name: /Warden Aldric/i })).toBeInTheDocument();
    expect(screen.getByText(/keeper of this sanctuary/i)).toBeInTheDocument();

    // Click dialogue choice 2 (The Great Silence)
    const silenceBtn = screen.getByRole("button", { name: /The Great Silence/i });
    fireEvent.click(silenceBtn);
    expect(screen.getByText(/Observatory Astrolabe to the northwest/i)).toBeInTheDocument();

    // Simulate collecting Verdant Sigil + awakening Whispering Shrine and re-opening dialogue
    act(() => {
      useGameUIStore.getState().closeModal();
      usePlayerStore.getState().collectArtifact("artifact.verdant_sigil");
      usePlayerStore
        .getState()
        .updateRegionState("region.verdant_hollow", { shrineActivated: true });
      useGameUIStore.getState().openNpcDialogue("npc.nexus.guardian");
    });

    expect(screen.getByText(/the World Tree remembers its song/i)).toBeInTheDocument();

    // Closing via Farewell button clears activeModal
    fireEvent.click(screen.getByRole("button", { name: /Farewell/i }));
    expect(useGameUIStore.getState().activeModal).toBe("none");
  });
});
