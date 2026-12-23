import type { Drawing } from './drawing.ts';
import type { Frame } from './frame.ts';
import { clamp, ease } from './easing.ts';
import { mix, blend } from './interpolation.ts';

// Midnight and midday share a path. The two halves of the cycle mirror the arcs.
export function celestialPositions(view: Frame['view'], dusk: number, morning: boolean) {
    const { progress, horizon: y, scale, pan, small, unit, width: W, height: H, bioBottom: b } = view;
    const a = ease(progress);
    const east = morning ? -1 : 1;
    const focus = small ? pan(0.46, 0.47, 0.48, 0.49) : pan(0.461, 0.656, 0.635, 0.613);
    const sunR = scale * 79,
        moonR = 0.76 * sunR;
    const altitude = (distance: number, r: number) => {
        // Ease away from the high point, then sink behind the wooded ridge.
        const clearance = y - b - r - 19 * unit;
        const low = small
            ? pan(
                  Math.min(unit * 174, H * 0.13, Math.max(0, clearance - 16 * unit)),
                  H * 0.135,
                  H * 0.123,
                  H * 0.116
              )
            : pan(unit * 153, H * 0.295, H * 0.318, H * 0.347);
        const peak = Math.max(low + 16 * unit, mix(clearance, small ? H * 0.15 : H * 0.49, a));
        if (distance <= 0.36) return mix(peak, low, (distance / 0.36) ** 2);
        return mix(low, -r * 1.4, clamp((distance - 0.36) / 0.145));
    };
    const sunX = W * (focus + east * 0.16 * (dusk - 0.36));
    const moonX = W * (focus - east * 0.16 * (0.64 - dusk));
    const sunY = y - altitude(dusk, sunR),
        moonY = y - altitude(1 - dusk, moonR);
    return { sunX, sunY, sunR, moonX, moonY, moonR };
}

type Positions = ReturnType<typeof celestialPositions>;
export function drawSunAndMoon(
    art: Drawing,
    positions: Positions,
    light: { horizon: number; twilight: number; moonGlow: number; night: number }
) {
    const { horizon, twilight, moonGlow, night } = light;
    if (positions.sunY - positions.sunR < horizon) renderSun(art, positions, twilight);
    if (moonGlow > 0) renderMoon(art, positions, { moonGlow, night });
}
function renderSun({ circle, gradient }: Drawing, { sunX, sunY, sunR }: Positions, twilight: number) {
    circle(
        gradient(
            sunY - sunR,
            sunY + sunR,
            blend('#ffac51', '#fffddc', twilight),
            blend('#f25d35', '#ffb95b', twilight)
        ),
        [sunX, sunY],
        sunR
    );
}

function renderMoon(
    art: Drawing,
    { moonX, moonY, moonR }: Positions,
    { moonGlow, night }: { moonGlow: number; night: number }
) {
    const { at, halo, gradient, circle } = art;
    art.ctx.globalAlpha = moonGlow;
    halo([moonX, moonY], moonR * 4.3, '#ffccac91');
    halo([moonX, moonY], moonR * 1.62, '#fffde57e');
    circle(
        gradient(moonY - moonR, moonY + moonR, '#fffee6', blend('#ffc687', '#ffe4ae', night)),
        [moonX, moonY],
        moonR
    );
    at([moonX, moonY, moonR], () => {
        for (const [x, v, r] of [
            [-0.47, -0.19, 0.195],
            [-0.32, -0.43, 0.11],
            [-0.61, 0.14, 0.12],
            [0.35, 0.49, 0.16],
            [0.49, 0.26, 0.09],
            [0.05, -0.35, 0.08],
        ])
            circle('#be86551c', [x, v], r);
    });
    art.ctx.globalAlpha = 1;
}
