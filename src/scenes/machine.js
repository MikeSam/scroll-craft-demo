import { cameraAt, closeness } from '../car/camera-path.js';
import { bindControls } from '../car/controls.js';
import { Orbit } from '../car/orbit.js';
import { $, $$, setVar } from '../lib/dom.js';
import { clamp, smoothRamp } from '../lib/math.js';
import { isCoarsePointer, isPhone, prefersReducedMotion } from '../lib/media.js';
import { finalePhases } from './phases.js';

const CLOSE_AT = 0.8; // from here on the car is the visitor's
const PHONE_OPENS_AT = 0.33;
const PEEL = [0.03, 0.17]; // ends exactly where the camera starts to move
const PEEL_SPEED = 0.06; // per frame: a model that loads late catches up instead of cutting in

const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 300));

/** Act 5. The picture dissolves outwards from the Seam, and the real car is underneath. */
export function createMachine(act, { wake, loader }) {
  const canvas = $('canvas', act.el);
  const poster = $('.machine__poster', act.el);
  const zoomIn = $('[data-action="zoom-in"]', act.el);
  const zoomOut = $('[data-action="zoom-out"]', act.el);
  const halves = $$('.half', act.el);
  const callouts = $$('.callout', act.el).map((element) => ({
    element,
    point: element.dataset.point.split(',').map(Number),
  }));

  const orbit = new Orbit({ instant: prefersReducedMotion });
  let car = null;
  let hasFailed = false;
  let peel = 0;

  /** Follows the scrollbar itself, not the eased position the scenes are drawn at. */
  const progressNow = () => finalePhases(act, scrollY, innerHeight).machine;

  const isOpen = () =>
    car !== null && (prefersReducedMotion || progressNow() > (isPhone() ? PHONE_OPENS_AT : CLOSE_AT));

  function fail(reason) {
    console.warn('3D is unavailable, showing the still instead.', reason);
    hasFailed = true;
    car = null;
    canvas.hidden = true;
    $('.close__actions', act.el).hidden = true;
    wake();
  }

  async function load() {
    try {
      const { createCar } = await import('../car/car.js');
      car = await createCar(canvas, {
        maxPixelRatio: isCoarsePointer ? 1.5 : 2,
        reflection: !isCoarsePointer,
        onProgress: loader.progress,
      });
    } catch (error) {
      fail(error);
      return;
    }
    canvas.addEventListener('webglcontextlost', () => fail('The WebGL context was lost.'));
    await weldTheRealCar();
    fitCanvas();
    renderCar(1); // unseen: compiles the shaders now instead of halfway through the reveal
    new ResizeObserver(fitCanvas).observe(canvas);
  }

  /**
   * Replaces the two photos with a picture of the model itself, taken from straight above. The joined halves and the
   * live car are then the same car to the pixel, so nothing shifts or doubles when one becomes the other.
   * If the act is already on screen the photos stay, and the dissolve covers the small differences.
   */
  async function weldTheRealCar() {
    const [{ offsetWidth: width, offsetHeight: height }] = halves;
    const isOnScreen = () => scrollY + innerHeight > act.top;
    if (isOnScreen() || height === 0) return;
    car.resize(width, height);
    car.pose(cameraAt(0, { width, height, carHeight: height, isPhone: false }, orbit));
    car.render();
    const picture = new Image();
    picture.src = await car.snapshot();
    await picture.decode();
    if (isOnScreen()) return; // scrolled here in the meantime: never swap what is being looked at
    for (const half of halves) half.src = picture.src;
  }

  function fitCanvas() {
    if (!car || canvas.clientWidth === 0) return;
    car.resize(canvas.clientWidth, canvas.clientHeight);
    wake();
  }

  function renderCar(progress) {
    const viewport = {
      width: canvas.clientWidth,
      height: canvas.clientHeight,
      carHeight: halves[0].offsetHeight,
      isPhone: isPhone(),
    };
    car.pose(cameraAt(progress, viewport, orbit));
    car.render();
  }

  /** Keeps each callout standing on its point of the real car. */
  function placeCallouts(progress) {
    const leaving = smoothRamp(progress, 0.575, 0.61);
    for (const [index, { element, point }] of callouts.entries()) {
      const arriving = smoothRamp(progress, 0.44 + index * 0.03, 0.48 + index * 0.03);
      const opacity = arriving * (1 - leaving);
      element.style.opacity = opacity;
      if (opacity > 0) {
        const { x, y } = car.project(point);
        element.style.transform = `translate(${x}px, calc(${y}px - 100% - var(--callout-stem)))`;
      }
    }
  }

  function syncControls() {
    setVar(act.el, '--closeness', closeness(orbit, isPhone()));
    act.el.classList.toggle('is-open', isOpen());
    act.el.classList.toggle('is-held', orbit.isHeld);
    zoomIn.disabled = !orbit.canZoomIn;
    zoomOut.disabled = !orbit.canZoomOut;
  }

  function stepPeel(progress) {
    const target = car || hasFailed ? smoothRamp(progress, ...PEEL) : 0;
    const next = peel + clamp(target - peel, -PEEL_SPEED, PEEL_SPEED);
    const hasMoved = next !== peel;
    peel = next;
    return hasMoved;
  }

  bindControls({ stage: act.stage, orbit, isEnabled: isOpen, onChange: wake });

  // The act is pinned, so a control keeps one place on screen. Focus has to move the scroll to where it is lit.
  act.el.addEventListener('focusin', () => {
    if (progressNow() < 0.94) scrollTo({ top: act.top + act.height - innerHeight });
  });

  addEventListener('scroll', () => orbit.setReturning(progressNow() < CLOSE_AT), {
    passive: true,
  });

  whenIdle(() => load().finally(loader.finish)); // with or without a car, the page opens

  return {
    /** Advances everything that moves by itself. Returns whether anything did. */
    step({ finale }) {
      const hasOrbited = orbit.step();
      const hasPeeled = stepPeel(finale.machine);
      return hasOrbited || hasPeeled || orbit.isHeld;
    },

    update({ finale: { machine: progress } }) {
      setVar(act.el, '--peel', peel);
      setVar(act.el, '--close', smoothRamp(progress, CLOSE_AT, 0.88));
      act.el.classList.toggle('is-peeled', peel === 1);
      poster.style.opacity = hasFailed ? peel : 0;
      syncControls();
      if (car && peel > 0) {
        renderCar(progress);
        placeCallouts(progress);
      }
    },

    /** Reduced motion: first the welded picture, then the real car at its closing shot. */
    settle({ isCarRevealed }) {
      act.el.classList.toggle('is-revealed', isCarRevealed);
      setVar(act.el, '--close', 1);
      poster.style.opacity = car ? 0 : 1;
      syncControls();
      if (car) renderCar(1);
    },
  };
}
