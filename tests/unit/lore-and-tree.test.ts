import { describe, expect, it } from "vitest";
import { AVATAR_OPTIONS } from "@/game/assets/assetCatalog";
import { OUTFIT_THEMES } from "@/game/character/outfitThemes";
import { getArtifactById } from "@/game/data/artifacts";
import { INTERACTABLES } from "@/game/data/interactables";
import { getLoreById, LORE_ENTRIES } from "@/game/data/lore";
import { getMysteryClueById, MYSTERIES, MYSTERY_CLUES } from "@/game/data/mysteries";
import { REGION_MANIFESTS } from "@/game/data/regions/manifests";
import {
  buildSculptedTrunkGeometry,
  getWorldTreeStage,
} from "@/game/environment/WorldTreeMonument";

describe("Canonical lore & mystery clue graph integrity", () => {
  it("contains 11 approved unique lore entries linked to valid mysteries", () => {
    expect(LORE_ENTRIES.length).toBeGreaterThanOrEqual(11);
    const ids = new Set<string>();
    const discoveryIds = new Set<string>();
    const mysteryIdSet = new Set(MYSTERIES.map((m) => m.id));

    for (const entry of LORE_ENTRIES) {
      expect(entry.canonStatus).toBe("approved");
      expect(ids.has(entry.id), `Duplicate lore ID: ${entry.id}`).toBe(false);
      expect(
        discoveryIds.has(entry.discoveryId),
        `Duplicate lore discoveryId: ${entry.discoveryId}`,
      ).toBe(false);
      ids.add(entry.id);
      discoveryIds.add(entry.discoveryId);
      expect(entry.body.length).toBeGreaterThan(0);
      expect(entry.excerpt.length).toBeGreaterThan(10);

      for (const mId of entry.relatedMysteryIds) {
        expect(mysteryIdSet.has(mId), `Unknown related mystery ${mId} in ${entry.id}`).toBe(true);
      }
    }
  });

  it("maintains symmetric, non-dangling edges across all mystery clues and threads", () => {
    expect(MYSTERY_CLUES.length).toBeGreaterThanOrEqual(8);
    expect(MYSTERIES.length).toBeGreaterThanOrEqual(3);

    for (const clue of MYSTERY_CLUES) {
      expect(clue.connectsTo.length).toBeGreaterThan(0);
      for (const targetId of clue.connectsTo) {
        const target = getMysteryClueById(targetId);
        expect(target, `Dangling clue link ${clue.id} -> ${targetId}`).toBeDefined();
        expect(
          target?.connectsTo.includes(clue.id),
          `Asymmetric clue link ${clue.id} -> ${targetId}`,
        ).toBe(true);
      }
    }

    for (const mystery of MYSTERIES) {
      expect(mystery.canonStatus).toBe("approved");
      expect(mystery.clueIds.length).toBeGreaterThanOrEqual(4);
      for (const cid of mystery.clueIds) {
        expect(getMysteryClueById(cid), `Unknown clue ${cid} in ${mystery.id}`).toBeDefined();
      }
    }
  });

  it("keeps all interactables synchronized with lore, clues, artifacts, and region manifests", () => {
    for (const item of INTERACTABLES) {
      const manifest = REGION_MANIFESTS[item.regionId];
      expect(
        manifest.interactableIds.includes(item.id),
        `Interactable ${item.id} missing from ${item.regionId} manifest`,
      ).toBe(true);

      if (item.loreId) {
        const lore = getLoreById(item.loreId);
        expect(lore, `Missing lore ${item.loreId} for ${item.id}`).toBeDefined();
        if (lore) {
          expect(
            manifest.discoveryIds.includes(lore.discoveryId),
            `Lore discovery ${lore.discoveryId} missing from ${item.regionId} manifest`,
          ).toBe(true);
        }
      }
      if (item.clueIds) {
        for (const cid of item.clueIds) {
          expect(getMysteryClueById(cid), `Missing clue ${cid} for ${item.id}`).toBeDefined();
        }
      }
      if (item.artifactId) {
        expect(
          getArtifactById(item.artifactId),
          `Missing artifact ${item.artifactId} for ${item.id}`,
        ).toBeDefined();
      }
    }
  });
});

describe("Sculpted World Tree geometry & awakening progression", () => {
  it("resolves Dormant (0), Stirring (1), and Radiant (2) progression stages", () => {
    expect(getWorldTreeStage(false, false)).toBe(0);
    expect(getWorldTreeStage(true, false)).toBe(1);
    expect(getWorldTreeStage(true, true)).toBe(2);
    expect(getWorldTreeStage(false, true)).toBe(2);
  });

  it("generates finite sculpted trunk geometry with outward-facing vertex normals", () => {
    const geo = buildSculptedTrunkGeometry(9.0);
    const pos = geo.getAttribute("position");
    const norm = geo.getAttribute("normal");
    const col = geo.getAttribute("color");

    expect(pos.count).toBeGreaterThan(200);
    expect(norm.count).toBe(pos.count);
    expect(col.count).toBe(pos.count);

    let outwardCount = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);

      expect(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)).toBe(true);
      expect(Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz)).toBe(true);

      const t = Math.max(0, Math.min(1, y / 9.0));
      const axisX = Math.sin(t * Math.PI) * 0.16;
      const axisZ = Math.cos(t * Math.PI * 1.1) * 0.08 - 0.08;
      const radialDot = (x - axisX) * nx + (z - axisZ) * nz;
      if (radialDot > 0) outwardCount += 1;
    }

    expect(outwardCount / pos.count).toBeGreaterThan(0.95);
    geo.dispose();
  });
});

describe("Traveler outfit archetypes", () => {
  it("provides complete theme palettes and gear tags for every selectable archetype", () => {
    expect(AVATAR_OPTIONS).toHaveLength(4);
    for (const option of AVATAR_OPTIONS) {
      const theme = OUTFIT_THEMES[option.key];
      expect(theme).toBeDefined();
      expect(theme.cloakColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.scarfColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.staffCrystal).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.gearTags.length).toBeGreaterThanOrEqual(3);
    }
  });
});
