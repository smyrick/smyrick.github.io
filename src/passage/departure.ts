import type { ArtTools, Stamp } from './art-tools.ts';
import type { Frame, Observer } from './frame.ts';
import { departingFerry } from './crossing-view.ts';
import { ease } from './easing.ts';

interface Departure extends Pick<ArtTools, 'ctx' | 'at'> {
    wake: Stamp;
    ferry: Stamp;
    trees: Stamp;
    flight(bird: Frame['bird'], time: number): void;
    vesselScale: number;
    wakeLength: number;
}

export function renderHome(art: Departure, frame: Frame, observe: Observer) {
    const { view, time } = frame;
    if (view.progress >= 1) return;
    const boat = departingFerry(view, art, time);
    if (boat) {
        renderFerry(art, boat, time);
        observe?.rendered('ferry');
    }
    renderTrees(art, view);
    renderFlyingBird(art, frame, observe);
}

function renderFerry(
    { ctx, at, wake, ferry }: Departure,
    boat: NonNullable<ReturnType<typeof departingFerry>>,
    time: number
) {
    at([boat.x, boat.y, boat.size], () => {
        ctx.rotate(0.009 * Math.sin(1.5 * time));
        ctx.globalAlpha = 0.86;
        wake(0, 0);
        ctx.globalAlpha = 1;
        at([0, 0, -1], () => ferry(0, 0), 1);
    });
}

function renderTrees(
    { at, trees }: Departure,
    { width, height, fullHeight, progress, small }: Frame['view']
) {
    const scale = Math.min(height / 1050, 1.3);
    const opening = width * 0.72 * ease(progress * 1.86) + (small ? 125 : 0);
    trees(-opening, fullHeight, [small ? 0.77 : 1, scale]);
    at([width + opening, fullHeight, -0.91], () => trees(0, 0), scale * 0.97);
}

function renderFlyingBird({ ctx, at, flight }: Departure, { view, time, bird }: Frame, observe: Observer) {
    const { progress, small, unit, width, height, bioBottom, horizon } = view;
    const opacity = 1 - ease(progress * 1.22);
    if (!opacity) return;
    const t = time * 0.85;
    const x = (small ? 0.195 : 0.164) + 0.83 * progress + 0.045 * Math.sin(t * 0.19);
    const y = Math.max(
        bioBottom + unit * 59 - progress * height * 0.61,
        horizon - unit * (342 + 25 * Math.sin(t * 0.22) + progress * 154)
    );
    at([width * x, y, 0.84 * unit], () => {
        ctx.globalAlpha = opacity;
        flight(bird, t);
        observe?.rendered('bird');
    });
}
