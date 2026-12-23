import { classes, type fleet } from './fleet.ts';
import { ferryDetails } from './ferry-details.ts';
type Details = ReturnType<typeof ferryDetails>;

// Original side elevations based on the three WSF VesselWatch class profiles.
// Coordinates run from 0 to 540 along the waterline. Both ends have a wheelhouse.

function jumbo(art: Details) {
    const { white, green, shade, ink } = art;

    // A broad passenger lounge over two low, long vehicle galleries.
    art.shape(white, 'M18 -9L30 -31L27 -38H513L510 -31L522 -9Z');
    art.box(shade, [29, -38, 482, 3]);
    art.windows([93, -20, 356, 8], 32);
    art.windows([66, -31, 410, 7], 46);
    art.shape(white, 'M63 -38L85 -57H455L477 -38Z');
    art.box(green, [75, -53, 390, 3]);
    art.windows([88, -49, 366, 9], 42, true);
    art.box(white, [116, -60, 308, 7]);
    art.rail(135, -65, 270);
    art.shape(white, 'M196 -58L209 -68H230L235 -74H305L310 -68H331L344 -58Z');
    art.windows([211, -67, 120, 6], 12, true);
    art.stack(-73, [54, 19], true);
    art.box(ink, [244, -93, 52, 2]);
    art.ends(() => {
        art.rail(27, -42, 49);
        art.shape(shade, 'M63 -39L81 -56H89L73 -39Z');
        art.shape(white, 'M75 -53L69 -62H114L121 -53Z');
        art.windows([76, -61, 37, 5], 5, true);
        art.bridge(71, -62, 46);
        art.mast(109, -70);
        art.stroke(ink, 'M41 -68L74 -48M117 -65H179L175 -60M118 -61V-54');
        art.box(shade, [119, -63, 59, 5]);
        art.rail(120, -69, 58);
        art.box(ink, [93, -17, 33, 9]);
        art.box(shade, [96, -15, 27, 5]);
    });
}

function olympic(art: Details) {
    const { white, green, shade, ink } = art;

    // Three distinct steps, tall stack, and an outboard rescue boat.
    art.shape(white, 'M20 -12L32 -43H72L93 -64H447L468 -43H508L520 -12Z');
    art.ends(() => {
        art.windows([75, -34, 66, 9], 7);
        art.windows([111, -21, 30, 8], 3);
        art.shape(green, 'M30 -40H78L85 -46H144V-43H87L80 -37H30Z');
        art.rail(33, -45, 43);
        art.stroke(ink, 'M42 -73L80 -53M65 -44L87 -70', 1.6);
    });
    art.windows([174, -34, 194, 9], 19);
    art.windows([174, -21, 194, 8], 19);
    art.shape(white, 'M73 -44L84 -67H456L467 -44Z');
    art.box(green, [78, -59, 384, 3]);
    art.windows([85, -55, 370, 9], 36, true);
    art.windows([144, -66, 254, 6], 28, true);
    art.box(shade, [120, -71, 300, 5]);
    art.rail(122, -76, 296);
    art.shape(white, 'M202 -71L206 -84H334L338 -71Z');
    art.windows([211, -81, 120, 8], 12, true);
    art.stack(-83, [65, 23], true);
    art.ends(() => {
        art.shape(white, 'M79 -57L84 -77H132L150 -57Z');
        art.windows([86, -71, 37, 7], 5, true);
        art.bridge(80, -75, 44);
        art.mast(124, -87);
        art.stroke(ink, 'M79 -59H135L117 -76M143 -65V-78H153V-70');
        art.rail(111, -79, 31);
    });
    art.box(ink, [93, -22, 37, 11]);
    art.shape('#ff6a33', 'M91 -16L103 -20H118L128 -15L122 -11H98Z');
    art.box(white, [104, -21, 10, 4]);
    art.stroke(ink, 'M91 -23H131M91 -22V-17M129 -21V-16');
}

function compact(art: Details) {
    const { white, green, shade, ink } = art;

    // A low sun deck between two high bridge towers. Recessed bays below.
    art.shape(white, 'M20 -10L34 -52H86L106 -82L141 -74H399L434 -82L454 -52H506L520 -10Z');
    art.box(green, [128, -76, 284, 5]);
    art.box(shade, [139, -70, 262, 3]);
    art.windows([132, -63, 278, 10], 24, true);
    art.windows([154, -42, 234, 11], 20);
    for (const y of [-63, -42]) {
        const x = y === -63 ? 132 : 154;
        for (let n = x; n < 540 - x; n += 11.6) {
            art.shape(shade, `M${n} ${y}h7l-7 8Z`);
        }
    }
    art.box(white, [175, -86, 190, 10]);
    art.rail(117, -82, 306);
    art.windows([206, -85, 130, 6], 14, true);
    art.stack(-85, [47, 19], false);
    art.ends(() => {
        art.box(green, [32, -52, 62, 4]);
        art.rail(36, -57, 52);
        art.shape(white, 'M82 -50L88 -81L79 -91H123L136 -76L103 -56L101 -50Z');
        art.shape(shade, 'M82 -50L88 -81H108L98 -50Z');
        art.stroke(ink, 'M85 -50L90 -81M93 -49L99 -80M52 -83L89 -61');
        art.windows([90, -87, 24, 9], 4, true);
        art.bridge(84, -89, 38);
        art.mast(117, -98, true);
        art.box(shade, [196, -93, 16, 11]);
        art.box(white, [198, -92, 13, 9]);
        art.box(shade, [135, -44, 11, 16]);
    });
    art.box(ink, [402, -27, 52, 18]);
    art.shape('#ff713a', 'M408 -15L418 -21H439L451 -16L445 -11H417Z');
    art.box(white, [425, -22, 10, 5]);
}

const profiles = { 'Jumbo Mark II': jumbo, Olympic: olympic, 'Kwa-di Tabil': compact };

function draw(
    ctx: CanvasRenderingContext2D,
    { label: name, kind, code }: (typeof fleet)[number],
    day: boolean
) {
    const art = ferryDetails(ctx, day, code);
    const { white, green, shade, ink, box, shape } = art;
    ctx.save();
    // The crossing faces left. Undo the scene mirror here to keep lettering readable.
    ctx.scale(-0.5, 0.57);
    ctx.translate(-270, 0);

    profiles[kind](art);
    shape(ink, 'M0 -10L19 -12H521L540 -10L534 0H6Z');
    box(green, [16, -14, 508, 6]);
    box('#87b589', [24, -14, 492, 1]);
    for (let x = 30; x < 523; x += 43) box(shade, [x, -8, 4, 2]);

    // Enlarge the painted names for small screens, keeping the shared class geometry.
    const width = Math.max(76, name.length * 10 + 9);
    const y = kind === 'Kwa-di Tabil' ? -25 : -23;
    box(white, [270 - width / 2, y - 9, width, 18]);
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#073331';
    ctx.fillText(name.toUpperCase(), 270, y + 5, width - 6);
    ctx.restore();
}

export const FerryArt = { classes, draw };
