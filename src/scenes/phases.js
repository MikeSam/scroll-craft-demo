import { clamp } from '../lib/math.js';

/** Screens of scrolling spent on the weld. The rest of the last act belongs to the 3D car. */
export const WELD_SCREENS = 1.2;

/**
 * The weld and the 3D car share one pinned stage, so the car never has to be handed from one section to the next.
 * This splits that act's scroll into two progress values, each 0..1.
 */
export function finalePhases(act, y, viewportHeight) {
  const scrolled = y - act.top;
  const weldTravel = WELD_SCREENS * viewportHeight;
  const machineTravel = act.height - viewportHeight - weldTravel;
  return {
    weld: clamp(scrolled / weldTravel),
    machine: clamp((scrolled - weldTravel) / machineTravel),
  };
}
