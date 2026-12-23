import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw } from '../src/passage/crossing-draw.ts';
import { draws, slots } from '../src/passage/crossing-subjects.ts';
import { drawWeights, cameoRate } from '../src/passage/draw-config.ts';
import { decodeTrip, encodeTrip } from '../src/passage/saved-trip.ts';
import { drawTrip } from '../src/passage/trip.ts';

test('every subject has one positive weight in its own draw', () => {
    assert.deepEqual(slots, ['ferry', 'bird', 'marine', 'shore']);
    assert.deepEqual(Object.keys(drawWeights).sort(), [...slots].sort());
    const subjects = slots.flatMap<string>((slot) => draws[slot].ids);
    assert.equal(new Set(subjects).size, subjects.length);
    for (const slot of slots) {
        const draw = draws[slot];
        const { ids } = draw;
        const weights = drawWeights[slot];
        assert.deepEqual(Object.keys(weights).sort(), [...ids].sort());
        for (const weight of Object.values(weights))
            assert.ok(Number.isSafeInteger(weight) && weight > 0);
        const shares = ids.map((_, i) => parseInt(draw.label(i), 10));
        assert.equal(
            shares.reduce((a, b) => a + b),
            100
        );
    }
    assert.ok(cameoRate >= 0 && cameoRate <= 1);
});

test('each registered draw receives its own previous selection', () => {
    const last = { ferry: 8, bird: 3, marine: 1, shore: 5, cameo: true };
    const next = drawTrip(draws, last, 1);
    for (const slot of slots) {
        assert.notEqual(next[slot], last[slot]);
        assert.ok(draws[slot].entries[next[slot]]);
    }
    assert.equal(next.cameo, false);
});

test('saved crossings skip the last subjects and cameo across the retired pier slot', () => {
    // Two choices force the opposite pick. Only a previous cameo can skip a guaranteed one.
    const draw = crossingDraw([1, 1]);
    const draws = { ferry: draw, bird: draw, marine: draw, shore: draw };
    const first = drawTrip(draws, decodeTrip('0,1,0,2,0,1'), 1);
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
    assert.equal(encodeTrip(second), '0,1,0,2,1');
});

test('a retired shore heron leaves the saved sky bird and other picks intact', () => {
    const previous = { ferry: 7, bird: 1, marine: 2, cameo: true };
    assert.deepEqual(decodeTrip('7,1,2,1,1'), previous);
    assert.deepEqual(decodeTrip('7,1,2,1,0,1'), previous);
});

test('each remaining animal keeps its original shore index in storage', () => {
    const saved = [
        'fox',
        'heron',
        'bear',
        'puffin',
        'otter',
        'owl',
        'raccoon',
        'jay',
        'deer',
        'marmot',
    ];
    assert.deepEqual(
        draws.shore.ids,
        saved.filter((id) => id !== 'heron')
    );
    for (const [shore, id] of draws.shore.ids.entries()) {
        const value = '0,1,2,' + saved.indexOf(id) + ',0';
        const trip = { ferry: 0, bird: 1, marine: 2, shore, cameo: false };
        assert.equal(encodeTrip(trip), value);
        assert.deepEqual(decodeTrip(value), trip);
    }
});

test('current trip storage round-trips distinct slots without the retired pier', () => {
    const trip = { ferry: 8, bird: 3, marine: 1, shore: 4, cameo: true };
    assert.equal(encodeTrip(trip), '8,3,1,5,1');
    assert.deepEqual(decodeTrip(encodeTrip(trip)), trip);
    assert.deepEqual(decodeTrip(null), {});
});
