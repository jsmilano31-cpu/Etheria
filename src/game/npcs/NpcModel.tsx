"use client";

import { Html, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { NpcDefinition } from "@/game/data/npcs";
import type { NpcAIState } from "@/game/npcs/NpcAI";
import { disposeObject3D } from "@/game/runtime/disposeResources";
import { useGameUIStore } from "@/stores/game-ui.store";

interface NpcModelProps {
  def: NpcDefinition;
  aiState: NpcAIState;
  showNameplate: boolean;
}

class NpcErrorBoundary extends Component<
  { accentColor: string; children: ReactNode },
  { hasError: boolean }
> {
  public override state = { hasError: false };
  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  public override componentDidCatch(error: Error): void {
    console.warn("[ETHERIA NpcModel] Falling back to stylized sentinel:", error.message);
  }
  public override render(): ReactNode {
    return this.state.hasError ? (
      <StylizedNpcFallback accentColor={this.props.accentColor} />
    ) : (
      this.props.children
    );
  }
}

function StylizedNpcFallback({ accentColor }: { accentColor: string }) {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, 0.95, 0]}>
        <coneGeometry args={[0.48, 1.5, 7]} />
        <meshStandardMaterial color="#1f443c" roughness={0.8} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.85, 0]}>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#e6ccb2" roughness={0.72} flatShading />
      </mesh>
      <mesh castShadow position={[0, 1.48, 0]}>
        <torusGeometry args={[0.3, 0.06, 6, 12]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.75}
          flatShading
        />
      </mesh>
    </group>
  );
}

function resolveClip(
  animations: THREE.AnimationClip[],
  preferred: readonly string[],
): THREE.AnimationClip | undefined {
  for (const name of preferred) {
    const exact = animations.find((a) => a.name === name);
    if (exact) return exact;
    const partial = animations.find((a) => a.name.toLowerCase().includes(name.toLowerCase()));
    if (partial) return partial;
  }
  return animations[0];
}

function RiggedNpcGLTF({
  def,
  aiState,
  castShadow,
}: {
  def: NpcDefinition;
  aiState: NpcAIState;
  castShadow: boolean;
}) {
  const gltf = useGLTF(def.modelUrl);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const activeActionRef = useRef<THREE.AnimationAction | null>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  // Clone skeleton cleanly with SkeletonUtils so AnimationMixer binds reliably to bones
  const { scene, yOffset } = useMemo(() => {
    const cloned = cloneSkinned(gltf.scene);

    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = castShadow;
      obj.receiveShadow = true;
      obj.frustumCulled = false; // Prevent skinned-mesh frustum pop during walking animations

      const tuneMat = (orig: THREE.Material): THREE.Material => {
        const mat = orig.clone();
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.flatShading = true;
          mat.roughness = Math.min(0.86, Math.max(0.45, mat.roughness));
          // Gentle ambient bounce ensures rich readability in shadowed forest / Nexus twilight
          mat.emissive.set(def.id === "npc.nexus.guardian" ? "#1d2838" : "#152b26");
          mat.emissiveIntensity = 0.24;
          mat.needsUpdate = true;
        }
        return mat;
      };

      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map(tuneMat);
      } else if (obj.material) {
        obj.material = tuneMat(obj.material);
      }
    });

    // Compute exact foot contact offset at bind pose so boots sit flush on terrain
    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const minY = Number.isFinite(box.min.y) ? box.min.y : 0;

    return { scene: cloned, yOffset: -minY };
  }, [gltf.scene, castShadow, def.id]);

  // Setup AnimationMixer & clean up on unmount
  useEffect(() => {
    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;
    activeActionRef.current = null;

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
      mixerRef.current = null;
      activeActionRef.current = null;
      disposeObject3D(scene);
    };
  }, [scene]);

  // Crossfade skeletal clips cleanly when NPC transitions Patrol -> PauseInspect -> GreetPlayer
  useEffect(() => {
    const mixer = mixerRef.current;
    if (!mixer || gltf.animations.length === 0) return;

    const candidates =
      aiState === "Patrol"
        ? def.clips.walk
        : aiState === "GreetPlayer"
          ? def.clips.greet
          : def.clips.inspect;

    const clip =
      resolveClip(gltf.animations, candidates) ?? resolveClip(gltf.animations, def.clips.idle);
    if (!clip) return;

    const nextAction = mixer.clipAction(clip);
    if (activeActionRef.current === nextAction) return;

    nextAction.reset();
    nextAction.setLoop(THREE.LoopRepeat, Infinity);
    nextAction.timeScale = aiState === "Patrol" ? 0.92 : aiState === "GreetPlayer" ? 0.85 : 0.78;
    nextAction.fadeIn(0.28).play();

    if (activeActionRef.current) {
      activeActionRef.current.fadeOut(0.28);
    }
    activeActionRef.current = nextAction;
  }, [aiState, def.clips, gltf.animations]);

  useFrame((_, delta) => {
    if (!mixerRef.current) return;
    const dt = Math.min(delta, 0.05);
    mixerRef.current.update(reducedMotion ? dt * 0.45 : dt);
  });

  return <primitive object={scene} position={[0, yOffset, 0]} scale={def.scale} />;
}

