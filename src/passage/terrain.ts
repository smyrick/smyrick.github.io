import type { Drawing } from './drawing.ts';
type Point = [x: number, y: number];

function ridges({ rand, fill }: Drawing) {
    function ridge(
        color: string,
        points: Point[],
        { bottom, rough = 2 }: { bottom: number; rough?: number }
    ) {
        const path = new Path2D();
        const edge: Point[] = [];
        function split([x, y]: Point, [u, v]: Point) {
            if (u - x < 3) {
                edge.push([x, y]);
                return;
            }
            const mid = (x + u) / 2,
                high = (y + v) / 2 + rand(-rough, rough) * Math.sqrt(u - x) * 0.44;
            split([x, y], [mid, high]);
            split([mid, high], [u, v]);
        }
        points.slice(1).forEach((point, i) => split(points[i], point));
        edge.push(points[points.length - 1]);
        path.moveTo(points[0][0], bottom);
        edge.forEach(([x, y]) => path.lineTo(x, y));
        path.lineTo(points[points.length - 1][0], bottom);
        fill(color, path);
        return edge;
    }

    function forest(color: string, points: Point[], { bottom, height }: { bottom: number; height: number }) {
        const edge = ridge(color, points, { bottom: bottom });
        edge.forEach(([x, y]) => {
            const h = rand(height * 0.3, height);
            fill(color, `M${x - h * 0.27} ${y + 2}l${h * 0.27} ${-h}l${h * 0.27} ${h}Z`);
        });
    }

    return { forest, ridge };
}

export function terrain(art: Drawing) {
    const { at, fill, rand, scatter } = art;
    // Hand-cut Douglas fir silhouettes. Each crown has its own branch rhythm.
    const pine = ([x, y]: Point, h: number, color: string) =>
        at([x, y, h / 300], () => {
            fill(color, 'M-4 0L-.6 -300H.6L4 0Z');
            for (const side of [1, -1]) {
                for (let t = 7; t < 270; t += rand(4, 12)) {
                    const b = rand(4, 8) + Math.pow(t / 270, 0.9) * rand(20, 49);
                    at(
                        [0, t - 300, (side * b) / 40],
                        () => {
                            fill(
                                color,
                                'M0 -8 Q17 12 39 16 L35 19 46 24 31 22 36 26 20 21 25 26 12 22 15 24 0 20Z'
                            );
                            scatter(6, () => {
                                const dx = rand(3, 39);
                                at([dx, dx * 0.42 + 3, rand(0.3, 1)], () =>
                                    fill(color, 'M0 0L8 18 4 14 6 24 -1 17 -1 20 -6 9Z')
                                );
                            });
                        },
                        Math.min(1, b / 37) * rand(0.55, 1.21)
                    );
                }
            }
        });

    return { ...ridges(art), pine };
}
