import type { birds } from './birds.ts';
import type { observeCrossing } from './crossing-analytics.ts';
import type { crossingView } from './crossing-view.ts';
import type { Shore } from './shore.ts';

// The same frame drives neighboring stops while both are visible.
export interface Frame {
    view: ReturnType<typeof crossingView> & { bioBottom: number; fullHeight: number };
    time: number;
    motionTime: number;
    lighting: number;
    dusk: number;
    bird: (typeof birds)[number];
    marine: 'orcas' | 'seals' | 'humpback';
    shore: (typeof Shore.wildlife)[number];
    cameo: boolean;
}

export type Observer = ReturnType<typeof observeCrossing>;
