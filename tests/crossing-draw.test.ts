import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw, drawTrip } from '../src/passage/crossing-draw.ts';

test('saved crossings skip the last subjects and cameo across the retired pier slot', () => {
    // Two choices force the opposite pick. A guaranteed cameo can only be skipped by a previous cameo.
    const draws = Array.from({ length: 4 }, () => crossingDraw([1, 1]));
    assert.deepEqual(drawTrip(draws, [0, 1, 0, 1, 0, 1], 1), [1, 0, 1, 0, 0]);
    assert.deepEqual(drawTrip(draws, [1, 0, 1, 0, 1, 0], 1), [0, 1, 0, 1, 1]);
});
