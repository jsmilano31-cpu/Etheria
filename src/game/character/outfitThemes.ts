import type { AvatarKey } from "@/game/assets/assetCatalog";

export interface OutfitTheme {
  cloakColor: string;
  mantleColor: string;
  scarfColor: string;
  trimColor: string;
  bodyTint: string;
  headgear: "hood" | "circlet" | "cowl" | "crest";
  staffCrystal: string;
  shoulderStyle: "mantle" | "stole" | "ranger" | "warden";
  packAccent: "scroll" | "twinScrolls" | "rope" | "relic";
  gearTags: string[];
}

export const OUTFIT_THEMES: Record<AvatarKey, OutfitTheme> = {
  explorerA: {
    cloakColor: "#245746",
    mantleColor: "#1d4639",
    scarfColor: "#c8a45e",
    trimColor: "#e0c27d",
    bodyTint: "#d5e0d4",
    headgear: "hood",
    staffCrystal: "#62f2c3",
    shoulderStyle: "mantle",
    packAccent: "scroll",
    gearTags: ["Traveler Hood", "Brass Lantern", "Runic Staff"],
  },
  explorerB: {
    cloakColor: "#1f4e59",
    mantleColor: "#173c46",
    scarfColor: "#d6b779",
    trimColor: "#7ce8d8",
    bodyTint: "#d2dce0",
    headgear: "circlet",
    staffCrystal: "#7ce8d8",
    shoulderStyle: "stole",
    packAccent: "twinScrolls",
    gearTags: ["Astrolabe Circlet", "Scholar Stole", "Twin Scrolls"],
  },
  raider: {
    cloakColor: "#355e43",
    mantleColor: "#4f402e",
    scarfColor: "#d9a962",
    trimColor: "#e6c98a",
    bodyTint: "#dcd8c8",
    headgear: "cowl",
    staffCrystal: "#9ef0b2",
    shoulderStyle: "ranger",
    packAccent: "rope",
    gearTags: ["Plumed Hat", "Woodland Cape", "Coiled Rope"],
  },
  knight: {
    cloakColor: "#1f4c41",
    mantleColor: "#2d3c3b",
    scarfColor: "#e4c37b",
    trimColor: "#f0d692",
    bodyTint: "#cfd9d4",
    headgear: "crest",
    staffCrystal: "#f0d285",
    shoulderStyle: "warden",
    packAccent: "relic",
    gearTags: ["Winged Crest", "Leaf Pauldrons", "Warden Staff"],
  },
};
