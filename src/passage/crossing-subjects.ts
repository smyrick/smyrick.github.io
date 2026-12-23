import { birds } from './birds.ts';
import { crossingDraw } from './crossing-draw.ts';
import { drawWeights } from './draw-config.ts';
import { fleet } from './fleet.ts';
import { wildlife } from './wildlife.ts';

// Entry order is part of the saved trip format. The picker uses a shorter
// label where the name in the log would be too long.
const marine = [
    { id: 'orcas', name: 'Orca pair', label: 'Orcas' },
    { id: 'seals', name: 'Harbor seals', label: 'Harbor seals' },
    { id: 'humpback', name: 'Humpback whale', label: 'Humpback' },
] as const;

function group<T extends { id: string; name: string; label?: string; place: string }>(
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
        draw: crossingDraw(ids.map((id) => weights[id])),
    };
}

export const collections = {
    ferry: group(
        'Ferry',
        fleet.map(({ name: label, kind, code }) => ({
            id: label.toLowerCase() as Lowercase<typeof label>,
            name: 'M/V ' + label,
            label,
            place: kind,
            code,
        })),
        drawWeights.ferry
    ),
    bird: group('Sky & pier', birds, drawWeights.bird),
    marine: group(
        'At sea',
        marine.map((entry) => ({ ...entry, place: 'At sea' })),
        drawWeights.marine
    ),
    shore: group('On shore', wildlife, drawWeights.shore),
};

export const draws = {
    ferry: collections.ferry.draw,
    bird: collections.bird.draw,
    marine: collections.marine.draw,
    shore: collections.shore.draw,
};
