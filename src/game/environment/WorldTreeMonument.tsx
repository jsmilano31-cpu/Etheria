"use client";

import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MODEL_PATHS } from "@/game/assets/assetCatalog";
import { SafeGLTFModel } from "@/game/assets/SafeGLTFModel";
import { GlowingRuneFloor } from "@/game/environment/SkyAtmosphere";
import { getTerrainHeight } from "@/game/environment/terrain";
import { WorldTreeFairy } from "@/game/environment/WorldTreeFairy";
import { useGameUIStore } from "@/stores/game-ui.store";

export type WorldTreeStage = 0 | 1 | 2;

export function getWorldTreeStage(awakened: boolean, shrineAwakened: boolean): WorldTreeStage {
  if (shrineAwakened) return 2;
  if (awakened) return 1;
  return 0;
}

/**
 * Merges multiple non-indexed BufferGeometries (position + normal + color) into one draw call.
 */
function mergeNonIndexedGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    if (pos) totalVerts += pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);

  let offset = 0;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    if (!pos) continue;
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const norm = g.getAttribute("normal");
    const col = g.getAttribute("color");

    for (let i = 0; i < pos.count; i++) {
      const idx = (offset + i) * 3;
      positions[idx] = pos.getX(i);
      positions[idx + 1] = pos.getY(i);
      positions[idx + 2] = pos.getZ(i);

      if (norm) {
        normals[idx] = norm.getX(i);
        normals[idx + 1] = norm.getY(i);
        normals[idx + 2] = norm.getZ(i);
      }
      if (col) {
        colors[idx] = col.getX(i);
        colors[idx + 1] = col.getY(i);
        colors[idx + 2] = col.getZ(i);
      } else {
        colors[idx] = 1;
        colors[idx + 1] = 1;
        colors[idx + 2] = 1;
      }
    }
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return merged;
}

/**
 * Builds a tapered low-poly curved branch or root tube swept along a CatmullRomCurve3.
 */
function buildTaperedCurveGeometry(
  points: THREE.Vector3[],
  radiusStart: number,
  radiusEnd: number,
  tubularSegs: number,
  radialSegs: number,
  colorStartHex: string,
  colorEndHex: string,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const ringCount = tubularSegs + 1;
  const vertCount = ringCount * radialSegs;
  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const indices: number[] = [];

  const cStart = new THREE.Color(colorStartHex);
  const cEnd = new THREE.Color(colorEndHex);
  const cTmp = new THREE.Color();
  const pt = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, pt);
    const N = frames.normals[i]!;
    const B = frames.binormals[i]!;
    const radius = THREE.MathUtils.lerp(radiusStart, radiusEnd, Math.pow(t, 0.85));
    cTmp.copy(cStart).lerp(cEnd, t);

    for (let j = 0; j < radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = Math.cos(theta);
      vertex
        .copy(pt)
        .addScaledVector(N, cos * radius)
        .addScaledVector(B, sin * radius);

      const vIdx = (i * radialSegs + j) * 3;
      positions[vIdx] = vertex.x;
      positions[vIdx + 1] = vertex.y;
      positions[vIdx + 2] = vertex.z;
      colors[vIdx] = cTmp.r;
      colors[vIdx + 1] = cTmp.g;
      colors[vIdx + 2] = cTmp.b;
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const nextJ = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = (i + 1) * radialSegs + j;
      const c = (i + 1) * radialSegs + nextJ;
      const d = i * radialSegs + nextJ;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  indexed.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  indexed.setIndex(indices);

  const nonIndexed = indexed.toNonIndexed();
  nonIndexed.computeVertexNormals();
  indexed.dispose();
  return nonIndexed;
}

/**
 * Builds the fluted, helically twisting stylized low-poly World Tree trunk geometry
 * with flared root ribs and vertex-color bark shading (mossy stone base -> weathered silver crown).
 */
