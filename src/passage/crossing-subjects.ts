import { birds } from './birds.ts';
import { crossingDraw } from './crossing-draw.ts';
import { fleet } from './fleet.ts';
import { Shore } from './shore.ts';

// Entry order is part of the saved trip format. The picker uses a shorter
// label where the name in the log would be too long.
const marine = [
    { id: 'orcas', name: 'Orca pair', label: 'Orcas', weight: 32 },
    { id: 'seals', name: 'Harbor seals', label: 'Harbor seals', weight: 54 },
    { id: 'humpback', name: 'Humpback whale', label: 'Humpback', weight: 14 },
] as const;

function group<T extends { id: string; name: string; label?: string; weight: number; place: string }>(
    entries: readonly T[]
) {
    const ids: T['id'][] = entries.map((entry) => entry.id);
    return {
        entries,
        ids,
        labels: entries.map((entry) => entry.label ?? entry.name),
        draw: crossingDraw(entries.map((entry) => entry.weight)),
    };
}

export const collections = {
    ferry: group(
        fleet.map(([label, place, weight, code]) => ({
            id: label.toLowerCase(),
            name: 'M/V ' + label,
            label,
            place,
            weight,
            code,
        }))
    ),
    bird: group(birds),
    marine: group(marine.map((entry) => ({ ...entry, place: 'At sea' }))),
    shore: group(Shore.wildlife),
};

export const draws = {
    ferry: collections.ferry.draw,
    bird: collections.bird.draw,
    marine: collections.marine.draw,
    shore: collections.shore.draw,
};
