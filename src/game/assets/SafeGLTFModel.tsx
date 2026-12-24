"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { SolidCollider, type SolidColliderSpec } from "@/game/physics/SolidCollider";
import { disposeObject3D } from "@/game/runtime/disposeResources";

export interface MaterialOverride {
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  clearMap?: boolean;
}

export interface SafeGLTFModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  tint?: string;
  /** Optional material-aware foliage tint applied only to leaf/green materials. */
  foliageTint?: string;
  /** Optional material-aware bark tint applied only to wood/bark materials. */
  barkTint?: string;
  /** Optional per-material-name overrides (or "*" wildcard) for exact palette & glow tuning. */
  materialOverrides?: Record<string, MaterialOverride>;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  /** Marks this object as non-walkthrough using a default cylinder collider if collider is omitted. */
  solid?: boolean;
  /** Explicit non-walkthrough Rapier collider shape in local pre-scaled model coordinates. */
  collider?: SolidColliderSpec;
  fallback?: ReactNode;
}

const DEFAULT_SOLID_SPEC: SolidColliderSpec = {
  shape: "cylinder",
  radius: 0.25,
  halfHeight: 0.55,
};

class AssetErrorBoundary extends Component<
  { fallback?: ReactNode; url: string; children: ReactNode },
  { hasError: boolean }
> {
  public override state = { hasError: false };

  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error): void {
    console.warn(`[ETHERIA AssetFallback] Failed to load ${this.props.url}:`, error.message);
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? <DefaultStylizedFallback />;
    }
    return this.props.children;
  }
}

function DefaultStylizedFallback() {
  return (
    <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
      <dodecahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color="#4a7060" roughness={0.85} flatShading />
    </mesh>
  );
}

const SAFE_FOLIAGE_PATTERN = /leaf|leaves|foliage|green|bush|crown|moss/i;
const SAFE_BARK_PATTERN = /wood|bark|trunk|log/i;

function GLTFInner({
  url,
  tint,
  foliageTint,
  barkTint,
  materialOverrides,
  emissive,
  emissiveIntensity = 0,
  roughness,
  castShadow = true,
  receiveShadow = true,
}: Omit<
  SafeGLTFModelProps,
  "position" | "rotation" | "scale" | "fallback" | "solid" | "collider"
>) {
  const gltf = useGLTF(url);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const tintColor = tint ? new THREE.Color(tint) : null;
    const foliageColor = foliageTint ? new THREE.Color(foliageTint) : null;
    const barkColor = barkTint ? new THREE.Color(barkTint) : null;
    const emissiveColor = emissive ? new THREE.Color(emissive) : null;

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = castShadow;
      child.receiveShadow = receiveShadow;

      const applyMat = (orig: THREE.Material): THREE.Material => {
        const matName = orig.name || child.name || "";
        const override = materialOverrides?.[matName] ?? materialOverrides?.["*"];

        // Support replacing unlit/basic GLTF materials cleanly when an emissive/color override is supplied
        if (override && !(orig instanceof THREE.MeshStandardMaterial)) {
          return new THREE.MeshStandardMaterial({
            color: override.color ? new THREE.Color(override.color) : new THREE.Color("#ffffff"),
            emissive: override.emissive
              ? new THREE.Color(override.emissive)
              : new THREE.Color("#000000"),
            emissiveIntensity: override.emissiveIntensity ?? 0,
            roughness: override.roughness ?? roughness ?? 0.65,
            flatShading: true,
          });
        }

        const mat = orig.clone();
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (override) {
            if (override.clearMap) {
              mat.map = null;
            }
            if (override.color) {
              mat.color.set(override.color);
            }
            if (override.emissive) {
              mat.emissive.set(override.emissive);
              mat.emissiveIntensity = override.emissiveIntensity ?? emissiveIntensity;
            }
            if (typeof override.roughness === "number") {
              mat.roughness = override.roughness;
            }
          } else {
            if (foliageColor && SAFE_FOLIAGE_PATTERN.test(matName)) {
              mat.color.copy(foliageColor);
            } else if (barkColor && SAFE_BARK_PATTERN.test(matName)) {
              mat.color.copy(barkColor);
            } else if (tintColor) {
              mat.color.multiply(tintColor);
            }
            if (emissiveColor) {
              mat.emissive.copy(emissiveColor);
              mat.emissiveIntensity = emissiveIntensity;
            }
            if (typeof roughness === "number") {
              mat.roughness = roughness;
            }
          }
          mat.flatShading = true;
          mat.needsUpdate = true;
        }
        return mat;
      };

      if (Array.isArray(child.material)) {
        child.material = child.material.map(applyMat);
      } else if (child.material) {
        child.material = applyMat(child.material);
      }
    });

    return clone;
  }, [
    gltf.scene,
    tint,
    foliageTint,
    barkTint,
    materialOverrides,
    emissive,
    emissiveIntensity,
    roughness,
    castShadow,
    receiveShadow,
  ]);

  useEffect(() => {
    return () => {
      disposeObject3D(clonedScene);
    };
  }, [clonedScene]);

  return <primitive object={clonedScene} />;
}

export function SafeGLTFModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tint,
  foliageTint,
  barkTint,
  materialOverrides,
  emissive,
  emissiveIntensity,
  roughness,
  castShadow = true,
  receiveShadow = true,
  solid = false,
  collider,
  fallback,
}: SafeGLTFModelProps) {
  const activeCollider = collider ?? (solid ? DEFAULT_SOLID_SPEC : undefined);

  return (
    <group position={position} rotation={rotation}>
      {/* Non-walkthrough physics collider sits outside visual scale to keep Rapier math crisp */}
      {activeCollider ? <SolidCollider spec={activeCollider} scale={scale} /> : null}
      <group scale={scale}>
        <AssetErrorBoundary url={url} fallback={fallback}>
          <Suspense fallback={fallback ?? null}>
            <GLTFInner
              url={url}
              tint={tint}
              foliageTint={foliageTint}
              barkTint={barkTint}
              materialOverrides={materialOverrides}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={roughness}
              castShadow={castShadow}
              receiveShadow={receiveShadow}
            />
          </Suspense>
        </AssetErrorBoundary>
      </group>
    </group>
  );
}
