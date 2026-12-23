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

/**
 * Cascading stylized glowing waterfall & mist pool for Mosslight Cave.
 */
export function MosslightWaterfall({ position }: { position: [number, number, number] }) {
  const fallRef = useRef<THREE.Mesh>(null);
  const mistRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (fallRef.current) {
      fallRef.current.scale.x = 1 + Math.sin(t * 5.2) * 0.06;
    }
    if (mistRef.current) {
      const s = 1 + Math.sin(t * 2.4) * 0.12;
      mistRef.current.scale.set(s, 0.55, s);
    }
  });

  return (
    <group position={position}>
      {/* Cascading translucent teal water curtain */}
      <mesh ref={fallRef} position={[0, 2.35, 0]} rotation={[0, -Math.PI / 2, 0.14]}>
        <planeGeometry args={[1.65, 4.9, 3, 6]} />
        <meshStandardMaterial
          color="#67f2e5"
          emissive="#33c7bf"
          emissiveIntensity={0.85}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          roughness={0.2}
          flatShading
        />
      </mesh>
      {/* Rising luminous splash mist ring */}
      <mesh ref={mistRef} position={[-0.35, 0.25, 0]}>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshBasicMaterial color="#b4fff5" transparent opacity={0.26} depthWrite={false} />
      </mesh>
    </group>
  );
}
