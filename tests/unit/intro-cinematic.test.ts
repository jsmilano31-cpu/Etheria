import { describe, expect, it } from "vitest";
import {
  getActiveIntroBeat,
  INTRO_BEATS,
  INTRO_TOTAL_DURATION,
  sampleIntroCameraPose,
  sampleShrineCinematicPose,
  SHRINE_CINEMATIC_DURATION,
} from "@/game/camera/introCinematic";
import { getTerrainHeight } from "@/game/environment/terrain";
import { useGameUIStore } from "@/stores/game-ui.store";

describe("Real-time 3D cinematic splines & beat timeline", () => {
  it("resolves all 3 poetic intro beats culminating in WELCOME TO ETHERIA", () => {
    expect(INTRO_BEATS).toHaveLength(3);

    const b0 = getActiveIntroBeat(1.0);
    expect(b0?.kind).toBe("whisper");
    if (b0?.kind === "whisper") {
      expect(b0.line).toContain("five realms");
    }

    const b1 = getActiveIntroBeat(4.5);
    expect(b1?.kind).toBe("whisper");
    if (b1?.kind === "whisper") {
      expect(b1.line).toContain("Great Silence");
    }

    const b2 = getActiveIntroBeat(7.2);
    expect(b2?.kind).toBe("title");
    if (b2?.kind === "title") {
      expect(b2.eyebrow).toBe("Welcome to");
      expect(b2.title).toBe("ETHERIA");
    }
  });

  it("samples finite Nexus intro camera poses clear of terrain and converges smoothly to follow pose", () => {
    const spawn: [number, number, number] = [0, 1.4, 16];
    const dist = 6.8;

    for (let t = 0; t <= INTRO_TOTAL_DURATION; t += 0.6) {
      const pose = sampleIntroCameraPose(t, spawn, dist);
      for (const n of [...pose.position, ...pose.lookAt]) {
        expect(Number.isFinite(n)).toBe(true);
      }
      const ground = getTerrainHeight("region.nexus", pose.position[0], pose.position[2]);
      expect(pose.position[1]).toBeGreaterThan(ground + 0.8);
    }

    const finalPose = sampleIntroCameraPose(INTRO_TOTAL_DURATION, spawn, dist);
    expect(finalPose.progress).toBe(1);
    expect(finalPose.position[0]).toBeCloseTo(spawn[0], 3);
    expect(finalPose.position[1]).toBeCloseTo(spawn[1] + 1.48 + Math.sin(0.34) * dist + 0.35, 3);
    expect(finalPose.position[2]).toBeCloseTo(spawn[2] + Math.cos(0.34) * dist, 3);
    expect(finalPose.lookAt).toEqual([spawn[0], spawn[1] + 1.48, spawn[2]]);
  });

  it("samples finite Whispering Shrine awakening highlight poses", () => {
    const shrineY = getTerrainHeight("region.verdant_hollow", 0, -18);
    const player: [number, number, number] = [0, shrineY, -16.5];

    for (let t = 0; t <= SHRINE_CINEMATIC_DURATION; t += 0.4) {
      const pose = sampleShrineCinematicPose(t, shrineY, player);
      for (const n of [...pose.position, ...pose.lookAt]) {
        expect(Number.isFinite(n)).toBe(true);
      }
      expect(pose.position[1]).toBeGreaterThan(shrineY + 1.0);
    }
  });
});

describe("Cinematic & region arrival banner store lifecycle", () => {
  it("starts, replays, and finishes cinematics including queued shrine inspect overlays", () => {
    const store = useGameUIStore.getState();
    store.resetShellState();

    store.startIntroCinematic();
    expect(useGameUIStore.getState().activeCinematic).toBe("intro");
    const firstNonce = useGameUIStore.getState().cinematicNonce;

    store.finishCinematic();
    expect(useGameUIStore.getState().activeCinematic).toBe("none");
    expect(useGameUIStore.getState().activeModal).toBe("none");

    // Replay increments nonce cleanly
    store.startIntroCinematic();
    expect(useGameUIStore.getState().cinematicNonce).toBe(firstNonce + 1);

    // Shrine awakening queues follow-up inspect overlay and opens it on finish
    store.startShrineCinematic({
      eyebrow: "Shrine Awakened",
      title: "The Channel Remembers",
      body: ["Beacon lit."],
    });
    expect(useGameUIStore.getState().activeCinematic).toBe("shrine_awakening");
    expect(useGameUIStore.getState().cinematicStartedAt).toBeGreaterThan(0);
    expect(useGameUIStore.getState().activeModal).toBe("none");

    store.finishCinematic();
    expect(useGameUIStore.getState().activeCinematic).toBe("none");
    expect(useGameUIStore.getState().activeModal).toBe("inspect");
    expect(useGameUIStore.getState().inspectOverlay?.title).toBe("The Channel Remembers");

    // Region arrival banner lifecycle
    store.showRegionBanner("Entering", "Verdant Hollow", "Region 01 · Ancient Forest");
    const banner = useGameUIStore.getState().regionBanner;
    expect(banner?.title).toBe("Verdant Hollow");
    store.clearRegionBanner(banner?.id);
    expect(useGameUIStore.getState().regionBanner).toBeNull();
  });
});
