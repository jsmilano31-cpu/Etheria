"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { disposeObject3D } from "@/game/runtime/disposeResources";

interface FloatingIslandMeshProps {
  variant: "hero" | "spire";
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  grassColor?: string;
  rockColor?: string;
  rockEmissive?: string;
  rockEmissiveIntensity?: number;
}

class IslandErrorBoundary extends Component<
  { variant: "hero" | "spire"; children: ReactNode },
  { hasError: boolean }
> {
  public override state = { hasError: false };
  public static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  public override render(): ReactNode {
    if (this.state.hasError) {
      return <FallbackIsland variant={this.props.variant} />;
    }
    return this.props.children;
  }
}

function FallbackIsland({ variant }: { variant: "hero" | "spire" }) {
  const r = variant === "hero" ? 0.5 : 0.95;
  const h = variant === "hero" ? 0.9 : 1.7;
  return (
    <group>
      <mesh position={[0, -h * 0.35, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[r, h, 7]} />
        <meshStandardMaterial color="#34484e" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, h * 0.14, 0]}>
        <cylinderGeometry args={[r, r * 0.94, 0.14, 7]} />
        <meshStandardMaterial color="#2e7358" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

function FloatingIslandInner({
  variant,
  grassColor = "#2f775c",
  rockColor = "#3a4d54",
  rockEmissive = "#10282b",
  rockEmissiveIntensity = 0.22,
}: Pick<
  FloatingIslandMeshProps,
  "variant" | "grassColor" | "rockColor" | "rockEmissive" | "rockEmissiveIntensity"
>) {
  const url = variant === "hero" ? MODEL_PATHS.islands.hero : MODEL_PATHS.islands.spire;
  const gltf = useGLTF(url);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const grass = new THREE.Color(grassColor);
    const rock = new THREE.Color(rockColor);
    const rockEm = new THREE.Color(rockEmissive);

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = false;
      child.receiveShadow = true;

      const remapMaterial = (orig: THREE.Material): THREE.Material => {
        const mat = orig.clone();
        if (mat instanceof THREE.MeshStandardMaterial) {
          const name = (orig.name || "").toLowerCase();
          const isGrass =
            name.includes("grass") ||
            name === "mat9" ||
            (mat.color.g > mat.color.r * 1.15 && mat.color.g > 0.35);

          if (isGrass) {
            mat.color.copy(grass);
            mat.roughness = 0.82;
            mat.metalness = 0.04;
            mat.emissive.set("#11382c");
            mat.emissiveIntensity = 0.22;
          } else {
            mat.color.copy(rock);
            mat.roughness = 0.9;
            mat.metalness = 0.06;
            mat.emissive.copy(rockEm);
            mat.emissiveIntensity = rockEmissiveIntensity;
          }
          mat.flatShading = true;
          mat.needsUpdate = true;
        }
        return mat;
      };

      if (Array.isArray(child.material)) {
        child.material = child.material.map(remapMaterial);
      } else if (child.material) {
        child.material = remapMaterial(child.material);
      }
    });

    return clone;
  }, [gltf.scene, grassColor, rockColor, rockEmissive, rockEmissiveIntensity]);

  useEffect(() => {
    return () => {
      disposeObject3D(clonedScene);
    };
  }, [clonedScene]);

  return <primitive object={clonedScene} />;
}

/**
 * Renders curated CC-BY 3.0 Poly Pizza floating island GLBs harmonized into ETHERIA's
 * emerald-and-twilight-slate low-poly palette with resilient fallback geometry.
 */
export function FloatingIslandMesh({
  variant,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  grassColor,
  rockColor,
  rockEmissive,
  rockEmissiveIntensity,
}: FloatingIslandMeshProps) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <IslandErrorBoundary variant={variant}>
        <Suspense fallback={<FallbackIsland variant={variant} />}>
          <FloatingIslandInner
            variant={variant}
            grassColor={grassColor}
            rockColor={rockColor}
            rockEmissive={rockEmissive}
            rockEmissiveIntensity={rockEmissiveIntensity}
          />
        </Suspense>
      </IslandErrorBoundary>
    </group>
  );
}
