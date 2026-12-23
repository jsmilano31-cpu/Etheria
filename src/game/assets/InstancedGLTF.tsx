"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { InstancedColliderBatch, type SolidColliderSpec } from "@/game/physics/SolidCollider";

export interface InstanceTransform {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
}

interface InstancedGLTFProps {
  url: string;
  instances: InstanceTransform[];
  tint?: string;
  /** Material-aware tint applied only to foliage/leaf materials (preserves warm wood bark). */
  foliageTint?: string;
  /** Material-aware tint applied only to wood/bark materials. */
  barkTint?: string;
  /** Optional subtle self-illumination applied to foliage materials for sunlit canopy bounce. */
  foliageEmissive?: string;
  foliageEmissiveIntensity?: number;
  /** Deterministic per-instance foliage brightness/hue variation strength (0..0.25). */
  colorVariation?: number;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** Optional compound solid collider applied to every instance (trees, rocks, stumps). */
  collider?: SolidColliderSpec;
}

class InstancedBoundary extends Component<
  { url: string; children: ReactNode },
  { hasError: boolean }
> {
  public override state = { hasError: false };
  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  public override componentDidCatch(error: Error): void {
    console.warn(`[ETHERIA InstancedFallback] Failed to load ${this.props.url}:`, error.message);
  }
  public override render(): ReactNode {
    return this.state.hasError ? null : this.props.children;
  }
}

interface ExtractedPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  localMatrix: THREE.Matrix4;
  isFoliage: boolean;
}

const FOLIAGE_MAT_PATTERN = /leaf|leaves|foliage|green|bush|crown|moss/i;
const BARK_MAT_PATTERN = /wood|bark|trunk|log/i;

function InstancedGLTFInner({
  url,
  instances,
  tint,
  foliageTint,
  barkTint,
  foliageEmissive,
  foliageEmissiveIntensity = 0,
  colorVariation = 0,
  emissive,
  emissiveIntensity = 0,
  roughness,
  castShadow = true,
  receiveShadow = true,
}: Omit<InstancedGLTFProps, "collider">) {
  const gltf = useGLTF(url);

  const parts = useMemo<ExtractedPart[]>(() => {
    gltf.scene.updateMatrixWorld(true);
    const extracted: ExtractedPart[] = [];
    const tintColor = tint ? new THREE.Color(tint) : null;
    const foliageColor = foliageTint ? new THREE.Color(foliageTint) : null;
    const barkColor = barkTint ? new THREE.Color(barkTint) : null;
    const foliageEmissiveColor = foliageEmissive ? new THREE.Color(foliageEmissive) : null;
    const emissiveColor = emissive ? new THREE.Color(emissive) : null;

    gltf.scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.geometry) return;
      const baseMat = Array.isArray(child.material) ? child.material[0] : child.material;
      if (!baseMat) return;

      const matName = baseMat.name || child.name || "";
      const isFoliage = FOLIAGE_MAT_PATTERN.test(matName);
      const isBark = BARK_MAT_PATTERN.test(matName);

      const mat = baseMat.clone();
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (isFoliage && foliageColor) {
          mat.color.copy(foliageColor);
        } else if (isBark && barkColor) {
          mat.color.copy(barkColor);
        } else if (tintColor) {
          mat.color.multiply(tintColor);
        }

        if (isFoliage && foliageEmissiveColor) {
          mat.emissive.copy(foliageEmissiveColor);
          mat.emissiveIntensity = foliageEmissiveIntensity;
        } else if (emissiveColor) {
          mat.emissive.copy(emissiveColor);
          mat.emissiveIntensity = emissiveIntensity;
        }
        if (typeof roughness === "number") mat.roughness = roughness;
        mat.flatShading = true;
        mat.needsUpdate = true;
      }

      extracted.push({
        geometry: child.geometry.clone(),
        material: mat,
        localMatrix: child.matrixWorld.clone(),
        isFoliage,
      });
    });

    return extracted;
  }, [
    gltf.scene,
    tint,
    foliageTint,
    barkTint,
    foliageEmissive,
    foliageEmissiveIntensity,
    emissive,
    emissiveIntensity,
    roughness,
  ]);

  useEffect(() => {
    return () => {
      for (const part of parts) {
        part.geometry.dispose();
        part.material.dispose();
      }
    };
  }, [parts]);

  if (instances.length === 0 || parts.length === 0) return null;

  return (
    <group>
      {parts.map((part, idx) => (
        <InstancedPart
          key={`${url}-part-${idx}`}
          part={part}
          instances={instances}
          colorVariation={colorVariation}
          castShadow={castShadow}
          receiveShadow={receiveShadow}
        />
      ))}
    </group>
  );
}

function InstancedPart({
  part,
  instances,
  colorVariation,
  castShadow,
  receiveShadow,
}: {
  part: ExtractedPart;
  instances: InstanceTransform[];
  colorVariation: number;
  castShadow: boolean;
  receiveShadow: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const combined = new THREE.Matrix4();
    const color = new THREE.Color();

    for (let i = 0; i < instances.length; i++) {
      const item = instances[i]!;
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      if (item.rotation) {
        dummy.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      if (typeof item.scale === "number") {
        dummy.scale.setScalar(item.scale);
      } else if (item.scale) {
        dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
      } else {
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      combined.multiplyMatrices(dummy.matrix, part.localMatrix);
      mesh.setMatrixAt(i, combined);

      if (colorVariation > 0 && part.isFoliage) {
        const seed = Math.sin(i * 19.31 + item.position[0] * 0.73 + item.position[2] * 0.41);
        const lum = 1 + seed * colorVariation;
        const warmShift = Math.cos(i * 7.13) * colorVariation * 0.35;
        color.setRGB(
          THREE.MathUtils.clamp(lum + warmShift, 0.72, 1.24),
          THREE.MathUtils.clamp(lum + Math.abs(warmShift) * 0.25, 0.78, 1.28),
          THREE.MathUtils.clamp(lum - warmShift * 0.5, 0.72, 1.2),
        );
        mesh.setColorAt(i, color);
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [instances, part.localMatrix, part.isFoliage, colorVariation]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[part.geometry, part.material, instances.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled
    />
  );
}

export function InstancedGLTF({ collider, ...rest }: InstancedGLTFProps) {
  if (rest.instances.length === 0) return null;
  return (
    <group>
      {collider ? <InstancedColliderBatch instances={rest.instances} spec={collider} /> : null}
      <InstancedBoundary url={rest.url}>
        <Suspense fallback={null}>
          <InstancedGLTFInner {...rest} />
        </Suspense>
      </InstancedBoundary>
    </group>
  );
}
