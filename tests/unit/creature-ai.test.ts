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

  it("roams Root Guardian along Verdant Hollow waypoints, pauses to observe, resumes, and awakens for Verdant Sigil", () => {
    const guardian = getCreatureById("creature.root_guardian")!;
    let snap = createInitialCreatureSnapshot(guardian);
    const startX = snap.x;
    const startZ = snap.z;

    // Far from player -> actively patrols along its Verdant Hollow woodland loop
    for (let i = 0; i < 6; i++) {
      const res = stepCreatureAI(guardian, snap, {
        dt: 0.5,
        playerX: 40,
        playerZ: 40,
        playerSprinting: false,
        hasVerdantSigil: false,
        shrineActivated: false,
      });
      snap = res.next;
    }
    expect(snap.state).toBe("Wander");
    expect(Math.hypot(snap.x - startX, snap.z - startZ)).toBeGreaterThan(2.0);

    // Player calmly approaches -> pauses respectfully in ObservePlayer, then resumes Wander after ~4s
    const observed = stepCreatureAI(guardian, snap, {
      dt: 0.5,
      playerX: snap.x + 5,
      playerZ: snap.z,
      playerSprinting: false,
      hasVerdantSigil: false,
      shrineActivated: false,
    });
    expect(observed.next.state).toBe("ObservePlayer");
    snap = observed.next;

    for (let i = 0; i < 9; i++) {
      snap = stepCreatureAI(guardian, snap, {
        dt: 0.5,
        playerX: snap.x + 5,
        playerZ: snap.z,
        playerSprinting: false,
        hasVerdantSigil: false,
        shrineActivated: false,
      }).next;
    }
    expect(snap.state).toBe("Wander");

    // Obtaining Verdant Sigil triggers SpecialReaction recognition bow when traveler is near
    const awakened = stepCreatureAI(guardian, snap, {
      dt: 0.5,
      playerX: snap.x + 5,
      playerZ: snap.z,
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
