import { $, $$, setVar } from '../lib/dom.js';
import { prefersReducedMotion } from '../lib/media.js';

const BEAT = 230; // ms between two lights
const HOLD = 2; // extra beats with all five on
const LONGEST_STALL = 10_000; // ms without sf26.glb progress. A stalled download must not lock the page: the photos stand in for the car.

/**
 * The start lights. All five come on one by one, hold, go out, and start again until the 3D car is ready. Then the
 * round is finished, they go out for good, and the page can be scrolled. loader.css does the locking, for as long as
 * <html> is `is-loading`.
 */
export function createLoader() {
  const loader = $('.loader');
  const lights = $$('.loader__light', loader);
  const root = document.documentElement;
  let beat = 1; // the markup starts with the first light on, so the page never opens on darkness
  let isReady = false;

  loader.parentElement.classList.add('lights-on'); // only now: the scroll engine checks the stage when it mounts

  const sequence = setInterval(() => {
    const isRoundOver = beat === lights.length + HOLD;
    if (isRoundOver && isReady) {
      clearInterval(sequence);
      root.classList.remove('is-loading');
      return;
    }
    if (isRoundOver && prefersReducedMotion) return; // no repeated flashing: all five stay on

    beat = isRoundOver ? 0 : beat + 1;
    const lit = Math.min(beat, lights.length);
    for (const [index, light] of lights.entries()) light.classList.toggle('is-lit', index < lit);
    setVar(root, '--lit', lit / lights.length);
  }, BEAT);

  const finish = () => {
    isReady = true;
  };
  let stall; // started when sf26.glb is requested: only its download is timed

  const percent = $('.loader__percent');
  /** @param {number} fraction How much of the car has downloaded, 0 to 1. */
  const progress = (fraction) => {
    clearTimeout(stall); // a slow download is still a download: only silence counts as a stall
    stall = setTimeout(finish, LONGEST_STALL);
    percent.textContent = `${Math.round(fraction * 100)}%`;
    setVar(root, '--loaded', fraction);
  };
  return { finish, progress };
}
