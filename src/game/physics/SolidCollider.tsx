"use client";

import { BallCollider, CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import type { InstanceTransform } from "@/game/assets/InstancedGLTF";

/**
 * Declarative solid collision specifications for non-walkthrough world objects.
 * All dimensions are in local model units BEFORE instance/group scale unless marked worldSpace.
 */
export type SolidColliderSpec =
  | {
      shape: "cylinder";
      radius: number;
      halfHeight: number;
      offset?: [number, number, number];
    }
  | {
      shape: "cuboid";
      halfExtents: [number, number, number];
      offset?: [number, number, number];
    }
  | {
      shape: "ball";
      radius: number;
      offset?: [number, number, number];
    };

export function scaleToTuple(
  scale: number | [number, number, number] = 1,
): [number, number, number] {
  if (typeof scale === "number") {
    return [scale, scale, scale];
  }
  return scale;
}

/**
 * Computes safe positive world-space dimensions for a SolidColliderSpec given object scale.
 */
export function resolveColliderDimensions(
  spec: SolidColliderSpec,
  scale: number | [number, number, number] = 1,
):
  | { shape: "cylinder"; radius: number; halfHeight: number; offset: [number, number, number] }
  | { shape: "cuboid"; halfExtents: [number, number, number]; offset: [number, number, number] }
  | { shape: "ball"; radius: number; offset: [number, number, number] } {
  const [sx, sy, sz] = scaleToTuple(scale);
  const absX = Math.max(0.05, Math.abs(sx));
  const absY = Math.max(0.05, Math.abs(sy));
  const absZ = Math.max(0.05, Math.abs(sz));
  const horiz = Math.max(absX, absZ);
  const rawOffset = spec.offset ?? [0, 0, 0];

  if (spec.shape === "cylinder") {
    const halfHeight = Math.max(0.1, spec.halfHeight * absY);
    const radius = Math.max(0.08, spec.radius * horiz);
    return {
      shape: "cylinder",
      radius,
      halfHeight,
      offset: [
        rawOffset[0] * absX,
        rawOffset[1] !== 0 ? rawOffset[1] * absY : halfHeight,
        rawOffset[2] * absZ,
      ],
    };
  }

  if (spec.shape === "ball") {
    const radius = Math.max(0.1, spec.radius * Math.max(horiz, absY));
    return {
      shape: "ball",
      radius,
      offset: [
        rawOffset[0] * absX,
        rawOffset[1] !== 0 ? rawOffset[1] * absY : radius * 0.75,
        rawOffset[2] * absZ,
      ],
    };
  }

  const hx = Math.max(0.08, spec.halfExtents[0] * absX);
  const hy = Math.max(0.08, spec.halfExtents[1] * absY);
  const hz = Math.max(0.08, spec.halfExtents[2] * absZ);
  return {
    shape: "cuboid",
    halfExtents: [hx, hy, hz],
    offset: [
      rawOffset[0] * absX,
      rawOffset[1] !== 0 ? rawOffset[1] * absY : hy,
      rawOffset[2] * absZ,
    ],
  };
}

interface SolidColliderProps {
  spec: SolidColliderSpec;
  scale?: number | [number, number, number];
}

/**
 * Mounts a fixed non-walkthrough Rapier collider aligned to its parent group's transform.
 * Because parent Three.js scaling isn't propagated cleanly into Rapier primitive colliders,
 * dimensions are explicitly pre-scaled here.
 */
export function SolidCollider({ spec, scale = 1 }: SolidColliderProps) {
  const resolved = resolveColliderDimensions(spec, scale);

  return (
    <RigidBody type="fixed" colliders={false}>
      {resolved.shape === "cylinder" ? (
        <CylinderCollider
          args={[resolved.halfHeight, resolved.radius]}
          position={resolved.offset}
        />
      ) : resolved.shape === "ball" ? (
        <BallCollider args={[resolved.radius]} position={resolved.offset} />
      ) : (
        <CuboidCollider args={resolved.halfExtents} position={resolved.offset} />
      )}
    </RigidBody>
  );
}

interface InstancedColliderBatchProps {
  instances: InstanceTransform[];
  spec: SolidColliderSpec;
}

/**
 * Single compound fixed RigidBody holding lightweight primitive colliders for an entire
 * instanced mesh batch (e.g., all oak tree trunks or boulders) — zero extra draw calls.
 */
export function InstancedColliderBatch({ instances, spec }: InstancedColliderBatchProps) {
  if (instances.length === 0) return null;

  return (
    <RigidBody type="fixed" colliders={false}>
      {instances.map((inst, idx) => {
        const resolved = resolveColliderDimensions(spec, inst.scale ?? 1);
        const pos: [number, number, number] = [
          inst.position[0] + resolved.offset[0],
          inst.position[1] + resolved.offset[1],
          inst.position[2] + resolved.offset[2],
        ];
        const rot = inst.rotation ?? [0, 0, 0];

        if (resolved.shape === "cylinder") {
          return (
            <CylinderCollider
              key={idx}
              args={[resolved.halfHeight, resolved.radius]}
              position={pos}
              rotation={rot}
            />
          );
        }
        if (resolved.shape === "ball") {
          return <BallCollider key={idx} args={[resolved.radius]} position={pos} />;
        }
        return (
          <CuboidCollider key={idx} args={resolved.halfExtents} position={pos} rotation={rot} />
        );
      })}
    </RigidBody>
  );
}
