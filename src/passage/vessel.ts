import type { Drawing } from './drawing.ts';
import { colors } from './palette.ts';
import { fleet } from './fleet.ts';
import { FerryArt } from './ferries.ts';
import type { Palette } from './seattle-landmarks.ts';

function createHull(art: Drawing, ship: number, paint: (index: number, palette: Palette) => void) {
    const replay = art.replayFromHere();
    const draw = (index: number) =>
        art.litPlate([-160, -96, 320, 144], 3, (palette) => paint(index, palette));
    const hull = {
        ship,
        stamp: draw(ship),
        select(index: number) {
            if (index === hull.ship) return;
            replay(() => {
                hull.stamp = draw(index);
            });
            hull.ship = index;
        },
    };
    return hull;
}

export function createVessel(art: Drawing, ship: number) {
    const { light } = colors;
    const { litPlate, scatter, wave, rand } = art;
    const vesselScale = (index: number) => FerryArt.classes[fleet[index].kind].scale;
    // Keep the wake separate so we can turn it without mirroring the vessel name.
    const wakeLength = 450;
    const wake = litPlate([-wakeLength, -4, wakeLength, 28], 3, drawWake);
    const hull = createHull(art, ship, drawHull);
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
        art.withSeed(187 + index, () => {
            drawWake(palette);
            drawHull(index, palette);
        });
    }
    // Reuse the vessel artwork at a more readable scale inside the crossing log.
    const logWaves = Array.from({ length: 48 }, () => [
        rand(0, 840),
        rand(229, 284),
        rand(9, 56),
        rand(0.5, 2.5),
    ]);

    return { wake, hull, wakeLength, drawFerry, vesselScale, logWaves };
}
