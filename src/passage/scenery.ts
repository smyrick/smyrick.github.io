import type { Drawing } from './drawing.ts';
import { colors } from './palette.ts';
export function mountain(art: Drawing) {
    const { fill, gradient, scatter, rand, at } = art;
    const { light } = colors;
    return art.plate([-560, -5, 1000, 328], 1, () => {
        const mountain = new Path2D(
            'M-555 280L-415 185 -392 183 -352 161 -331 158 -301 140 -286 138 -256 124 -244 125 -222 111 -200 106 -173 91 -164 91 -132 70 -120 68 -100 51 -81 45 -69 32 -46 19 -38 10 -20 4 0 3 8 -1 24 3 35 9 40 18 60 28 75 40 81 39 113 59 124 60 130 72 150 81 165 97 177 97 201 114 223 121 235 135 260 141 294 160 336 177 361 199 381 206 420 265 420 320 -555 320Z'
        );
        fill(gradient(0, 220, '#8d4563', '#dd6871'), mountain);
        art.ctx.clip(mountain);
        fill(
            '#ffb576',
            'M-500 -20H440V174L280 145 253 142 208 118 189 117 135 86 183 130 119 99 147 133 103 99 86 95 38 41 69 90 64 83 132 160 87 133 114 168 64 130 53 105 20 72 45 128 15 108 -4 72 -11 82 -20 72 -36 123 -34 91 -78 145 -50 89 -83 105 -136 156 -154 160 -193 187 -113 111 -95 84 -174 139 -190 143 -257 174 -232 151 -347 180 -316 160 -481 204Z'
        );
        fill(
            '#ba5166',
            'M-20 10L-46 49 -44 38 -101 85 -64 44 -107 71 -155 93 -108 60 -70 47 -39 21Z M-6 22L-24 76 -29 82 -26 60 -63 89Z M23 5L50 24 103 69 69 54 109 96 43 45Z M18 28L24 46 61 94 25 60Z M-10 70L-1 28 10 45 9 59 23 88 5 73 -2 54Z M-161 100L-201 126 -259 143 -194 113Z'
        );
        fill(
            '#fff9dd',
            'M-80 44L-34 1 32 -5 39 17 23 10 -5 15 -42 18Z M-50 31L-123 67 -174 97 -136 81 -96 68Z M-19 30L-47 81 -41 57Z M-116 99L-143 124 -236 154 -177 128Z'
        );
        scatter(110, () => {
            const x = rand(-200, 200),
                y = rand(15, 146);
            art.ctx.globalAlpha = rand(0.1, 0.6);
            at(
                [x, y, (x < 0 ? -1 : 1) * rand(0.5, 1.8)],
                () => fill(rand() > 0.5 ? light : '#8e4b59', 'M0 0L7 8 5 7 16 18 6 11Z'),
                rand(0.3, 1)
            );
        });
    });
}
export function textures(art: Drawing, W: number) {
    const { plate, scatter, rand, wave, fill } = art;
    const { light, peach, fir } = colors;
    const waves = plate([-140, 0, W + 280, 362], 1, () => {
        scatter(1950, () => {
            const t = rand() ** 1.6;
            art.ctx.globalAlpha = rand(0.1, 0.54);
            wave(rand() < 0.66 ? fir : peach, [
                rand(-110, W + 110),
                t * 360,
                rand(7, 136) * (0.5 + t),
                rand(0.5, 5) * (0.7 + t),
            ]);
        });
    });
    const shine = plate([-330, 0, 660, 362], 1, () => {
        scatter(675, () => {
            const t = rand() ** 1.3;
            art.ctx.globalAlpha = rand(0.16, 0.96) * (1 - t);
            wave(rand() > 0.46 ? light : peach, [
                rand(-1, 1) ** 3 * (130 + 174 * t),
                t * 360,
                rand(6, 95),
                rand(1, 6),
            ]);
        });
    });
    const cloud = plate([-30, -48, 462, 71], 1, () => {
        fill(
            '#f98c79',
            'M0 0L57 -5Q71 -10 94 -11Q107 -17 127 -16Q141 -29 167 -26Q190 -38 211 -31Q235 -32 249 -19Q272 -17 280 -11L339 -8L352 -5L400 -1L291 0L245 3L133 1L84 3Z'
        );
        fill(
            '#ffbe7a',
            'M52 9L155 6L226 10Z M228 6L346 4L316 8Z M-18 -1L18 -2L-1 1Z M28 0L193 -3 379 0 262 3Z'
        );
    });

    return { waves, shine, cloud };
}
