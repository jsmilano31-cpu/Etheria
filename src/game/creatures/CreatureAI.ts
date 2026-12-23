import type { CreatureAIState, CreatureDefinition } from "@/types/game";

export interface CreatureRuntimeSnapshot {
  id: string;
  state: CreatureAIState;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  stateTimer: number;
  wanderSeed: number;
  reactionTriggered: boolean;
  waypointIndex?: number;
  observeCooldown?: number;
}

export interface CreatureStepInput {
  dt: number;
  playerX: number;
  playerZ: number;
  playerSprinting: boolean;
  hasVerdantSigil: boolean;
  shrineActivated: boolean;
}

export interface CreatureStepOutput {
  next: CreatureRuntimeSnapshot;
  observationDistance: number;
  enteredState?: CreatureAIState;
}

/**
 * Six open woodland meadow waypoints forming the Root Guardian's scenic patrol circuit
 * across Verdant Hollow (keeping clear of buildings, Whispering Shrine pillars, and river center).
 */
export const ROOT_GUARDIAN_PATROL_WAYPOINTS: readonly [number, number][] = [
  [-9.5, -18.5], // 0: Whispering Shrine West Rim (home starting vigil)
  [-13.0, -5.0], // 1: Northwestern Woodland Clearing
  [-6.5, 4.5], // 2: Northern Riverbank Meadow overlooking Oldroot Bridge
  [12.5, -2.5], // 3: Eastern Mossy Clearing near Mosslight approach
  [13.5, -17.5], // 4: Whispering Shrine East Overlook
  [0.5, -31.0], // 5: Northern Sanctuary Ridge toward Rootbound Gate
];

