# ETHERIA — 3D Asset Pipeline (No-Blender Workflow)

ETHERIA is authored to require **no Blender installation**.

## Asset Strategy

1. **Verified CC0 Online GLB Packs:** Curated stylized low-poly `.glb` assets sourced from Kenney (`Nature Kit 2.1`, `Fantasy Town Kit 2.0`, `Castle Kit 2.0`, `Graveyard Kit 5.0`, `Mini Characters 2.0`), totaling **71 GLBs (2.03 MB including colormaps)** under `public/assets/models/`.
2. **Visual Consistency:** All sourced packs originate from a unified low-poly art direction and receive runtime flat-shading, roughness, and emerald/moss/stone/gold palette harmonization inside Three.js (`SafeGLTFModel.tsx` and `InstancedGLTF.tsx`).
3. **Resilient Loading:** Every GLB loader is wrapped in a React ErrorBoundary + Suspense boundary so missing or failing network files render a clean stylized fallback instead of crashing the game.
4. **Performance Budgets:** Repeated woodland trees, pines, rocks, bushes, wildflowers, and mushrooms render via GPU instancing (`InstancedGLTF`) and dynamically scale count by quality preset (`low`: 45%, `medium`: 78%, `high`: 100%).
5. **Licensing Registry:** Every external asset source, license (`CC0 1.0 Universal`), and modification is documented in [ASSET_CREDITS.md](ASSET_CREDITS.md).
