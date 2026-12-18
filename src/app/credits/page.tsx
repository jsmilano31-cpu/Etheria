import type { Metadata } from "next";
import { SubpageShell } from "@/components/shell/SubpageShell";

export const metadata: Metadata = {
  title: "Credits",
  description: "Credits, CC0 3D asset attribution, and technology behind ETHERIA.",
};

export default function CreditsPage() {
  return (
    <SubpageShell
      eyebrow="Archive Record"
      title="Credits"
      subtitle="A world worth getting lost in."
    >
      <p>
        ETHERIA is an original browser-based third-person fantasy exploration universe focused on
        atmosphere, discovery, and environmental storytelling.
      </p>

      <div className="border-t border-[#eef2ea]/10 pt-6">
        <h2 className="font-[family-name:var(--font-display)] text-xs tracking-[0.26em] text-[#eef2ea] uppercase">
          External 3D Assets (CC0 1.0 Public Domain)
        </h2>
        <p className="mt-3">
          Stylized low-poly environment, ruin, hamlet, castle, and rigged character models sourced
          from <strong>Kenney</strong> (<code>kenney.nl</code>): Nature Kit 2.1, Fantasy Town Kit
          2.0, Castle Kit 2.0, Graveyard Kit 5.0, and Mini Characters 2.0. Full per-asset
          documentation is maintained in <code>docs/ASSET_CREDITS.md</code>.
        </p>
      </div>

      <div className="border-t border-[#eef2ea]/10 pt-6">
        <h2 className="font-[family-name:var(--font-display)] text-xs tracking-[0.26em] text-[#eef2ea] uppercase">
          Core Technologies
        </h2>
        <p className="mt-3">
          Built with Next.js, React, TypeScript, Three.js, React Three Fiber, Drei, Rapier, Zustand,
          Zod, GSAP, Web Audio API, and Supabase.
        </p>
      </div>
    </SubpageShell>
  );
}
