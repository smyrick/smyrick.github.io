import type { Brushes } from './wildlife-brushes.ts';

function heron({ fill, eye, turn, sway, ink, pale }: Brushes) {
    fill('#eeaa55', 'M-10 -30L-11 -16L-13 0H-10L-9 -17L-6 -31ZM2 -27L6 -14L5 0H7L9 -15L6 -31Z');
    fill('#53738a', 'M-31 -27Q-17 -46 4 -45L14 -52Q21 -38 9 -27Q-3 -20 -20 -28Z');
    fill('#253452', 'M-34 -25Q-24 -33 -10 -36L5 -38Q-2 -30 -23 -27L-19 -30Z');
    fill('#aec4c9', 'M-24 -34Q-14 -48 6 -43L-7 -38L-5 -41Z');
    turn([10, -40], 0.054 * sway, () => {
        fill('#f6d6a7', 'M3 -30C25 -57 -19 -53 6 -74L13 -71C-3 -58 32 -54 10 -29L8 -25L8 -32Z');
        fill('#7799a7', 'M13 -34Q18 -48 7 -53Q-9 -61 6 -74C-20 -55 18 -54 4 -36Z');
        fill(pale, 'M-1 -68Q1 -84 20 -76L24 -71L11 -68Z');
        fill(ink, 'M-18 -69Q-10 -71 1 -77Q9 -83 19 -76L4 -74Z');
        fill('#e9973b', 'M17 -76L42 -71L18 -70Z');
        eye(15, -75);
    });
}
function puffin({ fill, dot, eye, turn, sway, ink, pale }: Brushes) {
    fill('#f68026', 'M-9 -11L-9 -1H4L-4 -5L0 -13ZM3 -12L4 -2L15 -1L9 -5L10 -13Z');
    fill(ink, 'M-31 -13L-21 -23Q-25 -49 -3 -52L10 -44Q21 -25 6 -9Q-9 -6 -15 -14Z');
    fill(pale, 'M8 -43Q23 -28 8 -12Q0 -6 -8 -13L-3 -35Z');
    fill('#354365', 'M-25 -16Q-21 -42 -7 -42Q9 -39 -6 -26L-19 -19L-16 -24Z');
    turn([0, -43], 0.078 * sway, () => {
        dot(ink, [2, -47], 16);
        fill('#f8ce72', 'M8 -58Q-12 -60 -23 -36L-15 -41L-18 -35L-2 -49Z');
        fill(pale, 'M-5 -49Q6 -63 15 -50L14 -39Q1 -30 -5 -49Z');
        fill('#fe6828', 'M13 -51Q29 -51 32 -35L16 -39L10 -41Z');
        fill('#ffac36', 'M15 -52L20 -51L16 -39L12 -41Z');
        dot('#ef5a27', [7, -48], 3);
        eye(7, -48);
    });
}
function owl({ fill, dot, turn, sway, ink, pale }: Brushes) {
    fill('#a99286', 'M-9 -15L-10 0L-2 -1L0 -16ZM5 -14L4 0L13 -1L11 -14Z');
    fill('#c4c7c7', 'M-23 -1L-19 -32Q-19 -62 6 -49Q28 -42 17 -13Q12 -4 1 -4L-11 -10Z');
    fill(pale, 'M-16 -44Q7 -58 19 -40Q27 -9 5 -6L-3 -8L-4 -30Z');
    fill('#74879b', 'M-20 -4Q-25 -40 -12 -44Q2 -45 -3 -27Z');
    fill('#eff1de', 'M-19 -23Q-19 -47 -10 -44L-4 -40L-16 -36L-8 -34L-17 -30L-10 -30Z');
    fill('#877583', 'M3 -25L10 -23L6 -21ZM8 -30L15 -29L11 -27ZM1 -34L7 -32L4 -30ZM11 -18L18 -18L14 -16Z');
    turn([0, -52], 0.13 * sway, () => {
        fill('#fff4d8', 'M-22 -55Q-19 -71 1 -70Q22 -70 23 -54Q21 -37 0 -36Q-22 -39 -22 -55');
        fill('#cec3ad', 'M-18 -59Q-9 -61 1 -54Q7 -60 20 -58L15 -47L2 -42L-14 -47Z');
        for (const x of [-8, 11]) {
            dot(ink, [x, -53], 5);
            dot('#ffb923', [x, -53], 4);
            dot(ink, [x + sway, -53], 2.55);
        }
        fill(ink, 'M-2 -49L5 -49L1 -42Z');
    });
}
function jay({ fill, dot, turn, sway, ink }: Brushes) {
    fill(ink, 'M-5 -29L-11 -6L-5 -6L-7 -10L0 -26ZM6 -28L7 -4L15 -2L10 -7L10 -26Z');
    turn([-9, -26], 0.12 * sway, () => fill('#215094', 'M-8 -37L-50 -7L-45 1L-4 -24Z'));
    fill('#2362a7', 'M-29 -18Q-21 -36 6 -50L25 -39Q18 -10 -9 -23Z');
    fill('#4ec1cb', 'M-19 -28Q0 -47 9 -39Q7 -33 -12 -27L-9 -32Z');
    fill('#143661', 'M-25 -21L-13 -31L-9 -29L-4 -35L0 -32L8 -38Q2 -25 -25 -21');
    turn([12, -40], 0.08 * sway, () => {
        fill(ink, 'M2 -39Q10 -51 1 -70L13 -60L12 -65L26 -55L30 -50L44 -45L28 -44L19 -30Z');
        fill('#3289c9', 'M16 -58Q24 -58 25 -53L20 -54Z M6 -43L17 -34L9 -35L15 -29L-2 -39Z');
        dot('#fbeace', [23, -51], 2);
        dot(ink, [23, -51], 1.25);
    });
}
export function perchedHeron(paint: Brushes) {
    heron(paint);
    paint.fill('#f9bc69', 'M-13 -2L-10 -2L-7 -1L-3 1L-11 0L-17 1Z M5 -2H7L16 0L8 0L5 1L1 0Z');
    paint.fill('#314460', 'M-29 -26L-36 -26L-30 -29L-33 -29L-20 -33L-7 -34L-28 -25L-24 -28Z');
    paint.fill('#8eaab7', 'M-4 -39Q-14 -33 -24 -33Q-13 -36 -8 -41L-12 -37Z M-18 -38Q-11 -45 2 -42Z');
}

export const shoreBirds = { heron, puffin, owl, jay };