export function buildSculptedTrunkGeometry(height = 9.0): THREE.BufferGeometry {
  const radialSegs = 12;
  const heightSegs = 10;
  const ringCount = heightSegs + 1;
  const vertCount = ringCount * radialSegs;

  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const indices: number[] = [];

  const cBase = new THREE.Color("#2b3733");
  const cMid = new THREE.Color("#4a3f37");
  const cTop = new THREE.Color("#5d544c");
  const cTmp = new THREE.Color();

  for (let iy = 0; iy <= heightSegs; iy++) {
    const t = iy / heightSegs;
    const y = t * height;

    // Organic flare at base, elegant waist in middle, gentle spread at crown fork
    const rootFlare = Math.pow(1 - t, 2.8) * 1.15;
    const crownFlare = Math.pow(Math.max(0, t - 0.65) / 0.35, 1.8) * 0.34;
    const baseRadius = 1.18 + rootFlare + crownFlare;

    // Gentle organic S-curve trunk posture
    const leanX = Math.sin(t * Math.PI) * 0.16;
    const leanZ = Math.cos(t * Math.PI * 1.1) * 0.08 - 0.08;

    if (t < 0.45) {
      cTmp.copy(cBase).lerp(cMid, t / 0.45);
    } else {
      cTmp.copy(cMid).lerp(cTop, (t - 0.45) / 0.55);
    }

    for (let ix = 0; ix < radialSegs; ix++) {
      const angle = (ix / radialSegs) * Math.PI * 2;
      // 6 twisting organic bark ribs stronger near the roots
      const fluteAmp = 0.09 + (1 - t) * 0.24;
      const flute = Math.cos(angle * 6 + t * 2.2) * fluteAmp;
      const r = Math.max(0.45, baseRadius + flute);

      const x = leanX + Math.cos(angle) * r;
      const z = leanZ + Math.sin(angle) * r;

      const idx = (iy * radialSegs + ix) * 3;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      const shade = 0.92 + Math.cos(angle * 6 + t * 2.2) * 0.09;
      colors[idx] = Math.min(1, cTmp.r * shade);
      colors[idx + 1] = Math.min(1, cTmp.g * shade);
      colors[idx + 2] = Math.min(1, cTmp.b * shade);
    }
  }

  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const nextIx = (ix + 1) % radialSegs;
      const a = iy * radialSegs + ix;
      const b = (iy + 1) * radialSegs + ix;
      const c = (iy + 1) * radialSegs + nextIx;
      const d = iy * radialSegs + nextIx;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  indexed.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  indexed.setIndex(indices);

  const faceted = indexed.toNonIndexed();
  faceted.computeVertexNormals();
  indexed.dispose();
  return faceted;
}

interface CanopyNode {
  pos: [number, number, number];
  scale: [number, number, number];
  rot: [number, number, number];
  tier: "low" | "mid" | "crown";
}

/**
 * Builds the complete merged curved roots + arched primary/secondary boughs,
 * spiraling glowing heartwood rune veins, and matching foliage canopy placements.
 */