function deterministicUnit(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function stepAngleTowards(current: number, target: number, maxStep: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * maxStep;
}

/**
 * Pure, deterministic finite-state machine for ETHERIA's MVP creatures:
 * - Mossling (Wanderer: Idle / Wander / ObservePlayer / Flee / ApproachInterest / ReturnToHome)
 * - Lumen Moth (Spirit: Wander / ObservePlayer / ApproachInterest around ruins & shrine)
 * - Root Guardian (Roaming Sentinel: patrols 6 Verdant Hollow clearings, pauses respectfully to
 *   observe nearby travelers before resuming patrol, and bows in SpecialReaction to Verdant Sigil)
 */
export function stepCreatureAI(
  def: CreatureDefinition,
  current: CreatureRuntimeSnapshot,
  input: CreatureStepInput,
): CreatureStepOutput {
  const next: CreatureRuntimeSnapshot = {
    ...current,
    stateTimer: current.stateTimer + input.dt,
    observeCooldown: Math.max(0, (current.observeCooldown ?? 0) - input.dt),
  };
  const prevState = current.state;

  const dxPlayer = input.playerX - current.x;
  const dzPlayer = input.playerZ - current.z;
  const distPlayer = Math.hypot(dxPlayer, dzPlayer);

  const dxHome = def.homePosition[0] - current.x;
  const dzHome = def.homePosition[2] - current.z;
  const distHome = Math.hypot(dxHome, dzHome);

  // ======================== ROOT GUARDIAN (ROAMING SENTINEL) ========================
  if (def.id === "creature.root_guardian") {
    const wpIdx = current.waypointIndex ?? 0;
    const targetWp = ROOT_GUARDIAN_PATROL_WAYPOINTS[wpIdx % ROOT_GUARDIAN_PATROL_WAYPOINTS.length]!;
    const awakened = input.hasVerdantSigil || input.shrineActivated;
    const playerYaw = Math.atan2(dxPlayer, dzPlayer);

    // 1. Trigger ceremonial recognition bow once when awakened & traveler comes nearby
    if (awakened && !current.reactionTriggered && distPlayer < 16) {
      next.state = "SpecialReaction";
      next.stateTimer = 0;
      next.reactionTriggered = true;
    } else if (current.state === "SpecialReaction") {
      next.yaw = stepAngleTowards(current.yaw, playerYaw, 1.9 * input.dt);
      // After ceremonial bow completes (~5s), resume roaming Verdant Hollow in radiant awakened form!
      if (next.stateTimer > 5.0 || distPlayer > 20) {
        next.state = "Wander";
        next.stateTimer = 0;
        next.observeCooldown = 12;
        const nextIdx = (wpIdx + 1) % ROOT_GUARDIAN_PATROL_WAYPOINTS.length;
        next.waypointIndex = nextIdx;
        next.targetX = ROOT_GUARDIAN_PATROL_WAYPOINTS[nextIdx]![0];
        next.targetZ = ROOT_GUARDIAN_PATROL_WAYPOINTS[nextIdx]![1];
      }
    } else if (current.state === "ObservePlayer") {
      // Smoothly turn to observe the traveler, then resume patrolling (never trapped staring forever)
      next.yaw = stepAngleTowards(current.yaw, playerYaw, 1.8 * input.dt);
      if (next.stateTimer > 4.0 || distPlayer > def.observeRadius + 3.5) {
        next.state = "Wander";
        next.stateTimer = 0;
        next.observeCooldown = 10;
        next.targetX = targetWp[0];
        next.targetZ = targetWp[1];
      }
    } else if (distPlayer < def.observeRadius && (next.observeCooldown ?? 0) <= 0) {
      next.state = "ObservePlayer";
      next.stateTimer = 0;
      next.yaw = stepAngleTowards(current.yaw, playerYaw, 1.8 * input.dt);
    } else if (current.state === "Idle") {
      // Brief peaceful pause at each glade before advancing to the next patrol waypoint
      if (next.stateTimer >= 2.6) {
        const nextIdx = (wpIdx + 1) % ROOT_GUARDIAN_PATROL_WAYPOINTS.length;
        next.waypointIndex = nextIdx;
        next.targetX = ROOT_GUARDIAN_PATROL_WAYPOINTS[nextIdx]![0];
        next.targetZ = ROOT_GUARDIAN_PATROL_WAYPOINTS[nextIdx]![1];
        next.state = "Wander";
        next.stateTimer = 0;
      }
    } else {
      // Wander steadily toward active patrol waypoint
      next.state = "Wander";
      const tx = next.targetX - current.x;
      const tz = next.targetZ - current.z;
      const distGoal = Math.hypot(tx, tz);
      if (distGoal < 1.1) {
        next.state = "Idle";
        next.stateTimer = 0;
      } else {
        const desiredYaw = Math.atan2(tx, tz);
        next.yaw = stepAngleTowards(current.yaw, desiredYaw, 1.75 * input.dt);
        const speed = (awakened ? 1.18 : 1.0) * Math.max(1.2, def.moveSpeed);
        const step = Math.min(distGoal, speed * input.dt);
        next.x += (tx / distGoal) * step;
        next.z += (tz / distGoal) * step;
      }
    }

    return {
      next,
      observationDistance: distPlayer,
      enteredState: next.state !== prevState ? next.state : undefined,
    };
  }

  // ======================== MOSSLING ========================
  if (def.id === "creature.mossling") {
    if (input.playerSprinting && distPlayer < def.fleeRadius) {
      next.state = "Flee";
      next.stateTimer = 0;
      const awayAngle = Math.atan2(-dxPlayer, -dzPlayer);
      next.targetX = current.x + Math.sin(awayAngle) * 7.5;
      next.targetZ = current.z + Math.cos(awayAngle) * 7.5;
    } else if (current.state === "Flee") {
      if (next.stateTimer > 2.8 || distPlayer > def.observeRadius + 2) {
        next.state = "ReturnToHome";
        next.stateTimer = 0;
        next.targetX = def.homePosition[0];
        next.targetZ = def.homePosition[2];
      }
    } else if (distHome > def.wanderRadius + 10 && current.state !== "ApproachInterest") {
      next.state = "ReturnToHome";
      next.stateTimer = 0;
      next.targetX = def.homePosition[0];
      next.targetZ = def.homePosition[2];
    } else if (current.state === "ReturnToHome") {
      if (distHome < 2.2) {
        next.state = "Idle";
        next.stateTimer = 0;
      }
    } else if (distPlayer < def.observeRadius && !input.playerSprinting) {
      if (current.state === "ObservePlayer" && next.stateTimer > 2.4 && def.interestPosition) {
        next.state = "ApproachInterest";
        next.stateTimer = 0;
        next.targetX = def.interestPosition[0];
        next.targetZ = def.interestPosition[2];
      } else if (current.state !== "ApproachInterest") {
        next.state = "ObservePlayer";
        if (prevState !== "ObservePlayer") next.stateTimer = 0;
      }
    } else if (current.state === "ApproachInterest") {
      const distGoal = Math.hypot(next.targetX - current.x, next.targetZ - current.z);
      if (distGoal < 2.5 || next.stateTimer > 8) {
        next.state = "ReturnToHome";
        next.stateTimer = 0;
        next.targetX = def.homePosition[0];
        next.targetZ = def.homePosition[2];
      }
    } else if (current.state === "Idle" && next.stateTimer > 2.5) {
      next.state = "Wander";
      next.stateTimer = 0;
      next.wanderSeed += 1;
      const angle = deterministicUnit(next.wanderSeed) * Math.PI * 2;
      const radius = 2.5 + deterministicUnit(next.wanderSeed + 17) * (def.wanderRadius - 2.5);
      next.targetX = def.homePosition[0] + Math.cos(angle) * radius;
      next.targetZ = def.homePosition[2] + Math.sin(angle) * radius;
    } else if (current.state === "Wander") {
      const distGoal = Math.hypot(next.targetX - current.x, next.targetZ - current.z);
      if (distGoal < 0.8 || next.stateTimer > 6) {
        next.state = "Idle";
        next.stateTimer = 0;
      }
    }

    if (next.state === "ObservePlayer") {
      next.yaw = Math.atan2(dxPlayer, dzPlayer);
    } else if (
      next.state === "Wander" ||
      next.state === "Flee" ||
      next.state === "ReturnToHome" ||
      next.state === "ApproachInterest"
    ) {
      const tx = next.targetX - current.x;
      const tz = next.targetZ - current.z;
      const dist = Math.hypot(tx, tz);
      if (dist > 0.15) {
        const speedMult =
          next.state === "Flee" ? 2.1 : next.state === "ApproachInterest" ? 1.25 : 0.85;
        const step = Math.min(dist, def.moveSpeed * speedMult * input.dt);
        next.x += (tx / dist) * step;
        next.z += (tz / dist) * step;
        next.yaw = Math.atan2(tx, tz);
      }
    }

    return {
      next,
      observationDistance: distPlayer,
      enteredState: next.state !== prevState ? next.state : undefined,
    };
  }

  // ======================== LUMEN MOTH ========================
  if (distPlayer < def.observeRadius) {
    next.state =
      def.interestPosition && next.stateTimer > 2.5 ? "ApproachInterest" : "ObservePlayer";
  } else {
    next.state = "Wander";
  }

  const orbitCenterX =
    next.state === "ApproachInterest" && def.interestPosition
      ? def.interestPosition[0]
      : def.homePosition[0];
  const orbitCenterZ =
    next.state === "ApproachInterest" && def.interestPosition
      ? def.interestPosition[2]
      : def.homePosition[2];
  const orbitRadius = next.state === "ObservePlayer" ? 2.8 : 4.2;
  const orbitAngle = next.stateTimer * 0.85 + next.wanderSeed;
  const desiredX = orbitCenterX + Math.cos(orbitAngle) * orbitRadius;
  const desiredZ = orbitCenterZ + Math.sin(orbitAngle) * orbitRadius;

  const mx = desiredX - current.x;
  const mz = desiredZ - current.z;
  const mDist = Math.hypot(mx, mz);
  if (mDist > 0.05) {
    const step = Math.min(mDist, def.moveSpeed * input.dt);
    next.x += (mx / mDist) * step;
    next.z += (mz / mDist) * step;
    next.yaw = Math.atan2(mx, mz);
  }

  return {
    next,
    observationDistance: distPlayer,
    enteredState: next.state !== prevState ? next.state : undefined,
  };
}

export function createInitialCreatureSnapshot(def: CreatureDefinition): CreatureRuntimeSnapshot {
  const isGuardian = def.id === "creature.root_guardian";
  const initialTarget: readonly [number, number] = isGuardian
    ? ROOT_GUARDIAN_PATROL_WAYPOINTS[1]!
    : [def.homePosition[0], def.homePosition[2]];
  return {
    id: def.id,
    state: isGuardian ? "Wander" : "Idle",
    x: def.homePosition[0],
    y: def.homePosition[1],
    z: def.homePosition[2],
    yaw: 0,
    targetX: initialTarget[0],
    targetZ: initialTarget[1],
    stateTimer: 0,
    wanderSeed: def.id.length * 13,
    reactionTriggered: false,
    waypointIndex: isGuardian ? 1 : 0,
    observeCooldown: 0,
  };
}
