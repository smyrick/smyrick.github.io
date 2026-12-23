import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw } from '../src/passage/crossing-draw.ts';
import { draws, slots } from '../src/passage/crossing-subjects.ts';
import { drawWeights, cameoRate } from '../src/passage/draw-config.ts';
import { decodeTrip, resolvePicks } from '../src/passage/trip-ids.ts';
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

test('each draw skips its last choice and a cameo cannot immediately repeat', () => {
    // Two choices force the opposite pick. Only a previous cameo can skip a guaranteed one.
    const draw = crossingDraw([1, 1]);
    const draws = { ferry: draw, bird: draw, marine: draw, shore: draw };
    const previous = { ferry: 0, bird: 1, marine: 0, shore: 1, cameo: true };
    const first = drawTrip(draws, previous, 1);
    const second = drawTrip(draws, first, 1);
    assert.deepEqual(first, {
        ferry: 1,
        bird: 0,
        marine: 1,
        shore: 0,
        cameo: false,
    });
    assert.deepEqual(second, previous);
});

const picks = {
    cameo: true,
    shore: 'owl',
    marine: 'seals',
    bird: 'heron',
    ferry: 'kennewick',
};

test('saved IDs resolve by slot, regardless of field or draw order', () => {
    const trip = decodeTrip(JSON.stringify(picks));
    for (const slot of slots)
        assert.equal(draws[slot].ids[trip[slot]!], picks[slot]);
    assert.equal(trip.cameo, true);
    const changed = {
        ferry: { ids: ['kennewick', 'tacoma'] },
        bird: { ids: ['eagle', 'heron'] },
        marine: { ids: ['orcas', 'humpback', 'seals'] },
        shore: { ids: ['fox', 'otter'] },
    };
    assert.deepEqual(resolvePicks(picks, changed), {
        ferry: 0,
        bird: 1,
        marine: 2,
        cameo: true,
    });
});

test('missing, removed and invalid picks do not discard the rest of the trip', () => {
    const saved = {
        shore: 'heron',
        bird: 'eagle',
        ferry: 0,
        pier: 'gulls',
        cameo: 'false',
    };
    assert.deepEqual(decodeTrip(JSON.stringify(saved)), {
        bird: draws.bird.ids.indexOf('eagle'),
    });
    assert.deepEqual(decodeTrip('{"cameo":false}'), { cameo: false });
    for (const value of [null, '', '{', 'null', '5', '[]', '0,1,2'])
        assert.deepEqual(decodeTrip(value), {});
});

test('both legacy formats resolve the original IDs and ignore the retired pier', () => {
    assert.deepEqual(decodeTrip('8,3,1,5,1'), resolvePicks(picks));
    assert.deepEqual(decodeTrip('8,3,1,5,0,1'), resolvePicks(picks));
    assert.deepEqual(
        decodeTrip('8,3,1,5,1,0'),
        resolvePicks({ ...picks, cameo: false })
    );
});

test('a retired shore heron leaves the saved sky bird and other picks intact', () => {
    const previous = resolvePicks({
        ferry: 'salish',
        bird: 'eagle',
        marine: 'humpback',
        cameo: true,
    });
    assert.deepEqual(decodeTrip('7,1,2,1,1'), previous);
    assert.deepEqual(decodeTrip('7,1,2,1,0,1'), previous);
});

test('each legacy shore position resolves to the original animal', () => {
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
    for (const [index, id] of saved.entries()) {
        const trip = decodeTrip('0,1,2,' + index + ',0');
        const current = draws.shore.ids.findIndex((name) => name === id);
        assert.equal(trip.shore, current < 0 ? undefined : current);
    }
});
