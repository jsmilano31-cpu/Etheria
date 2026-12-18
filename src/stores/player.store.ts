import { create } from "zustand";
import { getRegionManifest } from "@/game/data/regions/manifests";
import {
  createFreshSaveData,
  type ArtifactRecord,
  type DiscoveryRecord,
  type SaveData,
} from "@/services/save/saveSchema";
import type {
  BestiaryStage,
  CanonicalRegionId,
  DiscoveryEvent,
  RegionMutableState,
  RegionSpawnPoint,
} from "@/types/game";

const BESTIARY_STAGE_ORDER: Record<BestiaryStage, number> = {
  unknown: 0,
  observed: 1,
  documented: 2,
  understood: 3,
};

export interface PlayerProgressState {
  saveId: string;
  slotNumber: number;
  saveName: string;
  mode: "local" | "cloud";
  currentRegionId: CanonicalRegionId;
  activeSpawn: RegionSpawnPoint;
  discoveries: Record<string, DiscoveryRecord>;
  artifacts: Record<string, ArtifactRecord>;
  bestiaryStages: Record<string, BestiaryStage>;
  clueIds: string[];
  regionStates: Record<string, RegionMutableState>;
  createdAt: string;
  updatedAt: string;
  versionCounter: number;

  // Actions
  loadFromSaveData: (save: SaveData) => void;
  startNewJourney: (mode?: "local" | "cloud") => SaveData;
  setCurrentRegion: (regionId: CanonicalRegionId, spawn?: RegionSpawnPoint) => void;
  recordDiscovery: (event: DiscoveryEvent) => boolean;
  collectArtifact: (artifactId: string) => boolean;
  activateArtifact: (artifactId: string) => void;
  advanceBestiaryStage: (creatureId: string, targetStage: BestiaryStage) => boolean;
  addClueIds: (ids: string[]) => boolean;
  updateRegionState: (regionId: CanonicalRegionId, patch: Partial<RegionMutableState>) => void;
  hasArtifact: (artifactId: string) => boolean;
  hasDiscovery: (discoveryId: string) => boolean;
  toSaveData: (spawnOverride?: RegionSpawnPoint) => SaveData;
}

function hydrateSaveIntoSlice(save: SaveData) {
  const discoveries: Record<string, DiscoveryRecord> = {};
  for (const d of save.discoveries) {
    discoveries[d.discoveryId] = d;
  }

  const artifacts: Record<string, ArtifactRecord> = {};
  for (const a of save.artifacts) {
    artifacts[a.artifactId] = a;
  }

  return {
    saveId: save.saveId,
    slotNumber: save.slotNumber,
    saveName: save.saveName,
    mode: save.mode,
    currentRegionId: save.currentRegionId,
    activeSpawn: save.spawnState,
    discoveries,
    artifacts,
    bestiaryStages: {
      "creature.mossling": "unknown" as BestiaryStage,
      "creature.lumen_moth": "unknown" as BestiaryStage,
      "creature.root_guardian": "unknown" as BestiaryStage,
      ...save.bestiaryStages,
    },
    clueIds: Array.from(new Set(save.clueIds)),
    regionStates: { ...save.regionStates },
    createdAt: save.createdAt,
    updatedAt: save.updatedAt,
  };
}

const initialSave = createFreshSaveData();

