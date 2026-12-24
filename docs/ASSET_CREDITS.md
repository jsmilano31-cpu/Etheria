# ETHERIA — External Asset Credits & Licensing

All external 3D assets integrated into ETHERIA have been researched, verified for visual consistency (stylized low-poly fantasy), inspected for browser performance budgets (7.16 MB total across 109 GLBs + colormaps), and confirmed to carry permissive **CC0 1.0 Universal (Public Domain)** or **Creative Commons Attribution 3.0 (CC-BY 3.0)** licenses with full attribution maintained below and in `/credits`.

No Blender installation is required to build, run, or extend this project.

---

## 3D Model Packs

### 1. Kenney — Nature Kit (2.1)

- **Asset Creator:** Kenney (`www.kenney.nl`)
- **Original Source Page:** https://kenney.nl/assets/nature-kit
- **License:** CC0 1.0 Universal (Public Domain) — free for personal and commercial use; attribution not legally required but gratefully provided.
- **Integrated Files (`public/assets/models/nature/`):**
  - Trees: `tree_oak.glb`, `tree_oak_dark.glb`, `tree_detailed.glb`, `tree_detailed_dark.glb`, `tree_pineTallA_detailed.glb`, `tree_pineTallB_detailed.glb`, `tree_pineRoundA.glb`, `tree_fat.glb`, `tree_plateau_dark.glb`
  - Rocks & Cliffs: `rock_largeA.glb`, `rock_largeB.glb`, `rock_largeC.glb`, `rock_tallA.glb`, `rock_tallB.glb`, `rock_smallA.glb`, `rock_smallFlatA.glb`, `cliff_cave_rock.glb`, `cliff_large_rock.glb`, `cliff_waterfall_rock.glb`
  - Flora & Forest Props: `mushroom_redGroup.glb`, `mushroom_tanGroup.glb`, `mushroom_tanTall.glb`, `flower_yellowA.glb`, `flower_purpleA.glb`, `lily_large.glb`, `log_large.glb`, `log_stackLarge.glb`, `stump_old.glb`, `plant_bushLarge.glb`, `plant_bushDetailed.glb`, `plant_flatShort.glb`, `bridge_woodRound.glb`, `bridge_stoneRound.glb`, `campfire_stones.glb`, `tent_detailedClosed.glb`, `tent_detailedOpen.glb`, `statue_obelisk.glb`, `statue_column.glb`, `statue_columnDamaged.glb`, `statue_head.glb`, `statue_ring.glb`, `stone_tallA.glb`, `canoe.glb`, `canoe_paddle.glb`, `sign.glb`, `path_stoneCircle.glb`
- **Where Used in ETHERIA:** Verdant Hollow (Arrival Glade, Oldroot Path, Mosslight Cave flora/rocks, river bridge, forest canopy, boundaries) and The Nexus (surrounding natural stonework and foliage accents).
- **Modifications:** Runtime material roughness/color harmonization and subtle emissive accents (e.g., bioluminescent mushrooms in Mosslight Cave) applied in Three.js without modifying source geometry.

### 2. Kenney — Mini Characters (2.0)

- **Asset Creator:** Kenney (`www.kenney.nl`)
- **Original Source Page:** https://kenney.nl/assets/mini-characters-1
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/characters/`):**
  - `character-female-a.glb`, `character-male-a.glb`, `character-knight.glb`, `character-raider.glb`, plus `Textures/colormap.png`
- **Where Used in ETHERIA:** Playable third-person explorer character (selectable at Traveler's Rest in The Nexus) with skeletal `Three.js AnimationMixer` playback (`idle`, `walk`, `sprint`, `jump`, `fall`, `interact-right`, `emote-yes`, `pick-up`).
- **Modifications:** None to binary files; runtime scaling and animation crossfading applied in `PlayerModel.tsx`.

### 3. Kenney — Graveyard Kit (5.0)

- **Asset Creator:** Kenney (`www.kenney.nl`)
- **Original Source Page:** https://kenney.nl/assets/graveyard-kit
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/ruins/`):**
  - `altar-stone.glb`, `pillar-obelisk.glb`, `pillar-large.glb`, `stone-wall-damaged.glb`, `stone-wall-curve.glb`, `stone-wall-column.glb`, `iron-fence-border.glb`, `iron-fence-damaged.glb`, `detail-chalice.glb`, `lantern-glass.glb`, `candle-multiple.glb`, `fire-basket.glb`, `bench.glb`, `debris.glb`, `crypt-small.glb`, plus `Textures/colormap.png`
