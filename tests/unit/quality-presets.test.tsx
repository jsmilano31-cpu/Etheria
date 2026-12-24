import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SettingsPanel } from "@/components/shell/SettingsPanel";
import { QUALITY_PRESET_CONFIGS, QUALITY_PRESET_LIST } from "@/game/config/qualityPresets";
import { DEFAULT_PLAYER_SETTINGS } from "@/services/save/saveSchema";
import { useGameUIStore } from "@/stores/game-ui.store";

describe("Quality presets & Game Options menu", () => {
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

  it("switches Display/Audio/Controls/Engine tabs, updates settings, and restores defaults", () => {
    render(<SettingsPanel variant="page" />);

    // Display tab active by default
    const highRadio = screen.getByRole("radio", { name: /High/i });
    fireEvent.click(highRadio);
    expect(highRadio).toHaveAttribute("aria-checked", "true");

    const twilightRadio = screen.getByRole("radio", { name: /Twilight Glow/i });
    fireEvent.click(twilightRadio);
    expect(twilightRadio).toHaveAttribute("aria-checked", "true");

    const switches = screen.getAllByRole("switch");
    expect(switches[0]).toHaveAttribute("aria-checked", "false");
    fireEvent.click(switches[0]!);
    expect(switches[0]).toHaveAttribute("aria-checked", "true");

    // Switch to Audio tab
    fireEvent.click(screen.getByRole("tab", { name: "Audio" }));
    expect(screen.getByLabelText("Master Volume")).toBeInTheDocument();

    // Switch to Controls tab
    fireEvent.click(screen.getByRole("tab", { name: "Controls" }));
    expect(screen.getByLabelText("Camera Distance")).toBeInTheDocument();
    expect(screen.getByText("Field Journal")).toBeInTheDocument();

    // Switch to Engine tab -> displays synced High preset specs
    fireEvent.click(screen.getByRole("tab", { name: "Engine" }));
    expect(screen.getByText(/88×88 Verdant/i)).toBeInTheDocument();

    // Restore Defaults resets all preferences cleanly
    fireEvent.click(screen.getByRole("button", { name: /Restore Defaults/i }));
    expect(useGameUIStore.getState().settings).toEqual(DEFAULT_PLAYER_SETTINGS);
    expect(screen.getByText(/72×72 Verdant/i)).toBeInTheDocument();
  });
});
