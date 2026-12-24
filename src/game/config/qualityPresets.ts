import type { QualityPreset } from "@/types/game";

/**
 * Single source of truth for ETHERIA's WebGL / Three.js rendering pipeline budgets.
 * Consumed directly by GameCanvas, FollowSunLight, terrain generation, foliage
 * instancing, and the Observatory Settings UI so displayed specs never drift
 * from actual engine behavior.
 */
export interface QualityPresetSpec {
  id: QualityPreset;
  label: string;
  shortTag: string;
  summary: string;
  targetHardware: string;
  dprRange: readonly [number, number];
  antialias: boolean;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  fogDistanceScale: number;
  terrainSegments: {
    nexus: number;
    verdant: number;
  };
  foliageDensityMultiplier: number;
  foliageAttemptBudget: number;
  /** Weighted relative GPU workload (0-100) for telemetry budget gauges. */
  gpuLoadPercent: number;
}

export const QUALITY_PRESET_CONFIGS: Record<QualityPreset, QualityPresetSpec> = {
  low: {
    id: "low",
    label: "Low",
    shortTag: "CONSERVE",
    summary: "Capped pixel ratio, shadows off, compact terrain & light woodland instancing.",
    targetHardware: "Integrated / Low-Power GPUs",
    dprRange: [0.75, 1.0],
    antialias: false,
    shadowsEnabled: false,
    shadowMapSize: 512,
    fogDistanceScale: 0.72,
    terrainSegments: {
      nexus: 36,
      verdant: 56,
    },
    foliageDensityMultiplier: 0.45,
    foliageAttemptBudget: 225,
    gpuLoadPercent: 34,
  },
  medium: {
    id: "medium",
    label: "Medium",
    shortTag: "BALANCED",
    summary: "Texel-snapped 2048² shadows, MSAA, lush woodland density, balanced DPR.",
    targetHardware: "Standard Desktop GPUs",
    dprRange: [1.0, 1.25],
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    fogDistanceScale: 0.9,
    terrainSegments: {
      nexus: 48,
      verdant: 72,
    },
    foliageDensityMultiplier: 0.82,
    foliageAttemptBudget: 410,
    gpuLoadPercent: 68,
  },
  high: {
    id: "high",
    label: "High",
    shortTag: "FIDELITY",
    summary: "Sharp 1.75× DPR cap, 2048² soft shadows, full terrain mesh & maximum foliage.",
    targetHardware: "Dedicated Desktop GPUs",
    dprRange: [1.0, 1.75],
    antialias: true,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    fogDistanceScale: 1.0,
    terrainSegments: {
      nexus: 48,
      verdant: 88,
    },
    foliageDensityMultiplier: 1.0,
    foliageAttemptBudget: 500,
    gpuLoadPercent: 94,
  },
};

export const QUALITY_PRESET_LIST: readonly QualityPresetSpec[] = [
  QUALITY_PRESET_CONFIGS.low,
  QUALITY_PRESET_CONFIGS.medium,
  QUALITY_PRESET_CONFIGS.high,
];
