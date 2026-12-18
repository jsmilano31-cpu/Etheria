# ETHERIA --- Complete Implementation Blueprint

**Document type:** Game Design Document + Worldbuilding Bible + UI/UX
Specification + Technical Architecture + Database Design + Asset
Pipeline + Development Roadmap\
**Project status:** Creative direction finalized; implementation
planning\
**Working title:** ETHERIA\
**Tagline:** A world worth getting lost in.\
**Platform:** Desktop web first; responsive companion experience later\
**Initial release model:** Single-player exploration; multiplayer
designed for later, not implemented in MVP

---

# 0. Executive Summary

ETHERIA is a browser-based, third-person fantasy exploration experience
set in an original fictional universe. Players arrive in a mysterious
world divided into distinct regions, explore environments, encounter
creatures, investigate ancient structures, collect artifacts, and
assemble fragments of a larger history.

The website itself is the game. Players enter through a cinematic title
experience and transition into a central hub called **The Nexus**. From
the hub, they travel to individually loaded regions. The first playable
region is **Verdant Hollow**, a lush forest containing abandoned
settlements, ancient shrines, unusual wildlife, and the first clues to
the world's central mystery.

The project prioritizes a polished, small, complete vertical slice over
a large unfinished world.

## Final creative decisions

Area Decision

---

Genre Fantasy exploration / light adventure
Visual direction Stylized low-poly
Camera Centered third-person follow camera
Player mode Single-player initially
Future multiplayer Possible later expansion
World structure Central hub with individually loaded regions
First playable region Verdant Hollow
Core activities Explore, observe, investigate, collect, discover
Framework Next.js + TypeScript
3D rendering Three.js + React Three Fiber
Physics Rapier
State Zustand
Backend Supabase
3D content Blender, exported as GLB/glTF
Deployment Vercel + Supabase

## Product principles

1.  **The world is the interface.** Avoid conventional website
    navigation while the player is exploring.
2.  **Discovery is the reward.** Do not require combat or grinding to
    make exploration meaningful.
3.  **Show, don't explain.** Use landmarks, ruins, environmental
    details, sound, and discovered records to communicate lore.
4.  **Small, polished environments.** Build one excellent region before
    expanding.
5.  **Performance is a design requirement.** A beautiful world that
    stutters or takes too long to load is not successful.
6.  **Expandable foundations, restrained MVP.** Keep region, creature,
    discovery, and interaction systems data-driven without building
    speculative systems prematurely.

---

# PART I --- GAME DESIGN DOCUMENT

# 1. Game Overview

## 1.1 High concept

A traveler awakens in an unfamiliar universe and discovers a network of
isolated regions left behind after an ancient event known as **The Great
Silence**. By exploring the world, documenting its inhabitants, and
investigating forgotten structures, the player gradually reconstructs
what happened.

## 1.2 Player fantasy

The player should feel like: - An explorer entering a world that existed
long before them. - A curious traveler who can approach and study
unfamiliar creatures. - An archaeologist piecing together fragments of a
lost civilization. - A quiet witness to a world that is slowly revealing
its secrets.

## 1.3 Target experience

The primary experience is relaxed, atmospheric exploration with moments
of mystery and discovery.

The MVP is not: - A competitive multiplayer game. - A combat-focused
RPG. - A large procedural open-world survival game. - A complex
character progression simulator. - A social platform with chat and
user-generated worlds.

These may be considered later only if the core experience succeeds.

## 1.4 Target audience

- Players who enjoy exploration-focused games.
- People interested in fantasy worlds, creatures, and environmental
  storytelling.
- Casual players who prefer discovery over competitive mechanics.
- Visitors who want a short immersive browser experience.

## 1.5 Session design

A typical short session should offer: 1. A clear place to explore. 2. At
least one visible landmark or point of interest. 3. A nearby interaction
or discovery. 4. A meaningful journal update or collectible. 5. A reason
to return to the Nexus or continue exploring.

Design for both 5--10 minute visits and longer exploration sessions.

# 2. Core Gameplay Loop

The main loop is:

**Explore → Notice → Investigate → Discover → Record → Unlock → Explore
further**

### 2.1 Explore

The player moves through a region using a third-person character
controller. Landmarks, paths, lighting, sound, and environmental
composition guide attention without filling the world with objective
markers.

### 2.2 Notice

The player notices a creature, unusual object, structure, symbol, sound,
or environmental anomaly.

### 2.3 Investigate

The player approaches, observes, inspects, or interacts with the
discovery. Interactions should be contextual and readable.

### 2.4 Discover

The player receives a new journal entry, creature record, artifact,
memory fragment, location record, or access unlock.

### 2.5 Record

The discovery is stored in the in-game journal and persisted to the
player's save data.

### 2.6 Unlock

Some discoveries activate mechanisms, reveal paths, restore hub
features, or unlock access to other regions.

# 3. Player Controls and Character

## 3.1 Camera

Use a centered third-person follow camera: - Camera follows behind the
character. - Mouse movement rotates the camera. - Camera distance
supports a modest zoom range. - Camera collision prevents clipping
through walls and terrain. - Camera smoothing avoids abrupt movement. -
Character movement is camera-relative. - Camera pitch is clamped to
prevent disorienting angles.

Avoid a permanently fixed camera. The player should be able to look
around independently while moving.

## 3.2 Desktop controls

Input Action

---

W / A / S / D Move
Mouse movement Rotate camera
Shift Run
Space Jump
E Interact / inspect
J Open journal
M Open map
Esc Pause / close overlay
Mouse wheel Camera zoom

Controls must be remappable in a future settings iteration. MVP may use
fixed bindings with an on-screen controls guide.

## 3.3 Character controller requirements

- Character movement uses a physics-backed capsule controller.
- Movement is relative to camera orientation.
- Acceleration and deceleration should feel responsive but not
  twitchy.
- Jumping is optional for MVP if traversal design does not require it.
- Ground detection must be stable on slopes and uneven terrain.
- Character must not pass through static collision geometry.
- Character animation state must follow movement state.
- Character should turn smoothly toward movement direction.
- Prevent movement when modal UI or pause state captures input.

## 3.4 Animation states

Initial animation states: - Idle - Walk - Run - Jump / fall, if jumping
is enabled - Interact - Inspect / discovery reaction

Use a simple animation state machine. Avoid complex animation blending
until the basic controller is stable.

# 4. World Structure

ETHERIA uses a **hub-based world with individually loaded regions**.

