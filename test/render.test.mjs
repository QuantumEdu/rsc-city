import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameClock } from '../src/render-clock.js';

test('watching, interaction, camera, unfocused window, hidden tab and play at different refresh rates', () => {
  for (const hz of [60, 90, 120, 144]) {
    const clock = frameClock();
    let tick = 0;
    const count = (opts) => {
      let frames = 0;
      for (let i = 0; i < hz * 3; i++) {
        const now = tick++ * 1000 / hz;
        if (opts.touch) clock.touch(now);
        if (clock.draw(now, opts)) frames++;
      }
      return frames;
    };
    assert.equal(count({}), 60);
    assert.equal(clock.resting, true);
    assert.equal(count({ touch: true }), 180);
    assert.equal(clock.resting, false);
    assert.equal(count({ tween: true }), 180);
    assert.equal(count({ focused: false }), 3);
    assert.equal(count({ hidden: true, play: true }), 0);
    assert.equal(count({ play: true }), hz * 3);
  }
});

test('wake immediately and never queue catch-up frames after a long pause', () => {
  const clock = frameClock();
  assert.equal(clock.draw(0, {}), true);
  assert.equal(clock.draw(15, {}), false);
  clock.touch(16);
  assert.equal(clock.draw(16, {}), true);
  assert.equal(clock.draw(20, {}), false);
  assert.equal(clock.draw(1017, {}), true);
  assert.equal(clock.resting, true);
  assert.equal(clock.draw(99000, {}), true);
  assert.equal(clock.draw(99005, {}), false);
});
