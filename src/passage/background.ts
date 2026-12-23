import type { Stamp } from './art-tools.ts';
import type { Drawing } from './drawing.ts';
import type { Frame } from './frame.ts';
import { colors } from './palette.ts';
import { ease } from './easing.ts';
import { blend } from './interpolation.ts';
import { SkyRenderer, type Sky } from './sky-renderer.ts';

type View = Frame['view'];
type Daylight = ReturnType<SkyRenderer['render']>;
interface Layers {
    city: Stamp;
    rainier: Stamp;
    coast: Stamp;
    cloud: Stamp;
    shine: Stamp;
    waves: Stamp;
}

export class Background {
    private art: Drawing;
    private layers: Layers;
    private sky: SkyRenderer;
    private ripples: [offset: number, depth: number, width: number][];

    constructor(art: Drawing, width: number, layers: Layers) {
        this.art = art;
        this.layers = layers;
        this.sky = new SkyRenderer(art, width);
        const { rand } = art;
        this.ripples = Array.from({ length: 80 }, () => [rand(-1, 1), rand(), rand(2, 30)]);
    }
    // Reflect the sky calculated for this frame, including twilight during a transition.
    paint(view: View, time: number, sky: Sky) {
        const daylight = this.sky.render(view, time, sky);
        this.renderCoast(view, time, daylight.night);
        this.renderWater(view, time, daylight);
    }
    private renderCoast(view: View, time: number, night: number) {
        const { art } = this;
        const { rect, gradient } = art;
        const { cloud, rainier, coast, city } = this.layers;
        const { width: W, small, unit, bioBottom: b } = view;
        const { progress, horizon: y, scale, range, zoom, offset } = view;
        const a = ease(progress),
            d = ease(progress - 1);
        const drift = Math.sin(time * 0.087) * 18;
        for (const [x, alt, k] of [
            [-0.21, 295, 1.18],
            [0.064, 246, 0.73],
            [0.263, 202, 0.45],
            [0.675, 352, 0.86],
            [0.628, 288, 0.6],
            [0.83, 383, 1.07],
            [-0.24, 166, 0.92],
            [0.33, 464, 0.79],
            [0.953, 222, 0.72],
        ]) {
            const top = y - scale * zoom * alt;
            art.ctx.globalAlpha = 0.76 - 0.6 * night;
            if (top < b + 23 * unit) art.ctx.globalAlpha *= 0.11 + 0.89 * a;
            cloud(offset + W * x * zoom + drift, top, scale * zoom * k);
        }
        art.ctx.globalAlpha = 1;
        rainier(offset + W * (small ? 0.227 : 0.28) * zoom, y - 255 * range, [range * 0.866, range * 0.907]);
        coast(offset, y, [1.35 * zoom, range * 0.856]);
        art.ctx.globalAlpha = night * (0.5 + 0.18 * a + 0.12 * d);
        rect(gradient(y - 230 * unit, y, '#24245600', '#1b245566', '#0d193b'), [
            0,
            y - 230 * unit,
            W,
            231 * unit,
        ]);
        art.ctx.globalAlpha = view.city.opacity;
        city(view.city.x, y, view.city.scale);
        art.ctx.globalAlpha = 1;
    }

    private renderWater(view: View, time: number, { palette, shineX, brightness }: Daylight) {
        const { art, ripples } = this;
        const { rect, gradient } = art;
        const { waves, shine } = this.layers;
        const { light } = colors;
        const { width: W, fullHeight } = view;
        const { progress, horizon: y, offset, zoom } = view;
        const a = ease(progress),
            d = ease(progress - 1);
        const waterHeight = fullHeight - y;
        rect(
            gradient(
                y,
                fullHeight,
                palette('#fce7b0', '#f69972', '#ca9395'),
                palette('#7dcbbd', '#c55c78', '#635481'),
                palette('#248693', '#744469', '#363b70'),
                palette('#12576a', '#362e56', '#1e244f'),
                palette('#0e354c', '#191936', '#101330')
            ),
            [0, y, W, waterHeight]
        );
        waves(offset + Math.sin(time * 0.45) * 7, y, [zoom, waterHeight / 360]);
        const shineStrength = (0.85 - 0.45 * a + 0.32 * d) * brightness;
        art.ctx.globalAlpha = shineStrength;
        shine(shineX, y, [1, waterHeight / 360]);
        for (const [x, t, w] of ripples) {
            art.ctx.globalAlpha = shineStrength * (0.5 + 0.5 * Math.sin(t * 270 + time * 2)) * (1 - t);
            rect(light, [shineX + x * (80 + t * 130), y + t * waterHeight, w, 1 + t * 3]);
        }
        art.ctx.globalAlpha = 1;
    }

    shade({ height: H, width: W, fullHeight, small, sea }: View, shade: number, dusk: number) {
        const { art } = this;
        const { rect, gradient } = art;
        const fade = H - sea * 0.41;
        rect(gradient(fade, H, '#10102700', '#090d21e8'), [0, fade, W, fullHeight - fade]);
        if (shade > 0) {
            const veil = small
                ? art.ctx.createLinearGradient(0, 0, 0, H)
                : art.ctx.createLinearGradient(0, 0, W, 0);
            const dim = ease((dusk - 0.26) / 0.1);
            const left = blend('#fff7e0f9', '#10132af2', dim),
                mid = blend('#fff5dadf', '#161630db', dim),
                right = blend('#fff5da00', '#13142600', dim);
            veil.addColorStop(0, left);
            veil.addColorStop(small ? 0.51 : 0.45, mid);
            veil.addColorStop(small ? 0.686 : 0.59, right);
            art.ctx.globalAlpha = shade;
            rect(veil, [0, 0, W, H]);
            art.ctx.globalAlpha = 1;
        }
    }
}
