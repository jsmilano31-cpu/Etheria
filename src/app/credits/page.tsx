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
          2.0, Castle Kit 2.0, Graveyard Kit 5.0, and Mini Characters 2.0; plus stylized fantasy
          architecture, arched bridge, wooden dock, weeping willow, faceted rock formations, carved
          magic rune monolith, and rigged hooded adventurer NPC by <strong>Quaternius</strong>,
          ancient stone archways by <strong>Kay Lousberg</strong>, and faceted crystal clusters by{" "}
          <strong>iPoly3D</strong> via Poly Pizza (all CC0 1.0). Full per-asset documentation is
          maintained in <code>docs/ASSET_CREDITS.md</code>.
        </p>
      </div>

      <div className="border-t border-[#eef2ea]/10 pt-6">
        <h2 className="font-[family-name:var(--font-display)] text-xs tracking-[0.26em] text-[#eef2ea] uppercase">
          External 3D Assets (CC-BY 3.0 Attribution)
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[#b4c4bc]">
          <li>
            <strong>Floating Island</strong> by <strong>Corey Daniels</strong> via{" "}
            <a
              href="https://poly.pizza/m/1tmAsnTMZnw"
              target="_blank"
              rel="noreferrer"
              className="text-[#d6b779] underline decoration-[#d6b779]/40 underline-offset-4 hover:text-[#eef2ea]"
            >
              Poly Pizza
            </a>{" "}
            (CC-BY 3.0).
          </li>
          <li>
            <strong>Floating Island</strong> by <strong>J-Toastie</strong> via{" "}
            <a
              href="https://poly.pizza/m/HnfcEtSmUC"
              target="_blank"
              rel="noreferrer"
              className="text-[#d6b779] underline decoration-[#d6b779]/40 underline-offset-4 hover:text-[#eef2ea]"
            >
              Poly Pizza
            </a>{" "}
            (CC-BY 3.0).
          </li>
          <li>
            <strong>Stalactites &amp; gems</strong> by <strong>QuestionMark</strong> via{" "}
            <a
              href="https://poly.pizza/m/8M4vy4qjdtK"
              target="_blank"
              rel="noreferrer"
              className="text-[#d6b779] underline decoration-[#d6b779]/40 underline-offset-4 hover:text-[#eef2ea]"
            >
              Poly Pizza
            </a>{" "}
            (CC-BY 3.0).
          </li>
          <li>
            <strong>Animated Wizard</strong> by <strong>Quaternius</strong> via{" "}
            <a
              href="https://poly.pizza/m/kttbFvCl2C"
              target="_blank"
              rel="noreferrer"
              className="text-[#d6b779] underline decoration-[#d6b779]/40 underline-offset-4 hover:text-[#eef2ea]"
            >
              Poly Pizza
            </a>{" "}
            (CC-BY 3.0).
          </li>
        </ul>
      </div>

      <div className="border-t border-[#eef2ea]/10 pt-6">
        <h2 className="font-[family-name:var(--font-display)] text-xs tracking-[0.26em] text-[#eef2ea] uppercase">
          Core Technologies
        </h2>
        <p className="mt-3">
          Built with Next.js, React, TypeScript, Three.js, React Three Fiber, Drei, Rapier, Zustand,
          Zod, GSAP, and the Web Audio API.
        </p>
      </div>
    </SubpageShell>
  );
}
