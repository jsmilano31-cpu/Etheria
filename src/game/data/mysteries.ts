import type { MysteryClueDefinition, MysteryDefinition } from "@/types/game";

export const MYSTERY_CLUES: MysteryClueDefinition[] = [
  {
    id: "clue.observatory_rings",
    title: "Five Converging Rings",
    regionId: "region.nexus",
    summary:
      "The Observatory diagram shows five realms linked to the World Tree before an unexplained hush severed passage.",
    nodePosition: { x: 16, y: 20 },
    connectsTo: ["clue.shrine_symbol", "clue.sigil_memory", "clue.colossus_alignment"],
  },
  {
    id: "clue.shrine_symbol",
    title: "Whispering Shrine Channels",
    regionId: "region.verdant_hollow",
    summary:
      "Branching runic grooves carved into the Whispering Shrine echo the living structure of the World Tree.",
    nodePosition: { x: 50, y: 16 },
    connectsTo: [
      "clue.observatory_rings",
      "clue.colossus_alignment",
      "clue.hamlet_symbol",
      "clue.watermill_triad",
      "clue.sigil_memory",
      "clue.cave_mural",
    ],
  },
  {
    id: "clue.cave_mural",
    title: "Subterranean Root Network",
    regionId: "region.verdant_hollow",
    summary:
      "Mosslight Cave's mural reveals luminous conduits stretching beneath regions, drawing Lumen Moths to dormant nodes.",
    nodePosition: { x: 84, y: 22 },
    connectsTo: ["clue.shrine_symbol", "clue.colossus_alignment", "clue.rootbound_gate"],
  },
  {
    id: "clue.colossus_alignment",
    title: "Ancient Colossus Alignment",
    regionId: "region.verdant_hollow",
    summary:
      "A pre-hamlet sunken stone visage gazes unerringly toward Whispering Shrine, mirroring the vigil of the Root Guardian.",
    nodePosition: { x: 16, y: 50 },
    connectsTo: ["clue.observatory_rings", "clue.shrine_symbol", "clue.cave_mural"],
  },
  {
    id: "clue.sigil_memory",
    title: "Resonance of the Verdant Sigil",
    regionId: "region.verdant_hollow",
    summary:
      "The Verdant Sigil's echo confirms the shrines functioned as relays linking the regions to the World Tree.",
    nodePosition: { x: 50, y: 48 },
    connectsTo: [
      "clue.observatory_rings",
      "clue.shrine_symbol",
      "clue.hamlet_symbol",
      "clue.rootbound_gate",
    ],
  },
  {
    id: "clue.hamlet_symbol",
    title: "Hamlet Hearth Symbol",
    regionId: "region.verdant_hollow",
    summary:
      "The Abandoned Hamlet's ledger bears the same shrine triad—recording peaceful departure after the portals went silent.",
    nodePosition: { x: 18, y: 80 },
    connectsTo: ["clue.watermill_triad", "clue.sigil_memory", "clue.shrine_symbol"],
  },
  {
    id: "clue.watermill_triad",
    title: "The Millwright's Triad",
    regionId: "region.verdant_hollow",
    summary:
      "The riverside watermill carries the same branching triad as the shrine, turning quietly long after the hamlet emptied.",
    nodePosition: { x: 50, y: 80 },
    connectsTo: ["clue.hamlet_symbol", "clue.shrine_symbol"],
  },
  {
    id: "clue.rootbound_gate",
    title: "Living Masonry of the Gate",
    regionId: "region.verdant_hollow",
    summary:
      "Living roots sustain the Rootbound Gate itself, hinting that the World Tree network endured even through The Great Silence.",
    nodePosition: { x: 84, y: 76 },
    connectsTo: ["clue.cave_mural", "clue.sigil_memory"],
  },
];

export const MYSTERIES: MysteryDefinition[] = [
  {
    id: "mystery.great_silence",
    title: "The Great Silence",
    question: "Why did travel and communication across Etheria suddenly fall silent?",
    summaryUnresolved:
      "Fragments across The Nexus and Verdant Hollow suggest an ancient stillness long predating your arrival. Search ruins, settlements, and shrines for clues.",
    summaryPartial:
      "Records from the Observatory, watermill, and Abandoned Hamlet reveal no sign of invasion or storm—only that the gates and shrines fell quiet simultaneously.",
    summaryConnected:
      "Connected clues confirm that the ancient shrines and portals ceased answering together during The Great Silence. Whatever caused the quiet remains hidden beyond the sealed realms, yet the Verdant Sigil proves the network can still awaken.",
    clueIds: [
      "clue.observatory_rings",
      "clue.hamlet_symbol",
      "clue.watermill_triad",
      "clue.sigil_memory",
      "clue.rootbound_gate",
    ],
    canonStatus: "approved",
  },
  {
    id: "mystery.dormant_network",
    title: "The Dormant Network",
    question: "How are the shrines of Verdant Hollow bound to the World Tree?",
    summaryUnresolved:
      "Similar branching symbols appear across ruins in the hollow. Investigate ancient stonework and glowing cave formations to trace their connection.",
    summaryPartial:
      "Matching triads in the Whispering Shrine, watermill, Abandoned Hamlet, and Mosslight Cave point toward a single shared root conduit beneath the world.",
    summaryConnected:
      "Every clue converges on the same truth: the shrines, portals, and Verdant Sigil form a living relay anchored in the World Tree—and restoring resonance in Verdant Hollow directly stirs The Nexus itself.",
    clueIds: [
      "clue.shrine_symbol",
      "clue.hamlet_symbol",
      "clue.watermill_triad",
      "clue.cave_mural",
      "clue.sigil_memory",
      "clue.rootbound_gate",
    ],
    canonStatus: "approved",
  },
  {
    id: "mystery.silent_guardians",
    title: "What Watches Over the Quiet?",
    question: "Who shaped the pre-hamlet stonework and why do forest spirits linger near it?",
    summaryUnresolved:
      "Colossal mossy stonework and luminous creatures cluster around ancient sites far older than the timber village. Study hidden carvings and cave murals to trace their purpose.",
    summaryPartial:
      "Both the half-buried stone colossus and Mosslight Cave's mural point toward Whispering Shrine, where the dormant Root Guardian still stands watch.",
    summaryConnected:
      "Long before the hamlet was built, silent stone sentinels, living roots, and spirit-drawn conduits were shaped to preserve the Whispering Shrine and Rootbound Gate—awaiting a traveler able to rekindle the quiet.",
    clueIds: [
      "clue.colossus_alignment",
      "clue.shrine_symbol",
      "clue.cave_mural",
      "clue.rootbound_gate",
    ],
    canonStatus: "approved",
  },
];

export function getMysteryClueById(id: string): MysteryClueDefinition | undefined {
  return MYSTERY_CLUES.find((c) => c.id === id);
}
