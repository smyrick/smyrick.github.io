import type { Trip } from './trip.ts';

// Reserve the old shore heron's index so other saved animals keep their IDs.
const retiredShore = 1;

// Old visits may include a retired pier bird between the shore and cameo.
export function decodeTrip(value: string | null): Partial<Trip> {
    if (!value) return {};
    const parts = value.split(',');
    if (parts.length !== 5 && parts.length !== 6) return {};
    const [ferry, bird, marine, savedShore] = parts.map(Number);
    const trip = { ferry, bird, marine, cameo: parts.at(-1) === '1' };
    if (savedShore === retiredShore) return trip;
    const shore = savedShore > retiredShore ? savedShore - 1 : savedShore;
    return { ...trip, shore };
}

export function encodeTrip({ ferry, bird, marine, shore, cameo }: Trip) {
    const savedShore = shore >= retiredShore ? shore + 1 : shore;
    return [ferry, bird, marine, savedShore, Number(cameo)].join(',');
}
