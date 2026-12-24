"use client";

import { useEffect, useState } from "react";
import { RenderPipelineBudgets } from "@/components/shell/RenderPipelineBudgets";
import { SettingsVisualStage } from "@/components/shell/SettingsVisualStage";
import { audioManager } from "@/game/audio/AudioManager";
import { QUALITY_PRESET_LIST } from "@/game/config/qualityPresets";
import { LIGHTING_MOOD_LIST } from "@/game/environment/lightingMoods";
import { useGameUIStore } from "@/stores/game-ui.store";

interface SettingsPanelProps {
  /** "page" renders the full 3-column Observatory Console; "modal" uses a compact 2-column frame. */
  variant?: "page" | "modal";
}

interface BrassSliderProps {
  label: string;
  sublabel?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  displayValue: string;
  accent?: "gold" | "emerald";
  onChange: (value: number) => void;
  onFocusSection: () => void;
}

function BrassSlider({
  label,
  sublabel,
  min,
  max,
  step,
  value,
  displayValue,
  accent = "gold",
  onChange,
  onFocusSection,
}: BrassSliderProps) {
  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const fillColor = accent === "gold" ? "#d6b779" : "#62f2c3";
  const trackStyle = {
    background: `linear-gradient(90deg, ${fillColor} 0%, ${fillColor} ${percent}%, rgba(238,242,234,0.11) ${percent}%, rgba(238,242,234,0.11) 100%)`,
  };

  return (
    <label className="block space-y-2" onMouseEnter={onFocusSection}>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <span className="text-xs font-medium tracking-[0.08em] text-[#dde7e2]">{label}</span>
          {sublabel ? <span className="ml-2 text-[11px] text-[#738a80]">{sublabel}</span> : null}
        </div>
        <span className="border border-[#d6b779]/25 bg-[#081210] px-2 py-0.5 font-mono text-[11px] text-[#e8d09a] tabular-nums">
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={trackStyle}
        onFocus={onFocusSection}
        onChange={(e) => onChange(Number(e.target.value))}
        className="etheria-slider"
      />
    </label>
  );
}

