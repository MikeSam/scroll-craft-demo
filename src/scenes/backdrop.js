import { setVar } from '../lib/dom.js';
import { interpolate, smoothstep } from '../lib/math.js';
import { WELD_SCREENS } from './phases.js';

const GROUND = { hero: '#0b0707', leclerc: '#1c0907', hamilton: '#0d0606', weld: '#2a0505', machine: '#140606' };

/** Each ground arrives over the first stretch of its act, and holds until the next one. */
function groundAt(grounds, y) {
  const index = Math.max(
    grounds.findLastIndex(({ from }) => y >= from),
    0,
  );
  const { color, from, until } = grounds[index];
  const previous = grounds[Math.max(index - 1, 0)].color;
  const amount = smoothstep(Math.min((y - from) / (until - from), 1));
  return `color-mix(in srgb, ${color} ${amount * 100}%, ${previous})`;
}

/**
 * The ground colour, and one lamp glowing behind the whole page. Both follow the story: calm, warm, heavy, then loud
 * at the weld.
 */
export function createBackdrop([hero, leclerc, hamilton, finale]) {
  return {
    update({ y, viewportHeight }) {
      const travel = (act) => act.height - viewportHeight;
      const weldTravel = WELD_SCREENS * viewportHeight;
      const machineTop = finale.top + weldTravel;
      const machineTravel = travel(finale) - weldTravel;

      const arrive = (color, from, distance) => ({ color, from, until: from + distance * 0.35 });
      const heat = interpolate(
        [
          [0, 0.5],
          [hero.top + viewportHeight, 0.42],
          [leclerc.top + viewportHeight, 0.5],
          [hamilton.top, 0.24],
          [hamilton.top + travel(hamilton), 0.22],
          [finale.top, 0.5],
          [finale.top + weldTravel * 0.5, 1],
          [machineTop, 0.95],
          [machineTop + machineTravel * 0.33, 0.55],
          [machineTop + machineTravel, 0.7],
        ],
        y,
      );
      const ground = groundAt(
        [
          arrive(GROUND.hero, hero.top, travel(hero)),
          arrive(GROUND.leclerc, leclerc.top, travel(leclerc)),
          arrive(GROUND.hamilton, hamilton.top, travel(hamilton)),
          arrive(GROUND.weld, finale.top, weldTravel),
          arrive(GROUND.machine, machineTop, machineTravel),
        ],
        y,
      );
      setVar(document.documentElement, '--heat', heat);
      setVar(document.documentElement, '--canvas', ground);
    },
  };
}
