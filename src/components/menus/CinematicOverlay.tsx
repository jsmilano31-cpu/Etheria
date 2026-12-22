"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { INTRO_BEATS } from "@/game/camera/introCinematic";
import { useGameUIStore } from "@/stores/game-ui.store";

/**
 * Widescreen letterboxed real-time 3D cinematic overlay driven by GSAP choreography.
 * Supports:
 * - "intro": Mysterious & poetic 3-beat Nexus arrival culminating in "WELCOME TO ETHERIA"
 * - "shrine_awakening": Brief Whispering Shrine resonance highlight framing beacon & Root Guardian
 */
export function CinematicOverlay() {
  const activeCinematic = useGameUIStore((state) => state.activeCinematic);
  const cinematicNonce = useGameUIStore((state) => state.cinematicNonce);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const finishCinematic = useGameUIStore((state) => state.finishCinematic);

  const rootRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const beat0Ref = useRef<HTMLParagraphElement>(null);
  const beat1Ref = useRef<HTMLParagraphElement>(null);
  const titleBeatRef = useRef<HTMLDivElement>(null);
  const shrineCaptionRef = useRef<HTMLDivElement>(null);

  // Instant skip on Space / Enter / Escape
  useEffect(() => {
    if (activeCinematic === "none") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        audioManager.unlock();
        finishCinematic();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [activeCinematic, finishCinematic]);

  // GSAP cinematic choreography synchronized to wall-clock spline timings
  useEffect(() => {
    if (activeCinematic === "none" || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      if (topBarRef.current && bottomBarRef.current) {
        if (reducedMotion) {
          gsap.set([topBarRef.current, bottomBarRef.current], { yPercent: 0 });
        } else {
          tl.fromTo(
            topBarRef.current,
            { yPercent: -100 },
            { yPercent: 0, duration: 0.7, ease: "power2.out" },
            0,
          );
          tl.fromTo(
            bottomBarRef.current,
            { yPercent: 100 },
            { yPercent: 0, duration: 0.7, ease: "power2.out" },
            0,
          );
        }
      }

      if (activeCinematic === "intro") {
        if (reducedMotion) {
          if (titleBeatRef.current) {
            tl.fromTo(
              titleBeatRef.current,
              { opacity: 0 },
              { opacity: 1, duration: 0.55, ease: "power1.out" },
              0.1,
            );
          }
          return;
        }

        // Beat 1 (0.35s - 2.95s): First poetic whisper line
        if (beat0Ref.current) {
          tl.fromTo(
            beat0Ref.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.75, ease: "power2.out" },
            0.35,
          ).to(beat0Ref.current, { opacity: 0, y: -8, duration: 0.65, ease: "power2.in" }, 2.35);
        }

        // Beat 2 (3.15s - 5.85s): Second whisper line about The Great Silence
        if (beat1Ref.current) {
          tl.fromTo(
            beat1Ref.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.75, ease: "power2.out" },
            3.15,
          ).to(beat1Ref.current, { opacity: 0, y: -8, duration: 0.65, ease: "power2.in" }, 5.2);
        }

        // Beat 3 (6.0s - 9.4s): "WELCOME TO ETHERIA" title crest + smooth letterbox exit
        if (titleBeatRef.current) {
          tl.fromTo(
            titleBeatRef.current,
            { opacity: 0, y: 16, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: "power2.out" },
            6.0,
          ).to(
            titleBeatRef.current,
            { opacity: 0, y: -6, duration: 0.65, ease: "power2.in" },
            8.75,
          );
        }

        if (topBarRef.current && bottomBarRef.current) {
          tl.to(topBarRef.current, { yPercent: -100, duration: 0.65, ease: "power2.inOut" }, 8.9);
          tl.to(bottomBarRef.current, { yPercent: 100, duration: 0.65, ease: "power2.inOut" }, 8.9);
        }
      } else if (activeCinematic === "shrine_awakening") {
        if (shrineCaptionRef.current) {
          tl.fromTo(
            shrineCaptionRef.current,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" },
            0.25,
          ).to(shrineCaptionRef.current, { opacity: 0, duration: 0.5, ease: "power2.in" }, 2.6);
        }
        if (topBarRef.current && bottomBarRef.current && !reducedMotion) {
          tl.to(topBarRef.current, { yPercent: -100, duration: 0.45, ease: "power2.inOut" }, 2.75);
          tl.to(
            bottomBarRef.current,
            { yPercent: 100, duration: 0.45, ease: "power2.inOut" },
            2.75,
          );
        }
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [activeCinematic, cinematicNonce, reducedMotion]);

  if (activeCinematic === "none") return null;

  const beat0 = INTRO_BEATS[0]!;
  const beat1 = INTRO_BEATS[1]!;
  const titleBeat = INTRO_BEATS[2]!;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={
        activeCinematic === "intro" ? "Arrival Cinematic: Welcome to Etheria" : "Shrine Awakening"
      }
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle atmospheric dark edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_48%,rgba(4,9,8,0.68)_100%)]"
      />

      {/* Top widescreen letterbox bar */}
      <div
        ref={topBarRef}
        className="relative z-10 h-[8.5vh] min-h-[42px] w-full border-b border-[#d6b779]/20 bg-[#040807]/96"
      />

      {/* Center atmospheric typography stage */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        {activeCinematic === "intro" ? (
          <>
            {!reducedMotion && beat0.kind === "whisper" ? (
              <p
                ref={beat0Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute max-w-2xl font-[family-name:var(--font-serif)] text-2xl italic tracking-wide text-[#eef2ea] drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)] sm:text-3xl"
              >
                &ldquo;{beat0.line}&rdquo;
              </p>
            ) : null}

            {!reducedMotion && beat1.kind === "whisper" ? (
              <p
                ref={beat1Ref}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute max-w-2xl font-[family-name:var(--font-serif)] text-2xl italic tracking-wide text-[#eef2ea] drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)] sm:text-3xl"
              >
                &ldquo;{beat1.line}&rdquo;
              </p>
            ) : null}

            {titleBeat.kind === "title" ? (
              <div
                ref={titleBeatRef}
                style={{ opacity: 0 }}
                className="pointer-events-none flex max-w-3xl flex-col items-center"
              >
                <div className="mb-3 flex items-center gap-4 text-[11px] tracking-[0.42em] text-[#d6b779] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
                  <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d6b779]/75" />
                  <span>{titleBeat.eyebrow}</span>
                  <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d6b779]/75" />
                </div>

                <h1 className="font-[family-name:var(--font-display)] text-5xl font-normal tracking-[0.44em] text-[#f5f8f2] uppercase drop-shadow-[0_8px_36px_rgba(0,0,0,0.92)] sm:text-7xl">
                  {titleBeat.title}
                </h1>

                <p className="mt-4 font-[family-name:var(--font-serif)] text-xl italic tracking-wide text-[#b9dfd0] drop-shadow-[0_4px_18px_rgba(0,0,0,0.92)] sm:text-2xl">
                  {titleBeat.subtitle}
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <div
            ref={shrineCaptionRef}
            style={{ opacity: 0 }}
            className="mt-auto mb-8 flex flex-col items-center"
          >
            <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.38em] text-[#62f2c3] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Whispering Shrine Awakened
            </p>
            <p className="mt-1.5 font-[family-name:var(--font-serif)] text-xl italic text-[#eef2ea] drop-shadow-[0_3px_18px_rgba(0,0,0,0.95)]">
              The ancient channel remembers.
            </p>
          </div>
        )}
      </div>

      {/* Bottom widescreen letterbox bar with unobtrusive Skip control */}
      <div
        ref={bottomBarRef}
        className="pointer-events-auto relative z-10 flex h-[8.5vh] min-h-[42px] w-full items-center justify-end border-t border-[#d6b779]/20 bg-[#040807]/96 px-6 sm:px-10"
      >
        <button
          type="button"
          onClick={() => {
            audioManager.unlock();
            finishCinematic();
          }}
          className="cursor-pointer border border-[#eef2ea]/18 bg-[#0b1613]/70 px-4 py-1.5 text-[11px] tracking-[0.22em] text-[#c7d6ce] uppercase transition hover:border-[#d6b779] hover:text-[#eef2ea]"
        >
          {activeCinematic === "intro" ? "Skip Intro [Space]" : "Skip [Space]"}
        </button>
      </div>
    </div>
  );
}
