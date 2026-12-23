"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { OBSERVATORY_REALM_VISTAS, type ObservatoryRealmId } from "@/game/camera/observatoryVista";
import { useGameUIStore } from "@/stores/game-ui.store";

interface LeyLineSpec {
  id: ObservatoryRealmId;
  active: boolean;
  color: string;
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.TubeGeometry;
  fracturePoint: THREE.Vector3;
  shardOffsets: [number, number, number][];
}

const WORLD_TREE_CROWN = new THREE.Vector3(0, 12.2, 0);

/**
 * Five celestial 3D ley-line conduits radiating from The World Tree across the starry void
 * when inspecting The Observatory Astrolabe:
 * - 1 unbroken vibrant emerald conduit linking north to Verdant Hollow
 * - 4 fractured/severed arcs shattering mid-sky toward Aether Peaks, Solmara, Nymora,
 *   and The Shattered Expanse — geographically showing The Great Silence in 3D.
 */
export function ObservatoryLeyLines({ awakened }: { awakened: boolean }) {
  const activeModal = useGameUIStore((state) => state.activeModal);
  const focusedRealm = useGameUIStore((state) => state.observatoryRealmId);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  const isVisible = activeModal === "observatory_vista";
  const groupRef = useRef<THREE.Group>(null);
  const opacityRef = useRef(0);
  const pulseBeadsRef = useRef<(THREE.Mesh | null)[]>([]);
  const shardsGroupRef = useRef<THREE.Group>(null);
  const lineMatsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const shardMatsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  const specs = useMemo<LeyLineSpec[]>(() => {
    const realms = OBSERVATORY_REALM_VISTAS.filter((v) => v.leyEndpoint);
    return realms.map((realm, idx) => {
      const end = new THREE.Vector3(...realm.leyEndpoint!);
      const active = realm.status === "active";

      // Severed conduits break off around 58% of the span across the void
      const reachFraction = active ? 1.0 : 0.58;
      const tip = WORLD_TREE_CROWN.clone().lerp(end, reachFraction);
      const mid1 = WORLD_TREE_CROWN.clone().lerp(tip, 0.36);
      mid1.y += active ? 7.5 : 5.2;
      const mid2 = WORLD_TREE_CROWN.clone().lerp(tip, 0.72);
      mid2.y += active ? 4.8 : 2.1;

      const curve = new THREE.CatmullRomCurve3([WORLD_TREE_CROWN.clone(), mid1, mid2, tip]);
      const radius = active ? 0.22 : 0.14;
      const geometry = new THREE.TubeGeometry(curve, active ? 36 : 24, radius, 6, false);

      // Drifting shattered crystal fragments continuing past each severed tip
      const dir = end.clone().sub(tip).normalize();
      const shardOffsets: [number, number, number][] = active
        ? []
        : [0, 1, 2, 3, 4].map((k) => {
            const dist = 2.4 + k * 2.8;
            const scatterX = Math.sin(idx * 3.7 + k * 2.1) * (0.9 + k * 0.45);
            const scatterY = Math.cos(idx * 2.3 + k * 1.9) * (0.7 + k * 0.35) - k * 0.35;
            const scatterZ = Math.cos(idx * 4.1 + k * 2.7) * (0.8 + k * 0.4);
            return [
              tip.x + dir.x * dist + scatterX,
              tip.y + dir.y * dist + scatterY,
              tip.z + dir.z * dist + scatterZ,
            ];
          });

      return {
        id: realm.id,
        active,
        color: realm.accentColor,
        curve,
        geometry,
        fracturePoint: tip,
        shardOffsets,
      };
    });
  }, []);

  useEffect(() => {
    return () => {
      for (const spec of specs) {
        spec.geometry.dispose();
      }
    };
  }, [specs]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetAlpha = isVisible ? 1 : 0;
    opacityRef.current = THREE.MathUtils.lerp(
      opacityRef.current,
      targetAlpha,
      Math.min(1, dt * 4.5),
    );

    if (groupRef.current) {
      groupRef.current.visible = opacityRef.current > 0.01;
    }
    if (opacityRef.current <= 0.01) return;

    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const baseAlpha = opacityRef.current;

    specs.forEach((spec, idx) => {
      const mat = lineMatsRef.current[idx];
      const isFocused = focusedRealm === spec.id || focusedRealm === "nexus_overview";
      if (mat) {
        const flicker = spec.active
          ? 0.85 + Math.sin(t * 2.4) * 0.12
          : 0.48 + Math.sin(t * 4.1 + idx * 1.7) * 0.16;
        const focusBoost = focusedRealm === spec.id ? 1.15 : isFocused ? 0.85 : 0.36;
        mat.opacity = THREE.MathUtils.clamp(baseAlpha * flicker * focusBoost, 0, 0.96);
      }

      // Animate traveling resonance pulse along the unbroken Verdant Hollow conduit
      if (spec.active) {
        for (let b = 0; b < 3; b++) {
          const bead = pulseBeadsRef.current[b];
          if (!bead) continue;
          const u = (((t * (awakened ? 0.28 : 0.18) + b / 3) % 1) + 1) % 1;
          spec.curve.getPointAt(u, tmpPos);
          bead.position.copy(tmpPos);
          const s = (0.85 + Math.sin(u * Math.PI) * 0.65) * (awakened ? 1.25 : 1.0);
          bead.scale.setScalar(s);
        }
      }
    });

    shardMatsRef.current.forEach((mat, i) => {
      if (!mat) return;
      mat.opacity = baseAlpha * (0.45 + Math.sin(t * 3.2 + i * 0.9) * 0.2);
    });

    if (shardsGroupRef.current && !reducedMotion) {
      shardsGroupRef.current.position.y = Math.sin(t * 1.2) * 0.35;
    }
  });

  let shardMatCounter = 0;

  return (
    <group ref={groupRef} visible={false} name="observatory-celestial-ley-lines">
      {/* Five astronomical constellation rings pulsing gently around the entire floating Nexus */}
      {[29, 34, 39].map((r, i) => (
        <mesh
          key={`celestial-ring-${i}`}
          position={[0, 1.5 + i * 1.4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[r, 0.08, 6, 64]} />
          <meshBasicMaterial
            color={i === 0 ? "#62f2c3" : "#d6b779"}
            transparent
            opacity={isVisible ? 0.22 - i * 0.04 : 0}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* 5 Celestial Ley-Line Arcs */}
      {specs.map((spec, idx) => (
        <group key={`ley-${spec.id}`}>
          <mesh geometry={spec.geometry}>
            <meshBasicMaterial
              ref={(el) => {
                lineMatsRef.current[idx] = el;
              }}
              color={spec.color}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Traveling light pulses along the unbroken Verdant Hollow conduit */}
          {spec.active
            ? [0, 1, 2].map((b) => (
                <mesh
                  key={`pulse-bead-${b}`}
                  ref={(el) => {
                    pulseBeadsRef.current[b] = el;
                  }}
                >
                  <octahedronGeometry args={[0.55, 0]} />
                  <meshBasicMaterial
                    color={awakened ? "#b4ffeb" : "#78f7cf"}
                    transparent
                    opacity={isVisible ? 0.95 : 0}
                    depthWrite={false}
                  />
                </mesh>
              ))
            : null}
        </group>
      ))}

      {/* Drifting fractured crystal shards showing where the 4 silenced conduits snapped */}
      <group ref={shardsGroupRef}>
        {specs.flatMap((spec) =>
          spec.shardOffsets.map((pos, sIdx) => {
            const matIdx = shardMatCounter++;
            return (
              <mesh
                key={`shard-${spec.id}-${sIdx}`}
                position={pos}
                rotation={[sIdx * 0.7, sIdx * 1.1, sIdx * 0.4]}
              >
                <octahedronGeometry args={[0.42 - sIdx * 0.05, 0]} />
                <meshBasicMaterial
                  ref={(el) => {
                    shardMatsRef.current[matIdx] = el;
                  }}
                  color={spec.color}
                  transparent
                  opacity={0}
                  depthWrite={false}
                />
              </mesh>
            );
          }),
        )}
      </group>
    </group>
  );
}
