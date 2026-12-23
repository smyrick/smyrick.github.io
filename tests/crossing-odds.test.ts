import assert from 'node:assert/strict';
import test from 'node:test';
import { crossingDraw, type Draws } from '../src/passage/crossing-draw.ts';
import {
    createCrossingOdds,
    crossingRarity,
} from '../src/passage/crossing-odds.ts';
import { draws, slots } from '../src/passage/crossing-subjects.ts';
import { cameoRate } from '../src/passage/draw-config.ts';
import type { Trip } from '../src/passage/trip.ts';

const initial = { ferry: 0, bird: 0, marine: 0, shore: 0, cameo: false };
const oddsFor = createCrossingOdds(draws, cameoRate);

test('percentile thresholds apply before rounding, with the cameo taking priority', () => {
    assert.equal(crossingRarity(89.99, false), 'ordinary');
    assert.equal(crossingRarity(90, false), 'rare');
    assert.equal(crossingRarity(97.99, false), 'rare');
    assert.equal(crossingRarity(98, false), 'exceptional');
    assert.equal(crossingRarity(99, true), 'cameo');
});

test('four uniform draws are all ordinary despite 1 in 256 exact odds', () => {
    const uniform = crossingDraw([1, 1, 1, 1]);
    const groups = {
        ferry: uniform,
        bird: uniform,
        marine: uniform,
        shore: uniform,
    };
    const odds = createCrossingOdds(groups, 0);
    for (const trip of combinations(groups)) {
        const result = odds(trip);
        assert.equal(result.full, 1 / 256);
        assert.equal(result.percentile, 0);
        assert.equal(result.rarity, 'ordinary');
    }
});

test('a bird seen twice contributes to the crossing odds once', () => {
    const uniform = (n: number) => crossingDraw(Array(n).fill(1));
    const groups = {
        ferry: uniform(10),
        bird: uniform(2),
        marine: uniform(4),
        shore: uniform(16),
    };
    const odds = createCrossingOdds(groups, cameoRate)(initial);
    assert.equal(createCrossingOdds(groups, 0)(initial).full, 1 / 1280);
    assert.equal(odds.full, (0.1 / 128) * (100 / 101));
    assert.equal(odds.rarity, 'ordinary');
    assert.equal(odds.title, 'Nice catch!');
});

test('the cameo changes the exact odds and title but leaves the four picks tied', () => {
    const sightings = { ...initial, ferry: 7, bird: 1 }; // Salish, eagle, orcas, fox
    const regular = oddsFor(sightings);
    const cameo = oddsFor({ ...sightings, cameo: true });
    const combined = createCrossingOdds(draws, 0)(sightings).full;
    assert.equal(regular.full, combined * (100 / 101));
    assert.equal(cameo.full, combined * (1 / 101));
    assert.equal(Math.round(1 / regular.full), 1611);
    assert.equal(Math.round(1 / cameo.full), 161057);
    assert.equal(regular.full / cameo.full, 100);
    assert.equal(cameo.percentile, regular.percentile);
    assert.equal(regular.rarity, 'ordinary');
    assert.equal(cameo.rarity, 'cameo');
    assert.equal(cameo.title, 'You found us!');
});

test('the displayed percentile stays below the next tier at each cutoff', () => {
    const ordinary = oddsFor({
        ferry: 0,
        bird: 1,
        marine: 1,
        shore: 4,
        cameo: false,
    });
    assert.equal(ordinary.rarity, 'ordinary');
    assert.equal(ordinary.description, 'Rarer than 89.96% of crossings.');
    const rare = oddsFor({
        ferry: 4,
        bird: 3,
        marine: 2,
        shore: 2,
        cameo: false,
    });
    assert.equal(rare.rarity, 'rare');
    assert.equal(rare.description, 'Rarer than 97.98% of crossings.');
});

test('equal frequencies across different slots get the same percentile', () => {
    const matching = crossingDraw([1, 2, 3]);
    const odds = createCrossingOdds(
        { ...draws, ferry: matching, shore: matching },
        cameoRate
    );
    const first = odds({ ...initial, ferry: 1, shore: 2 });
    const second = odds({ ...initial, ferry: 2, shore: 1 });
    assert.equal(first.percentile, second.percentile);
    assert.equal(first.full, second.full);
});

test('rare and exceptional crossings have distinct descriptions', () => {
    assert.equal(
        oddsFor({ ferry: 7, bird: 3, marine: 1, shore: 1, cameo: false }).title,
        'A rare crossing!'
    );
    assert.equal(
        oddsFor({ ferry: 9, bird: 1, marine: 2, shore: 4, cameo: false })
            .description,
        'Among the rarest 0.1% of crossings.'
    );
});

function combinations(groups: Draws) {
    return slots.reduce<Trip[]>(
        (trips, slot) =>
            trips.flatMap((trip) =>
                groups[slot].rates.map((_, i) => ({ ...trip, [slot]: i }))
            ),
        [initial]
    );
}

test('every exact match uses each independent draw once', () => {
    for (const trip of combinations(draws)) {
        const chance = slots.reduce((product, slot) => {
            const { rates } = draws[slot];
            return (
                product * (rates[trip[slot]] / rates.reduce((a, b) => a + b))
            );
        }, 1);
        const regular = oddsFor(trip).full;
        const cameo = oddsFor({ ...trip, cameo: true }).full;
        assert.ok(
            Math.abs(regular + cameo - chance) <= 4 * Number.EPSILON * chance
        );
    }
});

test('tier shares reflect the probability of each trip across all 2,160 outcomes', () => {
    const totals = { ordinary: 0, rare: 0, exceptional: 0, cameo: 0 };
    const trips = combinations(draws);
    assert.equal(trips.length, 1080);
    for (const trip of trips) {
        for (const cameo of [false, true]) {
            const { rarity, full } = oddsFor({ ...trip, cameo });
            totals[rarity] += full;
        }
    }
    assert.equal(totals.ordinary.toFixed(5), '0.89118');
    assert.equal(totals.rare.toFixed(5), '0.07913');
    assert.equal(totals.exceptional.toFixed(5), '0.01979');
    assert.equal(totals.cameo.toFixed(5), '0.00990');
});
