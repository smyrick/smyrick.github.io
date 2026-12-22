import { profiles } from './wildlife.ts';
import { brushes, type Brushes } from './wildlife-brushes.ts';
import { mammals } from './shore-mammals.ts';
import { shoreBirds, perchedHeron } from './shore-birds.ts';
import { cameo } from './cameo.ts';

// The ledge and shoreline share the same hand-drawn profiles and landscape palette.

const painters = { ...mammals, ...shoreBirds };
const wildlife = profiles.map((animal) => ({ ...animal, paint: painters[animal.id] }));
type Animal = (typeof wildlife)[number];
type Portrait = { paint: (tools: Brushes) => void; width: number; height: number };
type Context = CanvasRenderingContext2D;

interface Placement {
    x: number;
    y: number;
    scale: number;
    time: number;
    lighting?: number;
}
function drawAnimal(ctx: Context, animal: Portrait, { x, y, scale, time, lighting = 0 }: Placement) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Cool the highlights at night and leave the silhouette readable.
    ctx.globalAlpha *= 1 - 0.18 * lighting;
    animal.paint(brushes(ctx, time));
    ctx.restore();
}

function habitatScale(id: Animal['id'], withPeople: boolean) {
    // When hikers are present the two groups share an obvious scale reference.

    if (!withPeople) return 1.36;
    return ['bear', 'deer', 'heron'].includes(id) ? 0.64 : 0.52;
}

function treeTip(fill: Brushes['fill'], id: Animal['id']) {
    // A weathered, broken fir tip growing from the tree line.
    fill('#27283b', 'M-43 110L-34 11L-54 -29L-31 3L-32 -12L-25 5L12 -3L6 1L-24 9L-32 109Z');
    fill('#b5654f', 'M-34 11L-25 5L12 -3L-23 7L-32 13L-39 71Z');
    if (id === 'jay') fill('#183542', 'M-34 16L-57 26L-53 18L-72 22L-64 15L-82 16L-32 9Z');
}

function ground(ctx: Context, fill: Brushes['fill'], { grass, size }: { grass: boolean; size: number }) {
    ctx.save();
    ctx.scale((grass ? 1 : 0.61) * size, size);
    fill('#242a42', 'M-52 13L-29 -1L15 -4L45 5L56 16L24 12L10 20L-14 11Z');
    fill(grass ? '#477669' : '#a35850', 'M-50 11L-29 -1L15 -4L45 5L17 1L-17 5Z');
    fill(grass ? '#cca355' : '#ef9963', 'M-35 2L-20 -2L15 -4L5 -1L-14 -1Z');
    ctx.restore();
}

function habitat(
    ctx: Context,
    animal: Animal,
    {
        motionTime: time,
        lighting,
        cameo: withPeople,
    }: { motionTime: number; lighting: number; cameo: boolean }
) {
    const { id, scale } = animal;
    const water = id === 'heron' || id === 'otter';
    const perch = id === 'owl' || id === 'jay';

    const grass = ['deer', 'bear', 'fox'].includes(id);
    const { fill } = brushes(ctx, time);
    ctx.save();
    ctx.translate(animal.x, animal.y);

    const size = habitatScale(id, withPeople);
    if (perch) treeTip(fill, id);
    else if (!water) ground(ctx, fill, { grass, size });
    ctx.scale(size, size);
    if (id === 'otter') ctx.translate(Math.sin(time * 0.48) * 16, Math.sin(time * 2) * 1.25);

    drawAnimal(ctx, animal, { x: 0, y: 0, scale, time, lighting });
    if (water) {
        ctx.save();
        ctx.scale(1 + 0.07 * Math.sin(time * 2.4), 1);
        fill('#ffefc6be', 'M-44 1L-13 -1H26L40 0L8 2L12 3L-20 3Z M-29 6L-10 5L-16 7Z M4 9L28 7L19 9Z');
        fill('#17334caa', 'M-13 3L10 3L30 5H-10ZM-10 8H12L17 10H-19Z');
        ctx.restore();
    } else if (grass) {
        fill(
            '#185049',
            'M-36 4L-39 -5L-33 1L-30 -10L-30 3L-24 -4L-26 6L-14 4L-32 10ZM14 4L26 0L27 -8L30 -2L39 -8L32 1L43 2L25 6Z'
        );
    }
    ctx.restore();
}
function portrait(ctx: Context, animal: Portrait) {
    const { width, height } = ctx.canvas;
    const scale = 0.89 * Math.min(width / animal.width, height / animal.height);

    drawAnimal(ctx, animal, { x: width / 2, y: (height + animal.height * scale) / 2, scale, time: 0 });
}
function perch(ctx: Context, bird: Pick<Portrait, 'paint'>, time: number) {
    bird.paint(brushes(ctx, time));
}
export const Shore = { wildlife, cameo, habitat, portrait, perchedHeron, perch };
