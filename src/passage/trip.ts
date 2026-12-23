import type { Draws } from './crossing-draw.ts';
import { slots } from './crossing-subjects.ts';

type Picks = Record<keyof Draws, number>;
export type Trip = Readonly<Picks & { cameo: boolean }>;

export function drawTrip(draws: Draws, last: Partial<Trip>, cameoRate: number): Trip {
    const cameo = !last.cameo && Math.random() < cameoRate;
    const picks = {} as Picks;
    for (const slot of slots) picks[slot] = draws[slot].pick(last[slot]);
    return { ...picks, cameo };
}
