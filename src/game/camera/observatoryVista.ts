import * as THREE from "three";

export type ObservatoryRealmId =
  "nexus_overview" | "verdant_hollow" | "aether_peaks" | "solmara" | "nymora" | "shattered_expanse";

export interface ObservatoryRealmVista {
  id: ObservatoryRealmId;
  name: string;
  subtitle: string;
  status: "hub" | "active" | "severed";
  accentColor: string;
  /** Target orbit azimuth around The Nexus center (radians) */
  orbitYaw: number;
  /** Target orbit pitch angle (radians above horizon) */
  orbitPitch: number;
  /** Distance from lookAt center */
  distance: number;
  lookAt: [number, number, number];
  /** Geographic 3D destination endpoint of this realm's ley-line (if not hub) */
  leyEndpoint?: [number, number, number];
  /** Concise single-line geographic storytelling note shown over the live 3D vista */
  geographicNote: string;
}

export const OBSERVATORY_SWEEP_DURATION = 2.5;
export const OBSERVATORY_REDUCED_DURATION = 0.2;

export const OBSERVATORY_REALM_VISTAS: ObservatoryRealmVista[] = [
  {
    id: "nexus_overview",
    name: "The Nexus",
    subtitle: "Floating Crossroads",
    status: "hub",
    accentColor: "#d6b779",
    orbitYaw: 0.36,
    orbitPitch: 0.42,
    distance: 58,
    lookAt: [0, 3.2, -3],
    geographicNote:
      "Five ancient conduits once linked the World Tree to every horizon—only the northern path still holds.",
  },
  {
    id: "verdant_hollow",
    name: "Verdant Hollow",
    subtitle: "Northern Forest Conduit",
    status: "active",
    accentColor: "#62f2c3",
    orbitYaw: 0.14,
    orbitPitch: 0.34,
    distance: 52,
    lookAt: [0, 5.5, -24],
    leyEndpoint: [0, 4.5, -66],
    geographicNote:
      "An unbroken emerald conduit still bridges the void north from the World Tree toward Verdant Hollow.",
  },
  {
    id: "aether_peaks",
    name: "Aether Peaks",
    subtitle: "Northeast Sky Archipelago",
    status: "severed",
    accentColor: "#7ad6f5",
    orbitYaw: -0.78,
    orbitPitch: 0.36,
    distance: 54,
    lookAt: [16, 6.5, -14],
    leyEndpoint: [50, 12.5, -32],
    geographicNote:
      "Severed mid-sky during The Great Silence—the wind-carved spires of Aether Peaks drift just out of reach.",
  },
  {
    id: "solmara",
    name: "Solmara",
    subtitle: "Eastern Sun-Buried Sands",
    status: "severed",
    accentColor: "#e8b86b",
    orbitYaw: -1.48,
    orbitPitch: 0.35,
    distance: 54,
    lookAt: [18, 4.5, 4],
    leyEndpoint: [52, 5.5, 22],
    geographicNote:
      "Warm ochre resonance breaks into drifting embers along the eastern horizon where Solmara lies buried.",
  },
  {
    id: "nymora",
    name: "Nymora",
    subtitle: "Western Sunken Deep",
    status: "severed",
    accentColor: "#4ec4d8",
    orbitYaw: 1.48,
    orbitPitch: 0.35,
    distance: 54,
    lookAt: [-18, 3.5, 2],
    leyEndpoint: [-54, -0.5, 16],
    geographicNote:
      "A cool tide-lit arc snaps cleanly above the western abyss toward the submerged sanctuaries of Nymora.",
  },
  {
    id: "shattered_expanse",
    name: "Shattered Expanse",
    subtitle: "Far Northern Monolith Spire",
    status: "severed",
    accentColor: "#c292f2",
    orbitYaw: -0.22,
    orbitPitch: 0.28,
    distance: 62,
    lookAt: [2, 10.5, -30],
    leyEndpoint: [2, 21.0, -64],
    geographicNote:
      "High above the northern mists, a scarred violet thread shatters before the distant spire of The Shattered Expanse.",
  },
];

export function getObservatoryVista(id: ObservatoryRealmId): ObservatoryRealmVista {
  return OBSERVATORY_REALM_VISTAS.find((v) => v.id === id) ?? OBSERVATORY_REALM_VISTAS[0]!;
}

/**
 * Computes an orbital camera position from spherical coordinates around a lookAt center.
 */
export function computeOrbitCameraPosition(
  lookAt: [number, number, number],
  yaw: number,
  pitch: number,
  distance: number,
): [number, number, number] {
  const clampedPitch = THREE.MathUtils.clamp(pitch, 0.14, 0.92);
  const clampedDist = THREE.MathUtils.clamp(distance, 34, 78);
  const horiz = Math.cos(clampedPitch) * clampedDist;
  const vert = Math.sin(clampedPitch) * clampedDist;
  return [lookAt[0] + Math.sin(yaw) * horiz, lookAt[1] + vert, lookAt[2] + Math.cos(yaw) * horiz];
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Smooth 2.5s pull-back sweep from the Observatory Astrolabe out to the panoramic sky perch.
 */
export function sampleObservatorySweepPose(
  elapsed: number,
  fromPos: [number, number, number],
  fromLookAt: [number, number, number],
  targetPos: [number, number, number],
  targetLookAt: [number, number, number],
  reducedMotion = false,
): { position: [number, number, number]; lookAt: [number, number, number]; done: boolean } {
  const duration = reducedMotion ? OBSERVATORY_REDUCED_DURATION : OBSERVATORY_SWEEP_DURATION;
  const raw = duration <= 0 ? 1 : elapsed / duration;
  const e = easeOutCubic(raw);

  // Subtle upward crane arc during the pull-back sweep so the camera clears the Observatory obelisks gracefully
  const arcLift = Math.sin(e * Math.PI) * 5.5;

  return {
    position: [
      THREE.MathUtils.lerp(fromPos[0], targetPos[0], e),
      THREE.MathUtils.lerp(fromPos[1], targetPos[1], e) + arcLift,
      THREE.MathUtils.lerp(fromPos[2], targetPos[2], e),
    ],
    lookAt: [
      THREE.MathUtils.lerp(fromLookAt[0], targetLookAt[0], e),
      THREE.MathUtils.lerp(fromLookAt[1], targetLookAt[1], e),
      THREE.MathUtils.lerp(fromLookAt[2], targetLookAt[2], e),
    ],
    done: raw >= 1,
  };
}