/**
 * Detailed stylized NPC visual presentation with skeletal animation, subtle ground
 * sanctuary halo, rotating overhead crest diamond, and proximity nameplate.
 */
export function NpcModel({ def, aiState, showNameplate }: NpcModelProps) {
  const crestRef = useRef<THREE.Mesh>(null);
  const castShadows = useGameUIStore((state) => state.qualityPreset !== "low");
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const activeModal = useGameUIStore((state) => state.activeModal);
  const activeCinematic = useGameUIStore((state) => state.activeCinematic);

  const baseCrestY = def.id === "npc.nexus.guardian" ? 2.98 : 2.65;
  const nameplateY = def.id === "npc.nexus.guardian" ? 3.55 : 3.12;

  useFrame((state) => {
    if (!crestRef.current) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    crestRef.current.rotation.y = t * 1.35;
    crestRef.current.position.y = baseCrestY + Math.sin(t * 2.4) * 0.08;
  });

  const renderHtmlPlate = showNameplate && activeModal === "none" && activeCinematic === "none";

  return (
    <group>
      {/* Subtle luminous sanctuary ring beneath the NPC so they are always unmistakable */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.78, 20]} />
        <meshBasicMaterial
          color={def.accentColor}
          transparent
          opacity={aiState === "GreetPlayer" ? 0.62 : 0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Rigged high-detail Quaternius fantasy character */}
      <NpcErrorBoundary accentColor={def.accentColor}>
        <Suspense fallback={<StylizedNpcFallback accentColor={def.accentColor} />}>
          <RiggedNpcGLTF def={def} aiState={aiState} castShadow={castShadows} />
        </Suspense>
      </NpcErrorBoundary>

      {/* Subtle floating overhead diamond crest beacon visible from afar */}
      <mesh ref={crestRef} position={[0, baseCrestY, 0]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={def.crestGlowColor}
          emissive={def.accentColor}
          emissiveIntensity={1.6}
          roughness={0.2}
          flatShading
        />
      </mesh>

      {/* Diegetic proximity nameplate fading cleanly when within ~12-14m */}
      {renderHtmlPlate ? (
        <Html
          position={[0, nameplateY, 0]}
          center
          distanceFactor={14}
          zIndexRange={[10, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className="whitespace-nowrap border border-[#d6b779]/45 bg-[#07110e]/88 px-3 py-1 text-center shadow-[0_6px_22px_rgba(0,0,0,0.55)] backdrop-blur-xs">
            <p className="font-[family-name:var(--font-display)] text-[11px] tracking-[0.22em] text-[#eef2ea] uppercase">
              {def.name}
            </p>
            <p
              className="mt-0.5 font-mono text-[9px] tracking-[0.14em] uppercase"
              style={{ color: def.accentColor }}
            >
              {def.title}
            </p>
          </div>
        </Html>
      ) : null}
    </group>
  );
}