function buildWorldTreeArchitecture(): {
  trunkGeo: THREE.BufferGeometry;
  limbsGeo: THREE.BufferGeometry;
  veinsGeo: THREE.BufferGeometry;
  canopyNodes: CanopyNode[];
  blossomPositions: [number, number, number][];
} {
  const trunkGeo = buildSculptedTrunkGeometry(9.0);
  const limbParts: THREE.BufferGeometry[] = [];
  const veinParts: THREE.BufferGeometry[] = [];
  const canopyNodes: CanopyNode[] = [];
  const blossomPositions: [number, number, number][] = [];

  // 1. Eight sweeping curved buttress roots plunging gracefully into the dais stone
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
    const reach = 3.9 + (i % 3) * 0.45;
    const archH = 1.15 + (i % 2) * 0.35;
    const twist = (i % 2 === 0 ? 1 : -1) * 0.22;

    const pts = [
      new THREE.Vector3(Math.cos(a) * 1.2, 2.75 + (i % 2) * 0.45, Math.sin(a) * 1.2),
      new THREE.Vector3(Math.cos(a + twist * 0.4) * 2.15, archH, Math.sin(a + twist * 0.4) * 2.15),
      new THREE.Vector3(
        Math.cos(a + twist) * (reach * 0.78),
        0.52,
        Math.sin(a + twist) * (reach * 0.78),
      ),
      new THREE.Vector3(
        Math.cos(a + twist * 1.2) * reach,
        -0.18,
        Math.sin(a + twist * 1.2) * reach,
      ),
    ];
    limbParts.push(buildTaperedCurveGeometry(pts, 0.56, 0.16, 6, 5, "#423830", "#293530"));
  }

  // 2. Six primary sweeping canopy boughs + 12 secondary fork branches
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.26;
    const span = 5.4 + (i % 2) * 1.15;
    const endY = 9.9 + (i % 3) * 0.85;
    const swirl = 0.24 * (i % 2 === 0 ? 1 : -1);

    const p0 = new THREE.Vector3(Math.cos(a) * 0.85, 6.8 + (i % 2) * 0.5, Math.sin(a) * 0.85);
    const p1 = new THREE.Vector3(
      Math.cos(a + swirl * 0.45) * (span * 0.45),
      8.3 + (i % 2) * 0.4,
      Math.sin(a + swirl * 0.45) * (span * 0.45),
    );
    const p2 = new THREE.Vector3(
      Math.cos(a + swirl) * (span * 0.82),
      endY - 0.35,
      Math.sin(a + swirl) * (span * 0.82),
    );
    const p3 = new THREE.Vector3(
      Math.cos(a + swirl * 1.15) * span,
      endY,
      Math.sin(a + swirl * 1.15) * span,
    );

    limbParts.push(
      buildTaperedCurveGeometry([p0, p1, p2, p3], 0.52, 0.14, 7, 5, "#4b4139", "#5c534a"),
    );

    // Umbrella foliage shelf crowning the end of this primary bough
    canopyNodes.push({
      pos: [p3.x, p3.y + 0.65, p3.z],
      scale: [2.75, 1.55, 2.75],
      rot: [0.1, a, 0.08],
      tier: "mid",
    });
    blossomPositions.push([p3.x * 0.92, p3.y + 1.55, p3.z * 0.92]);

    // Two secondary fork limbs branching upward and laterally off each primary bough
    for (const side of [-1, 1] as const) {
      const subAngle = a + swirl + side * 0.48;
      const subSpan = span * (side === 1 ? 0.72 : 1.04);
      const subY = endY + (side === 1 ? 1.85 : -0.55);
      const sStart = p1.clone().lerp(p2, 0.45);
      const sMid = new THREE.Vector3(
        Math.cos(subAngle) * (subSpan * 0.78),
        (sStart.y + subY) * 0.5 + 0.45,
        Math.sin(subAngle) * (subSpan * 0.78),
      );
      const sEnd = new THREE.Vector3(
        Math.cos(subAngle) * subSpan,
        subY,
        Math.sin(subAngle) * subSpan,
      );

      limbParts.push(
        buildTaperedCurveGeometry([sStart, sMid, sEnd], 0.25, 0.08, 6, 5, "#50463e", "#635a50"),
      );

      canopyNodes.push({
        pos: [sEnd.x, sEnd.y + 0.5, sEnd.z],
        scale: side === 1 ? [2.25, 1.4, 2.25] : [2.1, 1.25, 2.1],
        rot: [0.08 * side, subAngle, -0.06],
        tier: side === 1 ? "crown" : "low",
      });
    }
  }

  // 3. Central cathedral crown spires & tiered apex foliage shelves
  const apexClusters: CanopyNode[] = [
    { pos: [0, 12.6, 0], scale: [3.8, 2.2, 3.8], rot: [0, 0.4, 0], tier: "crown" },
    { pos: [-2.1, 11.7, 1.5], scale: [2.6, 1.65, 2.6], rot: [0.1, 1.2, 0], tier: "crown" },
    { pos: [2.2, 11.8, -1.4], scale: [2.7, 1.7, 2.7], rot: [-0.08, 2.3, 0], tier: "crown" },
    { pos: [1.6, 11.5, 2.1], scale: [2.4, 1.5, 2.4], rot: [0.06, 0.7, 0.08], tier: "mid" },
    { pos: [-1.8, 11.4, -2.0], scale: [2.5, 1.55, 2.5], rot: [-0.06, 1.9, -0.05], tier: "mid" },
    { pos: [0, 10.6, 0], scale: [3.3, 1.5, 3.3], rot: [0, 0.9, 0], tier: "mid" },
    { pos: [0, 14.1, 0.2], scale: [2.25, 1.45, 2.25], rot: [0, 1.7, 0], tier: "crown" },
    { pos: [-0.9, 9.7, 2.4], scale: [2.0, 1.15, 2.0], rot: [0.12, 0.2, 0], tier: "low" },
    { pos: [1.2, 9.6, -2.3], scale: [2.0, 1.15, 2.0], rot: [-0.1, 2.8, 0], tier: "low" },
    { pos: [2.4, 9.8, 0.8], scale: [1.9, 1.1, 1.9], rot: [0.05, 1.4, -0.1], tier: "low" },
  ];
  canopyNodes.push(...apexClusters);
  blossomPositions.push([0, 14.8, 0.2], [-2.0, 12.7, 1.5], [2.2, 12.8, -1.4]);

  // 4. Four luminous spiraling heartwood rune veins climbing from roots up into the crown
  for (let i = 0; i < 4; i++) {
    const startA = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const a = startA + t * 1.45;
      const rootFlare = Math.pow(1 - t, 2.8) * 1.15;
      const crownFlare = Math.pow(Math.max(0, t - 0.65) / 0.35, 1.8) * 0.34;
      const r = 1.28 + rootFlare + crownFlare + (1 - t) * 0.14;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.35 + t * 8.2, Math.sin(a) * r));
    }
    veinParts.push(buildTaperedCurveGeometry(pts, 0.11, 0.05, 10, 4, "#62f2c3", "#f0d285"));
  }

  return {
    trunkGeo,
    limbsGeo: mergeNonIndexedGeometries(limbParts),
    veinsGeo: mergeNonIndexedGeometries(veinParts),
    canopyNodes,
    blossomPositions,
  };
}

