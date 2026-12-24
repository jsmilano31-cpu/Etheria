import type { NpcDefinition } from "@/game/data/npcs";

export type NpcAIState = "Patrol" | "PauseInspect" | "GreetPlayer";

export interface NpcRuntimeSnapshot {
  state: NpcAIState;
  x: number;
  y: number;
  z: number;
  yaw: number;
  waypointIndex: number;
  stateTimer: number;
  pauseDuration: number;
}

export interface NpcStepInput {
  dt: number;
  playerX: number;
  playerZ: number;
  dialogueOpenForMe: boolean;
}

export interface NpcStepOutput {
  next: NpcRuntimeSnapshot;
  enteredState: NpcAIState | null;
  playerDistance: number;
}

function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current: number, target: number, factor: number): number {
  const diff = normalizeAngle(target - current);
  return current + diff * Math.min(1, Math.max(0, factor));
}

export function createInitialNpcSnapshot(def: NpcDefinition): NpcRuntimeSnapshot {
  const first = def.waypoints[0] ?? [def.homePosition[0], def.homePosition[2]];
  const second = def.waypoints[1] ?? first;
  const initialYaw = Math.atan2(second[0] - first[0], second[1] - first[1]);
  return {
    state: "PauseInspect",
    x: first[0],
    y: def.homePosition[1],
    z: first[1],
    yaw: initialYaw,
    waypointIndex: def.waypoints.length > 1 ? 1 : 0,
    stateTimer: 0,
    pauseDuration: def.pauseDurationRange[0],
  };
}

/**
 * Pure deterministic roaming & greeting state machine for ETHERIA's NPCs.
 * - Patrols smoothly along region-safe scenic waypoints.
 * - Pauses briefly at each vista to inspect surroundings.
 * - Smoothly pauses and turns to greet the traveler when approached or spoken to.
 */
export function stepNpcAI(
  def: NpcDefinition,
  prev: NpcRuntimeSnapshot,
  input: NpcStepInput,
): NpcStepOutput {
  const { dt, playerX, playerZ, dialogueOpenForMe } = input;
  const next: NpcRuntimeSnapshot = { ...prev, stateTimer: prev.stateTimer + dt };

  const dxPlayer = playerX - prev.x;
  const dzPlayer = playerZ - prev.z;
  const playerDistance = Math.hypot(dxPlayer, dzPlayer);
  const yawToPlayer = Math.atan2(dxPlayer, dzPlayer);

  let desiredState: NpcAIState = prev.state;

  // Hysteresis prevents rapid flip-flopping at the edge of greetRadius
  const shouldGreet =
    dialogueOpenForMe ||
    (prev.state === "GreetPlayer"
      ? playerDistance < def.greetRadius + 1.6
      : playerDistance < def.greetRadius);

  if (shouldGreet) {
    desiredState = "GreetPlayer";
  } else if (prev.state === "GreetPlayer") {
    desiredState = "Patrol";
  }

  if (desiredState === "GreetPlayer") {
    next.yaw = lerpAngle(prev.yaw, yawToPlayer, dt * 6.5);
  } else if (desiredState === "PauseInspect") {
    if (next.stateTimer >= prev.pauseDuration) {
      desiredState = "Patrol";
    }
  } else if (desiredState === "Patrol") {
    const wp = def.waypoints[prev.waypointIndex] ?? [def.homePosition[0], def.homePosition[2]];
    const dx = wp[0] - prev.x;
    const dz = wp[1] - prev.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.65) {
      next.waypointIndex = (prev.waypointIndex + 1) % Math.max(1, def.waypoints.length);
      const [minP, maxP] = def.pauseDurationRange;
      next.pauseDuration =
        minP + (((next.waypointIndex * 37) % 10) / 10) * Math.max(0.2, maxP - minP);
      desiredState = "PauseInspect";
    } else {
      const step = Math.min(dist, def.moveSpeed * dt);
      next.x += (dx / dist) * step;
      next.z += (dz / dist) * step;
      next.yaw = lerpAngle(prev.yaw, Math.atan2(dx, dz), dt * 5.2);
    }
  }

  let enteredState: NpcAIState | null = null;
  if (desiredState !== prev.state) {
    next.state = desiredState;
    next.stateTimer = 0;
    enteredState = desiredState;
  }

  return { next, enteredState, playerDistance };
}
