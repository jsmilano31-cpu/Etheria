import type { ArtifactDefinition } from "@/types/game";

export const ARTIFACTS: ArtifactDefinition[] = [
  {
    id: "artifact.verdant_sigil",
    name: "Verdant Sigil",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.artifact.verdant_sigil",
    loreId: "lore.verdant_sigil_memory",
    clueId: "clue.sigil_memory",
    summary: "An ancient emerald-and-gold resonance key recovered near the Whispering Shrine.",
    description:
      "Carved from luminous pale stone inlaid with golden root-filigree, the Verdant Sigil hums softly when held near dormant stonework. Its interlocking rings mirror the canopy channels of the World Tree.",
    resonanceEffect:
      "Awakens the Whispering Shrine, stirs the dormant Root Guardian, and kindles the first branch of the World Tree in The Nexus.",
    canonStatus: "approved",
  },
];

export function getArtifactById(id: string): ArtifactDefinition | undefined {
  return ARTIFACTS.find((a) => a.id === id);
}