The Nexus is the persistent central hub. Each region is a separately
authored and loaded scene with its own assets, lighting, audio,
interactions, and discovery data.

## 4.1 The Nexus --- Central Hub

Purpose: - First explorable location after the title sequence. - Safe
return point. - Main region-selection location. - Place to review
discoveries. - Narrative anchor connecting all regions.

Key landmarks: 1. **The World Tree:** Ancient structure associated with
the regions. 2. **The Archive:** Journal and collected knowledge
represented in-world. 3. **Portal Grounds:** Region access points. 4.
**Traveler's Rest:** Character appearance and settings. 5. **The
Observatory:** Long-term mystery and world-state presentation.

MVP hub scope: - One compact environment. - One spawn point. - One
portal or gate to Verdant Hollow. - One visible locked portal to suggest
future expansion. - One interaction point for the journal or archive. -
A clear return route from the first region.

The hub should visually react to progress. For example, the first
artifact can activate a small light or symbol on the World Tree.

## 4.2 Region 01 --- Verdant Hollow

**Role:** First playable region and tutorial-by-exploration.

Visual identity: - Emerald and moss-green palette. - Giant stylized
trees. - Ferns, mushrooms, vines, and soft ground cover. - Warm shafts
of sunlight. - Mist in distant forest areas. - Weathered stone and
abandoned wooden structures. - Small streams and a concealed cave.

Landmarks: 1. **Arrival Glade:** Spawn area and first orientation point. 2. **Oldroot Path:** Main trail through the forest. 3. **Whispering
Shrine:** First ancient structure and interaction. 4. **Abandoned
Hamlet:** Environmental storytelling and optional discoveries. 5.
**Mosslight Cave:** Small optional sub-area. 6. **The Rootbound Gate:**
Main progression landmark and region exit/return point.

MVP boundaries: - Create a deliberately bounded environment. - Use
terrain, foliage, rocks, and sightlines to make the region feel larger
than its actual walkable area. - Use paths, cliffs, water, dense
vegetation, and blocked gates to guide players. - Do not attempt a
seamless continent in the first release.

## 4.3 Future regions

These are worldbuilding targets, not MVP commitments.

### Aether Peaks --- The Floating Kingdom

- Floating islands, suspended bridges, sky ruins, wind phenomena.
- Flying creatures and observatories.
- Mystery: What keeps the islands suspended?

### Solmara --- The Forgotten Desert

- Buried cities, sandstone structures, sandstorms, underground
  passages.
- Fossils and mechanical remnants.
- Mystery: Why was the civilization buried?

### Nymora --- The Sunken Realm

- Underwater ruins, bioluminescent caves, coral structures.
- Aquatic creatures and submerged temples.
- Mystery: Why was the kingdom submerged?

### The Shattered Expanse --- The Forbidden Realm

- Distorted terrain, floating fragments, unusual lighting, unstable
  structures.
- Rare and unfamiliar creatures.
- Mystery: What truly happened during the Great Silence?

## 4.4 Region loading lifecycle

Each region must have a manifest containing: - Region ID and display
name. - Scene entry point. - Spawn position and orientation. - Required
asset bundle or asset paths. - Environment configuration. - Lighting and
fog configuration. - Audio configuration. - Collision configuration. -
Interaction definitions. - Discovery definitions. - Region bounds and
navigation constraints.

Loading flow: 1. Player activates a portal or region entry. 2. Save
current region progress. 3. Display a themed loading transition. 4. Load
the destination region assets and scene. 5. Initialize physics and
collision. 6. Place the player at the destination spawn. 7. Restore
region discovery state. 8. Fade into gameplay and release controls.

Do not load every region's high-resolution assets into memory at once.

# 5. Creatures and Bestiary

Creatures should make the world feel inhabited. They are not all
enemies.

## 5.1 Creature classes

---

Class Purpose Example behavior

---

Wanderers Common wildlife Roam, graze, flee, rest

Guardians Protect important sites Observe, warn, block
access

Spirits Mysterious inhabitants Appear under specific
conditions

Ancient Ones Rare lore-linked Trigger unique
creatures discoveries

Corrupted Changed by the Great Avoid or react
Silence unpredictably
-----------------------------------------------------------------------

## 5.2 MVP creature set

Start with three creatures, not dozens.

### Mossling

- Small forest wanderer.
- Curious and non-hostile.
- Hides when approached too quickly.
- Can lead the player toward a nearby point of interest.

### Lumen Moth

- Small glowing flying creature.
- Appears near ancient structures or at dusk.
- Its movement can draw attention toward a hidden symbol.
- Provides a visual and audio cue.

### Root Guardian

- Large dormant guardian near the Whispering Shrine.
- Does not need combat.
- Reacts to the first artifact.
- Becomes a narrative landmark.

## 5.3 Creature AI architecture

Use simple, deterministic finite-state machines for MVP.

Possible states: - Idle - Wander - ObservePlayer - ApproachInterest -
Flee - ReturnToHome - SpecialReaction

Each creature definition should be data-driven: - Creature ID - Name -
Description - Region - Model asset - Animation mapping - Habitat -
Behavior configuration - Discovery requirements - Journal content

Do not use an LLM or expensive remote AI service for creature behavior.
Local state machines are sufficient.

## 5.4 Bestiary discovery

A creature entry can have stages: 1. Unknown silhouette. 2. Observed. 3.
Documented. 4. Fully understood, if optional conditions are met.

Store the discovery stage and relevant timestamps. Avoid requiring the
player to collect every creature to complete the main story.

# 6. Discovery, Artifact, and Lore Systems

## 6.1 Discovery types

- Location discovery
- Creature observation
- Artifact collection
- Lore fragment
- Environmental clue
- Secret area
- World mechanism

## 6.2 Artifact design

The first artifact is the **Verdant Sigil**.

It is found near the Whispering Shrine. When activated: - The shrine
responds with light and sound. - A brief memory sequence or visual echo
appears. - The journal records a lore fragment. - The Nexus World Tree
gains a small visual change. - The first region's main mystery advances.

The artifact should be a narrative object, not simply an inventory item
with a numeric bonus.

## 6.3 Journal

Sections: - **Atlas:** Discovered regions and locations. - **Bestiary:**
Creatures observed. - **Artifacts:** Collected objects. - **Memories:**
Lore fragments and historical records. - **Mysteries:** Questions and
clue connections.

