import { Shore } from './shore.js';

// Reuse the field guide illustrations, sized for the top of the piling.
function pierBird(id, scale) {
    const bird = Shore.wildlife.find((entry) => entry.id === id);
    const paint = id === 'heron' ? Shore.perchedHeron : bird.paint;
    return { ...bird, place: 'On the pier', scale, paint };
}

export const pierBirds = [
    pierBird('heron', 1.71),
    pierBird('puffin', 1.36),
    pierBird('jay', 1.08),
    pierBird('owl', 1.5),
];

// Distance from the perch, exposed height, perspective scale and water depth.
const piles = [
    [-273, 74, 0.27, 0.437],
    [-247, 99, 0.32, 0.462],
    [-207, 141, 0.42, 0.503],
    [-161, 68, 0.56, 0.565],
    [-99, 163, 0.664, 0.63],
    [0, 195, 1, 0.756],
    [122, 109, 1.19, 0.879],
];

export function createPier(art) {
    const { at, ease, plate, rand, ctx } = art;
    const posts = piles.map(([offset, height, size, depth]) => {
        const h = height / size;
        const paint = plate(-80, -h - 10, 160, h + 200, 1.6, () => {
            at(0, 0, rand(0.81, 1.08), () => paintPile(art, h), 1);
        });
        return { offset, height, size, depth, paint };
    });
    return function drawPier(view, time, bird) {
        const { small, width, height, horizon, sea, progress } = view;
        const edge = small ? 0.807 : 0.917;
        const scale = small ? Math.min(1.357, height / 1250) : Math.min(1.179, height / 890);
        for (const post of posts) {
            // The nearest piles sweep past more quickly than the far end of the pier.
            const start = 2.13 + 0.09 * post.size;
            const slide = ease((progress - start) / (2.965 - start));
            const x = width * (edge - (1 - slide) * (0.99 + 0.15 * post.size)) + scale * post.offset;
            const y = horizon + sea * (post.depth + (0.99 - slide) * 0.38);
            const size = scale * post.size;
            if (x < -160) continue;
            post.paint(x, y, size);
            if (post.offset === 0) {
                const zoom = bird.scale * size;
                at(x, y - post.height * scale, -zoom, () => Shore.perch(ctx, bird, time), zoom);
            }
        }
    };
}

function paintPile(art, h) {
    const { at, fill, clip } = art;
    reflections(art);
    at(0, -h, 1, () => {
        const body = new Path2D(
            `M-31 0L-27 -3L-22 -1L-20 -3L-11 2L-5 -1L5 1L13 -4L19 0L32 -1L30 51L32 ${h - 13}L27 ${h}L15 ${h + 2}H-26L-34 ${h - 11}L-32 62Z`
        );
        fill('#15142d', body);
        at(0, 0, 1, () => {
            clip(body);
            timber(art, h);
            barnacles(art, h);
        });
        fill('#cf7957', 'M-31 0L-24 -5L-11 -4L3 -7L7 -4L21 -5L32 -1L18 1L4 1L-5 3L-23 1Z');
        fill('#f6bb77', 'M-31 0L-24 -5L-16 -3L-9 -4L-12 -1Z M9 -4H21L26 -2Z');
    });
    const { wave, rand, opacity } = art;
    for (let i = 0; i < 36; i++) {
        const light = i % 2 ? '#ffad75' : '#ffe1b4';
        opacity(rand(0.26, 0.9));
        wave(i % 3 ? '#171332' : light, rand(-58, 60), rand(-6, 15), rand(3, 43), rand(1.1, 3.4));
    }
}

function reflections({ wave, rand, opacity }) {
    for (let i = 0; i < 41; i++) {
        const y = rand(3, 186);
        const x = rand(-24, 24) + Math.sin(y * 0.07) * y * 0.035;
        opacity(rand(0.3, 0.95) * (1 - y / 190));
        wave(i % 8 ? '#0a1530' : '#e79367', x, y, rand(15, 80), rand(2, 9));
    }
    opacity(1);
}

function timber({ fill, line, rect, rand, opacity }, h) {
    fill('#6a4050', 'M-33 0L-6 0L-8 19L-14 26L-9 40L-19 88L-21 154L-35 184Z');
    fill('#b35a49', 'M-38 -10L-24 -12L-25 18L-22 22L-31 142L-40 201Z');
    fill('#f7b06c', 'M-35 3L-28 -1L-30 39L-33 74Z');
    for (let i = 0; i < 38; i++) {
        const x = rand(-31, 30);
        const highlight = x < -16 ? '#ffbe75' : '#77414e';
        opacity(rand(0.3, 0.89));
        fill(
            i % 3 ? '#101128' : highlight,
            `M${x} ${rand(0, h * 0.9)}l${rand(-3, 2)} ${rand(13, 75)}l${rand(-4, 1)} ${rand(-37, -8)}Z`
        );
    }
    opacity(1);
    rect('#0b1026a1', -36, h * 0.68, 78, h);
    for (const y of [13, 19]) {
        fill('#0c1228', `M-39 ${y}q44 7 78 -1v9q-32 6 -78 0Z`);
        line('#985548', `M-37 ${y}q17 4 44 3`, 1.9);
        rect('#d38258', -28, y + 2, 3, 3);
    }
}

function barnacles({ rand, circle }, h) {
    for (let i = 0; i < 100; i++) {
        const x = rand(-34, 34);
        const y = h - rand() ** 2 * 68;
        const r = rand(1, 4);
        circle(x < -15 ? '#a65340' : '#34253f', x, y, r);
        circle(x < -15 ? '#f1aa65' : '#855251', x - 0.3 * r, y - 0.3 * r, 0.52 * r);
    }
}
