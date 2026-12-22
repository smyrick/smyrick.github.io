import { context, element as $ } from './elements.ts';
import { Drawing } from './drawing.ts';
import { skyline } from './skyline.ts';
import { coastline, foreground } from './coastline.ts';
import { lighthouseIsland } from './island.ts';
import { mountain, textures } from './scenery.ts';
import { palettes, colors } from './palette.ts';
import type { Frame } from './frame.ts';
import { sceneOptions } from './scene-options.ts';
import { fleet } from './fleet.ts';
import { drawFlight } from './bird-flight.ts';
import { birds } from './birds.ts';
import { Crossing } from './crossing.ts';
import { CrossingLog } from './crossing-log.ts';
import type { fillCatalog } from './crossing-catalog.ts';
import { crossingView } from './crossing-view.ts';
import { renderHome } from './departure.ts';
import { clamp, ease } from './easing.ts';
import { FerryArt } from './ferries.ts';
import { renderWriting } from './lighthouse.ts';
import { createMarineLife, renderTalks } from './marine-life.ts';
import { createPier, renderSites } from './pier.ts';
import type { Palette } from './seattle-landmarks.ts';
import { Shore } from './shore.ts';
import { SeattleSky } from './sky.ts';
import { PassageSound } from './sound.ts';

type Sky = ReturnType<typeof sky.tick>;
type Scene = Sky & { progress: number; time: number; shade: number };
type View = Frame['view'];
type SkyPalette = (day: string, evening: string, midnight: string) => string;

import { Navigation, viewport } from './navigation.ts';
import { connectPanel } from './scene-panel.ts';
import { installConsole } from './scene-console.ts';

