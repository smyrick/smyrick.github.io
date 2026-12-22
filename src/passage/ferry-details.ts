type Bounds = [x: number, y: number, width: number, height: number];
type Point = [x: number, y: number];

function brushes(ctx: CanvasRenderingContext2D, day: boolean) {
    const white = day ? '#fffaf0' : '#e8d9ca';
    const shade = day ? '#b1cecc' : '#8e93a7';
    const green = day ? '#00634e' : '#0b514b';
    const ink = day ? '#0b3440' : '#0d162f';
    const glass = day ? '#215669' : '#28263e';
    const light = day ? '#ffe4a6' : '#ffcb70';
    const box = (color: string, [x, y, w, h]: Bounds) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    };
    const shape = (color: string, path: string) => {
        ctx.fillStyle = color;
        ctx.fill(new Path2D(path));
    };
    const stroke = (color: string, path: string, width = 1.4) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke(new Path2D(path));
    };
    const dot = (color: string, [x, y]: Point, radius: number) => {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
    };
    function ends(paint: () => void) {
        paint();
        ctx.save();
        ctx.translate(540, 0);
        ctx.scale(-1, 1);
        paint();
        ctx.restore();
    }

    return { ctx, white, shade, green, ink, glass, light, box, shape, stroke, dot, ends };
}

function decks(art: ReturnType<typeof brushes>, day: boolean, code: string) {
    const { box, ink, shade, glass, light } = art;
    // A stable pattern of lit windows for each sister ship, independent of the scene draws.
    const pattern = parseInt(code, 36);
    function windows([x, y, width, height]: Bounds, count: number, cabin = false) {
        const step = width / count;
        for (let i = 0; i < count; i++) {
            const glow = (pattern + i * 7 + Math.floor(i / 3) + x) % 17;
            const threshold = day ? 2 : 13;
            const windowColor = glow < threshold ? light : glass;
            const color = cabin ? windowColor : ink;
            box(color, [x + i * step, y, step - 1.8, height]);
            if (cabin) box(shade, [x + i * step, y, step - 1.8, 1.2]);
        }
    }
    function rail(x: number, y: number, width: number) {
        box(ink, [x, y, width, 1]);
        for (let n = 0; n <= width; n += 8) box(ink, [x + n, y, 1, 5]);
    }

    return { windows, rail };
}

function wheelhouse(art: ReturnType<typeof brushes>) {
    const { white, green, ink, light, box, stroke, shape, dot, ctx } = art;
    function mast(x: number, y: number, stateFlag = false) {
        ctx.save();
        ctx.translate(x, y);
        stroke(ink, 'M0 0V-40M-12 -19H7M-6 -27H4M-8 -19V-12H0M-5 -26V-19');
        stroke(ink, 'M-7 0L0 -33L8 0', 0.8);
        box(ink, [-14, -23, 10, 2]);
        dot(light, [0, -40], 1.7);
        shape(stateFlag ? green : '#d44d38', 'M1 -37L10 -35L19 -36V-25L10 -24L1 -26Z');
        if (stateFlag) dot('#fddd83', [10, -30], 3);
        else {
            stroke(white, 'M1 -34L10 -32L19 -33M1 -29L10 -27L19 -28', 1.6);
            box('#23476a', [1, -37, 8, 7]);
        }
        ctx.restore();
    }
    function bridge(x: number, y: number, width: number) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(width / 48, 1);
        shape(white, 'M-3 -15H47L42 -4L45 0H1L3 -5Z');
        shape(ink, 'M-2 -13H46L42 -6H2Z');
        for (let i = 6; i < 45; i += 7) box(white, [i, -13, 1.5, 8]);
        shape(green, 'M-5 -14L0 -20H37L49 -14Z');
        box(ink, [-5, -15, 54, 1.8]);
        box(green, [-2, -3, 48, 2]);
        dot(light, [0, -18], 1.6);
        ctx.restore();
    }

    return { mast, bridge };
}

function smokestack(art: ReturnType<typeof brushes>) {
    const { white, green, ink, box, shape, dot, ctx } = art;
    function stack(y: number, [width, height]: [number, number], emblem: boolean) {
        ctx.save();
        ctx.translate(270, y);
        ctx.scale(width / 60, height / 26);
        shape(ink, 'M-32 0L-25 -26H25L32 0Z');
        shape(white, 'M-29 -2L-24 -21H24L29 -2Z');
        box(green, [-29, -6, 58, 6]);
        for (let n = -19; n <= 20; n += 7) box(ink, [n, -31, 3.8, 6]);
        if (emblem) {
            dot(green, [0, -13], 5.2);
            shape(white, 'M-3 -11L0 -16L3 -11Z');
        }
        ctx.restore();
    }

    return stack;
}

export function ferryDetails(ctx: CanvasRenderingContext2D, day: boolean, code: string) {
    const art = brushes(ctx, day);
    return { ...art, ...decks(art, day, code), ...wheelhouse(art), stack: smokestack(art) };
}
