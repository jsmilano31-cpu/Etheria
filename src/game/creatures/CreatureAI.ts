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

function deterministicUnit(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Pure, deterministic finite-state machine for ETHERIA's MVP creatures:
 * - Mossling (Wanderer: Idle / Wander / ObservePlayer / Flee / ApproachInterest / ReturnToHome)
 * - Lumen Moth (Spirit: Wander / ObservePlayer / ApproachInterest around ruins & shrine)
 * - Root Guardian (Guardian: Idle / ObservePlayer / SpecialReaction to Verdant Sigil)
 */
export function stepCreatureAI(
  def: CreatureDefinition,
  current: CreatureRuntimeSnapshot,
  input: CreatureStepInput,
): CreatureStepOutput {
  const next: CreatureRuntimeSnapshot = { ...current, stateTimer: current.stateTimer + input.dt };
  const prevState = current.state;

  const dxPlayer = input.playerX - current.x;
  const dzPlayer = input.playerZ - current.z;
  const distPlayer = Math.hypot(dxPlayer, dzPlayer);

  const dxHome = def.homePosition[0] - current.x;
  const dzHome = def.homePosition[2] - current.z;
  const distHome = Math.hypot(dxHome, dzHome);

  // ======================== ROOT GUARDIAN ========================
  if (def.id === "creature.root_guardian") {
    if (input.hasVerdantSigil || input.shrineActivated) {
      next.state = "SpecialReaction";
      next.reactionTriggered = true;
      next.yaw = Math.atan2(dxPlayer, dzPlayer);
    } else if (distPlayer < def.observeRadius) {
      next.state = "ObservePlayer";
      next.yaw = Math.atan2(dxPlayer, dzPlayer);
    } else {
      next.state = "Idle";
    }
    return {
      next,
      observationDistance: distPlayer,
      enteredState: next.state !== prevState ? next.state : undefined,
    };
  }

  // ======================== MOSSLING ========================
  if (def.id === "creature.mossling") {
    // 1. State transitions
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

    // 2. Locomotion update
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
  return {
    id: def.id,
    state: "Idle",
    x: def.homePosition[0],
    y: def.homePosition[1],
    z: def.homePosition[2],
    yaw: 0,
    targetX: def.homePosition[0],
    targetZ: def.homePosition[2],
    stateTimer: 0,
    wanderSeed: def.id.length * 13,
    reactionTriggered: false,
  };
}
