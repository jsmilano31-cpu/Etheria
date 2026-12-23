import * as THREE from "three";

export const NEXUS_DAIS_TOP_RADIUS = 6.4;
export const NEXUS_DAIS_FOOT_RADIUS = 9.6;
export const NEXUS_RING_RADIUS = 10.4;
export const NEXUS_RING_HALF_WIDTH = 1.25;

export interface NexusPathwaySpoke {
  id: string;
  label: string;
  /** Destination world coordinates (x, z) */
  target: [number, number];
  /** Distance to stop short of the destination center so pavers frame thresholds cleanly */
  stopMargin: number;
  width: number;
  inlayColor: string;
  isPortal: boolean;
  isActive: boolean;
}

export interface NexusSlopeApproach {
  id: "south" | "north" | "east" | "west";
  angle: number;
  innerRadius: number;
  outerRadius: number;
  width: number;
  inlayColor: string;
}

/**
 * Four seamless terrain-hugging stone approaches climbing gently from the Ring Promenade
 * up the natural World Tree mound onto the flat sanctuary terrace (no floating stairs).
 */
export const NEXUS_SLOPE_APPROACHES: NexusSlopeApproach[] = [
  {
    id: "south",
    angle: Math.PI / 2, // +Z (Arrival Terrace -> World Tree)
    innerRadius: 5.55,
    outerRadius: NEXUS_RING_RADIUS - 0.65,
    width: 2.6,
    inlayColor: "#d6b779",
  },
  {
    id: "north",
    angle: -Math.PI / 2, // -Z (Verdant Hollow Portal -> World Tree)
    innerRadius: 5.55,
    outerRadius: NEXUS_RING_RADIUS - 0.65,
    width: 2.6,
    inlayColor: "#62f2c3",
  },
  {
    id: "east",
    angle: 0, // +X (Traveler's Rest -> World Tree)
    innerRadius: 5.65,
    outerRadius: NEXUS_RING_RADIUS - 0.65,
    width: 2.1,
    inlayColor: "#d6b779",
  },
  {
    id: "west",
    angle: Math.PI, // -X (The Archive -> World Tree)
    innerRadius: 5.65,
    outerRadius: NEXUS_RING_RADIUS - 0.65,
    width: 2.1,
    inlayColor: "#d6b779",
  },
];

/**
 * Eight radiant stone-and-rune pathways connecting The Nexus Ring Promenade to every portal
 * and every major sanctuary landmark.
 */
export const NEXUS_PATHWAY_SPOKES: NexusPathwaySpoke[] = [
  {
    id: "arrival",
    label: "Arrival Terrace",
    target: [0, 16.2],
    stopMargin: 0.6,
    width: 2.5,
    inlayColor: "#d6b779",
    isPortal: false,
    isActive: true,
  },
  {
    id: "portal_verdant",
    label: "Verdant Hollow Portal",
    target: [0, -16],
    stopMargin: 2.2,
    width: 2.7,
    inlayColor: "#62f2c3",
    isPortal: true,
    isActive: true,
  },
  {
    id: "portal_aether",
    label: "Aether Peaks Portal",
    target: [13, -12],
    stopMargin: 2.2,
    width: 2.0,
    inlayColor: "#7ad6f5",
    isPortal: true,
    isActive: false,
  },
  {
    id: "portal_solmara",
    label: "Solmara Portal",
    target: [18, -3],
    stopMargin: 2.2,
    width: 2.0,
    inlayColor: "#e8b86b",
    isPortal: true,
    isActive: false,
  },
  {
    id: "portal_nymora",
    label: "Nymora Portal",
    target: [-18, -3],
    stopMargin: 2.2,
    width: 2.0,
    inlayColor: "#4ec4d8",
    isPortal: true,
    isActive: false,
  },
  {
    id: "observatory",
    label: "The Observatory",
    target: [-13, -12],
    stopMargin: 2.7,
    width: 2.0,
    inlayColor: "#9ae4df",
    isPortal: false,
    isActive: true,
  },
  {
    id: "archive",
    label: "The Archive",
    target: [-14, 5],
    stopMargin: 2.5,
    width: 2.1,
    inlayColor: "#d6b779",
    isPortal: false,
    isActive: true,
  },
  {
    id: "travelers_rest",
    label: "Traveler's Rest",
    target: [14, 5],
    stopMargin: 2.6,
    width: 2.1,
    inlayColor: "#e5b976",
    isPortal: false,
    isActive: true,
  },
];

export function getSpokeEndpoints(spoke: NexusPathwaySpoke): {
  start: [number, number];
  end: [number, number];
  dirX: number;
  dirZ: number;
  length: number;
} {
  const [tx, tz] = spoke.target;
  const dist = Math.hypot(tx, tz);
  const dirX = tx / dist;
  const dirZ = tz / dist;
  const startR = NEXUS_RING_RADIUS + 0.35;
  const endR = Math.max(startR + 0.8, dist - spoke.stopMargin);
  return {
    start: [dirX * startR, dirZ * startR],
    end: [dirX * endR, dirZ * endR],
    dirX,
    dirZ,
    length: endR - startR,
  };
}

function distanceToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

/**
 * Pure spatial predicate shared with terrain vertex shading so the Nexus ground shifts
 * smoothly to carved mossy slate beneath the Ring Promenade, slope climbs, and all 8 spokes.
 */
export function isPointOnNexusPathway(x: number, z: number): boolean {
  const r = Math.hypot(x, z);
  if (Math.abs(r - NEXUS_RING_RADIUS) <= NEXUS_RING_HALF_WIDTH + 0.35) {
    return true;
  }

  for (const slope of NEXUS_SLOPE_APPROACHES) {
    const dx = Math.cos(slope.angle);
    const dz = Math.sin(slope.angle);
    const d = distanceToSegment2D(
      x,
      z,
      dx * slope.innerRadius,
      dz * slope.innerRadius,
      dx * slope.outerRadius,
      dz * slope.outerRadius,
    );
    if (d <= slope.width * 0.58) return true;
  }

  for (const spoke of NEXUS_PATHWAY_SPOKES) {
    const { start, end } = getSpokeEndpoints(spoke);
    const d = distanceToSegment2D(x, z, start[0], start[1], end[0], end[1]);
    if (d <= spoke.width * 0.58) return true;
  }

  return false;
}

export interface NexusStoneTransform {
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: [number, number, number];
  tintHex: string;
}

export interface NexusInlayTransform {
  position: [number, number, number];
  quaternion: [number, number, number, number];
  scale: [number, number, number];
  colorHex: string;
  isActive: boolean;
}

function seededHash(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const UP_VEC = new THREE.Vector3(0, 1, 0);

function computeSurfaceQuaternion(
  x: number,
  z: number,
  yaw: number,
  sampleHeight: (px: number, pz: number) => number,
): [number, number, number, number] {
  const eps = 0.35;
  const hL = sampleHeight(x - eps, z);
  const hR = sampleHeight(x + eps, z);
  const hD = sampleHeight(x, z - eps);
  const hU = sampleHeight(x, z + eps);

  const normal = new THREE.Vector3(hL - hR, 2 * eps, hD - hU).normalize();
  const alignTilt = new THREE.Quaternion().setFromUnitVectors(UP_VEC, normal);
  const spin = new THREE.Quaternion().setFromAxisAngle(UP_VEC, yaw);
  alignTilt.multiply(spin);
  return [alignTilt.x, alignTilt.y, alignTilt.z, alignTilt.w];
}

const SLATE_PALETTE = ["#4b665f", "#547068", "#435c57", "#5d7971", "#48615b"];

/**
 * Generates deterministic, terrain-normal-aligned beveled flagstones for:
 * 1) The Circular Ring Promenade around the World Tree dais base
 * 2) The 4 smooth World Tree slope climbs (N/S/E/W)
 * 3) All 8 radial portal & landmark walkways
 */
export function generateNexusFlagstones(
  sampleHeight: (x: number, z: number) => number,
): NexusStoneTransform[] {
  const stones: NexusStoneTransform[] = [];
  let idx = 0;

  // 1. Circular Ring Promenade (two staggered concentric rows of ancient slabs)
  const ringSteps = 44;
  for (let i = 0; i < ringSteps; i++) {
    const a = (i / ringSteps) * Math.PI * 2;
    const tangentYaw = -a;
    for (const rowOffset of [-0.52, 0.52]) {
      const r = NEXUS_RING_RADIUS + rowOffset + (seededHash(idx * 3.1) - 0.5) * 0.1;
      const jitterA = a + (rowOffset > 0 ? Math.PI / ringSteps : 0);
      const x = Math.cos(jitterA) * r;
      const z = Math.sin(jitterA) * r;
      const y = sampleHeight(x, z);
      const sx = 0.88 + seededHash(idx * 5.7) * 0.22;
      const sz = 1.18 + seededHash(idx * 7.3) * 0.24;
      stones.push({
        position: [x, y + 0.025, z],
        quaternion: computeSurfaceQuaternion(x, z, tangentYaw, sampleHeight),
        scale: [sx, 0.16, sz],
        tintHex: SLATE_PALETTE[idx % SLATE_PALETTE.length]!,
      });
      idx += 1;
    }
  }

  // 2. Four smooth terrain-hugging World Tree slope climbs (N / S / E / W)
  for (const slope of NEXUS_SLOPE_APPROACHES) {
    const dx = Math.cos(slope.angle);
    const dz = Math.sin(slope.angle);
    const perpX = -dz;
    const perpZ = dx;
    const yaw = Math.atan2(dx, dz);
    const distSpan = slope.outerRadius - slope.innerRadius;
    const rows = 5;

    for (let step = 0; step < rows; step++) {
      const t = step / (rows - 1);
      const r = slope.innerRadius + t * distSpan;
      const halfSpread = slope.width * 0.26;
      for (const side of [-1, 1]) {
        const x = dx * r + perpX * (side * halfSpread);
        const z = dz * r + perpZ * (side * halfSpread);
        const y = sampleHeight(x, z);
        stones.push({
          position: [x, y + 0.03, z],
          quaternion: computeSurfaceQuaternion(x, z, yaw, sampleHeight),
          scale: [slope.width * 0.46, 0.18, 0.96],
          tintHex: SLATE_PALETTE[(idx + step) % SLATE_PALETTE.length]!,
        });
        idx += 1;
      }
    }
  }

  // 3. All 8 radial spokes radiating to portals & landmarks
  for (const spoke of NEXUS_PATHWAY_SPOKES) {
    const { start, dirX, dirZ, length } = getSpokeEndpoints(spoke);
    const perpX = -dirZ;
    const perpZ = dirX;
    const yaw = Math.atan2(dirX, dirZ);
    const count = Math.max(3, Math.round(length / 1.12));

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const cx = start[0] + dirX * (t * length);
      const cz = start[1] + dirZ * (t * length);

      // Pair of wide beveled flagstones flanking the recessed glowing center seam
      const lat = spoke.width * 0.26;
      for (const side of [-1, 1]) {
        const stagger = side === 1 ? 0.14 : -0.14;
        const x = cx + perpX * (side * lat) + dirX * stagger;
        const z = cz + perpZ * (side * lat) + dirZ * stagger;
        const y = sampleHeight(x, z);
        const jitterW = 0.92 + seededHash(idx * 4.3) * 0.14;
        const jitterL = 0.9 + seededHash(idx * 6.9) * 0.16;
        stones.push({
          position: [x, y + 0.025, z],
          quaternion: computeSurfaceQuaternion(x, z, yaw, sampleHeight),
          scale: [spoke.width * 0.44 * jitterW, 0.16, 1.02 * jitterL],
          tintHex: SLATE_PALETTE[idx % SLATE_PALETTE.length]!,
        });
        idx += 1;
      }
    }
  }

  return stones;
}

