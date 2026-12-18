import type { LoreEntryDefinition } from "@/types/game";

export const LORE_ENTRIES: LoreEntryDefinition[] = [
  {
    id: "lore.observatory_tablet",
    title: "Alignment of the Five Paths",
    regionId: "region.nexus",
    discoveryId: "discovery.lore.observatory_tablet",
    category: "record",
    excerpt: "Five arcs once converged beneath the canopy before the chimes fell still.",
    body: [
      "Etched onto the stone rim of The Observatory are five interlocking rings radiating from a single central trunk: the Hollow of Roots, the Floating Peaks, the Buried Sands, the Sunken Deep, and one outer ring scarred beyond reading.",
      "Beneath the diagram, a careful hand recorded only a single phrase: 'When the passages closed, no storm struck the Nexus—only an unbroken hush.'",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.glade_waystone",
    title: "Waystone of Arrival Glade",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.lore.glade_waystone",
    category: "inscription",
    excerpt: "Follow the roots where light gathers beneath the canopy.",
    body: [
      "Moss partially covers the weathered marker at the edge of Arrival Glade. Freshly traced beneath the lichen is an older traveler's verse:",
      "'Step gently along Oldroot Path. The woodland remembers hurried footsteps, yet opens its quiet doors to those who pause and listen.'",
    ],
    relatedMysteryIds: ["mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.hamlet_chronicle",
    title: "The Unfinished Hearth Ledger",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.lore.hamlet_chronicle",
    category: "record",
    excerpt: "The lanterns at the shrine went dark on the third autumn tide.",
    body: [
      "Preserved inside a dry stone niche beside the Abandoned Hamlet's fountain lies a slate etched with the same branching triad seen at the Whispering Shrine.",
      "Its final entry reads: 'The bells of the Rootbound Gate answered no call today. No battle came to our doors, yet the sky felt strangely distant. We packed our tools and walked toward the ridge—hoping the tree still stood.'",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.mosslight_mural",
    title: "Mural of the Branching Network",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.lore.mosslight_mural",
    category: "inscription",
    excerpt: "Glowing fungi trace a subterranean map linking distant realms.",
    body: [
      "Lit by clusters of teal fungi deep within Mosslight Cave, an ancient relief depicts luminous roots threading downward from a central tree and surfacing inside distant sanctuaries.",
      "Small winged silhouettes—unmistakably Lumen Moths—are carved hovering beside each node, as though these creatures always gathered where the living current ran closest to the surface.",
    ],
    relatedMysteryIds: ["mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.verdant_sigil_memory",
    title: "Echo of the First Quiet",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.lore.verdant_sigil_memory",
    category: "memory",
    excerpt:
      "A resonant chord lingers inside the Verdant Sigil—preserving a moment before stillness.",
    body: [
      "As your fingers close around the Verdant Sigil, warm emerald light sweeps outward across the stones. For a fleeting heartbeat, the forest holds its breath.",
      "An echo resounds without voice: the ancient shrines were never built as fortresses, nor as tombs—they were relays keeping five distant realms in quiet conversation with the World Tree. Why that conversation ceased remains veiled behind The Great Silence, yet the channel remembers how to sing.",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.rootbound_inscription",
    title: "Threshold of the Rootbound Gate",
    regionId: "region.verdant_hollow",
    discoveryId: "discovery.lore.rootbound_inscription",
    category: "inscription",
    excerpt: "Roots hold the arch together long after mortal mortar crumbled.",
    body: [
      "Colossal living roots weave directly through the carved masonry of the northern archway, bearing the weight of the portal stone.",
      "An inscription along the lintel reads: 'Return what remembers to the heart of The Nexus, and the canopy shall answer.'",
    ],
    relatedMysteryIds: ["mystery.dormant_network", "mystery.great_silence"],
    canonStatus: "approved",
  },
];

export function getLoreById(id: string): LoreEntryDefinition | undefined {
  return LORE_ENTRIES.find((entry) => entry.id === id);
}
