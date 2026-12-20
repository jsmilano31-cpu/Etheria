# ETHERIA — Project Status

**Current Status:** Playable MVP Ready for Vercel Test Run  
**Last Updated:** 2026-12-20

---

## Phase Tracker

| Phase   | Milestone                      | Status | Notes                                                                                                                                                                                                                                                                                                                                                                             |
| ------- | ------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 0 | Repository & Foundation        | `DONE` | Next.js 16 App Router, strict TypeScript, ESLint 9, Prettier, Vitest, Playwright, folder structure, env validation                                                                                                                                                                                                                                                                |
| Phase 1 | 3D Character Prototype         | `DONE` | R3F `<Canvas>`, Rapier physics capsule controller, camera-relative controls, bone-mounted fantasy explorer gear, collision-aware 3rd camera                                                                                                                                                                                                                                       |
| Phase 2 | Verdant Hollow                 | `DONE` | Sculpted heightfield valley, mood-driven sky dome (`Morning Mist` / `Golden Dusk` / `Twilight Glow`), sunbeams, stylized water + waterfall, 92 curated CC0 GLBs, non-walkthrough Rapier solid colliders across trees/rocks/buildings/props, Abandoned Watermill, Riverside Canoe, Crossroads Signpost, Sunken Stone Colossus, Ridge Watchtower, kindlable braziers, soaring birds |
| Phase 3 | Interaction & Discovery System | `DONE` | Centralized nearest-target solver, `[E]` contextual prompts, Verdant Sigil claim, Whispering Shrine awakening, kindlable trail braziers, landmark inspections, lore inspect, creature study                                                                                                                                                                                       |
| Phase 4 | Journal & Lore                 | `DONE` | Archive Journal (Atlas, Bestiary, Artifacts, Memories, SVG Mystery Clue Graph) and illustrated Region Maps with live traveler tracking                                                                                                                                                                                                                                            |
| Phase 5 | Creature System                | `DONE` | Deterministic finite-state AI + distance throttling for Mossling, Lumen Moth, and Root Guardian wired into Bestiary stages                                                                                                                                                                                                                                                        |
| Phase 6 | The Nexus & Region Transitions | `DONE` | Floating Nexus sanctuary, starry sky dome, evolving World Tree, Observatory orrery, Archive, Traveler's Rest, portals, unloading & GPU disposal                                                                                                                                                                                                                                   |
| Phase 7 | Persistence                    | `DONE` | Versioned Zod local browser persistence (`SaveService`) active for zero-config Vercel test runs; cloud database persistence deferred until later                                                                                                                                                                                                                                  |
| Phase 8 | Polish, Audio & Vercel Setup   | `DONE` | Procedural Web Audio soundscapes/SFX, accessible audio captions, quality presets, `vercel.json` CDN/security headers, Playwright E2E                                                                                                                                                                                                                                              |

---

## Notes

- Supabase integration has been temporarily removed so ETHERIA can be test-run cleanly on Vercel with zero external credentials or backend setup.
- Four future regions (`Aether Peaks`, `Solmara`, `Nymora`, `The Shattered Expanse`) are represented as inspectable sealed portals and Atlas records per MVP scope.