function SectionHeading({
  id,
  index,
  title,
  subtitle,
}: {
  id: string;
  index: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#d6b779]">{index}</span>
        <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#d6b779]/75" />
        <h2
          id={id}
          className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
        >
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-[#d6b779]/35 to-transparent"
        />
      </div>
      <p className="text-xs text-[#82998f]">{subtitle}</p>
    </div>
  );
}

const CONTROL_KEYCAPS: readonly { key: string; action: string }[] = [
  { key: "WASD", action: "Move" },
  { key: "SHIFT", action: "Sprint" },
  { key: "SPACE", action: "Jump" },
  { key: "E", action: "Interact" },
  { key: "J", action: "Journal" },
  { key: "M", action: "Map" },
  { key: "ESC", action: "Pause" },
];

export function SettingsPanel({ variant = "page" }: SettingsPanelProps) {
  const settings = useGameUIStore((state) => state.settings);
  const updateSettings = useGameUIStore((state) => state.updateSettings);
  const setQualityPreset = useGameUIStore((state) => state.setQualityPreset);
  const setReducedMotion = useGameUIStore((state) => state.setReducedMotion);
  const resetSettingsToDefault = useGameUIStore((state) => state.resetSettingsToDefault);
  const hydrateSettingsFromStorage = useGameUIStore((state) => state.hydrateSettingsFromStorage);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [focusedSection, setFocusedSection] = useState<string>("Visuals");
  const [resetFlash, setResetFlash] = useState(false);

  useEffect(() => {
    hydrateSettingsFromStorage();
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [hydrateSettingsFromStorage]);

  useEffect(() => {
    audioManager.syncSettings(settings);
  }, [settings]);

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleRestoreDefaults = () => {
    resetSettingsToDefault();
    setResetFlash(true);
    window.setTimeout(() => setResetFlash(false), 1200);
  };

  const scrollToSection = (sectionId: string, label: string) => {
    setFocusedSection(label);
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: settings.reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const navItems = [
    {
      id: "section-graphics",
      index: "01",
      label: "Visuals",
      status: settings.qualityPreset.toUpperCase(),
    },
    {
      id: "section-atmosphere",
      index: "02",
      label: "Atmosphere",
      status:
        settings.lightingMood === "morning"
          ? "MIST"
          : settings.lightingMood === "dusk"
            ? "DUSK"
            : "GLOW",
    },
    {
      id: "section-audio",
      index: "03",
      label: "Audio",
      status: `${Math.round(settings.masterVolume * 100)}%`,
    },
    {
      id: "section-camera",
      index: "04",
      label: "Camera",
      status: `${settings.cameraDistance.toFixed(1)}m`,
    },
    {
      id: "section-accessibility",
      index: "05",
      label: "Display",
      status: settings.reducedMotion ? "CALM" : "FULL",
    },
  ];

  const isPage = variant === "page";

  return (
    <div
      className={
        isPage
          ? "grid items-start gap-7 lg:grid-cols-[224px_minmax(0,1fr)_340px]"
          : "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_305px]"
      }
    >
      {/* Left Observatory Index Rail (Full Page Console) */}
      {isPage ? (
        <nav
          aria-label="Settings calibration sections"
          className="etheria-console-card hidden border border-[#d6b779]/22 p-4 lg:sticky lg:top-8 lg:block"
        >
          <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.28em] text-[#d6b779] uppercase">
            Calibration Index
          </p>
          <div className="mt-3 space-y-1.5">
            {navItems.map((item) => {
              const active = focusedSection === item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id, item.label)}
                  className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-[#d6b779]/60 bg-[#d6b779]/12 text-[#eef2ea]"
                      : "border-transparent bg-transparent text-[#8fa59b] hover:border-[#eef2ea]/14 hover:bg-[#0d1c18]/70 hover:text-[#eef2ea]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#d6b779]/80">{item.index}</span>
                    <span className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.14em] uppercase">
                      {item.label}
                    </span>
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-[9.5px] text-[#62f2c3]">
                    {item.status}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 border-t border-[#eef2ea]/10 pt-4">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="w-full cursor-pointer border border-[#eef2ea]/18 bg-[#081210] px-3 py-2 font-[family-name:var(--font-display)] text-[10px] tracking-[0.2em] text-[#b4c4bc] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
            >
              {resetFlash ? "Defaults Restored" : "Restore Defaults"}
            </button>
            <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#6b8278]">
              Auto-saved locally in browser storage. Changes apply live to The Nexus &amp; Verdant
              Hollow.
            </p>
          </div>
        </nav>
      ) : null}

      {/* Center Calibration Deck */}
      <div className="space-y-9">
        {/* 01 · Graphics Preset & Render Pipeline Budgets */}
        <section
          id="section-graphics"
          aria-labelledby="graphics-heading"
          onMouseEnter={() => setFocusedSection("Visuals")}
          className="scroll-mt-8 space-y-4"
        >
          <SectionHeading
            id="graphics-heading"
            index="01"
            title="Graphics Quality Preset"
            subtitle="Directly drives WebGL pixel ratio, shadow map resolution, terrain geometry, and instanced woodland budgets."
          />

          <div
            className="grid gap-3 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Graphics quality"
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
                    setFocusedSection("Visuals");
                    setQualityPreset(option.id);
                  }}
                  className={`relative cursor-pointer border px-4 py-4 text-left transition ${
                    active
                      ? "border-[#d6b779] bg-gradient-to-b from-[#d6b779]/18 to-[#0d1b17]/90 text-[#eef2ea] shadow-[0_0_24px_rgba(214,183,121,0.14)]"
                      : "border-[#eef2ea]/12 bg-[#0a1411]/75 text-[#9eb0a7] hover:border-[#d6b779]/40 hover:bg-[#0e1d18]/85"
                  }`}
                >
                  {active ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#d6b779]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-[#d6b779]"
                      />
                    </>
                  ) : null}

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-xs tracking-[0.24em] uppercase">
                      {option.label}
                    </span>
                    <span
                      className={`font-mono text-[9.5px] tracking-[0.14em] ${
                        active ? "text-[#d6b779]" : "text-[#6d8178]"
                      }`}
                    >
                      {option.shortTag}
                    </span>
                  </div>
                  <span className="mt-2 block text-[11.5px] leading-relaxed text-[#9eb0a7]">
                    {option.summary}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Synced Render Pipeline Budget Visualizer */}
          <RenderPipelineBudgets
            qualityPreset={settings.qualityPreset}
            showLiveRuntime={variant === "modal"}
          />
        </section>

        {/* 02 · Verdant Hollow Atmosphere */}
        <section
          id="section-atmosphere"
          aria-labelledby="mood-heading"
          onMouseEnter={() => setFocusedSection("Atmosphere")}
          className="scroll-mt-8 space-y-4"
        >
          <SectionHeading
            id="mood-heading"
            index="02"
            title="Verdant Hollow Atmosphere"
            subtitle="Select the celestial sky dome, directional sun angle, fog tint, and lantern luminance for Verdant Hollow."
          />

          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Lighting mood">
            {LIGHTING_MOOD_LIST.map((mood) => {
              const active = settings.lightingMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setFocusedSection("Atmosphere");
                    updateSettings({ lightingMood: mood.id });
                  }}
                  className={`group relative cursor-pointer overflow-hidden border text-left transition ${
                    active
                      ? "border-[#62f2c3] bg-[#0e201b]/90 text-[#eef2ea] shadow-[0_0_24px_rgba(98,242,195,0.14)]"
                      : "border-[#eef2ea]/12 bg-[#0a1411]/75 text-[#9eb0a7] hover:border-[#62f2c3]/40"
                  }`}
                >
                  {/* Real sky-gradient atmospheric swatch strip */}
                  <div
                    aria-hidden="true"
                    className="relative h-12 w-full border-b border-[#eef2ea]/12"
                    style={{
                      background: `linear-gradient(180deg, ${mood.skyTop} 0%, ${mood.skyMid} 58%, ${mood.skyHorizon} 100%)`,
                    }}
                  >
                    <span
                      className="absolute top-3 right-4 h-3.5 w-3.5 rounded-full"
                      style={{
                        backgroundColor: mood.sunColor,
                        boxShadow: `0 0 12px ${mood.sunColor}`,
                      }}
                    />
                    {mood.showStars ? (
                      <>
                        <span className="absolute top-2.5 left-4 h-1 w-1 rounded-full bg-[#dff8ff]/90" />
                        <span className="absolute top-5 left-10 h-0.5 w-0.5 rounded-full bg-[#dff8ff]/75" />
                        <span className="absolute top-3 left-16 h-1 w-1 rounded-full bg-[#dff8ff]/80" />
                      </>
                    ) : null}
                  </div>

                  <div className="px-4 py-3.5">
                    <span className="block font-[family-name:var(--font-display)] text-xs tracking-[0.2em] uppercase">
                      {mood.label}
                    </span>
                    <span className="mt-1.5 block text-[11.5px] leading-relaxed text-[#9eb0a7]">
                      {mood.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 03 · Audio Channels */}
        <section
          id="section-audio"
          aria-labelledby="audio-heading"
          onMouseEnter={() => setFocusedSection("Audio")}
          className="scroll-mt-8 space-y-4"
        >
          <SectionHeading
            id="audio-heading"
            index="03"
            title="Audio Channels"
            subtitle="Balance ETHERIA's synthesized ambient soundscape, forest acoustics, and discovery resonance."
          />

          <div className="etheria-console-card space-y-4 border border-[#eef2ea]/12 p-5">
            {(
              [
                {
                  key: "masterVolume",
                  label: "Master Volume",
                  sublabel: "Global output bus",
                  accent: "gold",
                },
                {
                  key: "musicVolume",
                  label: "Music Volume",
                  sublabel: "Harmonic pads & motifs",
                  accent: "emerald",
                },
                {
                  key: "ambienceVolume",
                  label: "Ambience Volume",
                  sublabel: "Wind, river & cavern air",
                  accent: "emerald",
                },
                {
                  key: "sfxVolume",
                  label: "Effects Volume",
                  sublabel: "Footsteps, shrines & chimes",
                  accent: "gold",
                },
              ] as const
            ).map((item) => (
              <BrassSlider
                key={item.key}
                label={item.label}
                sublabel={item.sublabel}
                min={0}
                max={1}
                step={0.05}
                value={settings[item.key]}
                displayValue={`${Math.round(settings[item.key] * 100)}%`}
                accent={item.accent}
                onFocusSection={() => setFocusedSection("Audio")}
                onChange={(val) => updateSettings({ [item.key]: val })}
              />
            ))}
          </div>
        </section>

        {/* 04 · Camera & Controls */}
        <section
          id="section-camera"
          aria-labelledby="camera-heading"
          onMouseEnter={() => setFocusedSection("Camera")}
          className="scroll-mt-8 space-y-4"
        >
          <SectionHeading
            id="camera-heading"
            index="04"
            title="Camera & Controls"
            subtitle="Tune third-person orbit responsiveness and follow distance; watch the live rig schematic update."
          />

          <div className="etheria-console-card space-y-5 border border-[#eef2ea]/12 p-5">
            <BrassSlider
              label="Mouse Sensitivity"
              sublabel="Orbit & look speed"
              min={0.3}
              max={2.2}
              step={0.1}
              value={settings.mouseSensitivity}
              displayValue={`${settings.mouseSensitivity.toFixed(1)}×`}
              accent="gold"
              onFocusSection={() => setFocusedSection("Camera")}
              onChange={(val) => updateSettings({ mouseSensitivity: val })}
            />

            <BrassSlider
              label="Default Camera Distance"
              sublabel="Centered follow radius"
              min={4.5}
              max={11}
              step={0.5}
              value={settings.cameraDistance}
              displayValue={`${settings.cameraDistance.toFixed(1)}m`}
              accent="emerald"
              onFocusSection={() => setFocusedSection("Camera")}
              onChange={(val) => updateSettings({ cameraDistance: val })}
            />

            {/* Engraved expedition keycap strip */}
            <div className="border-t border-[#eef2ea]/10 pt-4">
              <p className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.24em] text-[#8da399] uppercase">
                Expedition Keybindings
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CONTROL_KEYCAPS.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-2 border border-[#eef2ea]/12 bg-[#07110e] px-2.5 py-1.5 text-[11px]"
                  >
                    <kbd className="border border-[#d6b779]/40 bg-[#d6b779]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#ecd5a2]">
                      {item.key}
                    </kbd>
                    <span className="text-[#9eb0a7]">{item.action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 05 · Accessibility & Display */}
        <section
          id="section-accessibility"
          aria-labelledby="accessibility-heading"
          onMouseEnter={() => setFocusedSection("Display")}
          className="scroll-mt-8 space-y-4"
        >
          <SectionHeading
            id="accessibility-heading"
            index="05"
            title="Accessibility & Display"
            subtitle="Comfort switches, audio clue captions, and full-viewport exploration controls."
          />

          <div className="etheria-console-card divide-y divide-[#eef2ea]/10 border border-[#eef2ea]/12 px-5">
            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-[#eef2ea] uppercase">
                  Reduced Motion
                </p>
                <p className="mt-0.5 text-xs text-[#8fa59b]">
                  Softens camera interpolation, particle drift, and UI animations.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reducedMotion}
                onClick={() => {
                  setFocusedSection("Display");
                  setReducedMotion(!settings.reducedMotion);
                }}
                className={`flex shrink-0 cursor-pointer items-center gap-2.5 border px-3 py-1.5 text-[11px] tracking-[0.18em] uppercase transition ${
                  settings.reducedMotion
                    ? "border-[#d6b779] bg-[#d6b779]/16 text-[#eef2ea]"
                    : "border-[#eef2ea]/16 bg-[#081210] text-[#9eb0a7] hover:border-[#eef2ea]/35"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-4 w-7 items-center rounded-full border transition ${
                    settings.reducedMotion
                      ? "border-[#d6b779] bg-[#d6b779]/35"
                      : "border-[#eef2ea]/25 bg-[#0d1915]"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-transform ${
                      settings.reducedMotion
                        ? "translate-x-3.5 bg-[#f2d79c]"
                        : "translate-x-0.5 bg-[#7a8f85]"
                    }`}
                  />
                </span>
                <span>{settings.reducedMotion ? "Enabled" : "Off"}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-[#eef2ea] uppercase">
                  Audio Clue Captions
                </p>
                <p className="mt-0.5 text-xs text-[#8fa59b]">
                  Displays subtle text captions for creature calls, chimes, and shrine resonance.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.audioCaptions}
                onClick={() => {
                  setFocusedSection("Display");
                  updateSettings({ audioCaptions: !settings.audioCaptions });
                }}
                className={`flex shrink-0 cursor-pointer items-center gap-2.5 border px-3 py-1.5 text-[11px] tracking-[0.18em] uppercase transition ${
                  settings.audioCaptions
                    ? "border-[#62f2c3] bg-[#4b947a]/22 text-[#eef2ea]"
                    : "border-[#eef2ea]/16 bg-[#081210] text-[#9eb0a7] hover:border-[#eef2ea]/35"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-4 w-7 items-center rounded-full border transition ${
                    settings.audioCaptions
                      ? "border-[#62f2c3] bg-[#62f2c3]/30"
                      : "border-[#eef2ea]/25 bg-[#0d1915]"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-transform ${
                      settings.audioCaptions
                        ? "translate-x-3.5 bg-[#8cfce0]"
                        : "translate-x-0.5 bg-[#7a8f85]"
                    }`}
                  />
                </span>
                <span>{settings.audioCaptions ? "Enabled" : "Off"}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-[#eef2ea] uppercase">
                  Fullscreen Display
                </p>
                <p className="mt-0.5 text-xs text-[#8fa59b]">
                  Expand ETHERIA across your full desktop viewport.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="shrink-0 cursor-pointer border border-[#d6b779]/35 bg-[#081210] px-4 py-2 font-[family-name:var(--font-display)] text-[11px] tracking-[0.2em] text-[#e5cfa0] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/15 hover:text-[#eef2ea]"
              >
                {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              </button>
            </div>
          </div>

          {/* Mobile / modal Restore Defaults bar */}
          <div className={isPage ? "flex justify-end lg:hidden" : "flex justify-end"}>
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="cursor-pointer border border-[#eef2ea]/18 bg-[#081210] px-4 py-2 font-[family-name:var(--font-display)] text-[10px] tracking-[0.22em] text-[#b4c4bc] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
            >
              {resetFlash ? "Defaults Restored" : "Restore Defaults"}
            </button>
          </div>
        </section>
      </div>

      {/* Right Sticky Live Visual Stage */}
      <div className="order-first lg:sticky lg:top-8 lg:order-last">
        <SettingsVisualStage settings={settings} focusedSection={focusedSection} />
      </div>
    </div>
  );
}
