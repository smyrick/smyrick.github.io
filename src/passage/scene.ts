import type { Drawing } from './drawing.ts';
import { createCanvas } from './scene-canvas.ts';
import type { Sky } from './sky-renderer.ts';
import type { Crossing } from './crossing.ts';
import { skyline } from './skyline.ts';
import { coastline, foreground } from './coastline.ts';
import { lighthouseIsland } from './island.ts';
import { mountain, textures } from './scenery.ts';
import { colors } from './palette.ts';
import { createVessel } from './vessel.ts';
import { createPortraits } from './portraits.ts';
import type { Frame } from './frame.ts';
import { drawFlight } from './bird-flight.ts';
import { renderHome } from './departure.ts';
import { Background } from './background.ts';
import { ease } from './easing.ts';
import { renderWriting } from './lighthouse.ts';
import { createMarineLife, renderTalks } from './marine-life.ts';
import { createPier, renderSites } from './pier.ts';

function buildLayers(art: Drawing, width: number, ship: number) {
    const { at, fill, circle, halo } = art;
    const { light, fir, deep } = colors;
    // Keep this order stable. Cached layers consume the same seeded random stream.
    const city = skyline(art);
    const rainier = mountain(art);

    const vessel = createVessel(art, ship);
    const { wakeLength, wake, hull, vesselScale } = vessel;
    const beacon = lighthouseIsland(art);
    const trees = foreground(art);
    const coast = coastline(art, width);
    const { waves, shine, cloud } = textures(art, width);
    const marineLife = createMarineLife({ ...art, deep, light, fir });
    function flight(bird: Frame['bird'], time: number) {
        const ink = art.lighting < 0.5 ? '#164451' : '#1a1936';
        drawFlight({ ctx: art.ctx, at, fill, circle, ink }, bird.id, time);
    }

    const scenery = { city, rainier, coast };
    const portraits = createPortraits(art, { width, ...scenery, beacon, trees, flight, marineLife, vessel });
    const background = new Background(art, width, { ...scenery, cloud, shine, waves });
    const pier = createPier(art);
    const lighthouse = { ctx: art.ctx, at, beacon, fill, halo, circle };

    const departure = {
        ctx: art.ctx,
        at,
        wake,
        get ferry() {
            return hull.stamp;
        },
        trees,
        flight,
        get vesselScale() {
            return vesselScale(hull.ship);
        },
        wakeLength,
    };
    return { portraits, background, pier, lighthouse, departure, marineLife, selectShip: hull.select };
}

type Moment = Sky & { progress: number; time: number; motionTime: number; shade: number };
export function buildScene(canvas: HTMLCanvasElement, small: boolean, ship: number) {
    const surface = createCanvas(canvas, small);
    const { art, width } = surface;
    const { portraits, background, pier, lighthouse, departure, marineLife, selectShip } = buildLayers(
        art,
        width,
        ship
    );
    function paint(scene: Moment, { bird, marine, shore, cameo, observe }: Crossing) {
        const { progress, time, motionTime, shade, dusk } = scene;
        const view = surface.view(progress);
        const nextLighting = ease((dusk - 0.19) / 0.25);

        // Log illustrations switch palettes at the midpoint of the cross-fade.
        const wasDay = art.lighting < 0.5;
        const isDay = nextLighting < 0.5;
        art.lighting = nextLighting;
        const frame = { view, time, motionTime, lighting: art.lighting, dusk, bird, marine, shore, cameo };

        // Paint back to front. Neighboring stops overlap during the crossing.
        background.paint(view, time, scene);
        renderSites(pier, frame, observe);
        renderTalks(marineLife, frame, observe);
        renderWriting(lighthouse, frame, observe);
        renderHome(departure, frame, observe);
        background.shade(view, shade, dusk);

        return wasDay !== isDay;
    }
    return { selectShip, portraits, surface, paint };
}
