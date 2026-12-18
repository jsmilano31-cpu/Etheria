import { describe, expect, it } from "vitest";
import { buildTerrainGeometry, getTerrainHeight } from "@/game/environment/terrain";

describe("Heightfield terrain generation", () => {
  it("computes finite, realistic elevations for both regions", () => {
    const nexusCenter = getTerrainHeight("region.nexus", 0, 0);
    const nexusPlaza = getTerrainHeight("region.nexus", 0, 14);
    expect(nexusCenter).toBeGreaterThan(nexusPlaza);

    const shrinePlateau = getTerrainHeight("region.verdant_hollow", 0, -18);
    const gladeFloor = getTerrainHeight("region.verdant_hollow", 0, 42);
    const valleyRim = getTerrainHeight("region.verdant_hollow", 60, 0);
    expect(shrinePlateau).toBeGreaterThan(gladeFloor);
    expect(valleyRim).toBeGreaterThan(shrinePlateau);
  });

  it("builds synced visual BufferGeometry and Rapier TrimeshCollider arrays", () => {
    const nexus = buildTerrainGeometry("region.nexus", "low");
    expect(nexus.colliderVertices.length).toBeGreaterThan(0);
    expect(nexus.colliderIndices.length).toBeGreaterThan(0);
    expect(nexus.geometry.attributes.position?.count).toBeGreaterThan(0);
    nexus.geometry.dispose();

    const verdant = buildTerrainGeometry("region.verdant_hollow", "medium");
    expect(verdant.colliderVertices.length).toBeGreaterThan(0);
    expect(verdant.colliderIndices.length).toBeGreaterThan(0);
    verdant.geometry.dispose();
  });
});
