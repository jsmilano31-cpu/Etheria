import * as THREE from "three";
import { QUALITY_PRESET_CONFIGS } from "@/game/config/qualityPresets";
import { isPointOnNexusPathway } from "@/game/environment/nexusPathways";
import type { CanonicalRegionId, QualityPreset } from "@/types/game";

/** Shared continuous water surface height for Verdant Hollow's flowing river. */
export const VERDANT_WATER_LEVEL = -0.18;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Returns the X center of Oldroot Path as a gentle winding woodland trail along Z.
 */
export function getVerdantPathCenterX(z: number): number {
  return Math.sin(z * 0.065) * 4.2 + Math.cos(z * 0.03) * 1.6;
}

/**
 * Returns the Z center of the flowing stream meandering East -> West across Verdant Hollow.
 */
export function getVerdantStreamCenterZ(x: number): number {
  return 13.0 + Math.sin(x * 0.075) * 4.6 + Math.cos(x * 0.04) * 1.4;
}

/**
 * Single source of truth for Oldroot Bridge world center and path-aligned yaw angle.
 */
export function getVerdantBridgeCoords(): { x: number; z: number; pathYaw: number } {
  // Solve intersection of Oldroot Path and meandering stream iteratively (3 passes -> < 1mm error)
  let z = 15.5;
  let x = getVerdantPathCenterX(z);
  for (let i = 0; i < 4; i++) {
    z = getVerdantStreamCenterZ(x);
    x = getVerdantPathCenterX(z);
  }
  const dx = getVerdantPathCenterX(z - 2) - getVerdantPathCenterX(z + 2);
  const dz = -4;
  // Local bridge forward (-Z) aligns along path direction (dx, dz)
  const pathYaw = Math.atan2(-dx, -dz);
  return { x, z, pathYaw };
}

/**
 * Deterministic height function shared identically across:
 * 1) Faceted low-poly terrain mesh generation
 * 2) Rapier TrimeshCollider physics geometry
 * 3) Prop, tree, ruin, creature, and interactable ground placement
 * 4) Camera ground clearance
 */
