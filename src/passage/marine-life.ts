import type { ArtTools } from './art-tools.ts';
import type { Frame, Observer } from './frame.ts';

interface MarineTools extends ArtTools {
    scatter(count: number, draw: (i: number) => void): void;
    deep: string;
    light: string;
    fir: string;
}

type MarineArt = ReturnType<typeof createMarineLife>;
interface Position {
    x: number;
    y: number;
    scale: number;
    far: number;
}
// The scene and portraits use the same cached artwork. Only the scene reports a sighting.
export function createMarineLife(art: MarineTools) {
    const orca = createOrca(art);
    const seal = createSeal(art);
    const flukes = createFlukes(art);
    return {
        ctx: art.ctx,
        at: art.at,
        orca,
        seal,
        flukes,
        portrait(subject: Frame['marine']) {
            if (subject === 'orcas') {
                orca(211, 90, 0.42);
                orca(121, 158, 0.61);
            } else if (subject === 'seals') {
                seal(220, 138, 0.72);
                seal(109, 171, 1.04);
            } else flukes(150, 154, 0.62);
        },
    };
}

function createOrca({ plate, scatter, opacity, rand, wave, deep, light, fill, line, circle }: MarineTools) {
    return plate([-235, -200, 470, 253], 1.35, () => {
        scatter(110, () => {
            opacity(rand(0.17, 0.67));
            wave(rand() > 0.5 ? deep : light, [rand(-180, 165), rand(0, 39), rand(6, 75), rand(1, 5)]);
        });
        opacity(1);
        fill(
            '#090d22',
            'M-174 0Q-148 -46 -68 -69C-55 -75 -42 -140 -90 -175Q-30 -179 11 -76C75 -74 182 -42 177 0Z'
        );
        fill('#b4c5ca', 'M94 -33C121 -35 118 -18 94 -20Q69 -24 66 -39Z M100 0Q125 -12 170 -5L187 0Z');
        fill('#62648a', 'M-48 -63Q-29 -85 1 -62Q-26 -63 -16 -47Z');
        line('#beb6c8', 'M-141 -32Q-112 -57 -73 -67C-61 -70 -36 -132 -86 -174', 2.5);
        for (let i = 0; i < 130; i++) {
            opacity(rand(0.22, 0.9));
            const x = rand(-190, 199);
            wave(light, [x, rand(-4, 6), rand(6, 27), rand(1, 4)]);
            if (x > 136) circle(light, [x, rand(-22, 0)], rand(0.5, 2));
        }
    });
}

function createSeal({ plate, fill, circle, light, line, rand, wave, fir }: MarineTools) {
    return plate([-144, -152, 302, 186], 1.6, () => {
        fill(
            '#1a2236',
            'M-134 1Q-113 -12 -63 -10Q-61 -31 -75 -74C-100 -150 4 -167 46 -108Q75 -88 54 -64Q41 -41 23 -37Q19 -19 43 1Z'
        );
        fill('#536479', 'M-76 -78Q-86 -146 -7 -134C36 -124 40 -110 43 -82Q30 -50 7 -44L-2 -2H-41Z');
        fill('#9da3a7', 'M-38 -82Q-9 -98 11 -91Q27 -106 51 -95Q70 -86 46 -65Q20 -48 -9 -59Z');
        fill('#111a2a', 'M5 -91Q12 -100 25 -95Q27 -86 16 -80Z');
        circle('#101329', [-33, -101], 8);
        circle(light, [-31, -105], 2);
        circle('#101329', [29, -107], 6);
        circle(light, [31, -109], 2);
        for (let i = 0; i < 4; i++) {
            line('#fbecd4', 'M0 ' + (-77 + 4 * i) + 'q-27 -3 -63 ' + (-8 + 8 * i), 1.1);
            line('#fbecd4', 'M30 ' + (-78 + 4 * i) + 'q27 -8 52 ' + (-6 + 7 * i), 1.1);
        }
        for (let i = 0; i < 15; i++) circle('#354456', [rand(-46, -7), rand(-50, -7)], rand(1, 5));
        for (let i = 0; i < 70; i++)
            wave(i % 2 ? light : fir, [rand(-115, 115), rand(0, 19), rand(3, 58), rand(1, 4)]);
    });
}

function createFlukes({ plate, at, fill, line, rand, wave, light, fir, circle }: MarineTools) {
    return plate([-245, -202, 490, 260], 1.5, () => {
        for (const sign of [-1, 1])
            at(
                [0, 0, sign],
                () => {
                    fill(
                        '#0b1930',
                        'M-3 1L-3 -96Q4 -112 14 -113C49 -162 134 -195 214 -168Q182 -159 150 -117Q109 -75 54 -63L31 0Z'
                    );
                    fill('#668296', 'M4 -86Q44 -155 164 -167C92 -147 83 -98 4 -86Z');
                    fill('#e2e0cf', 'M34 -77Q121 -99 187 -153Q142 -101 87 -83L48 -70Z');
                    line('#ffc9a4', 'M5 -102Q84 -197 210 -168', 2.3);
                    for (let i = 0; i < 27; i++) {
                        const x = rand(39, 158),
                            y = -57 - x * 0.33;
                        line('#fcebd4bb', 'M' + x + ' ' + y + 'v' + rand(2, 27), 1.1);
                    }
                },
                1
            );
        for (let i = 0; i < 145; i++) {
            const x = rand(-174, 174);
            wave(i % 2 ? light : fir, [x, rand(0, 27), rand(4, 81), rand(1, 5)]);
            if (Math.abs(x) < 96) circle(light, [x, rand(-27, 2)], rand(0.5, 2));
        }
    });
}

export function renderTalks(art: MarineArt, { view, time, marine }: Frame, observe: Observer) {
    const { opacity, scale, far } = view.marine;
    if (!opacity || view.progress >= 3) return;
    const x = view.marine.x + 15 * scale * Math.sin(time * 0.32);
    const y = view.marine.surface + Math.sin(time * 1.75) * 3 * scale;
    art.ctx.save();
    art.ctx.globalAlpha = opacity;
    swimmers[marine](art, { x, y, scale, far }, time);
    art.ctx.restore();
    observe?.rendered('marine');
}

const swimmers: Record<Frame['marine'], (art: MarineArt, position: Position, time: number) => void> = {
    orcas({ orca }, { x, y, scale, far }, time) {
        orca(x + scale * 224, far + scale * Math.sin(time), 0.44 * scale);
        orca(x, y, scale);
    },
    seals({ seal }, { x, y, scale, far }, time) {
        seal(x + scale * 180, far + Math.sin(time) * 5 * scale, scale * 0.63);
        seal(x - scale * 44, y, scale);
    },
    humpback({ ctx, at, flukes }, { x, y, scale }, time) {
        at([x, y, scale], () => {
            const sway = Math.sin(time * 0.94);
            ctx.rotate(0.052 * sway);
            flukes(0, 0, [1, 0.95 + 0.1 * sway]);
        });
    },
};
