import type { Crossing } from './crossing.ts';
import type { crossingView } from './crossing-view.ts';

// The same frame drives neighboring stops while both are visible.
export interface Frame extends Pick<Crossing, 'bird' | 'marine' | 'shore' | 'cameo'> {
    view: ReturnType<typeof crossingView> & { bioBottom: number; fullHeight: number };
    time: number;
    motionTime: number;
    lighting: number;
    dusk: number;
}

export type Observer = Crossing['observe'];
