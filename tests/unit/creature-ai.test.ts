import { describe, expect, it } from "vitest";
import { createInitialCreatureSnapshot, stepCreatureAI } from "@/game/creatures/CreatureAI";
import { getCreatureById } from "@/game/data/creatures";

describe("Creature finite-state AI", () => {
  it("transitions Mossling from Idle -> ObservePlayer -> Flee when player sprints close", () => {
    const mossling = getCreatureById("creature.mossling")!;
    let snap = createInitialCreatureSnapshot(mossling);

    // Calm approach triggers ObservePlayer
    const observed = stepCreatureAI(mossling, snap, {
      dt: 0.5,
      playerX: mossling.homePosition[0] + 4,
      playerZ: mossling.homePosition[2],
      playerSprinting: false,
      hasVerdantSigil: false,
      shrineActivated: false,
    });
    expect(observed.next.state).toBe("ObservePlayer");
    snap = observed.next;

    // Sprinting close triggers Flee
    const fled = stepCreatureAI(mossling, snap, {
      dt: 0.5,
      playerX: mossling.homePosition[0] + 2,
      playerZ: mossling.homePosition[2],
      playerSprinting: true,
      hasVerdantSigil: false,
      shrineActivated: false,
    });
    expect(fled.next.state).toBe("Flee");
    expect(fled.enteredState).toBe("Flee");
  });

  it("awakens Root Guardian into SpecialReaction when Verdant Sigil is obtained", () => {
    const guardian = getCreatureById("creature.root_guardian")!;
    const snap = createInitialCreatureSnapshot(guardian);

    const dormant = stepCreatureAI(guardian, snap, {
      dt: 0.5,
      playerX: guardian.homePosition[0] + 25,
      playerZ: guardian.homePosition[2],
      playerSprinting: false,
      hasVerdantSigil: false,
      shrineActivated: false,
    });
    expect(dormant.next.state).toBe("Idle");

    const awakened = stepCreatureAI(guardian, dormant.next, {
      dt: 0.5,
      playerX: guardian.homePosition[0] + 5,
      playerZ: guardian.homePosition[2],
      playerSprinting: false,
      hasVerdantSigil: true,
      shrineActivated: false,
    });
    expect(awakened.next.state).toBe("SpecialReaction");
    expect(awakened.next.reactionTriggered).toBe(true);
  });

  it("moves Lumen Moth along orbital paths around ruins and approaches when observed", () => {
    const moth = getCreatureById("creature.lumen_moth")!;
    const snap = createInitialCreatureSnapshot(moth);

    const step1 = stepCreatureAI(moth, snap, {
      dt: 0.5,
      playerX: moth.homePosition[0] + 3,
      playerZ: moth.homePosition[2],
      playerSprinting: false,
      hasVerdantSigil: false,
      shrineActivated: false,
    });
    expect(step1.next.state).toBe("ObservePlayer");
    expect(Math.hypot(step1.next.x - snap.x, step1.next.z - snap.z)).toBeGreaterThan(0);
  });
});
