import type { ScenePatch } from './scene-options.ts';
import { draws, slots } from './crossing-subjects.ts';
import { observeCrossing } from './crossing-analytics.ts';
import { createCrossingOdds } from './crossing-odds.ts';
import { cameoRate } from './draw-config.ts';
import { readSetting, remember } from './preferences.ts';
import { decodeTrip, resolvePicks } from './trip-ids.ts';
import { drawTrip, type Trip } from './trip.ts';

type Source = 'reroll' | 'shared' | 'random';
const crossingOdds = createCrossingOdds(draws, cameoRate);

export class Crossing {
    readonly trip: Trip;
    readonly odds: ReturnType<typeof crossingOdds>;
    readonly picks;
    readonly bird;
    readonly marine;
    readonly shore;
    readonly cameo;
    readonly observe;

    private constructor(trip: Trip, source?: Source) {
        this.trip = trip;
        this.odds = crossingOdds(trip);
        this.bird = draws.bird.entries[trip.bird];
        this.marine = draws.marine.ids[trip.marine];
        this.shore = draws.shore.entries[trip.shore];
        this.cameo = trip.cameo;
        this.picks = {
            ferry: draws.ferry.ids[trip.ferry],
            bird: this.bird.id,
            marine: this.marine,
            shore: this.shore.id,
            cameo: this.cameo,
        };
        this.observe = source && observeCrossing(this.picks, source, this.odds);
    }

    static draw(source: Source, patch: ScenePatch = {}, previous?: Crossing) {
        const last = previous?.trip ?? decodeTrip(readSetting('trip'));
        const trip = { ...drawTrip(draws, last, cameoRate), ...resolvePicks(patch) };
        const crossing = new Crossing(trip, source);
        remember('trip', JSON.stringify(crossing.picks));
        return crossing;
    }

    // Manual edits end observation. Time and sound changes keep the current draw.
    withSubjects(patch: ScenePatch) {
        const next = { ...this.trip, ...resolvePicks(patch) };
        if (next.cameo === this.cameo && slots.every((slot) => next[slot] === this.trip[slot])) return this;
        return new Crossing(next);
    }
}