export function getTerrainHeight(regionId: CanonicalRegionId, x: number, z: number): number {
  if (regionId === "region.nexus") {
    const r = Math.hypot(x, z);
    // Central World Tree stone dais (flat plateau to r=6.4, gentle slope to r=9.6)
    const dais = (1 - smoothstep(6.4, 9.6, r)) * 1.15;
    // Gentle stone ring undulation
    const terraceRipple = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.08 * smoothstep(9, 16, r);
    // Slight rise around outer rim stones
    const outerRim = smoothstep(20.5, 24.5, r) * 0.45 * (1 - smoothstep(25.2, 27.5, r));
    // Drop-off beyond sanctuary island edge
    const cliffDrop = smoothstep(25.8, 30.5, r) * -7.5;
    return dais + terraceRipple + outerRim + cliffDrop;
  }

  // ======================== VERDANT HOLLOW ========================
  // Base organic woodland undulations
  let h =
    Math.sin(x * 0.055) * Math.cos(z * 0.052) * 1.35 +
    Math.sin(x * 0.11 + 1.2) * Math.sin(z * 0.095 - 0.7) * 0.55 +
    Math.cos((x + z) * 0.035) * 0.85;

  // Flatten Arrival Glade (south clearing at [0, 42])
  const distGlade = Math.hypot(x - 0, z - 42);
  const gladeBlend = 1 - smoothstep(7, 16, distGlade);
  h = THREE.MathUtils.lerp(h, 0.35, gladeBlend);

  // Smooth elevated terrace for Abandoned Hamlet (west at [-28, 8])
  const distHamlet = Math.hypot(x + 28, z - 8);
  const hamletBlend = 1 - smoothstep(8.5, 17, distHamlet);
  h = THREE.MathUtils.lerp(h, 1.05, hamletBlend);

  // Rocky alcove depression for Mosslight Cave (east at [30, 4])
  const distCave = Math.hypot(x - 30, z - 4);
  const caveBlend = 1 - smoothstep(6.5, 14, distCave);
  h = THREE.MathUtils.lerp(h, 0.25, caveBlend);

  // Elevated sacred plateau for Whispering Shrine (north-center at [0, -18])
  const distShrine = Math.hypot(x - 0, z + 18);
  const shrineBlend = 1 - smoothstep(9.5, 18.5, distShrine);
  h = THREE.MathUtils.lerp(h, 2.05, shrineBlend);

  // Northern ridge terrace for The Rootbound Gate ([0, -44])
  const distGate = Math.hypot(x - 0, z + 44);
  const gateBlend = 1 - smoothstep(8, 16, distGate);
  h = THREE.MathUtils.lerp(h, 1.45, gateBlend);

  // Leveled northeastern rocky overlook for the Silent Ridge Belltower ([38, -32])
  const distTower = Math.hypot(x - 38, z + 32);
  const towerBlend = 1 - smoothstep(6.0, 12.5, distTower);
  h = THREE.MathUtils.lerp(h, 2.35, towerBlend);

  // Gentle leveling along Oldroot Path so walking feels smooth and intentional
  const streamZ = getVerdantStreamCenterZ(x);
  const distStream = Math.abs(z - streamZ);
  if (z > -44 && z < 44) {
    const pathX = getVerdantPathCenterX(z);
    const distPath = Math.abs(x - pathX);
    if (distPath < 4.5 && distStream > 3.6) {
      const pathSmooth = (1 - smoothstep(1.8, 4.5, distPath)) * 0.45;
      const targetPathY =
        z < -12
          ? THREE.MathUtils.lerp(2.0, 1.45, smoothstep(-22, -40, z))
          : THREE.MathUtils.lerp(0.32, 1.55, smoothstep(32, -12, z));
      h = THREE.MathUtils.lerp(h, targetPathY, pathSmooth);
    }
  }

  // Keep Abandoned Watermill building pad level on the northern bank ([-15.5, 5.8])
  // BEFORE carving the riverbed so the waterwheel channel south of it stays deeply submerged
  const distMillPad = Math.hypot(x + 15.5, z - 5.8);
  if (distMillPad < 4.2) {
    const millPadBlend = 1 - smoothstep(2.0, 4.2, distMillPad);
    h = THREE.MathUtils.lerp(h, 0.28, millPadBlend);
  }

  // Guaranteed continuous carved riverbed channel East -> West across Verdant Hollow
  // (lerping to an absolute target below VERDANT_WATER_LEVEL guarantees zero dry mounds poking through)
  const streamExtentMask = smoothstep(-25, -18.5, x) * (1 - smoothstep(45, 52, x));
  if (streamExtentMask > 0.001 && distStream < 7.2) {
    // 1. Gently grade riverbanks down to ~+0.30m near the crossing & dock so bridges and piers land flush
    const bankBlend = (1 - smoothstep(3.0, 7.2, distStream)) * streamExtentMask;
    h = THREE.MathUtils.lerp(h, 0.3, bankBlend * 0.85);

    // 2. Carve submerged riverbed floor cleanly below VERDANT_WATER_LEVEL (-0.18m)
    const bedBlend = (1 - smoothstep(2.1, 4.6, distStream)) * streamExtentMask;
    const riverbedTarget = VERDANT_WATER_LEVEL - 0.88; // -1.06m -> ~0.88m clear water depth
    h = THREE.MathUtils.lerp(h, riverbedTarget, bedBlend);
  }

  // Natural enclosing valley boundary ridges so the world feels naturally framed
  const edgeX = smoothstep(46, 62, Math.abs(x));
  const edgeZ = smoothstep(46, 62, Math.abs(z));
  const rim = Math.max(edgeX, edgeZ);
  const cragNoise = Math.sin(x * 0.19) * Math.cos(z * 0.19) * 1.8 + 1.8;
  h += rim * (8.5 + cragNoise);

  return h;
}

const colorTmp = new THREE.Color();
const colorA = new THREE.Color();
const colorB = new THREE.Color();

