import { clamp, mix } from '../lib/math.js';

export const ZOOM = { min: 1, max: 3 };
export const TILT = { min: -6, max: 79 }; // degrees from the closing shot: floor level to straight above

const DEGREES_PER_PIXEL = { spin: 0.32, tilt: 0.25 };
const FRICTION = { spin: 0.97, tilt: 0.92 };
const REST_VELOCITY = 0.02;
const FULL_TURN_KICK = -360 * (1 - FRICTION.spin); // the velocity that coasts through exactly one turn
const RETURN_RATE = 0.88;
const ZOOM_EASE = 0.16;

const decay = (velocity, friction) => (Math.abs(velocity) < REST_VELOCITY ? 0 : velocity * friction);
const wrapDegrees = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const easeToZero = (value) => (Math.abs(value) < 0.05 ? 0 : value * RETURN_RATE);

/**
 * What the visitor has done to the car: turned, tilted and zoomed it.
 * Holds no DOM and no three.js, so it can be tested on its own.
 */
export class Orbit {
  spin = 0;
  tilt = 0;
  zoom = ZOOM.min;

  #zoomTarget = ZOOM.min;
  #velocity = { spin: 0, tilt: 0 };
  #held = false;
  #returning = false;
  #instant;

  /** `instant` removes inertia and easing, for visitors who prefer reduced motion. */
  constructor({ instant = false } = {}) {
    this.#instant = instant;
  }

  get isHeld() {
    return this.#held;
  }

  get canZoomIn() {
    return this.#zoomTarget < ZOOM.max;
  }

  get canZoomOut() {
    return this.#zoomTarget > ZOOM.min;
  }

  get zoomTarget() {
    return this.#zoomTarget;
  }

  grab() {
    this.#held = true;
    this.#returning = false;
    this.stop();
  }

  release() {
    this.#held = false;
  }

  stop() {
    this.#velocity = { spin: 0, tilt: 0 };
  }

  /** Follows the pointer, and remembers the speed so the car coasts on release. */
  drag(dx, dy) {
    const { spin, tilt } = this;
    this.turn((-dx * DEGREES_PER_PIXEL.spin) / this.zoom, (dy * DEGREES_PER_PIXEL.tilt) / this.zoom);
    if (!this.#instant) this.#velocity = { spin: this.spin - spin, tilt: this.tilt - tilt };
  }

  turn(spin, tilt = 0) {
    this.#returning = false;
    this.spin += spin;
    this.tilt = clamp(this.tilt + tilt, TILT.min, TILT.max);
  }

  spinOnce() {
    this.#returning = false;
    if (this.#instant) this.spin -= 45;
    else this.#velocity.spin = FULL_TURN_KICK;
  }

  zoomTo(zoom) {
    this.#returning = false;
    this.#zoomTarget = Number(clamp(zoom, ZOOM.min, ZOOM.max).toFixed(6)); // in and back out lands on exactly 1
    if (this.#instant) this.zoom = this.#zoomTarget;
  }

  zoomBy(factor) {
    this.zoomTo(this.#zoomTarget * factor);
  }

  /** Eases everything back to the authored shot once the visitor scrolls away from the close. */
  setReturning(returning) {
    this.#returning = returning && !this.#held && !this.#instant;
  }

  /** Advances one frame. Returns whether anything moved. */
  step() {
    const { spin, tilt, zoom } = this;
    if (!this.#held) this.#coast();
    this.zoom = Math.abs(this.#zoomTarget - zoom) < 0.002 ? this.#zoomTarget : mix(zoom, this.#zoomTarget, ZOOM_EASE);
    if (this.#returning) this.#returnHome();
    return this.spin !== spin || this.tilt !== tilt || this.zoom !== zoom;
  }

  #coast() {
    this.spin += this.#velocity.spin;
    this.tilt = clamp(this.tilt + this.#velocity.tilt, TILT.min, TILT.max);
    this.#velocity = {
      spin: decay(this.#velocity.spin, FRICTION.spin),
      tilt: decay(this.#velocity.tilt, FRICTION.tilt),
    };
  }

  #returnHome() {
    this.stop();
    this.#zoomTarget = ZOOM.min;
    this.spin = easeToZero(wrapDegrees(this.spin));
    this.tilt = easeToZero(this.tilt);
  }
}
