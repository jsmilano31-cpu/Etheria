# ETHERIA — Game Design Document (Summary)

Primary source of truth: `ETHERIA_Implementation_Blueprint.md` (Part I).

## Core Loop

`Explore -> Notice -> Investigate -> Discover -> Record -> Unlock -> Explore further`

## Player Controls (Desktop MVP)

- `W / A / S / D` — Camera-relative movement
- `Mouse` — Rotate centered third-person follow camera
- `Shift` — Run
- `Space` — Jump (optional per traversal design)
- `E` — Contextual interact / inspect
- `J` — Open Journal overlay
- `M` — Open illustrated Region Map
- `Esc` — Pause / close active overlay
- `Mouse Wheel` — Modest camera zoom range

## MVP Vertical Slice

- **Hub:** The Nexus (compact environment, World Tree, Archive interaction, portal to Verdant Hollow, visible locked future portal).
- **Region 01:** Verdant Hollow (Arrival Glade, Oldroot Path, Whispering Shrine, Abandoned Hamlet, Mosslight Cave, Rootbound Gate).
- **Creatures:** Mossling, Lumen Moth, Root Guardian (deterministic finite-state machines; no combat required).
- **Primary Artifact:** Verdant Sigil (activates Whispering Shrine response, records lore, triggers visual change on the World Tree).
- **Journal Sections:** Atlas, Bestiary, Artifacts, Memories, Mysteries (clue-graph structure).
