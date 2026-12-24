import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SettingsPanel } from "@/components/shell/SettingsPanel";
import { QUALITY_PRESET_CONFIGS, QUALITY_PRESET_LIST } from "@/game/config/qualityPresets";
import { DEFAULT_PLAYER_SETTINGS } from "@/services/save/saveSchema";
import { useGameUIStore } from "@/stores/game-ui.store";

describe("Quality presets & Observatory Settings Console", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useGameUIStore.getState().resetSettingsToDefault();
  });

  afterEach(() => {
    cleanup();
  });

  it("maintains monotonic render pipeline budgets across low < medium < high", () => {
    expect(QUALITY_PRESET_LIST.map((p) => p.id)).toEqual(["low", "medium", "high"]);
    const low = QUALITY_PRESET_CONFIGS.low;
    const medium = QUALITY_PRESET_CONFIGS.medium;
    const high = QUALITY_PRESET_CONFIGS.high;

    expect(low.dprRange[1]).toBeLessThan(medium.dprRange[1]);
    expect(medium.dprRange[1]).toBeLessThan(high.dprRange[1]);

    expect(low.terrainSegments.verdant).toBeLessThan(medium.terrainSegments.verdant);
    expect(medium.terrainSegments.verdant).toBeLessThan(high.terrainSegments.verdant);

    expect(low.foliageDensityMultiplier).toBeLessThan(medium.foliageDensityMultiplier);
    expect(medium.foliageDensityMultiplier).toBeLessThan(high.foliageDensityMultiplier);

    expect(low.fogDistanceScale).toBeLessThan(medium.fogDistanceScale);
    expect(medium.fogDistanceScale).toBeLessThan(high.fogDistanceScale);

    expect(low.gpuLoadPercent).toBeLessThan(medium.gpuLoadPercent);
    expect(medium.gpuLoadPercent).toBeLessThan(high.gpuLoadPercent);

    expect(QUALITY_PRESET_CONFIGS.low.shadowsEnabled).toBe(false);
    expect(QUALITY_PRESET_CONFIGS.medium.shadowsEnabled).toBe(true);
    expect(QUALITY_PRESET_CONFIGS.high.shadowsEnabled).toBe(true);
  });

  it("updates Render Pipeline Budgets, Live Visual Stage, switches, and restores defaults", () => {
    render(<SettingsPanel variant="page" />);

    // Default Medium budget telemetry is rendered
    expect(screen.getByText(/GPU LOAD 68%/i)).toBeInTheDocument();
    expect(screen.getByText(/72×72 · 48²/i)).toBeInTheDocument();

    // Switch to High preset -> budget matrix updates live
    const highRadio = screen.getByRole("radio", { name: /High/i });
    fireEvent.click(highRadio);
    expect(highRadio).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/GPU LOAD 94%/i)).toBeInTheDocument();
    expect(screen.getByText(/88×88 · 48²/i)).toBeInTheDocument();

    // Switch atmosphere to Twilight Glow -> live diorama reflects it
    const twilightRadio = screen.getByRole("radio", { name: /Twilight Glow/i });
    fireEvent.click(twilightRadio);
    expect(twilightRadio).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("img", { name: /Verdant Hollow in Twilight Glow atmosphere/i }),
    ).toBeInTheDocument();

    // Toggle Reduced Motion switch
    const switches = screen.getAllByRole("switch");
    expect(switches[0]).toHaveAttribute("aria-checked", "false");
    fireEvent.click(switches[0]!);
    expect(switches[0]).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/MOTION SOFTENED/i)).toBeInTheDocument();

    // Restore Defaults resets preset, mood, and reducedMotion cleanly
    const restoreButtons = screen.getAllByRole("button", { name: /Restore Defaults/i });
    fireEvent.click(restoreButtons[0]!);
    expect(useGameUIStore.getState().settings).toEqual(DEFAULT_PLAYER_SETTINGS);
    expect(screen.getByText(/GPU LOAD 68%/i)).toBeInTheDocument();
  });
});
