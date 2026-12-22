import type { LoreEntryDefinition } from "@/types/game";

export const LORE_ENTRIES: LoreEntryDefinition[] = [
  // ======================== THE NEXUS ========================
  {
    id: "lore.world_tree_canticle",
    title: "Bark of the Living Conduit",
    regionId: "region.nexus",
    locationLabel: "The World Tree",
    discoveryId: "discovery.lore.world_tree_canticle",
    category: "memory",
    excerpt:
      "Neither wholly timber nor wholly stone—its hollow veins still remember distant horizons.",
    body: [
      "Up close, the World Tree's bark feels cooler than living wood and warmer than sanctuary slate. Fine inlaid channels spiral upward from the dais plinth into the canopy like dry riverbeds awaiting rain.",
      "Older than every arch ringing The Nexus, the tree does not merely grow here—it anchors the threshold itself. Even in stillness, a faint harmonic pulse lingers beneath the grain, answering whenever an artifact of the old network returns.",
    ],
    relatedMysteryIds: ["mystery.dormant_network", "mystery.great_silence"],
    canonStatus: "approved",
  },
  {
    id: "lore.observatory_tablet",
    title: "Alignment of the Five Paths",
    regionId: "region.nexus",
    locationLabel: "The Observatory",
    discoveryId: "discovery.lore.observatory_tablet",
    category: "record",
    excerpt: "Five arcs once converged beneath the canopy before the chimes fell still.",
    body: [
      "Etched onto the stone rim of The Observatory are five interlocking rings radiating from a single central trunk: the Hollow of Roots, the Floating Peaks of Aether, the Buried Sands of Solmara, the Sunken Deep of Nymora, and one outer ring scarred beyond reading—The Shattered Expanse.",
      "Beneath the diagram, a steady hand recorded only a single phrase: 'When the passages closed, no storm struck The Nexus—only an unbroken hush that answered no bell.'",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.sealed_gates_elegy",
    title: "Four Silent Thresholds",
    regionId: "region.nexus",
    locationLabel: "Portal Grounds",
    discoveryId: "discovery.lore.sealed_gates_elegy",
    category: "record",
    excerpt: "Wind, sand, and tide wait behind stone frames that remember brighter eras.",
    body: [
      "Around the northern rim of The Nexus stand archways carved in the native craft of distant realms: wind-scoured limestone for Aether Peaks, ochre sandstone dusted with Solmara's dry wind, and tide-worn coral reliefs bound to Nymora.",
      "None of the frames show signs of siege or fracture. Their keystones simply sleep—waiting for resonance to travel outward again from the heart of the World Tree.",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },

  // ======================== VERDANT HOLLOW ========================
  {
    id: "lore.glade_waystone",
    title: "Waystone of Arrival Glade",
    regionId: "region.verdant_hollow",
    locationLabel: "Arrival Glade",
    discoveryId: "discovery.lore.glade_waystone",
    category: "inscription",
    excerpt: "Follow the roots where light gathers beneath the canopy.",
    body: [
      "Emerald moss partially curtains the weathered marker beside Arrival Glade. Traced cleanly beneath the lichen is an older traveler's counsel:",
      "'Step gently along Oldroot Path. The woodland remembers hurried footsteps and hides its shyest keepers, yet opens its quiet doors to those who pause, watch, and listen.'",
    ],
    relatedMysteryIds: ["mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.riverside_departure",
    title: "Oar Left in the Reeds",
    regionId: "region.verdant_hollow",
    locationLabel: "Oldroot Riverbank",
    discoveryId: "discovery.lore.riverside_departure",
    category: "record",
    excerpt: "A moored wooden craft and dry paddle—abandoned without struggle or haste.",
    body: [
      "Tucked neatly among the reeds along the eastern bank of the hollow's stream rests a hand-carved canoe, its mooring knot still firm and its paddle balanced inside the gunwale.",
      "Like the tidy cottages of the western hamlet, the boat bears no mark of flight or calamity. Whoever crossed these waters expected either a quiet return or a journey that needed neither oar nor lantern.",
    ],
    relatedMysteryIds: ["mystery.great_silence"],
    canonStatus: "approved",
  },
  {
    id: "lore.watermill_tally",
    title: "The Millwright's Turning Wheel",
    regionId: "region.verdant_hollow",
    locationLabel: "Abandoned Watermill",
    discoveryId: "discovery.lore.watermill_tally",
    category: "record",
    excerpt: "The stream kept turning long after the shrine bells ceased to chime.",
    body: [
      "Above the weathered timber beam of the old riverside mill, someone chiseled the same branching triad etched across the Whispering Shrine—an emblem of shared passage between the hamlet and the canopy.",
      "Though the millstones stand empty and moss blankets the roof eaves, the clear spring current still turns the wooden paddles with unhurried rhythm, measuring seasons no ledger records anymore.",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.hamlet_chronicle",
    title: "The Unfinished Hearth Ledger",
    regionId: "region.verdant_hollow",
    locationLabel: "Abandoned Hamlet",
    discoveryId: "discovery.lore.hamlet_chronicle",
    category: "record",
    excerpt: "The lanterns at the shrine went dark on the third autumn tide.",
    body: [
      "Preserved inside a dry stone niche beside the Abandoned Hamlet's fountain lies a slate etched with the same branching triad seen at the Whispering Shrine and the riverside watermill.",
      "Its final entry reads: 'The bells of the Rootbound Gate answered no call today. No battle came to our doors, yet the sky felt strangely distant. We banked the hearths, packed our tools, and walked toward the ridge—hoping the tree still stood.'",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.mosslight_mural",
    title: "Mural of the Branching Network",
    regionId: "region.verdant_hollow",
    locationLabel: "Mosslight Cave",
    discoveryId: "discovery.lore.mosslight_mural",
    category: "inscription",
    excerpt: "Glowing fungi trace a subterranean map linking distant realms.",
    body: [
      "Lit by cascading spring water and clusters of cyan fungi deep within Mosslight Cave, an ancient relief depicts luminous roots threading downward from a central tree and surfacing inside distant sanctuaries.",
      "Small winged silhouettes—unmistakably Lumen Moths—are carved hovering beside each node, suggesting these woodland spirits have always gathered wherever the living current runs closest to the stone.",
    ],
    relatedMysteryIds: ["mystery.dormant_network", "mystery.silent_guardians"],
    canonStatus: "approved",
  },
  {
    id: "lore.sunken_colossus_visage",
    title: "Watchers Before the Timber",
    regionId: "region.verdant_hollow",
    locationLabel: "Sunken Stone Colossus",
    discoveryId: "discovery.lore.sunken_colossus_visage",
    category: "inscription",
    excerpt: "Half-buried stonework gazes unerringly toward the Whispering Shrine.",
    body: [
      "Half-swallowed by violet wildflowers and deep loam in the northwestern glade rests a monumental carved stone head—far older and grander than the timber cottages of the Abandoned Hamlet.",
      "Its weathered eyes align directly with the Whispering Shrine plateau, echoing the solemn posture of the towering Root Guardian who still keeps silent vigil beside the altar.",
    ],
    relatedMysteryIds: ["mystery.silent_guardians", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.verdant_sigil_memory",
    title: "Echo of the First Quiet",
    regionId: "region.verdant_hollow",
    locationLabel: "Whispering Shrine",
    discoveryId: "discovery.lore.verdant_sigil_memory",
    category: "memory",
    excerpt:
      "A resonant chord lingers inside the Verdant Sigil—preserving a moment before stillness.",
    body: [
      "As your fingers close around the Verdant Sigil, warm emerald light sweeps outward across the stones. For a fleeting heartbeat, the forest holds its breath.",
      "An echo resounds without voice: the ancient shrines were never built as fortresses, nor as tombs—they were living relays keeping five distant realms in quiet conversation with the World Tree. Why that conversation ceased remains veiled behind The Great Silence, yet the channel remembers how to sing.",
    ],
    relatedMysteryIds: ["mystery.great_silence", "mystery.dormant_network"],
    canonStatus: "approved",
  },
  {
    id: "lore.rootbound_inscription",
    title: "Threshold of the Rootbound Gate",
    regionId: "region.verdant_hollow",
    locationLabel: "The Rootbound Gate",
    discoveryId: "discovery.lore.rootbound_inscription",
    category: "inscription",
    excerpt: "Roots hold the arch together long after mortal mortar crumbled.",
    body: [
      "Colossal living roots weave directly through the carved masonry of the northern archway, cradling the weathered portal stones as if the forest itself refused to let this single doorway fall.",
      "An inscription along the lintel reads: 'Return what remembers to the heart of The Nexus, and the canopy shall answer.'",
    ],
    relatedMysteryIds: [
      "mystery.dormant_network",
      "mystery.great_silence",
      "mystery.silent_guardians",
    ],
    canonStatus: "approved",
  },
];

export function getLoreById(id: string): LoreEntryDefinition | undefined {
  return LORE_ENTRIES.find((entry) => entry.id === id);
}
