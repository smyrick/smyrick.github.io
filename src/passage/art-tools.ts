// Layers paint offscreen once. A stamp reuses those pixels with an optional nonuniform scale.
export type Stamp = (left: number, top: number, scale?: number | [width: number, height: number]) => void;
type Paint = CanvasRenderingContext2D['fillStyle'];

type Bounds = [x: number, y: number, width: number, height: number];
type Point = [x: number, y: number];
export interface ArtTools {
    ctx: CanvasRenderingContext2D;
    at(transform: [x: number, y: number, scale: number], draw: () => void, heightScale?: number): void;
    fill(color: Paint, path: string | Path2D): void;
    line(color: Paint, path: string | Path2D, width?: number): void;
    circle(color: Paint, center: Point, radius: number): void;
    rect(color: Paint, bounds: Bounds): void;
    halo(center: Point, radius: number, color: string): void;
    plate(bounds: Bounds, scale: number, paint: () => void): Stamp;
    rand(min?: number, max?: number): number;
    wave(color: string, bounds: Bounds): void;
    opacity(value: number): void;
}
