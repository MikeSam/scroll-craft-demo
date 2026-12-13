import {
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  TextureLoader,
} from 'three';

// Light panels: size, colour, brightness, position. A long warm softbox overhead, one each side, red walls at both ends.
const PANELS = [
  { size: [0.9, 12], color: '#fff1e6', brightness: 8, position: [0, 7, 0] },
  { size: [1.2, 10], color: '#ffe9dc', brightness: 5, position: [-6, 4.5, 0] },
  { size: [1.2, 10], color: '#ffe9dc', brightness: 5, position: [6, 4.5, 0] },
  { size: [9, 2.5], color: '#ff1a10', brightness: 3, position: [0, 1.5, -9] },
  { size: [9, 2.5], color: '#ff1a10', brightness: 3, position: [0, 1.5, 9] },
];

/** Bakes the garage's lights into an environment map, so the paint has something real to reflect. */
export function bakeGarageLight(renderer) {
  const room = new Scene();
  room.background = new Color('#0a0505');
  for (const { size, color, brightness, position } of PANELS) {
    const panel = new Mesh(
      new PlaneGeometry(...size),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(brightness), side: DoubleSide }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.03);
  generator.dispose();
  return texture;
}

function radialTexture(inner, outer, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  const centre = size / 2;
  const gradient = context.createRadialGradient(centre, centre, 0, centre, centre, centre);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.35, inner);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function floorPlane({ map, width, depth, height, renderOrder }) {
  const plane = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = height;
  plane.renderOrder = renderOrder;
  return plane;
}

/** A wet garage floor: a mirrored car under a translucent dark disc, plus a contact shadow. */
export async function createFloor(car, { shadow, reflection }) {
  const group = new Group();

  const mirroredCar = reflection ? car.clone() : null;
  if (mirroredCar) {
    mirroredCar.scale.y = -1;
    mirroredCar.position.y = -0.05;
    group.add(mirroredCar);
  }

  const disc = floorPlane({
    map: radialTexture('rgba(22, 6, 6, 0.9)', 'rgba(11, 7, 7, 0)'),
    width: 16,
    depth: 16,
    height: -0.03,
    renderOrder: 4,
  });
  const shadowMap = await new TextureLoader().loadAsync(shadow);
  shadowMap.colorSpace = SRGBColorSpace;
  const contact = floorPlane({ map: shadowMap, width: 3.4, depth: 7, height: -0.025, renderOrder: 5 });
  group.add(disc, contact);

  return {
    group,
    setOpacity(opacity) {
      group.visible = opacity > 0.01;
      disc.material.opacity = opacity;
      contact.material.opacity = opacity * 0.9;
      if (mirroredCar) mirroredCar.visible = opacity > 0.6;
    },
  };
}
