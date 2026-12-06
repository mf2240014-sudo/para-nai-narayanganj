import * as THREE from 'three';

/**
 * Detects touch/mobile viewports so the game automatically defaults
 * to the ultra-fast "Smooth" graphics preset on smartphones & tablets.
 */
export function detectMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const narrow = (window.innerWidth || 1280) < 820;
  const ua =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  return coarse || narrow || ua || 'ontouchstart' in window;
}

/**
 * Converts a PBR MeshStandardMaterial / MeshPhysicalMaterial into a lightweight
 * Free Fire-style MeshLambertMaterial (or MeshBasicMaterial for purely unlit signs/glows),
 * stripping expensive bumpMap/normalMap/roughnessMap/metalnessMap sampling.
 */
export function convertMaterialToLambert(mat: THREE.Material): THREE.Material {
  if (mat instanceof THREE.MeshLambertMaterial || mat instanceof THREE.MeshBasicMaterial) {
    return mat;
  }
  if (
    mat instanceof THREE.MeshStandardMaterial ||
    (mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial
  ) {
    const std = mat as THREE.MeshStandardMaterial;
    // Slightly brighten very high-metalness dark colors that previously relied on PBR envMap
    const color = std.color.clone();
    if (std.metalness > 0.55) {
      const lum = color.r * 0.299 + color.g * 0.587 + color.b * 0.114;
      if (lum < 0.35) {
        color.lerp(new THREE.Color(0x9aa4b2), 0.22 * std.metalness);
      }
    }

    if (std.userData && std.userData.keepGlossy) {
      const shininess = typeof std.userData.glossShininess === 'number' ? std.userData.glossShininess : 110;
      const specHex = typeof std.userData.glossSpecular === 'number' ? std.userData.glossSpecular : 0xe2e8f0;
      const phong = new THREE.MeshPhongMaterial({
        name: std.name,
        color,
        map: std.map ?? null,
        specular: new THREE.Color(specHex),
        shininess,
        emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
        emissiveMap: std.emissiveMap ?? null,
        emissiveIntensity: std.emissiveIntensity ?? 1,
        transparent: std.transparent,
        opacity: std.opacity,
        side: std.side,
        depthWrite: std.depthWrite,
        depthTest: std.depthTest,
        fog: std.fog,
        flatShading: std.flatShading,
      });
      std.dispose();
      return phong;
    }

    const lambert = new THREE.MeshLambertMaterial({
      name: std.name,
      color,
      map: std.map ?? null,
      emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
      emissiveMap: std.emissiveMap ?? null,
      emissiveIntensity: std.emissiveIntensity ?? 1,
      alphaMap: std.alphaMap ?? null,
      alphaTest: std.alphaTest,
      transparent: std.transparent,
      opacity: std.opacity,
      side: std.side,
      vertexColors: std.vertexColors,
      depthWrite: std.depthWrite,
      depthTest: std.depthTest,
      fog: std.fog,
      blending: std.blending,
      polygonOffset: std.polygonOffset,
      polygonOffsetFactor: std.polygonOffsetFactor,
      polygonOffsetUnits: std.polygonOffsetUnits,
      wireframe: std.wireframe,
      flatShading: std.flatShading,
    });

    // Dispose unused PBR source material (textures remain managed by ProceduralTextureLibrary)
    std.dispose();
    return lambert;
  }
  return mat;
}

/**
 * Traverses a Three.js scene/subtree and applies Free Fire-style baked mobile optimization:
 *  - Disables real-time castShadow & receiveShadow on every node
 *  - Removes any expensive PointLight or SpotLight nodes
 *  - Converts every MeshStandardMaterial/MeshPhysicalMaterial to shared MeshLambertMaterial
 *  - Ensures smooth vertex normals exist on geometries missing a normal attribute
 *
 * Returns a Map<oldMaterial, newMaterial> so any dynamically animated material
 * references (headlights, sirens, windows, paint, outfits) can be remapped cleanly.
 */
export function bakeSceneForMobile(
  root: THREE.Object3D,
  cache: Map<THREE.Material, THREE.Material> = new Map()
): Map<THREE.Material, THREE.Material> {
  const lightsToRemove: THREE.Object3D[] = [];

  root.traverse((obj) => {
    obj.castShadow = false;
    obj.receiveShadow = false;

    if (
      (obj as THREE.PointLight).isPointLight ||
      (obj as THREE.SpotLight).isSpotLight
    ) {
      lightsToRemove.push(obj);
      return;
    }

    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      if (mesh.geometry && !mesh.geometry.attributes.normal) {
        mesh.geometry.computeVertexNormals();
      }

      const raw = mesh.material;
      if (Array.isArray(raw)) {
        let changed = false;
        const next = raw.map((m) => {
          if (!m) return m;
          let mapped = cache.get(m);
          if (!mapped) {
            mapped = convertMaterialToLambert(m);
            cache.set(m, mapped);
          }
          if (mapped !== m) changed = true;
          return mapped;
        });
        if (changed) mesh.material = next;
      } else if (raw) {
        let mapped = cache.get(raw);
        if (!mapped) {
          mapped = convertMaterialToLambert(raw);
          cache.set(raw, mapped);
        }
        if (mapped !== raw) mesh.material = mapped;
      }
    }
  });

  for (let i = 0; i < lightsToRemove.length; i++) {
    const l = lightsToRemove[i];
    l.parent?.remove(l);
  }

  return cache;
}

/**
 * Remaps a single tracked material reference after bakeSceneForMobile().
 */
export function remapMat<T extends THREE.Material>(
  map: Map<THREE.Material, THREE.Material>,
  mat: T
): T {
  const found = map.get(mat);
  return (found ?? mat) as T;
}

/**
 * Remaps an array of tracked material references in-place after bakeSceneForMobile().
 */
export function remapMatArray<T extends THREE.Material>(
  map: Map<THREE.Material, THREE.Material>,
  arr: T[]
): void {
  for (let i = 0; i < arr.length; i++) {
    const found = map.get(arr[i]);
    if (found) arr[i] = found as T;
  }
}
