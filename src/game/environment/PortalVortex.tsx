"use client";

import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { useGameUIStore } from "@/stores/game-ui.store";

interface PortalVortexProps {
  position: [number, number, number];
  rotationY?: number;
  active?: boolean;
  accentColor?: string;
  secondaryColor?: string;
  label?: string;
  heightened?: boolean;
}

/**
 * Ancient stone portal archway using CC0 Kenney Castle/Ruins GLBs
 * framed with an animated translucent magical vortex when unlocked.
 */
export function PortalVortex({
  position,
  rotationY = 0,
  active = true,
  accentColor = "#4ee3b5",
  secondaryColor = "#d6b779",
  heightened = false,
}: PortalVortexProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerDiscRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!active || reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * (heightened ? 0.85 : 0.45);
    }
    if (innerDiscRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.05;
      innerDiscRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Flanking monolith pillars + center solid barrier when portal is sealed */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.7, 2.8, 0.7]} position={[-2.35, 2.8, 0]} />
        <CuboidCollider args={[0.7, 2.8, 0.7]} position={[2.35, 2.8, 0]} />
        {!active ? <CuboidCollider args={[1.65, 2.6, 0.45]} position={[0, 2.6, 0]} /> : null}
      </RigidBody>

      {/* Sourced CC0 stone archway + flanking ancient obelisks */}
      <SafeGLTFModel
        url={MODEL_PATHS.castle.towerArch}
        position={[0, 0, 0]}
        scale={[4.8, 5.2, 2.8]}
        tint={active ? "#9db8ad" : "#7c8889"}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarLarge}
        position={[-2.45, 0, 0.2]}
        scale={[3.8, 4.4, 3.8]}
        tint={active ? "#8ca89d" : "#6c7678"}
      />
      <SafeGLTFModel
        url={MODEL_PATHS.ruins.pillarLarge}
        position={[2.45, 0, 0.2]}
        scale={[3.8, 4.4, 3.8]}
        tint={active ? "#8ca89d" : "#6c7678"}
      />

      {/* Portal core */}
      {active ? (
        <group position={[0, 2.55, 0]}>
          <mesh ref={outerRingRef}>
            <torusGeometry args={[1.65, 0.09, 8, 24]} />
            <meshStandardMaterial
              color={secondaryColor}
              emissive={secondaryColor}
              emissiveIntensity={heightened ? 2.1 : 1.2}
              roughness={0.35}
              flatShading
            />
          </mesh>
          <mesh ref={innerDiscRef}>
            <circleGeometry args={[1.52, 20]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={heightened ? 1.85 : 1.1}
              transparent
              opacity={0.62}
              side={THREE.DoubleSide}
            />
          </mesh>
          <pointLight
            color={accentColor}
            intensity={heightened ? 6.5 : 3.8}
            distance={14}
            decay={2}
          />
        </group>
      ) : (
        <group position={[0, 2.55, 0]}>
          <mesh>
            <torusGeometry args={[1.5, 0.07, 6, 18]} />
            <meshStandardMaterial
              color="#4f5f61"
              emissive={accentColor}
              emissiveIntensity={0.22}
              roughness={0.9}
              flatShading
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#607375"
              emissive={accentColor}
              emissiveIntensity={0.35}
              roughness={0.75}
              flatShading
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
