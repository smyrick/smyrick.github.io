import type { Drawing } from './drawing.ts';
import type { Frame } from './frame.ts';
import type { SkyCycle } from './sky-cycle.ts';
import { colors } from './palette.ts';
import { clamp, ease } from './easing.ts';
import { mix, blend } from './interpolation.ts';
import { celestialPositions, drawSunAndMoon } from './celestial.ts';

export type Sky = ReturnType<SkyCycle['tick']>;
type View = Frame['view'];
type SkyPalette = (day: string, evening: string, midnight: string) => string;

const { light, glow } = colors;
function inSky(x: number, y: number, { width, horizon }: View) {
    return x >= 0 && x <= width && y <= horizon;
}
function aboveBio(x: number, y: number, { width, bioBottom }: View) {
    return Math.abs(x - width * 0.5) < width * 0.23 && y > bioBottom * 0.23 && y < bioBottom;
}
export class SkyRenderer {
    private art: Drawing;
    private stars: [x: number, fraction: number, radius: number][];
    constructor(art: Drawing, width: number) {
        this.art = art;
        const { rand } = art;
        this.stars = Array.from({ length: 430 }, () => [
            rand(-width * 0.35, width),
            rand(0, 0.7),
            rand(0.45, 1.75),
        ]);
    }
    private renderSkyGradient(
        { width: W, height: H, horizon: y }: View,
        morning: boolean,
        palette: SkyPalette
    ) {
        const { rect, gradient } = this.art;
        rect(
            gradient(
                0,
                y,
                palette('#8ecee3', morning ? '#243658' : '#151338', '#080e2d'),
                palette('#cbe6e4', morning ? '#6a6091' : '#392859', '#1c2050'),
                palette('#f2f2d9', morning ? '#b46289' : '#723960', '#463465'),
                palette('#fff3d5', morning ? '#ff9872' : '#e36c70', '#86577d'),
                palette('#ffe2b6', morning ? '#ffdb8a' : '#ffb869', '#e89883')
            ),
            [0, 0, W, H]
        );
    }

    private renderStars(view: View, time: number, { phase, dusk }: Sky) {
        const { stars, art } = this;
        const { circle, fill, at } = art;
        const { width: W, height: H, progress, horizon: y } = view;
        const a = ease(progress);
        const starlight = ease((dusk - 0.27) / 0.23);

        if (!starlight) return;
        for (const [x0, fraction, r] of stars) {
            const sy = fraction * H;
            const x = x0 + (0.18 + 0.12 * Math.sin(Math.PI * phase) + 0.035 * progress) * W;
            if (!inSky(x, sy, view)) continue;
            art.ctx.globalAlpha =
                starlight * (0.67 + 0.26 * Math.sin(x0 + time * 1.25)) * clamp(1.9 - (sy / y) * 1.95);
            if (aboveBio(x, sy, view)) art.ctx.globalAlpha *= a;
            circle(light, [x, sy], r);
            if (r > 1.69 && sy < y * 0.69)
                at([x, sy, 0.8], () => fill(glow, 'M0 -8L1 -1 6 0 1 1 0 8 -1 1 -6 0 -1 -1Z'));
        }
        art.ctx.globalAlpha = 1;
    }

    render(view: View, time: number, skyView: Sky) {
        const { art } = this;
        const { phase, dusk } = skyView;
        const morning = phase > 1;
        const twilight = ease((dusk - 0.18) / 0.2);
        const night = ease((dusk - 0.4) / 0.44);
        const palette: SkyPalette = (day, evening, midnight) =>
            blend(blend(day, evening, twilight), midnight, night);
        const positions = celestialPositions(view, dusk, morning);
        const { sunX, sunY, moonX } = positions;
        const sunGlow = 1 - ease((dusk - 0.38) / 0.16);
        const moonGlow = ease((dusk - 0.47) / 0.17);
        this.renderSkyGradient(view, morning, palette);
        if (sunGlow > 0) {
            art.ctx.globalAlpha = sunGlow;
            art.halo([sunX, sunY], view.unit * 420, blend('#ffd262bb', '#ff933bc7', twilight));
            art.ctx.globalAlpha = 1;
        }
        this.renderStars(view, time, skyView);

        drawSunAndMoon(art, positions, { horizon: view.horizon, twilight, moonGlow, night });
        const shineX = mix(sunX, moonX, ease((dusk - 0.45) / 0.1));
        const brightness = 0.08 + 0.92 * sunGlow + 0.82 * moonGlow;
        return { palette, night, shineX, brightness };
    }
}