export function getTerrainColor(
  regionId: CanonicalRegionId,
  x: number,
  z: number,
  y: number,
): THREE.Color {
  if (regionId === "region.nexus") {
    const r = Math.hypot(x, z);
    if (r < 6.4) {
      // Luminous pale ancient sanctuary dais stone
      return colorTmp.set("#3b5751").clone();
    }
    if (r < 21.5) {
      // Cool twilight mossy slate plaza with radial Ring + 8-spoke walkway slate shading
      if (isPointOnNexusPathway(x, z)) return colorTmp.set("#4a645d").clone();
      return colorTmp.set("#283d3b").clone();
    }
    if (r < 25.5) {
      return colorTmp.set("#233334").clone();
    }
    return colorTmp.set("#192528").clone();
  }

  // ======================== VERDANT HOLLOW ========================
  // Rich stylized emerald/moss/earth/stone palette
  const streamZ = getVerdantStreamCenterZ(x);
  const distStream = Math.abs(z - streamZ);
  const pathX = getVerdantPathCenterX(z);
  const distPath = Math.abs(x - pathX);

  // Side path from Oldroot Path toward Abandoned Hamlet & Mosslight Cave
  const distHamletTrail =
    x < 0 && x > -29
      ? Math.abs(z - THREE.MathUtils.lerp(20, 8, Math.min(1, Math.abs(x) / 28)))
      : 99;
  const distCaveTrail =
    x > 0 && x < 31 ? Math.abs(z - THREE.MathUtils.lerp(18, 4, Math.min(1, x / 30))) : 99;

  // Riverbed wet pebble & mossy bank verge across the entire continuous carved channel
  if (distStream < 3.6 && x > -23 && x < 48) {
    return colorTmp.set("#3f5951").clone();
  }
  if (distStream < 5.1 && x > -23 && x < 48) {
    return colorTmp.set("#4c6d56").clone();
  }

  // Valley perimeter cliff stone
  if (y > 4.2) {
    return colorTmp.set("#3e4d49").clone();
  }

  // Whispering Shrine mossy stone plaza
  if (Math.hypot(x, z + 18) < 10.5) {
    return colorTmp.set("#4c6158").clone();
  }

  // Mosslight Cave luminous mossy stone floor
  if (Math.hypot(x - 30, z - 4) < 8.5) {
    return colorTmp.set("#274e4d").clone();
  }

  // Worn golden-earth Oldroot Path & branch trails
  if ((z > -44 && z < 44 && distPath < 2.6) || distHamletTrail < 2.1 || distCaveTrail < 2.1) {
    return colorTmp.set("#7c6f52").clone();
  }

  // Layered sunlit emerald & deep forest moss
  const n = (Math.sin(x * 0.085) * Math.cos(z * 0.085) + 1) * 0.5;
  colorA.set("#2a5e44"); // deep moss emerald
  colorB.set("#4c8256"); // sunlit meadow green
  return colorA.clone().lerp(colorB, n * 0.85);
}

/**
 * Generates a faceted stylized low-poly BufferGeometry with vertex colors for the given region.
 * Returns both the Three.js geometry and raw vertex/index arrays for exact Rapier TrimeshCollider sync.
 */
export function buildTerrainGeometry(
  regionId: CanonicalRegionId,
  qualityPreset: QualityPreset,
): {
  geometry: THREE.BufferGeometry;
  colliderVertices: Float32Array;
  colliderIndices: Uint32Array;
} {
  const isNexus = regionId === "region.nexus";
  const size = isNexus ? 64 : 132;
  const presetSegments = QUALITY_PRESET_CONFIGS[qualityPreset].terrainSegments;
  const segments = isNexus ? presetSegments.nexus : presetSegments.verdant;

  const indexedGeo = new THREE.PlaneGeometry(size, size, segments, segments);
  indexedGeo.rotateX(-Math.PI / 2);

  const pos = indexedGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(regionId, x, z);
    pos.setY(i, y);

    const c = getTerrainColor(regionId, x, z, y);
    // Subtle deterministic tonal jitter for rich stylized low-poly facets
    const jitter = ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1) * 0.04;
    colors[i * 3] = Math.min(1, Math.max(0, c.r + jitter));
    colors[i * 3 + 1] = Math.min(1, Math.max(0, c.g + jitter));
    colors[i * 3 + 2] = Math.min(1, Math.max(0, c.b + jitter));
  }

  indexedGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  indexedGeo.computeVertexNormals();

  // Extract raw indexed arrays for Rapier TrimeshCollider BEFORE converting to faceted non-indexed render mesh
  const colliderVertices = new Float32Array(pos.array as Float32Array);
  const rawIndex = indexedGeo.index;
  const colliderIndices = rawIndex
    ? new Uint32Array(rawIndex.array as ArrayLike<number>)
    : new Uint32Array(0);

  // Convert visual geometry to non-indexed for crisp stylized low-poly flat shading
  const visualGeo = indexedGeo.toNonIndexed();
  visualGeo.computeVertexNormals();
  indexedGeo.dispose();

  return {
    geometry: visualGeo,
    colliderVertices,
    colliderIndices,
  };
}