- **Where Used in ETHERIA:** Whispering Shrine altar & colonnade, ancient standing obelisks, Nexus Archive pedestal, Traveler's Rest bench, and weathered ruins throughout Verdant Hollow and The Nexus.
- **Modifications:** Runtime stone/moss tinting and dynamic point-light glow inside lanterns and shrine braziers.

### 4. Kenney — Fantasy Town Kit (2.0)

- **Asset Creator:** Kenney (`www.kenney.nl`)
- **Original Source Page:** https://kenney.nl/assets/fantasy-town-kit
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/hamlet/`):**
  - `wall-door.glb`, `wall-window-glass.glb`, `wall-wood.glb`, `roof-gable.glb`, `roof-high-gable.glb`, `fountain-round-detail.glb`, `lantern.glb`, `cart.glb`, `fence-broken.glb`, `fence.glb`, `stall-bench.glb`, `stall-green.glb`, `pillar-stone.glb`, `pillar-wood.glb`, `watermill.glb`, `chimney.glb`, `chimney-top.glb`, `banner-green.glb`, `stairs-wide-stone-handrail.glb`, plus `Textures/colormap.png`
- **Where Used in ETHERIA:** Abandoned Hamlet cottages, broken fences, abandoned cart, central dry fountain, lanterns, and Nexus stone plaza fountain/ring.
- **Modifications:** Runtime weathering tint applied via Three.js materials.

### 5. Kenney — Castle Kit (2.0)

- **Asset Creator:** Kenney (`www.kenney.nl`)
- **Original Source Page:** https://kenney.nl/assets/castle-kit
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/castle/`):**
  - `gate.glb`, `tower-square-arch.glb`, `tower-hexagon-base.glb`, `tower-hexagon-mid.glb`, `tower-hexagon-roof.glb`, `stairs-stone.glb`, `bridge-straight.glb`, `wall-half.glb`, plus `Textures/colormap.png`
- **Where Used in ETHERIA:** The Rootbound Gate, The Nexus Portal Grounds archways, Whispering Shrine stone steps, and Nexus causeway.
- **Modifications:** Runtime material harmonization and glowing portal shaders mounted inside archways.

### 6. Poly Pizza — Floating Island by Corey Daniels

