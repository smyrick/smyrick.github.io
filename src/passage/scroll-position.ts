import { clamp, ease } from './easing.ts';

// Use the full first leg, then hold each long list until the last screen before the next stop.
export function scrollPosition(tops: readonly number[], offset: number, height: number) {
    let progress = 0;
    for (let i = 1; i < tops.length; i++) {
        const end = tops[i];
        const start = i === 1 ? tops[0] : Math.max(tops[i - 1], end - height);
        progress += clamp((offset - start) / Math.max(1, end - start));
    }
    return {
        progress,
        index: Math.round(progress),
        shade: ease((progress - 0.25) * 2.35),
        atSea: progress > 0.37,
        inert: progress > 0.22,
        bio: String(1 - ease((progress - 0.014) * 4.8)),
        prompt: String(1 - ease(progress * 4)),
    };
}
