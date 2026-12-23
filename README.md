# ETHERIA

> _A world worth getting lost in._

ETHERIA is a browser-based, stylized low-poly third-person fantasy exploration game. Players awaken in **The Nexus**, step through an ancient portal into **Verdant Hollow**, observe woodland creatures (**Mossling**, **Lumen Moth**, **Root Guardian**), investigate ruins, claim the **Verdant Sigil**, awaken the **Whispering Shrine**, map clues to **The Great Silence**, and witness **The World Tree** transform upon returning to The Nexus.

---

## Implemented MVP Highlights

- **Cinematic Title Screen (`/`)**: Standalone 3D floating island & sculpted World Tree cover-art diorama with cascading waterfall, orbiting floating spires, aerial camera glide, staggered GSAP reveal, dynamic `Continue` (when local save exists), `New Journey`, `Settings`, `Credits`, and `Privacy`.
- **Real-Time 3D Cinematics**: ~9.5s letterboxed **"Welcome to Etheria"** Nexus arrival fly-through on `New Journey` (skippable anytime + replayable in Pause Menu), non-blocking region arrival title banners, and a **Whispering Shrine** awakening camera highlight.
- **Two Independently Loaded 3D Regions (`/play`)**:
  - **The Nexus**: Floating central hub with starry sky dome, glowing radial rune walkways, sculpted fluted World Tree monument (8 curved buttress roots, 18 arched boughs, 28 instanced canopy tiers, spiraling glowing veins, falling spirit leaves, 3 visual awakening stages), sculpted distant floating archipelago, rotating 5-realm Observatory orrery, The Archive, Traveler's Rest (4 distinct fantasy outfits), active Verdant Hollow Portal, and three sealed future portals (`Aether Peaks`, `Solmara`, `Nymora`).
  - **Verdant Hollow**: Sculpted heightfield forest valley with selectable lighting moods (`Morning Mist`, `Golden Dusk`, `Twilight Glow`), volumetric canopy sunbeams, canopy leaf drift, animated stylized stream & timber bridge, Abandoned Watermill, Moored Canoe, Crossroads Signpost, Sunken Stone Colossus, Ridge Watchtower, kindlable trail braziers, soaring birds, full non-walkthrough Rapier solid colliders, and all 6 canonical landmarks.
- **Fantasy Explorer & Camera**: Rapier capsule controller, camera-relative WASD + Shift run + Space jump, `Three.js AnimationMixer` skeletal animations with articulated 2-segment cloak, dual fluttering scarf tails, waist belt & compass amulet, 4 distinct archetype silhouettes, sprint/turn banking, landing squash, diegetic staff/lantern proximity resonance, and collision-avoiding third-person camera.
- **Creatures & Interactions**: Deterministic finite-state AI with distance throttling, centralized nearest-target `[E]` interaction prompts, and Bestiary progression (`Unknown -> Observed -> Documented -> Understood`).
- **Archive Journal & Illustrated Map**: 5-section Journal (`Atlas`, `Bestiary`, `Artifacts` with live World Tree resonance, 11 canonical `Memories` with region filters, interactive clickable 8-node / 3-thread SVG `Mysteries` Clue Graph) + illustrated SVG region maps with live traveler position & facing arrow.
- **Atmospheric Web Audio Engine**: Region-specific ambient music, forest wind, birds, footsteps, creature chimes, discovery chords, portal resonance, live volume sliders, and accessible audio captions.
- **Zero-Config Public Vercel Test Run (No Supabase Required)**: Versioned Zod-validated local browser save persistence across reloads (`Continue` works out-of-the-box on Vercel with zero external database or environment variables).
- **No Blender Required**: Built with 94 verified CC0 1.0 (Kenney) and CC-BY 3.0 (Poly Pizza) `.glb` models (2.43 MB total), documented in [docs/ASSET_CREDITS.md](docs/ASSET_CREDITS.md) and `/credits`.

---

## Controls

| Input                     | Action                               |
| ------------------------- | ------------------------------------ |
| `W / A / S / D` or Arrows | Move (camera-relative)               |
| Click / Drag Mouse        | Rotate camera (Pointer Lock or drag) |
| `Mouse Wheel`             | Camera zoom                          |
| `Shift`                   | Run                                  |
| `Space`                   | Jump                                 |
| `E`                       | Interact / Inspect / Study / Portal  |
| `J`                       | Open / Close Journal                 |
| `M`                       | Open / Close Illustrated Map         |
| `Esc`                     | Pause / Close Overlay                |

---

## Local Setup

```bash
npm install
npm run dev   # Open http://localhost:3000
```

### Verification Commands

```bash
npm run typecheck     # Strict TypeScript check
npm run lint          # ESLint 9 checks
npm run format:check  # Prettier verification
npm run test          # Vitest unit tests
npm run build         # Next.js production build
npm run test:e2e      # Playwright Chromium full-journey E2E suite
```

---

## Vercel Deployment

1. Import this repository at [vercel.com/new](https://vercel.com/new) (Next.js App Router + `vercel.json` CDN headers are detected automatically).
2. Click **Deploy** — zero environment variables required.

---

## Documentation

- [Deployment Guide (Vercel)](docs/DEPLOYMENT.md)
- [Asset Credits & Licenses](docs/ASSET_CREDITS.md)
- [Project Status](docs/PROJECT_STATUS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Asset Pipeline (No Blender)](docs/ASSET_PIPELINE.md)
- [Canonical Glossary](docs/worldbuilding/glossary.md)
