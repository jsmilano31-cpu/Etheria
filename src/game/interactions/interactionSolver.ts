import type { InteractableDefinition } from "@/types/game";

export interface InteractionCandidate {
  interactable: InteractableDefinition;
  distance: number;
}

/**
 * Pure deterministic solver that picks the single best valid interactable in range.
 * Higher priority breaks near ties; otherwise strictly nearest Euclidean distance wins.
 */
export function selectNearestInteractable(
  playerPos: [number, number, number],
  candidates: InteractableDefinition[],
): InteractionCandidate | null {
  let best: InteractionCandidate | null = null;

  for (const item of candidates) {
    if (!item.enabled) continue;
    const dx = item.position[0] - playerPos[0];
    const dy = (item.position[1] - playerPos[1]) * 0.45; // slight vertical tolerance on slopes/flying moths
    const dz = item.position[2] - playerPos[2];
    const dist = Math.hypot(dx, dy, dz);

    if (dist > item.range) continue;

    if (!best) {
      best = { interactable: item, distance: dist };
      continue;
    }

    const bestPriority = best.interactable.priority ?? 0;
    const itemPriority = item.priority ?? 0;
    // Allow higher-priority interactable to win when distance difference is small (< 1.2m)
    if (itemPriority > bestPriority && dist - best.distance < 1.2) {
      best = { interactable: item, distance: dist };
    } else if (dist < best.distance - (itemPriority < bestPriority ? 1.2 : 0)) {
      best = { interactable: item, distance: dist };
    }
  }

  return best;
}
