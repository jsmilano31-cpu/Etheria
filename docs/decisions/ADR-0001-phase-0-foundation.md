# ADR-0001: Phase 0 Technology Stack & Foundation Boundaries

- **Status:** Accepted
- **Date:** 2026-12-19
- **Phase:** Phase 0 — Foundation

## Context

ETHERIA requires a stable, strict TypeScript browser foundation that supports Next.js App Router, React Three Fiber, Drei, Rapier physics, Zustand, Zod, Vitest, and Playwright without peer dependency conflicts or server-side execution of browser-only 3D APIs.

## Decisions

1. **Next.js 16 + React 19 + R3F v9 / Drei v10 / Rapier v2:** Verified peer compatibility across `next@^16.5.3`, `react@^19.3.1`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`, `@react-three/rapier@^2.2.0`, and `three@^0.187.0`.
2. **TypeScript 5.9.x & ESLint 9.x:** Pinned `typescript@^5.9.3` (satisfying `eslint-config-next@16.5.3`'s `<6.1.0` peer bound) and `eslint@^9.39.5` (satisfying `eslint-plugin-react` and `eslint-plugin-jsx-a11y` peer bounds) for clean, warning-free linting and type-checking.
3. **Client-Only Runtime Host:** `/play` mounts `PlayViewportHost` (`"use client"`) which dynamically imports `PlayShell` with `ssr: false`, wrapped in `GameErrorBoundary`. All future R3F/Rapier modules mount inside this boundary so SSR never invokes DOM/WebGL globals.
4. **Deferred Persistence SDK:** `@supabase/supabase-js` is deferred until Phase 7 (Persistence) to avoid unused dependencies during Phases 0–6, while `.env.example` and `src/lib/env.ts` already enforce strict public/server env separation.
5. **Testing Infrastructure:** Vitest (`jsdom` + `@testing-library/react`) handles unit and integration tests; Playwright handles browser verification in `tests/e2e/`.

## Consequences

- Zero peer dependency overrides required at install time.
- Clean separation between Next.js SSR routes and browser-only 3D game runtime.
- Clear upgrade path when Supabase persistence is introduced in Phase 7.
