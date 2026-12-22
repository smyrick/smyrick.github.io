import type { Drawing } from './drawing.ts';
import type { Palette } from './seattle-landmarks.ts';
import { colors } from './palette.ts';
import { drawIslandFirs } from './island-firs.ts';
import { terrain } from './terrain.ts';

function cottage({ rect, fill, line }: Drawing, { deep, fir, glow }: Palette) {
    // Keeper's cottage
    rect('#b06765', [-111, -94, 94, 34]);
    fill('#ffcb87', 'M-111 -94L-88 -118 -65 -94V-54H-111Z');
    fill('#b24449', 'M-88 -118H-29L-9 -93H-66Z');
    line(deep, 'M-115 -91L-88 -119H-31L-7 -93H-65L-88 -119', 5);
    rect(fir, [-55, -127, 8, 20]);
    for (const x of [-101, -85, -56, -38]) {
        rect(fir, [x, -89, 10, 19]);
        rect(glow, [x + 1, -87, 7, 10]);
    }
    rect(fir, [-90, -105, 4, 7]);
}
function tower({ rect, fill, line, circle }: Drawing, { fir, glow }: Palette) {
    const { light } = colors;
    // Tapered brick walls, crimson band, lantern gallery
    fill('#ffdc9e', 'M-28 -58L-15 -218H15L28 -58Z');
    fill('#8d5367', 'M-28 -58L-15 -218H-2L-6 -58Z');
    fill('#c84a48', 'M-19 -172H19L22 -131H-22Z');
    fill('#742e47', 'M-19 -172H-3L-4 -131H-22Z');
    fill(
        fir,
        'M-22 -222H22L15 -210H-15Z M-19 -238V-247L0 -262 19 -247V-238Z M-15 -238H15V-222H-15Z M1 -258L0 -282 -1 -258Z M-10 -58V-90Q0 -100 10 -90V-58Z'
    );
    circle(fir, [0, -268], 3);
    rect(glow, [-12, -238, 24, 14]);
    for (let x = -20; x <= 20; x += 5) rect(fir, [x, -229, 1, 7]);
    rect(fir, [-21, -230, 42, 1]);
    rect(fir, [5, -199, 5, 11]);
    rect(fir, [7, -125, 5, 11]);
    rect(light, [8, -123, 3, 6]);
    line(fir, 'M23 -64H44V-52M23 -59H44', 1.4);
    for (let x = 32; x <= 44; x += 12) rect(fir, [x - 0.8, -65, 1.6, 12]);
}
function rocks(art: Drawing, deep: string) {
    const { ridge } = terrain(art);
    const { at, rand, fill } = art;
    const stones = ridge(
        deep,
        [
            [-479, 2],
            [-327, -31],
            [-174, -58],
            [-64, -71],
            [14, -62],
            [83, -51],
            [107, -22],
            [141, -18],
            [181, 1],
        ],
        { bottom: 2, rough: 1.8 }
    );
    for (let i = 0; i < stones.length; i += 4) {
        const [x, y] = stones[i];
        at([x, y, rand(0.1, 0.7)], () => fill('#663c54', 'M0 0L15 6 7 11 -14 14 -5 11 -31 26Z'));
    }
}
function steps({ fill, halo }: Drawing, { day, deep }: Palette) {
    // The same basalt steps support the visitors and remain visible on an empty crossing.
    fill(deep, 'M17 -48L35 -51L82 -52L98 -49L110 -41L126 -34L134 -17L76 -9L21 -20Z');
    fill(
        '#663c54',
        'M15 -37L35 -51L64 -50L80 -52L99 -49L108 -41L91 -44L77 -39L83 -44L66 -43L56 -37L60 -42L43 -45L26 -38L34 -46Z M91 -35L108 -41L126 -33L108 -36L94 -28L100 -35Z M116 -26L128 -31L121 -24L98 -18Z'
    );
    fill('#663c54', 'M22 -26L42 -38L62 -39L69 -41L88 -37L75 -34L61 -26L66 -33L51 -34L37 -28L43 -34Z');
    fill(
        day ? '#ab645b' : '#894e5d',
        'M28 -46L39 -51L55 -49L75 -51L95 -49L104 -46L87 -45L68 -47L59 -45L42 -47Z M36 -35L46 -39L66 -38L72 -40L84 -37L69 -36L58 -37L49 -35Z'
    );
    fill(
        day ? '#e99869' : '#c17059',
        'M31 -47L39 -51L56 -49L42 -49Z M79 -50L95 -49L101 -47L92 -48Z M39 -36L46 -39L54 -38L46 -38Z'
    );
    if (!day) {
        halo([40, -49], 21, '#ff9a5838');
        fill('#ffc17c', 'M34 -49L39 -51L46 -50L39 -50L30 -46Z M37 -47L48 -47L43 -46Z');
    }
    fill(
        day ? '#43644f' : '#293449',
        'M32 -49L26 -53L31 -52L31 -57L34 -52L38 -54L36 -49Z M96 -49L93 -54L97 -52L99 -57L100 -52L106 -54L101 -49Z M30 -34L25 -38L30 -37L32 -41L33 -36L36 -37L34 -34Z'
    );
}

export function lighthouseIsland(art: Drawing) {
    const { forest, pine } = terrain(art);
    const { at, fill, wave, rand } = art;
    return art.litPlate([-500, -340, 725, 370], 2.4, (palette) => {
        const { day, fir, deep, peach } = palette;
        const distantFir = day ? '#245960' : '#302544';
        forest(
            distantFir,
            [
                [-456, -4],
                [-334, -58],
                [-202, -71],
                [-126, -60],
                [-55, -42],
                [130, -3],
            ],
            { bottom: 0, height: 12 }
        );
        drawIslandFirs({ at, fill, pine, rand }, { distantFir, fir, deep });

        cottage(art, palette);
        tower(art, palette);
        rocks(art, deep);
        steps(art, palette);
        // Broken reflections anchor the wooded point to the water.
        wave(deep, [-413, 4, 126, 4]);
        wave(peach, [-377, 5, 54, 2]);
        wave(deep, [-327, 8, 79, 3]);
        wave(deep, [-244, 4, 131, 4]);
        for (let x = -120; x < 180; x += 4)
            wave(rand() < 0.6 ? peach : deep, [x, rand(2, 13), rand(3, 56), rand(1, 4)]);
    });
}
