# ETHERIA — UI / UX Specification (Summary)

Primary source of truth: `ETHERIA_Implementation_Blueprint.md` (Part III).

## Design Principles

- The world is the primary visual focus; keep HUD minimal and atmospheric.
- Avoid generic SaaS dashboards, admin layouts, excessive floating cards, and cluttered markers.
- Prioritize typography, smooth transitions, readable book/archive journal layouts, and contextual prompts.

## Routes

- `/` — Cinematic title / arrival experience
- `/play` — Client-only 3D game shell, HUD, and overlays
- `/settings` — Display, audio, control, and accessibility preferences
- `/account` — Traveler profile and cloud save management (Phase 7)
- `/credits` — Credits
- `/privacy` — Privacy notice

## Accessibility & Recovery

- Keyboard navigation across menus and overlays; gameplay input locks whenever modal UI has focus.
- Respect `prefers-reduced-motion` and provide in-app reduced motion toggle.
- Provide clear compatibility and recovery screens for missing WebGL, asset load errors, and runtime faults.
