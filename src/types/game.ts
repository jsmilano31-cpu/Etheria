import type { AvatarKey } from "@/game/assets/assetCatalog";

/**
 * Foundational shared contracts for ETHERIA.
 * Strict separation across rendering, runtime simulation, UI, and persistence.
 */

export type QualityPreset = "low" | "medium" | "high";

export type LightingMood = "morning" | "dusk" | "twilight";

export type ShellLifecyclePhase = "booting" | "ready" | "webgl_unavailable" | "error";

export type CanonicalRegionId = "region.nexus" | "region.verdant_hollow";

export type RegionId = CanonicalRegionId | (string & {});

export type CanonStatus = "draft" | "approved" | "deprecated";

export type InteractableType =
  "inspect" | "collect" | "activate" | "dialogue" | "portal" | "observe";

export interface InteractableDefinition {
  id: string;
  regionId: CanonicalRegionId;
  type: InteractableType;
  label: string;
  actionVerb: string;
  position: [number, number, number];
  range: number;
  priority?: number;
  discoveryId?: string;
  creatureId?: string;
  npcId?: string;
  artifactId?: string;
  loreId?: string;
  clueIds?: string[];
  targetRegionId?: CanonicalRegionId;
  requiresArtifactId?: string;
  inspectTitle?: string;
  inspectBody?: string;
  enabled: boolean;
}

export type DiscoveryType = "location" | "creature" | "artifact" | "lore" | "secret" | "mechanism";

export interface DiscoveryEvent {
  discoveryId: string;
  discoveryType: DiscoveryType;
  regionId: RegionId;
  title: string;
  subtitle?: string;
  discoveredAt: string;
  metadata?: Record<string, string | number | boolean>;
}

export type BestiaryStage = "unknown" | "observed" | "documented" | "understood";

export type CreatureClass = "Wanderer" | "Guardian" | "Spirit" | "Ancient One";

export type CreatureAIState =
  | "Idle"
  | "Wander"
  | "ObservePlayer"
  | "ApproachInterest"
  | "Flee"
  | "ReturnToHome"
  | "SpecialReaction";

export interface CreatureDefinition {
  id: string;
  name: string;
  creatureClass: CreatureClass;
  regionId: CanonicalRegionId;
  habitat: string;
  homePosition: [number, number, number];
  interestPosition?: [number, number, number];
  wanderRadius: number;
  observeRadius: number;
  fleeRadius: number;
  moveSpeed: number;
  shortDescription: string;
  stageNotes: Record<Exclude<BestiaryStage, "unknown">, string>;
  canonStatus: CanonStatus;
}

export interface LandmarkDefinition {
  id: string;
  regionId: CanonicalRegionId;
  name: string;
  discoveryId: string;
  position: [number, number, number];
  triggerRadius: number;
  mapCoords: { x: number; y: number }; // normalized 0..100 for illustrated SVG map
  shortDescription: string;
  atlasDescription: string;
  isSecret?: boolean;
}

export interface ArtifactDefinition {
  id: string;
  name: string;
  regionId: CanonicalRegionId;
  discoveryId: string;
  loreId: string;
  clueId: string;
  summary: string;
  description: string;
  resonanceEffect: string;
  canonStatus: CanonStatus;
}

export interface LoreEntryDefinition {
  id: string;
  title: string;
  regionId: CanonicalRegionId;
  locationLabel?: string;
  discoveryId: string;
  category: "memory" | "inscription" | "record";
  excerpt: string;
  body: string[];
  relatedMysteryIds: string[];
  canonStatus: CanonStatus;
}

export interface MysteryClueDefinition {
  id: string;
  title: string;
  regionId: CanonicalRegionId;
  summary: string;
  nodePosition: { x: number; y: number };
  connectsTo: string[];
}

export interface MysteryDefinition {
  id: string;
  title: string;
  question: string;
  summaryUnresolved: string;
  summaryPartial: string;
  summaryConnected: string;
  clueIds: string[];
  canonStatus: CanonStatus;
}

export interface RegionSpawnPoint {
  position: [number, number, number];
  rotation: number;
}

export interface RegionEnvironmentConfig {
  background: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSkyColor: string;
  hemiGroundColor: string;
}

export interface RegionAudioConfig {
  theme: "nexus" | "verdant";
  ambientLabel: string;
}

export interface RegionBounds {
  shape: "circle" | "box";
  radius?: number;
  halfExtentX?: number;
  halfExtentZ?: number;
}

export interface RegionManifest {
  id: CanonicalRegionId;
  name: string;
  subtitle: string;
  description: string;
  scenePath: string;
  spawn: RegionSpawnPoint;
  returnSpawn?: RegionSpawnPoint;
  bounds: RegionBounds;
  environment: RegionEnvironmentConfig;
  audio: RegionAudioConfig;
  discoveryIds: string[];
  interactableIds: string[];
}

export type PlayerLocomotionState =
  "idle" | "walk" | "run" | "jump" | "fall" | "interact" | "inspect";

export interface PlayerSettings {
  masterVolume: number;
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  mouseSensitivity: number;
  cameraDistance: number;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
  audioCaptions: boolean;
  avatarKey: AvatarKey;
  lightingMood: LightingMood;
}

export type JournalSection = "atlas" | "bestiary" | "artifacts" | "memories" | "mysteries";

export type ActiveModal =
  | "none"
  | "journal"
  | "map"
  | "pause"
  | "settings"
  | "inspect"
  | "travelers_rest"
  | "observatory_vista"
  | "npc_dialogue";

export interface InspectOverlayPayload {
  title: string;
  eyebrow: string;
  body: string[];
  badge?: string;
}

export interface RegionMutableState {
  shrineActivated?: boolean;
  worldTreeAwakened?: boolean;
  rootboundGateResonant?: boolean;
  litBraziers?: string[];
  visitedAt?: string;
}
