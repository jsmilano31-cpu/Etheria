import { beforeEach, describe, expect, it } from "vitest";
import { useGameUIStore } from "@/stores/game-ui.store";

describe("useGameUIStore", () => {
  beforeEach(() => {
    useGameUIStore.getState().resetShellState();
  });

  it("starts in booting phase with medium quality preset", () => {
    const state = useGameUIStore.getState();
    expect(state.shellPhase).toBe("booting");
    expect(state.loadingProgress).toBe(0);
    expect(state.qualityPreset).toBe("medium");
    expect(state.reducedMotion).toBe(false);
  });

  it("clamps loading progress to [0, 100]", () => {
    useGameUIStore.getState().setLoadingProgress(145, "Almost ready");
    expect(useGameUIStore.getState().loadingProgress).toBe(100);
    expect(useGameUIStore.getState().statusMessage).toBe("Almost ready");

    useGameUIStore.getState().setLoadingProgress(-20);
    expect(useGameUIStore.getState().loadingProgress).toBe(0);
  });

  it("updates shell phase, quality preset, and reduced motion preferences", () => {
    useGameUIStore.getState().setShellPhase("ready", "Ready");
    useGameUIStore.getState().setQualityPreset("high");
    useGameUIStore.getState().setReducedMotion(true);

    const state = useGameUIStore.getState();
    expect(state.shellPhase).toBe("ready");
    expect(state.statusMessage).toBe("Ready");
    expect(state.qualityPreset).toBe("high");
    expect(state.reducedMotion).toBe(true);
  });
});
