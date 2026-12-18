"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getVerdantStreamCenterZ } from "@/game/environment/terrain";
import { useGameUIStore } from "@/stores/game-ui.store";

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.42 + uTime * 1.9) * 0.045 + cos(pos.z * 0.65 - uTime * 1.4) * 0.035;
    pos.y += wave;
    vWave = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallowColor;
  uniform vec3 uDeepColor;
  uniform vec3 uFoamColor;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    float edgeDist = abs(vUv.y - 0.5) * 2.0;
    vec3 base = mix(uDeepColor, uShallowColor, smoothstep(0.15, 0.92, edgeDist));

    // Stylized scrolling current shimmer & shore foam bands
    float streak = sin(vUv.x * 42.0 - uTime * 2.6 + sin(vUv.y * 12.0)) * 0.5 + 0.5;
    float sparkle = smoothstep(0.82, 0.97, streak) * 0.28;
    float shoreFoam = smoothstep(0.76, 0.98, edgeDist + vWave * 1.8) * 0.42;

    vec3 color = base + uFoamColor * (sparkle + shoreFoam);
    gl_FragColor = vec4(color, 0.84);
  }
`;

/**
 * Custom animated stylized stream meandering across Verdant Hollow.
 */
export function StylizedVerdantStream() {
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(88, 6.6, 56, 4);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const worldX = pos.getX(i) + 18;
      const offsetZ = pos.getZ(i);
      const centerZ = getVerdantStreamCenterZ(worldX);
      pos.setXYZ(i, worldX, -0.32, centerZ + offsetZ);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallowColor: { value: new THREE.Color("#4ec8ba") },
      uDeepColor: { value: new THREE.Color("#1f7476") },
      uFoamColor: { value: new THREE.Color("#d8fbf2") },
    }),
    [],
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
