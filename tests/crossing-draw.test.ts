import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw, drawTrip } from '../src/passage/crossing-draw.ts';
import { decodeTrip, encodeTrip } from '../src/passage/saved-trip.ts';

test('saved crossings skip the last subjects and cameo across the retired pier slot', () => {
    // Two choices force the opposite pick. Only a previous cameo can skip a guaranteed one.
    const draw = crossingDraw([1, 1]);
    const draws = { ferry: draw, bird: draw, marine: draw, shore: draw };
    const first = drawTrip(draws, decodeTrip('0,1,0,1,0,1'), 1);
    const second = drawTrip(draws, decodeTrip('1,0,1,0,1,0'), 1);
    assert.deepEqual(first, {
        ferry: 1,
        bird: 0,
        marine: 1,
        shore: 0,
        cameo: false,
    });
    assert.deepEqual(second, {
        ferry: 0,
        bird: 1,
        marine: 0,
        shore: 1,
        cameo: true,
    });
    assert.equal(encodeTrip(first), '1,0,1,0,0');
    assert.equal(encodeTrip(second), '0,1,0,1,1');
});

test('current trip storage round-trips distinct slots without the retired pier', () => {
    const trip = { ferry: 8, bird: 3, marine: 1, shore: 5, cameo: true };
    assert.equal(encodeTrip(trip), '8,3,1,5,1');
    assert.deepEqual(decodeTrip(encodeTrip(trip)), trip);
    assert.deepEqual(decodeTrip(null), {});
});
