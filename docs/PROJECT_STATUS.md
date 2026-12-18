# ETHERIA — Project Status

**Current Status:** Full Playable MVP Complete  
**Last Updated:** 2026-12-19

---

## Phase Tracker

| Phase   | Milestone                      | Status | Notes                                                                                                                                               |
| ------- | ------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 0 | Repository & Foundation        | `DONE` | Next.js 16 App Router, strict TypeScript, ESLint 9, Prettier, Vitest, Playwright, folder structure, env validation                                  |
| Phase 1 | 3D Character Prototype         | `DONE` | R3F `<Canvas>`, Rapier physics capsule controller, camera-relative WASD/Shift/Space, rigged Kenney GLB `AnimationMixer`, collision-aware 3rd camera |
| Phase 2 | Verdant Hollow                 | `DONE` | Sculpted heightfield valley, instanced CC0 forest canopy/flora, stream + timber bridge, all 6 canonical landmarks, lighting, fog, Web Audio         |
| Phase 3 | Interaction & Discovery System | `DONE` | Centralized nearest-target solver, `[E]` contextual prompts, Verdant Sigil claim, Whispering Shrine awakening, lore inspect, creature study         |
| Phase 4 | Journal & Lore                 | `DONE` | Archive Journal (Atlas, Bestiary, Artifacts, Memories, SVG Mystery Clue Graph) and illustrated Region Maps with live traveler tracking              |
| Phase 5 | Creature System                | `DONE` | Deterministic finite-state AI + distance throttling for Mossling, Lumen Moth, and Root Guardian wired into Bestiary stages                          |
| Phase 6 | The Nexus & Region Transitions | `DONE` | Floating Nexus sanctuary, evolving World Tree, Archive, Traveler's Rest, Observatory, active/locked portals, unloading & GPU disposal               |
| Phase 7 | Persistence & Accounts         | `DONE` | `@supabase/supabase-js`, SQL migrations with RLS, Zod versioned save schema, retry queue, Local Guest saves + Cloud sync UI on `/account`           |
| Phase 8 | Polish, Audio & Optimization   | `DONE` | Procedural Web Audio soundscapes/SFX, accessible audio captions, quality presets (`low`/`medium`/`high`), resilient GLB fallbacks, Playwright E2E   |

---

## Known Limitations / External Setup Needed

- Live cloud persistence requires connecting your own Supabase project URL and anonymous key (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) and applying `supabase/migrations/20261219000001_initial_etheria_schema.sql`; Guest LocalStorage persistence works out of the box with zero configuration.
- Four future regions (`Aether Peaks`, `Solmara`, `Nymora`, `The Shattered Expanse`) are represented as inspectable sealed portals and Atlas records per MVP scope.
