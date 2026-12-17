import {
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  NeutralToneMapping,
  PerspectiveCamera,
  Scene,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import model from '../assets/sf26.glb?url';
import num16 from '../assets/num16.webp';
import num44 from '../assets/num44.webp';
import shadow from '../assets/shadow.webp';
import { ramp } from '../lib/math.js';
import { bakeGarageLight, createFloor } from './garage.js';
import { loadMarkings, splitMarkings, upgradeMaterials } from './materials.js';

// Warm at floor level. Cool enough overhead to cancel the warm softbox, so white paint reads as white.
const KEY_LIGHT = { low: new Color('#fff0e4'), overhead: new Color('#f3f5ff') };

/**
 * Downloads a .glb and reports how much has arrived. The total comes from the file's own header (bytes 8 to 11):
 * Content-Length can't be trusted, because a server that compresses the file sends the compressed size.
 *
 * @param {string} url
 * @param {(fraction: number) => void} [onProgress]
 */
async function download(url, onProgress) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} responded with ${response.status}`);
  const reader = response.body.getReader();
  const chunks = [];
  let loaded = 0;
  let total = 0;
  for (let read = await reader.read(); !read.done; read = await reader.read()) {
    chunks.push(read.value);
    loaded += read.value.byteLength;
    if (!total && loaded >= 12) {
      const header = Uint8Array.from(chunks.flatMap((chunk) => [...chunk.subarray(0, 12)])); // the first chunks may be tiny
      total = new DataView(header.buffer).getUint32(8, true);
    }
    if (total) onProgress?.(Math.min(loaded / total, 1)); // a file that isn't a GLB has no length there
  }
  return new Blob(chunks).arrayBuffer();
}

/**
 * The real 3D SF-26. Loaded as its own chunk, because three.js is by far the heaviest thing on the page.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @param {number} [options.maxPixelRatio]
 * @param {boolean} [options.reflection] Draw the car twice, for the wet floor.
 * @param {(fraction: number) => void} [options.onProgress] How much of the model has arrived, 0 to 1.
 */
export async function createCar(canvas, { maxPixelRatio = 2, reflection = true, onProgress } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxPixelRatio));

  const scene = new Scene();
  scene.environment = bakeGarageLight(renderer);
  const keyLight = new DirectionalLight();
  keyLight.position.set(-2.5, 7, 2.5);
  scene.add(keyLight);

  const car = new Group();
  onProgress?.(0); // the download starts now, so does the loader's stall timer
  const [gltf, leftMap, rightMap, shadowMap] = await Promise.all([
    download(model, onProgress).then((glb) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, '')),
    loadMarkings(num16),
    loadMarkings(num44),
    new TextureLoader().loadAsync(shadow),
  ]);
  car.add(gltf.scene);
  scene.add(car);
  const materials = upgradeMaterials(car);
  splitMarkings(materials.numbers, { leftMap, rightMap });

  const floor = createFloor(car, { shadowMap, reflection });
  scene.add(floor.group);

  const camera = new PerspectiveCamera();
  const target = new Vector3();
  const heading = new Vector3();
  const size = { width: 1, height: 1 };

  return {
    resize(width, height) {
      Object.assign(size, { width, height });
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },

    /** Elevation 90 is straight above, 0 is floor level. Azimuth is where the camera stands around the car. */
    pose({ elevation, azimuth, distance, targetHeight, fieldOfView, shiftX, shiftY, floorOpacity }) {
      const pitch = MathUtils.degToRad(elevation);
      const yaw = MathUtils.degToRad(azimuth);
      heading.set(Math.sin(yaw), 0, Math.cos(yaw));
      target.set(0, targetHeight, 0);

      camera.position.copy(target).addScaledVector(heading, Math.cos(pitch) * distance);
      camera.position.y += Math.sin(pitch) * distance;
      // "Up" follows the tilt, so coming down from straight above never flips the picture.
      camera.up.copy(heading).multiplyScalar(-Math.sin(pitch));
      camera.up.y = Math.cos(pitch);
      camera.lookAt(target);

      camera.fov = fieldOfView;
      camera.near = Math.max(distance - 8, 0.1);
      camera.far = distance + 30;
      const { width, height } = size;
      camera.setViewOffset(width, height, -shiftX * width, -shiftY * height, width, height);
      camera.updateProjectionMatrix();

      // The lights dim overhead, where the bodywork faces them, and open up as the camera comes down.
      const overhead = ramp(elevation, 35, 80);
      scene.environmentIntensity = 0.85 - 0.45 * overhead;
      keyLight.intensity = 1.7 + 1.3 * overhead;
      keyLight.color.lerpColors(KEY_LIGHT.low, KEY_LIGHT.overhead, overhead);
      floor.setOpacity(floorOpacity);
    },

    render() {
      renderer.render(scene, camera);
    },

    /** The current picture as an image, with a soft contact shadow. Call it right after render(). */
    async snapshot() {
      const copy = document.createElement('canvas');
      copy.width = canvas.width;
      copy.height = canvas.height;
      const context = copy.getContext('2d');
      context.shadowColor = 'rgba(5, 2, 2, 0.9)';
      context.shadowBlur = copy.height * 0.035;
      context.drawImage(canvas, 0, 0);
      const blob = await new Promise((resolve) => copy.toBlob(resolve));
      return URL.createObjectURL(blob);
    },

    /** Where a point on the car (in metres) lands on the canvas (in CSS pixels). */
    project(point) {
      const { x, y } = new Vector3(...point).project(camera);
      return { x: ((x + 1) / 2) * size.width, y: ((1 - y) / 2) * size.height };
    },
  };
}
