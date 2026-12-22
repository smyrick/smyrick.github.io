import { Shore } from './shore.ts';

import type { Brushes } from './wildlife-brushes.ts';

// Keep the flight order stable for saved crossings. The log and pier share
// these close-ups, with the feet at (0, 0) on top of the piling.
export const birds = (
    [
        {
            id: 'gulls',
            name: 'Glaucous-winged gulls',
            label: 'Gulls',
            weight: 54,
            width: 114,
            height: 66,
            scale: 1.92,
            paint: gull,
        },
        {
            id: 'eagle',
            name: 'Bald eagle',
            weight: 16,
            width: 112,
            height: 98,
            scale: 1.86,
            paint: eagle,
        },
        {
            id: 'geese',
            name: 'Canada geese',
            weight: 30,
            width: 118,
            height: 94,
            scale: 1.72,
            paint: goose,
        },
        {
            ...Shore.wildlife.find((animal) => animal.id === 'heron')!,
            label: 'Heron',
            scale: 2.12,
            paint: Shore.perchedHeron,
        },
    ] as const
).map((bird) => ({ ...bird, place: 'Sky & pier' }));

function gull({ fill, dot, turn, eye, sway, pale }: Brushes) {
    // Pink legs and a pale grey mantle that continues to the wingtips.
    fill('#a95249', 'M-13 -23L-7 -10L-8 -2L-11 0L2 0L-5 -3L-4 -12L-6 -24Z');
    fill('#f29c78', 'M3 -22L6 -11L5 -3L2 0H17L8 -3L9 -11L10 -23Z');
    fill('#ffd49d', 'M8 -16L7 -3L14 -1L9 -3L10 -15Z');
    fill('#d4dad4', 'M-20 -33L-50 -33L-46 -28L-51 -27L-23 -22L-8 -23Z');
    fill('#fff5dc', 'M-39 -35Q-16 -37 5 -43L22 -52Q34 -48 33 -32Q31 -14 6 -15Q-12 -16 -39 -35Z');
    fill('#bbc6c8', 'M-35 -32L24 -33Q18 -19 4 -19Q-6 -19 -17 -23L-8 -18Z');
    fill('#8299ab', 'M-51 -41Q-29 -37 -12 -42Q7 -48 17 -36Q12 -24 -13 -26L-35 -31L-29 -32L-45 -35Z');
    fill('#537389', 'M-52 -42L-11 -34L-27 -34L-13 -30L-37 -32L-32 -34L-47 -36L-41 -37Z');
    fill('#aec3c8', 'M-33 -39Q5 -53 15 -36Q4 -40 -8 -35L-3 -38L-19 -35L-15 -38Z');
    fill('#eaf1dd', 'M-50 -42L-42 -40L-45 -38ZM-42 -37L-36 -36L-38 -34ZM-35 -33L-27 -32L-30 -31Z');
    turn([22, -39], 0.11 * sway, () => {
        fill('#fff7df', 'M6 -41Q14 -45 15 -54C17 -66 37 -66 39 -54L38 -47Q28 -46 33 -35L20 -31Z');
        fill('#e0e1d3', 'M14 -53Q14 -43 29 -39L22 -39L26 -36L12 -41L7 -41Z');
        fill('#ef8d35', 'M36 -54L52 -51L54 -47L49 -46L37 -48Z');
        fill('#ffcd53', 'M36 -54L52 -51L54 -48L48 -50L36 -50Z');
        dot('#c9462c', [48, -47.5], 1.45);
        dot(pale, [30, -55], 3.2);
        dot('#d4834b', [30, -55], 2.35);
        eye(30, -55);
    });
}

