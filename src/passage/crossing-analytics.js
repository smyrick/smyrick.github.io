import { capture } from '../scripts/analytics.js';

const habitats = ['bird', 'shore', 'marine', 'pier'];

// Each crossing owns its own set. Scrolling back, opening the log and repainting
// the canvas never count a second sighting in the same habitat.
export function observeCrossing(subjects, source, { full, rarity }) {
    if (!window.posthog?.capture) return;
    const seen = new Set();
    let reported = false;
    const data = { ...subjects, source, rarity, one_in: Math.round(1 / full) };
    return (progress) => {
        if (seen.size === habitats.length || document.hidden) return;
        if (!reported) {
            reported = true;
            capture('crossing', data);
        }
        const stop = Math.round(progress);
        const habitat = habitats[stop];
        if (Math.abs(progress - stop) > 0.1 || seen.has(habitat)) return;
        seen.add(habitat);
        const animal = habitat === 'pier' ? subjects.bird : subjects[habitat];
        capture('wildlife_seen', { habitat, animal, source, rarity });
    };
}
