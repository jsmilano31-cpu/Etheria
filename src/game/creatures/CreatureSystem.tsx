"use client";

import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { useRef, useState } from "react";
import * as THREE from "three";
import { audioManager } from "@/game/audio/AudioManager";
import { CREATURES } from "@/game/data/creatures";
import { getTerrainHeight } from "@/game/environment/terrain";
import { playerRuntimeRef } from "@/game/runtime/runtimeRefs";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { CreatureAIState, CreatureDefinition } from "@/types/game";
import {
  createInitialCreatureSnapshot,
  stepCreatureAI,
  type CreatureRuntimeSnapshot,
} from "./CreatureAI";
import { LumenMothMesh, MosslingMesh, RootGuardianMesh } from "./CreatureModels";

/**
 * Shared live creature positions so the InteractionSystem can allow pressing [E] to
 * study/document nearby creatures dynamically as they move.
 */
export const liveCreaturePositions = new Map<string, [number, number, number]>();

function CreatureActor({ def }: { def: CreatureDefinition }) {
  const groupRef = useRef<THREE.Group>(null);
  const guardianBodyRef = useRef<RapierRigidBody>(null);
  const snapRef = useRef<CreatureRuntimeSnapshot>(createInitialCreatureSnapshot(def));
  const throttleRef = useRef(0);
  const [visualState, setVisualState] = useState<CreatureAIState>(
    def.id === "creature.root_guardian" ? "Wander" : "Idle",
  );

  const hasVerdantSigil = usePlayerStore((state) =>
    Boolean(state.artifacts["artifact.verdant_sigil"]),
  );
  const shrineActivated = usePlayerStore((state) =>
    Boolean(state.regionStates["region.verdant_hollow"]?.shrineActivated),
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const snap = snapRef.current;

    const distPlayer = Math.hypot(playerRuntimeRef.x - snap.x, playerRuntimeRef.z - snap.z);

    // Distance-based AI throttling for distant creatures (Blueprint Section 13.6)
    const stepInterval = distPlayer > 38 ? 0.35 : distPlayer > 22 ? 0.1 : 0;
    throttleRef.current += dt;
    if (throttleRef.current < stepInterval) {
      return;
    }
    const effectiveDt = throttleRef.current;
    throttleRef.current = 0;

    const result = stepCreatureAI(def, snap, {
      dt: effectiveDt,
      playerX: playerRuntimeRef.x,
      playerZ: playerRuntimeRef.z,
      playerSprinting: playerRuntimeRef.sprinting,
      hasVerdantSigil,
      shrineActivated,
    });

    snapRef.current = result.next;
    const groundY = getTerrainHeight("region.verdant_hollow", result.next.x, result.next.z);
    const hoverY =
      def.id === "creature.lumen_moth"
        ? groundY + 2.1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.45
        : groundY;

    snapRef.current.y = hoverY;
    liveCreaturePositions.set(def.id, [result.next.x, hoverY, result.next.z]);

    if (groupRef.current) {
      groupRef.current.position.set(result.next.x, hoverY, result.next.z);
      groupRef.current.rotation.y = result.next.yaw;
    }

    if (def.id === "creature.root_guardian" && guardianBodyRef.current) {
      guardianBodyRef.current.setNextKinematicTranslation({
        x: result.next.x,
        y: hoverY,
        z: result.next.z,
      });
    }

    if (result.enteredState) {
      setVisualState(result.enteredState);

      if (result.enteredState === "Flee" && def.id === "creature.mossling") {
        audioManager.playCreatureChime("mossling");
        useGameUIStore.getState().showAudioCaption("A startled Mossling darts into the ferns");
      } else if (result.enteredState === "SpecialReaction" && def.id === "creature.root_guardian") {
        audioManager.playCreatureChime("guardian");
        useGameUIStore
          .getState()
          .showAudioCaption("The Root Guardian stirs with ancient resonance");
        const player = usePlayerStore.getState();
        const upgraded = player.advanceBestiaryStage(def.id, "understood");
        if (upgraded) {
          useGameUIStore.getState().showDiscoveryToast({
            discoveryId: "discovery.creature.root_guardian",
            discoveryType: "creature",
            regionId: "region.verdant_hollow",
            title: "Root Guardian — Understood",
            subtitle: "Bestiary entry completed upon Verdant Sigil awakening",
            discoveredAt: new Date().toISOString(),
          });
        }
      } else if (result.enteredState === "ApproachInterest" && def.id === "creature.mossling") {
        const player = usePlayerStore.getState();
        player.advanceBestiaryStage(def.id, "understood");
      }
    }

    // Passive Bestiary observation when player spots creature within observeRadius
    if (result.observationDistance < def.observeRadius * 0.9) {
      const player = usePlayerStore.getState();
      const stage = player.bestiaryStages[def.id] ?? "unknown";
      if (stage === "unknown") {
        player.advanceBestiaryStage(def.id, "observed");
        const discoveryId = `discovery.creature.${def.id.replace("creature.", "")}`;
        const isNew = player.recordDiscovery({
          discoveryId,
          discoveryType: "creature",
          regionId: "region.verdant_hollow",
          title: def.name,
          subtitle: `${def.creatureClass} · Observed`,
          discoveredAt: new Date().toISOString(),
        });
        if (isNew) {
          audioManager.playCreatureChime(
            def.id === "creature.mossling"
              ? "mossling"
              : def.id === "creature.lumen_moth"
                ? "moth"
                : "guardian",
          );
          useGameUIStore.getState().showDiscoveryToast({
            discoveryId,
            discoveryType: "creature",
            regionId: "region.verdant_hollow",
            title: `${def.name} Observed`,
            subtitle: "Recorded in Bestiary · Press E nearby to study further",
            discoveredAt: new Date().toISOString(),
          });
        }
      }
    }
  });

  const startY = getTerrainHeight(
    "region.verdant_hollow",
    def.homePosition[0],
    def.homePosition[2],
  );

  return (
    <>
      {def.id === "creature.root_guardian" ? (
        <RigidBody
          ref={guardianBodyRef}
          type="kinematicPosition"
          colliders={false}
          position={[def.homePosition[0], startY, def.homePosition[2]]}
        >
          <CylinderCollider args={[2.3, 1.4]} position={[0, 2.3, 0]} />
        </RigidBody>
      ) : null}
      <group
        ref={groupRef}
        position={[
          def.homePosition[0],
          def.id === "creature.lumen_moth" ? startY + 2.1 : startY,
          def.homePosition[2],
        ]}
      >
        {def.id === "creature.mossling" ? <MosslingMesh aiState={visualState} /> : null}
        {def.id === "creature.lumen_moth" ? <LumenMothMesh /> : null}
        {def.id === "creature.root_guardian" ? (
          <RootGuardianMesh awakened={hasVerdantSigil || shrineActivated} aiState={visualState} />
        ) : null}
      </group>
    </>
  );
}

export function CreatureSystem() {
  return (
    <group name="verdant-creatures">
      {CREATURES.map((def) => (
        <CreatureActor key={def.id} def={def} />
      ))}
    </group>
  );
}