function eagle(paint: Brushes) {
    const { fill, ink, shadow, turn, sway } = paint;
    // The white tail peeks out below the long, folded flight feathers.
    fill('#b6c1c3', 'M-26 -37L-53 -10Q-48 -3 -36 -2L-11 -24Z');
    fill('#fff6dc', 'M-22 -31L-53 -10L-49 -7L-42 -12L-47 -6L-42 -4L-31 -15L-40 -3L-36 -2L-16 -23Z');
    fill('#d87b29', 'M6 -21L7 -6Q1 -6 0 -2L6 -3L10 -1L14 -3L18 -1Q19 -4 12 -6L12 -20Z');
    fill('#ffc144', 'M-11 -18L-10 -6Q-16 -6 -16 -1L-11 -3L-8 0L-4 -3L2 -1Q3 -5 -5 -6L-4 -20Z');
    fill('#ffda71', 'M-9 -12L-6 -13L-7 -6L0 -3L-9 -4ZM8 -12L11 -14L10 -6L17 -3L8 -4Z');
    fill('#b46028', 'M-10 -4L-8 -2L-7 -4L-5 -4L-8 0ZM10 -4L13 -4L10 -1L8 -2Z');
    fill(
        ink,
        'M-13 -4Q-19 -3 -15 3Q-16 -1 -13 -2ZM-9 -2Q-10 2 -7 3L-7 -2ZM0 -3Q2 -2 2 2Q6 -2 0 -3M16 -4Q19 -2 17 2Q23 -1 16 -4'
    );
    fill(
        shadow,
        'M-30 -38Q-22 -71 5 -75L22 -67C36 -45 20 -33 15 -16Q14 -12 6 -13L4 -17L0 -18Q-3 -11 -12 -13L-17 -23Z'
    );
    fill('#50303a', 'M5 -39Q14 -27 11 -18L8 -21L7 -17L2 -23Q2 -15 -10 -16L-13 -23Z');
    fill('#674039', 'M1 -68L24 -63Q34 -42 14 -26L15 -31L8 -24L8 -31L2 -29L5 -40Z');
    fill('#965439', 'M8 -65L23 -65Q34 -48 18 -35L20 -43L15 -40L16 -51L11 -47Z');
    fill('#d9894b', 'M20 -64Q29 -57 25 -46L23 -54L20 -50L19 -58L16 -55Z');
    fill(
        ink,
        'M-51 -14Q-45 -20 -35 -46Q-18 -78 6 -68C27 -49 -11 -24 -26 -17L-22 -23Q-32 -13 -47 -11L-41 -17Z'
    );
    fill(
        '#46313a',
        'M-45 -19C-34 -38 -32 -70 -1 -71Q20 -69 10 -45Q6 -37 -7 -33L-4 -39Q-14 -28 -24 -27L-20 -32Z'
    );
    fill(
        '#674039',
        'M-34 -38Q-21 -72 1 -70Q14 -68 10 -52Q8 -46 -3 -43L0 -48L-13 -42L-10 -48L-22 -42L-20 -46Z'
    );
    fill('#976047', 'M-27 -50Q-15 -72 4 -69Q11 -65 10 -59L5 -61L1 -56L-1 -60L-10 -54L-8 -58Z');
    fill('#c38659', 'M-24 -54Q-13 -68 -3 -68L-14 -59L-13 -63ZM-21 -50L-9 -55L-15 -50ZM-5 -52L5 -57L0 -52Z');
    fill('#80504a', 'M-29 -39L-13 -44L-22 -38ZM-16 -37L-3 -43L-9 -37ZM-5 -32L7 -43L3 -36Z');
    fill('#373045', 'M-47 -16L-29 -35L-34 -26ZM-37 -18L-19 -31L-23 -26ZM-28 -19L-10 -29L-15 -24Z');
    turn([12, -71], 0.06 * sway, () => eagleHead(paint));
}

