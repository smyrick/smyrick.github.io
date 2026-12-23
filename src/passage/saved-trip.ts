import type { Trip } from './trip.ts';

// Old visits may include a retired pier bird between the shore and cameo.
export function decodeTrip(value: string | null): Partial<Trip> {
    if (!value) return {};
    const parts = value.split(',');
    if (parts.length !== 5 && parts.length !== 6) return {};
    const [ferry, bird, marine, shore] = parts.map(Number);
    return { ferry, bird, marine, shore, cameo: parts.at(-1) === '1' };
}

export function encodeTrip({ ferry, bird, marine, shore, cameo }: Trip) {
    return [ferry, bird, marine, shore, Number(cameo)].join(',');
}
