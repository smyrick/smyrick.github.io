import type { ScenePatch } from './scene-options.ts';
import { collections, draws } from './crossing-subjects.ts';
import { observeCrossing } from './crossing-analytics.ts';
import { drawTrip } from './crossing-draw.ts';
import { createCrossingOdds } from './crossing-odds.ts';
import { readSetting, remember } from './preferences.ts';
import { decodeTrip, encodeTrip } from './saved-trip.ts';
import { slots, type Trip } from './trip.ts';

type Source = 'reroll' | 'shared' | 'random';
const cameoRate = 0.01;
// Every sighting is followed by one ineligible trip.
const crossingOdds = createCrossingOdds(draws, cameoRate / (1 + cameoRate));

function selectSubjects(patch: ScenePatch, current: Trip): Trip {
    const next = { ...current, cameo: patch.cameo ?? current.cameo };
    for (const slot of slots) {
        const id = patch[slot];
        if (id === undefined) continue;
        const ids: readonly string[] = collections[slot].ids;
        next[slot] = ids.indexOf(id);
    }
    return next;
}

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
        this.bird = collections.bird.entries[trip.bird];
        this.marine = collections.marine.ids[trip.marine];
        this.shore = collections.shore.entries[trip.shore];
        this.cameo = trip.cameo;
        this.picks = {
            ferry: collections.ferry.ids[trip.ferry],
            bird: this.bird.id,
            marine: this.marine,
            shore: this.shore.id,
            cameo: this.cameo,
        };
        this.observe = source && observeCrossing(this.picks, source, this.odds);
    }

    static draw(source: Source, patch: ScenePatch = {}, previous?: Crossing) {
        const last = previous?.trip ?? decodeTrip(readSetting('trip'));
        const trip = selectSubjects(patch, drawTrip(draws, last, cameoRate));
        const crossing = new Crossing(trip, source);
        remember('trip', encodeTrip(trip));
        return crossing;
    }

    // Manual edits end observation. Time and sound changes keep the current draw.
    withSubjects(patch: ScenePatch) {
        const next = selectSubjects(patch, this.trip);
        if (next.cameo === this.cameo && slots.every((slot) => next[slot] === this.trip[slot])) return this;
        return new Crossing(next);
    }
}
