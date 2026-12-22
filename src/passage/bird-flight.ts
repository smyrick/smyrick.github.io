import type { ArtTools } from './art-tools.ts';

interface Flight extends Pick<ArtTools, 'ctx' | 'at' | 'fill' | 'circle'> {
    ink: string;
}
// Positions relative to the lead bird, followed by each bird's scale.
const flocks = {
    geese: [
        [0, 0, 1],
        [-40, -21, 0.82],
        [-80, -42, 0.65],
        [-42, 20, 0.88],
        [-84, 40, 0.76],
        [-126, 58, 0.71],
    ],
    gulls: [
        [0, 0, 1],
        [63, -38, 0.64],
        [91, 24, 0.49],
        [-26, 42, 0.47],
        [143, -18, 0.38],
    ],
};

export function drawFlight(art: Flight, bird: keyof typeof flocks | 'eagle' | 'heron', time: number) {
    if (bird === 'heron') return heron(art, time);
    if (bird === 'eagle') return eagle(art, time);
    const { at, fill, ink } = art;
    for (const [x, y, size] of flocks[bird]) {
        at(x, y, size, () => {
            const beat = 0.46 + 0.68 * Math.sin(time * 3 + x + y);
            at(
                0,
                0,
                1,
                () => fill(ink, 'M-22 -6Q-11 -9 0 0Q12 -10 21 -5Q11 -7 1 5L-1 5Q-10 -6 -22 -6'),
                beat
            );
            if (bird === 'geese') fill(ink, 'M-10 0L4 -1L15 0L18 -2H22L24 1L5 3L0 5Z');
        });
    }
}

function eagle({ ctx, at, fill, ink, circle }: Flight, time: number) {
    ctx.rotate(-0.08 + 0.12 * Math.sin(time * 0.41));
    const wing = 1 + 0.3 * Math.sin(time * 1.6);
    at(
        0,
        0,
        0.9,
        () => {
            fill(
                ink,
                'M-6 1Q-56 -8 -80 -26L-96 -37L-77 -31L-92 -42L-72 -35L-82 -44L-62 -37L-65 -42Q-24 -32 4 -11L1 3Z'
            );
            fill(
                ink,
                'M-10 -4Q24 -39 63 -36L86 -40L76 -34L95 -36L81 -28L98 -28L79 -21L94 -19Q58 -13 46 -9L4 3Z'
            );
        },
        wing
    );
    // Shade the underside of the white tail and throat against the bright horizon.
    fill('#829eac', 'M-18 0L-40 3L-37 16L-13 7Z');
    fill('#fff8df', 'M-18 0L-40 3L-38 11L-29 8L-36 13L-13 7Z');
    fill(ink, 'M-25 3Q-6 -14 17 -7L21 1Q6 12 -22 8Z');
    fill('#829eac', 'M12 -3L29 -6L25 1L10 6L15 1Z');
    fill('#fff8df', 'M9 -5Q23 -15 29 -6L26 0L14 3L16 0L9 1L13 -3Z');
    fill('#ffb84d', 'M26 -6Q36 -7 34 0L32 -2L25 -2Z');
    circle(ink, 24, -6, 1.25);
}

function heron({ at, fill, ink, circle }: Flight, time: number) {
    // In flight the neck folds back against the breast and the legs trail straight behind.
    const beat = 0.3 + 0.74 * Math.sin(2.4 * time + 1.2);
    at(
        0,
        0,
        1,
        () => {
            fill(ink, 'M-12 0L-3 -31Q10 -48 48 -46L41 -41L53 -43L41 -36L48 -36L19 -24L10 2Z');
        },
        beat
    );
    fill(ink, 'M-14 -2L-62 4L-72 3L-66 6L-73 8L-16 2ZM-15 1L-57 8L-69 10L-61 11L-16 4Z');
    fill(ink, 'M-33 4Q-7 -15 20 -3L28 4Q23 14 -8 7L-19 3Z');
    fill('#53758b', 'M8 -5Q23 6 25 0Q8 -14 30 -17L40 -9L30 -8Q39 4 28 8Q18 11 8 -5Z');
    fill('#a3bcca', 'M21 5Q31 3 23 -7L28 -9Q41 5 25 7Z');
    fill('#fff0cd', 'M20 -13Q31 -21 40 -12L37 -9L24 -10L30 0Q25 -1 19 -8Z');
    fill(ink, 'M10 -12L27 -18Q35 -20 40 -13L32 -15Z');
    fill('#e08d36', 'M36 -14L64 -10L36 -9Z');
    circle(ink, 34, -14, 1.5);
    at(
        0,
        0,
        1,
        () => {
            fill(
                ink,
                'M6 2Q1 -22 -19 -35Q-46 -39 -64 -51L-55 -40L-67 -45L-57 -35L-67 -39Q-52 -20 -32 -16L-12 4Z'
            );
            fill('#54738a', 'M5 -2Q-6 -33 -26 -35L-51 -39L-34 -31L-41 -31L-18 -23Z');
        },
        beat
    );
}
