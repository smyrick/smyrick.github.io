type Point = [x: number, y: number];
export type Brushes = ReturnType<typeof brushes>;

// Reuse the same outlines for the animated landscape and the field guide.
const paths = new Map<string, Path2D>();
export function brushes(ctx: CanvasRenderingContext2D, time: number) {
    function fill(color: string, data: string) {
        if (!paths.has(data)) paths.set(data, new Path2D(data));
        ctx.fillStyle = color;
        ctx.fill(paths.get(data)!);
    }
    function dot(color: string, [x, y]: Point, r: number) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
    }
    function turn([x, y]: Point, angle: number, draw: () => void) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.translate(-x, -y);
        draw();
        ctx.restore();
    }
    const ink = '#11192e',
        pale = '#ffedc5',
        shadow = '#322538';
    const sway = Math.sin(time * 1.65);
    function eye(x: number, y: number) {
        dot(ink, [x, y], 1.55);
        dot(pale, [x + 0.38, y - 0.4], 0.51);
    }
    return { fill, dot, turn, eye, sway, ink, pale, shadow };
}
