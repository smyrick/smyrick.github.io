import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw } from '../src/passage/crossing-draw.js';
import { crossingOdds, crossingRarity } from '../src/passage/crossing-odds.js';

test('rarity uses strict boundaries before rounding, with the cameo taking priority', () => {
    assert.equal(crossingRarity(1 / 800, false), 'ordinary');
    assert.equal(crossingRarity(1 / 800.1, false), 'rare');
    assert.equal(crossingRarity(1 / 2000, false), 'rare');
    assert.equal(crossingRarity(1 / 2000.1, false), 'exceptional');
    assert.equal(crossingRarity(1 / 5000, true), 'cameo');
});

test('a bird seen twice contributes to the crossing odds once', () => {
    const draws = [0.1, 0.5, 0.25, 0.0625].map((chance) => ({
        chance: () => chance,
    }));
    const trip = [0, 0, 0, 0, 0];
    const odds = crossingOdds(draws, trip, 1 / 101);
    assert.equal(odds.wildlife, 1 / 128);
    assert.equal(odds.full, (0.1 / 128) * (100 / 101));
    assert.equal(odds.rarity, 'rare');
    assert.equal(odds.title, 'A rare crossing!');
});

test('the single log estimate includes the ferry and the lighthouse draw', () => {
    const draws = [
        [17, 15, 14, 12, 9, 10, 8, 6, 5, 4],
        [54, 16, 30, 19],
        [32, 54, 14],
        [13, 19, 6, 5, 14, 3, 11, 10, 15, 4],
    ].map(crossingDraw);
    const sightings = [7, 1, 0, 0]; // Salish, eagle, orcas, fox
    const regular = crossingOdds(draws, [...sightings, 0], 1 / 101);
    const cameo = crossingOdds(draws, [...sightings, 1], 1 / 101);
    assert.equal(Math.round(1 / regular.wildlife), 123);
    assert.equal(Math.round(1 / regular.full), 1943);
    assert.equal(Math.round(1 / cameo.full), 194293);
    assert.equal(cameo.wildlife, regular.wildlife);
    assert.equal(cameo.rarity, 'cameo');
});
