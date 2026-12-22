import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw } from '../src/passage/crossing-draw.ts';
import {
    createCrossingOdds,
    crossingRarity,
} from '../src/passage/crossing-odds.ts';

const draws = [
    [17, 15, 14, 12, 9, 10, 8, 6, 5, 4],
    [54, 16, 30, 19],
    [32, 54, 14],
    [13, 19, 6, 5, 14, 3, 11, 10, 15, 4],
].map(crossingDraw);
const oddsFor = createCrossingOdds(draws, 1 / 101);

test('percentile thresholds apply before rounding, with the cameo taking priority', () => {
    assert.equal(crossingRarity(89.99, false), 'ordinary');
    assert.equal(crossingRarity(90, false), 'rare');
    assert.equal(crossingRarity(97.99, false), 'rare');
    assert.equal(crossingRarity(98, false), 'exceptional');
    assert.equal(crossingRarity(99, true), 'cameo');
});

test('four uniform draws are all ordinary despite 1 in 256 exact odds', () => {
    const uniform = crossingDraw([1, 1, 1, 1]);
    const odds = createCrossingOdds(Array(4).fill(uniform), 0);
    for (const trip of combinations(Array(4).fill(uniform))) {
        const result = odds([...trip, 0]);
        assert.equal(result.full, 1 / 256);
        assert.equal(result.percentile, 0);
        assert.equal(result.rarity, 'ordinary');
    }
});

test('a bird seen twice contributes to the crossing odds once', () => {
    const groups = [10, 2, 4, 16].map((n) => crossingDraw(Array(n).fill(1)));
    const odds = createCrossingOdds(groups, 1 / 101)([0, 0, 0, 0, 0]);
    assert.equal(odds.wildlife, 1 / 128);
    assert.equal(odds.full, (0.1 / 128) * (100 / 101));
    assert.equal(odds.rarity, 'ordinary');
    assert.equal(odds.title, 'Nice catch!');
});

test('the cameo changes the exact odds and title but leaves the four picks tied', () => {
    const sightings = [7, 1, 0, 0]; // Salish, eagle, orcas, fox
    const regular = oddsFor([...sightings, 0]);
    const cameo = oddsFor([...sightings, 1]);
    assert.equal(Math.round(1 / regular.wildlife), 123);
    assert.equal(Math.round(1 / regular.full), 1943);
    assert.equal(Math.round(1 / cameo.full), 194293);
    assert.equal(cameo.wildlife, regular.wildlife);
    assert.equal(cameo.percentile, regular.percentile);
    assert.equal(regular.rarity, 'ordinary');
    assert.equal(cameo.rarity, 'cameo');
    assert.equal(cameo.title, 'You found us!');
});

test('the displayed percentile stays below the next tier at each cutoff', () => {
    const ordinary = oddsFor([6, 1, 2, 8, 0]);
    assert.equal(ordinary.rarity, 'ordinary');
    assert.equal(ordinary.description, 'Rarer than 89.98% of crossings.');
    const rare = oddsFor([6, 3, 2, 2, 0]);
    assert.equal(rare.rarity, 'rare');
    assert.equal(rare.description, 'Rarer than 97.99% of crossings.');
});

test('equal frequencies across different slots get the same percentile', () => {
    const first = oddsFor([1, 0, 1, 3, 0]);
    const second = oddsFor([8, 0, 1, 8, 0]);
    assert.equal(first.percentile, second.percentile);
});

test('rare and exceptional crossings have distinct descriptions', () => {
    assert.equal(oddsFor([7, 3, 1, 2, 0]).title, 'A rare crossing!');
    assert.equal(
        oddsFor([9, 1, 2, 5, 0]).description,
        'Among the rarest 0.1% of crossings.'
    );
});

function combinations(groups: typeof draws) {
    return groups.reduce<number[][]>(
        (trips, group) =>
            trips.flatMap((trip) => group.rates.map((_, i) => [...trip, i])),
        [[]]
    );
}

test('tier shares reflect the probability of each trip across all 2,400 outcomes', () => {
    const totals = { ordinary: 0, rare: 0, exceptional: 0, cameo: 0 };
    const trips = combinations(draws);
    assert.equal(trips.length, 1200);
    for (const trip of trips) {
        for (const flag of [0, 1]) {
            const { rarity, full } = oddsFor([...trip, flag]);
            totals[rarity] += full;
        }
    }
    assert.equal(totals.ordinary.toFixed(5), '0.89128');
    assert.equal(totals.rare.toFixed(5), '0.07911');
    assert.equal(totals.exceptional.toFixed(5), '0.01971');
    assert.equal(totals.cameo.toFixed(5), '0.00990');
});