Journal requirements: - Opens as an overlay without unloading the 3D
scene. - Pauses or suppresses player movement while open. - Supports
keyboard and mouse navigation. - Shows locked entries as silhouettes or
hints where appropriate. - Clearly distinguishes discovered and
undiscovered entries. - Persists progress to the player save.

## 6.4 Mystery system

Use a clue graph rather than a rigid quest checklist.

Example: - Clue A: A symbol in the Whispering Shrine. - Clue B: The same
symbol in the abandoned hamlet. - Clue C: A memory fragment from the
Verdant Sigil. - Connection: The symbols refer to an ancient network
linked to the World Tree.

The UI can show a mystery entry with collected clues and a short
player-facing summary. The game should not automatically reveal every
answer.

# 7. Progression and Rewards

MVP progression should be exploration-based.

Rewards: - Journal entries. - Region completion milestones. - Hub visual
changes. - New routes or interactions. - Cosmetic unlocks later. -
Optional lore and secrets.

Avoid: - XP grinding. - Random loot boxes. - Pay-to-progress. -
Competitive rankings. - Mandatory combat.

A simple region completion model: - Main discovery completed. - Optional
locations discovered. - Creature records completed. - Lore fragments
collected.

Completion percentages are optional and should never make exploration
feel like a checklist.

# 8. Audio and Atmosphere

Each region needs an audio identity.

Verdant Hollow: - Soft wind through leaves. - Distant birds and
insects. - Small water ambience. - Subtle magical tones near points of
interest. - Distinct audio cue for successful discovery.

Nexus: - Spacious, calm ambience. - Low resonant tones around the World
Tree. - Portal activation sound.

Audio requirements: - Master, music, ambience, and effects volume
controls. - Audio should not autoplay before browser interaction where
restricted. - Use spatial audio selectively. - Avoid continuous loud
effects. - Respect reduced-motion and accessibility settings where
applicable.

---

# PART II --- WORLDBUILDING BIBLE

# 9. Universe Identity

## 9.1 The world

ETHERIA is a world whose regions were once connected by an ancient
network. Its geography, ruins, creatures, and magical phenomena are
remnants of a civilization that understood a force now poorly understood
by the inhabitants.

The world should feel ancient, beautiful, and slightly unsettling.

## 9.2 The Great Silence

The Great Silence is the defining historical event.

Known facts: - It occurred long before the player's arrival. -
Communication and travel between regions stopped. - Ancient structures
became dormant. - Many settlements were abandoned. - The natural world
changed. - Some creatures began displaying unusual behaviors.

Unknown facts: - What caused the event. - Whether it was an accident,
deliberate action, or consequence. - Whether the ancient civilization
disappeared or transformed. - Why the player can activate certain
structures. - Whether the World Tree caused, prevented, or survived the
event.

Keep these unknowns intentional. Do not write a complete explanation
into early-game dialogue.

## 9.3 The World Tree

The World Tree is a central symbol and a major narrative structure.

It is not necessarily a literal biological tree. It may be an ancient
living mechanism, a network, or something that predates the known
civilization.

Narrative functions: - Connects the regions. - Reflects player
discoveries. - Anchors the Nexus. - Provides visual progression. -
Becomes increasingly important as the mystery unfolds.

## 9.4 Story delivery principles

- No long exposition dump at the beginning.
- Let players learn through objects, architecture, creature behavior,
  and short text fragments.
- Keep discovered lore concise.
- Use optional details for deeper worldbuilding.
- Make mysteries understandable enough to invite curiosity, but not so
  explicit that they remove wonder.
- Avoid contradicting established canon.

## 9.5 Naming conventions

Names should feel distinct but pronounceable.

Examples: - Places: Verdant Hollow, Aether Peaks, Solmara, Nymora. -
Structures: Whispering Shrine, Rootbound Gate, The Archive. - Events:
The Great Silence. - Artifacts: Verdant Sigil. - Creatures: Mossling,
Lumen Moth, Root Guardian.

Maintain a world glossary in `/docs/worldbuilding/glossary.md`.

## 9.6 Canon management

Every lore entry should include: - Unique ID. - Canon status: draft,
approved, deprecated. - Region or subject. - Short description. - Full
internal notes. - Player-facing text. - Dependencies or related
entries. - First appearance / planned appearance.

The coding agent must not invent new canon while implementing features.
If content is missing, create a clearly marked placeholder and request
approval.

---

# PART III --- UI/UX SPECIFICATION

# 10. Experience Flow

The player journey:

1.  Title / arrival screen.
2.  New game or continue.
3.  Short cinematic transition.
4.  Nexus spawn.
5.  Minimal controls hint.
6.  Explore the hub.
7.  Enter Verdant Hollow.
8.  Discover and investigate.
9.  Open journal.
10. Return to Nexus.
11. See world-state response.
12. Save and exit.

## 10.1 Title screen

Visual: - Cinematic view of the Nexus or a distant world vista. -
ETHERIA wordmark. - Tagline: "A world worth getting lost in." - Subtle
environmental movement. - Ambient sound only after user interaction.

Actions: - New Journey - Continue (only if a save exists) - Settings -
Credits

The title screen should load quickly and must not require the entire
game world to be downloaded.

## 10.2 In-game HUD

Keep the game view dominant.

HUD layout: - Top-left: region name and small location label. -
Top-right: compact icons for journal, map, settings. - Bottom-center:
contextual interaction prompt. - Bottom-left: optional discovery or
progress indicator. - Center: no permanent crosshair unless later
gameplay requires it.

HUD should fade or reduce visual prominence when the player is not
interacting.

## 10.3 Journal UI

Use a book/archive-inspired visual treatment, but prioritize
readability.

Layout: - Left navigation for Atlas, Bestiary, Artifacts, Memories,
Mysteries. - Main content panel. - Detail view with illustration,
discovered state, description, and related entries. - Search/filter can
be added after core content exists.

## 10.4 Map UI

MVP map: - Stylized illustrated map of the current region. - Player
location. - Discovered landmarks. - Undiscovered areas represented
subtly. - No excessive waypoint markers.

The map is not a live 3D minimap in the first release.

## 10.5 Interaction UX

Every interactable object should have: - A clear interaction range. - A
visual or spatial cue. - A contextual prompt. - A consistent input. -
Feedback on success or failure.

Interaction flow: 1. Player enters range. 2. Nearest valid interaction
is selected. 3. Prompt appears. 4. Player presses E. 5. Input is locked
as needed. 6. Interaction runs. 7. Discovery event fires if relevant. 8.
Journal and save state update. 9. Control returns to player.