- **Asset Creator:** Corey Daniels
- **Original Source Page:** https://poly.pizza/m/1tmAsnTMZnw
- **Download URL:** https://static.poly.pizza/4989ad7f-6f3c-4155-98d9-dcc2efb5dd3f.glb
- **License:** Creative Commons Attribution 3.0 (CC-BY 3.0 — https://creativecommons.org/licenses/by/3.0/)
- **Attribution Requirement:** Credit Corey Daniels via Poly Pizza (fulfilled in this file and on `/credits`).
- **Integrated File (`public/assets/models/islands/`):**
  - `floating-island-hero.glb` (37.4 KB)
- **Where Used in ETHERIA:** Title Screen floating World Tree sanctuary diorama (`src/components/shell/TitleVistaCanvas.tsx`).
- **Modifications:** Runtime Three.js flat-shaded color harmonization (emerald moss top + weathered twilight slate cliffs) without modifying source binary geometry.

### 7. Poly Pizza — Floating Island by J-Toastie

- **Asset Creator:** J-Toastie
- **Original Source Page:** https://poly.pizza/m/HnfcEtSmUC
- **Download URL:** https://static.poly.pizza/fe8dcb68-a1c1-4465-8fa2-52bc8c1d6f53.glb
- **License:** Creative Commons Attribution 3.0 (CC-BY 3.0 — https://creativecommons.org/licenses/by/3.0/)
- **Attribution Requirement:** Credit J-Toastie via Poly Pizza (fulfilled in this file and on `/credits`).
- **Integrated File (`public/assets/models/islands/`):**
  - `floating-island-spire.glb` (12.6 KB)
- **Where Used in ETHERIA:** Title Screen orbiting satellite islets (`TitleVistaCanvas.tsx`) and The Nexus distant floating archipelago (`src/game/regions/NexusRegion.tsx`).
- **Modifications:** Runtime Three.js flat-shaded palette harmonization (deep moss cap + twilight slate rock spire) without modifying source binary geometry.

### 8. Quaternius (via Poly Pizza) — Stylized Fantasy Architecture, Bridge, Dock & Willow Suite

- **Asset Creator:** Quaternius (`quaternius.com`, hosted on Poly Pizza)
- **License:** CC0 1.0 Universal (Public Domain) — free for personal and commercial use.
- **Integrated Files (`public/assets/models/fantasy/` & `public/assets/models/nature/`):**
  - `bell-tower.glb` (711.4 KB) — Source: https://poly.pizza/m/ux44tbeQvj — Used for Verdant Hollow's **Silent Ridge Belltower** (`[38, -32]`).
  - `fantasy-house.glb` (400.7 KB) — Source: https://poly.pizza/m/BH2XHWUNmF — Used for **Abandoned Hamlet** storybook timber-and-stone cottages (`[-28, 8]`).
  - `fantasy-stable.glb` (434.2 KB) — Source: https://poly.pizza/m/qhNQSOGGbi — Used for **Abandoned Hamlet** northern barn/hearth wing.
  - `wooden-dock.glb` (79.1 KB) — Source: https://poly.pizza/m/ix2wcFtQ8G — Used for the eastern riverbank jetty beside the **Moored Explorer's Canoe**.
  - `arched-timber-bridge.glb` (71.1 KB) — Source: https://poly.pizza/m/j4KsIuJYnq — Core arched footbridge span for **`OldrootArchBridge`** across Verdant Hollow's carved stream.
  - `willow-tree.glb` (147.7 KB) — Source: https://poly.pizza/m/mBrUbIp9Zd — Overhanging weeping willows framing the carved stream, Watermill pool, River Dock, and Mosslight Cave.
- **Modifications:** Runtime Three.js flat-shading, foliage/bark color harmonization, and Rapier solid collision wrapping without modifying source binary geometry.

### 9. Kay Lousberg (via Poly Pizza) — Ancient Ruin Arch

- **Asset Creator:** Kay Lousberg (`kaylousberg.com`, hosted on Poly Pizza)
- **Original Source Page:** https://poly.pizza/m/uS8wgBVxOL
- **Download URL:** https://static.poly.pizza/482206a2-7c47-4edb-8d6e-d6d8cd55e6cf.glb
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated File (`public/assets/models/ruins/`):**
  - `ancient-ruin-arch.glb` (45.0 KB)
- **Where Used in ETHERIA:** Cracked carved stone gateways framing Arrival Glade's trailhead, Sunken Colossus Glade, and the Silent Ridge Belltower approach.
- **Modifications:** Runtime Three.js mossy stone tint harmonization without modifying source binary geometry.

### 10. Quaternius (via Poly Pizza) — Mosslight Cave Monolith & Faceted Rock Suite

- **Asset Creator:** Quaternius (`quaternius.com`, hosted on Poly Pizza)
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/cave/`):**
  - `magic-rune-stone.glb` (64.2 KB) — Source: https://poly.pizza/m/K6ROPQj7PX — Download: https://static.poly.pizza/ce95ba17-85b8-4492-9ff4-37b3a7039aca.glb — Carved spiral-rune standing monolith inside **Mosslight Cave** (`Luminous Cave Mural`).
  - `rock-crag-cluster.glb` (29.9 KB) — Source: https://poly.pizza/m/RtLRqYjfMs — Download: https://static.poly.pizza/87d3dfd2-de47-4b03-b9f1-4c84c2a605b0.glb — Sculpted faceted cavern wall crags & cliff buttresses framing Mosslight Cave.
  - `rock-boulder-moss.glb` (18.2 KB) — Source: https://poly.pizza/m/54jZKTAt5p — Download: https://static.poly.pizza/c14651f6-9ef8-41e8-8aca-cafed61d9ca2.glb — Broad stepped boulders forming the Mosslight Cave spring-pool rim and waterfall spillway ledge.
- **Modifications:** Runtime Three.js cool moss-slate material harmonization and bioluminescent spiral-rune emissive glow without modifying source binary geometry.

### 11. iPoly3D (via Poly Pizza) — Stylized Low-Poly Crystal Clusters

- **Asset Creator:** iPoly3D (hosted on Poly Pizza)
- **License:** CC0 1.0 Universal (Public Domain)
- **Integrated Files (`public/assets/models/cave/`):**
  - `crystal-cluster-a.glb` (34.8 KB) — Source: https://poly.pizza/m/WzWPKHFMkL — Download: https://static.poly.pizza/75211364-db9b-4004-8e35-18031f096da1.glb
  - `crystal-cluster-b.glb` (26.8 KB) — Source: https://poly.pizza/m/3saqXqoOti — Download: https://static.poly.pizza/910b0ea8-653f-46d0-8570-a75fb42633d2.glb
- **Where Used in ETHERIA:** Bioluminescent aqua-teal crystal formations lining the entrance pillars, waterfall pool, and inner sanctuary of **Mosslight Cave**.
- **Modifications:** Runtime Three.js emissive turquoise/mint crystal material tuning without modifying source binary geometry.

### 12. QuestionMark (via Poly Pizza) — Stalactites & Gems Cave Arch

- **Asset Creator:** QuestionMark (hosted on Poly Pizza)
- **Original Source Page:** https://poly.pizza/m/8M4vy4qjdtK
- **Download URL:** https://static.poly.pizza/ea666ab5-c049-4213-8b34-d157741c235f.glb
- **License:** Creative Commons Attribution 3.0 (CC-BY 3.0 — https://creativecommons.org/licenses/by/3.0/)
- **Attribution Requirement:** Credit QuestionMark via Poly Pizza (fulfilled in this file and on `/credits`).
- **Integrated File (`public/assets/models/cave/`):**
  - `crystal-cave-arch.glb` (31.5 KB)
- **Where Used in ETHERIA:** Vaulted outer and inner crystal-studded cavern arches of **Mosslight Cave** (`VerdantHollowRegion.tsx`).
- **Modifications:** Runtime Three.js moss-slate stone brightening and turquoise gem emissive illumination without modifying source binary geometry.

### 13. Quaternius (via Poly Pizza) — Rigged Fantasy NPC Characters

- **Asset Creator:** Quaternius (`quaternius.com`, hosted on Poly Pizza)
- **Integrated Files (`public/assets/models/npcs/`):**
  - `verdant-wayfarer.glb` (1,561.1 KB, **CC0 1.0 Universal**) — _Hooded Adventurer_, Source: https://poly.pizza/m/y9KWOVG21R — Download: https://static.poly.pizza/3186b8e9-afd5-4d48-846c-b2b530cd23e2.glb — Free-roaming woodland traveler (**Lyra, Verdant Wayfarer**) exploring Verdant Hollow with full skeletal `Idle`, `Walk`, `Wave`, and `Interact` animations.
  - `nexus-guardian.glb` (1,138.6 KB, **CC-BY 3.0** — https://creativecommons.org/licenses/by/3.0/) — _Animated Wizard_, Source: https://poly.pizza/m/kttbFvCl2C — Download: https://static.poly.pizza/7e77cc7a-eff9-4ebd-90a6-7728c265b092.glb — Attribution: Quaternius via Poly Pizza (fulfilled in this file and on `/credits`) — Roaming sanctuary keeper (**Warden Aldric, Guardian of The Nexus**) patrolling around the World Tree dais and portals with skeletal `Idle`, `Walk`, and `Spell1` animations.
- **Modifications:** Runtime `SkeletonUtils.clone`, `THREE.AnimationMixer` clip crossfading, flat-shaded material harmonization, and subtle lantern/rune aura accessories without modifying source binary geometry.

---

## Original Procedural & Synthesized Assets (Authored in Code)

To maintain visual harmony and zero third-party license risk for unique signature narrative elements:

- **Sculpted Heightfield Terrains:** Deterministic low-poly faceted terrain meshes with vertex-colored grass, worn trails, moss slopes, streams, and matching Rapier colliders (`src/game/environment/terrain.ts`).
- **Hero Narrative Structures:** The World Tree (with progressive luminous runes reacting to the Verdant Sigil), Whispering Shrine runic rings & light pillar, Verdant Sigil floating artifact geometry, and animated Region Portals.
- **Original Creatures:** Stylized articulated low-poly Mossling, Lumen Moth, and Root Guardian (`src/game/creatures/CreatureModels.tsx`) designed specifically to match Kenney's faceted low-poly aesthetic.
- **Audio & Atmospheric Soundscapes:** Original procedural Web Audio API synthesizer (`src/game/audio/AudioManager.ts`) generating regional ambient music, forest wind, stream water, woodland chimes, footsteps, creature sounds, shrine resonance, portal whooshes, and discovery chords — zero external audio licensing dependencies.
- **Illustrated Maps & UI Emblems:** Original custom SVG cartography and sigils (`src/components/map/`, `src/components/shell/`).
