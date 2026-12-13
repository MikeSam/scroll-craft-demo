import { $ } from '../lib/dom.js';
import { mix, smoothRamp } from '../lib/math.js';

/** Act 1. Three planes leave at different speeds while the car comes out of the dark. */
export function createHero(act) {
  const year = $('.hero__year');
  const car = $('.hero__car');
  const streaks = $('.hero__streaks');

  return {
    update({ y, viewportHeight }) {
      const progress = y / act.height;
      if (progress > 1) return;
      const rise = (rate) => `${-progress * rate * viewportHeight}px`;

      year.style.transform = `translateY(${rise(0.05)}) scale(${1 + progress * 0.08})`;
      car.style.transform = `translateY(${rise(0.16)}) scale(${1 + progress * 0.05})`;
      car.style.filter = `brightness(${mix(0.5, 1, smoothRamp(progress, 0, 0.4))})`;
      streaks.style.transform = `translate(${-progress * 9}vw, ${rise(0.34)})`;
    },
  };
}
