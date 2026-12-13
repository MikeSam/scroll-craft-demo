import { $ } from '../lib/dom.js';
import { smoothRamp } from '../lib/math.js';
import { captionOpacity } from './weld.js';

const CAPTION_CLEARANCE = 19; // % of the line hidden on phones, so it stops above the weld caption

/** Lies between car and driver on phones (0), stands up for the weld (1). */
const turnTransform = (upright) =>
  `translateY(calc((var(--split) - 50svh) * ${1 - upright})) rotate(${(1 - upright) * 90}deg)`;

/**
 * The signature move: one red line that divides car from driver, welds the two half cars together, and then becomes
 * the axis the 3D car turns around.
 */
export function createSeam([, leclerc, hamilton, finaleAct]) {
  const seam = $('.seam');
  const turn = $('.seam__turn');
  const line = $('.seam__line');
  const label16 = $('.seam__label--16');
  const label44 = $('.seam__label--44');

  const clipBottom = (percent) => {
    line.style.clipPath = `inset(0 0 ${percent}% 0)`;
  };

  return {
    update({ y, viewportHeight, isPhone, finale }) {
      const from = (act, screens) => act.top + screens * viewportHeight;
      const drawn = smoothRamp(y, from(leclerc, -0.5), from(leclerc, 0.12));
      const absorbed = smoothRamp(finale.machine, 0.3, 0.4);
      seam.style.visibility = drawn > 0 && absorbed < 1 ? 'visible' : 'hidden';
      seam.style.opacity = 1 - absorbed;

      const clearance = isPhone ? captionOpacity(finale) * CAPTION_CLEARANCE : 0;
      clipBottom(Math.max((1 - drawn) * 100, clearance));
      turn.style.transform = isPhone ? turnTransform(smoothRamp(y, from(finaleAct, -1), from(finaleAct, -0.15))) : '';

      const labels = smoothRamp(drawn, 0.6, 1) * (1 - smoothRamp(y, from(finaleAct, -0.7), from(finaleAct, -0.2)));
      const isHamiltonsTurn = y > from(hamilton, -0.5);
      label16.style.opacity = labels * (isHamiltonsTurn ? 0.4 : 1);
      label44.style.opacity = labels * (isHamiltonsTurn ? 1 : 0.4);
    },

    /** Reduced motion: a plain divider that is simply there, or not. */
    settle({ y, viewportHeight, isPhone, isCarRevealed }) {
      const isAt = (act) => y >= act.top - viewportHeight / 2;
      const isWelded = isAt(finaleAct);
      seam.style.visibility = isAt(leclerc) && !isCarRevealed ? 'visible' : 'hidden';
      turn.style.transform = isPhone ? turnTransform(Number(isWelded)) : '';
      clipBottom(isPhone && isWelded ? CAPTION_CLEARANCE : 0);
      label16.hidden = isWelded;
      label44.hidden = isWelded;
    },
  };
}
