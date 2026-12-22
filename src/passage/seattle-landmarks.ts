import type { ArtTools } from './art-tools.ts';

interface Sketch extends Pick<ArtTools, 'fill' | 'line' | 'at' | 'circle'> {
    rect(color: string, x: number, y: number, width: number, height: number): void;
}
export interface Palette {
    day: boolean;
    fir: string;
    peach: string;
    glow: string;
    deep: string;
    harbor: string;
}
// Looking east across Elliott Bay. Compress the gaps between neighborhoods
// to keep Seattle Center and Pioneer Square in the same view on a phone.
export function drawLandmarks(art: Sketch, palette: Palette) {
    art.at(-99, -40, 1, () => scienceCenter(art, palette));
    art.at(0, -312, 0.81, () => spaceNeedle(art, palette));
    art.at(249, 0, 1, () => columbiaCenter(art, palette));
    art.at(333, 0, 1, () => smithTower(art, palette));
}

function spaceNeedle({ at, fill, rect, line, circle }: Sketch, { day, fir, peach, glow }: Palette) {
    fill(
        fir,
        'M-2 0L0 -47 2 0Z M-5 -4H5V6H-5Z M-20 7L-9 1H9L20 7V10H-20Z M-43 19L-22 10H22L43 19Z M-42 21H42L36 26H-36Z M-34 27H34L27 43H-27Z M-27 45H27L15 54H-15Z'
    );
    rect(fir, -4.5, 50, 9, 315);
    for (let i = -1; i <= 1; i += 2)
        at(
            0,
            0,
            i,
            () => {
                fill(fir, 'M16 51Q-10 170 47 365L38 360Q-7 165 12 50Z');
                fill(fir, 'M24 49Q6 83 6 169L6 90 11 54Z');
                fill(fir, 'M5 160L8 192 12 205 6 196Z M4 187L17 261 22 277 5 218Z');
                if (!day) line('#ffda9766', 'M14 53Q-8 169 39 341', 2.7);
            },
            1
        );
    if (!day) {
        fill(glow, 'M-37 18L-18 11H18L37 18Z');
        line(peach, 'M-33 26H33M-25 45H25', 1.8);
    }
    rect(fir, -14, 127, 28, 9);
    rect(fir, -12, 138, 24, 3);
    for (let i = -29; i < 32; i += 5) rect(peach, i, 31, 2.7, 5.6);
    circle('#ca4532', 0, -48, 2.3);
}

function scienceCenter({ at, fill, line, rect }: Sketch, { day, fir, harbor, peach }: Palette) {
    // Five open lattice towers above the low pavilions and Laser Dome.
    const porcelain = day ? '#fff7da' : '#ffdda1';
    const shadow = day ? '#53909a' : '#ad646a';
    for (const [x, y] of [
        [-23, -6],
        [18, -5],
        [-43, 1],
        [40, 1],
        [-2, 2],
    ]) {
        at(x, y, 1, () => {
            const arch = 'M-10 0V-50Q-10 -68 0 -77Q10 -68 10 -50V0';
            line(fir, arch, 6);
            line(shadow, 'M-6 0V-47Q-6 -64 3 -74L13 -66V0', 2.7);
            line(porcelain, arch, 3.4);
            line(porcelain, 'M-10 -49V-77H10V-49M-10 -76L9 -59M10 -76L-9 -59', 2);
        });
    }
    fill(shadow, 'M-75 2Q-73 -28 -55 -28Q-37 -28 -34 2Z');
    fill(porcelain, 'M-75 2Q-73 -29 -52 -28Q-65 -22 -65 2Z');
    rect(harbor, -50, -14, 111, 30);
    rect(porcelain, -51, -16, 113, 4);
    for (let x = -49; x < 56; x += 9) line(peach, `M${x} 3v-11l4 -5 4 5v11`, 2);
}

function columbiaCenter({ rect, line, at }: Sketch, { day, fir, deep, glow, peach, harbor }: Palette) {
    // Three interlocking volumes. Narrow horizontal bands follow the dark,
    // concave glass on the west face, with a sliver of reflected sky at left.
    const glass = day ? '#1a4c59' : '#292341';
    const edge = day ? '#699b9a' : '#bb7169';
    for (const [x, height, width] of [
        [-39, 208, 19],
        [18, 285, 23],
        [-21, 354, 42],
    ]) {
        at(x, -height, 1, () => {
            rect(deep, 0, 0, width, height);
            rect(glass, 1, 1, width * 0.68, height - 1);
            rect(edge, 0, 1, 2.5, height - 1);
            rect(fir, width - 6, 0, 4, height);
            for (let y = 8; y < height - 24; y += 5) {
                line(harbor, `M1 ${y}q${width / 2} 2 ${width - 3} 0`, 1.4);
                if ((y + height) % 7 < 3) rect(glow, 4 + ((y * y) % (width - 11)), y - 2, 5, 1.7);
            }
            rect(peach, 0, 0, width - 2, 1.6);
        });
    }
}

function smithTower({ fill, rect, line, circle }: Sketch, { day, peach, fir, deep, glow }: Palette) {
    // Terra-cotta base, narrower shaft, observation balcony and tiled pyramid.
    const tile = day ? '#ffe7bf' : '#efaa83';
    const shade = day ? '#82a9a4' : '#835776';
    rect(tile, -34, -90, 47, 90);
    rect(shade, -34, -90, 11, 90);
    rect(tile, -12, -144, 25, 144);
    rect(shade, 4, -144, 9, 144);
    for (let x = -31; x < 13; x += 5) {
        for (let y = x < -12 ? -83 : -136; y < -30; y += 7) {
            rect((x + y) % 9 === 0 ? glow : fir, x, y, 2.7, 4.5);
        }
    }
    rect(tile, -36, -94, 24, 5);
    rect(deep, -36, -89, 24, 2);
    rect(tile, -16, -150, 32, 7);
    rect(fir, -15, -144, 30, 3);
    fill(deep, 'M-14 -150L0 -183L14 -150Z');
    fill(shade, 'M-14 -150L0 -183L3 -150Z');
    line(tile, 'M-14 -150L0 -183L14 -150', 1.7);
    for (const x of [-6, 0, 6]) rect(peach, x - 1, -158, 2, 3);
    rect(fir, -1, -195, 2, 14);
    circle(glow, 0, -184, 3.5);
}
