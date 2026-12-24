"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  getVerdantBridgeCoords,
  getVerdantStreamCenterZ,
  VERDANT_WATER_LEVEL,
} from "@/game/environment/terrain";
import { useGameUIStore } from "@/stores/game-ui.store";

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Gentle East -> West downstream wave propagation
    float wave =
      sin(pos.x * 0.48 + uTime * 2.4) * 0.036 +
      cos(pos.z * 0.72 + pos.x * 0.22 + uTime * 1.8) * 0.026;
    pos.y += wave;
    vWave = wave;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uFoamColor;
  uniform float uBridgeX;
  uniform float uMillX;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    // 0 at river center, 1 at left/right riverbanks
    float edgeDist = abs(vUv.y - 0.5) * 2.0;
    vec3 base = mix(uDeepColor, uShallowColor, smoothstep(0.12, 0.88, edgeDist));

    // Distinct East -> West downstream flow (increasing x -> decreasing x as uTime increases)
    float flowU = vWorldPos.x * 0.24 + uTime * 0.92;
    float flowU2 = vWorldPos.x * 0.42 + uTime * 1.45;
    float crossV = vUv.y * 10.0;

    // Layered stylized current ribbons flowing downstream
    float ribbonA = sin(flowU * 6.2 + sin(crossV * 1.4 + flowU * 1.1) * 1.6) * 0.5 + 0.5;
    float ribbonB = sin(flowU2 * 8.5 - cos(crossV * 2.1 - flowU * 0.7) * 1.3) * 0.5 + 0.5;
    float currentBand = smoothstep(0.68, 0.95, ribbonA * 0.6 + ribbonB * 0.4) * (1.0 - edgeDist * 0.55);

    // Sunlit shimmering caustic sparkles drifting downstream
    float sparkle = smoothstep(0.86, 0.99, ribbonA * ribbonB) * 0.45;

    // Crisp animated foam hugging both curved riverbanks
    float shoreNoise = sin(vWorldPos.x * 1.8 + uTime * 2.1) * 0.06;
    float shoreFoam = smoothstep(0.72, 0.96, edgeDist + shoreNoise + vWave * 1.6) * 0.52;

    // Whitewater turbulence rings under the Oldroot Bridge piers & Abandoned Watermill wheel
    float distBridge = abs(vWorldPos.x - uBridgeX);
    float bridgeWake =
      exp(-distBridge * 0.35) *
      smoothstep(0.45, 0.92, sin(vWorldPos.x * 3.4 + uTime * 4.2 + crossV) * 0.5 + 0.5) *
      0.32;

    float distMill = abs(vWorldPos.x - uMillX);
    float millChurn =
      exp(-distMill * 0.48) *
      smoothstep(0.35, 0.9, sin(vWorldPos.x * 4.2 + uTime * 6.0 + crossV * 1.4) * 0.5 + 0.5) *
      0.65;

    float foam = clamp(currentBand * 0.28 + sparkle + shoreFoam + bridgeWake + millChurn, 0.0, 0.92);
    vec3 color = mix(base, uFoamColor, foam);

    // Soft bank edge alpha feather so river merges organically into mossy stones
    float alpha = 0.88 * (1.0 - smoothstep(0.92, 1.0, edgeDist));
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Custom directional East -> West flowing stylized stream meandering cleanly across
 * Verdant Hollow's carved riverbed (from the eastern valley under Oldroot Bridge and
 * past the Moored Canoe straight into the Abandoned Watermill's turning paddlewheel).
 */
