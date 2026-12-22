// Plates paint offscreen once, then stamp the cached image at each frame's scale.
export type Stamp = (...position: [left: number, top: number, scale?: number, heightScale?: number]) => void;

type Paint = CanvasRenderingContext2D['fillStyle'];

export interface ArtTools {
    ctx: CanvasRenderingContext2D;
    at(x: number, y: number, scale: number, draw: () => void, heightScale?: number): void;
    fill(color: Paint, path: string | Path2D): void;
    line(color: Paint, path: string | Path2D, width?: number): void;
    circle(color: Paint, x: number, y: number, radius: number): void;
    plate(x: number, y: number, width: number, height: number, scale: number, paint: () => void): Stamp;
    rand(min?: number, max?: number): number;
    wave(color: string, x: number, y: number, width: number, height: number): void;
    opacity(value: number): void;
}
