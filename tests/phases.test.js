import assert from 'node:assert/strict';
import { test } from 'node:test';
import { finalePhases, WELD_SCREENS } from '../src/scenes/phases.js';

const act = { top: 5000, height: 5800 };
const screen = 1000;

test('the weld finishes exactly where the 3D car begins', () => {
  const handover = act.top + WELD_SCREENS * screen;
  assert.deepEqual(finalePhases(act, handover, screen), { weld: 1, machine: 0 });
  assert.ok(finalePhases(act, handover - 1, screen).weld < 1);
  assert.ok(finalePhases(act, handover + 1, screen).machine > 0);
});

test('both phases are clamped outside the act', () => {
  assert.deepEqual(finalePhases(act, 0, screen), { weld: 0, machine: 0 });
  assert.deepEqual(finalePhases(act, 99999, screen), { weld: 1, machine: 1 });
});
