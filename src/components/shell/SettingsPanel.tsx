"use client";

import { useCallback, useEffect, useState } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { QUALITY_PRESET_CONFIGS, QUALITY_PRESET_LIST } from "@/game/config/qualityPresets";
import { LIGHTING_MOOD_LIST, VERDANT_LIGHTING_MOODS } from "@/game/environment/lightingMoods";
import { runtimeMetricsRef, type RuntimeDebugMetrics } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";

export type SettingsTabId = "display" | "audio" | "controls" | "engine";

const TABS: readonly { id: SettingsTabId; label: string }[] = [
  { id: "display", label: "Display" },
  { id: "audio", label: "Audio" },
  { id: "controls", label: "Controls" },
  { id: "engine", label: "Engine" },
];

const TAB_DEFAULT_HINT: Record<SettingsTabId, { row: string; hint: string }> = {
  display: {
    row: "quality",
    hint: "Adjusts rendering resolution, shadow maps, terrain mesh detail, and forest foliage density.",
  },
  audio: {
    row: "masterVolume",
    hint: "Controls overall output volume across all music, environment, and effect channels.",
  },
  controls: {
    row: "sensitivity",
    hint: "Adjusts camera look speed while orbiting around your traveler.",
  },
  engine: {
    row: "engine",
    hint: "Live WebGL rendering parameters synced directly from your active Graphics Quality preset.",
  },
};

const KEYBINDINGS: readonly { action: string; keys: string }[] = [
  { action: "Move", keys: "W A S D" },
  { action: "Look / Orbit Camera", keys: "Mouse" },
  { action: "Camera Zoom", keys: "Scroll Wheel" },
  { action: "Sprint", keys: "Shift" },
  { action: "Jump", keys: "Space" },
  { action: "Interact / Speak", keys: "E" },
  { action: "Field Journal", keys: "J" },
  { action: "Region Map", keys: "M" },
  { action: "Pause / Close", keys: "Esc" },
];

interface SettingsPanelProps {
  /** "page" is used on /settings; "modal" is used inside the in-game Pause Menu. */
  variant?: "page" | "modal";
  /** Optional Back handler invoked by footer Back button or Esc shortcut. */
  onBack?: () => void;
}

