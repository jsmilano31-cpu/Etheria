import type { PlayerLocomotionState } from "@/types/game";

/**
 * High-frequency mutable runtime refs shared across 3D subsystems (Player, Camera,
 * Creatures, Interactions, Location Tracker, Map).
 * Keeping per-frame data in refs completely avoids React re-renders inside useFrame.
 */
export interface PlayerRuntimeTransform {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  cameraYaw: number;
  cameraPitch: number;
  grounded: boolean;
  sprinting: boolean;
  locomotion: PlayerLocomotionState;
  interactAnimUntil: number;
  inspectAnimUntil: number;
  turnRate: number;
  landImpactTime: number;
}

export const playerRuntimeRef: PlayerRuntimeTransform = {
  x: 0,
  y: 1.5,
  z: 16,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: Math.PI,
  cameraYaw: 0,
  cameraPitch: 0.34,
  grounded: true,
  sprinting: false,
  locomotion: "idle",
  interactAnimUntil: 0,
  inspectAnimUntil: 0,
  turnRate: 0,
  landImpactTime: -10,
};

export interface RuntimeDebugMetrics {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  activeRegion: string;
}

export const runtimeMetricsRef: RuntimeDebugMetrics = {
  fps: 60,
  frameTimeMs: 16.6,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
  activeRegion: "region.nexus",
};

export function resetPlayerRuntimeRef(x: number, y: number, z: number, yaw = Math.PI): void {
  playerRuntimeRef.x = x;
  playerRuntimeRef.y = y;
  playerRuntimeRef.z = z;
  playerRuntimeRef.vx = 0;
  playerRuntimeRef.vy = 0;
  playerRuntimeRef.vz = 0;
  playerRuntimeRef.yaw = yaw;
  playerRuntimeRef.cameraYaw = 0;
  playerRuntimeRef.cameraPitch = 0.34;
  playerRuntimeRef.grounded = true;
  playerRuntimeRef.sprinting = false;
  playerRuntimeRef.locomotion = "idle";
  playerRuntimeRef.interactAnimUntil = 0;
  playerRuntimeRef.inspectAnimUntil = 0;
  playerRuntimeRef.turnRate = 0;
  playerRuntimeRef.landImpactTime = -10;
}
