# ETHERIA

> _A world worth getting lost in._

ETHERIA is a browser-based, stylized low-poly third-person fantasy exploration game. Players awaken in **The Nexus**, step through an ancient portal into **Verdant Hollow**, observe woodland creatures (**Mossling**, **Lumen Moth**, **Root Guardian**), investigate ruins, claim the **Verdant Sigil**, awaken the **Whispering Shrine**, map clues to **The Great Silence**, and witness **The World Tree** transform upon returning to The Nexus.

---

## Implemented MVP Highlights

- **Cinematic Title Screen (`/`)**: Lightweight standalone 3D Nexus vista, GSAP arrival fade, dynamic `Continue` (when save exists), `New Journey`, `Settings`, `Account`, `Credits`, `Privacy`.
- **Two Independently Loaded 3D Regions (`/play`)**:
  - **The Nexus**: Floating central hub with evolving World Tree, The Archive, Traveler's Rest (4 selectable explorer outfits), The Observatory, active Verdant Hollow Portal, and three sealed future portals (`Aether Peaks`, `Solmara`, `Nymora`).
  - **Verdant Hollow**: Sculpted heightfield forest valley with 6 landmarks (`Arrival Glade`, `Oldroot Path`, `Abandoned Hamlet`, `Mosslight Cave`, `Whispering Shrine`, `The Rootbound Gate`), meandering stream with timber footbridge, instanced CC0 low-poly trees/rocks/flora, and bioluminescent cave grotto.
- **Physics-Backed Third-Person Controller & Camera**: Rapier capsule controller, camera-relative WASD + Shift run + Space jump, `Three.js AnimationMixer` skeletal animations (`idle`, `walk`, `sprint`, `jump`, `fall`, `interact-right`, `emote-yes`), and collision-avoiding third-person follow camera with pointer lock + drag fallback and zoom.
- **Creatures & Interactions**: Deterministic finite-state AI with distance throttling, centralized nearest-target `[E]` interaction prompts, and Bestiary progression (`Unknown -> Observed -> Documented -> Understood`).
- **Archive Journal & Illustrated Map**: 5-section Journal (`Atlas`, `Bestiary`, `Artifacts`, `Memories`, `Mysteries` with SVG Clue Graph) + illustrated SVG region maps with live traveler position & facing arrow.
- **Atmospheric Web Audio Engine**: Region-specific ambient music, forest wind, birds, footsteps, creature chimes, discovery chords, portal resonance, live volume sliders, and accessible audio captions.
- **Persistence & Supabase**: Immediate offline-safe LocalStorage Guest saves + Supabase PostgreSQL migrations with Row Level Security (`supabase/migrations/`) and `/account` cloud sync UI.
- **No Blender Required**: Built with 71 verified CC0 1.0 `.glb` models from Kenney (2.03 MB total), fully documented in [docs/ASSET_CREDITS.md](docs/ASSET_CREDITS.md).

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
cp .env.example .env.local   # Optional: only needed to customize URLs or connect Supabase
npm run dev                  # Open http://localhost:3000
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

## Supabase & Vercel Deployment

1. Create a Supabase project and run [supabase/migrations/20261219000001_initial_etheria_schema.sql](supabase/migrations/20261219000001_initial_etheria_schema.sql) in the SQL Editor (or via `supabase db push`).
2. Configure environment variables locally (`.env.local`) and in Vercel Project Settings:
   - `NEXT_PUBLIC_APP_ENV=production`
   - `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app`
   - `NEXT_PUBLIC_SUPABASE_URL=<your-project-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>`
   - _(Never expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix.)_
3. Deploy to Vercel (`vercel --prod` or connect your Git repository; Next.js App Router is detected automatically).

---

## Documentation

- [Deployment Guide (Vercel + Supabase)](docs/DEPLOYMENT.md)
- [Asset Credits & Licenses](docs/ASSET_CREDITS.md)
- [Project Status](docs/PROJECT_STATUS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database & RLS Design](docs/DATABASE.md)
- [Asset Pipeline (No Blender)](docs/ASSET_PIPELINE.md)
- [Canonical Glossary](docs/worldbuilding/glossary.md)
