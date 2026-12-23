import type { crossingDraw } from './crossing-draw.ts';
import { slots, type Trip } from './trip.ts';

type Draws = Record<(typeof slots)[number], ReturnType<typeof crossingDraw>>;

// All combinations share a denominator. Multiply the integer rates before
// normalizing so equally likely combinations stay tied across different slots.
function rankCombinations(draws: Draws) {
    let weights = [1];
    for (const slot of slots) {
        const { rates } = draws[slot];
        weights = weights.flatMap((weight) => rates.map((rate) => weight * rate));
    }
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const ranks = new Map<number, number>();
    let moreCommon = 0;
    for (const weight of weights.sort((a, b) => b - a)) {
        // Count the probability of strictly more common draws. A tie shares
        // the rank of its first entry, even when it spans a tier boundary.
        if (!ranks.has(weight)) ranks.set(weight, (moreCommon / total) * 100);
        moreCommon += weight;
    }
    return ranks;
}

export function crossingRarity(percentile: number, cameo: boolean): keyof typeof titles {
    if (cameo) return 'cameo';
    if (percentile >= 98) return 'exceptional';
    if (percentile >= 90) return 'rare';
    return 'ordinary';
}

const titles = {
    cameo: 'You found us!',
    exceptional: 'An exceptionally rare find!',
    rare: 'A rare crossing!',
    ordinary: 'Nice catch!',
};

function comparison(percentile: number, rarity: keyof typeof titles, cameoFrequency: number) {
    if (rarity === 'cameo')
        return 'We appear on about ' + Math.round(cameoFrequency * 100) + '% of crossings.';
    if (percentile < 10) return 'One of our most common crossings.';
    if (percentile > 99.9) return 'Among the rarest 0.1% of crossings.';
    // Keep the displayed percentage on the same side of the tier boundary.
    const rounded = Number(percentile.toFixed(1));
    const display = crossingRarity(rounded, false) === rarity ? rounded : percentile.toFixed(2);
    return 'Rarer than ' + display + '% of crossings.';
}

// Build the distribution once for the whole fleet. The independent cameo
// changes the exact odds and title, but never the four-subject rank.
export function createCrossingOdds(draws: Draws, cameoRate: number) {
    // Each sighting adds one ineligible trip to the wait for the next cameo.
    const cameoFrequency = cameoRate / (1 + cameoRate);
    const ranks = rankCombinations(draws);
    return (trip: Trip) => {
        const weight = slots.reduce((product, slot) => product * draws[slot].rates[trip[slot]], 1);
        const percentile = ranks.get(weight);
        if (percentile === undefined) throw new Error('Trip contains an unknown subject');
        const { cameo } = trip;
        const ferry = draws.ferry.chance(trip.ferry);
        const wildlife =
            draws.bird.chance(trip.bird) * draws.marine.chance(trip.marine) * draws.shore.chance(trip.shore);
        const full = ferry * wildlife * (cameo ? cameoFrequency : 1 - cameoFrequency);
        const rarity = crossingRarity(percentile, cameo);
        const description = comparison(percentile, rarity, cameoFrequency);
        return { wildlife, full, percentile, rarity, title: titles[rarity], description };
    };
}
