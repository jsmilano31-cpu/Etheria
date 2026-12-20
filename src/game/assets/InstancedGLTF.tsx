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
}

function InstancedGLTFInner({
  url,
  instances,
  tint,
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
    const emissiveColor = emissive ? new THREE.Color(emissive) : null;

    gltf.scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.geometry) return;
      const baseMat = Array.isArray(child.material) ? child.material[0] : child.material;
      if (!baseMat) return;

      const mat = baseMat.clone();
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (tintColor) mat.color.multiply(tintColor);
        if (emissiveColor) {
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
      });
    });

    return extracted;
  }, [gltf.scene, tint, emissive, emissiveIntensity, roughness]);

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
  castShadow,
  receiveShadow,
}: {
  part: ExtractedPart;
  instances: InstanceTransform[];
  castShadow: boolean;
  receiveShadow: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const combined = new THREE.Matrix4();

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
    }

    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [instances, part.localMatrix]);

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
