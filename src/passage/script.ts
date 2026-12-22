import { context, element as $ } from './elements.ts';
import { Drawing } from './drawing.ts';
import { skyline } from './skyline.ts';
import { coastline, foreground } from './coastline.ts';
import { lighthouseIsland } from './island.ts';
import { mountain, textures } from './scenery.ts';
import { colors } from './palette.ts';
import { createVessel } from './vessel.ts';
import { createPortraits } from './portraits.ts';
import type { Frame } from './frame.ts';
import { sceneOptions } from './scene-options.ts';
import { drawFlight } from './bird-flight.ts';
import { Crossing } from './crossing.ts';
import { CrossingLog } from './crossing-log.ts';
import type { fillCatalog } from './crossing-catalog.ts';
import { crossingView } from './crossing-view.ts';
import { renderHome } from './departure.ts';
import { Background } from './background.ts';
import { ease } from './easing.ts';
import { renderWriting } from './lighthouse.ts';
import { createMarineLife, renderTalks } from './marine-life.ts';
import { createPier, renderSites } from './pier.ts';
import { Shore } from './shore.ts';
import { SeattleSky } from './sky.ts';
import { PassageSound } from './sound.ts';

type Sky = ReturnType<typeof sky.tick>;
type Scene = Sky & { progress: number; time: number; shade: number };

import { Navigation, viewport } from './navigation.ts';
import { connectPanel } from './scene-panel.ts';
import { installConsole } from './scene-console.ts';

const canvas = $<HTMLCanvasElement>('canvas');
const { journey, reduce, mobile } = viewport;
const { subjects, aliases } = sceneOptions;
let sceneHeight: number,
    draw: ReturnType<typeof buildScene> | null,
    raf: number,
    clock = 0,
    previous = 0,
    paintVessel: (bird: Frame['bird']) => void,
    paintPortrait: Parameters<typeof fillCatalog>[2],
    resizeScene: () => void;
const sky = SeattleSky.connect(requestPaint, reduce);
const soundtrack = PassageSound.connect();
let crossing: Crossing;
let paintedShip: number;
const log = new CrossingLog(
    () => crossing,
    () => {
        if (!draw || paintedShip !== crossing.trip[0]) rebuild();
        return { paintVessel, paintPortrait };
    }
);

