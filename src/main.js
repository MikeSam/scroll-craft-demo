import './scrollcraft.js'; // the scroll engine: pins the acts, runs the text cues, publishes each act's progress
import { $, $$ } from './lib/dom.js';
import { clamp, mix } from './lib/math.js';
import { isPhone, prefersReducedMotion } from './lib/media.js';
import { createBackdrop } from './scenes/backdrop.js';
import { createHamilton, createLeclerc } from './scenes/drivers.js';
import { createHero } from './scenes/hero.js';
import { createLoader } from './scenes/loader.js';
import { createMachine } from './scenes/machine.js';
import { finalePhases } from './scenes/phases.js';
import { createSeam } from './scenes/seam.js';
import { createWeld } from './scenes/weld.js';

const SCROLL_EASE = 0.16;
const SMOOTH_RANGE = 1.5; // in screens. A longer jump (End key, focus, a link) lands at once.

/** The engine reads its settings from the markup, so they have to change before it mounts. */
function adaptMarkup() {
  if (prefersReducedMotion) {
    for (const act of $$('[data-sc-act]')) act.dataset.scSpan = '1.2'; // only the scroll the content needs
    $('#machine').dataset.scSpan = '2'; // two pictures: the welded car, then the real one
    for (const cue of $$('[data-sc-cue]')) cue.dataset.scCue = '0 1 0 0'; // visible from start to end
  } else if (isPhone()) {
    $('#machine').dataset.scSpan = '5';
  }
}

adaptMarkup();
const { acts } = window.ScrollCraft.mount(document.body);
const [hero, leclerc, hamilton, finale] = acts;

const backdrop = createBackdrop(acts);
const machineScene = createMachine(finale, { wake, loader: createLoader() });
const scenes = [
  createHero(hero),
  createLeclerc(leclerc),
  createHamilton(hamilton),
  createWeld(finale),
  machineScene,
  createSeam(acts),
];

let y = scrollY;
let isRunning = false;

/** The page follows the scroll with a little inertia, so a mouse wheel's steps do not show. */
function followScroll() {
  const distance = scrollY - y;
  const isJump = Math.abs(distance) > innerHeight * SMOOTH_RANGE;
  y = prefersReducedMotion || isJump || Math.abs(distance) < 0.3 ? scrollY : mix(y, scrollY, SCROLL_EASE);
  return distance !== 0;
}

function tick() {
  const hasScrolled = followScroll();
  const frame = {
    y,
    viewportHeight: innerHeight,
    isPhone: isPhone(),
    finale: finalePhases(finale, y, innerHeight),
    isCarRevealed: y > finale.top + (finale.height - innerHeight) / 2, // only for reduced motion, which has no reveal
    progress: (act) => clamp((y - act.top) / (act.height - innerHeight)),
  };
  const hasMoved = machineScene.step(frame);

  backdrop.update(frame);
  for (const scene of scenes) {
    if (prefersReducedMotion) scene.settle?.(frame);
    else scene.update(frame);
  }

  isRunning = hasScrolled || hasMoved;
  if (isRunning) requestAnimationFrame(tick);
}

/** Nothing renders while nothing moves. Anything that changes the picture calls this. */
function wake() {
  if (isRunning) return;
  isRunning = true;
  requestAnimationFrame(tick);
}

addEventListener('scroll', wake, { passive: true });
addEventListener('resize', wake, { passive: true });
addEventListener('load', wake);
document.fonts.ready.then(wake);
wake();