/**
 * Stylized low-poly diamond spirit leaves slowly spiraling downward from the World Tree canopy.
 */
function FallingSpiritLeaves({ stage }: { stage: WorldTreeStage }) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef(new THREE.Object3D());

  const baseCount = stage === 2 ? 44 : stage === 1 ? 30 : 18;
  const count = qualityPreset === "low" ? Math.max(10, Math.floor(baseCount * 0.5)) : baseCount;

  const leaves = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        phase: (i / count) * Math.PI * 2,
        radius: 2.2 + ((i * 29) % 10) * 0.52,
        speed: 0.42 + ((i * 17) % 7) * 0.08,
        drift: 0.25 + ((i * 11) % 5) * 0.07,
        scale: 0.14 + ((i * 13) % 4) * 0.04,
      })),
    [count],
  );

  const geo = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.65, 0);
    g.scale(1.15, 0.22, 0.55);
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: stage === 2 ? "#8ff5d4" : stage === 1 ? "#f0d285" : "#8ac8b8",
        emissive: stage === 2 ? "#5cf0c2" : stage === 1 ? "#e6be6c" : "#569c92",
        emissiveIntensity: stage === 2 ? 1.4 : stage === 1 ? 0.95 : 0.45,
        roughness: 0.4,
        flatShading: true,
      }),
    [stage],
  );

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reducedMotion ? 1.5 : state.clock.elapsedTime;
    const dummy = dummyRef.current;

    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i]!;
      const cycle = (((t * leaf.speed * 0.14 + leaf.phase / (Math.PI * 2)) % 1) + 1) % 1;
      const y = 11.4 - cycle * 10.6;
      const angle = leaf.phase + t * leaf.drift + Math.sin(t + leaf.phase) * 0.35;
      const r = leaf.radius + Math.sin(cycle * Math.PI) * 1.1;

      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(t * 1.2 + leaf.phase, angle, Math.sin(t * 1.8 + leaf.phase) * 0.7);
      const fadeScale = Math.sin(cycle * Math.PI) * leaf.scale;
      dummy.scale.setScalar(Math.max(0.001, fadeScale));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geo, mat, count]} frustumCulled={false} />;
}

