// Original side elevations based on the three WSF VesselWatch class profiles.
// Coordinates run from 0 to 540 along the waterline. Both ends have a wheelhouse.
export const FerryArt = (() => {
    const classes = {
        'Jumbo Mark II': {
            scale: 1.29,
            clue: 'Two long rows of car-deck openings run almost the full length of the low, broad hull.',
        },
        Olympic: {
            scale: 1.04,
            clue: 'The passenger decks rise in steps. Look for the orange rescue boat near the waterline.',
        },
        'Kwa-di Tabil': {
            scale: 0.82,
            clue: 'Tall wheelhouses rise above a low, open center deck on these smaller ferries.',
        },
    };

    function draw(ctx, [name, kind, , code], day) {
        const white = day ? '#fffaf0' : '#e8d9ca';
        const shade = day ? '#b1cecc' : '#8e93a7';
        const green = day ? '#00634e' : '#0b514b';
        const ink = day ? '#0b3440' : '#0d162f';
        const glass = day ? '#215669' : '#28263e';
        const light = day ? '#ffe4a6' : '#ffcb70';
        // A stable pattern of lit windows for each sister ship, independent of the scene draws.
        const pattern = parseInt(code, 36);
        const box = (color, x, y, w, h) => {
            ctx.fillStyle = color;
            ctx.fillRect(x, y, w, h);
        };
        const shape = (color, path) => {
            ctx.fillStyle = color;
            ctx.fill(new Path2D(path));
        };
        const stroke = (color, path, width = 1.4) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.stroke(new Path2D(path));
        };
        const dot = (color, x, y, radius) => {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
        };
        function ends(paint) {
            paint();
            ctx.save();
            ctx.translate(540, 0);
            ctx.scale(-1, 1);
            paint();
            ctx.restore();
        }
        function windows(x, y, width, height, count, cabin = false) {
            const step = width / count;
            for (let i = 0; i < count; i++) {
                const glow = (pattern + i * 7 + Math.floor(i / 3) + x) % 17;
                const color = cabin ? (glow < (day ? 2 : 13) ? light : glass) : ink;
                box(color, x + i * step, y, step - 1.8, height);
                if (cabin) box(shade, x + i * step, y, step - 1.8, 1.2);
            }
        }
        function rail(x, y, width) {
            box(ink, x, y, width, 1);
            for (let n = 0; n <= width; n += 8) box(ink, x + n, y, 1, 5);
        }
        function mast(x, y, stateFlag = false) {
            ctx.save();
            ctx.translate(x, y);
            stroke(ink, 'M0 0V-40M-12 -19H7M-6 -27H4M-8 -19V-12H0M-5 -26V-19');
            stroke(ink, 'M-7 0L0 -33L8 0', 0.8);
            box(ink, -14, -23, 10, 2);
            dot(light, 0, -40, 1.7);
            shape(stateFlag ? green : '#d44d38', 'M1 -37L10 -35L19 -36V-25L10 -24L1 -26Z');
            if (stateFlag) dot('#fddd83', 10, -30, 3);
            else {
                stroke(white, 'M1 -34L10 -32L19 -33M1 -29L10 -27L19 -28', 1.6);
                box('#23476a', 1, -37, 8, 7);
            }
            ctx.restore();
        }
        function bridge(x, y, width) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(width / 48, 1);
            shape(white, 'M-3 -15H47L42 -4L45 0H1L3 -5Z');
            shape(ink, 'M-2 -13H46L42 -6H2Z');
            for (let i = 6; i < 45; i += 7) box(white, i, -13, 1.5, 8);
            shape(green, 'M-5 -14L0 -20H37L49 -14Z');
            box(ink, -5, -15, 54, 1.8);
            box(green, -2, -3, 48, 2);
            dot(light, 0, -18, 1.6);
            ctx.restore();
        }
        function stack(y, width, height, emblem) {
            ctx.save();
            ctx.translate(270, y);
            ctx.scale(width / 60, height / 26);
            shape(ink, 'M-32 0L-25 -26H25L32 0Z');
            shape(white, 'M-29 -2L-24 -21H24L29 -2Z');
            box(green, -29, -6, 58, 6);
            for (let n = -19; n <= 20; n += 7) box(ink, n, -31, 3.8, 6);
            if (emblem) {
                dot(green, 0, -13, 5.2);
                shape(white, 'M-3 -11L0 -16L3 -11Z');
            }
            ctx.restore();
        }
        function jumbo() {
            // A broad passenger lounge over two low, long vehicle galleries.
            shape(white, 'M18 -9L30 -31L27 -38H513L510 -31L522 -9Z');
            box(shade, 29, -38, 482, 3);
            windows(93, -20, 356, 8, 32);
            windows(66, -31, 410, 7, 46);
            shape(white, 'M63 -38L85 -57H455L477 -38Z');
            box(green, 75, -53, 390, 3);
            windows(88, -49, 366, 9, 42, true);
            box(white, 116, -60, 308, 7);
            rail(135, -65, 270);
            shape(white, 'M196 -58L209 -68H230L235 -74H305L310 -68H331L344 -58Z');
            windows(211, -67, 120, 6, 12, true);
            stack(-73, 54, 19, true);
            box(ink, 244, -93, 52, 2);
            ends(() => {
                rail(27, -42, 49);
                shape(shade, 'M63 -39L81 -56H89L73 -39Z');
                shape(white, 'M75 -53L69 -62H114L121 -53Z');
                windows(76, -61, 37, 5, 5, true);
                bridge(71, -62, 46);
                mast(109, -70);
                stroke(ink, 'M41 -68L74 -48M117 -65H179L175 -60M118 -61V-54');
                box(shade, 119, -63, 59, 5);
                rail(120, -69, 58);
                box(ink, 93, -17, 33, 9);
                box(shade, 96, -15, 27, 5);
            });
        }
        function olympic() {
            // Three distinct steps, tall stack, and an outboard rescue boat.
            shape(white, 'M20 -12L32 -43H72L93 -64H447L468 -43H508L520 -12Z');
            ends(() => {
                windows(75, -34, 66, 9, 7);
                windows(111, -21, 30, 8, 3);
                shape(green, 'M30 -40H78L85 -46H144V-43H87L80 -37H30Z');
                rail(33, -45, 43);
                stroke(ink, 'M42 -73L80 -53M65 -44L87 -70', 1.6);
            });
            windows(174, -34, 194, 9, 19);
            windows(174, -21, 194, 8, 19);
            shape(white, 'M73 -44L84 -67H456L467 -44Z');
            box(green, 78, -59, 384, 3);
            windows(85, -55, 370, 9, 36, true);
            windows(144, -66, 254, 6, 28, true);
            box(shade, 120, -71, 300, 5);
            rail(122, -76, 296);
            shape(white, 'M202 -71L206 -84H334L338 -71Z');
            windows(211, -81, 120, 8, 12, true);
            stack(-83, 65, 23, true);
            ends(() => {
                shape(white, 'M79 -57L84 -77H132L150 -57Z');
                windows(86, -71, 37, 7, 5, true);
                bridge(80, -75, 44);
                mast(124, -87);
                stroke(ink, 'M79 -59H135L117 -76M143 -65V-78H153V-70');
                rail(111, -79, 31);
            });
            box(ink, 93, -22, 37, 11);
            shape('#ff6a33', 'M91 -16L103 -20H118L128 -15L122 -11H98Z');
            box(white, 104, -21, 10, 4);
            stroke(ink, 'M91 -23H131M91 -22V-17M129 -21V-16');
        }
        function compact() {
            // A low sun deck between two high bridge towers. Recessed bays below.
            shape(white, 'M20 -10L34 -52H86L106 -82L141 -74H399L434 -82L454 -52H506L520 -10Z');
            box(green, 128, -76, 284, 5);
            box(shade, 139, -70, 262, 3);
            windows(132, -63, 278, 10, 24, true);
            windows(154, -42, 234, 11, 20);
            for (const y of [-63, -42]) {
                const x = y === -63 ? 132 : 154;
                for (let n = x; n < 540 - x; n += 11.6) {
                    shape(shade, `M${n} ${y}h7l-7 8Z`);
                }
            }
            box(white, 175, -86, 190, 10);
            rail(117, -82, 306);
            windows(206, -85, 130, 6, 14, true);
            stack(-85, 47, 19, false);
            ends(() => {
                box(green, 32, -52, 62, 4);
                rail(36, -57, 52);
                shape(white, 'M82 -50L88 -81L79 -91H123L136 -76L103 -56L101 -50Z');
                shape(shade, 'M82 -50L88 -81H108L98 -50Z');
                stroke(ink, 'M85 -50L90 -81M93 -49L99 -80M52 -83L89 -61');
                windows(90, -87, 24, 9, 4, true);
                bridge(84, -89, 38);
                mast(117, -98, true);
                box(shade, 196, -93, 16, 11);
                box(white, 198, -92, 13, 9);
                box(shade, 135, -44, 11, 16);
            });
            box(ink, 402, -27, 52, 18);
            shape('#ff713a', 'M408 -15L418 -21H439L451 -16L445 -11H417Z');
            box(white, 425, -22, 10, 5);
        }
        ctx.save();
        // The crossing faces left. Undo the scene mirror here to keep lettering readable.
        ctx.scale(-0.5, 0.57);
        ctx.translate(-270, 0);
        if (kind === 'Jumbo Mark II') jumbo();
        else if (kind === 'Olympic') olympic();
        else compact();
        shape(ink, 'M0 -10L19 -12H521L540 -10L534 0H6Z');
        box(green, 16, -14, 508, 6);
        box('#87b589', 24, -14, 492, 1);
        for (let x = 30; x < 523; x += 43) box(shade, x, -8, 4, 2);

        // Enlarge the painted names for small screens, keeping the shared class geometry.
        const width = Math.max(76, name.length * 10 + 9);
        const y = kind === 'Kwa-di Tabil' ? -25 : -23;
        box(white, 270 - width / 2, y - 9, width, 18);
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#073331';
        ctx.fillText(name.toUpperCase(), 270, y + 5, width - 6);
        ctx.restore();
    }
    return { classes, draw };
})();
