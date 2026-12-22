// The cameo stays last, even in saved trips with a retired pier slot before it.
export function drawTrip(
    draws: readonly ReturnType<typeof crossingDraw>[],
    last: readonly number[],
    cameoRate: number
) {
    const previous = last.slice(0, -1);
    const cameo = last.at(-1) !== 1 && Math.random() < cameoRate;
    return [...draws.map((draw, i) => draw.pick(previous[i])), Number(cameo)];
}

// After i, the chance of j is w[j] / (total - w[i]). The long-run frequency
// of i is proportional to w[i] * (total - w[i]), making i → j and j → i
// equally frequent. Start with those same odds when there's no history.
export function crossingDraw(weights: readonly number[]) {
    const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
    const total = sum(weights);
    const rates = weights.map((weight) => weight * (total - weight));
    const scale = sum(rates);
    // Distribute the leftover points by largest remainder so the labels total 100%.
    const shares = rates.map((rate) => (100 * rate) / scale);
    const labels = shares.map(Math.floor);
    const remainder = (i: number) => shares[i] - labels[i];
    const order = shares.map((_, i) => i).sort((a, b) => remainder(b) - remainder(a));
    for (const i of order.slice(0, 100 - sum(labels))) labels[i]++;
    return {
        rates: Object.freeze(rates),
        chance: (index: number) => rates[index] / scale,
        label: (index: number) => labels[index] + '%',
        pick(previous: number) {
            const skip = Number.isInteger(previous) && weights[previous] ? previous : -1;
            const pool = skip === -1 ? rates : weights;
            let roll = Math.random() * (skip === -1 ? scale : total - weights[skip]);
            for (let i = 0; i < pool.length; i++) {
                if (i === skip) continue;
                roll -= pool[i];
                if (roll < 0) return i;
            }
            throw new Error('A crossing draw needs a positive weight outside the previous pick.');
        },
    };
}
