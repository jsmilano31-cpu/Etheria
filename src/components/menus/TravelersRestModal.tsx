"use client";

import { AVATAR_OPTIONS } from "@/game/assets/assetCatalog";
import { OUTFIT_THEMES } from "@/game/character/outfitThemes";
import { LIGHTING_MOOD_LIST } from "@/game/environment/lightingMoods";
import { useGameUIStore } from "@/stores/game-ui.store";

export function TravelersRestModal() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const avatarKey = useGameUIStore((state) => state.settings.avatarKey);
  const lightingMood = useGameUIStore((state) => state.settings.lightingMood);
  const updateSettings = useGameUIStore((state) => state.updateSettings);
  const setActiveModal = useGameUIStore((state) => state.setActiveModal);
  const closeModal = useGameUIStore((state) => state.closeModal);

  if (activeModal !== "travelers_rest") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Traveler's Rest"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/78 p-4 backdrop-blur-sm"
    >
      <section className="w-full max-w-xl border border-[#d6b779]/35 bg-[#0b1613]/95 p-7 shadow-[0_20px_70px_rgba(0,0,0,0.7)] sm:p-9">
        <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.34em] text-[#d6b779] uppercase">
          The Nexus · Sanctuary Hearth
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl tracking-[0.16em] text-[#eef2ea]">
          Traveler&apos;s Rest
        </h2>
        <p className="mt-2 font-[family-name:var(--font-serif)] text-lg italic text-[#9eb0a7]">
          Choose your traveler attire before venturing beyond the portals.
        </p>

        <div
          className="mt-6 grid gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Traveler attire"
        >
          {AVATAR_OPTIONS.map((opt) => {
            const active = avatarKey === opt.key;
            const theme = OUTFIT_THEMES[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateSettings({ avatarKey: opt.key })}
                className={`cursor-pointer border p-4 text-left transition ${
                  active
                    ? "border-[#62f2c3] bg-[#4b947a]/20 text-[#eef2ea]"
                    : "border-[#eef2ea]/12 bg-[#08100e]/60 text-[#9eb0a7] hover:border-[#d6b779]/50"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-display)] text-xs tracking-[0.22em] uppercase">
                    {opt.label}
                  </span>
                  <span className="flex items-center gap-1" aria-hidden="true">
                    {[theme.cloakColor, theme.scarfColor, theme.staffCrystal].map((hex, i) => (
                      <span
                        key={i}
                        className="h-2.5 w-2.5 rounded-full border border-[#eef2ea]/30"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                </span>
                <span className="mt-1.5 block text-xs leading-relaxed text-[#9eb0a7]">
                  {opt.description}
                </span>
                <span className="mt-2.5 flex flex-wrap gap-1.5">
                  {theme.gearTags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#d6b779]/25 bg-[#060d0b]/70 px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#cbb88b] uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 border-t border-[#eef2ea]/10 pt-5">
          <p className="text-[11px] tracking-[0.24em] text-[#d6b779] uppercase">
            Verdant Hollow Time of Day
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Time of day">
            {LIGHTING_MOOD_LIST.map((mood) => {
              const active = lightingMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => updateSettings({ lightingMood: mood.id })}
                  className={`cursor-pointer border px-3 py-2.5 text-center font-[family-name:var(--font-display)] text-[11px] tracking-[0.18em] uppercase transition ${
                    active
                      ? "border-[#d6b779] bg-[#d6b779]/15 text-[#eef2ea]"
                      : "border-[#eef2ea]/12 bg-[#08100e]/60 text-[#9eb0a7] hover:border-[#eef2ea]/30"
                  }`}
                >
                  {mood.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2ea]/10 pt-5">
          <button
            type="button"
            onClick={() => setActiveModal("settings")}
            className="cursor-pointer border border-[#eef2ea]/20 px-4 py-2 text-xs tracking-[0.2em] text-[#b4c4bc] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
          >
            Open Settings
          </button>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#d6b779]/65 bg-[#d6b779]/15 px-6 py-2 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/25"
          >
            Return to Nexus
          </button>
        </div>
      </section>
    </div>
  );
}
