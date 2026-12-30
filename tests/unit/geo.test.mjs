import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { metersBetween, nearestTo } from '../../src/geo.ts';

const at = (name, latitude) => ({ name, latitude, longitude: 101.7 });

describe('distances between places', () => {
  it('measures a known distance', () => {
    // one degree of latitude is about 111.2 km
    assert.ok(Math.abs(metersBetween(at('a', 3), at('b', 4)) - 111195) < 10);
  });

  it('finds the nearest places to one of them, without itself', () => {
    const places = [at('far', 3.5), at('winner', 3.1), at('near', 3.11), at('nearer', 3.095)];
    const names = (count) => nearestTo(places[1], places, count).map((p) => p.name);
    assert.deepEqual(names(2), ['nearer', 'near']);
    assert.deepEqual(names(10), ['nearer', 'near', 'far']);
    assert.equal(places[0].name, 'far', 'the original list should keep its order');
  });
});
