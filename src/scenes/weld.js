import { $, setVar } from '../lib/dom.js';
import { clamp, ramp, smoothRamp } from '../lib/math.js';

const START_GAP = 42; // vw between each half and the centre line
const IMPACT = 0.5;

/**
 * How visible "16 + 44. One team." is: it lands after the impact and has left before the car turns real.
 * The Seam reads this too, because on phones it makes room for the words.
 */
export const captionOpacity = ({ weld, machine }) =>
  smoothRamp(weld, IMPACT + 0.04, IMPACT + 0.16) * (1 - smoothRamp(machine, 0, 0.04));

/** Act 4. Two half cars accelerate towards the Seam, stop dead, recoil by 4px, then hold still. */
export function createWeld(act) {
  const caption = $('.weld-caption', act.el);

  return {
    update({ finale }) {
      const approach = ramp(finale.weld, 0, IMPACT) ** 2.4;
      setVar(act.el, '--weld-gap', `${(1 - approach) * START_GAP}vw`);
      setVar(act.el, '--weld-recoil', `${Math.sin(ramp(finale.weld, IMPACT, IMPACT + 0.08) * Math.PI) * 4}px`);
      setVar(document.documentElement, '--weld-flash', clamp(1 - Math.abs(finale.weld - IMPACT - 0.005) / 0.03));
      caption.style.opacity = captionOpacity(finale);
    },
  };
}
