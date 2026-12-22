import type { ArtTools } from './art-tools.ts';

interface Trees extends Pick<ArtTools, 'at' | 'fill' | 'rand'> {
    pine(point: [number, number], height: number, color: string): void;
}
// Uneven, overlapping boughs keep the crowns legible from across the water.
// Each tree is anchored at the foot of its trunk, 100 units below its tip.
const crown =
    'M0 -100L1 -95 3 -93 1 -93 3 -90 5 -88 2 -89 4 -83 8 -79 5 -79 3 -81 ' +
    'Q5 -74 10 -72L8 -72 10 -69 4 -72 8 -65 14 -61 9 -62 11 -59 4 -63 ' +
    'Q8 -55 16 -52L12 -52 14 -49 7 -52 11 -46 18 -42 13 -42 15 -39 7 -43 ' +
    'L13 -35 21 -31 17 -31 18 -28 10 -32 14 -26 23 -21 19 -21 21 -18 12 -21 ' +
    'L18 -14 24 -11 18 -11 20 -8 2 -14 2 0H-2L-2 -14 -15 -10 -13 -13 -22 -11 ' +
    'Q-14 -16 -10 -24L-19 -21 -16 -24 -23 -23 -13 -30 -8 -37 -17 -33 -15 -36 ' +
    'L-20 -36Q-10 -41 -7 -48L-15 -44 -13 -47 -18 -46 -9 -54 -6 -60 ' +
    'L-13 -56 -11 -59 -15 -58Q-6 -64 -4 -70L-11 -66 -9 -69 -12 -69 -6 -74 ' +
    'L-3 -80 -8 -76 -7 -79 -9 -78 -4 -84 -2 -89 -5 -87 -1 -94 -3 -93Z';

const tallFir =
    'M0 -100L1 -96 3 -94 1 -95 2 -91 6 -89 3 -89 5 -87 1 -89 ' +
    'Q3 -84 7 -82L4 -83 6 -80 2 -82 6 -76 10 -74 8 -74 10 -72 4 -74 ' +
    'L7 -70 6 -70 13 -66 8 -67 10 -65 5 -67Q7 -62 15 -59L11 -59 13 -56 ' +
    'L6 -60 9 -55 15 -52 12 -52 17 -49 10 -50 12 -48 5 -51 ' +
    'Q8 -45 19 -40L14 -41 16 -38 7 -42 11 -37 18 -34 16 -34 20 -31 13 -32 ' +
    'L17 -29 9 -32 14 -26 23 -22 18 -22 20 -19 14 -21 19 -16 24 -14 ' +
    'L17 -14 20 -12 2 -16 2 0H-2L-2 -14 -17 -10 -14 -13 -22 -12 -17 -15 ' +
    'L-24 -14Q-14 -19 -10 -25L-18 -22 -15 -25 -22 -24 -13 -30 -16 -30 -9 -35 ' +
    'L-19 -32 -16 -35 -21 -35 -11 -40 -6 -45 -13 -42 -12 -44 -17 -43 ' +
    'Q-8 -49 -6 -54L-14 -51 -12 -54 -17 -53 -10 -58 -12 -58 -5 -64 ' +
    'L-11 -61 -9 -64 -14 -63 -7 -68 -3 -74 -10 -70 -8 -73 -11 -72 ' +
    'L-5 -77 -2 -82 -7 -79 -6 -81 -8 -81 -2 -87 -5 -85 -1 -92 -4 -90Z';

export function drawIslandFirs(
    { at, fill, pine, rand }: Trees,
    { distantFir, fir, deep }: Record<'distantFir' | 'fir' | 'deep', string>
) {
    // A low, fine-textured stand behind three groups of larger firs.
    for (let i = 0; i < 70; i++) {
        const x = rand(-411, -103);
        const rise = 1 - Math.abs(x + 218) / 265;
        pine([x, -18], rand(66, 136) * rise, distantFir);
    }
    pine([-295, -32], 93, distantFir);
    pine([-165, -39], 97, distantFir);
    const tree = (x: number, height: number, spread: number) => {
        const shape = height > 120 ? tallFir : crown;
        at([x, -32, (height * spread) / 100], () => fill(fir, shape), height / 100);
    };
    tree(-398, 29, 1.28);
    tree(-382, 49, -1.16);
    tree(-361, 79, 0.98);
    tree(-345, 55, -1.12);
    tree(-301, 87, 1.05);
    tree(-273, 149, -0.89);
    tree(-249, 114, 1.08);
    tree(-210, 202, 0.96);
    tree(-177, 108, -0.93);
    tree(-143, 136, -0.87);
    tree(-119, 68, 1.08);
    at([-319, -24, -0.92], () => fill(deep, crown), 0.85);
    at([-249, -39, 1.2], () => fill(deep, crown), 1.08);
    at([-188, -45, -1.19], () => fill(deep, crown), 1.26);
    at([-148, -40, 0.89], () => fill(deep, tallFir), 0.75);
}
