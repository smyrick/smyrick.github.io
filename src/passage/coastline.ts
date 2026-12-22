import type { Drawing } from './drawing.ts';
import { colors } from './palette.ts';
import { terrain } from './terrain.ts';
type Terrain = ReturnType<typeof terrain>;

function ridges({ ridge }: Terrain, W: number, day: boolean) {
    ridge(
        day ? '#acb9a7' : '#ca6072',
        [
            [-W, -132],
            [-0.8 * W, -154],
            [-0.62 * W, -96],
            [-0.32 * W, -178],
            [0, -179],
            [W * 0.16, -126],
            [W * 0.23, -201],
            [W * 0.39, -116],
            [W * 0.48, -86],
            [W * 0.73, -108],
            [W, -192],
        ],
        { bottom: 2, rough: 3 }
    );
    ridge(
        day ? '#76a4a5' : '#8a466a',
        [
            [-W, -125],
            [-0.75 * W, -96],
            [-0.59 * W, -165],
            [-0.3 * W, -76],
            [0, -135],
            [W * 0.21, -96],
            [W * 0.28, -113],
            [W * 0.45, -56],
            [W * 0.61, -109],
            [W * 0.88, -103],
            [W, -170],
        ],
        { bottom: 2, rough: 2 }
    );
}
function woods({ forest }: Terrain, W: number, day: boolean) {
    forest(
        day ? '#447b82' : '#58345f',
        [
            [-W, -62],
            [-W * 0.7, -81],
            [-W * 0.54, -35],
            [-W * 0.25, -65],
            [0, -98],
            [W * 0.34, -53],
            [W * 0.45, -19],
            [W * 0.68, -55],
            [W, -105],
        ],
        { bottom: 2, height: 11 }
    );
    forest(
        day ? '#21565e' : '#342650',
        [
            [-W, -41],
            [-W * 0.71, -12],
            [-W * 0.33, -33],
            [-W * 0.27, -12],
            [0, -76],
            [W * 0.27, -42],
            [W * 0.46, -4],
            [W * 0.68, -25],
            [W, -41],
        ],
        { bottom: 2, height: 12 }
    );
}
export function coastline(art: Drawing, W: number) {
    const { scatter, rect, rand } = art;
    const land = terrain(art);
    return art.litPlate([-W, -250, 2 * W + 10, 255], 1, ({ day, glow }) => {
        ridges(land, W, day);
        woods(land, W, day);
        scatter(270, () => rect(glow, [rand(-W, W), rand(-7, -1), rand(1, 4), rand(0.3, 1.6)]));
    });
}

export function foreground(art: Drawing) {
    const { ridge, pine } = terrain(art);
    const { deep } = colors;
    const { rand } = art;
    return art.plate([-170, -930, 650, 960], 1.14, () => {
        for (let i = 0; i < 2; i++) {
            const color = i ? deep : '#193449';
            const base = i ? 20 : -66;
            ridge(
                color,
                [
                    [-95, -250],
                    [75, -143],
                    [223, -68],
                    [361, -16],
                    [418, 4],
                ],
                { bottom: 20 }
            );
            for (let x = -10; x < 392; x += 8) pine([x, base], (400 - x) * rand(0.24, 1.02), color);
            pine([135, base], 464 - i * 84, color);
            pine([224, base], 255 - i * 25, color);
            pine([285, base], 165 - i * 15, color);
            pine([52, base], 755 - i * 85, color);
        }
    });
}
