import type { ArtTools, Stamp } from './art-tools.ts';
import type { Frame, Observer } from './frame.ts';
import { ease } from './easing.ts';
import { Shore } from './shore.ts';

interface Lighthouse extends Pick<ArtTools, 'ctx' | 'at' | 'fill' | 'circle'> {
    beacon: Stamp;
    halo(x: number, y: number, radius: number, color: string): void;
}

export function renderWriting(art: Lighthouse, frame: Frame, observe: Observer) {
    const { island, progress } = frame.view;
    if (progress >= 2) return;
    art.at(island.x, island.y, island.scale, () => {
        art.beacon(0, 0);
        renderShore(art.ctx, frame, observe);
        renderBeam(art, frame);
    });
}

function renderShore(ctx: CanvasRenderingContext2D, frame: Frame, observe: Observer) {
    const { view, shore, cameo, motionTime, lighting } = frame;
    ctx.globalAlpha = view.island.wildlife;
    Shore.habitat(ctx, shore, motionTime, lighting, cameo);
    observe?.rendered('shore');
    // Seated height matches the lighthouse door. Feet land on the second step.
    if (cameo && Shore.cameo.draw(ctx, 68, -48, 0.22, motionTime, lighting)) {
        observe?.rendered('cameo');
    }
}

function renderBeam({ ctx, at, fill, halo, circle }: Lighthouse, { view, time, dusk }: Frame) {
    at(0, -234, 1, () => {
        ctx.rotate(0.09 * Math.sin(time * 0.46));
        const beam = ctx.createLinearGradient(0, 0, 440, 0);
        beam.addColorStop(0, '#fffac79c');
        beam.addColorStop(1, '#ffbe6400');
        ctx.globalAlpha = (1 - ease(view.progress - 1)) * ease((dusk - 0.26) / 0.14);
        fill(beam, 'M0 0L454 -64V57Z');
        halo(0, 0, 58, '#ffb040d4');
        circle('#fffed3', 0, 0, 7);
    });
}
