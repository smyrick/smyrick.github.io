import { context, element as $ } from './elements.ts';
import { Drawing } from './drawing.ts';
import { crossingView } from './crossing-view.ts';

function measure(canvas: HTMLCanvasElement, units: number, small: boolean) {
    // Keep the ferry and wildlife inside 100svh. Only water and foreground
    // extend into the extra space revealed when the browser toolbar retracts.
    const fullHeight = canvas.clientHeight * units;
    const height = (parseFloat(getComputedStyle(canvas).minHeight) || canvas.clientHeight) * units;
    const bioBottom = ($('.bio').getBoundingClientRect().bottom + window.scrollY) * units;
    const available = height - bioBottom;
    const unit = Math.max(0.48, Math.min(small ? 1.18 : 1.38, available / 548));
    const depth = small
        ? Math.max(height * 0.17, Math.min(available * 0.55, height * 0.27, 545))
        : Math.min(height * 0.28, 290 * unit);
    return { fullHeight, height, bioBottom, unit, depth, small };
}

export function createCanvas(canvas: HTMLCanvasElement, small: boolean) {
    const width = small ? 1000 : 1600;
    const viewportWidth = canvas.clientWidth;
    const units = width / viewportWidth;
    let size = measure(canvas, units, small);
    // Limit the pixels repainted on high-density phones. Text stays native resolution.
    const px = Math.min(small ? 1.5 : 2, window.devicePixelRatio, 2400 / viewportWidth) / units;
    canvas.width = Math.round(width * px);
    canvas.height = Math.round(size.fullHeight * px);
    const ctx = context(canvas, { alpha: false });
    ctx.scale(px, px);

    const art = new Drawing(ctx, px);

    function resize(isSmall: boolean) {
        // A new width or breakpoint needs new offscreen layers at the correct resolution.
        if (small !== isSmall || canvas.clientWidth !== viewportWidth) return false;
        size = measure(canvas, units, small);
        const pixels = Math.round(size.fullHeight * px);
        if (canvas.height !== pixels) {
            canvas.height = pixels;
            ctx.scale(px, px);
        }
        return true;
    }
    return {
        art,
        width,
        resize,
        get height() {
            return size.height / units;
        },
        view(progress: number) {
            return crossingView(progress, { width, ...size });
        },
    };
}
