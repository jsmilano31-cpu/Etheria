import type { MysteryClueDefinition, MysteryDefinition } from "@/types/game";

export const MYSTERY_CLUES: MysteryClueDefinition[] = [
  {
    id: "clue.observatory_rings",
    title: "Five Converging Rings",
    regionId: "region.nexus",
    summary:
      "The Observatory diagram shows five realms linked to the World Tree before an unexplained hush severed passage.",
    nodePosition: { x: 18, y: 24 },
    connectsTo: ["clue.shrine_symbol", "clue.sigil_memory"],
  },
  {
    id: "clue.shrine_symbol",
    title: "Whispering Shrine Channels",
    regionId: "region.verdant_hollow",
    summary:
      "Branching runic grooves carved into the Whispering Shrine echo the structure of the World Tree.",
    nodePosition: { x: 50, y: 20 },
    connectsTo: ["clue.hamlet_symbol", "clue.sigil_memory", "clue.cave_mural"],
  },
  {
    id: "clue.hamlet_symbol",
    title: "Hamlet Hearth Symbol",
    regionId: "region.verdant_hollow",
    summary:
      "The Abandoned Hamlet's ledger bears the same shrine triad—recording peaceful departure after the portals went silent.",
    nodePosition: { x: 24, y: 68 },
    connectsTo: ["clue.shrine_symbol", "clue.sigil_memory"],
  },
  {
    id: "clue.cave_mural",
    title: "Subterranean Root Network",
    regionId: "region.verdant_hollow",
    summary:
      "Mosslight Cave's mural reveals luminous conduits stretching beneath regions, drawing Lumen Moths to dormant nodes.",
    nodePosition: { x: 80, y: 28 },
    connectsTo: ["clue.shrine_symbol", "clue.rootbound_gate"],
  },
  {
    id: "clue.sigil_memory",
    title: "Resonance of the Verdant Sigil",
    regionId: "region.verdant_hollow",
    summary:
      "The Verdant Sigil's echo confirms the shrines functioned as relays linking the regions to the World Tree.",
    nodePosition: { x: 52, y: 58 },
    connectsTo: [
      "clue.observatory_rings",
      "clue.shrine_symbol",
      "clue.hamlet_symbol",
      "clue.rootbound_gate",
    ],
  },
  {
    id: "clue.rootbound_gate",
    title: "Living Masonry of the Gate",
    regionId: "region.verdant_hollow",
    summary:
      "Living roots sustain the Rootbound Gate itself, hinting that the World Tree network endured even through The Great Silence.",
    nodePosition: { x: 78, y: 74 },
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
      "Records from the Observatory and Abandoned Hamlet reveal no sign of invasion or storm—only that the gates and shrines fell quiet simultaneously.",
    summaryConnected:
      "Connected clues confirm that the ancient shrines and portals ceased answering together during The Great Silence. Whatever caused the quiet remains hidden beyond the sealed realms, yet the Verdant Sigil proves the network can still awaken.",
    clueIds: [
      "clue.observatory_rings",
      "clue.hamlet_symbol",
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
      "Matching symbols in the Whispering Shrine, Abandoned Hamlet, and Mosslight Cave point toward a single shared root conduit beneath the world.",
    summaryConnected:
      "Every clue converges on the same truth: the shrines, portals, and Verdant Sigil form a living relay anchored in the World Tree—and restoring resonance in Verdant Hollow directly stirs The Nexus itself.",
    clueIds: [
      "clue.shrine_symbol",
      "clue.hamlet_symbol",
      "clue.cave_mural",
      "clue.sigil_memory",
      "clue.rootbound_gate",
    ],
    canonStatus: "approved",
  },
];

export function getMysteryClueById(id: string): MysteryClueDefinition | undefined {
  return MYSTERY_CLUES.find((c) => c.id === id);
}
