import { DoubleSide, MeshPhysicalMaterial } from 'three';

const ANISOTROPY = 8;

/** Lacquer for the bodywork, satin for the carbon. The source file ships both as plain matte. */
function lacquer({ name, map, normalMap }) {
  const isPaint = name.includes('paints');
  return new MeshPhysicalMaterial({
    name,
    map,
    normalMap,
    side: DoubleSide,
    metalness: 0,
    roughness: isPaint ? 0.42 : 0.5,
    clearcoat: isPaint ? 1 : 0.55,
    clearcoatRoughness: isPaint ? 0.04 : 0.22,
    specularIntensity: isPaint ? 0.15 : 0.6,
  });
}

/** Upgrades every material in place and returns them by name. */
export function upgradeMaterials(car) {
  const materials = {};
  car.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (/paints|carbon/.test(mesh.material.name)) mesh.material = lacquer(mesh.material);

    const { material } = mesh;
    if (material.transparent) {
      // Decals lie exactly on the bodywork: lift them towards the camera and draw them after it.
      Object.assign(material, {
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      mesh.renderOrder = /glass|CL/.test(material.name) ? 3 : 2;
    }
    for (const texture of [material.map, material.normalMap]) if (texture) texture.anisotropy = ANISOTROPY;
    materials[material.name] = material;
  });

  materials.tyre_sides.color.setRGB(1.75, 1.75, 1.75); // the source tyres render pure black
  materials.driver_color.color.set('#0b0a0a'); // the camera on the roll hoop: black, as in the photos
  return materials;
}
