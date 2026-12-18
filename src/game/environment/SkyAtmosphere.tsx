"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGameUIStore } from "@/stores/game-ui.store";

interface SkyDomeProps {
  topColor: string;
  midColor: string;
  horizonColor: string;
  sunDirection?: [number, number, number];
  sunColor?: string;
  showStars?: boolean;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, -0.25, 1.0);
    float lowMix = smoothstep(-0.1, 0.28, h);
    float highMix = smoothstep(0.18, 0.85, h);

    vec3 col = mix(uHorizonColor, uMidColor, lowMix);
    col = mix(col, uTopColor, highMix);

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunHalo = pow(sunDot, 12.0) * 0.28 + pow(sunDot, 160.0) * 0.85;
    col += uSunColor * sunHalo;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Single-draw-call stylized gradient sky dome with soft sun/moon halo and optional starfield.
 */
export function SkyDome({
  topColor,
  midColor,
  horizonColor,
  sunDirection = [0.55, 0.65, 0.4],
  sunColor = "#ffe8b8",
  showStars = false,
}: SkyDomeProps) {
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uTopColor: { value: new THREE.Color(topColor) },
          uMidColor: { value: new THREE.Color(midColor) },
          uHorizonColor: { value: new THREE.Color(horizonColor) },
          uSunDir: { value: new THREE.Vector3(...sunDirection).normalize() },
          uSunColor: { value: new THREE.Color(sunColor) },
        },
      }),
    [topColor, midColor, horizonColor, sunDirection, sunColor],
  );

  const starGeo = useMemo(() => {
    if (!showStars) return null;
    const count = qualityPreset === "low" ? 120 : 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.1) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 2.3) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(0.15 + r2 * 0.85); // Upper hemisphere only
      const radius = 115;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [showStars, qualityPreset]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      starGeo?.dispose();
    };
  }, [skyMaterial, starGeo]);

  return (
    <group>
      <mesh material={skyMaterial} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[130, 20, 14]} />
      </mesh>
      {starGeo ? (
        <points geometry={starGeo} frustumCulled={false}>
          <pointsMaterial
            color="#e7f3ec"
            size={0.75}
            sizeAttenuation
            transparent
            opacity={0.72}
            fog={false}
            depthWrite={false}
          />
        </points>
      ) : null}
    </group>
  );
}

interface SunbeamShaftProps {
  position: [number, number, number];
  height?: number;
  radiusTop?: number;
  radiusBottom?: number;
  color?: string;
  opacity?: number;
}

/**
 * Soft slanted volumetric canopy sunbeam cone (god-ray) for atmospheric focal lighting.
 */
export function SunbeamShaft({
  position,
  height = 24,
  radiusTop = 1.4,
  radiusBottom = 4.6,
  color = "#fff2c6",
  opacity = 0.085,
}: SunbeamShaftProps) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);
  const qualityPreset = useGameUIStore((state) => state.qualityPreset);

  useFrame((state) => {
    if (!matRef.current || reducedMotion) return;
    matRef.current.opacity =
      opacity * (0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 0.65 + position[0]));
  });

  if (qualityPreset === "low") return null;

  return (
    <mesh
      position={[position[0], position[1] + height * 0.46, position[2]]}
      rotation={[0.18, 0.25, -0.22]}
    >
      <cylinderGeometry args={[radiusTop, radiusBottom, height, 10, 1, true]} />
      <meshBasicMaterial
        ref={matRef}
        color={color}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

interface GlowingRuneFloorProps {
  position: [number, number, number];
  radius?: number;
  color?: string;
  intensity?: number;
  rotating?: boolean;
}

/**
 * Stylized ancient concentric glowing floor runes for sanctuaries, shrines, and portals.
 */
export function GlowingRuneFloor({
  position,
  radius = 4.6,
  color = "#5cf0c2",
  intensity = 1.1,
  rotating = true,
}: GlowingRuneFloorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useGameUIStore((state) => state.reducedMotion);

  useFrame((state) => {
    if (!groupRef.current || !rotating || reducedMotion) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.14;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.92, radius, 28]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity}
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.56, radius * 0.61, 6]} />
        <meshStandardMaterial
          color="#e4c37b"
          emissive="#d6b779"
          emissiveIntensity={intensity * 0.85}
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
