"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { SettingsPanel } from "@/components/shell/SettingsPanel";

const TitleVistaCanvas = dynamic(
  () => import("./TitleVistaCanvas").then((mod) => mod.TitleVistaCanvas),
  { ssr: false },
);

/**
 * Full-viewport fantasy game Options screen floating softly over the live blurred
 * floating World Tree sanctuary backdrop (inspired by Ori, Genshin Impact & Zelda).
 */
export function SettingsPageShell() {
  const router = useRouter();

  return (
    <main className="etheria-atmosphere relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-8 sm:px-8">
      {/* Live softly blurred 3D floating World Tree sanctuary behind the game menu */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 scale-105 opacity-70 blur-[6px]"
      >
        <TitleVistaCanvas />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(6,13,11,0.58),rgba(3,7,6,0.88)_78%)]"
      />

      {/* Centered Game Options Panel — crisp single top/bottom hairline accent, zero web-page clutter */}
      <section className="relative z-10 w-full max-w-3xl border-y border-[#d6b779]/35 bg-[#081210]/82 px-6 py-7 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-9 sm:py-8">
        <SettingsPanel variant="page" onBack={() => router.push("/")} />
      </section>
    </main>
  );
}
