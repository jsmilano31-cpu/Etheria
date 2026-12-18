"use client";

import { useEffect } from "react";
import { useGameUIStore } from "@/stores/game-ui.store";

export function InspectOverlay() {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const payload = useGameUIStore((state) => state.inspectOverlay);
  const closeModal = useGameUIStore((state) => state.closeModal);

  useEffect(() => {
    if (activeModal !== "inspect") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape" || e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        closeModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModal, closeModal]);

  if (activeModal !== "inspect" || !payload) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={payload.title}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040807]/75 p-4 backdrop-blur-sm"
    >
      <article className="w-full max-w-xl border border-[#d6b779]/35 bg-[#0b1613]/95 px-7 py-8 shadow-[0_20px_70px_rgba(0,0,0,0.7)] sm:px-10">
        <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.34em] text-[#d6b779] uppercase">
          {payload.eyebrow}
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl tracking-[0.14em] text-[#eef2ea]">
          {payload.title}
        </h2>
        {payload.badge ? (
          <p className="mt-2 inline-block border border-[#62f2c3]/40 bg-[#62f2c3]/10 px-2.5 py-0.5 text-[11px] tracking-[0.18em] text-[#62f2c3] uppercase">
            {payload.badge}
          </p>
        ) : null}

        <div className="mt-6 space-y-4 font-[family-name:var(--font-serif)] text-xl leading-relaxed text-[#d4e0d9]">
          {payload.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-8 flex justify-end border-t border-[#eef2ea]/10 pt-5">
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer border border-[#d6b779]/60 bg-[#d6b779]/12 px-6 py-2 text-xs tracking-[0.22em] text-[#eef2ea] uppercase transition hover:border-[#d6b779] hover:bg-[#d6b779]/22"
          >
            Continue [E]
          </button>
        </div>
      </article>
    </div>
  );
}