function eagleHead({ fill, dot, ink, pale }: Brushes) {
    fill(
        '#fff5dc',
        'M-10 -66C1 -75 -1 -92 16 -94Q29 -96 34 -85L32 -77Q23 -74 27 -58L23 -61L22 -57L16 -63L15 -59L8 -65L6 -62L3 -67L-3 -64L-2 -69Z'
    );
    fill(
        '#b9c8ca',
        'M-10 -66Q-3 -73 2 -85L2 -78L7 -82L4 -74L9 -76L9 -71L17 -65L13 -66L15 -61L7 -68L6 -64L3 -68L-3 -65L-2 -69Z'
    );
    fill('#fffef0', 'M4 -85Q12 -100 29 -91L33 -86L24 -88L15 -85L17 -88L9 -82L10 -86Z');
    fill('#ead7b5', 'M14 -84L30 -86L32 -78L24 -75L26 -70L19 -76L23 -79Z');
    dot('#663925', [24, -84], 2.6);
    dot('#ffc548', [24, -84], 2);
    dot(ink, [24.4, -84], 1.24);
    dot('#ffffff', [24.8, -84.6], 0.55);
    fill(pale, 'M13 -88Q23 -89 32 -84L26 -85Z');
    // The lower mandible ends behind the hook of the upper bill.
    fill('#df822c', 'M27 -84L38 -81L40 -76Q32 -74 25 -80Z');
    fill('#82492c', 'M25 -80Q33 -78 40 -80L41 -78Q30 -77 25 -80Z');
    fill('#ffbe36', 'M28 -85C39 -86 47 -81 41 -72Q41 -80 34 -79L25 -80Z');
    fill('#ffe174', 'M28 -85Q42 -86 43 -77Q40 -83 27 -82Z');
    fill('#965128', 'M31 -83Q35 -83 35 -81L31 -82Z');
}

function goose({ fill, turn, dot, ink, pale, sway }: Brushes) {
    fill(ink, 'M-13 -23L-7 -10L-9 -3L-13 0H2L-6 -4L-4 -11L-5 -25ZM3 -25L6 -10L4 -4L2 -1L18 0L9 -5L11 -19Z');
    fill('#b88a60', 'M-45 -39Q-20 -47 7 -51L26 -55Q41 -43 29 -28Q20 -16 1 -17Q-21 -18 -45 -39Z');
    fill('#e5c299', 'M-34 -33Q16 -6 30 -43L28 -51L36 -44Q40 -17 1 -17L-12 -20Z');
    fill(pale, 'M-49 -39L-8 -31Q-5 -19 11 -18Q-15 -14 -32 -28Z');
    fill(ink, 'M-53 -42L-22 -42L-35 -36L-47 -36L-44 -38Z');
    fill('#573e41', 'M-46 -41L-13 -49Q8 -58 19 -39Q16 -23 -10 -27L-38 -35L-32 -36Z');
    fill('#805648', 'M-40 -41Q-25 -47 -5 -52Q14 -55 19 -39L13 -42L12 -36L5 -39L3 -34L-7 -38L-14 -35Z');
    fill('#c09268', 'M-38 -41Q-16 -51 -2 -52L-12 -48L-9 -46L-23 -44L-17 -42ZM-15 -41L-3 -39L7 -41L-1 -37Z');
    fill('#eac29a', 'M-9 -47L-2 -49L3 -46L-2 -47ZM4 -44L9 -46L14 -41L9 -44ZM-22 -35L4 -31L-12 -31Z');
    // A long, curved black neck and a white strap under the cheek.
    turn([23, -49], 0.045 * sway, () => {
        fill(
            ink,
            'M4 -51C24 -58 16 -72 22 -84Q27 -98 43 -87L45 -82L55 -78L56 -74L38 -75Q27 -73 33 -56L37 -44Q31 -39 22 -43Z'
        );
        fill('#2b3949', 'M12 -49Q25 -59 22 -74L26 -82Q23 -60 31 -48L24 -51L26 -46Z');
        fill(pale, 'M24 -79Q31 -86 37 -80L40 -75Q36 -70 31 -71L27 -75Z');
        fill('#8398a4', 'M43 -81L55 -78L45 -79Z');
        dot('#ca935b', [38, -84], 1.9);
        dot(ink, [38, -84], 1.4);
        dot(pale, [38.5, -84.5], 0.56);
    });
}
