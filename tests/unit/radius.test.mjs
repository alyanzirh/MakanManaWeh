import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_RADIUS_KM,
  formatRadius,
  LAST_STOP,
  radiusAtStop,
  stopForRadius,
  widerRadius,
} from '../../src/constants/radius.ts';

const stops = Array.from({ length: LAST_STOP + 1 }, (_, i) => i);

describe('search distances', () => {
  it('go from the slider to a distance and back', () => {
    for (const stop of stops) assert.equal(stopForRadius(radiusAtStop(stop)), stop);
  });

  it('start on one of the slider stops', () => {
    assert.equal(radiusAtStop(stopForRadius(DEFAULT_RADIUS_KM)), DEFAULT_RADIUS_KM);
  });

  it('widen one stop at a time, then stop', () => {
    const reached = [radiusAtStop(0)];
    for (let next = widerRadius(reached[0]); next !== null; next = widerRadius(next)) reached.push(next);
    assert.deepEqual(reached, stops.map(radiusAtStop));
  });

  it('read naturally', () => {
    assert.deepEqual([0.3, 0.5, 1, 5].map(formatRadius), ['300 m', '500 m', '1 km', '5 km']);
  });
});
