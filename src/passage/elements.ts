/** A missing control means the Passage template and its script are out of sync. */
export function element<T extends HTMLElement = HTMLElement>(
    selector: string,
    root: ParentNode = document
): T {
    const found = root.querySelector<T>(selector);
    if (!found) throw new Error('Missing Passage element ' + selector);
    return found;
}

export function context(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) {
    const ctx = canvas.getContext('2d', options);
    if (!ctx) throw new Error('Passage needs a 2D canvas');
    return ctx;
}
