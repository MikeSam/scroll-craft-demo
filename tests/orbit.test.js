import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Orbit, TILT, ZOOM } from '../src/car/orbit.js';

/** Steps until nothing moves. Throws if that never happens. */
function settle(orbit) {
  for (let frame = 0; frame < 2000; frame++) if (!orbit.step()) return;
  throw new Error('The orbit never came to rest.');
}

test('the button spins the car through one full turn', () => {
  const orbit = new Orbit();
  orbit.spinOnce();
  settle(orbit);
  assert.ok(Math.abs(orbit.spin + 360) < 1, `ended at ${orbit.spin}`);
});

test('a released drag coasts, then stops', () => {
  const orbit = new Orbit();
  orbit.grab();
  orbit.drag(-50, 0);
  orbit.release();
  const released = orbit.spin;
  settle(orbit);
  assert.ok(orbit.spin > released);
});

test('tilt stays between floor level and straight above', () => {
  const orbit = new Orbit();
  orbit.turn(0, 500);
  assert.equal(orbit.tilt, TILT.max);
  orbit.turn(0, -500);
  assert.equal(orbit.tilt, TILT.min);
});

test('zoom stops at its limits, and steps back to exactly where it began', () => {
  const orbit = new Orbit();
  for (let step = 0; step < 10; step++) orbit.zoomBy(1.4);
  assert.equal(orbit.zoomTarget, ZOOM.max);
  assert.equal(orbit.canZoomIn, false);

  orbit.zoomTo(1);
  orbit.zoomBy(1.4);
  orbit.zoomBy(1.4);
  orbit.zoomBy(1 / 1.4);
  orbit.zoomBy(1 / 1.4);
  assert.equal(orbit.canZoomOut, false);
});

test('scrolling away brings everything back to the authored shot', () => {
  const orbit = new Orbit();
  orbit.turn(500, 40);
  orbit.zoomTo(2.5);
  orbit.setReturning(true);
  settle(orbit);
  assert.deepEqual([orbit.spin, orbit.tilt, orbit.zoom], [0, 0, 1]);
});

test('a held car does not return by itself', () => {
  const orbit = new Orbit();
  orbit.turn(90);
  orbit.grab();
  orbit.setReturning(true);
  orbit.step();
  assert.equal(orbit.spin, 90);
});

test('reduced motion: no inertia and no easing', () => {
  const orbit = new Orbit({ instant: true });
  orbit.drag(-50, 0);
  orbit.zoomTo(2);
  assert.equal(orbit.zoom, 2);
  assert.equal(orbit.step(), false);
});
