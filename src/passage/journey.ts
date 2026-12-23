import { context, element as $ } from './elements.ts';
import type { Navigation } from './navigation.ts';

function paper() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 240;
    const ctx = context(tile);
    const bits = ctx.createImageData(240, 240);
    for (let i = 0; i < bits.data.length; i += 4) {
        bits.data[i] = bits.data[i + 1] = bits.data[i + 2] = Math.random() * 256;
        bits.data[i + 3] = 255;
    }
    ctx.putImageData(bits, 0, 0);
    document.documentElement.style.setProperty('--grain', 'url(' + tile.toDataURL() + ')');
}

interface Journey {
    navigation: Navigation;
    loadScene: (params: URLSearchParams) => void;
    resizeScene: () => void;
    requestPaint: () => void;
    showControls: (show: boolean) => void;
    syncControls: () => void;
    initial: URLSearchParams;
}
export function start({
    navigation,
    loadScene,
    resizeScene,
    requestPaint,
    showControls,
    syncControls,
    initial,
}: Journey) {
    paper();
    loadScene(initial);
    function startJourney() {
        navigation.route();
        if (initial.get('controls') === '1') showControls(true);
        window.addEventListener('hashchange', () => navigation.route());
        document.fonts.ready.then(resizeScene);
    }
    // WebKit can run this module before the stylesheet fixes the canvas size.
    // Until then setting the buffer width also changes the measured layout width.
    const stylesheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
    if (stylesheet && !stylesheet.sheet) stylesheet.addEventListener('load', startJourney, { once: true });
    else startJourney();
    window.addEventListener('pageshow', (event) => {
        // Reset or reroll may have removed pins since the initial load.
        if (event.persisted) loadScene(new URLSearchParams(location.search));
        // History navigation can also restore form values after a fresh document loads.
        syncControls();
    });
    $('#home').addEventListener('focusin', (event) => {
        if (event.target instanceof Element && event.target.matches(':focus-visible')) window.scrollTo(0, 0);
    });
    // Resize after the viewport settles, keeping the existing artwork where possible.
    let settling: number;
    window.addEventListener('resize', () => {
        clearTimeout(settling);
        settling = window.setTimeout(resizeScene, 100);
    });
    document.addEventListener('visibilitychange', requestPaint);
}