Do not allow several overlapping prompts to appear at once.

## 10.6 Pause and settings

Settings: - Master volume. - Music volume. - Ambience volume. - Effects
volume. - Mouse sensitivity. - Camera sensitivity. - Camera distance. -
Graphics quality preset. - Fullscreen toggle. - Key bindings in a later
release. - Reduced motion. - Quality/performance mode.

## 10.7 Accessibility

- Readable text sizes and contrast.
- Captions or text equivalents for important audio clues.
- Remappable controls in a later milestone.
- Reduced camera shake and reduced motion.
- Avoid color-only communication.
- Support keyboard navigation in menus.
- Provide a way to pause the game.
- Respect browser focus and prevent gameplay controls while typing in
  UI.

## 10.8 Responsive strategy

**MVP target:** Desktop browser with keyboard and mouse.

Tablet/mobile: - Do not promise full-quality mobile gameplay until
performance and controls are tested. - Build responsive title, journal,
settings, and account UI. - Consider virtual movement controls only
after desktop controller is stable. - Provide a low-quality rendering
mode for weaker devices.

---

# PART IV --- TECHNICAL ARCHITECTURE

# 11. System Overview

## 11.1 Architecture principles

- Keep the game simulation client-side.
- Keep UI state separate from simulation state.
- Use Supabase for identity and persistent player data.
- Do not send character position to the backend every frame.
- Use data-driven region and content definitions.
- Load only the current region and required shared assets.
- Keep multiplayer out of MVP interfaces except for clean extension
  points.
- Avoid premature microservices.

## 11.2 Stack

---

Layer Technology Responsibility

---

Web app Next.js App Router Shell, routing,
metadata, account pages

Language TypeScript Shared types and safer
contracts

UI React Menus, journal, HUD,
settings

3D Three.js Rendering

React integration React Three Fiber Scene composition

3D helpers Drei Camera, loaders,
environment helpers

Physics Rapier Character collision and
physical interactions

State Zustand UI and game state

Animation Three.js AnimationMixer Character and creature
/ R3F tools animation

Motion GSAP, selectively Title and UI
transitions

Backend Supabase Auth, database, storage

Validation Zod Runtime validation of
data and API payloads

Testing Vitest + Playwright Unit and browser tests

3D authoring Blender Models, rigs,
animations,
environments

Deployment Vercel Web hosting
-----------------------------------------------------------------------

Do not use GSAP to drive the game simulation or physics. Use it for
presentation transitions only.

## 11.3 High-level architecture

```mermaid
flowchart TD
    A[Browser] --> B[Next.js App]
    B --> C[Game Shell]
    B --> D[Account / Save UI]
    C --> E[React Three Fiber Canvas]
    C --> F[HUD and Menus]
    E --> G[Three.js Renderer]
    G --> H[Region Scene]
    G --> I[Character Controller]
    G --> J[Creature Systems]
    G --> K[Interaction System]
    I --> L[Game Runtime]
    J --> L
    K --> L
    F --> M[UI State - Zustand]
    L --> N[Game State - Zustand or Runtime Store]
    N --> O[Save Service]
    O --> P[Supabase]
    P --> Q[(PostgreSQL)]
    P --> R[Storage]
```

## 11.4 Runtime separation

Separate these concerns:

### Web application layer

- Routing.
- Authentication.
- Title screen.
- Settings pages.
- Account and save selection.
- Loading shell.
- Error boundaries.

### Game presentation layer

- HUD.
- Journal.
- Map.
- Dialogues.
- Contextual prompts.
- Pause screen.

### Game runtime layer

- Character movement.
- Camera.
- Physics.
- Interactions.
- Creature behavior.
- Region lifecycle.
- Discovery events.
- Time and environmental state.

### Persistence layer

- Save creation and loading.
- Discovery persistence.
- Player settings.
- Region state.
- Save version migrations.

Do not make React re-render the entire scene every animation frame. Use
refs, frame-loop updates, and focused stores for high-frequency runtime
data.

# 12. Next.js Application Design

Use Next.js App Router.

Suggested routes: - `/` --- title / landing. - `/play` --- game shell. -
`/settings` --- optional standalone settings. - `/account` --- account
management. - `/privacy` --- privacy information. - `/credits` ---
credits.

The game scene should be client-only where necessary. Load the 3D
runtime dynamically so server rendering does not attempt to access
browser-only APIs.

The 3D canvas should have a deliberate loading boundary and a useful
fallback screen.

# 13. Game Runtime Modules

## 13.1 Character module

Responsibilities: - Read movement input. - Convert camera-relative input
to movement direction. - Apply physics movement. - Detect grounded
state. - Update animation state. - Expose interaction origin. - Handle
pause and input lock.

## 13.2 Camera module

Responsibilities: - Follow player. - Read pointer input. - Clamp
pitch. - Support zoom. - Resolve collision. - Smooth movement. - Avoid
camera input when UI captures focus.

## 13.3 Region manager

Responsibilities: - Read region manifest. - Start region loading. -
Display progress. - Load required scene and assets. - Initialize physics
and interactions. - Spawn player. - Restore region state. - Unload
previous region. - Dispose GPU resources and event listeners.

## 13.4 Interaction module

Use an interface such as:

```ts
type InteractableDefinition = {
  id: string;
  type: "inspect" | "collect" | "activate" | "dialogue" | "portal";
  label: string;
  range: number;
  discoveryId?: string;
  enabled: boolean;
};
```

Requirements: - Range detection. - Nearest-target selection. -
Interaction priority. - Input lock. - Feedback. - Event dispatch. -
Persistence integration.

## 13.5 Discovery module

A discovery event should be independent of its visual presentation.

Example event:

```ts
type DiscoveryEvent = {
  discoveryId: string;
  discoveryType: "location" | "creature" | "artifact" | "lore" | "secret";
  regionId: string;
  discoveredAt: string;
};
```

On discovery: 1. Validate that the discovery exists. 2. Check whether it
is already recorded. 3. Update local runtime state. 4. Trigger
presentation feedback. 5. Queue persistence. 6. Update journal UI.

## 13.6 Creature module

- Spawn creature from region definitions.
- Assign home location.
- Run finite-state behavior.
- Update animation.
- Detect player proximity.
- Emit creature observation events.
- Sleep or reduce updates when far away.

