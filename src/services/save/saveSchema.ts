import { z } from "zod";
import type { CanonicalRegionId, PlayerSettings } from "@/types/game";

export const CURRENT_SAVE_VERSION = 1;

export const bestiaryStageSchema = z.enum(["unknown", "observed", "documented", "understood"]);

export const spawnStateSchema = z.object({
  position: z.tuple([z.number(), z.number(), z.number()]),
  rotation: z.number(),
});

export const discoveryRecordSchema = z.object({
  discoveryId: z.string().min(1),
  discoveryType: z.enum(["location", "creature", "artifact", "lore", "secret", "mechanism"]),
  regionId: z.string().min(1),
  discoveredAt: z.string().min(1),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export const artifactRecordSchema = z.object({
  artifactId: z.string().min(1),
  collectedAt: z.string().min(1),
  activated: z.boolean().default(false),
});

export const regionMutableStateSchema = z.object({
  shrineActivated: z.boolean().optional(),
  worldTreeAwakened: z.boolean().optional(),
  rootboundGateResonant: z.boolean().optional(),
  litBraziers: z.array(z.string()).optional(),
  visitedAt: z.string().optional(),
});

export const playerSettingsSchema = z.object({
  masterVolume: z.number().min(0).max(1).default(0.75),
  musicVolume: z.number().min(0).max(1).default(0.55),
  ambienceVolume: z.number().min(0).max(1).default(0.75),
  sfxVolume: z.number().min(0).max(1).default(0.8),
  mouseSensitivity: z.number().min(0.2).max(2.5).default(1),
  cameraDistance: z.number().min(4.5).max(11).default(6.8),
  qualityPreset: z.enum(["low", "medium", "high"]).default("medium"),
  reducedMotion: z.boolean().default(false),
  audioCaptions: z.boolean().default(true),
  avatarKey: z.enum(["explorerA", "explorerB", "knight", "raider"]).default("explorerA"),
  lightingMood: z.enum(["morning", "dusk", "twilight"]).default("morning"),
});

export const saveDataSchema = z.object({
  saveVersion: z.number().int().min(1),
  saveId: z.string().min(1),
  slotNumber: z.number().int().min(1).max(3).default(1),
  saveName: z.string().min(1).default("Traveler's Journey"),
  mode: z.enum(["local", "cloud"]).default("local"),
  currentRegionId: z.enum(["region.nexus", "region.verdant_hollow"]).default("region.nexus"),
  spawnState: spawnStateSchema,
  discoveries: z.array(discoveryRecordSchema).default([]),
  artifacts: z.array(artifactRecordSchema).default([]),
  bestiaryStages: z.record(z.string(), bestiaryStageSchema).default({}),
  clueIds: z.array(z.string()).default([]),
  regionStates: z.record(z.string(), regionMutableStateSchema).default({}),
  updatedAt: z.string().min(1),
  createdAt: z.string().min(1),
});

export type SaveData = z.infer<typeof saveDataSchema>;
export type DiscoveryRecord = z.infer<typeof discoveryRecordSchema>;
export type ArtifactRecord = z.infer<typeof artifactRecordSchema>;

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
  masterVolume: 0.75,
  musicVolume: 0.55,
  ambienceVolume: 0.75,
  sfxVolume: 0.8,
  mouseSensitivity: 1,
  cameraDistance: 6.8,
  qualityPreset: "medium",
  reducedMotion: false,
  audioCaptions: true,
  avatarKey: "explorerA",
  lightingMood: "morning",
};

export function createFreshSaveData(
  slotNumber = 1,
  mode: "local" | "cloud" = "local",
  saveId = `local-slot-${slotNumber}`,
): SaveData {
  const now = new Date().toISOString();
  return {
    saveVersion: CURRENT_SAVE_VERSION,
    saveId,
    slotNumber,
    saveName: "Traveler's Journey",
    mode,
    currentRegionId: "region.nexus" as CanonicalRegionId,
    spawnState: {
      position: [0, 1.4, 16],
      rotation: Math.PI,
    },
    discoveries: [
      {
        discoveryId: "discovery.nexus.world_tree",
        discoveryType: "location",
        regionId: "region.nexus",
        discoveredAt: now,
      },
    ],
    artifacts: [],
    bestiaryStages: {
      "creature.mossling": "unknown",
      "creature.lumen_moth": "unknown",
      "creature.root_guardian": "unknown",
    },
    clueIds: [],
    regionStates: {
      "region.nexus": { visitedAt: now, worldTreeAwakened: false },
    },
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Validates and migrates raw persisted save JSON into the current SaveData schema.
 * Rejects corrupted payloads cleanly rather than crashing the game.
 */
export function migrateAndValidateSaveData(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = { ...(raw as Record<string, unknown>) };

  // Legacy v0 migration hook (ensures forward/backward migration path is tested & reliable)
  if (candidate.saveVersion === 0 || candidate.saveVersion === undefined) {
    candidate.saveVersion = CURRENT_SAVE_VERSION;
    if (!candidate.bestiaryStages) candidate.bestiaryStages = {};
    if (!candidate.clueIds) candidate.clueIds = [];
    if (!candidate.regionStates) candidate.regionStates = {};
  }

  const parsed = saveDataSchema.safeParse(candidate);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

/**
 * Returns true if incoming save data is strictly newer than (or equal when forced) existing save data.
 * Prevents stale offline writes from overwriting newer cloud/local progress.
 */
export function isNewerSaveTimestamp(incomingIso: string, existingIso: string): boolean {
  const incomingTime = Date.parse(incomingIso);
  const existingTime = Date.parse(existingIso);
  if (Number.isNaN(incomingTime)) return false;
  if (Number.isNaN(existingTime)) return true;
  return incomingTime >= existingTime;
}
