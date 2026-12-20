"use client";

import { useEffect, useState } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { LIGHTING_MOOD_LIST } from "@/game/environment/lightingMoods";
import { useGameUIStore } from "@/stores/game-ui.store";
import type { QualityPreset } from "@/types/game";

const QUALITY_OPTIONS: { value: QualityPreset; label: string; detail: string }[] = [
  { value: "low", label: "Low", detail: "Reduced pixel ratio, shadows off, light foliage." },
  { value: "medium", label: "Medium", detail: "Balanced rendering for standard desktop GPUs." },
  { value: "high", label: "High", detail: "High-res shadows, full foliage density, sharp DPR." },
];

export function SettingsPanel() {
  const settings = useGameUIStore((state) => state.settings);
  const updateSettings = useGameUIStore((state) => state.updateSettings);
  const setQualityPreset = useGameUIStore((state) => state.setQualityPreset);
  const setReducedMotion = useGameUIStore((state) => state.setReducedMotion);
  const hydrateSettingsFromStorage = useGameUIStore((state) => state.hydrateSettingsFromStorage);
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  return (
    <div className="space-y-8">
      {/* Graphics Preset */}
      <section aria-labelledby="graphics-heading" className="space-y-4">
        <div>
          <h2
            id="graphics-heading"
            className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
          >
            Graphics Quality Preset
          </h2>
          <p className="mt-1 text-xs text-[#7d9288]">
            Controls resolution scaling, shadow maps, foliage instancing density, and draw distance.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Graphics quality">
          {QUALITY_OPTIONS.map((option) => {
            const active = settings.qualityPreset === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setQualityPreset(option.value)}
                className={`cursor-pointer border px-4 py-4 text-left transition ${
                  active
                    ? "border-[#d6b779] bg-[#d6b779]/14 text-[#eef2ea]"
                    : "border-[#eef2ea]/12 bg-[#0b1512]/60 text-[#9eb0a7] hover:border-[#eef2ea]/30"
                }`}
              >
                <span className="block font-[family-name:var(--font-display)] text-xs tracking-[0.24em] uppercase">
                  {option.label}
                </span>
                <span className="mt-2 block text-xs leading-relaxed text-[#9eb0a7]">
                  {option.detail}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Forest Lighting Mood */}
      <section
        aria-labelledby="mood-heading"
        className="space-y-4 border-t border-[#eef2ea]/10 pt-6"
      >
        <div>
          <h2
            id="mood-heading"
            className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
          >
            Verdant Hollow Atmosphere
          </h2>
          <p className="mt-1 text-xs text-[#7d9288]">
            Choose the lighting mood for exploring Verdant Hollow.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Lighting mood">
          {LIGHTING_MOOD_LIST.map((mood) => {
            const active = settings.lightingMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateSettings({ lightingMood: mood.id })}
                className={`cursor-pointer border px-4 py-3.5 text-left transition ${
                  active
                    ? "border-[#62f2c3] bg-[#4b947a]/20 text-[#eef2ea]"
                    : "border-[#eef2ea]/12 bg-[#0b1512]/60 text-[#9eb0a7] hover:border-[#eef2ea]/30"
                }`}
              >
                <span className="block font-[family-name:var(--font-display)] text-xs tracking-[0.2em] uppercase">
                  {mood.label}
                </span>
                <span className="mt-1.5 block text-xs leading-relaxed text-[#9eb0a7]">
                  {mood.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Audio Mix */}
      <section
        aria-labelledby="audio-heading"
        className="space-y-4 border-t border-[#eef2ea]/10 pt-6"
      >
        <h2
          id="audio-heading"
          className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
        >
          Audio Channels
        </h2>

        {(
          [
            { key: "masterVolume", label: "Master Volume" },
            { key: "musicVolume", label: "Music Volume" },
            { key: "ambienceVolume", label: "Ambience Volume" },
            { key: "sfxVolume", label: "Effects Volume" },
          ] as const
        ).map((item) => (
          <label key={item.key} className="block space-y-1.5">
            <div className="flex justify-between text-xs text-[#b4c4bc]">
              <span>{item.label}</span>
              <span className="text-[#d6b779]">{Math.round(settings[item.key] * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings[item.key]}
              onChange={(e) => updateSettings({ [item.key]: Number(e.target.value) })}
              className="w-full accent-[#d6b779]"
            />
          </label>
        ))}
      </section>

      {/* Camera & Controls */}
      <section
        aria-labelledby="camera-heading"
        className="space-y-4 border-t border-[#eef2ea]/10 pt-6"
      >
        <h2
          id="camera-heading"
          className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
        >
          Camera &amp; Controls
        </h2>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs text-[#b4c4bc]">
            <span>Mouse Sensitivity</span>
            <span className="text-[#d6b779]">{settings.mouseSensitivity.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={2.2}
            step={0.1}
            value={settings.mouseSensitivity}
            onChange={(e) => updateSettings({ mouseSensitivity: Number(e.target.value) })}
            className="w-full accent-[#d6b779]"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs text-[#b4c4bc]">
            <span>Default Camera Distance</span>
            <span className="text-[#d6b779]">{settings.cameraDistance.toFixed(1)}m</span>
          </div>
          <input
            type="range"
            min={4.5}
            max={11}
            step={0.5}
            value={settings.cameraDistance}
            onChange={(e) => updateSettings({ cameraDistance: Number(e.target.value) })}
            className="w-full accent-[#d6b779]"
          />
        </label>
      </section>

      {/* Accessibility & Display */}
      <section
        aria-labelledby="accessibility-heading"
        className="space-y-5 border-t border-[#eef2ea]/10 pt-6"
      >
        <h2
          id="accessibility-heading"
          className="font-[family-name:var(--font-display)] text-sm tracking-[0.24em] text-[#eef2ea] uppercase"
        >
          Accessibility &amp; Display
        </h2>

        <div className="flex items-center justify-between">
          <div className="pr-6">
            <p className="text-xs tracking-[0.16em] text-[#eef2ea] uppercase">Reduced Motion</p>
            <p className="mt-0.5 text-xs text-[#9eb0a7]">
              Softens camera interpolation, particle drift, and UI animations.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.reducedMotion}
            onClick={() => setReducedMotion(!settings.reducedMotion)}
            className={`cursor-pointer border px-4 py-2 text-xs tracking-[0.2em] uppercase transition ${
              settings.reducedMotion
                ? "border-[#d6b779] bg-[#d6b779]/15 text-[#eef2ea]"
                : "border-[#eef2ea]/15 text-[#9eb0a7] hover:border-[#eef2ea]/35"
            }`}
          >
            {settings.reducedMotion ? "Enabled" : "Off"}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="pr-6">
            <p className="text-xs tracking-[0.16em] text-[#eef2ea] uppercase">
              Audio Clue Captions
            </p>
            <p className="mt-0.5 text-xs text-[#9eb0a7]">
              Displays subtle text captions for creature calls, chimes, and shrine resonance.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.audioCaptions}
            onClick={() => updateSettings({ audioCaptions: !settings.audioCaptions })}
            className={`cursor-pointer border px-4 py-2 text-xs tracking-[0.2em] uppercase transition ${
              settings.audioCaptions
                ? "border-[#62f2c3] bg-[#62f2c3]/12 text-[#eef2ea]"
                : "border-[#eef2ea]/15 text-[#9eb0a7] hover:border-[#eef2ea]/35"
            }`}
          >
            {settings.audioCaptions ? "Enabled" : "Off"}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="pr-6">
            <p className="text-xs tracking-[0.16em] text-[#eef2ea] uppercase">Fullscreen Display</p>
            <p className="mt-0.5 text-xs text-[#9eb0a7]">
              Expand ETHERIA across your full desktop viewport.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="cursor-pointer border border-[#eef2ea]/20 px-4 py-2 text-xs tracking-[0.2em] text-[#d5e0da] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
          >
            {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          </button>
        </div>
      </section>
    </div>
  );
}
