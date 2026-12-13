import hamiltonSignature from '../assets/sign2.svg?raw';
import leclercSignature from '../assets/sign1.svg?raw';
import { $ } from '../lib/dom.js';
import { easeOutCubic, mix, ramp, smoothRamp } from '../lib/math.js';
import { createSignature } from './signature.js';

/** The car drives in nose first from below. On phones it lies across the screen, so "up" is its own x axis. */
function carTransform(arrival, isPhone) {
  const distance = 1 - arrival;
  const travel = isPhone ? `translateX(${distance * -34}svh)` : `translateY(${distance * 62}svh)`;
  return `${travel} scale(${mix(0.92, 1, arrival)})`;
}

/**
 * Acts 2 and 3 share one layout, mirrored, at two different tempos.
 *
 * @param {object} act
 * @param {object} score
 * @param {string} score.signature SVG source.
 * @param {number} score.parkedAt Progress at which the car has arrived.
 * @param {[number, number]} score.signed Progress range over which the signature is written.
 * @param {number} score.numberDrift Parallax of the race number, in pixels.
 * @param {(portrait: HTMLElement, progress: number, isPhone: boolean) => void} score.lightPortrait
 */
function createDriver(act, { signature, parkedAt, signed, numberDrift, lightPortrait }) {
  const car = $('.car', act.el);
  const number = $('.number', act.el);
  const portrait = $('.portrait', act.el);
  const autograph = createSignature($('.sign', act.el), signature);

  return {
    update({ progress, isPhone }) {
      const p = progress(act);
      car.style.transform = carTransform(easeOutCubic(ramp(p, 0, parkedAt)), isPhone);
      number.style.transform = `translateY(${(0.5 - p) * numberDrift}px)`;
      lightPortrait(portrait, p, isPhone);
      autograph.write(ramp(p, ...signed));
    },
    settle() {
      autograph.write(1);
    },
  };
}

/** Act 2: warm and quick. The portrait fades up as the car arrives. */
export const createLeclerc = (act) =>
  createDriver(act, {
    signature: leclercSignature,
    parkedAt: 0.38,
    signed: [0.62, 0.94],
    numberDrift: 70,
    lightPortrait(portrait, progress) {
      const light = smoothRamp(progress, 0.06, 0.34);
      portrait.style.opacity = light;
      portrait.style.transform = `translateY(${(1 - light) * 40}px)`;
    },
  });

/** Act 3: slower and heavier. The portrait is already there, waiting in the dark. */
export const createHamilton = (act) =>
  createDriver(act, {
    signature: hamiltonSignature,
    parkedAt: 0.5,
    signed: [0.66, 0.97],
    numberDrift: 30,
    lightPortrait(portrait, progress, isPhone) {
      portrait.style.transform = `translateY(${(0.5 - progress) * 56}px)`;
      portrait.style.filter = `brightness(${mix(0.16, 1, smoothRamp(progress, 0.02, 0.5))})`;
      portrait.style.opacity = isPhone ? smoothRamp(progress, 0.1, 0.34) : 1; // on phones the car crosses it first
    },
  });
