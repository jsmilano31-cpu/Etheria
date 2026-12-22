import * as THREE from "three";

export const INTRO_TOTAL_DURATION = 9.6;
export const INTRO_REDUCED_DURATION = 2.6;
export const SHRINE_CINEMATIC_DURATION = 3.2;

export type IntroBeat =
  | {
      index: 0 | 1;
      kind: "whisper";
      start: number;
      end: number;
      line: string;
    }
  | {
      index: 2;
      kind: "title";
      start: number;
      end: number;
      eyebrow: string;
      title: string;
      subtitle: string;
    };

export const INTRO_BEATS: readonly IntroBeat[] = [
  {
    index: 0,
    kind: "whisper",
    start: 0.0,
    end: 3.1,
    line: "Long ago, five realms sang beneath one canopy.",
  },
  {
    index: 1,
    kind: "whisper",
    start: 3.1,
    end: 6.0,
    line: "Then came The Great Silence. Only one threshold still answers.",
  },
  {
    index: 2,
    kind: "title",
    start: 6.0,
    end: INTRO_TOTAL_DURATION,
    eyebrow: "Welcome to",
    title: "ETHERIA",
    subtitle: "The Nexus · Heart of the World Tree",
  },
];

export function getActiveIntroBeat(elapsedSeconds: number): IntroBeat | null {
  if (elapsedSeconds < 0 || elapsedSeconds > INTRO_TOTAL_DURATION) return null;
  for (const beat of INTRO_BEATS) {
    if (elapsedSeconds >= beat.start && elapsedSeconds <= beat.end) {
      return beat;
    }
  }
  return INTRO_BEATS[INTRO_BEATS.length - 1] ?? null;
}

export interface CameraPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  progress: number;
}

function smoothstep01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Evaluates the real-time 3D Nexus arrival fly-through spline.
 * Converges cleanly to the exact resting ThirdPersonCamera pose behind the traveler
 * (`cameraYaw = 0`, `cameraPitch = 0.34`) for a zero-cut gameplay handoff.
 */
export function sampleIntroCameraPose(
  elapsedSeconds: number,
  playerPos: [number, number, number],
  cameraDistance = 6.8,
): CameraPose {
  const rawProgress = Math.max(0, Math.min(1, elapsedSeconds / INTRO_TOTAL_DURATION));
  const u = smoothstep01(rawProgress);

  const pitch = 0.34;
  const pivotX = playerPos[0];
  const pivotY = playerPos[1] + 1.48;
  const pivotZ = playerPos[2];

  const endX = pivotX;
  const endY = pivotY + Math.sin(pitch) * cameraDistance + 0.35;
  const endZ = pivotZ + Math.cos(pitch) * cameraDistance;

  const eyeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(20.0, 17.5, 24.0),
    new THREE.Vector3(-15.5, 9.2, 12.0),
    new THREE.Vector3(-9.5, 5.8, 19.5),
    new THREE.Vector3(endX, endY, endZ),
  ]);

  const targetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 8.2, 0),
    new THREE.Vector3(0, 4.6, -2.5),
    new THREE.Vector3(0, 3.2, -5.0),
    new THREE.Vector3(pivotX, pivotY, pivotZ),
  ]);

  const pos = eyeCurve.getPoint(u);
  const look = targetCurve.getPoint(u);

  return {
    position: [pos.x, pos.y, pos.z],
    lookAt: [look.x, look.y, look.z],
    progress: rawProgress,
  };
}

/**
 * Evaluates the brief ~3.2s Whispering Shrine awakening highlight camera sweep,
 * framing the surging emerald skyward beacon and stirring Root Guardian.
 */
export function sampleShrineCinematicPose(
  elapsedSeconds: number,
  shrineBaseY: number,
  playerPos: [number, number, number],
): CameraPose {
  const rawProgress = Math.max(0, Math.min(1, elapsedSeconds / SHRINE_CINEMATIC_DURATION));
  const u = smoothstep01(rawProgress);

  const eyeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.8, shrineBaseY + 3.2, -10.5),
    new THREE.Vector3(1.5, shrineBaseY + 5.8, -8.5),
    new THREE.Vector3(-4.2, shrineBaseY + 6.4, -10.2),
    new THREE.Vector3(playerPos[0], playerPos[1] + 4.1, playerPos[2] + 6.4),
  ]);

  const targetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, shrineBaseY + 3.4, -18.0),
    new THREE.Vector3(-2.4, shrineBaseY + 5.6, -19.0),
    new THREE.Vector3(-5.8, shrineBaseY + 3.2, -20.0),
    new THREE.Vector3(playerPos[0], playerPos[1] + 1.5, playerPos[2]),
  ]);

  const pos = eyeCurve.getPoint(u);
  const look = targetCurve.getPoint(u);

  return {
    position: [pos.x, pos.y, pos.z],
    lookAt: [look.x, look.y, look.z],
    progress: rawProgress,
  };
}
