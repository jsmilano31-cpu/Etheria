import { describe, expect, it } from "vitest";
import { selectNearestInteractable } from "@/game/interactions/interactionSolver";
import type { InteractableDefinition } from "@/types/game";

const sampleItems: InteractableDefinition[] = [
  {
    id: "low-priority-near",
    regionId: "region.verdant_hollow",
    type: "inspect",
    label: "Stone Marker",
    actionVerb: "Read",
    position: [2.0, 0, 0],
    range: 4.0,
    priority: 1,
    enabled: true,
  },
  {
    id: "high-priority-close",
    regionId: "region.verdant_hollow",
    type: "collect",
    label: "Verdant Sigil",
    actionVerb: "Claim",
    position: [2.6, 0, 0],
    range: 4.0,
    priority: 6,
    enabled: true,
  },
  {
    id: "disabled-item",
    regionId: "region.verdant_hollow",
    type: "inspect",
    label: "Disabled",
    actionVerb: "Inspect",
    position: [0.5, 0, 0],
    range: 4.0,
    priority: 10,
    enabled: false,
  },
];

describe("selectNearestInteractable", () => {
  it("ignores disabled interactables and respects priority on near ties", () => {
    const winner = selectNearestInteractable([0, 0, 0], sampleItems);
    expect(winner?.interactable.id).toBe("high-priority-close");
  });

  it("returns null when player is outside all interaction ranges", () => {
    const winner = selectNearestInteractable([30, 0, 30], sampleItems);
    expect(winner).toBeNull();
  });

  it("picks strictly nearest interactable when distance advantage exceeds tie threshold", () => {
    const winner = selectNearestInteractable(
      [0.6, 0, 0],
      [sampleItems[0]!, { ...sampleItems[1]!, position: [3.8, 0, 0] }],
    );
    expect(winner?.interactable.id).toBe("low-priority-near");
  });
});