Use distance-based update frequency to reduce CPU usage.

## 13.7 Save module

- Create a new save.
- Load a save.
- Save current region and spawn.
- Persist discoveries.
- Persist artifact collection.
- Persist region state.
- Handle retries and network failures.
- Validate save version.
- Support migrations.

Use local session state for responsiveness and Supabase as persistent
storage. For anonymous play, support a local guest save where feasible,
with an explicit migration/linking path if accounts are added.

# 14. Region Manifest Design

Each region should be described by typed data.

Example:

```ts
export type RegionManifest = {
  id: string;
  name: string;
  description: string;
  scenePath: string;
  spawn: {
    position: [number, number, number];
    rotation: number;
  };
  environment: {
    background: string;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    ambientIntensity: number;
  };
  audio: {
    music?: string;
    ambience?: string[];
  };
  discoveryIds: string[];
  interactableIds: string[];
};
```

Example file: `src/game/data/regions/verdant-hollow.ts`

Do not hardcode region-specific content inside generic runtime modules.

---

# PART V --- DATABASE DESIGN

# 15. Persistence Strategy

Use Supabase Auth and PostgreSQL.

For MVP: - Allow guest/local play if account creation is not yet
required. - Add optional account sign-in when persistent cloud saves are
introduced. - Associate cloud saves with authenticated users. - Never
expose the Supabase service-role key in the browser. - Use Row Level
Security on all player-owned tables. - Keep public lore and world
definitions separate from private player data.

## 15.1 Entity overview

```mermaid
erDiagram
    AUTH_USERS ||--o{ PLAYER_PROFILES : owns
    PLAYER_PROFILES ||--o{ GAME_SAVES : has
    GAME_SAVES ||--o{ PLAYER_DISCOVERIES : records
    GAME_SAVES ||--o{ PLAYER_ARTIFACTS : collects
    GAME_SAVES ||--o{ PLAYER_REGION_STATES : tracks
    REGIONS ||--o{ WORLD_LOCATIONS : contains
    REGIONS ||--o{ CREATURES : contains
    WORLD_LOCATIONS ||--o{ DISCOVERIES : references
    CREATURES ||--o{ DISCOVERIES : references
    REGIONS ||--o{ DISCOVERIES : contains
```

## 15.2 Tables

### `player_profiles`

Column Type Notes

---

`id` uuid Primary key; references auth user
`display_name` text Optional public display name
`avatar_key` text Selected character appearance
`created_at` timestamptz Creation time
`updated_at` timestamptz Last update

### `game_saves`

Column Type Notes

---

`id` uuid Primary key
`user_id` uuid Owner
`slot_number` integer Save slot
`save_name` text User-facing name
`current_region_id` text Current region
`spawn_state` jsonb Safe spawn location and orientation
`game_state` jsonb Small versioned state only
`save_version` integer Migration version
`created_at` timestamptz Creation time
`updated_at` timestamptz Last save

Constraint: unique `(user_id, slot_number)`.

Do not store large scene data, meshes, or per-frame movement history in
JSONB.

### `player_discoveries`

Column Type Notes

---

`id` uuid Primary key
`save_id` uuid Save owner
`discovery_id` text Static content ID
`discovery_type` text Location, creature, artifact, lore, secret
`region_id` text Region
`discovered_at` timestamptz Timestamp
`metadata` jsonb Small optional discovery details

Unique constraint: `(save_id, discovery_id)`.

### `player_artifacts`

Column Type Notes

---

`id` uuid Primary key
`save_id` uuid Save owner
`artifact_id` text Static artifact ID
`collected_at` timestamptz Timestamp
`state` jsonb Small activation state

Unique constraint: `(save_id, artifact_id)`.

### `player_region_states`

Column Type Notes

---

`id` uuid Primary key
`save_id` uuid Save owner
`region_id` text Region
`state` jsonb Small mutable region state
`updated_at` timestamptz Last update

Unique constraint: `(save_id, region_id)`.

### Static world content

Keep canonical content in version-controlled TypeScript/JSON
initially: - `regions` - `world_locations` - `creatures` - `artifacts` -
`discoveries` - `lore_entries`

Move static content into database-managed CMS tables only if an editor
workflow is genuinely needed.

## 15.3 RLS policies

For every player-owned table: - Enable RLS. - Allow SELECT only when the
owning save belongs to `auth.uid()`. - Allow INSERT only when the
referenced save belongs to `auth.uid()`. - Allow UPDATE only when the
referenced save belongs to `auth.uid()`. - Allow DELETE only when the
referenced save belongs to `auth.uid()`.

For `player_profiles`: - Users can read and update only their own
profile.

Never trust a client-supplied `user_id` without checking it against the
authenticated session.

## 15.4 Save reliability

- Debounce non-critical saves.
- Save immediately after important discoveries.
- Queue writes during transient network failure.
- Show a subtle save status.
- Do not block movement while a save request is in flight.
- Handle duplicate discovery writes idempotently.
- Use save versioning and migration functions.
- Do not overwrite a newer save with stale data.

---

# PART VI --- PROJECT FOLDER STRUCTURE

# 16. Suggested Repository Layout

