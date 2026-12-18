import * as THREE from "three";

/**
 * Deterministically disposes Three.js geometries, materials, and owned textures
 * when unloading a region or dynamic scene subtree.
 */
export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      mesh.geometry.dispose();
    }

    const material = mesh.material;
    if (Array.isArray(material)) {
      for (const m of material) {
        disposeMaterial(m);
      }
    } else if (material) {
      disposeMaterial(material);
    }
  });
}

function disposeMaterial(material: THREE.Material): void {
  const mat = material as THREE.MeshStandardMaterial;
  const textureKeys: (keyof THREE.MeshStandardMaterial)[] = [
    "map",
    "normalMap",
    "roughnessMap",
    "metalnessMap",
    "emissiveMap",
    "aoMap",
    "alphaMap",
  ];

  for (const key of textureKeys) {
    const tex = mat[key];
    if (tex instanceof THREE.Texture) {
      tex.dispose();
    }
  }
  material.dispose();
}
