import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import type { CanonicalRegionId } from "@/types/game";

export interface NpcProgressContext {
  hasVerdantSigil: boolean;
  shrineActivated: boolean;
  discoveredCount: number;
}

export interface NpcDialogueChoice {
  id: string;
  prompt: string;
  tag: string;
  getResponse: (ctx: NpcProgressContext) => string[];
}

export interface NpcDefinition {
  id: string;
  name: string;
  title: string;
  regionId: CanonicalRegionId;
  modelUrl: string;
  scale: number;
  accentColor: string;
  crestGlowColor: string;
  homePosition: [number, number, number];
  waypoints: readonly [number, number][];
  moveSpeed: number;
  pauseDurationRange: readonly [number, number];
  greetRadius: number;
  interactRange: number;
  nameplateRange: number;
  /** Preferred GLB animation names for idle, walk, greet, and inspect pause */
  clips: {
    idle: readonly string[];
    walk: readonly string[];
    greet: readonly string[];
    inspect: readonly string[];
  };
  getGreeting: (ctx: NpcProgressContext) => string[];
  choices: readonly NpcDialogueChoice[];
}

export const NPCS: readonly NpcDefinition[] = [
  {
    id: "npc.nexus.guardian",
    name: "Warden Aldric",
    title: "Guardian of The Nexus",
    regionId: "region.nexus",
    modelUrl: MODEL_PATHS.npcs.nexusGuardian,
    scale: 1.02,
    accentColor: "#d6b779",
    crestGlowColor: "#f3d896",
    homePosition: [5.4, 0, 9.6],
    // Dignified patrol around the Nexus Ring Promenade & World Tree Sanctuary
    waypoints: [
      [5.4, 9.6],
      [9.4, 3.6],
      [7.2, -7.8],
      [-7.2, -7.8],
      [-9.4, 3.4],
      [-4.8, 9.8],
    ],
    moveSpeed: 1.55,
    pauseDurationRange: [4.2, 6.4],
    greetRadius: 6.8,
    interactRange: 4.5,
    nameplateRange: 14.5,
    clips: {
      idle: ["CharacterArmature|Idle", "Idle"],
      walk: ["CharacterArmature|Walk", "Walk"],
      greet: ["CharacterArmature|Spell1", "CharacterArmature|Idle"],
      inspect: ["CharacterArmature|Idle_Weapon", "CharacterArmature|Idle"],
    },
    getGreeting: ({ hasVerdantSigil, shrineActivated }) => {
      if (shrineActivated) {
        return [
          "Look upward, traveler—the World Tree remembers its song. Ever since the Whispering Shrine awakened, golden sap has surged through roots that slept for centuries.",
          "Your footsteps have mended the first thread of The Great Silence. Ask what you will before you chart the horizons beyond.",
        ];
      }
      if (hasVerdantSigil) {
        return [
          "The lantern-light around you shifts with emerald resonance... you carry the Verdant Sigil! Even from this dais, the World Tree leans toward its pulse.",
          "Return the Sigil to the Whispering Shrine in Verdant Hollow when you are ready, and the ancient bond between these realms will ignite anew.",
        ];
      }
      return [
        "Peace upon your steps, traveler. I am Aldric, keeper of this sanctuary and watcher of the World Tree's silent boughs.",
        "Walk the stone pathways freely—consult The Archive to the west, gaze through the Observatory Astrolabe, or step through the northern emerald gate into Verdant Hollow.",
      ];
    },
    choices: [
      {
        id: "aldric.vigil",
        prompt: "What is your vigil here in The Nexus?",
        tag: "Sanctuary",
        getResponse: () => [
          "The Nexus is the heartwood of Etheria—a floating sanctuary where five ancient realms once met in constant harmony.",
          "Long after the other keepers vanished, I remained to tend the World Tree's roots, keep the Archive hearth lit, and welcome any wayfarer brave enough to mend what fell quiet.",
        ],
      },
      {
        id: "aldric.silence",
        prompt: "What really happened during The Great Silence?",
        tag: "Mystery",
        getResponse: ({ shrineActivated }) =>
          shrineActivated
            ? [
                "No battle shattered the gates—the conduits simply severed in a single hushed twilight, leaving four realms sealed behind drifting ley-shards.",
                "Yet awakening Verdant Hollow's shrine proves the fracture can be healed. Visit the Observatory Astrolabe northwest of the tree to see the unbroken emerald line shining across the void.",
              ]
            : [
                "No storm or army broke the bridges between worlds. In a single quiet dusk, the harmonic songs woven into the World Tree ceased, sealing Aether Peaks, Solmara, Nymora, and the Shattered Expanse.",
                "Inspect the Observatory Astrolabe to the northwest—its celestial vista reveals the fractured ley-lines stretching across the sky.",
              ],
      },
      {
        id: "aldric.guidance",
        prompt: "Where should I explore next?",
        tag: "Guidance",
        getResponse: ({ hasVerdantSigil, shrineActivated, discoveredCount }) => {
          if (shrineActivated) {
            return [
              "You have already awakened Verdant Hollow's heart, yet secrets still sleep beneath its canopy—the Sunken Stone Colossus in the northwest glade, the Silent Ridge Belltower, and the spiral mural inside Mosslight Cave.",
              `Your Field Journal currently holds ${discoveredCount} recorded discoveries. Speak also with Lyra roaming the forest trails if you seek forgotten vantage points.`,
            ];
          }
          if (hasVerdantSigil) {
            return [
              "Carry the Verdant Sigil to the altar at the center of the Whispering Shrine in northern Verdant Hollow.",
              "When the altar awakens, watch both the forest canopy and the World Tree back here in The Nexus—the bond responds across both worlds.",
            ];
          }
          return [
            "Follow the northern emerald pathway past the World Tree to the open Verdant Hollow Portal.",
            "Once inside the forest, seek the Whispering Shrine in the north, explore Mosslight Cave to the east, and watch for Lyra—a fellow traveler charting those woodland trails.",
          ];
        },
      },
      {
        id: "aldric.realms",
        prompt: "Tell me about the sealed gates around the plaza.",
        tag: "Realms",
        getResponse: () => [
          "East stands the wind-carved arch of Aether Peaks and the sunlit sandstone threshold of Solmara; west rests the tide-etched coral gate of Nymora.",
          "Their portals slumber until more lost sigils are recovered. For now, Verdant Hollow is our living bridge back into Etheria's forgotten age.",
        ],
      },
    ],
  },
  {
    id: "npc.verdant.wayfarer",
    name: "Lyra",
    title: "Verdant Wayfarer",
    regionId: "region.verdant_hollow",
    modelUrl: MODEL_PATHS.npcs.verdantWayfarer,
    scale: 1.0,
    accentColor: "#62f2c3",
    crestGlowColor: "#80fff0",
    homePosition: [4.6, 0, 29.5],
    // Scenic free-roam loop across Verdant Hollow's clear trails, bridge, cave overlook & hamlet
    waypoints: [
      [4.6, 29.5],
      [2.6, 21.0],
      [14.2, 13.8],
      [20.5, 5.8],
      [9.5, -1.8],
      [-5.6, -6.4],
      [-18.2, 11.2],
      [-5.4, 23.2],
    ],
    moveSpeed: 2.15,
    pauseDurationRange: [3.2, 5.4],
    greetRadius: 7.2,
    interactRange: 4.5,
    nameplateRange: 14.5,
    clips: {
      idle: ["CharacterArmature|Idle_Neutral", "CharacterArmature|Idle"],
      walk: ["CharacterArmature|Walk", "Walk"],
      greet: ["CharacterArmature|Wave", "CharacterArmature|Idle_Neutral"],
      inspect: ["CharacterArmature|Interact", "CharacterArmature|Idle_Neutral"],
    },
    getGreeting: ({ hasVerdantSigil, shrineActivated }) => {
      if (shrineActivated) {
        return [
          "Did you feel that tremor through the moss?! The pillar of light above the Whispering Shrine lit up the entire valley—even the Lumen Moths circled higher!",
          "I've mapped these paths for seasons, and I've never seen Verdant Hollow this alive. Want to trade notes on what you've found?",
        ];
      }
      if (hasVerdantSigil) {
        return [
          "Hold on—is that the Verdant Sigil humming at your side? No wonder the Root Guardian paused along its patrol just a moment ago!",
          "Take it straight to the Whispering Shrine altar to the north. I'm staying out on the trails to see how the forest answers.",
        ];
      }
      return [
        "Well met on the trail! I'm Lyra—I roam Verdant Hollow sketching ruins, watching the forest creatures, and charting the paths that stayed open after the Silence.",
        "It's rare to meet another explorer out here. Walk with me a moment—what are you looking for beneath the canopy?",
      ];
    },
    choices: [
      {
        id: "lyra.landmarks",
        prompt: "What landmarks should I watch for in Verdant Hollow?",
        tag: "Exploration",
        getResponse: () => [
          "Cross the arched wooden bridge on Oldroot Path and the whole valley opens up: the Abandoned Hamlet and its endlessly turning watermill lie to the west, while Mosslight Cave glows along the eastern crags.",
          "If you stray north of the hamlet into the quiet woods, keep an eye out for a half-buried stone colossus—and far to the northeast stands the old Silent Ridge Belltower.",
        ],
      },
      {
        id: "lyra.creatures",
        prompt: "How do the forest creatures behave around travelers?",
        tag: "Bestiary",
        getResponse: () => [
          "Mosslings are wonderfully curious, but sprinting startles them straight into the ferns—walk gently and they'll linger long enough for you to study them.",
          "Lumen Moths drift near the glowing crystals outside Mosslight Cave, and the towering Root Guardian patrols a broad woodland loop around the shrine. None of them mean harm.",
        ],
      },
      {
        id: "lyra.cave_shrine",
        prompt: "Tell me about Mosslight Cave and the Whispering Shrine.",
        tag: "Secrets",
        getResponse: ({ hasVerdantSigil }) =>
          hasVerdantSigil
            ? [
                "Inside Mosslight Cave's crystal arch sits a cracked spiral-rune monolith etched before the hamlet was ever built—definitely study it for your Mysteries notes if you haven't yet.",
                "And with the Verdant Sigil already in your hand, the Whispering Shrine altar to the north is waiting for your touch.",
              ]
            : [
                "East of the river crossing, a crystal-studded cave arch shelters a glowing spring pool and an ancient carved spiral monolith—worth every step.",
                "North up the stone trail rises the Whispering Shrine. Rumor says the Verdant Sigil still rests on a mossy ring pedestal just beside its pillars.",
              ],
      },
      {
        id: "lyra.journey",
        prompt: "Why do you keep roaming these trails alone?",
        tag: "Traveler",
        getResponse: ({ shrineActivated }) =>
          shrineActivated
            ? [
                "Because a world this quiet only reveals itself when you move slowly enough to listen. And today, watching the Whispering Shrine awaken, every mile felt worth it.",
                "Whenever you cross back through The Rootbound Gate in the far north, give Warden Aldric my regards at the World Tree.",
              ]
            : [
                "Every cottage shutter, carved lintel, and moored canoe out here tells a story nobody wrote down in books. Someone ought to remember them.",
                "If you need to return to The Nexus, follow the trail past the shrine all the way north to The Rootbound Gate.",
              ],
      },
    ],
  },
];

export function getNpcsByRegion(regionId: CanonicalRegionId): readonly NpcDefinition[] {
  return NPCS.filter((npc) => npc.regionId === regionId);
}

export function getNpcById(npcId: string | null | undefined): NpcDefinition | undefined {
  if (!npcId) return undefined;
  return NPCS.find((npc) => npc.id === npcId);
}
