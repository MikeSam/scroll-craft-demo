import { $, $$ } from '../lib/dom.js';
import { clamp } from '../lib/math.js';

const ZOOM_STEP = 1.4;
const WHEEL_SENSITIVITY = 0.012;

const TURN_KEYS = {
  ArrowLeft: [12, 0],
  ArrowRight: [-12, 0],
  ArrowUp: [0, 8],
  ArrowDown: [0, -8],
};
const ZOOM_KEYS = { '+': ZOOM_STEP, '=': ZOOM_STEP, '-': 1 / ZOOM_STEP };

// Safari reports pinches as gesture events, on trackpads and phones alike.
const hasGestureEvents = 'GestureEvent' in window;

/**
 * Connects pointer, pinch and keyboard to an Orbit.
 * A plain wheel, or a vertical swipe, always scrolls the page: only a pinch zooms, and only the car.
 *
 * @param {object} options
 * @param {HTMLElement} options.stage
 * @param {import('./orbit.js').Orbit} options.orbit
 * @param {() => boolean} options.isEnabled
 * @param {() => void} options.onChange
 */
export function bindControls({ stage, orbit, isEnabled, onChange }) {
  const canvas = $('canvas', stage);
  const fingers = new Map();
  let pinchDistance = 0;
  let zoomAtGestureStart = 1;

  const fingerDistance = () => {
    const [a, b] = fingers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (!isEnabled() || event.button !== 0) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    if (fingers.size === 2) pinchDistance = fingerDistance();
    orbit.grab();
    onChange();
  });

  canvas.addEventListener('pointermove', (event) => {
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    orbit.drag((event.clientX - finger.x) / fingers.size, (event.clientY - finger.y) / fingers.size);
    finger.x = event.clientX;
    finger.y = event.clientY;

    if (fingers.size === 2 && !hasGestureEvents) {
      const distance = fingerDistance();
      orbit.zoomBy(distance / pinchDistance);
      pinchDistance = distance;
    }
    onChange();
  });

  const letGo = (event) => {
    if (!fingers.delete(event.pointerId)) return;
    if (fingers.size > 0) orbit.stop();
    else orbit.release();
    onChange();
  };
  canvas.addEventListener('pointerup', letGo);
  canvas.addEventListener('pointercancel', letGo);

  canvas.addEventListener('keydown', (event) => {
    if (!isEnabled() || event.metaKey || event.ctrlKey) return;
    if (event.key in TURN_KEYS) orbit.turn(...TURN_KEYS[event.key]);
    else if (event.key in ZOOM_KEYS) orbit.zoomBy(ZOOM_KEYS[event.key]);
    else return;
    event.preventDefault();
    onChange();
  });

  // Trackpad pinches arrive as a wheel event with ctrlKey set.
  stage.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey || !isEnabled()) return;
      event.preventDefault();
      orbit.zoomBy(Math.exp(-clamp(event.deltaY, -40, 40) * WHEEL_SENSITIVITY));
      onChange();
    },
    { passive: false },
  );
  stage.addEventListener('gesturestart', (event) => {
    if (!isEnabled()) return;
    event.preventDefault();
    zoomAtGestureStart = orbit.zoomTarget;
  });
  stage.addEventListener('gesturechange', (event) => {
    if (!isEnabled()) return;
    event.preventDefault();
    orbit.zoomTo(zoomAtGestureStart * event.scale);
    onChange();
  });

  const actions = {
    spin: () => orbit.spinOnce(),
    'zoom-in': () => orbit.zoomBy(ZOOM_STEP),
    'zoom-out': () => orbit.zoomBy(1 / ZOOM_STEP),
  };
  for (const button of $$('[data-action]', stage)) {
    button.addEventListener('click', () => {
      actions[button.dataset.action]();
      onChange();
    });
  }
}
