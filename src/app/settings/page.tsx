import type { Metadata } from "next";
import Link from "next/link";
import { SettingsPanel } from "@/components/shell/SettingsPanel";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Observatory Calibration Console — graphics render pipeline budgets, Verdant Hollow atmosphere, audio mix, camera rig, and accessibility settings for ETHERIA.",
};

export default function SettingsPage() {
  return (
    <main className="etheria-atmosphere relative min-h-screen w-full overflow-x-clip px-5 py-8 sm:px-8 sm:py-12">
      {/* Subtle celestial observatory horizon rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(98,242,195,0.09),transparent_72%)]"
      />

      <div className="relative mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d6b779]/22 pb-5">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-sm tracking-[0.36em] text-[#eef2ea] uppercase transition hover:text-[#d6b779]"
            >
              ETHERIA
            </Link>
            <span aria-hidden="true" className="h-3.5 w-px bg-[#d6b779]/35" />
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#8da399] uppercase">
              Observatory Calibration Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/play"
              className="border border-[#62f2c3]/45 bg-[#4b947a]/18 px-4 py-2 font-[family-name:var(--font-display)] text-[11px] tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#62f2c3] hover:bg-[#4b947a]/30"
            >
              Enter Realm
            </Link>
            <Link
              href="/"
              className="border border-[#eef2ea]/15 px-4 py-2 text-[11px] tracking-[0.22em] text-[#9eb0a7] uppercase transition hover:border-[#d6b779]/50 hover:text-[#eef2ea]"
            >
              Return to Title
            </Link>
          </div>
        </header>

        <section className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.34em] text-[#d6b779] uppercase">
                Sanctuary Calibration · Preferences
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-[0.18em] text-[#eef2ea] uppercase sm:text-4xl">
                Settings
              </h1>
              <p className="mt-2 max-w-2xl font-[family-name:var(--font-serif)] text-xl italic text-[#9eb0a7]">
                Tune render pipeline budgets, celestial atmosphere, harmonic soundscape, and
                third-person camera optics.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <SettingsPanel variant="page" />
          </div>
        </section>
      </div>
    </main>
  );
}