export function WorldTreeMonument({
  awakened,
  shrineAwakened,
}: {
  awakened: boolean;
  shrineAwakened: boolean;
}) {
  const haloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const canopyGroupRef = useRef<THREE.Group>(null);
  const canopyMeshRef = useRef<THREE.InstancedMesh>(null);
  const tendrilsRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);

  const stage = getWorldTreeStage(awakened, shrineAwakened);
  const baseY = getTerrainHeight("region.nexus", 0, 0);

  const arch = useMemo(() => buildWorldTreeArchitecture(), []);

  // Crisp stylized low-poly umbrella foliage geometry for instanced canopy tiers
  const foliageGeo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = 0.88 + Math.sin(vx * 3.1 + vz * 2.7) * 0.14;
      pos.setXYZ(i, vx * n, vy * (vy > 0 ? 0.92 : 0.68) * n, vz * n);
    }
    const faceted = g.toNonIndexed();
    faceted.computeVertexNormals();
    g.dispose();
    return faceted;
  }, []);

  useEffect(() => {
    return () => {
      arch.trunkGeo.dispose();
      arch.limbsGeo.dispose();
      arch.veinsGeo.dispose();
      foliageGeo.dispose();
    };
  }, [arch, foliageGeo]);

  // Populate instanced foliage crown matrices & stratified stage-reactive colors
  useEffect(() => {
    const mesh = canopyMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const palettes: Record<WorldTreeStage, { low: string; mid: string; crown: string }> = {
      0: { low: "#1a4640", mid: "#235c50", crown: "#2f7462" },
      1: { low: "#215c4e", mid: "#2f7d64", crown: "#49a57e" },
      2: { low: "#256d59", mid: "#379675", crown: "#63c89c" },
    };
    const palette = palettes[stage];

    for (let i = 0; i < arch.canopyNodes.length; i++) {
      const node = arch.canopyNodes[i]!;
      dummy.position.set(node.pos[0], node.pos[1], node.pos[2]);
      dummy.rotation.set(node.rot[0], node.rot[1], node.rot[2]);
      dummy.scale.set(node.scale[0], node.scale[1], node.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      color.set(palette[node.tier]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [arch.canopyNodes, stage]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const speed = stage === 2 ? 0.65 : stage === 1 ? 0.42 : 0.16;

    if (haloRef.current) {
      haloRef.current.rotation.y = t * speed;
      haloRef.current.rotation.x = Math.PI / 2.25 + Math.sin(t * 0.45) * 0.1;
    }
    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.y = -t * speed * 1.4;
      innerHaloRef.current.rotation.z = Math.cos(t * 0.35) * 0.18;
    }
    if (canopyGroupRef.current) {
      canopyGroupRef.current.position.y = Math.sin(t * 0.95) * 0.11;
      canopyGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.018;
    }
    if (tendrilsRef.current) {
      tendrilsRef.current.rotation.y = Math.sin(t * 0.45) * 0.07;
    }
  });

  return (
    <group position={[0, baseY, 0]}>
      {/* Solid non-walkthrough central trunk collider */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[4.5, 2.2]} position={[0, 4.5, 0]} />
      </RigidBody>

      {/* Concentric glowing floor rune ring resting 100% flush on the r <= 6.4 flat dais */}
      <GlowingRuneFloor
        position={[0, 0.06, 0]}
        radius={5.85}
        color={stage > 0 ? "#62f2c3" : "#74c2b5"}
        intensity={stage === 2 ? 1.9 : stage === 1 ? 1.3 : 0.58}
      />

      {/* Stone fountain plinth ring anchoring the World Tree */}
      <SafeGLTFModel
        url={MODEL_PATHS.hamlet.fountainRound}
        position={[0, -0.1, 0]}
        scale={[3.2, 1.2, 3.2]}
        tint="#7fa09b"
        castShadow={qualityPreset !== "low"}
      />

      {/* Mossy sanctuary root-collar stones grounding the 8 buttress roots cleanly into the dais */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        const r = 3.55 + (i % 2) * 0.45;
        return (
          <mesh
            key={`root-collar-${i}`}
            position={[Math.cos(a) * r, 0.16, Math.sin(a) * r]}
            rotation={[0.1, a, 0.08]}
            castShadow={qualityPreset !== "low"}
            receiveShadow
          >
            <dodecahedronGeometry args={[0.38 + (i % 3) * 0.09, 0]} />
            <meshStandardMaterial color="#3c5952" roughness={0.92} flatShading />
          </mesh>
        );
      })}

      {/* Ethereal Fairy Sprite floating, fluttering, and roaming around the World Tree */}
      <WorldTreeFairy awakened={awakened} shrineAwakened={shrineAwakened} />

      {/* 1. Sculpted fluted & helically twisted ancient World Tree trunk */}
      <mesh geometry={arch.trunkGeo} castShadow={qualityPreset !== "low"} receiveShadow>
        <meshStandardMaterial
          vertexColors
          emissive={stage === 2 ? "#2da685" : stage === 1 ? "#247d64" : "#122926"}
          emissiveIntensity={stage === 2 ? 0.55 : stage === 1 ? 0.34 : 0.12}
          roughness={0.86}
          flatShading
        />
      </mesh>

      {/* 2. Merged sweeping buttress roots + arched primary & secondary boughs (1 draw call) */}
      <mesh geometry={arch.limbsGeo} castShadow={qualityPreset !== "low"} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.88} flatShading />
      </mesh>

      {/* 3. Spiraling glowing heartwood rune channels ascending the bole (1 draw call) */}
      <mesh geometry={arch.veinsGeo}>
        <meshStandardMaterial
          vertexColors
          emissive={stage > 0 ? "#62f2c3" : "#d6b779"}
          emissiveIntensity={stage === 2 ? 2.15 : stage === 1 ? 1.4 : 0.42}
          roughness={0.3}
          flatShading
        />
      </mesh>

      {/* 4. Multi-tiered instanced foliage canopy + luminous hanging tendrils + blossoms */}
      <group ref={canopyGroupRef}>
        <instancedMesh
          ref={canopyMeshRef}
          args={[foliageGeo, undefined, arch.canopyNodes.length]}
          castShadow={qualityPreset !== "low"}
          receiveShadow
        >
          <meshStandardMaterial
            color="#ffffff"
            emissive={stage === 2 ? "#1f7a62" : stage === 1 ? "#175e4c" : "#0b2421"}
            emissiveIntensity={stage === 2 ? 0.58 : stage === 1 ? 0.35 : 0.16}
            roughness={0.8}
            flatShading
          />
        </instancedMesh>

        {/* Swaying luminous willow tendrils hanging beneath the arched boughs */}
        <group ref={tendrilsRef}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const a = (i / 10) * Math.PI * 2 + 0.15;
            const r = 3.8 + (i % 3) * 1.15;
            const len = 2.0 + (i % 3) * 0.75;
            return (
              <mesh
                key={`tendril-${i}`}
                position={[Math.cos(a) * r, 8.8 - len * 0.45, Math.sin(a) * r]}
              >
                <cylinderGeometry args={[0.042, 0.014, len, 4]} />
                <meshStandardMaterial
                  color={stage > 0 ? "#7cf5cf" : "#e2c482"}
                  emissive={stage > 0 ? "#5cf0c2" : "#d6b779"}
                  emissiveIntensity={stage === 2 ? 1.85 : stage === 1 ? 1.35 : 0.7}
                  transparent
                  opacity={0.78}
                />
              </mesh>
            );
          })}
        </group>

        {/* Golden-emerald spirit blossoms revealed once the Verdant Sigil stirs the tree */}
        {stage > 0
          ? arch.blossomPositions.map(([bx, by, bz], idx) => (
              <mesh key={`blossom-${idx}`} position={[bx, by, bz]} rotation={[0.4, idx * 0.7, 0.2]}>
                <octahedronGeometry args={[stage === 2 ? 0.46 : 0.36, 0]} />
                <meshStandardMaterial
                  color="#f4d88c"
                  emissive={idx % 2 === 0 ? "#5cf0c2" : "#e8c474"}
                  emissiveIntensity={stage === 2 ? 2.25 : 1.45}
                  roughness={0.22}
                  flatShading
                />
              </mesh>
            ))
          : null}
      </group>

      {/* 5. Drifting falling spirit leaves spiraling gently around the dais */}
      <FallingSpiritLeaves stage={stage} />

      {/* 6. Counter-rotating golden & emerald astronomical sanctuary rings */}
      <mesh ref={haloRef} position={[0, 7.1, 0]} rotation={[Math.PI / 2.25, 0, 0]}>
        <torusGeometry args={[6.1, 0.1, 6, 32]} />
        <meshStandardMaterial
          color="#d6b779"
          emissive={stage > 0 ? "#e2c278" : "#6a8a82"}
          emissiveIntensity={stage === 2 ? 1.85 : stage === 1 ? 1.2 : 0.36}
          roughness={0.32}
          flatShading
        />
      </mesh>
      <mesh ref={innerHaloRef} position={[0, 5.9, 0]} rotation={[Math.PI / 2.6, 0.4, 0]}>
        <torusGeometry args={[4.45, 0.08, 6, 26]} />
        <meshStandardMaterial
          color="#5cf0c2"
          emissive="#5cf0c2"
          emissiveIntensity={stage === 2 ? 2.1 : stage === 1 ? 1.35 : 0.42}
          roughness={0.28}
          flatShading
        />
      </mesh>

      <pointLight
        position={[0, 6.8, 0]}
        color={stage > 0 ? "#6bf5cf" : "#b2ded5"}
        intensity={stage === 2 ? 15 : stage === 1 ? 10 : 5.4}
        distance={38}
        decay={2}
      />

      {stage > 0 ? (
        <mesh position={[0, 19, 0]}>
          <cylinderGeometry args={[0.36, 1.4, 34, 10, 1, true]} />
          <meshBasicMaterial
            color={stage === 2 ? "#7cf5cf" : "#e2c278"}
            transparent
            opacity={stage === 2 ? 0.25 : 0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}
    </group>
  );
}