```text
etheria/
├── public/
│   ├── assets/
│   │   ├── models/
│   │   ├── textures/
│   │   ├── audio/
│   │   ├── fonts/
│   │   └── images/
│   └── icons/
│
├── docs/
│   ├── GDD.md
│   ├── WORLDBUILDING.md
│   ├── UI_UX.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── ASSET_PIPELINE.md
│   ├── ROADMAP.md
│   ├── glossary.md
│   └── decisions/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── play/
│   │   │   └── page.tsx
│   │   ├── account/
│   │   └── privacy/
│   │
│   ├── components/
│   │   ├── shell/
│   │   ├── menus/
│   │   ├── journal/
│   │   ├── map/
│   │   └── shared/
│   │
│   ├── game/
│   │   ├── canvas/
│   │   ├── runtime/
│   │   │   ├── GameRuntime.ts
│   │   │   ├── GameClock.ts
│   │   │   └── GameEvents.ts
│   │   ├── character/
│   │   │   ├── PlayerController.ts
│   │   │   ├── PlayerModel.tsx
│   │   │   └── animation/
│   │   ├── camera/
│   │   ├── physics/
│   │   ├── regions/
│   │   │   ├── RegionManager.ts
│   │   │   ├── RegionLoader.ts
│   │   │   └── manifests/
│   │   ├── creatures/
│   │   │   ├── CreatureManager.ts
│   │   │   ├── CreatureAI.ts
│   │   │   └── behaviors/
│   │   ├── interactions/
│   │   ├── discoveries/
│   │   ├── journal/
│   │   ├── audio/
│   │   ├── environment/
│   │   └── data/
│   │       ├── regions/
│   │       ├── creatures/
│   │       ├── artifacts/
│   │       ├── discoveries/
│   │       └── lore/
│   │
│   ├── stores/
│   │   ├── game-ui.store.ts
│   │   ├── player.store.ts
│   │   └── save.store.ts
│   │
│   ├── services/
│   │   ├── supabase/
│   │   ├── save/
│   │   ├── analytics/
│   │   └── assets/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── styles/
│
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

Folder rules: - Keep React components out of core game simulation
modules. - Keep static world data separate from rendering code. - Keep
region-specific content separate from generic region infrastructure. -
Keep database access inside services. - Keep shared TypeScript types in
a stable location. - Avoid giant files that combine controls, rendering,
persistence, and UI.

---

# PART VII --- 3D ASSET PIPELINE

# 17. Blender to Browser Workflow

## 17.1 Asset categories

### Characters

- Player model.
- Creature models.
- Optional NPC models.

### Environment

- Terrain pieces.
- Trees and foliage.
- Rocks.
- Ruins and architecture.
- Bridges and props.
- Water and environmental set pieces.

### Interactive objects

- Artifacts.
- Shrines.
- Doors and gates.
- Collectibles.
- Portal structures.

### UI and presentation

- Icons.
- Journal illustrations.
- Loading artwork.
- Region maps.
- Title-screen background assets.

## 17.2 Blender standards

- Apply transforms before export.
- Use consistent scale and orientation.
- Use sensible object names.
- Separate reusable modular pieces.
- Keep origins and pivots intentional.
- Use low-complexity collision meshes.
- Avoid unnecessary modifiers in exported assets.
- Use a consistent material naming convention.
- Create LODs for larger or frequently repeated assets where
  beneficial.
- Keep source `.blend` files outside the runtime public asset
  directory.

## 17.3 Export format

Primary runtime format: **GLB**.

Use glTF/GLB for: - Meshes. - Materials. - UVs. - Skeletal rigs. -
Animation clips.

Use separate files or texture atlases for assets that benefit from
independent loading.

## 17.4 Asset budgets

Initial targets, not hard engine limits:

---

Asset Initial target

---

Player character 15k--35k triangles

Small creature 3k--12k triangles

Large creature 10k--25k triangles

Repeated environment prop 500--5k triangles

Hero landmark 10k--40k triangles

Texture size 512--2048 px depending on asset

Initial region download Aim for under 30--50 MB compressed,
then profile
-----------------------------------------------------------------------

Use mesh reuse, instancing, texture atlases, and compressed textures
where practical. Consider KTX2/Basis Universal for texture delivery and
Draco or Meshopt where compatible with the chosen loader pipeline.

## 17.5 Naming conventions

Examples: - `CHR_Player_Explorer_A` - `CRE_Mossling_A` -
`CRE_LumenMoth_A` - `ENV_Verdant_Tree_01` - `ENV_Ruin_Pillar_01` -
`PRP_VerdantSigil_01` - `INT_WhisperingShrine_01`

Use stable IDs for gameplay content: - `region.verdant_hollow` -
`creature.mossling` - `artifact.verdant_sigil` -
`discovery.verdant.whispering_shrine`

Do not use filenames as database identifiers.

## 17.6 Asset validation

Before an asset enters the game: - Check scale and orientation. - Check
material appearance in the browser. - Check missing textures. - Check
polygon and texture budgets. - Check animation playback. - Check
collision. - Check loading time. - Check whether the asset can be reused
or instanced.

Maintain an asset registry with path, ID, license/source, owner,
version, and optimization status.

Only use original, properly licensed, or verified permissively licensed
assets. Track attribution requirements.

---

# PART VIII --- PERFORMANCE AND QUALITY

# 18. Performance Strategy

A browser-based 3D experience must be designed around performance from
the beginning.

## 18.1 Rendering

- Use one primary WebGL canvas for the active gameplay scene.
- Avoid unnecessary post-processing.
- Use instancing for repeated foliage and props.
- Use frustum culling.
- Use LOD for distant assets.
- Limit real-time shadow casters.
- Use baked lighting where appropriate.
- Avoid excessive transparent materials.
- Avoid expensive full-screen effects.
- Dispose of unused geometries, materials, and textures.

## 18.2 Scene loading

- Load the title screen separately.
- Load shared character and UI assets as needed.
- Load only the active region.
- Preload only likely next-step assets.
- Show loading progress.
- Use compressed assets.
- Unload previous region resources correctly.

## 18.3 Quality presets

Setting Low Medium High

---

Pixel ratio Reduced Moderate Device-aware
Shadows Off / minimal Limited Selected hero shadows
Foliage density Low Medium High
Effects Minimal Standard Enhanced
Draw distance Shorter Medium Longer
Post-processing Off Minimal Selective

Quality settings should adapt to device capability, but players should
be able to override them.

## 18.4 Performance targets

Initial targets: - Aim for stable 60 FPS on a reasonable desktop. -
Provide a usable 30 FPS fallback on weaker hardware. - Keep startup and
region loading times measured and visible. - Avoid memory growth after
repeated region transitions. - Profile on integrated graphics as well as
discrete GPUs. - Test multiple browsers and screen sizes.

Treat these as targets to measure, not guarantees.

## 18.5 Failure handling

- WebGL unavailable: show a clear compatibility message.
- Asset load failure: show retry and safe return options.
- Save failure: preserve local progress and retry.
- Lost connection: allow current session to continue where safe.
- Unexpected runtime error: catch at game boundary and provide
  recovery UI.
- Browser tab hidden: pause or reduce simulation work appropriately.

---

# PART IX --- TESTING AND ACCEPTANCE CRITERIA

# 19. Testing Strategy

## 19.1 Unit tests

Test: - Discovery deduplication. - Region manifest validation. - Save
serialization and migration. - Creature state transitions. - Interaction
priority. - Player input lock behavior. - Progression rules.

## 19.2 Integration tests

Test: - Region loading and unloading. - Player spawn restoration. -
Discovery event to journal update. - Discovery event to save
persistence. - Portal transition. - Failed save and retry. -
Authenticated save ownership.

## 19.3 Browser tests

Use Playwright for: - Title screen rendering. - New game flow. - Game
loading fallback. - Menu interactions. - Journal open/close. - Settings
persistence. - Error handling.

Automated 3D interaction tests may need stable debug controls and
test-only scene fixtures.

## 19.4 MVP acceptance criteria

The MVP is ready when: 1. A visitor can open the site and reach the
title screen. 2. A new journey loads into the Nexus. 3. The player can
move and rotate the camera reliably. 4. The player can enter Verdant
Hollow. 5. The region loads without loading all other regions. 6. The
player can inspect at least three types of interactable objects. 7. At
least one creature has observable behavior. 8. The player can discover
the Verdant Sigil. 9. The journal records discoveries. 10. Progress
persists across a reload for supported save mode. 11. The player can
return to the Nexus. 12. The game remains usable on the agreed minimum
desktop hardware. 13. Repeated region transitions do not create
unbounded memory growth. 14. There are no critical console errors during
the main journey.

---

# PART X --- CODING-AGENT ROADMAP

# 20. Development Phases

The coding agent must work in small, verifiable milestones. Do not ask
it to generate the entire game in one pass.

## Phase 0 --- Repository and foundation

Tasks: - Create Next.js App Router project. - Configure TypeScript. -
Configure linting and formatting. - Install React Three Fiber, Three.js,
Drei, Rapier, Zustand, Zod. - Configure test tooling. - Create folder
structure. - Add environment variable validation. - Add README and
architecture docs. - Create a minimal route and loading shell.

Deliverable: A clean application that starts locally with a stable
architecture.

Acceptance: - `npm run dev` works. - TypeScript checks pass. - Lint
passes. - Basic route renders. - No browser-only APIs run during server
rendering.

## Phase 1 --- 3D canvas and character prototype

Tasks: - Create the game canvas. - Add a test floor and lighting. - Add
a placeholder player model. - Implement Rapier character collision. -
Implement camera-relative WASD movement. - Implement centered
third-person camera. - Add mouse look and camera collision. - Add
walk/run animation or temporary visual feedback. - Add pause/input lock
behavior.

Deliverable: A controllable character in a simple test environment.

Acceptance: - Character movement is responsive. - Camera does not clip
through basic obstacles. - Character cannot fall through the floor. - UI
focus disables gameplay input. - No unnecessary React re-rendering every
frame.

## Phase 2 --- First environment: Verdant Hollow blockout

Tasks: - Create terrain blockout. - Establish boundaries. - Add major
landmarks. - Add a navigable path. - Add collision. - Add basic foliage
and props. - Add lighting and fog. - Add ambient audio. - Add region
manifest.

Deliverable: A navigable first-region graybox with a recognizable visual
identity.

Acceptance: - The player can traverse the intended route. - Boundaries
work. - Landmarks are readable. - Performance is profiled before adding
detail.

## Phase 3 --- Interactions and discovery

Tasks: - Build interactable registry. - Add range detection. - Add
nearest-target selection. - Add contextual prompt. - Add inspect
interaction. - Add collectible interaction. - Add shrine activation. -
Add discovery event system. - Add feedback animation/audio.

Deliverable: A world where objects can be investigated and discoveries
are registered.

Acceptance: - Interaction selection is predictable. - One input
activates only the intended target. - Duplicate discovery events are
handled safely.

## Phase 4 --- Journal and lore

Tasks: - Build journal UI. - Add Atlas, Bestiary, Artifacts, Memories,
Mysteries sections. - Add content definitions. - Connect discovery
events to journal. - Add undiscovered states. - Add region map
illustration. - Add mystery clue connections.

Deliverable: A functional discovery journal.

Acceptance: - Every MVP discovery appears in the correct section. -
Entries persist in the active session. - Opening the journal locks
movement and closing it restores controls.

## Phase 5 --- Creatures

Tasks: - Import Mossling model. - Add idle and movement animations. -
Implement finite-state AI. - Add home position and wandering bounds. -
Add player proximity reaction. - Add Lumen Moth. - Add Root Guardian
reaction to the Verdant Sigil. - Connect observations to Bestiary.

Deliverable: Three recognizable creatures with distinct behavior.

Acceptance: - Creature AI is deterministic and testable. - Distant
creatures reduce update frequency. - Creature observation creates the
correct journal entry.

## Phase 6 --- Nexus and region transitions

Tasks: - Build Nexus environment. - Add World Tree landmark. - Add
Archive interaction. - Add portal grounds. - Add Verdant Hollow
portal. - Implement loading screen. - Implement region manager. -
Implement scene cleanup. - Add return-to-hub path. - Add visual hub
progression.

Deliverable: A complete hub-to-region-to-hub journey.

Acceptance: - Region transition is reliable. - Player spawns
correctly. - Previous region resources are disposed. - Discovery state
remains intact.

## Phase 7 --- Persistence and accounts

Tasks: - Create Supabase project. - Add migrations. - Add profile and
save tables. - Add RLS. - Add save service. - Add guest/local save
support if included. - Add authenticated cloud save. - Add save
versioning. - Add retry and offline-safe behavior. - Add continue
journey flow.

Deliverable: Progress can persist across sessions.

Acceptance: - Users cannot access other users' saves. - Important
discoveries save reliably. - Stale saves do not overwrite newer data. -
Save migration is tested.

## Phase 8 --- Polish and optimization

Tasks: - Replace blockout assets with optimized final assets. - Improve
animation and camera feel. - Improve audio. - Add quality presets. - Add
loading feedback. - Profile rendering and memory. - Test browser
compatibility. - Add accessibility improvements. - Fix visual and
interaction bugs.

Deliverable: A polished first playable release.

Acceptance: - MVP acceptance criteria are met. - No critical runtime or
persistence defects. - Performance is measured on target devices.

## Phase 9 --- Future expansion

Only after the first region is stable: - Expand Nexus. - Add Aether
Peaks. - Add Solmara. - Add Nymora. - Add Shattered Expanse. - Add
optional character cosmetics. - Add more mysteries and creatures. -
Evaluate multiplayer architecture and product value.

---

# PART XI --- CODING-AGENT OPERATING INSTRUCTIONS

# 21. Master Prompt

Use this as the primary instruction for the coding agent.

```text
You are the lead engineer responsible for implementing ETHERIA, a browser-based
third-person fantasy exploration experience.

