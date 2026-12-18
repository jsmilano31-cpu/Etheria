# ETHERIA — Technical Architecture

This document defines the architectural boundaries enforced across ETHERIA, derived from the canonical implementation blueprint.

---

## 1. Strict Layer Separation

Code must remain cleanly separated into the following layers:

1. **Application & Routing (`src/app/`)**: Next.js App Router layouts, metadata, route boundaries, error/not-found fallbacks. Must remain SSR-safe.
2. **Presentation & Shell (`src/components/`)**: Title screen, loading shell, error boundary, HUD, journal, map, pause/settings menus.
3. **Game Rendering (`src/game/canvas/`, `src/game/environment/`)**: React Three Fiber `<Canvas>`, lighting, fog, instanced meshes, scene composition.
4. **Game Simulation & Runtime (`src/game/runtime/`)**: Core loop coordination, clock, typed game events — kept outside frequent React renders.
5. **Character & Camera (`src/game/character/`, `src/game/camera/`)**: Physics-backed capsule movement, camera-relative direction, animation state machine, centered third-person camera with collision.
6. **Physics (`src/game/physics/`)**: Rapier world setup, static colliders, character/camera raycasts.
7. **Region Management (`src/game/regions/`)**: Manifest-driven region loading, spawn placement, state restoration, and deterministic GPU/listener disposal.
8. **Creatures (`src/game/creatures/`)**: Deterministic finite-state AI with distance-throttled updates.
9. **Interactions & Discoveries (`src/game/interactions/`, `src/game/discoveries/`)**: Nearest-target detection, contextual prompt arbitration, idempotent discovery events.
10. **World Data (`src/game/data/`)**: Static typed manifests for regions, creatures, artifacts, discoveries, and canonical lore.
11. **Shared UI State (`src/stores/`)**: Focused Zustand stores for UI/shell/session state (never per-frame position/velocity mutations).
12. **Persistence & Services (`src/services/`)**: Supabase client wrappers, versioned save service, asset utilities (introduced in Phase 7).

---

## 2. SSR / Client Boundary Rules

- Never access `window`, `document`, `navigator`, `WebGLRenderingContext`, or Web Audio APIs during server rendering or module initialization.
- The 3D runtime and client game shell live behind `next/dynamic(..., { ssr: false })` mounted from a dedicated client host (`src/components/shell/PlayViewportHost.tsx`) wrapped in `GameErrorBoundary`.
- Environment variables are validated via `src/lib/env.ts` using Zod:
  - Browser code may only call `getPublicEnv()`.
  - `getServerEnv()` throws immediately if invoked in a browser context, protecting `SUPABASE_SERVICE_ROLE_KEY`.

---

## 3. Simulation & Performance Rules

- Drive movement, camera tracking, physics, and creature updates inside R3F `useFrame` loops and refs — **never** via per-frame `setState` or Zustand writes.
- Use GSAP strictly for title, overlay, and interface transitions — never for physics or gameplay simulation.
- Load only the active region plus required shared assets. Dispose geometries, materials, textures, audio nodes, and event listeners on region unload.
- Prefer instancing for repeated props/foliage and limit real-time shadow casters.
- Provide `low`, `medium`, and `high` quality presets alongside `prefers-reduced-motion` support.
