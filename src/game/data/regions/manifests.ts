import type { CanonicalRegionId, RegionManifest } from "@/types/game";

export const NEXUS_MANIFEST: RegionManifest = {
  id: "region.nexus",
  name: "The Nexus",
  subtitle: "Central Hub",
  description:
    "A tranquil floating sanctuary anchored by the World Tree. Ancient portals link this quiet crossroads to isolated regions across Etheria.",
  scenePath: "src/game/regions/NexusRegion.tsx",
  spawn: {
    position: [0, 1.4, 16],
    rotation: Math.PI,
  },
  returnSpawn: {
    position: [0, 1.4, -10.5],
    rotation: 0,
  },
  bounds: {
    shape: "circle",
    radius: 26,
  },
  environment: {
    background: "#0d1b1e",
    fogColor: "#13292d",
    fogNear: 24,
    fogFar: 92,
    ambientIntensity: 0.55,
    sunColor: "#ffe4b5",
    sunIntensity: 1.45,
    sunPosition: [22, 34, 16],
    hemiSkyColor: "#78c2be",
    hemiGroundColor: "#1d2c26",
  },
  audio: {
    theme: "nexus",
    ambientLabel: "Low harmonic resonance echoes from the World Tree",
  },
  discoveryIds: [
    "discovery.nexus.world_tree",
    "discovery.nexus.archive",
    "discovery.nexus.portal_grounds",
    "discovery.nexus.travelers_rest",
    "discovery.nexus.observatory",
    "discovery.lore.world_tree_canticle",
    "discovery.lore.observatory_tablet",
    "discovery.lore.sealed_gates_elegy",
  ],
  interactableIds: [
    "interact.nexus.archive",
    "interact.nexus.travelers_rest",
    "interact.nexus.observatory",
    "interact.nexus.world_tree",
    "interact.nexus.portal_verdant",
    "interact.nexus.portal_aether",
    "interact.nexus.portal_solmara",
    "interact.nexus.portal_nymora",
  ],
};

export const VERDANT_HOLLOW_MANIFEST: RegionManifest = {
  id: "region.verdant_hollow",
  name: "Verdant Hollow",
  subtitle: "Region 01 · Ancient Forest",
  description:
    "An emerald woodland of towering canopies, weathered shrines, forgotten dwellings, and quiet wildlife carrying the first echoes of The Great Silence.",
  scenePath: "src/game/regions/VerdantHollowRegion.tsx",
  spawn: {
    position: [0, 1.5, 42],
    rotation: Math.PI,
  },
  returnSpawn: {
    position: [0, 1.5, -38],
    rotation: 0,
  },
  bounds: {
    shape: "box",
    halfExtentX: 55,
    halfExtentZ: 55,
  },
  environment: {
    background: "#203b35",
    fogColor: "#2c5449",
    fogNear: 26,
    fogFar: 112,
    ambientIntensity: 0.62,
    sunColor: "#fff0c8",
    sunIntensity: 1.9,
    sunPosition: [36, 48, 28],
    hemiSkyColor: "#9ee2c8",
    hemiGroundColor: "#2b422d",
  },
  audio: {
    theme: "verdant",
    ambientLabel: "Soft wind moves through emerald leaves and distant woodland birds",
  },
  discoveryIds: [
    "discovery.verdant.arrival_glade",
    "discovery.verdant.oldroot_path",
    "discovery.verdant.whispering_shrine",
    "discovery.verdant.abandoned_hamlet",
    "discovery.verdant.mosslight_cave",
    "discovery.verdant.rootbound_gate",
    "discovery.artifact.verdant_sigil",
    "discovery.mechanism.whispering_shrine_awakened",
    "discovery.lore.glade_waystone",
    "discovery.lore.riverside_departure",
    "discovery.lore.watermill_tally",
    "discovery.lore.hamlet_chronicle",
    "discovery.lore.mosslight_mural",
    "discovery.lore.sunken_colossus_visage",
    "discovery.lore.verdant_sigil_memory",
    "discovery.lore.rootbound_inscription",
    "discovery.creature.mossling",
    "discovery.creature.lumen_moth",
    "discovery.creature.root_guardian",
  ],
  interactableIds: [
    "interact.verdant.glade_waystone",
    "interact.verdant.crossroads_sign",
    "interact.verdant.riverside_canoe",
    "interact.verdant.abandoned_watermill",
    "interact.verdant.sunken_colossus",
    "interact.verdant.brazier_oldroot",
    "interact.verdant.brazier_hamlet",
    "interact.verdant.brazier_north",
    "interact.verdant.hamlet_chronicle",
    "interact.verdant.mosslight_mural",
    "interact.verdant.verdant_sigil",
    "interact.verdant.whispering_shrine",
    "interact.verdant.rootbound_inscription",
    "interact.verdant.portal_nexus",
    "interact.verdant.observe_mossling",
    "interact.verdant.observe_lumen_moth",
    "interact.verdant.observe_root_guardian",
  ],
};

export const REGION_MANIFESTS: Record<CanonicalRegionId, RegionManifest> = {
  "region.nexus": NEXUS_MANIFEST,
  "region.verdant_hollow": VERDANT_HOLLOW_MANIFEST,
};

export const FUTURE_REGIONS = [
  {
    id: "region.aether_peaks",
    name: "Aether Peaks",
    subtitle: "The Floating Kingdom",
    description:
      "Floating islands linked by suspended bridges and sky observatories. Its portal remains sealed beyond the Silence.",
    mysteryHint: "What keeps the islands suspended above the clouds?",
  },
  {
    id: "region.solmara",
    name: "Solmara",
    subtitle: "The Forgotten Desert",
    description:
      "Buried sandstone cities, windswept passages, and silent mechanical remnants hidden beneath shifting dunes.",
    mysteryHint: "Why was the desert civilization buried?",
  },
  {
    id: "region.nymora",
    name: "Nymora",
    subtitle: "The Sunken Realm",
    description:
      "Submerged temples, bioluminescent coral caves, and deep-water sanctuaries sleeping beneath tranquil tides.",
    mysteryHint: "Why did the ancient kingdom sink beneath the sea?",
  },
  {
    id: "region.shattered_expanse",
    name: "The Shattered Expanse",
    subtitle: "The Forbidden Realm",
    description:
      "Distorted terrain and drifting monoliths where the echo of The Great Silence still lingers strongest.",
    mysteryHint: "What truly happened during The Great Silence?",
  },
] as const;

export function getRegionManifest(regionId: CanonicalRegionId): RegionManifest {
  return REGION_MANIFESTS[regionId];
}
