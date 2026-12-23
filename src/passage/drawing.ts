import type { ArtTools, Stamp } from './art-tools.ts';
import type { Palette } from './seattle-landmarks.ts';
import { palettes } from './palette.ts';
import { context } from './elements.ts';
import { mix } from './interpolation.ts';

type Bounds = Parameters<ArtTools['rect']>[1];

function asPath(path: string | Path2D) {
    return typeof path === 'string' ? new Path2D(path) : path;
}

export class Drawing implements ArtTools {
    ctx: CanvasRenderingContext2D;
    private px: number;
    private seed = 187;
    lighting = 0;
    constructor(ctx: CanvasRenderingContext2D, px: number) {
        this.ctx = ctx;
        this.px = px;
    }

    // Each draw uses the same order of random values. Keep gallery draws out of this stream.
    rand = (a = 0, b = 1) => {
        this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0;
        return mix(a, b, this.seed / 4294967296);
    };
    scatter = (count: number, fn: (i: number) => void) => {
        for (let i = 0; i < count; i++) fn(i);
    };
    opacity = (value: number) => {
        this.ctx.globalAlpha = value;
    };
    clip = (path: Path2D) => this.ctx.clip(path);

    gradient = (y1: number, y2: number, ...colors: string[]) => {
        const g = this.ctx.createLinearGradient(0, y1, 0, y2);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    };
    fill: ArtTools['fill'] = (color, path) => {
        this.ctx.fillStyle = color;
        this.ctx.fill(asPath(path));
    };
    line: ArtTools['line'] = (color, path, width = 1) => {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.stroke(asPath(path));
    };

    rect: ArtTools['rect'] = (color, [x, y, w, h]) => {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
    };
    circle: ArtTools['circle'] = (color, [x, y], r) => {
        const p = new Path2D();
        p.arc(x, y, r, 0, 7);
        this.fill(color, p);
    };
    at: ArtTools['at'] = ([x, y, s], fn, hs = s) => {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(s, hs);
        fn();
        this.ctx.restore();
    };

    wave: ArtTools['wave'] = (color, [x, y, width, height]) => {
        this.fill(
            color,
            `M${x - width / 2} ${y}l${width * 0.3} ${-height * 0.5}h${width * 0.24}l${width * 0.46} ${height * 0.56}l${-width * 0.68} ${height * 0.45}Z`
        );
    };

    halo: ArtTools['halo'] = ([x, y], r, color) => {
        const g = this.ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + '00');
        this.rect(g, [x - r, y - r, 2 * r, 2 * r]);
    };

    // Repaint one cached layer later with the same random values it used at setup.
    replayFromHere() {
        const seed = this.seed;
        return (paint: () => void) => this.withSeed(seed, paint);
    }

    // Log entries may be opened in any order. Their waves must be reproducible
    // without advancing the scene's random stream.
    withSeed(seed: number, paint: () => void) {
        const previous = this.seed;
        this.seed = seed;
        try {
            paint();
        } finally {
            this.seed = previous;
        }
    }

    // Stamps and brushes must follow the current target, including nested portrait work.
    onCanvas(canvas: HTMLCanvasElement, paint: () => void) {
        const target = this.ctx;
        this.ctx = context(canvas);
        try {
            paint();
        } finally {
            this.ctx = target;
        }
    }

    plate: ArtTools['plate'] = ([x, y, w, h], scale, paint) => {
        const layer = document.createElement('canvas');
        const resolution = Math.min(2.4, Math.max(0.65, scale * this.px));
        layer.width = Math.ceil(w * resolution);
        layer.height = Math.ceil(h * resolution);
        this.onCanvas(layer, () => {
            this.ctx.scale(resolution, resolution);
            this.ctx.translate(-x, -y);
            paint();
        });
        return (left, top, scale = 1) => {
            const [s, sy] = typeof scale === 'number' ? [scale, scale] : scale;
            this.ctx.drawImage(
                layer,
                left + s * x,
                top + sy * y,
                (s * layer.width) / resolution,
                (sy * layer.height) / resolution
            );
        };
    };

    // Rewind the seed between day and night so trees and windows stay in place.
    litPlate = (bounds: Bounds, scale: number, paint: (palette: Palette) => void): Stamp => {
        const saved = this.seed;
        const sunlit = this.plate(bounds, scale, () => paint(palettes.day));
        this.seed = saved;
        const moonlit = this.plate(bounds, scale, () => paint(palettes.night));
        return (...position) => {
            const opacity = this.ctx.globalAlpha;
            if (this.lighting < 1) sunlit(...position);
            if (this.lighting > 0) {
                this.ctx.globalAlpha = opacity * this.lighting;
                moonlit(...position);
                this.ctx.globalAlpha = opacity;
            }
        };
    };
}
