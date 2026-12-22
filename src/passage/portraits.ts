import type { Stamp } from './art-tools.ts';
import type { Drawing } from './drawing.ts';
import { element as $ } from './elements.ts';
import type { createMarineLife } from './marine-life.ts';
import type { createVessel } from './vessel.ts';
import { palettes, colors } from './palette.ts';
import type { Frame } from './frame.ts';
import { sceneOptions } from './scene-options.ts';
import { fleet } from './fleet.ts';
import { birds } from './birds.ts';
import type { fillCatalog } from './crossing-catalog.ts';
import { Shore } from './shore.ts';

const { light, fir } = colors;
interface Scenery {
    width: number;
    city: Stamp;
    rainier: Stamp;
    coast: Stamp;
    beacon: Stamp;
    trees: Stamp;
    flight: (bird: Frame['bird'], time: number) => void;
    marineLife: ReturnType<typeof createMarineLife>;
    vessel: ReturnType<typeof createVessel>;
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

function ferryPortrait(art: Drawing, scenery: Scenery, index: number) {
    const { width: W, city, rainier, coast, beacon, vessel } = scenery;
    const { rect, gradient, circle, halo, at } = art;
    const wide = art.ctx.canvas.width > 300;
    const { width, horizon, ridge, scale, waterline } = wide
        ? { width: 600, horizon: 135, ridge: 0.32, scale: 0.66 + vessel.vesselScale(index), waterline: 169 }
        : { width: 300, horizon: 130, ridge: 0.23, scale: 1.02, waterline: 156 };
    const [tint, sun, view] = portraitSkies[fleet[index][3]];

    const landmark = wide ? view : undefined;
    art.ctx.save();
    if (wide) art.ctx.scale(1.5, 1.5);
    rect(gradient(0, horizon, tint, '#ffe8bb'), [0, 0, width, horizon]);
    const x = width * sun;
    const y = 49 + (index % 3) * 15;
    halo([x, y], 94, '#ffecb491');
    circle(light, [x, y], 34);
    if (landmark === 'rainier') rainier(width - x, 30, 0.36);
    coast(0, horizon, [width / W, ridge]);
    if (landmark === 'city') city(width - x - 54, horizon, 0.25);
    rect(gradient(horizon, 208, '#97d4c4', '#246277'), [0, horizon, width, 208 - horizon]);
    if (landmark === 'beacon') {
        const [left, scaleX] = sun > 0.5 ? [45, 0.37] : [555, -0.37];
        at([left, 142, scaleX], () => beacon(0, 0), 0.37);
    }

    at([width / 2, waterline, -scale], () => vessel.drawFerry(index, palettes.day), scale);
    art.ctx.restore();
}

function logIllustration(art: Drawing, scenery: Scenery, bird: Frame['bird']) {
    const { width: W, rainier, coast, beacon, trees, flight, vessel } = scenery;
    const { ship, vesselScale, drawFerry, logWaves } = vessel;
    const { rect, gradient, circle, halo, wave, at } = art;
    const day = art.lighting < 0.5;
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
    at([482, 238, -scale], () => drawFerry(ship, day ? palettes.day : palettes.night), scale);
}
export function createPortraits(art: Drawing, scenery: Scenery) {
    const paintPortrait: Parameters<typeof fillCatalog>[2] = (canvas, subject, index) => {
        art.onCanvas(canvas, () => {
            art.ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (subject === 'ferry') {
                ferryPortrait(art, scenery, index);
            } else if (subject === 'marine') {
                scenery.marineLife.portrait(sceneOptions.options.marine[index]);
            } else Shore.portrait(art.ctx, subject === 'bird' ? birds[index] : Shore.wildlife[index]);
        });
    };
    function paintVessel(bird: Frame['bird']) {
        art.onCanvas($('#vesselArt'), () => logIllustration(art, scenery, bird));
    }
    return { paintPortrait, paintVessel };
}