function SettingRow({
  label,
  active,
  onFocusInfo,
  children,
}: {
  label: string;
  active: boolean;
  onFocusInfo: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      onMouseEnter={onFocusInfo}
      onFocus={onFocusInfo}
      className={`group relative flex flex-col justify-between gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center ${
        active ? "bg-[#eef2ea]/[0.045]" : "hover:bg-[#eef2ea]/[0.03]"
      }`}
    >
      {/* Classic game-menu active left accent bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-2 left-0 w-0.5 transition-opacity ${
          active ? "bg-[#d6b779] opacity-100" : "bg-[#d6b779]/50 opacity-0 group-hover:opacity-60"
        }`}
      />
      <span className="text-[14.5px] font-normal tracking-[0.03em] text-[#e7efe9]">{label}</span>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

function GameSlider({
  ariaLabel,
  min,
  max,
  step,
  value,
  displayValue,
  onChange,
}: {
  ariaLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  displayValue: string;
  onChange: (value: number) => void;
}) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const trackBg = `linear-gradient(90deg, #d6b779 0%, #d6b779 ${pct}%, rgba(238,242,234,0.16) ${pct}%, rgba(238,242,234,0.16) 100%)`;

  return (
    <div className="flex w-full items-center gap-4 sm:w-64">
      <input
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ background: trackBg }}
        onChange={(e) => onChange(Number(e.target.value))}
        className="etheria-game-slider flex-1"
      />
      <span className="w-12 text-right font-mono text-xs text-[#e5cfa0] tabular-nums">
        {displayValue}
      </span>
    </div>
  );
}

function GameSwitch({
  ariaLabel,
  checked,
  onToggle,
}: {
  ariaLabel: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={checked}
      onClick={onToggle}
      className="flex cursor-pointer items-center gap-3 focus:outline-none"
    >
      <span
        className={`text-xs tracking-[0.14em] uppercase transition-colors ${
          checked ? "text-[#eef2ea]" : "text-[#7d9188]"
        }`}
      >
        {checked ? "On" : "Off"}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-10 items-center rounded-full border transition-colors ${
          checked ? "border-[#d6b779]/80 bg-[#d6b779]/25" : "border-[#eef2ea]/20 bg-[#0a1311]"
        }`}
      >
        <span
          className={`h-3.5 w-3.5 rounded-full transition-transform ${
            checked
              ? "translate-x-5 bg-[#f2daa4] shadow-[0_0_8px_rgba(214,183,121,0.7)]"
              : "translate-x-0.5 bg-[#7f938a]"
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsPanel({ variant = "page", onBack }: SettingsPanelProps) {
  const settings = useGameUIStore((state) => state.settings);
  const updateSettings = useGameUIStore((state) => state.updateSettings);
  const setQualityPreset = useGameUIStore((state) => state.setQualityPreset);
  const setReducedMotion = useGameUIStore((state) => state.setReducedMotion);
  const resetSettingsToDefault = useGameUIStore((state) => state.resetSettingsToDefault);
  const hydrateSettingsFromStorage = useGameUIStore((state) => state.hydrateSettingsFromStorage);

  const [activeTab, setActiveTab] = useState<SettingsTabId>("display");
  const [focusedRow, setFocusedRow] = useState<string>("quality");
  const [hintText, setHintText] = useState<string>(
    "Adjusts rendering resolution, shadow maps, terrain mesh detail, and forest foliage density.",
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savedToast, setSavedToast] = useState<"idle" | "reset" | "chime">("idle");
  const [liveMetrics, setLiveMetrics] = useState<RuntimeDebugMetrics | null>(null);

  useEffect(() => {
    hydrateSettingsFromStorage();
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [hydrateSettingsFromStorage]);

  useEffect(() => {
    audioManager.syncSettings(settings);
  }, [settings]);

  // Poll live Three.js metrics only when viewing the Engine tab inside /play
  useEffect(() => {
    if (variant !== "modal" || activeTab !== "engine") return;
    const sync = () => setLiveMetrics({ ...runtimeMetricsRef });
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [variant, activeTab]);

  const selectTab = useCallback((nextTab: SettingsTabId) => {
    setActiveTab(nextTab);
    setFocusedRow(TAB_DEFAULT_HINT[nextTab].row);
    setHintText(TAB_DEFAULT_HINT[nextTab].hint);
  }, []);

  const handleReset = useCallback(() => {
    resetSettingsToDefault();
    setSavedToast("reset");
    window.setTimeout(() => setSavedToast("idle"), 1400);
  }, [resetSettingsToDefault]);

  // Classic game keyboard shortcuts: Q/E switch tabs, R resets defaults
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.target instanceof HTMLInputElement && e.target.type === "range") {
        // Keep Arrow keys for sliders, allow Q/E/R/Esc
        if (!["KeyQ", "KeyE", "KeyR", "Escape"].includes(e.code)) return;
      }

      if (e.code === "KeyQ" || e.code === "KeyE") {
        e.preventDefault();
        const idx = TABS.findIndex((t) => t.id === activeTab);
        const nextIdx =
          e.code === "KeyE" ? (idx + 1) % TABS.length : (idx - 1 + TABS.length) % TABS.length;
        selectTab(TABS[nextIdx]!.id);
      } else if (e.code === "KeyR") {
        e.preventDefault();
        handleReset();
      } else if (e.code === "Escape" && variant === "page" && onBack) {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, handleReset, onBack, selectTab, variant]);

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleTestSound = () => {
    audioManager.unlock();
    audioManager.syncSettings(settings);
    audioManager.playDiscovery();
    setSavedToast("chime");
    window.setTimeout(() => setSavedToast("idle"), 900);
  };

  const spec = QUALITY_PRESET_CONFIGS[settings.qualityPreset];
  const mood = VERDANT_LIGHTING_MOODS[settings.lightingMood];

  return (
    <div className="flex w-full flex-col">
      {/* Classic Game Horizontal Tab Header (Zelda / Ori / BG3 style) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eef2ea]/12 pb-4">
        <div className="flex items-center gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-[0.22em] text-[#eef2ea] uppercase">
            Options
          </h1>
        </div>

        <nav aria-label="Settings categories" className="flex items-center gap-1 sm:gap-2">
          <span
            aria-hidden="true"
            className="mr-1 hidden border border-[#eef2ea]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#7c9087] sm:inline-block"
          >
            Q
          </span>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(tab.id)}
                className={`relative cursor-pointer px-3.5 py-2 font-[family-name:var(--font-display)] text-xs tracking-[0.2em] uppercase transition-colors ${
                  active ? "text-[#eef2ea]" : "text-[#80958b] hover:text-[#cbd8d1]"
                }`}
              >
                {tab.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-[17px] h-[2px] bg-[#d6b779] shadow-[0_0_10px_rgba(214,183,121,0.65)]"
                  />
                ) : null}
              </button>
            );
          })}
          <span
            aria-hidden="true"
            className="ml-1 hidden border border-[#eef2ea]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#7c9087] sm:inline-block"
          >
            E
          </span>
        </nav>
      </div>

      {/* Main Content Pane — Crisp Borderless Horizontal Game Rows */}
      <div className="min-h-[340px] divide-y divide-[#eef2ea]/[0.07] py-3">
        {activeTab === "display" ? (
          <>
            <SettingRow
              label="Graphics Quality"
              active={focusedRow === "quality"}
              onFocusInfo={() => {
                setFocusedRow("quality");
                setHintText(
                  `${spec.label}: ${spec.summary} (${spec.dprRange[1].toFixed(2)}× DPR, ${
                    spec.shadowsEnabled ? `${spec.shadowMapSize}² shadows` : "shadows off"
                  }, ${Math.round(spec.foliageDensityMultiplier * 100)}% foliage).`,
                );
              }}
            >
              <div
                role="radiogroup"
                aria-label="Graphics quality"
                className="inline-flex border border-[#eef2ea]/14 bg-[#070f0d]/85 p-0.5"
              >
                {QUALITY_PRESET_LIST.map((option) => {
                  const active = settings.qualityPreset === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setQualityPreset(option.id);
                        setHintText(
                          `${option.label}: ${option.summary} (${option.dprRange[1].toFixed(2)}× DPR, ${
                            option.shadowsEnabled
                              ? `${option.shadowMapSize}² shadows`
                              : "shadows off"
                          }).`,
                        );
                      }}
                      className={`cursor-pointer px-4 py-1.5 text-xs tracking-[0.14em] uppercase transition-colors ${
                        active
                          ? "bg-[#d6b779]/22 text-[#f4e4bd] shadow-[inset_0_0_0_1px_rgba(214,183,121,0.65)]"
                          : "text-[#8ea399] hover:text-[#eef2ea]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </SettingRow>

            <SettingRow
              label="Forest Atmosphere"
              active={focusedRow === "mood"}
              onFocusInfo={() => {
                setFocusedRow("mood");
                setHintText(`${mood.label}: ${mood.description}`);
              }}
            >
              <div
                role="radiogroup"
                aria-label="Lighting mood"
                className="inline-flex flex-wrap border border-[#eef2ea]/14 bg-[#070f0d]/85 p-0.5"
              >
                {LIGHTING_MOOD_LIST.map((m) => {
                  const active = settings.lightingMood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        updateSettings({ lightingMood: m.id });
                        setHintText(`${m.label}: ${m.description}`);
                      }}
                      className={`flex cursor-pointer items-center gap-2 px-3 py-1.5 text-xs tracking-[0.1em] transition-colors ${
                        active
                          ? "bg-[#4b947a]/28 text-[#eef2ea] shadow-[inset_0_0_0_1px_rgba(98,242,195,0.6)]"
                          : "text-[#8ea399] hover:text-[#eef2ea]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: m.sunColor,
                          boxShadow: active ? `0 0 8px ${m.sunColor}` : "none",
                        }}
                      />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </SettingRow>

            <SettingRow
              label="Reduced Motion"
              active={focusedRow === "motion"}
              onFocusInfo={() => {
                setFocusedRow("motion");
                setHintText(
                  "Softens camera interpolation, floating particle drift, and interface transitions.",
                );
              }}
            >
              <GameSwitch
                ariaLabel="Reduced Motion"
                checked={settings.reducedMotion}
                onToggle={() => setReducedMotion(!settings.reducedMotion)}
              />
            </SettingRow>

            <SettingRow
              label="Audio Clue Captions"
              active={focusedRow === "captions"}
              onFocusInfo={() => {
                setFocusedRow("captions");
                setHintText(
                  "Shows brief on-screen captions for creature calls, shrine resonance, and ambient chimes.",
                );
              }}
            >
              <GameSwitch
                ariaLabel="Audio Clue Captions"
                checked={settings.audioCaptions}
                onToggle={() => updateSettings({ audioCaptions: !settings.audioCaptions })}
              />
            </SettingRow>

            <SettingRow
              label="Fullscreen Mode"
              active={focusedRow === "fullscreen"}
              onFocusInfo={() => {
                setFocusedRow("fullscreen");
                setHintText("Expand ETHERIA across your full desktop display.");
              }}
            >
              <button
                type="button"
                onClick={toggleFullscreen}
                className="cursor-pointer border border-[#eef2ea]/20 bg-[#081210]/80 px-4 py-1.5 text-xs tracking-[0.16em] text-[#dce7e1] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
              >
                {isFullscreen ? "Windowed" : "Fullscreen"}
              </button>
            </SettingRow>
          </>
        ) : null}

        {activeTab === "audio" ? (
          <>
            {(
              [
                {
                  key: "masterVolume",
                  label: "Master Volume",
                  hint: "Controls overall output volume across all music, environment, and effect channels.",
                },
                {
                  key: "musicVolume",
                  label: "Music",
                  hint: "Ambient sanctuary pads and Verdant Hollow harmonic motifs.",
                },
                {
                  key: "ambienceVolume",
                  label: "Environment Ambience",
                  hint: "Forest breeze, flowing river current, and cavern acoustics.",
                },
                {
                  key: "sfxVolume",
                  label: "Sound Effects",
                  hint: "Footsteps, creature chimes, shrine awakening, and portal transitions.",
                },
              ] as const
            ).map((item) => (
              <SettingRow
                key={item.key}
                label={item.label}
                active={focusedRow === item.key}
                onFocusInfo={() => {
                  setFocusedRow(item.key);
                  setHintText(item.hint);
                }}
              >
                <GameSlider
                  ariaLabel={item.label}
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings[item.key]}
                  displayValue={`${Math.round(settings[item.key] * 100)}%`}
                  onChange={(val) => updateSettings({ [item.key]: val })}
                />
              </SettingRow>
            ))}

            <SettingRow
              label="Audio Preview"
              active={focusedRow === "soundtest"}
              onFocusInfo={() => {
                setFocusedRow("soundtest");
                setHintText("Play a harmonic discovery chime to audition your current volume mix.");
              }}
            >
              <button
                type="button"
                onClick={handleTestSound}
                className="cursor-pointer border border-[#d6b779]/45 bg-[#d6b779]/10 px-4 py-1.5 text-xs tracking-[0.16em] text-[#ecd8a8] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/20"
              >
                {savedToast === "chime" ? "Playing..." : "Test Sound"}
              </button>
            </SettingRow>
          </>
        ) : null}

        {activeTab === "controls" ? (
          <>
            <SettingRow
              label="Mouse Sensitivity"
              active={focusedRow === "sensitivity"}
              onFocusInfo={() => {
                setFocusedRow("sensitivity");
                setHintText("Adjusts camera look speed while orbiting around your traveler.");
              }}
            >
              <GameSlider
                ariaLabel="Mouse Sensitivity"
                min={0.3}
                max={2.2}
                step={0.1}
                value={settings.mouseSensitivity}
                displayValue={`${settings.mouseSensitivity.toFixed(1)}×`}
                onChange={(val) => updateSettings({ mouseSensitivity: val })}
              />
            </SettingRow>

            <SettingRow
              label="Camera Distance"
              active={focusedRow === "distance"}
              onFocusInfo={() => {
                setFocusedRow("distance");
                setHintText(
                  "Default third-person follow distance (you can also zoom live with the scroll wheel).",
                );
              }}
            >
              <GameSlider
                ariaLabel="Camera Distance"
                min={4.5}
                max={11}
                step={0.5}
                value={settings.cameraDistance}
                displayValue={`${settings.cameraDistance.toFixed(1)} m`}
                onChange={(val) => updateSettings({ cameraDistance: val })}
              />
            </SettingRow>

            <div className="px-5 pt-4 pb-2">
              <p className="mb-3 font-[family-name:var(--font-display)] text-[11px] tracking-[0.22em] text-[#8da299] uppercase">
                Keybindings
              </p>
              <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {KEYBINDINGS.map((kb) => (
                  <div
                    key={kb.action}
                    className="flex items-center justify-between border-b border-[#eef2ea]/[0.06] py-1.5 text-xs"
                  >
                    <span className="text-[#a8bab1]">{kb.action}</span>
                    <kbd className="border border-[#eef2ea]/18 bg-[#081210] px-2 py-0.5 font-mono text-[11px] text-[#e8d29e]">
                      {kb.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}

        {activeTab === "engine" ? (
          <div className="px-5 py-3">
            <div className="grid gap-x-10 divide-y divide-[#eef2ea]/[0.07] sm:grid-cols-2 sm:divide-y-0">
              {(
                [
                  ["Active Quality Preset", `${spec.label} (${spec.targetHardware})`],
                  [
                    "Pixel Ratio (DPR)",
                    `${spec.dprRange[0].toFixed(2)}× – ${spec.dprRange[1].toFixed(2)}×`,
                  ],
                  [
                    "Shadow Map",
                    spec.shadowsEnabled ? `${spec.shadowMapSize}² Texel-Snapped PCF` : "Disabled",
                  ],
                  ["Anti-Aliasing", spec.antialias ? "WebGL MSAA" : "Off"],
                  [
                    "Terrain Grid",
                    `${spec.terrainSegments.verdant}×${spec.terrainSegments.verdant} Verdant · ${spec.terrainSegments.nexus}² Nexus`,
                  ],
                  [
                    "Instanced Foliage",
                    `${Math.round(spec.foliageDensityMultiplier * 100)}% (${spec.foliageAttemptBudget} scatter slots)`,
                  ],
                  [
                    "Horizon Draw Fog",
                    `${Math.round(spec.fogDistanceScale * 100)}% (${Math.round(125 * spec.fogDistanceScale)}m Verdant)`,
                  ],
                  ["Atmosphere Profile", mood.label],
                ] as const
              ).map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-baseline justify-between gap-4 border-b border-[#eef2ea]/[0.07] py-3 text-xs"
                >
                  <span className="text-[#8ea399]">{k}</span>
                  <span className="text-right font-mono text-[#eef2ea] tabular-nums">{v}</span>
                </div>
              ))}
            </div>

            {variant === "modal" && liveMetrics ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2ea]/10 pt-3 font-mono text-[11px] text-[#8ea59b] tabular-nums">
                <span className="tracking-[0.14em] text-[#62f2c3] uppercase">Live Renderer</span>
                <div className="flex flex-wrap gap-4">
                  <span>{liveMetrics.fps} FPS</span>
                  <span>{liveMetrics.frameTimeMs.toFixed(1)} ms</span>
                  <span>{liveMetrics.drawCalls} draw calls</span>
                  <span>{liveMetrics.triangles.toLocaleString()} triangles</span>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Contextual Description Strip (Classic Elden Ring / Zelda / Ori bottom tooltip) */}
      <div className="flex items-center gap-3 border-t border-[#eef2ea]/12 bg-[#050b09]/55 px-5 py-3">
        <span
          aria-hidden="true"
          className="h-2 w-2 shrink-0 rounded-full"
          style={{
            background: `linear-gradient(135deg, ${mood.skyHorizon}, ${mood.sunColor})`,
          }}
        />
        <p className="text-xs leading-relaxed text-[#a8bab1]">{hintText}</p>
      </div>

      {/* Authentic Game Bottom Action / Hotkey Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-2 text-[#cbd8d1] transition hover:text-[#eef2ea]"
            >
              <kbd className="border border-[#eef2ea]/22 bg-[#081210] px-1.5 py-0.5 font-mono text-[10px] text-[#d6b779]">
                ESC
              </kbd>
              <span className="tracking-[0.14em] uppercase">Back</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleReset}
            className="flex cursor-pointer items-center gap-2 text-[#9eb0a7] transition hover:text-[#eef2ea]"
          >
            <kbd className="border border-[#eef2ea]/22 bg-[#081210] px-1.5 py-0.5 font-mono text-[10px] text-[#d6b779]">
              R
            </kbd>
            <span className="tracking-[0.14em] uppercase">
              {savedToast === "reset" ? "Defaults Restored" : "Restore Defaults"}
            </span>
          </button>
        </div>

        <span className="font-mono text-[10.5px] tracking-[0.12em] text-[#6d8278] uppercase">
          Changes saved automatically
        </span>
      </div>
    </div>
  );
}
