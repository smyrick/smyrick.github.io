import { birds } from './birds.ts';
import { crossingDraw, type Draws } from './crossing-draw.ts';
import { drawWeights } from './draw-config.ts';
import { fleet } from './fleet.ts';
import { shoreAnimals } from './shore-animals.ts';

// Entry order is part of the saved trip format. The picker uses a shorter
// label where the name in the log would be too long.
const marine = [
    { id: 'orcas', name: 'Orca pair', label: 'Orcas' },
    { id: 'seals', name: 'Harbor seals', label: 'Harbor seals' },
    { id: 'humpback', name: 'Humpback whale', label: 'Humpback' },
] as const;

function draw<T extends { id: string; name: string; label?: string }>(
    title: string,
    entries: readonly T[],
    weights: Record<T['id'], number>
) {
    const ids: T['id'][] = entries.map((entry) => entry.id);
    return {
        title,
        entries,
        ids,
        labels: entries.map((entry) => entry.label ?? entry.name),
        ...crossingDraw(ids.map((id) => weights[id])),
    };
}

export const draws = {
    ferry: draw('Ferry', fleet, drawWeights.ferry),
    bird: draw('Sky & pier', birds, drawWeights.bird),
    marine: draw('At sea', marine, drawWeights.marine),
    shore: draw('On shore', shoreAnimals, drawWeights.shore),
} satisfies Draws;

export const slots = Object.keys(draws) as (keyof Draws)[];