SOURCE OF TRUTH:
Follow the project's Game Design Document, Worldbuilding Bible, UI/UX
Specification, Technical Architecture, Database Design, Asset Pipeline,
and Development Roadmap.

LOCKED CREATIVE DIRECTION:
- Stylized low-poly visual style.
- Centered third-person camera.
- Single-player first; multiplayer may be considered later.
- Hub-based world with individually loaded regions.
- The Nexus is the central hub.
- Verdant Hollow is the first playable region.
- Core gameplay is exploration, observation, investigation, collection,
  and lore discovery.

TECH STACK:
- Next.js App Router
- TypeScript
- Three.js
- React Three Fiber
- Drei
- Rapier
- Zustand
- Supabase
- Blender-authored GLB assets

ENGINEERING RULES:
1. Implement only the current roadmap phase.
2. Do not generate the whole game in one pass.
3. Read existing code before changing it.
4. Preserve working systems.
5. Use strict TypeScript types.
6. Separate rendering, runtime logic, UI, and persistence.
7. Keep world content data-driven.
8. Do not put game simulation in React state updates every frame.
9. Do not expose Supabase service-role credentials.
10. Do not implement multiplayer in the MVP.
11. Do not invent new world canon without approval.
12. Use placeholders when final art assets are unavailable.
13. Add tests for important game logic.
14. Profile performance before increasing scene complexity.
15. Document architecture decisions when changing foundational systems.