export function StylizedVerdantStream() {
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const bridge = useMemo(() => getVerdantBridgeCoords(), []);

  const geometry = useMemo(() => {
    // Span x from -24.5 (western mill pool) to +48.5 (eastern valley rock source)
    const length = 73;
    const width = 7.4;
    const geo = new THREE.PlaneGeometry(length, width, 104, 12);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const worldX = pos.getX(i) + 12; // [-24.5, +48.5]
      const offsetZ = pos.getZ(i);
      const centerZ = getVerdantStreamCenterZ(worldX);
      pos.setXYZ(i, worldX, VERDANT_WATER_LEVEL, centerZ + offsetZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallowColor: { value: new THREE.Color("#52d4c2") },
      uDeepColor: { value: new THREE.Color("#1d7378") },
      uFoamColor: { value: new THREE.Color("#defdf4") },
      uBridgeX: { value: bridge.x },
      uMillX: { value: -15.5 },
    }),
    [bridge.x],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (reducedMotion || !shaderRef.current) return;
    const uTime = shaderRef.current.uniforms.uTime;
    if (uTime) {
      uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh geometry={geometry} receiveShadow>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={WATER_VERTEX_SHADER}
        fragmentShader={WATER_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

const WATERFALL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Gentle outward billow along the falling curtain
    float curtainBow = sin(uv.y * 3.14159) * 0.24;
    float flutter = sin(uv.y * 12.0 + uTime * 7.5 + uv.x * 5.0) * 0.035;
    pos.z += curtainBow + flutter;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WATERFALL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    // Downward cascading streaks (uv.y = 1 at top lip, 0 at splash pool)
    float flowY = vUv.y * 5.5 + uTime * 2.85;
    float flowY2 = vUv.y * 9.0 + uTime * 4.4;
    float streakA = sin(vUv.x * 20.0 + sin(flowY * 2.2) * 0.8) * 0.5 + 0.5;
    float streakB = sin(vUv.x * 34.0 - cos(flowY2 * 1.9) * 0.7) * 0.5 + 0.5;
    float foamBands = smoothstep(0.58, 0.94, streakA * 0.58 + streakB * 0.42);

    // Bright foam crest at the top rock lip & frothy splash at the base
    float crestFoam = smoothstep(0.84, 1.0, vUv.y) * 0.78;
    float baseSplash = smoothstep(0.24, 0.0, vUv.y) * 0.88;
    float edgeFade = 1.0 - smoothstep(0.76, 1.0, abs(vUv.x - 0.5) * 2.0);

    vec3 deepAqua = vec3(0.18, 0.76, 0.78);
    vec3 brightMint = vec3(0.42, 0.96, 0.91);
    vec3 foamWhite = vec3(0.86, 1.0, 0.98);

    vec3 col = mix(deepAqua, brightMint, 0.35 + (1.0 - vUv.y) * 0.4);
    float foam = clamp(foamBands * 0.55 + crestFoam + baseSplash, 0.0, 0.95);
    col = mix(col, foamWhite, foam);

    float alpha = edgeFade * (0.68 + foam * 0.28);
    gl_FragColor = vec4(col, alpha);
  }
`;

const POOL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vLocalPos;
  varying float vRadial;

  void main() {
    vLocalPos = position.xz;
    // Normalized radial distance accounting for organic sculpted shoreline (guard origin for GLSL atan)
    float dist = length(position.xz);
    float ang = dist > 0.0001 ? atan(position.z, position.x) : 0.0;
    float organicScale = 1.0 + 0.14 * sin(ang * 3.0 + 0.6) + 0.08 * cos(ang * 5.0 - 0.4);
    vRadial = dist / (3.85 * organicScale);

    vec3 pos = position;
    float ripple = sin(length(position.xz - vec2(2.05, 0.45)) * 4.5 - uTime * 3.8) * 0.022;
    pos.y += ripple * (1.0 - smoothstep(0.65, 1.0, vRadial));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const POOL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vLocalPos;
  varying float vRadial;

  void main() {
    vec3 deepPool = vec3(0.08, 0.42, 0.49);
    vec3 midGlow = vec3(0.18, 0.78, 0.76);
    vec3 shallowMint = vec3(0.45, 0.95, 0.89);
    vec3 foamColor = vec3(0.84, 1.0, 0.97);

    // Depth gradient: richer deep emerald-teal in center, glowing mint toward rocky rim
    vec3 col = mix(deepPool, midGlow, smoothstep(0.15, 0.72, vRadial));
    col = mix(col, shallowMint, smoothstep(0.68, 0.94, vRadial) * 0.55);

    // Concentric animated ripples radiating from the waterfall impact zone
    float distSplash = length(vLocalPos - vec2(2.05, 0.45));
    float ringWave = sin(distSplash * 5.2 - uTime * 4.1) * 0.5 + 0.5;
    float rings = smoothstep(0.74, 0.96, ringWave) * exp(-distSplash * 0.28) * 0.62;

    // Swirling bioluminescent caustics dancing beneath the grotto water
    float caustA = sin(vLocalPos.x * 2.4 + uTime * 1.15 + sin(vLocalPos.y * 2.1 - uTime * 0.9)) * 0.5 + 0.5;
    float caustB = cos(vLocalPos.y * 2.8 - uTime * 1.35 + cos(vLocalPos.x * 2.2 + uTime * 0.8)) * 0.5 + 0.5;
    float caustics = smoothstep(0.72, 0.96, caustA * caustB) * (1.0 - vRadial * 0.35) * 0.48;

    // Frothy splash foam right beneath the waterfall & delicate shore foam ring
    float splashFroth = exp(-distSplash * 1.35) * (0.58 + 0.25 * sin(uTime * 6.0 + distSplash * 8.0));
    float shoreFoam = smoothstep(0.8, 0.95, vRadial + sin(vLocalPos.x * 2.8 + uTime * 1.5) * 0.04) * 0.42;

    float totalFoam = clamp(rings + caustics + splashFroth + shoreFoam, 0.0, 0.92);
    col = mix(col, foamColor, totalFoam);

    // Soft translucent shoreline feather so the pool merges naturally under the mossy rim rocks
    float alpha = (0.86 - vRadial * 0.1) * (1.0 - smoothstep(0.88, 1.02, vRadial));
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Animated organic bioluminescent spring pool inside Mosslight Cave with concentric
 * waterfall splash ripples, luminous caustics, and soft feathered shoreline blending.
 */
export function MosslightSpringPool({ position }: { position: [number, number, number] }) {
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const rings = 14;
    const segments = 36;
    const baseRadius = 3.85;
    const geo = new THREE.CircleGeometry(baseRadius, segments);
    geo.rotateX(-Math.PI / 2);

    // Build a subdivided organic radial disc so vertex ripples & shoreline silhouette look sculpted
    const positions: number[] = [];
    const indices: number[] = [];
    positions.push(0, 0, 0);

    for (let r = 1; r <= rings; r++) {
      const t = r / rings;
      for (let s = 0; s < segments; s++) {
        const ang = (s / segments) * Math.PI * 2;
        const organic = 1 + 0.14 * Math.sin(ang * 3 + 0.6) + 0.08 * Math.cos(ang * 5 - 0.4);
        const rad = baseRadius * t * organic;
        positions.push(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
      }
    }

    for (let s = 0; s < segments; s++) {
      const next = (s + 1) % segments;
      indices.push(0, 1 + next, 1 + s);
    }
    for (let r = 1; r < rings; r++) {
      const rowA = 1 + (r - 1) * segments;
      const rowB = 1 + r * segments;
      for (let s = 0; s < segments; s++) {
        const next = (s + 1) % segments;
        indices.push(rowA + s, rowA + next, rowB + s);
        indices.push(rowA + next, rowB + next, rowB + s);
      }
    }

    geo.dispose();
    const custom = new THREE.BufferGeometry();
    custom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    custom.setIndex(indices);
    custom.computeVertexNormals();
    return custom;
  }, []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (reducedMotion || !matRef.current) return;
    const uTime = matRef.current.uniforms.uTime;
    if (uTime) {
      uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh position={position} geometry={geometry} receiveShadow>
      <shaderMaterial
        ref={matRef}
        vertexShader={POOL_VERTEX_SHADER}
        fragmentShader={POOL_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Cascading stylized glowing waterfall & animated splash mist for Mosslight Cave.
 */
export function MosslightWaterfall({ position }: { position: [number, number, number] }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const mistARef = useRef<THREE.Mesh>(null);
  const mistBRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (matRef.current?.uniforms.uTime) {
      matRef.current.uniforms.uTime.value = t;
    }
    if (mistARef.current) {
      const s = 1 + Math.sin(t * 2.6) * 0.14;
      mistARef.current.scale.set(s, 0.45 + Math.cos(t * 2.2) * 0.08, s);
      mistARef.current.rotation.y = t * 0.4;
    }
    if (mistBRef.current) {
      const s = 0.85 + Math.cos(t * 3.1 + 1.1) * 0.16;
      mistBRef.current.scale.set(s, 0.38, s);
      mistBRef.current.position.y = 0.42 + ((t * 0.45) % 0.55);
    }
  });

  return (
    <group position={position}>
      {/* Primary cascading GLSL animated water curtain pouring from the mossy crag spillway */}
      <mesh position={[0, 1.95, 0]} rotation={[0, -Math.PI / 2 - 0.18, 0.12]}>
        <planeGeometry args={[1.55, 4.1, 8, 16]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={WATERFALL_VERTEX_SHADER}
          fragmentShader={WATERFALL_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Animated frothy splash mist at the base */}
      <mesh ref={mistARef} position={[-0.45, 0.18, 0.1]}>
        <dodecahedronGeometry args={[1.08, 0]} />
        <meshBasicMaterial color="#c4fff7" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={mistBRef} position={[-0.35, 0.5, -0.15]}>
        <dodecahedronGeometry args={[0.68, 0]} />
        <meshBasicMaterial color="#9efcf0" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}
