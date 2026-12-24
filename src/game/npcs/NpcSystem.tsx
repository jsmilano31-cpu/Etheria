"use client";

import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { getNpcsByRegion, type NpcDefinition } from "@/game/data/npcs";
import { getTerrainHeight } from "@/game/environment/terrain";
import {
  createInitialNpcSnapshot,
  stepNpcAI,
  type NpcAIState,
  type NpcRuntimeSnapshot,
} from "@/game/npcs/NpcAI";
import { NpcModel } from "@/game/npcs/NpcModel";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import type { CanonicalRegionId } from "@/types/game";

/**
 * Live world positions for active region NPCs, polled by RuntimeCoordinator
 * so [E] Speak prompts track roaming NPCs seamlessly without React rerenders.
 */
export const liveNpcPositions = new Map<string, [number, number, number]>();

function NpcActor({ def }: { def: NpcDefinition }) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<RapierRigidBody>(null);
  const snapRef = useRef<NpcRuntimeSnapshot>(createInitialNpcSnapshot(def));
  const [aiState, setAiState] = useState<NpcAIState>("PauseInspect");
  const [showNameplate, setShowNameplate] = useState(false);
  const nameplateVisibleRef = useRef(false);

  const startY = getTerrainHeight(def.regionId, def.homePosition[0], def.homePosition[2]);

  // Register initial live position on mount and clean up on region unload
  useEffect(() => {
    const snap = snapRef.current;
    const y = getTerrainHeight(def.regionId, snap.x, snap.z);
    snap.y = y;
    liveNpcPositions.set(def.id, [snap.x, y, snap.z]);
    return () => {
      liveNpcPositions.delete(def.id);
    };
  }, [def.id, def.regionId]);

  useFrame((_, delta) => {
    const ui = useGameUIStore.getState();
    const dt = Math.min(delta, 0.05);
    const dialogueOpenForMe = ui.activeModal === "npc_dialogue" && ui.activeNpcId === def.id;

    // Pause roaming smoothly while any non-dialogue pause/journal/map modal is open
    if (ui.activeModal !== "none" && !dialogueOpenForMe) return;

    const result = stepNpcAI(def, snapRef.current, {
      dt,
      playerX: playerRuntimeRef.x,
      playerZ: playerRuntimeRef.z,
      dialogueOpenForMe,
    });

    const groundY = getTerrainHeight(def.regionId, result.next.x, result.next.z);
    result.next.y = groundY;
    snapRef.current = result.next;

    liveNpcPositions.set(def.id, [result.next.x, groundY, result.next.z]);

    if (groupRef.current) {
      groupRef.current.position.set(result.next.x, groundY, result.next.z);
      groupRef.current.rotation.y = result.next.yaw;
    }

    if (bodyRef.current) {
      bodyRef.current.setNextKinematicTranslation({
        x: result.next.x,
        y: groundY,
        z: result.next.z,
      });
    }

    if (result.enteredState) {
      setAiState(result.enteredState);
    }

    const nearEnough = result.playerDistance <= def.nameplateRange;
    if (nearEnough !== nameplateVisibleRef.current) {
      nameplateVisibleRef.current = nearEnough;
      setShowNameplate(nearEnough);
    }
  });

  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[def.homePosition[0], startY, def.homePosition[2]]}
      >
        <CylinderCollider args={[1.05, 0.45]} position={[0, 1.05, 0]} />
      </RigidBody>
      <group ref={groupRef} position={[def.homePosition[0], startY, def.homePosition[2]]}>
        <NpcModel def={def} aiState={aiState} showNameplate={showNameplate} />
      </group>
    </>
  );
}

export function NpcSystem({ regionId }: { regionId: CanonicalRegionId }) {
  const npcs = getNpcsByRegion(regionId);
  if (npcs.length === 0) return null;

  return (
    <group name={`npcs-${regionId}`}>
      {npcs.map((def) => (
        <NpcActor key={def.id} def={def} />
      ))}
    </group>
  );
}
