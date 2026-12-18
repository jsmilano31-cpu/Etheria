import type { CanonicalRegionId, LandmarkDefinition } from "@/types/game";

export const LANDMARKS: LandmarkDefinition[] = [
  // The Nexus
  {
    id: "landmark.nexus.world_tree",
    regionId: "region.nexus",
    name: "The World Tree",
    discoveryId: "discovery.nexus.world_tree",
    position: [0, 1.2, 0],
    triggerRadius: 9,
    mapCoords: { x: 50, y: 50 },
    shortDescription: "The ancient living anchor at the heart of The Nexus.",
    atlasDescription:
      "Neither purely botanical nor purely stone, the World Tree rises from the center of The Nexus. Its dormant branches carry faint channels that respond when ancient artifacts are recovered.",
  },
  {
    id: "landmark.nexus.archive",
    regionId: "region.nexus",
    name: "The Archive",
    discoveryId: "discovery.nexus.archive",
    position: [-14, 0.2, 5],
    triggerRadius: 6,
    mapCoords: { x: 24, y: 60 },
    shortDescription: "An ancient stone lectern housing records of Etheria.",
    atlasDescription:
      "A quiet sanctuary on the western terrace where travelers preserve maps, bestiary observations, artifacts, and recovered memories.",
  },
  {
    id: "landmark.nexus.travelers_rest",
    regionId: "region.nexus",
    name: "Traveler's Rest",
    discoveryId: "discovery.nexus.travelers_rest",
    position: [14, 0.2, 5],
    triggerRadius: 6,
    mapCoords: { x: 76, y: 60 },
    shortDescription: "A warm hearth and resting bench overlooking the mist.",
    atlasDescription:
      "Lanterns still burn beside a carved stone bench on the eastern terrace—a quiet haven where travelers prepare attire and rest between expeditions.",
  },
  {
    id: "landmark.nexus.observatory",
    regionId: "region.nexus",
    name: "The Observatory",
    discoveryId: "discovery.nexus.observatory",
    position: [-13, 0.2, -12],
    triggerRadius: 6,
    mapCoords: { x: 26, y: 26 },
    shortDescription: "An overlook gazing toward distant drifting ruins.",
    atlasDescription:
      "Ringed by weathered obelisks and a silent bronze-and-stone astrolabe, The Observatory tracks the faint alignment of Etheria's isolated regions.",
  },
  {
    id: "landmark.nexus.portal_grounds",
    regionId: "region.nexus",
    name: "Portal Grounds",
    discoveryId: "discovery.nexus.portal_grounds",
    position: [0, 0.2, -16],
    triggerRadius: 8,
    mapCoords: { x: 50, y: 20 },
    shortDescription: "Ancient archways linking The Nexus to distant realms.",
    atlasDescription:
      "Along the northern rim stand five ancient gates. Only the passage to Verdant Hollow still answers with emerald light; the others sleep in silence.",
  },

  // Verdant Hollow
  {
    id: "landmark.verdant.arrival_glade",
    regionId: "region.verdant_hollow",
    name: "Arrival Glade",
    discoveryId: "discovery.verdant.arrival_glade",
    position: [0, 0.5, 42],
    triggerRadius: 11,
    mapCoords: { x: 50, y: 86 },
    shortDescription: "Sunlit emerald clearing where travelers enter the hollow.",
    atlasDescription:
      "Warm shafts of morning light spill across mossy stone and wild ferns. A weathered waystone marks the beginning of Oldroot Path.",
  },
  {
    id: "landmark.verdant.oldroot_path",
    regionId: "region.verdant_hollow",
    name: "Oldroot Path",
    discoveryId: "discovery.verdant.oldroot_path",
    position: [0, 0.5, 16],
    triggerRadius: 11,
    mapCoords: { x: 50, y: 63 },
    shortDescription: "Winding woodland trail crossing the hollow's clear stream.",
    atlasDescription:
      "Centuries-old roots border a soft dirt trail winding north across a timber footbridge toward the Whispering Shrine, with side trails branching toward the hamlet and rocky hills.",
  },
  {
    id: "landmark.verdant.abandoned_hamlet",
    regionId: "region.verdant_hollow",
    name: "Abandoned Hamlet",
    discoveryId: "discovery.verdant.abandoned_hamlet",
    position: [-28, 1.0, 8],
    triggerRadius: 13,
    mapCoords: { x: 24, y: 56 },
    shortDescription: "Quiet timber dwellings reclaimed by moss and ferns.",
    atlasDescription:
      "Once a thriving forest settlement beside the western slope, its cottages were left orderly and untouched—as if the inhabitants departed without haste when the Great Silence fell.",
  },
  {
    id: "landmark.verdant.mosslight_cave",
    regionId: "region.verdant_hollow",
    name: "Mosslight Cave",
    discoveryId: "discovery.verdant.mosslight_cave",
    position: [30, 0.6, 4],
    triggerRadius: 11,
    mapCoords: { x: 78, y: 52 },
    shortDescription: "Hidden rocky grotto aglow with bioluminescent fungi.",
    atlasDescription:
      "Concealed behind towering eastern crags, cool spring water feeds clusters of luminous cyan mushrooms. Ancient mural carvings beneath the overhang echo the geometry of the World Tree.",
    isSecret: true,
  },
  {
    id: "landmark.verdant.whispering_shrine",
    regionId: "region.verdant_hollow",
    name: "Whispering Shrine",
    discoveryId: "discovery.verdant.whispering_shrine",
    position: [0, 2.2, -18],
    triggerRadius: 13,
    mapCoords: { x: 50, y: 34 },
    shortDescription: "An ancient stone sanctuary watched by a dormant guardian.",
    atlasDescription:
      "Stone steps ascend to an ancient ring of pillars and a central altar etched with branching channels. Even in dormancy, a faint harmonic hum lingers in the air.",
  },
  {
    id: "landmark.verdant.rootbound_gate",
    regionId: "region.verdant_hollow",
    name: "The Rootbound Gate",
    discoveryId: "discovery.verdant.rootbound_gate",
    position: [0, 1.5, -44],
    triggerRadius: 11,
    mapCoords: { x: 50, y: 12 },
    shortDescription: "Monumental return passage woven in ancient living roots.",
    atlasDescription:
      "Standing at the northern ridge of Verdant Hollow, colossal roots cradle a weathered portal arch connecting the woodland back to The Nexus.",
  },
];

export function getLandmarksByRegion(regionId: CanonicalRegionId): LandmarkDefinition[] {
  return LANDMARKS.filter((landmark) => landmark.regionId === regionId);
}
