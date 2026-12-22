"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveService } from "@/services/save/SaveService";

const TitleVistaCanvas = dynamic(
  () => import("./TitleVistaCanvas").then((mod) => mod.TitleVistaCanvas),
  { ssr: false },
);

export function TitleExperience() {
  const [hasSave, setHasSave] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    void saveService.hasAnySave().then((exists) => {
      if (active) setHasSave(exists);
    });

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ctx: gsap.Context | null = null;
    if (contentRef.current && !prefersReducedMotion) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          ".etheria-title-stagger",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            stagger: 0.16,
            ease: "power2.out",
            delay: 0.15,
          },
        );
      }, contentRef);
    }

    return () => {
      active = false;
      ctx?.revert();
    };
  }, []);

  return (
    <main className="etheria-atmosphere relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-6 py-10 sm:py-14">
      <TitleVistaCanvas />

      <div
        aria-hidden="true"
        className="etheria-mist-layer pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(75,148,122,0.22),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060b0a]/55 via-transparent to-[#050908]/85"
      />

      {/* Top atmospheric hairline */}
      <div className="relative z-10 flex items-center gap-3 text-[11px] tracking-[0.34em] text-[#9eb0a7]/80 uppercase">
        <span className="h-px w-8 bg-[#d6b779]/40" />
        <span>An Exploration Universe</span>
        <span className="h-px w-8 bg-[#d6b779]/40" />
      </div>

      {/* Center arrival title */}
      <section
        ref={contentRef}
        className="relative z-10 flex max-w-2xl flex-col items-center text-center"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="etheria-title-stagger mb-7 h-14 w-14 text-[#d6b779]/85"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        >
          <polygon points="40,6 70,40 40,74 10,40" />
          <polygon points="40,18 58,40 40,62 22,40" className="opacity-55" />
          <line x1="40" y1="6" x2="40" y2="74" className="opacity-35" />
          <circle cx="40" cy="40" r="3.5" fill="currentColor" />
        </svg>

        <h1 className="etheria-title-stagger font-[family-name:var(--font-display)] text-5xl font-normal tracking-[0.42em] text-[#eef2ea] uppercase drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)] sm:text-7xl">
          ETHERIA
        </h1>

        <p className="etheria-title-stagger mt-5 font-[family-name:var(--font-serif)] text-2xl italic tracking-wide text-[#c3d2ca] sm:text-3xl">
          A world worth getting lost in.
        </p>

        <div className="etheria-title-stagger mt-11 flex flex-wrap items-center justify-center gap-4">
          {hasSave ? (
            <Link
              href="/play?mode=continue"
              className="inline-flex items-center justify-center border border-[#62f2c3]/75 bg-[#4b947a]/25 px-10 py-3.5 font-[family-name:var(--font-display)] text-sm tracking-[0.3em] text-[#eef2ea] uppercase backdrop-blur-sm transition duration-300 hover:border-[#62f2c3] hover:bg-[#4b947a]/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#62f2c3]"
            >
              Continue
            </Link>
          ) : null}

          <Link
            href="/play?mode=new"
            className="inline-flex items-center justify-center border border-[#d6b779]/65 bg-[#0c1613]/65 px-10 py-3.5 font-[family-name:var(--font-display)] text-sm tracking-[0.3em] text-[#eef2ea] uppercase backdrop-blur-sm transition duration-300 hover:border-[#d6b779] hover:bg-[#d6b779]/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6b779]"
          >
            New Journey
          </Link>
        </div>
      </section>

      {/* Quiet minimal navigation */}
      <footer className="relative z-10 flex flex-col items-center gap-4">
        <nav
          aria-label="Primary links"
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs tracking-[0.24em] text-[#b4c4bc] uppercase"
        >
          <Link href="/settings" className="transition hover:text-[#eef2ea]">
            Settings
          </Link>
          <Link href="/credits" className="transition hover:text-[#eef2ea]">
            Credits
          </Link>
          <Link href="/privacy" className="transition hover:text-[#eef2ea]">
            Privacy
          </Link>
        </nav>
        <p className="text-[11px] tracking-[0.22em] text-[#7c9288] uppercase">
          The Nexus · Verdant Hollow
        </p>
      </footer>
    </main>
  );
}