WORKFLOW:
A. Inspect the repository.
B. Summarize the current implementation.
C. Identify the smallest implementation task for the current phase.
D. Implement that task.
E. Run type checks, lint, and relevant tests.
F. Report changed files and verification results.
G. Identify blockers and the next smallest task.

Do not claim a phase is complete unless its acceptance criteria pass.

FIRST TASK:
Implement Phase 0 only. Establish the project foundation, dependencies,
folder structure, basic route, loading shell, and documentation.
Do not build the actual world yet.
```

## 21.1 Phase-specific prompt template

```text
We are implementing ETHERIA.

Current phase: [INSERT PHASE]
Current milestone: [INSERT MILESTONE]

Read the project documentation and inspect the existing repository.

Implement only the current milestone.

Before coding:
1. Explain the files and systems you will modify.
2. Identify dependencies.
3. Identify possible regressions.

After coding:
1. Run type checks.
2. Run lint.
3. Run relevant tests.
4. Report changed files.
5. Report what works and what remains incomplete.
6. Confirm acceptance criteria.

Do not skip ahead to another phase.
```

# 22. Recommended Development Order

Do not build systems in the order they appear visually.

Build in this dependency order:

1.  App foundation.
2.  3D canvas.
3.  Physics and character controller.
4.  Camera.
5.  Region lifecycle.
6.  Environment blockout.
7.  Interaction system.
8.  Discovery event system.
9.  Journal UI.
10. Creature behavior.
11. Nexus and portal transitions.
12. Persistence.
13. Art polish.
14. Optimization and release.

This prevents spending time polishing environments before the player can
reliably move through them.

---

# PART XII --- PROJECT MANAGEMENT AND RISKS

# 23. Major Risks

---

Risk Mitigation

---

Scope becomes too large One polished region before
expansion

Poor browser performance Profile early; instance assets and
use LOD

Character controller feels bad Prototype controls before world art

Asset pipeline becomes inconsistent Establish Blender naming and export
standards

State becomes tangled Separate runtime, UI, and
persistence

Region transitions leak memory Centralized resource ownership and
cleanup

Lore becomes inconsistent Maintain a canonical world bible

Cloud saves become unreliable Versioned saves, retries,
idempotent writes

Multiplayer complicates MVP Keep multiplayer out of initial
implementation
-----------------------------------------------------------------------

## 23.1 Definition of done

A feature is done only when: - It meets its stated acceptance
criteria. - It works with the current architecture. - It has appropriate
tests. - It handles expected failure cases. - It does not introduce
critical console errors. - It has been verified in the browser. - It is
documented where necessary.

## 23.2 Milestone tracking

Track each task with: - `NOT_STARTED` - `IN_PROGRESS` - `BLOCKED` -
`IN_REVIEW` - `DONE`

Keep a `docs/PROJECT_STATUS.md` file with: - Current phase. - Completed
milestones. - Active milestone. - Known bugs. - Decisions pending. -
Next tasks.

---

# PART XIII --- MVP SCOPE AND RELEASE DEFINITION

# 24. What the First Release Contains

## Must have

- Title screen.
- New journey.
- Nexus hub.
- Verdant Hollow.
- Third-person centered camera.
- Walking and running.
- Stable collision.
- Basic character animation.
- Interactive shrine.
- At least three interactable types.
- Three creature behaviors, with simpler behavior acceptable for the
  guardian.
- Verdant Sigil artifact.
- Journal with core sections.
- Discovery persistence.
- Hub/region transitions.
- Settings and pause.
- Loading and error states.

## Should have

- Day/night variation.
- Small weather variation.
- Optional hidden cave.
- Region map.
- A few environmental lore clues.
- Hub visual response to the artifact.

## Not in MVP

- Multiplayer.
- PvP.
- Chat.
- Trading.
- Crafting.
- Complex combat.
- Procedural world generation.
- Five complete regions.
- Player-created content.
- Large-scale NPC dialogue systems.
- Mobile-first 3D controls.

## MVP success definition

A new visitor can enter ETHERIA, explore the Nexus, travel to Verdant
Hollow, encounter a creature, discover the Verdant Sigil, record
discoveries in the journal, return to the Nexus, and see evidence that
the world has changed.

The journey should feel complete even though the larger universe remains
unexplored.

---

# 25. Immediate Next Actions

1.  Create the repository named `etheria`.
2.  Create the documentation files from this blueprint.
3.  Initialize the Next.js + TypeScript application.
4.  Ask the coding agent to complete Phase 0 only.
5.  Verify the foundation before beginning the character controller.
6.  Build a graybox prototype before commissioning or creating final 3D
    assets.

**Do not begin by modeling five regions. Begin by making one character
feel good to control in one small test environment.**

---

# Final Project Statement

ETHERIA is an original, browser-based fantasy exploration universe built
around the joy of discovery.

Its defining feature is not the number of polygons, the size of the map,
or the complexity of its technology. It is the feeling that every place
has a history, every creature belongs somewhere, and every discovery
reveals another piece of a world that existed long before the player
arrived.

**A world worth getting lost in.**
