"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { useGameUIStore } from "@/stores/game-ui.store";

/**
 * Non-blocking translucent region arrival title crest displayed across the upper sky
 * whenever entering a region or resuming a journey.
 */
export function RegionArrivalBanner() {
  const regionBanner = useGameUIStore((state) => state.regionBanner);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const clearRegionBanner = useGameUIStore((state) => state.clearRegionBanner);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!regionBanner || !bannerRef.current) return;

    const currentId = regionBanner.id;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => clearRegionBanner(currentId),
      });

      if (reducedMotion) {
        tl.fromTo(bannerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 })
          .to(bannerRef.current, { opacity: 1, duration: 2.2 })
          .to(bannerRef.current, { opacity: 0, duration: 0.45 });
      } else {
        tl.fromTo(
          bannerRef.current,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" },
        )
          .to(bannerRef.current, { opacity: 1, duration: 2.25 })
          .to(bannerRef.current, { opacity: 0, y: -6, duration: 0.65, ease: "power2.in" });
      }
    }, bannerRef);

    return () => {
      ctx.revert();
    };
  }, [regionBanner, reducedMotion, clearRegionBanner]);

  if (!regionBanner) return null;

  return (
    <div
      ref={bannerRef}
      role="status"
      aria-live="polite"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-x-0 top-20 z-20 flex flex-col items-center px-6 text-center sm:top-24"
    >
      <div className="flex items-center gap-3 text-[10px] tracking-[0.38em] text-[#d6b779] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d6b779]/70" />
        <span>{regionBanner.eyebrow}</span>
        <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d6b779]/70" />
      </div>
      <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl tracking-[0.32em] text-[#f3f7f0] uppercase drop-shadow-[0_4px_22px_rgba(0,0,0,0.92)] sm:text-4xl">
        {regionBanner.title}
      </p>
      <p className="mt-1 font-[family-name:var(--font-serif)] text-base italic text-[#b9dfd0] drop-shadow-[0_2px_14px_rgba(0,0,0,0.92)] sm:text-lg">
        {regionBanner.subtitle}
      </p>
    </div>
  );
}
