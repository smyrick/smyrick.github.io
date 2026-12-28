import { context, element as $ } from './elements.ts';
import type { Navigation } from './navigation.ts';
import { sceneOptions, type ScenePatch } from './scene-options.ts';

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

// Keep routing, rerolls and shared links on a single URL format.
function linkParams() {
    const url = new URL(location.href);
    const separator = url.hash.indexOf('?');
    if (separator >= 0) {
        const extra = new URLSearchParams(url.hash.slice(separator + 1));
        url.hash = url.hash.slice(0, separator);
        for (const [key, value] of extra) {
            if (!url.searchParams.has(key)) url.searchParams.append(key, value);
        }
        history.replaceState(history.state, '', url);
    }
    return url.searchParams;
}

interface Journey {
    visuals: () => ScenePatch;
    setScene: (patch: ScenePatch) => void;
    navigation: Navigation;
    loadScene: (params: URLSearchParams) => void;
    resizeScene: () => void;
    requestPaint: () => void;
    showControls: (show: boolean) => void;
    syncControls: () => void;
}

// Reset and reroll can give two different crossings the same query string.
// Keep the crossing ID through URL replacements and section-only navigation.
function followLinks({ visuals, setScene, navigation, showControls }: Journey) {
    const scenes = new Map<number, ScenePatch>();
    let current = 0;
    let last = 0;
    let controls = new URLSearchParams(location.search).get('controls');
    function markScene() {
        history.replaceState({ ...history.state, passage: current }, '');
    }
    markScene();
    function changeScene(id: number, patch: ScenePatch) {
        scenes.set(current, visuals());
        current = id;
        setScene(patch);
        const next = new URLSearchParams(location.search).get('controls');
        if (controls !== next) showControls(next === '1');
        controls = next;
    }
    window.addEventListener('popstate', (event) => {
        const id = event.state?.passage;
        if (typeof id !== 'number' || id === current) return;
        const saved = scenes.get(id);
        if (saved) changeScene(id, saved);
    });
    window.addEventListener('hashchange', () => {
        if (location.hash.includes('?')) {
            const search = location.search;
            const before = sceneOptions.fromLink(new URLSearchParams(search));
            const patch = sceneOptions.fromLink(linkParams());
            // A controls-only link must preserve manual edits to pinned subjects.
            for (const key of [...sceneOptions.subjects, 'time'] as const) {
                if (patch[key] === before[key]) delete patch[key];
            }
            if (search !== location.search) changeScene(++last, patch);
        }
        markScene();
        navigation.route();
    });
}

export function start(journey: Journey) {
    const { navigation, loadScene, resizeScene, requestPaint, showControls, syncControls } = journey;
    paper();
    const initial = linkParams();
    loadScene(initial);
    function startJourney() {
        navigation.route();
        if (initial.get('controls') === '1') showControls(true);
        followLinks(journey);
        document.fonts.ready.then(resizeScene);
    }
    // WebKit can run this module before the stylesheet fixes the canvas size.
    // Until then setting the buffer width also changes the measured layout width.
    const stylesheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
    if (stylesheet && !stylesheet.sheet) stylesheet.addEventListener('load', startJourney, { once: true });
    else startJourney();
    window.addEventListener('pageshow', (event) => {
        // Reset or reroll may have removed pins since the initial load.
        if (event.persisted) loadScene(linkParams());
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
