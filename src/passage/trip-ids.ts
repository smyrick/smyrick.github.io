import { draws, slots } from './crossing-subjects.ts';
import type { Trip } from './trip.ts';

type Picks = Partial<Record<keyof Trip, unknown>>;
type Registry = Record<keyof typeof draws, { ids: readonly string[] }>;

// Scene choices and saved IDs both resolve against the current draw order.
export function resolvePicks(picks: Picks, registry: Registry = draws): Partial<Trip> {
    const indices: Partial<Record<keyof typeof draws, number>> = {};
    for (const slot of slots) {
        const id = picks[slot];
        if (typeof id !== 'string') continue;
        const index = registry[slot].ids.indexOf(id);
        if (index >= 0) indices[slot] = index;
    }
    return typeof picks.cameo === 'boolean' ? { ...indices, cameo: picks.cameo } : indices;
}

// Only for reading old saves. This order is independent of the current draws.
const legacy = {
    ferry: [
        'tacoma',
        'wenatchee',
        'puyallup',
        'chimacum',
        'suquamish',
        'tokitae',
        'samish',
        'salish',
        'kennewick',
        'chetzemoka',
    ],
    bird: ['gulls', 'eagle', 'geese', 'heron'],
    marine: ['orcas', 'seals', 'humpback'],
    shore: ['fox', undefined, 'bear', 'puffin', 'otter', 'owl', 'raccoon', 'jay', 'deer', 'marmot'],
} as const;

// Some saves include a separate pier bird before the final cameo flag.
function legacyPicks(value: string) {
    const parts = value.split(',').map(Number);
    const [ferry, bird, marine, shore] = parts;
    return {
        ferry: legacy.ferry[ferry],
        bird: legacy.bird[bird],
        marine: legacy.marine[marine],
        shore: legacy.shore[shore],
        cameo: parts.at(-1) === 1,
    };
}

export function decodeTrip(value: string | null): Partial<Trip> {
    if (!value) return {};
    if (/^\d+,\d+,\d+,\d+,(?:\d+,)?[01]$/.test(value)) return resolvePicks(legacyPicks(value));
    let picks: unknown;
    try {
        picks = JSON.parse(value);
    } catch {
        return {};
    }
    if (!picks || typeof picks !== 'object' || Array.isArray(picks)) return {};
    return resolvePicks(picks);
}
