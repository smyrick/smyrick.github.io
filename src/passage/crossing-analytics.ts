import { capture } from '../scripts/analytics.ts';
import type { createCrossingOdds } from './crossing-odds.ts';

interface Subjects {
    ferry: string;
    bird: string;
    marine: string;
    shore: string;
    cameo: boolean;
}

type Odds = ReturnType<ReturnType<typeof createCrossingOdds>>;

// A repeat of the same scene shares a key, but each draw has its own ID.
function crossingKey({ ferry, bird, marine, shore, cameo }: Subjects) {
    return [ferry, bird, marine, shore, cameo].join('|');
}

// The main canvas can paint a distant subject before its stop is reached.
// Count the slot once even when the same bird returns on the pier.
export function observeCrossing(subjects: Subjects, source: string, { full, rarity, percentile }: Odds) {
    if (!window.posthog?.capture) return;
    const rendered = new Set<string>();
    const reached = new Set<string>();
    const context = {
        crossing_id: crypto.randomUUID(),
        crossing_key: crossingKey(subjects),
        source,
        rarity,
        rarity_percentile: percentile,
    };
    let reported = false;
    function reportDraw() {
        if (reported) return;
        reported = true;
        capture('crossing', { ...context, ...subjects, probability: full, one_in: Math.round(1 / full) });
    }
    return {
        rendered(slot: keyof Subjects) {
            if (document.hidden || rendered.has(slot)) return;
            rendered.add(slot);
            reportDraw();
            const subject = slot === 'cameo' ? 'lighthouse' : subjects[slot];
            capture('subject_rendered', { ...context, slot, subject });
        },
        atStop(stop: string, progress: number) {
            if (document.hidden || reached.has(stop)) return;
            reportDraw();
            if (Math.abs(progress - Math.round(progress)) > 0.1) return;
            reached.add(stop);
            capture('crossing_stop_reached', { ...context, ...subjects, stop });
        },
    };
}
