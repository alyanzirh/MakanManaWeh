import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pauseAfterPeel, pickLayers, planPeel } from '../../src/hooks/peelPlan.ts';

const SLIDE_MS = 320; // how long one layer takes to slide off
const LONGEST_PEEL_MS = 8000;
const sizes = Array.from({ length: 14 }, (_, i) => i + 2); // 2 to 15 layers

describe('pickLayers', () => {
  const found = Array.from({ length: 20 }, (_, i) => i);

  it('picks as many as asked, without repeats, in their original order', () => {
    const layers = pickLayers(found, 10);
    assert.equal(layers.length, 10);
    assert.deepEqual(layers, [...new Set(layers)].sort((a, b) => a - b));
  });

  it('keeps everything when there are fewer than asked', () => {
    assert.deepEqual(pickLayers([1, 2, 3], 10), [1, 2, 3]);
  });

  it('gives every restaurant a chance', () => {
    const seen = new Set();
    for (let i = 0; i < 200; i++) pickLayers(found, 6).forEach((item) => seen.add(item));
    assert.equal(seen.size, found.length);
  });
});

describe('planPeel', () => {
  it('has nothing to peel with one layer', () => {
    assert.deepEqual(planPeel(1, 0), { steps: [], endsAt: 0 });
  });

  it('peels every layer once, and never the winner', () => {
    for (const total of sizes) {
      for (let winner = 0; winner < total; winner++) {
        const peeled = planPeel(total, winner).steps.map((step) => step.index);
        assert.equal(peeled.includes(winner), false);
        assert.equal(new Set(peeled).size, total - 1);
        assert.equal(peeled.length, total - 1);
      }
    }
  });

  it('peels one layer at a time', () => {
    for (const total of sizes) {
      const { steps, endsAt } = planPeel(total, 0);
      const times = [...steps.map((step) => step.at), endsAt];
      assert.ok(times.every((at, i) => i === 0 || at > times[i - 1]), `${total} layers: ${times}`);
    }
  });

  it('lets the last layer finish sliding before the result', () => {
    for (const total of sizes) assert.ok(pauseAfterPeel(1, total) >= SLIDE_MS, `${total} layers`);
  });

  it(`never takes longer than ${LONGEST_PEEL_MS / 1000} seconds`, () => {
    for (const total of sizes) {
      const { endsAt } = planPeel(total, 0);
      assert.ok(endsAt <= LONGEST_PEEL_MS, `${total} layers take ${endsAt} ms`);
    }
  });
});
