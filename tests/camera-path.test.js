import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cameraAt, closeness } from '../src/car/camera-path.js';

const desktop = { width: 1440, height: 900, carHeight: 864, isPhone: false };
const phone = { width: 390, height: 844, carHeight: 675, isPhone: true };
const untouched = { spin: 0, tilt: 0, zoom: 1 };

test('starts straight above, where the photo was taken', () => {
  const { elevation, azimuth, floorOpacity } = cameraAt(0, desktop, untouched);
  assert.deepEqual([elevation, azimuth, floorOpacity], [90, 180, 0]);
});

test('ends on the closing shot and stays there', () => {
  assert.deepEqual(cameraAt(0.84, desktop, untouched), cameraAt(1, desktop, untouched));
  assert.equal(cameraAt(1, desktop, untouched).azimuth, -38);
});

test('circles the car in one direction, without turning back', () => {
  const azimuths = Array.from({ length: 101 }, (_, step) => cameraAt(step / 100, desktop, untouched).azimuth);
  for (const [index, azimuth] of azimuths.entries()) assert.ok(index === 0 || azimuth <= azimuths[index - 1]);
});

test('never goes under the floor or over the top', () => {
  assert.equal(cameraAt(1, desktop, { ...untouched, tilt: -90 }).elevation, 3);
  assert.equal(cameraAt(1, desktop, { ...untouched, tilt: 200 }).elevation, 88);
});

test('zooming narrows the view and centres the car', () => {
  const close = cameraAt(1, desktop, { ...untouched, zoom: 2 });
  assert.ok(close.fieldOfView < cameraAt(1, desktop, untouched).fieldOfView);
  assert.equal(Math.abs(close.shiftX), 0);
});

test('the copy steps aside for a tilted car on desktop, not on phones', () => {
  const tilted = { ...untouched, tilt: 60 };
  assert.equal(closeness(tilted, desktop.isPhone), 1);
  assert.equal(closeness(tilted, phone.isPhone), 0);
});