const canvas = $<HTMLCanvasElement>('canvas');
const { journey, reduce, mobile } = viewport;
const { subjects, aliases, options } = sceneOptions;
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
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function buildScene() {
    const small = mobile.matches;
    const ship = crossing.trip[0];
    paintedShip = ship;
    const vesselScale = (index: number) => FerryArt.classes[fleet[index][1]].scale;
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

    const { at, rand, fill, wave, scatter, rect, circle, halo, litPlate, gradient } = art;
    const { light, fir, deep, glow } = colors;
    const { day: dayPaint, night: nightPaint } = palettes;
    // Keep this order stable. Cached layers consume the same seeded random stream.
    const city = skyline(art);
    const rainier = mountain(art);
    // Keep the wake separate so we can turn it without mirroring the vessel name.
    const wakeLength = 450;
    const wake = litPlate([-wakeLength, -4, wakeLength, 28], 3, drawWake);
    const ferry = litPlate([-160, -96, 320, 144], 3, (palette) => drawHull(ship, palette));
    function drawWake({ glow }: Palette) {
        scatter(72, () => {
            art.ctx.globalAlpha = rand(0.22, 0.88);
            wave(rand() > 0.36 ? light : glow, [rand(-368, -75), rand(1, 17), rand(12, 113), rand(1, 3)]);
        });
        art.ctx.globalAlpha = 1;
    }
    function drawHull(index: number, { day, fir }: Palette) {
        scatter(172, () => {
            art.ctx.globalAlpha = rand(0.1, 0.72);
            wave(rand() > 0.25 ? fir : light, [rand(-105, 105), rand(2, 36), rand(5, 56), rand(1, 4)]);
        });
        art.ctx.globalAlpha = 1;
        FerryArt.draw(art.ctx, fleet[index], day);
        wave(light, [83, 1, 121, 4]);
        wave(light, [-92, 1, 84, 3]);
    }
    function drawFerry(index: number, palette: Palette) {
        drawWake(palette);
        drawHull(index, palette);
    }
    // Sister ships share a hull. The gallery gives each a different sky and viewpoint.
    const portraitSkies: Record<string, [string, number, string]> = {
        TAC: ['#82c9df', 0.17, 'rainier'],
        WEN: ['#f39d80', 0.81, 'city'],
        PUY: ['#b4aadb', 0.32, 'beacon'],
        CHI: ['#71bfb4', 0.13, 'rainier'],
        SUQ: ['#e1a3ae', 0.8, 'city'],
        TOK: ['#80bed4', 0.68, 'beacon'],
        SAM: ['#ababc9', 0.22, 'rainier'],
        SAL: ['#f4b281', 0.26, 'city'],
        KEN: ['#8acbd1', 0.76, 'beacon'],
        CHZ: ['#a7b2e0', 0.18, 'rainier'],
    };
    function ferryPortrait(index: number, wide: boolean) {
        const width = wide ? 600 : 300;
        const horizon = wide ? 135 : 130;
        const [tint, sun, view] = portraitSkies[fleet[index][3]];
        art.ctx.save();
        if (wide) art.ctx.scale(1.5, 1.5);
        rect(gradient(0, horizon, tint, '#ffe8bb'), [0, 0, width, horizon]);
        const x = width * sun;
        const y = 49 + (index % 3) * 15;
        halo([x, y], 94, '#ffecb491');
        circle(light, [x, y], 34);
        if (wide && view === 'rainier') rainier(width - x, 30, 0.36);
        coast(0, horizon, [width / W, wide ? 0.32 : 0.23]);
        if (wide && view === 'city') city(width - x - 54, horizon, 0.25);
        rect(gradient(horizon, 208, '#97d4c4', '#246277'), [0, horizon, width, 208 - horizon]);
        if (wide && view === 'beacon') {
            const side = sun > 0.5 ? 1 : -1;
            at([side === 1 ? 45 : 555, 142, side * 0.37], () => beacon(0, 0), 0.37);
        }
        const scale = wide ? 0.66 + vesselScale(index) : 1.02;
        at([width / 2, wide ? 169 : 156, -scale], () => drawFerry(index, dayPaint), scale);
        art.ctx.restore();
    }
    // A portrait reuses the scene's drawing routines without rolling a new trip
    // or advancing the landscape's seeded stream of window lights and ripples.
    paintPortrait = (canvas, subject, index) => {
        const sceneContext = art.ctx;
        const sceneSeed = art.seed;
        art.ctx = context(canvas);
        art.ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (subject === 'ferry') {
            art.seed = 187 + index;
            ferryPortrait(index, canvas.width > 300);
        } else if (subject === 'marine') {
            marineLife.portrait(options.marine[index]);
        } else Shore.portrait(art.ctx, subject === 'bird' ? birds[index] : Shore.wildlife[index]);
        art.ctx = sceneContext;
        art.seed = sceneSeed;
    };
    // Reuse the vessel artwork at a more readable scale inside the crossing log.
    const logWaves = Array.from({ length: 48 }, () => [
        rand(0, 840),
        rand(229, 284),
        rand(9, 56),
        rand(0.5, 2.5),
    ]);
    paintVessel = (bird) => {
        const sceneContext = art.ctx,
            day = art.lighting < 0.5;
        art.ctx = context($('#vesselArt'));
        rect(
            day ? gradient(0, 185, '#8bcbd8', '#ffe2b2') : gradient(0, 185, '#24204c', '#af5471', '#ffa873'),
            [0, 0, 840, 284]
        );
        if (!day) {
            for (const [x, y, , size] of logWaves) circle(light, [x, (y - 229) * 2.2], size * 0.65);
        }
        halo([237, 87], 115, '#fff1a488');
        circle(light, [237, 87], day ? 51 : 33);
        rainier(637, 23, 0.56);
        coast(0, 178, [840 / W, 0.52]);
        rect(
            day ? gradient(178, 284, '#7bb8b5', '#175867') : gradient(178, 284, '#c0757a', '#27284b'),
            [0, 178, 840, 106]
        );
        logWaves.forEach(([x, y, w, h], i) => wave(i % 3 ? light : fir, [x, 284 - (284 - y) * 1.9, w, h]));
        beacon(112, 202, 0.56);
        at([350, 47, 0.62], () => flight(bird, 0.5));
        at([859, 202, -0.26], () => trees(0, 0), 0.26);
        const scale = 1.57 * vesselScale(ship);
        const sceneSeed = art.seed;
        art.seed = 187 + ship;
        at([482, 238, -scale], () => drawFerry(ship, day ? dayPaint : nightPaint), scale);
        art.seed = sceneSeed;
        art.ctx = sceneContext;
    };

    const beacon = lighthouseIsland(art);
    const trees = foreground(art);
    const coast = coastline(art, W);
    const { waves, shine, cloud } = textures(art, W);
    const marineLife = createMarineLife({ ...art, scatter, deep, light, fir });
    function flight(bird: Frame['bird'], time: number) {
        const ink = art.lighting < 0.5 ? '#164451' : '#1a1936';
        drawFlight({ ctx: art.ctx, at, fill, circle, ink }, bird.id, time);
    }
    const stars = Array.from({ length: 430 }, () => [rand(-W * 0.35, W), rand(0, 0.7), rand(0.45, 1.75)]);
    const ripples = Array.from({ length: 80 }, () => [rand(-1, 1), rand(), rand(2, 30)]);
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

    // Midnight and midday share a path. The two halves of the cycle mirror the arcs.
    const blend = (x: string, z: string, t: number) => {
        const channel = (i: number) =>
            Math.round(mix(parseInt(x.slice(i, i + 2), 16), parseInt(z.slice(i, i + 2), 16), t))
                .toString(16)
                .padStart(2, '0');
        return '#' + channel(1) + channel(3) + channel(5) + (x.length === 9 ? channel(7) : '');
    };
    function celestialPositions({ progress, horizon: y, scale, pan }: View, dusk: number, morning: boolean) {
        const a = ease(progress);
        const east = morning ? -1 : 1;
        const focus = small ? pan(0.46, 0.47, 0.48, 0.49) : pan(0.461, 0.656, 0.635, 0.613);
        const sunR = scale * 79,
            moonR = 0.76 * sunR;
        const altitude = (distance: number, r: number) => {
            // Ease away from the high point, then sink behind the wooded ridge.
            const clearance = y - b - r - 19 * unit;
            const low = small
                ? pan(
                      Math.min(unit * 174, H * 0.13, Math.max(0, clearance - 16 * unit)),
                      H * 0.135,
                      H * 0.123,
                      H * 0.116
                  )
                : pan(unit * 153, H * 0.295, H * 0.318, H * 0.347);
            const peak = Math.max(low + 16 * unit, mix(clearance, small ? H * 0.15 : H * 0.49, a));
            if (distance <= 0.36) return mix(peak, low, (distance / 0.36) ** 2);
            return mix(low, -r * 1.4, clamp((distance - 0.36) / 0.145));
        };
        const sunX = W * (focus + east * 0.16 * (dusk - 0.36));
        const moonX = W * (focus - east * 0.16 * (0.64 - dusk));
        const sunY = y - altitude(dusk, sunR),
            moonY = y - altitude(1 - dusk, moonR);
        return { sunX, sunY, sunR, moonX, moonY, moonR };
    }
    function renderSkyGradient(y: number, morning: boolean, palette: SkyPalette) {
        rect(
            gradient(
                0,
                y,
                palette('#8ecee3', morning ? '#243658' : '#151338', '#080e2d'),
                palette('#cbe6e4', morning ? '#6a6091' : '#392859', '#1c2050'),
                palette('#f2f2d9', morning ? '#b46289' : '#723960', '#463465'),
                palette('#fff3d5', morning ? '#ff9872' : '#e36c70', '#86577d'),
                palette('#ffe2b6', morning ? '#ffdb8a' : '#ffb869', '#e89883')
            ),
            [0, 0, W, H]
        );
    }
    function renderStars({ progress, horizon: y }: View, time: number, { phase, dusk }: Sky) {
        const a = ease(progress);
        const starlight = ease((dusk - 0.27) / 0.23);
        if (starlight > 0)
            for (const [x0, fraction, r] of stars) {
                const sy = fraction * H;
                const x = x0 + (0.18 + 0.12 * Math.sin(Math.PI * phase) + 0.035 * progress) * W;
                if (x < 0 || x > W || sy > y) continue;
                art.ctx.globalAlpha =
                    starlight * (0.67 + 0.26 * Math.sin(x0 + time * 1.25)) * clamp(1.9 - (sy / y) * 1.95);
                if (Math.abs(x - W * 0.5) < W * 0.23 && sy > b * 0.23 && sy < b) art.ctx.globalAlpha *= a;
                circle(light, [x, sy], r);
                if (r > 1.69 && sy < y * 0.69)
                    at([x, sy, 0.8], () => fill(glow, 'M0 -8L1 -1 6 0 1 1 0 8 -1 1 -6 0 -1 -1Z'));
            }
        art.ctx.globalAlpha = 1;
    }
    function renderSun(
        { sunX, sunY, sunR }: ReturnType<typeof celestialPositions>,
        y: number,
        twilight: number
    ) {
        if (sunY - sunR < y) {
            circle(
                gradient(
                    sunY - sunR,
                    sunY + sunR,
                    blend('#ffac51', '#fffddc', twilight),
                    blend('#f25d35', '#ffb95b', twilight)
                ),
                [sunX, sunY],
                sunR
            );
        }
    }
    function renderMoon(
        { moonX, moonY, moonR }: ReturnType<typeof celestialPositions>,
        moonGlow: number,
        night: number
    ) {
        if (moonGlow > 0) {
            art.ctx.globalAlpha = moonGlow;
            halo([moonX, moonY], moonR * 4.3, '#ffccac91');
            halo([moonX, moonY], moonR * 1.62, '#fffde57e');
            circle(
                gradient(moonY - moonR, moonY + moonR, '#fffee6', blend('#ffc687', '#ffe4ae', night)),
                [moonX, moonY],
                moonR
            );
            at([moonX, moonY, moonR], () => {
                for (const [x, v, r] of [
                    [-0.47, -0.19, 0.195],
                    [-0.32, -0.43, 0.11],
                    [-0.61, 0.14, 0.12],
                    [0.35, 0.49, 0.16],
                    [0.49, 0.26, 0.09],
                    [0.05, -0.35, 0.08],
                ])
                    circle('#be86551c', [x, v], r);
            });
            art.ctx.globalAlpha = 1;
        }
    }
    function renderSky(view: View, time: number, skyView: Sky) {
        const { phase, dusk } = skyView;
        const morning = phase > 1;
        const twilight = ease((dusk - 0.18) / 0.2);
        const night = ease((dusk - 0.4) / 0.44);
        const palette: SkyPalette = (day, evening, midnight) =>
            blend(blend(day, evening, twilight), midnight, night);
        const positions = celestialPositions(view, dusk, morning);
        const { sunX, sunY, moonX } = positions;
        const sunGlow = 1 - ease((dusk - 0.38) / 0.16);
        const moonGlow = ease((dusk - 0.47) / 0.17);
        renderSkyGradient(view.horizon, morning, palette);
        if (sunGlow > 0) {
            art.ctx.globalAlpha = sunGlow;
            halo([sunX, sunY], unit * 420, blend('#ffd262bb', '#ff933bc7', twilight));
            art.ctx.globalAlpha = 1;
        }
        renderStars(view, time, skyView);
        renderSun(positions, view.horizon, twilight);
        renderMoon(positions, moonGlow, night);
        const shineX = mix(sunX, moonX, ease((dusk - 0.45) / 0.1));
        const brightness = 0.08 + 0.92 * sunGlow + 0.82 * moonGlow;
        return { palette, night, shineX, brightness };
    }
    function renderCoast(view: View, time: number, night: number) {
        const { progress, horizon: y, scale, range, zoom, offset } = view;
        const a = ease(progress),
            d = ease(progress - 1);
        const drift = Math.sin(time * 0.087) * 18;
        for (const [x, alt, k] of [
            [-0.21, 295, 1.18],
            [0.064, 246, 0.73],
            [0.263, 202, 0.45],
            [0.675, 352, 0.86],
            [0.628, 288, 0.6],
            [0.83, 383, 1.07],
            [-0.24, 166, 0.92],
            [0.33, 464, 0.79],
            [0.953, 222, 0.72],
        ]) {
            const top = y - scale * zoom * alt;
            art.ctx.globalAlpha = 0.76 - 0.6 * night;
            if (top < b + 23 * unit) art.ctx.globalAlpha *= 0.11 + 0.89 * a;
            cloud(offset + W * x * zoom + drift, top, scale * zoom * k);
        }
        art.ctx.globalAlpha = 1;
        rainier(offset + W * (small ? 0.227 : 0.28) * zoom, y - 255 * range, [range * 0.866, range * 0.907]);
        coast(offset, y, [1.35 * zoom, range * 0.856]);
        art.ctx.globalAlpha = night * (0.5 + 0.18 * a + 0.12 * d);
        rect(gradient(y - 230 * unit, y, '#24245600', '#1b245566', '#0d193b'), [
            0,
            y - 230 * unit,
            W,
            231 * unit,
        ]);
        art.ctx.globalAlpha = view.city.opacity;
        city(view.city.x, y, view.city.scale);
        art.ctx.globalAlpha = 1;
    }
    function renderWater(
        view: View,
        time: number,
        { palette, shineX, brightness }: ReturnType<typeof renderSky>
    ) {
        const { progress, horizon: y, offset, zoom } = view;
        const a = ease(progress),
            d = ease(progress - 1);
        const waterHeight = fullHeight - y;
        rect(
            gradient(
                y,
                fullHeight,
                palette('#fce7b0', '#f69972', '#ca9395'),
                palette('#7dcbbd', '#c55c78', '#635481'),
                palette('#248693', '#744469', '#363b70'),
                palette('#12576a', '#362e56', '#1e244f'),
                palette('#0e354c', '#191936', '#101330')
            ),
            [0, y, W, waterHeight]
        );
        waves(offset + Math.sin(time * 0.45) * 7, y, [zoom, waterHeight / 360]);
        const shineStrength = (0.85 - 0.45 * a + 0.32 * d) * brightness;
        art.ctx.globalAlpha = shineStrength;
        shine(shineX, y, [1, waterHeight / 360]);
        for (const [x, t, w] of ripples) {
            art.ctx.globalAlpha = shineStrength * (0.5 + 0.5 * Math.sin(t * 270 + time * 2)) * (1 - t);
            rect(light, [shineX + x * (80 + t * 130), y + t * waterHeight, w, 1 + t * 3]);
        }
        art.ctx.globalAlpha = 1;
    }
    function renderShade(sea: number, shade: number, dusk: number) {
        const fade = H - sea * 0.41;
        rect(gradient(fade, H, '#10102700', '#090d21e8'), [0, fade, W, fullHeight - fade]);
        if (shade > 0) {
            const veil = small
                ? art.ctx.createLinearGradient(0, 0, 0, H)
                : art.ctx.createLinearGradient(0, 0, W, 0);
            const dim = ease((dusk - 0.26) / 0.1);
            const left = blend('#fff7e0f9', '#10132af2', dim),
                mid = blend('#fff5dadf', '#161630db', dim),
                right = blend('#fff5da00', '#13142600', dim);
            veil.addColorStop(0, left);
            veil.addColorStop(small ? 0.51 : 0.45, mid);
            veil.addColorStop(small ? 0.686 : 0.59, right);
            art.ctx.globalAlpha = shade;
            rect(veil, [0, 0, W, H]);
            art.ctx.globalAlpha = 1;
        }
    }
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
        const daylight = renderSky(view, time, scene);
        renderCoast(view, time, daylight.night);
        renderWater(view, time, daylight);
        renderSites(pier, frame, observe);
        renderTalks(marineLife, frame, observe);
        renderWriting(lighthouse, frame, observe);
        renderHome(departure, frame, observe);
        renderShade(view.sea, shade, dusk);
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
