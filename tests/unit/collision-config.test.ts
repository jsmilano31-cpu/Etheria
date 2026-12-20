import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { LIGHTING_MOOD_LIST, VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import { resolveColliderDimensions, scaleToTuple } from "@/game/physics/SolidCollider";
import {
  createFreshSaveData,
  DEFAULT_PLAYER_SETTINGS,
  migrateAndValidateSaveData,
  playerSettingsSchema,
} from "@/services/save/saveSchema";

describe("SolidCollider math and non-walkthrough geometry scaling", () => {
  it("normalizes scalar and tuple scales", () => {
    expect(scaleToTuple(3)).toEqual([3, 3, 3]);
    expect(scaleToTuple([2, 4, 3])).toEqual([2, 4, 3]);
    expect(scaleToTuple()).toEqual([1, 1, 1]);
  });

  it("pre-scales cylinder, cuboid, and ball colliders safely into world units", () => {
    const trunk = resolveColliderDimensions(
      { shape: "cylinder", radius: 0.11, halfHeight: 0.45 },
      6,
    );
    expect(trunk.shape).toBe("cylinder");
    if (trunk.shape === "cylinder") {
      expect(trunk.radius).toBeCloseTo(0.66, 4);
      expect(trunk.halfHeight).toBeCloseTo(2.7, 4);
      expect(trunk.offset).toEqual([0, 2.7, 0]);
    }

    const wall = resolveColliderDimensions(
      { shape: "cuboid", halfExtents: [0.5, 0.4, 0.2], offset: [0, 0.5, 0.1] },
      [2, 3, 4],
    );
    expect(wall.shape).toBe("cuboid");
    if (wall.shape === "cuboid") {
      expect(wall.halfExtents[0]).toBeCloseTo(1, 5);
      expect(wall.halfExtents[1]).toBeCloseTo(1.2, 5);
      expect(wall.halfExtents[2]).toBeCloseTo(0.8, 5);
      expect(wall.offset[0]).toBeCloseTo(0, 5);
      expect(wall.offset[1]).toBeCloseTo(1.5, 5);
      expect(wall.offset[2]).toBeCloseTo(0.4, 5);
    }

    const rock = resolveColliderDimensions({ shape: "ball", radius: 0.34 }, 3);
    expect(rock.shape).toBe("ball");
    if (rock.shape === "ball") {
      expect(rock.radius).toBeCloseTo(1.02, 4);
      expect(rock.offset[1]).toBeCloseTo(1.02 * 0.75, 4);
    }
  });

  it("clamps zero or tiny scales to safe positive minimum dimensions", () => {
    const tiny = resolveColliderDimensions(
      { shape: "cylinder", radius: 0.01, halfHeight: 0.01 },
      0,
    );
    expect(tiny.shape).toBe("cylinder");
    if (tiny.shape === "cylinder") {
      expect(tiny.radius).toBeGreaterThanOrEqual(0.08);
      expect(tiny.halfHeight).toBeGreaterThanOrEqual(0.1);
    }
  });
});

describe("Atmospheric lighting moods & persisted world state", () => {
  it("defines complete morning, dusk, and twilight palettes", () => {
    expect(LIGHTING_MOOD_LIST).toHaveLength(3);
    expect(VERDANT_LIGHTING_MOODS.morning.showStars).toBe(false);
    expect(VERDANT_LIGHTING_MOODS.dusk.showStars).toBe(false);
    expect(VERDANT_LIGHTING_MOODS.twilight.showStars).toBe(true);

    for (const mood of LIGHTING_MOOD_LIST) {
      expect(mood.skyTop).toMatch(/^#[0-9a-f]{6}$/i);
      expect(mood.fogColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(mood.sunIntensity).toBeGreaterThan(0);
    }
  });

  it("validates lightingMood settings and persists kindled trail braziers in save data", () => {
    expect(DEFAULT_PLAYER_SETTINGS.lightingMood).toBe("morning");
    expect(playerSettingsSchema.parse({}).lightingMood).toBe("morning");
    expect(playerSettingsSchema.parse({ lightingMood: "twilight" }).lightingMood).toBe("twilight");
    expect(playerSettingsSchema.safeParse({ lightingMood: "neon_midnight" }).success).toBe(false);

    const save = createFreshSaveData(1, "local");
    save.regionStates["region.verdant_hollow"] = {
      shrineActivated: false,
      litBraziers: ["interact.verdant.brazier_oldroot", "interact.verdant.brazier_hamlet"],
    };
    const roundTripped = migrateAndValidateSaveData(JSON.parse(JSON.stringify(save)));
    expect(roundTripped).not.toBeNull();
    expect(roundTripped?.regionStates["region.verdant_hollow"]?.litBraziers).toEqual([
      "interact.verdant.brazier_oldroot",
      "interact.verdant.brazier_hamlet",
    ]);
  });
});

describe("Curated CC0 GLB asset catalog integrity", () => {
  it("resolves every registered MODEL_PATHS entry to an existing file in public/", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const allPaths = Object.values(MODEL_PATHS).flatMap((group) => Object.values(group));
    expect(allPaths.length).toBeGreaterThanOrEqual(80);

    for (const assetUrl of allPaths) {
      const relative = assetUrl.replace(/^\//, "");
      const diskPath = path.join(publicDir, relative);
      expect(existsSync(diskPath), `Missing GLB asset on disk: ${assetUrl}`).toBe(true);
    }
  });
});