/**
 * Generates slim recessed glowing conduit inlay bars nestled cleanly between the
 * paired flagstones along the 4 World Tree slope approaches and all 8 radial spokes.
 */
export function generateNexusInlays(
  sampleHeight: (x: number, z: number) => number,
): NexusInlayTransform[] {
  const inlays: NexusInlayTransform[] = [];

  // Ring subtle gold compass nodes at 16 evenly spaced points
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = Math.cos(a) * NEXUS_RING_RADIUS;
    const z = Math.sin(a) * NEXUS_RING_RADIUS;
    const y = sampleHeight(x, z);
    inlays.push({
      position: [x, y + 0.05, z],
      quaternion: computeSurfaceQuaternion(x, z, -a, sampleHeight),
      scale: [0.16, 0.06, 0.9],
      colorHex: i === 12 ? "#62f2c3" : "#d6b779",
      isActive: true,
    });
  }

  // Slope approach center inlays leading smoothly onto the World Tree dais
  for (const slope of NEXUS_SLOPE_APPROACHES) {
    const dx = Math.cos(slope.angle);
    const dz = Math.sin(slope.angle);
    const yaw = Math.atan2(dx, dz);
    const span = slope.outerRadius - slope.innerRadius;
    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const r = slope.innerRadius + ((i + 0.5) / segs) * span;
      const x = dx * r;
      const z = dz * r;
      const y = sampleHeight(x, z);
      inlays.push({
        position: [x, y + 0.06, z],
        quaternion: computeSurfaceQuaternion(x, z, yaw, sampleHeight),
        scale: [0.18, 0.06, (span / segs) * 0.82],
        colorHex: slope.inlayColor,
        isActive: true,
      });
    }
  }

  // All 8 spoke center inlays tinted by destination realm
  for (const spoke of NEXUS_PATHWAY_SPOKES) {
    const { start, dirX, dirZ, length } = getSpokeEndpoints(spoke);
    const yaw = Math.atan2(dirX, dirZ);
    const segs = Math.max(2, Math.round(length / 1.45));
    for (let i = 0; i < segs; i++) {
      const t = (i + 0.5) / segs;
      const x = start[0] + dirX * (t * length);
      const z = start[1] + dirZ * (t * length);
      const y = sampleHeight(x, z);
      inlays.push({
        position: [x, y + 0.055, z],
        quaternion: computeSurfaceQuaternion(x, z, yaw, sampleHeight),
        scale: [spoke.isActive ? 0.19 : 0.14, 0.06, (length / segs) * 0.78],
        colorHex: spoke.inlayColor,
        isActive: spoke.isActive,
      });
    }
  }

  return inlays;
}
