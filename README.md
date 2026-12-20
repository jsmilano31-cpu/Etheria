# ETHERIA

> _A world worth getting lost in._

ETHERIA is a browser-based, stylized low-poly third-person fantasy exploration game. Players awaken in **The Nexus**, step through an ancient portal into **Verdant Hollow**, observe woodland creatures (**Mossling**, **Lumen Moth**, **Root Guardian**), investigate ruins, claim the **Verdant Sigil**, awaken the **Whispering Shrine**, map clues to **The Great Silence**, and witness **The World Tree** transform upon returning to The Nexus.

---

## Implemented MVP Highlights

- **Cinematic Title Screen (`/`)**: Lightweight standalone 3D Nexus vista with starry sky dome, GSAP arrival fade, dynamic `Continue` (when local save exists), `New Journey`, `Settings`, `Credits`, and `Privacy`.
- **Two Independently Loaded 3D Regions (`/play`)**:
  - **The Nexus**: Floating central hub with starry sky dome, glowing radial rune walkways, evolving World Tree with swaying luminous tendrils, rotating 5-realm Observatory orrery, The Archive, Traveler's Rest (4 themed fantasy outfits), active Verdant Hollow Portal, and three sealed future portals (`Aether Peaks`, `Solmara`, `Nymora`).
  - **Verdant Hollow**: Sculpted heightfield forest valley with gradient sky dome, volumetric canopy sunbeams, animated stylized stream & timber bridge, Mosslight Cave waterfall, 15 instanced CC0 forest/flora layers, and all 6 canonical landmarks.
- **Fantasy Explorer & Camera**: Rapier capsule controller, camera-relative WASD + Shift run + Space jump, `Three.js AnimationMixer` skeletal animations with bone-mounted billowing cloak, hood, leather expedition pack, glowing brass lantern, runic walking staff, diegetic Verdant Sigil charm, and collision-avoiding third-person camera.
- **Creatures & Interactions**: Deterministic finite-state AI with distance throttling, centralized nearest-target `[E]` interaction prompts, and Bestiary progression (`Unknown -> Observed -> Documented -> Understood`).
- **Archive Journal & Illustrated Map**: 5-section Journal (`Atlas`, `Bestiary`, `Artifacts`, `Memories`, `Mysteries` with SVG Clue Graph) + illustrated SVG region maps with live traveler position & facing arrow.
- **Atmospheric Web Audio Engine**: Region-specific ambient music, forest wind, birds, footsteps, creature chimes, discovery chords, portal resonance, live volume sliders, and accessible audio captions.
- **Zero-Config Local Persistence**: Versioned Zod-validated browser save persistence across reloads (`Continue` journey works immediately on Vercel with no external database required).
- **No Blender Required**: Built with 71 verified CC0 1.0 `.glb` models from Kenney (2.03 MB total), documented in [docs/ASSET_CREDITS.md](docs/ASSET_CREDITS.md).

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