export const usePlayerStore = create<PlayerProgressState>((set, get) => ({
  ...hydrateSaveIntoSlice(initialSave),
  versionCounter: 0,

  loadFromSaveData: (save) =>
    set((state) => ({
      ...hydrateSaveIntoSlice(save),
      versionCounter: state.versionCounter + 1,
    })),

  startNewJourney: (mode = "local") => {
    const fresh = createFreshSaveData(1, mode);
    set((state) => ({
      ...hydrateSaveIntoSlice(fresh),
      versionCounter: state.versionCounter + 1,
    }));
    return fresh;
  },

  setCurrentRegion: (regionId, spawn) =>
    set((state) => {
      const manifest = getRegionManifest(regionId);
      const nextSpawn = spawn ?? manifest.spawn;
      const now = new Date().toISOString();
      const prevRegionState = state.regionStates[regionId] ?? {};
      const hasVerdantSigil = Boolean(state.artifacts["artifact.verdant_sigil"]);

      return {
        currentRegionId: regionId,
        activeSpawn: nextSpawn,
        updatedAt: now,
        regionStates: {
          ...state.regionStates,
          [regionId]: {
            ...prevRegionState,
            visitedAt: now,
            ...(regionId === "region.nexus" && hasVerdantSigil ? { worldTreeAwakened: true } : {}),
          },
        },
        versionCounter: state.versionCounter + 1,
      };
    }),

  recordDiscovery: (event) => {
    const state = get();
    if (state.discoveries[event.discoveryId]) {
      return false; // Idempotent deduplication
    }
    const now = event.discoveredAt || new Date().toISOString();
    set({
      discoveries: {
        ...state.discoveries,
        [event.discoveryId]: {
          discoveryId: event.discoveryId,
          discoveryType: event.discoveryType,
          regionId: event.regionId,
          discoveredAt: now,
          metadata: event.metadata,
        },
      },
      updatedAt: now,
      versionCounter: state.versionCounter + 1,
    });
    return true;
  },

  collectArtifact: (artifactId) => {
    const state = get();
    if (state.artifacts[artifactId]) {
      return false;
    }
    const now = new Date().toISOString();
    set({
      artifacts: {
        ...state.artifacts,
        [artifactId]: {
          artifactId,
          collectedAt: now,
          activated: false,
        },
      },
      regionStates: {
        ...state.regionStates,
        "region.nexus": {
          ...(state.regionStates["region.nexus"] ?? {}),
          worldTreeAwakened: true,
        },
      },
      updatedAt: now,
      versionCounter: state.versionCounter + 1,
    });
    return true;
  },

  activateArtifact: (artifactId) =>
    set((state) => {
      const existing = state.artifacts[artifactId];
      if (!existing) return state;
      const now = new Date().toISOString();
      return {
        artifacts: {
          ...state.artifacts,
          [artifactId]: { ...existing, activated: true },
        },
        updatedAt: now,
        versionCounter: state.versionCounter + 1,
      };
    }),

  advanceBestiaryStage: (creatureId, targetStage) => {
    const state = get();
    const current = state.bestiaryStages[creatureId] ?? "unknown";
    if (BESTIARY_STAGE_ORDER[targetStage] <= BESTIARY_STAGE_ORDER[current]) {
      return false;
    }
    const now = new Date().toISOString();
    set({
      bestiaryStages: {
        ...state.bestiaryStages,
        [creatureId]: targetStage,
      },
      updatedAt: now,
      versionCounter: state.versionCounter + 1,
    });
    return true;
  },

  addClueIds: (ids) => {
    const state = get();
    const existing = new Set(state.clueIds);
    let added = false;
    for (const id of ids) {
      if (!existing.has(id)) {
        existing.add(id);
        added = true;
      }
    }
    if (!added) return false;
    set({
      clueIds: Array.from(existing),
      updatedAt: new Date().toISOString(),
      versionCounter: state.versionCounter + 1,
    });
    return true;
  },

  updateRegionState: (regionId, patch) =>
    set((state) => ({
      regionStates: {
        ...state.regionStates,
        [regionId]: {
          ...(state.regionStates[regionId] ?? {}),
          ...patch,
        },
      },
      updatedAt: new Date().toISOString(),
      versionCounter: state.versionCounter + 1,
    })),

  hasArtifact: (artifactId) => Boolean(get().artifacts[artifactId]),

  hasDiscovery: (discoveryId) => Boolean(get().discoveries[discoveryId]),

  toSaveData: (spawnOverride) => {
    const state = get();
    return {
      saveVersion: 1,
      saveId: state.saveId,
      slotNumber: state.slotNumber,
      saveName: state.saveName,
      mode: state.mode,
      currentRegionId: state.currentRegionId,
      spawnState: spawnOverride ?? state.activeSpawn,
      discoveries: Object.values(state.discoveries),
      artifacts: Object.values(state.artifacts),
      bestiaryStages: { ...state.bestiaryStages },
      clueIds: [...state.clueIds],
      regionStates: { ...state.regionStates },
      createdAt: state.createdAt,
      updatedAt: state.updatedAt,
    };
  },
}));
