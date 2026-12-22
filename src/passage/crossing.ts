import { sceneOptions, type ScenePatch } from './scene-options.ts';
import { fleet } from './fleet.ts';
import { birds } from './birds.ts';
import { observeCrossing } from './crossing-analytics.ts';
import { crossingDraw, drawTrip } from './crossing-draw.ts';
import { createCrossingOdds } from './crossing-odds.ts';
import { Shore } from './shore.ts';

import { readSetting, remember } from './preferences.ts';

type Source = 'reroll' | 'shared' | 'random';
const swimmers: [string, number][] = [
    ['Orca pair', 32],
    ['Harbor seals', 54],
    ['Humpback whale', 14],
];

const { subjects, options } = sceneOptions;
// Keep the illustrated groups in trip order. The ledge is a separate bonus.
const collections = [
    fleet.map(([name, kind, weight]) => ({ name: 'M/V ' + name, place: kind, weight })),
    birds,
    swimmers.map(([name, weight]) => ({ name, place: 'At sea', weight })),
    Shore.wildlife,
];
const draws = collections.map((group) => crossingDraw(group.map((entry) => entry.weight)));
const cameoRate = 0.01;
// Every sighting is followed by one ineligible trip.
const crossingOdds = createCrossingOdds(draws, cameoRate / (1 + cameoRate));

export const manifest = { collections, subjects, fleet, draws };
function selectedSubjects(trip: number[]) {
    const [ferry, bird, marine, shore, cameo] = trip;
    return {
        ferry: options.ferry[ferry],
        bird: options.bird[bird],
        marine: options.marine[marine],
        shore: options.shore[shore],
        cameo: options.cameo[cameo],
    };
}
function selectSubjects(patch: ScenePatch, current: number[]) {
    return subjects.map((key, i) => {
        const choices: readonly unknown[] = options[key];
        return Object.hasOwn(patch, key) ? choices.indexOf(patch[key]) : current[i];
    });
}

export class Crossing {
    readonly trip: number[];
    readonly odds: ReturnType<typeof crossingOdds>;
    readonly picks: ReturnType<typeof selectedSubjects>;
    readonly bird;
    readonly marine;
    readonly shore;
    readonly cameo;
    readonly observe;

    private constructor(trip: number[], source?: Source) {
        this.trip = trip;
        this.odds = crossingOdds(trip);
        this.picks = selectedSubjects(trip);
        this.bird = birds[trip[1]];
        this.marine = this.picks.marine;
        this.shore = Shore.wildlife[trip[3]];
        this.cameo = this.picks.cameo;
        this.observe = source && observeCrossing(this.picks, source, this.odds);
    }

    static draw(source: Source, patch: ScenePatch = {}, previous?: Crossing) {
        const last = previous?.trip ?? readSetting('trip')?.split(',').map(Number) ?? [];
        const trip = selectSubjects(patch, drawTrip(draws, last, cameoRate));
        const crossing = new Crossing(trip, source);
        remember('trip', trip.join(','));
        return crossing;
    }

    // Manual edits end observation. Time and sound changes keep the current draw.
    withSubjects(patch: ScenePatch) {
        const next = selectSubjects(patch, this.trip);
        if (next.every((value, i) => value === this.trip[i])) return this;
        return new Crossing(next);
    }
}
