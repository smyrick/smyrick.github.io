import type { Drawing } from './drawing.ts';
import { colors } from './palette.ts';
import { drawLandmarks, type Palette } from './seattle-landmarks.ts';

const waterfront = [
    [-182, 65, 18, 1],
    [-116, 62, 22, 1],
    [-91, 69, 28, 0],
    [69, 107, 24, 1],
    [100, 97, 20, 0],
    [143, 164, 34, 1],
    [189, 159, 29, 0],
    [225, 143, 22, 2],
    [276, 128, 21, 1],
    [292, 162, 22, 1],
    [327, 109, 35, 0],
    [379, 107, 36, 2],
    [438, 128, 27, 1],
    [488, 149, 28, 3],
    [528, 92, 26, 1],
];

function towerBrush(art: Drawing, { glow, peach }: Palette) {
    const { rect, fill, rand } = art;
    function windows([x, h, w]: [number, number, number]) {
        art.ctx.globalAlpha = 0.25;
        rect(peach, [x, -h, w * 0.23, h]);
        for (let j = 0; j < Math.floor(w / 7); j++) {
            for (let k = -h + 6; k < -7; k += 7) {
                const u = rand();
                if (u < 0.43) continue;
                art.ctx.globalAlpha = u > 0.78 ? 0.86 : rand(0.1, 0.45);
                rect(glow, [x + j * 7 + 2, k, 3, 2.1]);
            }
        }
        art.ctx.globalAlpha = 1;
    }
    return ([x, h, w]: [number, number, number], color: string, top = 0) => {
        rect(color, [x, -h, w, h]);
        if (top === 1) rect(color, [x + 4, -h - 8, w - 10, 8]);
        if (top === 2) {
            rect(color, [x + 2, -h - 8, w - 4, 8]);
            rect(color, [x + 6, -h - 13, w - 12, 6]);
            rect(color, [x + 10, -h - 26, 2, 15]);
        }
        if (top === 3) fill(color, `M${x} ${-h}l${w / 2} -24l${w / 2} 24Z`);

        windows([x, h, w]);
    };
}

function greatWheel(art: Drawing, glow: string) {
    const { at, line, scatter, circle } = art;
    const { light } = colors;
    // The Great Wheel
    at([117, -44, 0.85], () => {
        const rim = new Path2D();
        rim.arc(0, 0, 46, 0, Math.PI * 2);
        line(light, rim, 2);
        scatter(30, () => {
            art.ctx.rotate(Math.PI / 15);
            line(light, 'M0 0L0 -46', 0.7);
            circle(glow, [0, -47], 2.2);
        });
        line(light, 'M-19 53L0 0L19 53', 3.4);
    });
}

function city(art: Drawing, palette: Palette) {
    const { at, rect, scatter, rand } = art;
    const { glow, fir, harbor } = palette;
    const tower = towerBrush(art, palette);
    // Seattle high-rises and the Space Needle, seen across Elliott Bay.
    at([0, 0, 1], () => {
        for (let x = -272; x < 680; ) {
            const w = rand(11, 36);
            tower(
                [x, rand(25, 79) + Math.max(0, 1 - Math.abs(x - 249) / 234) * rand(44, 121), w],
                '#573456',
                Math.floor(rand(0, 3))
            );
            x += w + rand(1, 5);
        }

        waterfront.forEach(([x, h, w, t]) => tower([x, h, w], harbor, t));
        tower([159, 188, 33], fir, 1);
        tower([164, 210, 23], fir, 1);
        tower([169, 223, 13], fir, 0);
        tower([282, 148, 19], fir, 1);
        tower([124, 113, 21], fir, 2);
        tower([449, 127, 14], fir, 0);

        drawLandmarks(art, palette);
        for (let x = -210; x < 646; ) {
            const w = rand(10, 31);
            tower([x, rand(18, 58), w], fir, Math.round(rand()));
            x += w + rand(0, 9);
        }

        greatWheel(art, glow);
        rect(fir, [-216, -12, 858, 13]);
        scatter(102, () => {
            rect(glow, [rand(-221, 635), rand(-11, -2), rand(1, 7), rand(0.8, 2.3)]);
        });
    });
}

export function skyline(art: Drawing) {
    return art.litPlate([-280, -370, 1000, 375], 1, (palette) => city(art, palette));
}
