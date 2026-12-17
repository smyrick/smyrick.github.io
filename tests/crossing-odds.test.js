import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingOdds, crossingRarity } from '../src/passage/crossing-odds.js';

test('rarity uses strict boundaries before rounding, with the cameo taking priority', () => {
    assert.equal(crossingRarity(1 / 800, false), 'ordinary');
    assert.equal(crossingRarity(1 / 800.1, false), 'rare');
    assert.equal(crossingRarity(1 / 2000, false), 'rare');
    assert.equal(crossingRarity(1 / 2000.1, false), 'exceptional');
    assert.equal(crossingRarity(1 / 5000, true), 'cameo');
});

test('all four habitats contribute to the full crossing before classification', () => {
    const draws = [0.1, 0.5, 0.5, 0.25, 0.125].map((chance) => ({
        chance: () => chance,
    }));
    const trip = [0, 0, 0, 0, 0, 0];
    const odds = crossingOdds(draws, trip, 1 / 101);
    assert.equal(odds.wildlife, 1 / 128);
    assert.equal(odds.full, (0.1 / 128) * (100 / 101));
    assert.equal(odds.rarity, 'rare');
    assert.equal(odds.title, 'A rare crossing!');
});
