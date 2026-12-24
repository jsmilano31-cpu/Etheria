"use client";

import { useEffect, useState } from "react";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { runtimeMetricsRef, type RuntimeDebugMetrics } from "@/game/runtime/runtimeRefs";
import type { QualityPreset } from "@/types/game";

interface RenderPipelineBudgetsProps {
  qualityPreset: QualityPreset;
  /** Polls live Three.js renderer telemetry (FPS, draw calls, triangles) when opened in-game. */
  showLiveRuntime?: boolean;
}

interface BudgetRow {
  label: string;
  value: string;
  percent: number;
  accent: "gold" | "emerald";
}

export function RenderPipelineBudgets({
  qualityPreset,
  showLiveRuntime = false,
}: RenderPipelineBudgetsProps) {
  const spec = QUALITY_PRESET_CONFIGS[qualityPreset];
  const [liveMetrics, setLiveMetrics] = useState<RuntimeDebugMetrics | null>(null);

  useEffect(() => {
    if (!showLiveRuntime) return;
    const sync = () => setLiveMetrics({ ...runtimeMetricsRef });
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, [showLiveRuntime]);

  const verdantFogMeters = Math.round(125 * spec.fogDistanceScale);

  const rows: BudgetRow[] = [
    {
      label: "Pixel Ratio (DPR)",
      value: `${spec.dprRange[0].toFixed(2)}× – ${spec.dprRange[1].toFixed(2)}×`,
      percent: Math.round((spec.dprRange[1] / 1.75) * 100),
      accent: "gold",
    },
    {
      label: "Shadow Map",
      value: spec.shadowsEnabled ? `${spec.shadowMapSize}² Soft PCF` : "Off (Ambient)",
      percent: spec.shadowsEnabled ? 100 : 12,
      accent: "emerald",
    },
    {
      label: "Terrain Grid",
      value: `${spec.terrainSegments.verdant}×${spec.terrainSegments.verdant} · ${spec.terrainSegments.nexus}²`,
      percent: Math.round((spec.terrainSegments.verdant / 88) * 100),
      accent: "gold",
    },
    {
      label: "Foliage Budget",
      value: `${Math.round(spec.foliageDensityMultiplier * 100)}% (${spec.foliageAttemptBudget} slots)`,
      percent: Math.round(spec.foliageDensityMultiplier * 100),
      accent: "emerald",
    },
    {
      label: "Horizon Fog",
      value: `${Math.round(spec.fogDistanceScale * 100)}% (${verdantFogMeters}m)`,
      percent: Math.round(spec.fogDistanceScale * 100),
      accent: "gold",
    },
    {
      label: "Anti-Aliasing",
      value: spec.antialias ? "MSAA Active" : "Off",
      percent: spec.antialias ? 100 : 16,
      accent: "emerald",
    },
  ];

  const loadTone =
    spec.gpuLoadPercent >= 85
      ? "text-[#f2c879] border-[#d6b779]/45 bg-[#d6b779]/12"
      : spec.gpuLoadPercent >= 55
        ? "text-[#7bf2ce] border-[#62f2c3]/40 bg-[#4b947a]/18"
        : "text-[#9edbc5] border-[#62f2c3]/25 bg-[#0e201b]/70";

  return (
    <div
      aria-label="Render pipeline budgets"
      className="etheria-console-card relative overflow-hidden border border-[#d6b779]/22 px-4 py-4 sm:px-5"
    >
      {/* Subtle brass corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-[#d6b779]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-[#d6b779]/60"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2ea]/10 pb-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.28em] text-[#d6b779] uppercase">
            Render Pipeline Budget
          </p>
          <p className="mt-0.5 text-[11px] text-[#8da399]">Target profile: {spec.targetHardware}</p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`border px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] tabular-nums ${loadTone}`}
          >
            GPU LOAD {spec.gpuLoadPercent}%
          </span>
        </div>
      </div>

      {/* Six synced engine telemetry rows */}
      <div className="mt-3.5 grid gap-x-5 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-[11px]">
              <span className="whitespace-nowrap tracking-[0.04em] text-[#9eb2a9]">
                {row.label}
              </span>
              <span className="whitespace-nowrap font-mono text-[10.5px] text-[#eef2ea] tabular-nums">
                {row.value}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden bg-[#07110e] ring-1 ring-[#eef2ea]/10">
              <div
                className={`h-full transition-all duration-300 ${
                  row.accent === "gold"
                    ? "bg-gradient-to-r from-[#8f7443] via-[#d6b779] to-[#f0d8a3]"
                    : "bg-gradient-to-r from-[#2c6b58] via-[#4fb596] to-[#74f5cc]"
                }`}
                style={{ width: `${row.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Live Three.js WebGL telemetry strip when opened in-game */}
      {showLiveRuntime && liveMetrics ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ea]/10 pt-3 font-mono text-[10.5px] text-[#8ea59b] tabular-nums">
          <span className="tracking-[0.16em] text-[#62f2c3] uppercase">Live Renderer</span>
          <div className="flex flex-wrap gap-3">
            <span>{liveMetrics.fps} FPS</span>
            <span>{liveMetrics.frameTimeMs.toFixed(1)} ms</span>
            <span>{liveMetrics.drawCalls} calls</span>
            <span>{liveMetrics.triangles.toLocaleString()} tris</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
