import { beforeEach, describe, expect, it } from "vitest";
import { NEXUS_MANIFEST, VERDANT_HOLLOW_MANIFEST } from "@/game/data/regions/manifests";
import { validateRegionManifest } from "@/game/regions/manifestValidator";
import {
  createFreshSaveData,
  isNewerSaveTimestamp,
  migrateAndValidateSaveData,
} from "@/services/save/saveSchema";
import { usePlayerStore } from "@/stores/player.store";

describe("Region manifests, Save schema, and PlayerStore", () => {
  beforeEach(() => {
    usePlayerStore.getState().startNewJourney("local");
  });

  it("validates canonical Nexus and Verdant Hollow manifests", () => {
    expect(validateRegionManifest(NEXUS_MANIFEST)).toBe(true);
    expect(validateRegionManifest(VERDANT_HOLLOW_MANIFEST)).toBe(true);
  });

  it("migrates legacy v0 saves and rejects corrupted payloads", () => {
    const fresh = createFreshSaveData();
    const legacy = { ...fresh, saveVersion: 0 };
    const migrated = migrateAndValidateSaveData(legacy);
    expect(migrated?.saveVersion).toBe(1);
    expect(migrated?.currentRegionId).toBe("region.nexus");

    expect(migrateAndValidateSaveData({ broken: true })).toBeNull();
    expect(migrateAndValidateSaveData(null)).toBeNull();
  });

  it("prevents stale timestamps from overwriting newer saves", () => {
    expect(isNewerSaveTimestamp("2026-12-19T12:05:00.000Z", "2026-12-19T12:00:00.000Z")).toBe(true);
    expect(isNewerSaveTimestamp("2026-12-19T11:55:00.000Z", "2026-12-19T12:00:00.000Z")).toBe(
      false,
    );
  });

  it("deduplicates discoveries and prevents Bestiary stage regression", () => {
    const store = usePlayerStore.getState();

    const first = store.recordDiscovery({
      discoveryId: "discovery.verdant.whispering_shrine",
      discoveryType: "location",
      regionId: "region.verdant_hollow",
      title: "Whispering Shrine",
      discoveredAt: new Date().toISOString(),
    });
    const duplicate = store.recordDiscovery({
      discoveryId: "discovery.verdant.whispering_shrine",
      discoveryType: "location",
      regionId: "region.verdant_hollow",
      title: "Whispering Shrine",
      discoveredAt: new Date().toISOString(),
    });

    expect(first).toBe(true);
    expect(duplicate).toBe(false);

    expect(store.advanceBestiaryStage("creature.mossling", "understood")).toBe(true);
    expect(store.advanceBestiaryStage("creature.mossling", "observed")).toBe(false);
    expect(usePlayerStore.getState().bestiaryStages["creature.mossling"]).toBe("understood");
  });

  it("awakens World Tree state when Verdant Sigil is collected", () => {
    const collected = usePlayerStore.getState().collectArtifact("artifact.verdant_sigil");
    expect(collected).toBe(true);
    expect(usePlayerStore.getState().regionStates["region.nexus"]?.worldTreeAwakened).toBe(true);
  });
});
