"use client";

import { useState } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import type { PlayerSettings } from "@/types/game";

interface SettingsVisualStageProps {
  settings: PlayerSettings;
  focusedSection: string;
}

const STAR_COORDS: readonly [number, number, number][] = [
  [28, 22, 1.2],
  [64, 34, 0.9],
  [104, 18, 1.3],
  [148, 29, 0.8],
  [192, 15, 1.1],
  [238, 26, 1.4],
  [276, 19, 0.9],
  [318, 30, 1.2],
  [340, 16, 0.8],
  [84, 52, 0.8],
  [214, 46, 0.9],
  [298, 48, 1.0],
];

export function SettingsVisualStage({ settings, focusedSection }: SettingsVisualStageProps) {
  const [chimePulse, setChimePulse] = useState(false);
  const mood = VERDANT_LIGHTING_MOODS[settings.lightingMood];
  const preset = QUALITY_PRESET_CONFIGS[settings.qualityPreset];

  // Position sun/moon orb harmoniously from mood.sunDirection
  const sunX = 180 + mood.sunDirection[0] * 115;
  const sunY = 104 - mood.sunDirection[1] * 68;
  const isEvening = settings.lightingMood !== "morning";
  const mistOpacity = 0.2 + (1 - preset.fogDistanceScale) * 0.42;

  // Camera rig schematic math (4.5m -> 11.0m mapped cleanly across x = 112..308)
  const distNorm = Math.min(1, Math.max(0, (settings.cameraDistance - 4.5) / (11.0 - 4.5)));
  const camX = 122 + distNorm * 184;
  const camY = 58 - distNorm * 14;
  // Mouse sensitivity (0.3x -> 2.2x) mapped to sweep cone height
  const sensNorm = Math.min(1, Math.max(0, (settings.mouseSensitivity - 0.3) / (2.2 - 0.3)));
  const sweepSpread = 12 + sensNorm * 24;

  const audioBars = [
    { label: "MST", level: settings.masterVolume, color: "#d6b779" },
    { label: "MUS", level: settings.masterVolume * settings.musicVolume, color: "#62f2c3" },
    { label: "AMB", level: settings.masterVolume * settings.ambienceVolume, color: "#4fb596" },
    { label: "SFX", level: settings.masterVolume * settings.sfxVolume, color: "#e8c882" },
  ];

  const handleAuditionChime = () => {
    audioManager.unlock();
    audioManager.syncSettings(settings);
    audioManager.playDiscovery();
    setChimePulse(true);
    window.setTimeout(() => setChimePulse(false), 650);
  };

  return (
    <aside
      aria-label="Live Observatory Calibration Preview"
      className="etheria-console-stage relative overflow-hidden border border-[#d6b779]/30 p-4 sm:p-5"
    >
      {/* Brass Observatory corner brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#d6b779]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#d6b779]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#d6b779]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-4 w-4 border-r-2 border-b-2 border-[#d6b779]/75"
      />

      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-[#eef2ea]/10 pb-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.3em] text-[#d6b779] uppercase">
            Astrolabe Viewport
          </p>
          <p className="mt-0.5 text-[11px] text-[#8da399]">Live calibration preview</p>
        </div>
        <span className="border border-[#62f2c3]/30 bg-[#0b1b17] px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#7bf2ce] uppercase">
          {focusedSection}
        </span>
      </div>

      {/* 1. Interactive Verdant Hollow Sky & Quality Diorama */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#9eb0a7] uppercase">
          <span>Verdant Hollow Horizon</span>
          <span className="text-[#d6b779]">{mood.label}</span>
        </div>

        <div className="relative mt-2 overflow-hidden border border-[#d6b779]/25 bg-[#060d0b]">
          <svg
            viewBox="0 0 360 186"
            className="block h-auto w-full"
            role="img"
            aria-label={`Live preview of Verdant Hollow in ${mood.label} atmosphere at ${preset.label} quality`}
          >
            <defs>
              <linearGradient id="etheria-preview-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={mood.skyTop} />
                <stop offset="56%" stopColor={mood.skyMid} />
                <stop offset="100%" stopColor={mood.skyHorizon} />
              </linearGradient>
              <radialGradient id="etheria-preview-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={mood.sunColor} stopOpacity="0.95" />
                <stop offset="40%" stopColor={mood.sunColor} stopOpacity="0.38" />
                <stop offset="100%" stopColor={mood.sunColor} stopOpacity="0" />
              </radialGradient>
              <linearGradient id="etheria-preview-mist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={mood.fogColor} stopOpacity="0" />
                <stop offset="100%" stopColor={mood.fogColor} stopOpacity={mistOpacity} />
              </linearGradient>
            </defs>

            {/* Sky dome */}
            <rect width="360" height="186" fill="url(#etheria-preview-sky)" />

            {/* Subtle astrolabe celestial ring watermark */}
            <circle
              cx="180"
              cy="94"
              r="72"
              fill="none"
              stroke="#eef2ea"
              strokeOpacity="0.08"
              strokeDasharray="3 5"
            />

            {/* Starfield when Twilight Glow is active */}
            {mood.showStars
              ? STAR_COORDS.map(([sx, sy, sr], idx) => (
                  <circle
                    key={`star-${idx}`}
                    cx={sx}
                    cy={sy}
                    r={sr}
                    fill="#dff8ff"
                    opacity={0.55 + (idx % 3) * 0.15}
                  />
                ))
              : null}

            {/* Sun / Moon celestial body */}
            <circle cx={sunX} cy={sunY} r="36" fill="url(#etheria-preview-sun)" />
            <circle cx={sunX} cy={sunY} r="9.5" fill={mood.sunColor} opacity="0.92" />

            {/* Diagonal light shafts */}
            <g opacity={mood.sunbeamOpacity * 3.1}>
              <polygon
                points={`${sunX - 18},0 ${sunX + 22},0 ${sunX - 68},186 ${sunX - 102},186`}
                fill={mood.sunbeamColor}
              />
              <polygon
                points={`${sunX + 34},0 ${sunX + 66},0 ${sunX - 12},186 ${sunX - 42},186`}
                fill={mood.sunbeamColor}
              />
            </g>

            {/* Distant mountain range */}
            <polygon
              points="0,126 52,88 106,112 162,78 228,108 286,84 360,116 360,186 0,186"
              fill={mood.fogColor}
              opacity="0.72"
            />

            {/* Mid-ground Silent Ridge Belltower & World Tree canopy silhouette */}
            <g fill="#122722" opacity="0.92">
              <polygon points="0,144 64,122 140,136 226,118 308,132 360,120 360,186 0,186" />
              {/* Belltower silhouette on eastern ridge */}
              <rect x="278" y="100" width="12" height="28" />
              <polygon points="274,101 284,86 294,101" />
              {/* Abandoned Hamlet gabled roof silhouette on western terrace */}
              <rect x="44" y="122" width="22" height="16" />
              <polygon points="40,123 55,109 70,123" />
            </g>

            {/* Warm hamlet lanterns & Mosslight Cave bioluminescence */}
            <circle
              cx="69"
              cy="134"
              r={isEvening ? 4.5 : 2.6}
              fill="#ffd478"
              opacity={isEvening ? 0.45 : 0.2}
            />
            <circle cx="69" cy="134" r="1.6" fill="#ffe6a3" />
            <circle
              cx="316"
              cy="144"
              r={isEvening ? 10 : 6}
              fill="#4ef2e0"
              opacity={isEvening ? 0.34 : 0.18}
            />
            <polygon points="311,148 316,136 321,148" fill="#7df8ec" opacity="0.9" />

            {/* Stylized flowing Verdant river ribbon */}
            <path
              d="M 88,162 Q 168,148 242,158 T 360,152 L 360,168 Q 252,175 166,166 T 82,174 Z"
              fill="#3ad0c0"
              opacity={isEvening ? 0.52 : 0.68}
            />

            {/* Foreground valley ground */}
            <polygon points="0,156 122,166 246,162 360,158 360,186 0,186" fill="#0d1e19" />

            {/* Quality-sensitive dynamic cast shadows */}
            {preset.shadowsEnabled ? (
              <g fill="#040a08" opacity="0.52">
                <ellipse cx="116" cy="168" rx="22" ry="4.5" />
                <ellipse cx="222" cy="166" rx="26" ry="5" />
              </g>
            ) : null}

            {/* Quality-sensitive instanced pine silhouettes */}
            <g fill="#163529">
              <polygon points="102,167 112,130 122,167" />
              <polygon points="206,166 218,124 230,166" />
              {preset.foliageDensityMultiplier >= 0.8 ? (
                <>
                  <polygon points="16,164 26,126 36,164" />
                  <polygon points="126,168 134,140 142,168" />
                  <polygon points="234,167 244,134 254,167" />
                </>
              ) : null}
              {preset.foliageDensityMultiplier >= 1.0 ? (
                <>
                  <polygon points="84,166 91,142 98,166" />
                  <polygon points="190,166 198,138 206,166" />
                  <polygon points="334,164 344,126 354,164" />
                </>
              ) : null}
            </g>

            {/* Atmospheric depth fog overlay */}
            <rect width="360" height="186" fill="url(#etheria-preview-mist)" />
          </svg>

          {/* Subtle status overlay chips inside diorama */}
          <div className="flex items-center justify-between border-t border-[#eef2ea]/10 bg-[#081210]/90 px-3 py-1.5 font-mono text-[10px] text-[#9eb2a9]">
            <span>
              {preset.label.toUpperCase()} · {preset.shadowsEnabled ? "SHADOWS ON" : "SHADOWS OFF"}
            </span>
            <span className={settings.reducedMotion ? "text-[#d6b779]" : "text-[#62f2c3]"}>
              {settings.reducedMotion ? "MOTION SOFTENED" : "MOTION LIVE"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Live Third-Person Camera Rig Schematic */}
      <div className="mt-4 border-t border-[#eef2ea]/10 pt-4">
        <div className="flex items-center justify-between text-[10px] tracking-[0.2em] text-[#9eb0a7] uppercase">
          <span>Camera Rig &amp; Sweep</span>
          <span className="font-mono text-[#d6b779] tabular-nums">
            {settings.cameraDistance.toFixed(1)}m · {settings.mouseSensitivity.toFixed(1)}×
          </span>
        </div>

        <div className="mt-2 border border-[#eef2ea]/10 bg-[#07110e] px-2 py-1.5">
          <svg
            viewBox="0 0 360 92"
            className="block h-auto w-full"
            role="img"
            aria-label={`Third-person camera schematic at ${settings.cameraDistance.toFixed(1)} meters and ${settings.mouseSensitivity.toFixed(1)}x sensitivity`}
          >
            {/* Horizon ground baseline */}
            <line x1="18" y1="74" x2="342" y2="74" stroke="#eef2ea" strokeOpacity="0.14" />
            {/* Distance rail ticks (4.5m -> 11m) */}
            <line
              x1="122"
              y1="58"
              x2="306"
              y2="44"
              stroke="#d6b779"
              strokeOpacity="0.3"
              strokeDasharray="3 4"
            />

            {/* Sensitivity sweep frustum cone */}
            <polygon
              points={`${camX},${camY} 54,${54 - sweepSpread} 54,${54 + sweepSpread}`}
              fill="#62f2c3"
              fillOpacity="0.11"
              stroke="#62f2c3"
              strokeOpacity="0.34"
              strokeWidth="0.9"
            />

            {/* Line of sight ray */}
            <line
              x1="54"
              y1="54"
              x2={camX}
              y2={camY}
              stroke="#d6b779"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />

            {/* Explorer anchor */}
            <circle cx="54" cy="48" r="5" fill="#d6b779" />
            <rect x="49" y="54" width="10" height="19" rx="2" fill="#4b947a" />
            <text
              x="54"
              y="86"
              textAnchor="middle"
              fill="#7d9288"
              fontSize="8"
              fontFamily="monospace"
            >
              TRAVELER
            </text>

            {/* Orbiting camera rig node */}
            <g transform={`translate(${camX}, ${camY})`}>
              <circle r="11" fill="#0d211c" stroke="#d6b779" strokeWidth="1.2" />
              <polygon points="-5,-3 3,-5 3,5 -5,3" fill="#62f2c3" />
              <circle cx="5" cy="0" r="2.2" fill="#d6b779" />
            </g>
            <text
              x={camX}
              y="86"
              textAnchor="middle"
              fill="#d6b779"
              fontSize="8.5"
              fontFamily="monospace"
            >
              {settings.cameraDistance.toFixed(1)}m
            </text>
          </svg>
        </div>
      </div>

      {/* 3. Live Audio Harmonic Mix Meter & Chime Test */}
      <div className="mt-4 border-t border-[#eef2ea]/10 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] tracking-[0.2em] text-[#9eb0a7] uppercase">
            Audio Harmonic Mix
          </span>
          <button
            type="button"
            onClick={handleAuditionChime}
            className={`cursor-pointer border px-2.5 py-1 font-[family-name:var(--font-display)] text-[10px] tracking-[0.2em] uppercase transition ${
              chimePulse
                ? "border-[#62f2c3] bg-[#62f2c3]/20 text-[#eef2ea]"
                : "border-[#d6b779]/35 bg-[#d6b779]/8 text-[#e5cfa0] hover:border-[#d6b779] hover:bg-[#d6b779]/18"
            }`}
          >
            {chimePulse ? "Resonating..." : "Test Chime"}
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {audioBars.map((bar) => (
            <div key={bar.label} className="flex items-center gap-2.5">
              <span className="w-8 font-mono text-[10px] text-[#7d9288]">{bar.label}</span>
              <div className="grid flex-1 grid-cols-12 gap-1">
                {Array.from({ length: 12 }).map((_, segIdx) => {
                  const active = (segIdx + 1) / 12 <= bar.level + 0.02 && bar.level > 0.01;
                  return (
                    <span
                      key={segIdx}
                      className="h-2 transition-opacity duration-200"
                      style={{
                        backgroundColor: active ? bar.color : "rgba(238,242,234,0.08)",
                        opacity: active ? 0.55 + (segIdx / 12) * 0.45 : 1,
                      }}
                    />
                  );
                })}
              </div>
              <span className="w-8 text-right font-mono text-[10px] text-[#b4c4bc] tabular-nums">
                {Math.round(bar.level * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
