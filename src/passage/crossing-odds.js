// The log and analytics classify the same unrounded full-crossing probability.
export function crossingRarity(full, cameo) {
    if (cameo) return 'cameo';
    if (full < 1 / 2000) return 'exceptional';
    if (full < 1 / 800) return 'rare';
    return 'ordinary';
}

const titles = {
    cameo: 'You found us!',
    exceptional: 'An exceptionally rare find!',
    rare: 'A rare crossing!',
    ordinary: 'Nice catch!',
};

export function crossingOdds(draws, trip, cameoFrequency) {
    const [ferry, bird, marine, shore, pier] = draws.map((draw, i) => draw.chance(trip[i]));
    const wildlife = bird * marine * shore * pier;
    const cameo = trip.at(-1) === 1;
    const full = ferry * wildlife * (cameo ? cameoFrequency : 1 - cameoFrequency);
    const rarity = crossingRarity(full, cameo);
    return { wildlife, full, rarity, title: titles[rarity] };
}
