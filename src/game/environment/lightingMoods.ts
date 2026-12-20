import type { LightingMood } from "@/types/game";

export interface VerdantLightingMoodConfig {
  id: LightingMood;
  label: string;
  description: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunDirection: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  ambientColor: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  fogColor: string;
  showStars: boolean;
  sunbeamColor: string;
  sunbeamOpacity: number;
}

export const VERDANT_LIGHTING_MOODS: Record<LightingMood, VerdantLightingMoodConfig> = {
  morning: {
    id: "morning",
    label: "Morning Mist",
    description: "Sunlit emerald canopy, crisp mist, and warm morning shafts.",
    skyTop: "#1f4e52",
    skyMid: "#3f7c6f",
    skyHorizon: "#96cab2",
    sunDirection: [0.55, 0.72, 0.42],
    sunColor: "#fff2c8",
    sunIntensity: 2.05,
    sunPosition: [36, 48, 28],
    ambientColor: "#d6ede0",
    ambientIntensity: 0.55,
    hemiSky: "#aae8cf",
    hemiGround: "#2a432d",
    hemiIntensity: 0.85,
    fogColor: "#2c5449",
    showStars: false,
    sunbeamColor: "#fff2c6",
    sunbeamOpacity: 0.095,
  },
  dusk: {
    id: "dusk",
    label: "Golden Dusk",
    description: "Amber sunset sky, warm copper light, and glowing village lanterns.",
    skyTop: "#242640",
    skyMid: "#7d4f50",
    skyHorizon: "#e8a872",
    sunDirection: [-0.72, 0.34, 0.52],
    sunColor: "#ffbe7a",
    sunIntensity: 2.15,
    sunPosition: [-46, 26, 32],
    ambientColor: "#f0c8a8",
    ambientIntensity: 0.5,
    hemiSky: "#f2b885",
    hemiGround: "#2e2c26",
    hemiIntensity: 0.75,
    fogColor: "#4f3e3b",
    showStars: false,
    sunbeamColor: "#ffd296",
    sunbeamOpacity: 0.115,
  },
  twilight: {
    id: "twilight",
    label: "Twilight Glow",
    description: "Starlit forest dusk where Mosslight Cave, Lumen Moths, and lanterns shine.",
    skyTop: "#070f1c",
    skyMid: "#13293d",
    skyHorizon: "#274d54",
    sunDirection: [0.35, 0.62, -0.58],
    sunColor: "#9fd6ff",
    sunIntensity: 1.05,
    sunPosition: [26, 42, -38],
    ambientColor: "#89b8c7",
    ambientIntensity: 0.42,
    hemiSky: "#64a4bd",
    hemiGround: "#152421",
    hemiIntensity: 0.65,
    fogColor: "#14292e",
    showStars: true,
    sunbeamColor: "#8cebe0",
    sunbeamOpacity: 0.07,
  },
};

export const LIGHTING_MOOD_LIST: VerdantLightingMoodConfig[] = [
  VERDANT_LIGHTING_MOODS.morning,
  VERDANT_LIGHTING_MOODS.dusk,
  VERDANT_LIGHTING_MOODS.twilight,
];
