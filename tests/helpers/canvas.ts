import type { Page } from '@playwright/test';

// Compare a small sample of the actual canvas within this run, independent of fonts and screen density.
export async function sampleScene(page: Page, ledge = false) {
    return page
        .locator('#journey canvas')
        .evaluate((canvas: HTMLCanvasElement, crop) => {
            const sample = document.createElement('canvas');
            sample.width = 100;
            sample.height = 80;
            const { width, height } = canvas;
            const x = crop ? width * 0.77 : 0;
            const y = crop ? height * 0.55 : 0;
            sample
                .getContext('2d')!
                .drawImage(canvas, x, y, width - x, height - y, 0, 0, 100, 80);
            return sample.toDataURL();
        }, ledge);
}

// A successful image fetch alone does not guarantee it reached the canvas.
export function portraitsPainted(page: Page) {
    return page.locator('#guide canvas').evaluateAll(
        (canvases: HTMLCanvasElement[]) =>
            canvases.length > 0 &&
            canvases.every((canvas) => {
                const ctx = canvas.getContext('2d');
                if (!ctx) throw new Error('Missing portrait canvas context');
                const { data } = ctx.getImageData(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );
                return data.some(
                    (value, index) => index % 4 === 3 && value > 0
                );
            })
    );
}
