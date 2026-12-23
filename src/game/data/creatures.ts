import type { CreatureDefinition } from "@/types/game";

export const CREATURES: CreatureDefinition[] = [
  {
    id: "creature.mossling",
    name: "Mossling",
    creatureClass: "Wanderer",
    regionId: "region.verdant_hollow",
    habitat: "Arrival Glade & Oldroot Path",
    homePosition: [7.5, 0, 29],
    interestPosition: [22, 0, 10],
    wanderRadius: 8,
    observeRadius: 12,
    fleeRadius: 5.5,
    moveSpeed: 2.3,
    shortDescription: "A small, round moss-cloaked forest wanderer with bright curious eyes.",
    stageNotes: {
      observed:
        "Spotted darting among ferns near Oldroot Path. Its mossy cap blends naturally into woodland undergrowth.",
      documented:
        "Non-hostile and keenly observant. Approaches calmly when travelers walk softly, yet tucks away and flees if startled by sprinting.",
      understood:
        "When trusted, a Mossling hops ahead along hidden trails—quietly guiding curious explorers toward forgotten shrines and Mosslight Cave.",
    },
    canonStatus: "approved",
  },
  {
    id: "creature.lumen_moth",
    name: "Lumen Moth",
    creatureClass: "Spirit",
    regionId: "region.verdant_hollow",
    habitat: "Whispering Shrine & Mosslight Cave",
    homePosition: [27.5, 2.4, 5.5],
    interestPosition: [4.5, 3.0, -16.5],
    wanderRadius: 6,
    observeRadius: 13,
    fleeRadius: 0,
    moveSpeed: 2.6,
    shortDescription: "A luminous teal-winged forest spirit drawn to ancient stonework.",
    stageNotes: {
      observed:
        "Softly glowing wings flicker near ancient carvings, leaving delicate motes of cyan light in the forest mist.",
      documented:
        "Lumen Moths gather wherever remnants of the ancient network still hold residual resonance, emitting gentle crystalline chimes.",
      understood:
        "Their flight paths trace dormant runic channels between Mosslight Cave and the Whispering Shrine—acting as living lanterns for travelers who watch closely.",
    },
    canonStatus: "approved",
  },
  {
    id: "creature.root_guardian",
    name: "Root Guardian",
    creatureClass: "Guardian",
    regionId: "region.verdant_hollow",
    habitat: "Whispering Shrine & Northern Forest Glades",
    homePosition: [-9.5, 0, -18.5],
    wanderRadius: 24,
    observeRadius: 12,
    fleeRadius: 0,
    moveSpeed: 1.55,
    shortDescription:
      "A towering stone-and-root sentinel roaming quietly across the ancient glades of Verdant Hollow.",
    stageNotes: {
      observed:
        "An immense figure of weathered monolith stone bound in living roots patrols the clearings around Whispering Shrine with unhurried, rhythmic footsteps.",
      documented:
        "Neither hostile nor crumbling; moss grows harmoniously over its shoulders while dormant runes remain carved into its chest plate. It pauses respectfully to observe calm travelers before continuing its rounds.",
      understood:
        "Upon witnessing the Verdant Sigil, the Root Guardian stirs with emerald-gold light and bows in quiet recognition—then resumes its vigil across Verdant Hollow carrying the glow of the rekindled network.",
    },
    canonStatus: "approved",
  },
];

export function getCreatureById(id: string): CreatureDefinition | undefined {
  return CREATURES.find((c) => c.id === id);
}