function chooseTrip(next: Crossing) {
    crossing = next;
    $('#ticketSummary').textContent = crossing.cameo ? '4 sightings' : '3 sightings';
    log.dirty = true;
    requestPaint();
}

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
function buildScene() {
    const small = mobile.matches;
    const ship = crossing.trip[0];
    paintedShip = ship;
    const W = small ? 1000 : 1600,
        viewportWidth = canvas.clientWidth;
    const units = W / viewportWidth;
    let fullHeight = canvas.clientHeight * units;
    // Limit the pixels repainted on high-density phones. Text stays native resolution.
    const px = Math.min(small ? 1.5 : 2, window.devicePixelRatio, 2400 / viewportWidth) / units;
    canvas.width = Math.round(W * px);
    canvas.height = Math.round(fullHeight * px);
    const c = context(canvas, { alpha: false });
    c.scale(px, px);

    const art = new Drawing(c, px);

    const { at, fill, circle, halo } = art;
    const { light, fir, deep } = colors;
    // Keep this order stable. Cached layers consume the same seeded random stream.
    const city = skyline(art);
    const rainier = mountain(art);

    const vessel = createVessel(art, ship);
    const { wakeLength, wake, ferry, vesselScale } = vessel;
    const beacon = lighthouseIsland(art);
    const trees = foreground(art);
    const coast = coastline(art, W);
    const { waves, shine, cloud } = textures(art, W);
    const marineLife = createMarineLife({ ...art, deep, light, fir });
    function flight(bird: Frame['bird'], time: number) {
        const ink = art.lighting < 0.5 ? '#164451' : '#1a1936';
        drawFlight({ ctx: art.ctx, at, fill, circle, ink }, bird.id, time);
    }

    ({ paintPortrait, paintVessel } = createPortraits(art, {
        width: W,
        city,
        rainier,
        beacon,
        trees,
        coast,
        flight,
        marineLife,
        vessel,
    }));
    const background = new Background(art, W, { city, rainier, coast, cloud, shine, waves });
    const pier = createPier(art);
    const lighthouse = { ctx: art.ctx, at, beacon, fill, halo, circle };
    const departure = {
        ctx: art.ctx,
        at,
        wake,
        ferry,
        trees,
        flight,
        vesselScale: vesselScale(ship),
        wakeLength,
    };
    let H: number, b: number, unit: number, depth: number;
    resizeScene = () => {
        if (journey.hidden || small !== mobile.matches || canvas.clientWidth !== viewportWidth)
            return rebuild();
        // Keep the ferry and wildlife inside 100svh. Only water and foreground
        // extend into the extra space revealed when the browser toolbar retracts.
        fullHeight = canvas.clientHeight * units;
        H = (parseFloat(getComputedStyle(canvas).minHeight) || canvas.clientHeight) * units;
        sceneHeight = H / units;
        if (canvas.height !== Math.round(fullHeight * px)) {
            canvas.height = Math.round(fullHeight * px);
            art.ctx.scale(px, px);
        }
        b = ($('.bio').getBoundingClientRect().bottom + window.scrollY) * units;
        unit = Math.max(0.48, Math.min(small ? 1.18 : 1.38, (H - b) / 548));
        depth = small
            ? Math.max(H * 0.17, Math.min((H - b) * 0.55, H * 0.27, 545))
            : Math.min(H * 0.28, 290 * unit);
        requestPaint();
    };
    resizeScene();

    return function paint(scene: Scene, { bird, marine, shore, cameo, observe }: Crossing) {
        const { progress, time, shade, dusk } = scene;
        const view = crossingView(progress, {
            width: W,
            height: H,
            bioBottom: b,
            fullHeight,
            small,
            unit,
            depth,
        });
        const nextLighting = ease((dusk - 0.19) / 0.25);
        if (log.open && art.lighting < 0.5 !== nextLighting < 0.5) log.dirty = true;
        art.lighting = nextLighting;
        const motionTime = reduce.matches ? 0 : time;
        const frame = { view, time, motionTime, lighting: art.lighting, dusk, bird, marine, shore, cameo };

        // Paint back to front. Neighboring stops overlap during the crossing.
        background.paint(view, time, scene);
        renderSites(pier, frame, observe);
        renderTalks(marineLife, frame, observe);
        renderWriting(lighthouse, frame, observe);
        renderHome(departure, frame, observe);
        background.shade(view, shade, dusk);
    };
}
function frame(now: number) {
    raf = 0;
    const skyView = sky.tick(now);
    soundtrack.tint(skyView.dusk);
    if (journey.hidden || !draw) {
        if (skyView.moving) requestPaint();
        return;
    }
    // Batch commands in the same frame. Wildlife and lighting reuse all the scenery.
    if (paintedShip !== crossing.trip[0]) rebuild();
    if (crossing.cameo) Shore.cameo.load(requestPaint);
    if (!reduce.matches) clock += Math.min(60, now - previous) * 0.001;
    previous = now;

    const { progress: position, shade } = navigation.position(sceneHeight);
    draw({ progress: position, time: clock, shade, ...skyView }, crossing);
    crossing.observe?.atStop(navigation.stop, position);
    log.repaint(reduce.matches ? 0 : clock);
    if (!reduce.matches) requestPaint();
}
function requestPaint() {
    if (!raf) raf = requestAnimationFrame(frame);
}
function rebuild() {
    if (journey.hidden) {
        draw = null;
        return;
    }
    draw = buildScene();
    requestPaint();
}
const initial = new URLSearchParams(location.search);
function sceneState() {
    return {
        ...crossing.picks,
        time: sky.mode,
        section: navigation.stop || 'home',
        ...soundtrack.state(),
    };
}
function setScene(changes: unknown) {
    const patch = sceneOptions.validate(changes);
    const next = crossing.withSubjects(patch);
    if (next !== crossing) chooseTrip(next);
    if (patch.time && patch.time !== sky.mode) {
        sky.select(patch.time, false);
        log.dirty = true;
    }
    if ('music' in patch || 'waves' in patch || 'volume' in patch) soundtrack.set(patch);
    if (patch.section) navigation.jump(patch.section);
    syncControls();
    return sceneState();
}
function sceneLink() {
    const state = sceneState();
    const url = new URL(location.href);
    url.search = '';
    for (const key of [...subjects, 'time'] as const) url.searchParams.set(key, String(state[key]));
    url.hash = state.section;
    return url.href;
}
function randomize(reset = false) {
    log.close();
    const url = new URL(location.href);
    for (const key of [...subjects, ...Object.keys(aliases), 'pier']) url.searchParams.delete(key);
    if (reset) url.searchParams.delete('time');
    if (url.hash === '#portrait') url.hash = 'home';
    if (url.href !== location.href) history.replaceState(null, '', url.href);
    chooseTrip(Crossing.draw('reroll', {}, crossing));
    if (reset) {
        sky.select('live');
        return setScene({ music: 'off', waves: false, volume: 18, section: 'home' });
    }
    syncControls();
    return sceneState();
}
function loadScene() {
    const patch = sceneOptions.fromLink(initial);
    const shared = subjects.some((key) => Object.hasOwn(patch, key));
    chooseTrip(Crossing.draw(shared ? 'shared' : 'random', patch, crossing));
    if (patch.time) sky.select(patch.time, false, true);
}

const actions = { sceneState, setScene, sceneLink, randomize };
const { showControls, syncControls } = connectPanel(actions);
const navigation = new Navigation({
    requestPaint,
    syncControls,
    ensureScene: () => {
        if (!draw) rebuild();
    },
});
installConsole(actions, showControls);
paper();
loadScene();
function startJourney() {
    navigation.route();
    if (initial.get('controls') === '1') showControls(true);
    window.addEventListener('hashchange', () => navigation.route());
    document.fonts.ready.then(() => resizeScene?.());
}
// WebKit can run this module before the stylesheet fixes the canvas size.
// Until then setting the buffer width also changes the measured layout width.
const stylesheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]');
if (stylesheet && !stylesheet.sheet) stylesheet.addEventListener('load', startJourney, { once: true });
else startJourney();
window.addEventListener('pageshow', (event) => {
    if (event.persisted) loadScene();
});
$('#home').addEventListener('focusin', (event) => {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) window.scrollTo(0, 0);
});
// Resize after the viewport settles, keeping the existing artwork where possible.
let settling: number;
window.addEventListener('resize', () => {
    clearTimeout(settling);
    settling = window.setTimeout(() => resizeScene?.(), 100);
});
window.addEventListener('scroll', requestPaint, { passive: true });
document.addEventListener('visibilitychange', requestPaint);