/**
 * Lightweight miniature sculpted World Tree silhouette for the Title Screen vista (`/`).
 * Shares the exact same artistic silhouette without mounting physics or playable assets.
 */
export function WorldTreeSilhouette({ scale = 0.36 }: { scale?: number }) {
  const arch = useMemo(() => buildWorldTreeArchitecture(), []);
  const canopyMeshRef = useRef<THREE.InstancedMesh>(null);
  const foliageGeo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    g.scale(1, 0.78, 1);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      arch.trunkGeo.dispose();
      arch.limbsGeo.dispose();
      arch.veinsGeo.dispose();
      foliageGeo.dispose();
    };
  }, [arch, foliageGeo]);

  useEffect(() => {
    const mesh = canopyMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = { low: "#1f5448", mid: "#2b735e", crown: "#3d9476" };

    for (let i = 0; i < arch.canopyNodes.length; i++) {
      const node = arch.canopyNodes[i]!;
      dummy.position.set(node.pos[0], node.pos[1], node.pos[2]);
      dummy.rotation.set(node.rot[0], node.rot[1], node.rot[2]);
      dummy.scale.set(node.scale[0], node.scale[1], node.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(palette[node.tier]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [arch.canopyNodes]);

  return (
    <group scale={scale}>
      <mesh geometry={arch.trunkGeo}>
        <meshStandardMaterial vertexColors roughness={0.88} flatShading />
      </mesh>
      <mesh geometry={arch.limbsGeo}>
        <meshStandardMaterial vertexColors roughness={0.9} flatShading />
      </mesh>
      <mesh geometry={arch.veinsGeo}>
        <meshStandardMaterial
          vertexColors
          emissive="#62f2c3"
          emissiveIntensity={1.2}
          roughness={0.35}
          flatShading
        />
      </mesh>
      <instancedMesh ref={canopyMeshRef} args={[foliageGeo, undefined, arch.canopyNodes.length]}>
        <meshStandardMaterial
          color="#ffffff"
          emissive="#1a5848"
          emissiveIntensity={0.42}
          roughness={0.82}
          flatShading
        />
      </instancedMesh>
    </group>
  );
}
