"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import { audioManager } from "@/game/audio/AudioManager";
import { liveCreaturePositions } from "@/game/creatures/CreatureSystem";
import { getArtifactById } from "@/game/data/artifacts";
import { CREATURES, getCreatureById } from "@/game/data/creatures";
import { getInteractablesByRegion } from "@/game/data/interactables";
import { getLandmarksByRegion } from "@/game/data/locations";
import { getLoreById } from "@/game/data/lore";
import { getNpcsByRegion } from "@/game/data/npcs";
import { getRegionManifest } from "@/game/data/regions/manifests";
import { selectNearestInteractable } from "@/game/interactions/interactionSolver";
import { liveNpcPositions } from "@/game/npcs/NpcSystem";
import { playerRuntimeRef, runtimeMetricsRef } from "@/game/runtime/runtimeRefs";
import { saveService } from "@/services/save/SaveService";
import { useGameUIStore } from "@/stores/game-ui.store";
import { usePlayerStore } from "@/stores/player.store";
import type { CanonicalRegionId, InteractableDefinition } from "@/types/game";

interface RuntimeCoordinatorProps {
  regionId: CanonicalRegionId;
  onRequestRegionChange: (targetRegionId: CanonicalRegionId, fromPortal: boolean) => void;
}

export function RuntimeCoordinator({ regionId, onRequestRegionChange }: RuntimeCoordinatorProps) {
  const { gl } = useThree();
  const pollAccumRef = useRef(0);
  const lastMetricsWallRef = useRef(0);
  const frameCountRef = useRef(0);

  const executeInteraction = useCallback(
    (target: InteractableDefinition) => {
      const ui = useGameUIStore.getState();
      const player = usePlayerStore.getState();
      const nowIso = new Date().toISOString();

      audioManager.unlock();

      // Trigger subtle interact / inspect animation on character
      const perfNow = performance.now() / 1000;
      if (target.type === "inspect" || target.type === "observe") {
        playerRuntimeRef.inspectAnimUntil = perfNow + 0.9;
      } else {
        playerRuntimeRef.interactAnimUntil = perfNow + 0.7;
      }

      // 1. Portal region transition
      if (target.type === "portal" && target.targetRegionId) {
        audioManager.playPortalTransition();
        ui.showAudioCaption(
          `Portal resonance opens toward ${getRegionManifest(target.targetRegionId).name}`,
        );
        if (target.discoveryId) {
          player.recordDiscovery({
            discoveryId: target.discoveryId,
            discoveryType: "location",
            regionId,
            title: target.label,
            discoveredAt: nowIso,
          });
        }
        onRequestRegionChange(target.targetRegionId, true);
        return;
      }

      // 1b. Interactive NPC Dialogue (Warden Aldric in Nexus, Lyra in Verdant Hollow)
      if (target.type === "dialogue" && target.npcId) {
        audioManager.playInteract();
        ui.openNpcDialogue(target.npcId);
        return;
      }

      // 2. Nexus Archive -> open Journal directly
      if (target.id === "interact.nexus.archive") {
        audioManager.playInteract();
        if (target.discoveryId) {
          player.recordDiscovery({
            discoveryId: target.discoveryId,
            discoveryType: "location",
            regionId,
            title: "The Archive",
            discoveredAt: nowIso,
          });
        }
        ui.openJournal("atlas");
        return;
      }

      // 3. Nexus Traveler's Rest -> open appearance & rest overlay
      if (target.id === "interact.nexus.travelers_rest") {
        audioManager.playInteract();
        if (target.discoveryId) {
          player.recordDiscovery({
            discoveryId: target.discoveryId,
            discoveryType: "location",
            regionId,
            title: "Traveler's Rest",
            discoveredAt: nowIso,
          });
        }
        ui.setActiveModal("travelers_rest");
        return;
      }

      // 3b. Nexus Observatory Astrolabe -> Hybrid 3D Celestial Zoom-Out Vista showing The Nexus & 5 Ley-Lines
      if (target.id === "interact.nexus.observatory") {
        audioManager.playDiscovery();
        let newlyRecorded = false;
        if (target.loreId) {
          const lore = getLoreById(target.loreId);
          if (lore) {
            newlyRecorded = player.recordDiscovery({
              discoveryId: lore.discoveryId,
              discoveryType: "lore",
              regionId,
              title: lore.title,
              subtitle: "Recorded in Field Journal",
              discoveredAt: nowIso,
            });
            if (newlyRecorded) {
              ui.showDiscoveryToast({
                discoveryId: lore.discoveryId,
                discoveryType: "lore",
                regionId,
                title: lore.title,
                subtitle: "Observatory alignment recorded in Field Journal",
                discoveredAt: nowIso,
              });
            }
          }
        }
        if (target.clueIds) {
          player.addClueIds(target.clueIds);
        }
        ui.showAudioCaption(
          "The Observatory astrolabe hums, revealing the five paths across the sky",
        );
        ui.openObservatoryVista("nexus_overview");
        if (newlyRecorded) {
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            true,
          );
        }
        return;
      }

      // 4. Artifact Collection (Verdant Sigil)
      if (target.type === "collect" && target.artifactId) {
        const artifact = getArtifactById(target.artifactId);
        const collectedNew = player.collectArtifact(target.artifactId);
        if (target.discoveryId) {
          player.recordDiscovery({
            discoveryId: target.discoveryId,
            discoveryType: "artifact",
            regionId,
            title: artifact?.name ?? target.label,
            subtitle: "Ancient Artifact Discovered",
            discoveredAt: nowIso,
          });
        }
        if (target.loreId) {
          const lore = getLoreById(target.loreId);
          if (lore) {
            player.recordDiscovery({
              discoveryId: lore.discoveryId,
              discoveryType: "lore",
              regionId,
              title: lore.title,
              subtitle: "Memory Fragment",
              discoveredAt: nowIso,
            });
          }
        }
        if (target.clueIds) {
          player.addClueIds(target.clueIds);
        }

        audioManager.playArtifactAwakening();
        ui.showAudioCaption("A radiant harmonic chord resonates from the Verdant Sigil");

        if (collectedNew || artifact) {
          const lore = target.loreId ? getLoreById(target.loreId) : null;
          ui.openInspectOverlay({
            eyebrow: "Artifact Discovered",
            title: artifact?.name ?? target.label,
            badge: "Recorded in Journal · World Tree Stirred",
            body: lore
              ? lore.body
              : [
                  artifact?.description ??
                    "An ancient sigil resonating with the dormant network of Etheria.",
                ],
          });
          ui.showDiscoveryToast({
            discoveryId: target.discoveryId ?? target.id,
            discoveryType: "artifact",
            regionId,
            title: `${artifact?.name ?? target.label} Claimed`,
            subtitle: "Bring its resonance to Whispering Shrine & The World Tree",
            discoveredAt: nowIso,
          });
        }

        saveService.scheduleSave(
          player.toSaveData({
            position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
            rotation: playerRuntimeRef.yaw,
          }),
          true,
        );
        return;
      }

      // 5. Whispering Shrine Activation
      if (target.id === "interact.verdant.whispering_shrine") {
        const hasSigil = player.hasArtifact("artifact.verdant_sigil");
        const alreadyAwakened = Boolean(
          player.regionStates["region.verdant_hollow"]?.shrineActivated,
        );

        if (target.clueIds) player.addClueIds(target.clueIds);

        if (!hasSigil) {
          audioManager.playInteract();
          ui.openInspectOverlay({
            eyebrow: "Whispering Shrine · Dormant",
            title: "Ancient Resonance Altar",
            body: [
              "Branching channels etched across the stone altar pulse faintly yet remain silent. A recessed hollow beside the shrine awaits a resonance key.",
              "Search near the shrine colonnade for the luminous Verdant Sigil.",
            ],
          });
          return;
        }

        if (!alreadyAwakened) {
          player.activateArtifact("artifact.verdant_sigil");
          player.updateRegionState("region.verdant_hollow", {
            shrineActivated: true,
            rootboundGateResonant: true,
          });
          player.updateRegionState("region.nexus", { worldTreeAwakened: true });
          player.advanceBestiaryStage("creature.root_guardian", "understood");
          if (target.discoveryId) {
            player.recordDiscovery({
              discoveryId: target.discoveryId,
              discoveryType: "mechanism",
              regionId,
              title: "Whispering Shrine Awakened",
              subtitle: "The Rootbound Gate & World Tree answer in resonance",
              discoveredAt: nowIso,
            });
          }

          audioManager.playArtifactAwakening();
          ui.showAudioCaption("A pillar of emerald light erupts skyward from Whispering Shrine");
          ui.showDiscoveryToast({
            discoveryId: target.discoveryId ?? target.id,
            discoveryType: "mechanism",
            regionId,
            title: "Whispering Shrine Awakened",
            subtitle: "Return through The Rootbound Gate to witness The World Tree",
            discoveredAt: nowIso,
          });
          const shrineOverlay = {
            eyebrow: "Shrine Awakened",
            title: "The Channel Remembers",
            badge: "World Tree Resonance Restored",
            body: [
              "You raise the Verdant Sigil above the altar. Emerald and gold fire races through the carved channels, sending a harmonic beacon high above the forest canopy.",
              "Beside the shrine, the towering Root Guardian stirs with gentle light—while far to the north, The Rootbound Gate hums with renewed connection to The Nexus.",
            ],
          };

          if (ui.reducedMotion) {
            ui.openInspectOverlay(shrineOverlay);
          } else {
            ui.startShrineCinematic(shrineOverlay);
          }
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            true,
          );
          return;
        }

        audioManager.playInteract();
        ui.openInspectOverlay({
          eyebrow: "Whispering Shrine · Resonant",
          title: "Awakened Sanctuary",
          body: [
            "The shrine's runic rings turn effortlessly in warm emerald light, carrying a quiet chord north through The Rootbound Gate toward The World Tree.",
          ],
        });
        return;
      }

      // 5b. Kindlable Ancient Forest Braziers
      if (target.id.startsWith("interact.verdant.brazier_")) {
        const currentRegionState = player.regionStates["region.verdant_hollow"] ?? {};
        const litSet = new Set(currentRegionState.litBraziers ?? []);
        if (!litSet.has(target.id)) {
          litSet.add(target.id);
          player.updateRegionState("region.verdant_hollow", {
            litBraziers: Array.from(litSet),
          });
          audioManager.playDiscovery();
          ui.showAudioCaption(`Warm fire crackles to life in the ${target.label}`);
          ui.showDiscoveryToast({
            discoveryId: `mechanism.${target.id}`,
            discoveryType: "mechanism",
            regionId,
            title: `${target.label} Kindled`,
            subtitle: "A warm beacon illuminates the forest path",
            discoveredAt: nowIso,
          });
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            false,
          );
        }
        return;
      }

      // 6. Creature Study / Bestiary Documentation
      if (target.type === "observe" && target.creatureId) {
        const creature = getCreatureById(target.creatureId);
        if (!creature) return;

        const currentStage = player.bestiaryStages[creature.id] ?? "unknown";
        const nextStage =
          currentStage === "unknown" || currentStage === "observed"
            ? "documented"
            : currentStage === "documented" &&
                (creature.id === "creature.lumen_moth" ||
                  (creature.id === "creature.root_guardian" &&
                    player.hasArtifact("artifact.verdant_sigil")))
              ? "understood"
              : currentStage;

        const upgraded = player.advanceBestiaryStage(creature.id, nextStage);
        const discoveryId = `discovery.creature.${creature.id.replace("creature.", "")}`;
        player.recordDiscovery({
          discoveryId,
          discoveryType: "creature",
          regionId,
          title: creature.name,
          subtitle: `Bestiary · ${nextStage}`,
          discoveredAt: nowIso,
        });

        audioManager.playDiscovery();
        const finalStage = player.bestiaryStages[creature.id] ?? "documented";
        const noteText =
          finalStage === "understood"
            ? creature.stageNotes.understood
            : finalStage === "documented"
              ? creature.stageNotes.documented
              : creature.stageNotes.observed;

        ui.openInspectOverlay({
          eyebrow: `Bestiary · ${creature.creatureClass} (${finalStage})`,
          title: creature.name,
          badge: upgraded ? `Bestiary upgraded to ${finalStage}` : `Habitat: ${creature.habitat}`,
          body: [creature.shortDescription, noteText],
        });

        if (upgraded) {
          ui.showDiscoveryToast({
            discoveryId,
            discoveryType: "creature",
            regionId,
            title: `${creature.name} — ${finalStage}`,
            subtitle: "Bestiary entry updated",
            discoveredAt: nowIso,
          });
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            true,
          );
        }
        return;
      }

      // 7. World Tree Communion (records canonical memory + reflects dynamic 3-stage resonance)
      if (target.id === "interact.nexus.world_tree") {
        audioManager.playInteract();
        let newlyRecorded = false;
        if (target.loreId) {
          const lore = getLoreById(target.loreId);
          if (lore) {
            newlyRecorded = player.recordDiscovery({
              discoveryId: lore.discoveryId,
              discoveryType: "lore",
              regionId,
              title: lore.title,
              subtitle: "Memory Recorded in Archive",
              discoveredAt: nowIso,
            });
            if (newlyRecorded) {
              audioManager.playDiscovery();
              ui.showDiscoveryToast({
                discoveryId: lore.discoveryId,
                discoveryType: "lore",
                regionId,
                title: lore.title,
                subtitle: "Recorded in Memories",
                discoveredAt: nowIso,
              });
            }
          }
        }

        const hasSigil = player.hasArtifact("artifact.verdant_sigil");
        const shrineOn = Boolean(player.regionStates["region.verdant_hollow"]?.shrineActivated);
        ui.openInspectOverlay({
          eyebrow: shrineOn
            ? "The World Tree · Radiant"
            : hasSigil
              ? "The World Tree · Stirring"
              : "The World Tree · Dormant",
          title: "Heart of The Nexus",
          badge: newlyRecorded
            ? "New Memory · Bark of the Living Conduit"
            : "Memory Archived in Journal",
          body: shrineOn
            ? [
                "Emerald-gold currents pulse brightly along the sculpted trunk and sweeping boughs. The first branch—Verdant Hollow—now sings cleanly across the ancient network.",
                "Though four outer portals still sleep beyond The Great Silence, the canopy remembers its purpose.",
              ]
            : hasSigil
              ? [
                  "The Verdant Sigil warms at your side as golden blossoms awaken high in the canopy. Returning to awaken the Whispering Shrine will complete Verdant Hollow's resonance.",
                ]
              : [
                  "Ancient bark veined with pale golden channels hums faintly beneath your hand—neither wholly timber nor wholly stone. Step through the emerald northern portal to explore Verdant Hollow and recover its lost sigil.",
                ],
        });

        if (newlyRecorded) {
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            true,
          );
        }
        return;
      }

      // 8. Sealed Portal Examinations (unique gate inscription + shared Four Silent Thresholds record)
      if (
        target.id === "interact.nexus.portal_aether" ||
        target.id === "interact.nexus.portal_solmara" ||
        target.id === "interact.nexus.portal_nymora"
      ) {
        audioManager.playInteract();
        let newlyRecorded = false;
        if (target.loreId) {
          const lore = getLoreById(target.loreId);
          if (lore) {
            newlyRecorded = player.recordDiscovery({
              discoveryId: lore.discoveryId,
              discoveryType: "lore",
              regionId,
              title: lore.title,
              subtitle: "Archival Record Unlocked",
              discoveredAt: nowIso,
            });
            if (newlyRecorded) {
              audioManager.playDiscovery();
              ui.showDiscoveryToast({
                discoveryId: lore.discoveryId,
                discoveryType: "lore",
                regionId,
                title: lore.title,
                subtitle: "Recorded in Memories",
                discoveredAt: nowIso,
              });
              saveService.scheduleSave(
                player.toSaveData({
                  position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
                  rotation: playerRuntimeRef.yaw,
                }),
                true,
              );
            }
          }
        }
        ui.openInspectOverlay({
          eyebrow: "Portal Grounds · Sealed Passage",
          title: target.inspectTitle ?? target.label,
          badge: newlyRecorded ? "New Record · Four Silent Thresholds" : undefined,
          body: [target.inspectBody ?? "A dormant stone archway sealed beyond The Great Silence."],
        });
        return;
      }

      // 9. Standard Inspect / Lore Inscription / Landmark Study
      audioManager.playInteract();

      let newlyDiscovered = false;
      if (target.loreId) {
        const lore = getLoreById(target.loreId);
        if (lore) {
          newlyDiscovered = player.recordDiscovery({
            discoveryId: lore.discoveryId,
            discoveryType: "lore",
            regionId,
            title: lore.title,
            subtitle: "Lore Fragment Recorded",
            discoveredAt: nowIso,
          });
          if (target.clueIds) player.addClueIds(target.clueIds);

          if (newlyDiscovered) {
            audioManager.playDiscovery();
            ui.showDiscoveryToast({
              discoveryId: lore.discoveryId,
              discoveryType: "lore",
              regionId,
              title: lore.title,
              subtitle: "Recorded in Memories & Mysteries",
              discoveredAt: nowIso,
            });
          }

          ui.openInspectOverlay({
            eyebrow: `Memory · ${lore.category}`,
            title: lore.title,
            badge: newlyDiscovered ? "New Journal Entry" : "Archived in Journal",
            body: lore.body,
          });
          saveService.scheduleSave(
            player.toSaveData({
              position: [playerRuntimeRef.x, playerRuntimeRef.y + 1, playerRuntimeRef.z],
              rotation: playerRuntimeRef.yaw,
            }),
            newlyDiscovered,
          );
          return;
        }
      }

      ui.openInspectOverlay({
        eyebrow: "Investigation",
        title: target.inspectTitle ?? target.label,
        body: [target.inspectBody ?? "Ancient weathered stonework bearing quiet signs of age."],
      });
    },
    [regionId, onRequestRegionChange],
  );

  // Listen for [E] interact key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "KeyE" || e.repeat) return;
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName))
        return;

      const ui = useGameUIStore.getState();
      if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
        return;
      }
      if (!ui.activePrompt) return;

      executeInteraction(ui.activePrompt);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [executeInteraction]);

  // Frame loop: poll interactions, landmarks, and lightweight performance metrics
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    pollAccumRef.current += dt;
    frameCountRef.current += 1;

    const wallNow = performance.now();
    if (lastMetricsWallRef.current === 0) {
      lastMetricsWallRef.current = wallNow;
    }
    const elapsedWallMs = wallNow - lastMetricsWallRef.current;

    if (elapsedWallMs >= 400 || gl.info.render.calls > 0) {
      runtimeMetricsRef.drawCalls = gl.info.render.calls;
      runtimeMetricsRef.triangles = gl.info.render.triangles;
      runtimeMetricsRef.geometries = gl.info.memory.geometries;
      runtimeMetricsRef.textures = gl.info.memory.textures;
      runtimeMetricsRef.activeRegion = regionId;
      if (elapsedWallMs >= 400) {
        runtimeMetricsRef.fps = Math.round((frameCountRef.current * 1000) / elapsedWallMs);
        runtimeMetricsRef.frameTimeMs = +(
          elapsedWallMs / Math.max(1, frameCountRef.current)
        ).toFixed(1);
        lastMetricsWallRef.current = wallNow;
        frameCountRef.current = 0;
      }
    }

    if (pollAccumRef.current < 0.1) return;
    pollAccumRef.current = 0;

    const ui = useGameUIStore.getState();
    if (ui.activeModal !== "none" || ui.isRegionTransitioning || ui.activeCinematic !== "none") {
      if (ui.activePrompt) ui.setActivePrompt(null);
      return;
    }

    const player = usePlayerStore.getState();
    const px = playerRuntimeRef.x;
    const py = playerRuntimeRef.y;
    const pz = playerRuntimeRef.z;

    // 1. Landmark proximity & automatic Atlas location discovery
    const landmarks = getLandmarksByRegion(regionId);
    let nearestLandmark = landmarks[0];
    let nearestLandmarkDist = Infinity;

    for (const lm of landmarks) {
      const dist = Math.hypot(lm.position[0] - px, lm.position[2] - pz);
      if (dist < nearestLandmarkDist) {
        nearestLandmarkDist = dist;
        nearestLandmark = lm;
      }
      if (dist <= lm.triggerRadius && !player.hasDiscovery(lm.discoveryId)) {
        const discovered = player.recordDiscovery({
          discoveryId: lm.discoveryId,
          discoveryType: lm.isSecret ? "secret" : "location",
          regionId,
          title: lm.name,
          subtitle: lm.isSecret ? "Hidden Location Discovered" : "Location Recorded in Atlas",
          discoveredAt: new Date().toISOString(),
        });
        if (discovered) {
          audioManager.playDiscovery();
          ui.showDiscoveryToast({
            discoveryId: lm.discoveryId,
            discoveryType: lm.isSecret ? "secret" : "location",
            regionId,
            title: lm.name,
            subtitle: lm.isSecret ? "Secret Area · Atlas Updated" : "Discovered · Atlas Updated",
            discoveredAt: new Date().toISOString(),
          });
          saveService.scheduleSave(
            player.toSaveData({ position: [px, py + 1, pz], rotation: playerRuntimeRef.yaw }),
            false,
          );
        }
      }
    }

    if (nearestLandmark && nearestLandmarkDist < nearestLandmark.triggerRadius * 1.45) {
      ui.setCurrentLocationName(nearestLandmark.name);
    }

    // 2. Build dynamic interactable candidates (static region interactables + live creature study prompts)
    const litBraziers = new Set(player.regionStates["region.verdant_hollow"]?.litBraziers ?? []);
    const staticItems = getInteractablesByRegion(regionId).filter((item) => {
      if (
        item.id === "interact.verdant.verdant_sigil" &&
        player.hasArtifact("artifact.verdant_sigil")
      ) {
        return false; // Already collected!
      }
      if (item.id.startsWith("interact.verdant.brazier_") && litBraziers.has(item.id)) {
        return false; // Already lit!
      }
      return true;
    });

    const creatureItems: InteractableDefinition[] =
      regionId === "region.verdant_hollow"
        ? CREATURES.map((c) => {
            const livePos = liveCreaturePositions.get(c.id) ?? c.homePosition;
            return {
              id: `interact.observe.${c.id}`,
              regionId: "region.verdant_hollow",
              type: "observe",
              label: c.name,
              actionVerb: "Study",
              position: livePos,
              range: c.id === "creature.root_guardian" ? 6.5 : 4.8,
              priority: 2,
              creatureId: c.id,
              enabled: true,
            };
          })
        : [];

    const npcItems: InteractableDefinition[] = getNpcsByRegion(regionId).map((npc) => {
      const livePos = liveNpcPositions.get(npc.id) ?? npc.homePosition;
      return {
        id: `interact.dialogue.${npc.id}`,
        regionId,
        type: "dialogue",
        label: npc.name,
        actionVerb: "Speak with",
        position: livePos,
        range: npc.interactRange,
        priority: 4,
        npcId: npc.id,
        enabled: true,
      };
    });

    const winner = selectNearestInteractable(
      [px, py, pz],
      [...staticItems, ...npcItems, ...creatureItems],
    );
    ui.setActivePrompt(winner ? winner.interactable : null);
  });

  return null;
}
