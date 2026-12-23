import { describe, expect, it } from "vitest";
import {
  computeOrbitCameraPosition,
  OBSERVATORY_REALM_VISTAS,
  sampleObservatorySweepPose,
} from "@/game/camera/observatoryVista";
import {
  generateNexusFlagstones,
  generateNexusInlays,
  getSpokeEndpoints,
  isPointOnNexusPathway,
  NEXUS_PATHWAY_SPOKES,
  NEXUS_SLOPE_APPROACHES,
} from "@/game/environment/nexusPathways";
import {
  getTerrainHeight,
  getVerdantBridgeCoords,
  getVerdantPathCenterX,
  getVerdantStreamCenterZ,
  VERDANT_WATER_LEVEL,
} from "@/game/environment/terrain";
import { sampleFairyFlightState } from "@/game/environment/WorldTreeFairy";

describe("Nexus stone-and-rune pathway network & World Tree fairy", () => {
  it("defines 4 seamless slope approaches outside the World Tree trunk and 8 radiant portal/landmark spokes", () => {
    expect(NEXUS_SLOPE_APPROACHES).toHaveLength(4);
    for (const slope of NEXUS_SLOPE_APPROACHES) {
      expect(slope.innerRadius).toBeGreaterThanOrEqual(5.5);
      expect(slope.outerRadius).toBeGreaterThan(slope.innerRadius);
    }

    expect(NEXUS_PATHWAY_SPOKES).toHaveLength(8);
    const spokeIds = NEXUS_PATHWAY_SPOKES.map((s) => s.id);
    expect(spokeIds).toEqual(
      expect.arrayContaining([
        "arrival",
        "portal_verdant",
        "portal_aether",
        "portal_solmara",
        "portal_nymora",
        "observatory",
        "archive",
        "travelers_rest",
      ]),
    );

    for (const spoke of NEXUS_PATHWAY_SPOKES) {
      const { start, end } = getSpokeEndpoints(spoke);
      const midX = (start[0] + end[0]) * 0.5;
      const midZ = (start[1] + end[1]) * 0.5;
      expect(
        isPointOnNexusPathway(midX, midZ),
        `Midpoint of spoke ${spoke.id} should be shaded as Nexus stone pathway`,
      ).toBe(true);
    }
  });

  it("hugs Nexus terrain height flush across all generated flagstones and conduit inlays", () => {
    const sampleY = (x: number, z: number) => getTerrainHeight("region.nexus", x, z);
    const flagstones = generateNexusFlagstones(sampleY);
    const inlays = generateNexusInlays(sampleY);

    expect(flagstones.length).toBeGreaterThan(150);
    expect(inlays.length).toBeGreaterThan(40);

    for (const stone of flagstones) {
      const groundY = sampleY(stone.position[0], stone.position[2]);
      expect(Math.abs(stone.position[1] - groundY)).toBeLessThanOrEqual(0.08);
    }
    for (const inlay of inlays) {
      const groundY = sampleY(inlay.position[0], inlay.position[2]);
      expect(Math.abs(inlay.position[1] - groundY)).toBeLessThanOrEqual(0.1);
    }
  });

  it("orbits the World Tree Fairy Sprite smoothly clear of the trunk and greets nearby travelers", () => {
    for (let t = 0; t < 20; t += 1.25) {
      const distant = sampleFairyFlightState(t, [0, 1.4, 16], false);
      const r = Math.hypot(distant.position[0], distant.position[2]);
      expect(r).toBeGreaterThanOrEqual(2.8);
      expect(distant.position[1]).toBeGreaterThanOrEqual(1.4);
      expect(distant.curiousBlend).toBe(0);
    }

    const greeted = sampleFairyFlightState(2.2, [0, 2.0, 5.2], true);
    expect(greeted.curiousBlend).toBeGreaterThan(0);
    expect(Math.hypot(greeted.position[0], greeted.position[2])).toBeGreaterThanOrEqual(2.8);
  });
});

describe("Observatory Celestial Horizon Vista & Verdant Hollow continuous riverbed", () => {
  it("exposes 1 active conduit (Verdant Hollow) and 4 severed conduits with smooth sweep interpolation", () => {
    const active = OBSERVATORY_REALM_VISTAS.filter((v) => v.status === "active");
    const severed = OBSERVATORY_REALM_VISTAS.filter((v) => v.status === "severed");
    expect(active.map((v) => v.id)).toEqual(["verdant_hollow"]);
    expect(severed).toHaveLength(4);

    const targetPos = computeOrbitCameraPosition([0, 3.2, -3], 0.36, 0.42, 58);
    const start = sampleObservatorySweepPose(
      0,
      [-13, 3, -8],
      [-13, 1.5, -12],
      targetPos,
      [0, 3.2, -3],
    );
    const end = sampleObservatorySweepPose(
      2.6,
      [-13, 3, -8],
      [-13, 1.5, -12],
      targetPos,
      [0, 3.2, -3],
    );
    expect(start.done).toBe(false);
    expect(end.done).toBe(true);
    expect(end.position[0]).toBeCloseTo(targetPos[0], 3);
    expect(end.position[1]).toBeCloseTo(targetPos[1], 3);
    expect(end.position[2]).toBeCloseTo(targetPos[2], 3);
  });

  it("guarantees Verdant Hollow's carved riverbed stays continuously submerged beneath the flowing stream", () => {
    for (let x = -18; x <= 42; x += 2) {
      const sz = getVerdantStreamCenterZ(x);
      const bedY = getTerrainHeight("region.verdant_hollow", x, sz);
      expect(bedY, `Riverbed at x=${x}, z=${sz.toFixed(2)} poked above water level!`).toBeLessThan(
        VERDANT_WATER_LEVEL - 0.35,
      );
    }

    const bridge = getVerdantBridgeCoords();
    expect(Math.abs(bridge.x - getVerdantPathCenterX(bridge.z))).toBeLessThan(0.05);
    expect(Math.abs(bridge.z - getVerdantStreamCenterZ(bridge.x))).toBeLessThan(0.05);
  });
});
