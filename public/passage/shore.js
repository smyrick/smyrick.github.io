// The ledge and shoreline share the same hand-drawn profiles and landscape palette.
const Shore = (() => {
    // Local coordinates are relative to the foot of the lighthouse. Keep the
    // wildlife on the same moving plane as the island, with a habitat per species.
    const wildlife = [
        {
            id: 'fox',
            weight: 13,
            name: 'Red fox',
            place: 'In the coastal grass',
            x: -106,
            y: -43,
            scale: 0.54,
            width: 120,
            height: 62,
            paint: fox,
        },
        {
            id: 'heron',
            weight: 19,
            name: 'Great blue heron',
            place: 'Wading in the shallows',
            x: -102,
            y: 9,
            scale: 0.78,
            width: 86,
            height: 87,
            paint: heron,
        },
        {
            id: 'bear',
            weight: 6,
            name: 'American black bear',
            place: 'At the forest edge',
            x: -146,
            y: -50,
            scale: 0.77,
            width: 119,
            height: 66,
            paint: bear,
        },
        {
            id: 'puffin',
            weight: 5,
            name: 'Tufted puffin',
            place: 'On the outer rocks',
            x: -43,
            y: -11,
            scale: 0.47,
            width: 74,
            height: 68,
            paint: puffin,
        },
        {
            id: 'otter',
            weight: 14,
            name: 'North American river otter',
            place: 'Swimming in the cove',
            x: -110,
            y: 26,
            scale: 0.6,
            width: 129,
            height: 39,
            paint: otter,
        },
        {
            id: 'owl',
            weight: 3,
            name: 'Snowy owl',
            place: 'On a high snag',
            x: -137,
            y: -156,
            scale: 0.48,
            width: 66,
            height: 76,
            paint: owl,
        },
        {
            id: 'raccoon',
            weight: 11,
            name: 'Raccoon',
            place: 'By the tide pools',
            x: -65,
            y: -12,
            scale: 0.49,
            width: 124,
            height: 57,
            paint: raccoon,
        },
        {
            id: 'jay',
            weight: 10,
            name: 'Steller’s jay',
            place: 'Among the firs',
            x: -128,
            y: -114,
            scale: 0.44,
            width: 107,
            height: 74,
            paint: jay,
        },
        {
            id: 'deer',
            weight: 15,
            name: 'Black-tailed deer',
            place: 'In the clearing',
            x: -144,
            y: -48,
            scale: 0.72,
            width: 104,
            height: 98,
            paint: deer,
        },
        {
            id: 'marmot',
            weight: 4,
            name: 'Olympic marmot',
            place: 'On a rocky outcrop',
            x: -48,
            y: -25,
            scale: 0.47,
            width: 86,
            height: 66,
            paint: marmot,
        },
    ];

    // Reuse the same outlines for the animated landscape and the field guide.
    const paths = new Map();
    function brushes(ctx, time) {
        function fill(color, data) {
            if (!paths.has(data)) paths.set(data, new Path2D(data));
            ctx.fillStyle = color;
            ctx.fill(paths.get(data));
        }
        function dot(color, x, y, r) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 2 * Math.PI);
            ctx.fill();
        }
        function turn(x, y, angle, draw) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.translate(-x, -y);
            draw();
            ctx.restore();
        }
        const ink = '#11192e',
            pale = '#ffedc5',
            shadow = '#322538';
        const sway = Math.sin(time * 1.65);
        function eye(x, y) {
            dot(ink, x, y, 1.55);
            dot(pale, x + 0.38, y - 0.4, 0.51);
        }
        return { fill, dot, turn, eye, sway, ink, pale, shadow };
    }
    function fox({ fill, dot, eye, turn, sway, ink, pale, shadow }) {
        // White-tipped brush, black stockings and a sharply tapered muzzle.
        turn(-18, -23, 0.1 * sway, () => {
            fill('#b04129', 'M-15 -27Q-25 -33 -30 -20Q-36 -10 -56 -16Q-46 0 -28 -7Q-20 -11 -15 -27');
            fill('#ef702e', 'M-17 -28Q-26 -33 -32 -20Q-38 -12 -55 -16Q-39 -6 -28 -17L-30 -13Z');
            fill(pale, 'M-56 -16Q-47 -13 -41 -15L-43 -12L-37 -11L-43 -9L-38 -7Q-50 -7 -56 -16');
        });
        fill(ink, 'M-22 -20L-22 -9L-30 -1H-21L-14 -12L-10 -19M6 -20L4 -2L10 -1L9 -15Z');
        fill('#cf4c22', 'M-25 -19Q-27 -35 -8 -32L10 -34L21 -45L35 -37L30 -21L26 -25L17 -11L-10 -15L-18 -9Z');
        fill('#ff953b', 'M-25 -24Q-22 -35 -7 -32L10 -34L25 -48L19 -34L22 -35L12 -25Q-14 -34 -25 -24');
        fill(pale, 'M35 -41L25 -36L19 -29L21 -24L15 -14L25 -20L26 -18L33 -31Z');
        fill('#e26226', 'M-20 -26L-7 -25L-14 -12L-8 -3L-13 -3L-22 -14M14 -26L23 -25L19 -13L21 -3H16L13 -14Z');
        fill(shadow, 'M-19 -10L-14 -12L-10 -4L-6 -3L-6 0H-13ZM15 -11L20 -12L21 -4L25 -2V0H17Z');
        turn(27, -37, 0.07 * sway, () => {
            fill(ink, 'M19 -43L18 -57L29 -48L37 -56L36 -41Z');
            fill(
                '#f66d24',
                'M18 -40L20 -53L27 -48L35 -51L36 -45L41 -41L50 -39L42 -35L34 -34L26 -29L20 -36L14 -35Z'
            );
            fill('#ffa647', 'M18 -40L21 -51L27 -46L36 -46L42 -41L30 -43Z');
            fill(pale, 'M23 -37L31 -41L40 -38L49 -39L42 -34L32 -33L26 -29Z');
            eye(36, -42);
            dot(ink, 49, -39, 1.9);
        });
    }
    function bear({ fill, dot, eye, turn, sway, ink, shadow }) {
        fill(ink, 'M-40 -29L-36 -2H-21L-26 -7L-15 -28M15 -28L26 -5L37 -4L29 -10L27 -31Z');
        fill(
            '#293047',
            'M-46 -32Q-43 -53 -30 -54C-13 -57 -5 -48 10 -53Q24 -57 36 -43L35 -25L27 -18L14 -9L19 -4L20 0H4L3 -8L2 -14Q-14 -13 -20 -20L-29 -11L-35 -5L-30 -3V0H-46L-41 -15Z'
        );
        fill(
            '#574151',
            'M-45 -38Q-40 -57 -22 -54Q-7 -50 9 -53Q26 -56 34 -45L20 -46L13 -43L9 -45L-7 -39L-24 -43Z'
        );
        fill('#9e6656', 'M-43 -43Q-37 -57 -22 -54L-7 -52L-25 -51ZM-4 -51Q24 -60 32 -47L17 -51L8 -49Z');
        fill(
            ink,
            'M-29 -38Q-18 -34 -21 -20L-35 -5L-30 -2H-43L-35 -16L-38 -25ZM10 -38L6 -23L0 -25L2 -14L4 -2H17L12 -10L21 -25Z'
        );
        turn(28, -36, 0.12 * sway, () => {
            dot(ink, 40, -49, 5);
            fill(shadow, 'M25 -49Q45 -53 47 -39L56 -34L53 -27L38 -26L31 -23L32 -29L21 -28Z');
            fill('#76504e', 'M23 -45L33 -50L44 -47L48 -37L38 -42L28 -38Z');
            dot('#392637', 27, -49, 5.8);
            dot('#986651', 27, -49, 3);
            fill('#d68e5d', 'M44 -37L55 -34L51 -28L41 -30L38 -33Z');
            eye(42, -39);
            dot(ink, 54, -34, 2.7);
        });
    }
    function deer({ fill, dot, eye, turn, sway, ink, pale, shadow }) {
        fill(shadow, 'M-33 -42L-38 -22L-36 -4H-32L-32 -21L-18 -37ZM7 -40L9 -3L14 -2L13 -39Z');
        fill(
            '#ac5d37',
            'M-39 -46Q-38 -56 -21 -53Q6 -49 14 -57L24 -78L33 -75L27 -54Q27 -41 18 -33L19 -5H15L11 -32L-16 -33L-27 -22L-23 -4L-27 -3L-33 -21L-32 -33Z'
        );
        fill('#df9450', 'M-39 -43Q-39 -56 -21 -53Q4 -50 14 -57L24 -78L25 -61L17 -47L-13 -45L-25 -48Z');
        fill(
            pale,
            'M27 -69L32 -72L26 -50L19 -40Z M-20 -38Q-9 -33 11 -36L12 -32Q-6 -30 -20 -35Z M-38 -46L-30 -43L-33 -34Z'
        );
        fill(
            ink,
            'M-39 -49L-43 -36L-37 -40L-35 -48ZM-37 -5H-32L-29 -1H-37ZM-27 -5H-23L-20 0H-27ZM9 -5H13L16 -1H9ZM15 -5H19L23 0H15Z'
        );
        turn(27, -73, 0.07 * sway, () => {
            fill('#c67b42', 'M22 -78Q29 -89 39 -80L47 -68L44 -65L35 -69L28 -69Z');
            fill('#efb564', 'M23 -80Q13 -80 10 -93Q25 -91 27 -82M35 -81Q35 -91 45 -93Q44 -85 35 -81');
            fill('#73434a', 'M24 -82L14 -90Q19 -82 24 -82 M38 -84L43 -91L39 -85Z');
            fill(pale, 'M29 -72L37 -73L45 -67L43 -64L37 -67L30 -68Z');
            eye(35, -77);
            dot(ink, 46, -68, 2);
        });
    }
    function heron({ fill, eye, turn, sway, ink, pale }) {
        fill('#eeaa55', 'M-10 -30L-11 -16L-13 0H-10L-9 -17L-6 -31ZM2 -27L6 -14L5 0H7L9 -15L6 -31Z');
        fill('#53738a', 'M-31 -27Q-17 -46 4 -45L14 -52Q21 -38 9 -27Q-3 -20 -20 -28Z');
        fill('#253452', 'M-34 -25Q-24 -33 -10 -36L5 -38Q-2 -30 -23 -27L-19 -30Z');
        fill('#aec4c9', 'M-24 -34Q-14 -48 6 -43L-7 -38L-5 -41Z');
        turn(10, -40, 0.054 * sway, () => {
            fill('#f6d6a7', 'M3 -30C25 -57 -19 -53 6 -74L13 -71C-3 -58 32 -54 10 -29L8 -25L8 -32Z');
            fill('#7799a7', 'M13 -34Q18 -48 7 -53Q-9 -61 6 -74C-20 -55 18 -54 4 -36Z');
            fill(pale, 'M-1 -68Q1 -84 20 -76L24 -71L11 -68Z');
            fill(ink, 'M-18 -69Q-10 -71 1 -77Q9 -83 19 -76L4 -74Z');
            fill('#e9973b', 'M17 -76L42 -71L18 -70Z');
            eye(15, -75);
        });
    }
    function puffin({ fill, dot, eye, turn, sway, ink, pale }) {
        fill('#f68026', 'M-9 -11L-9 -1H4L-4 -5L0 -13ZM3 -12L4 -2L15 -1L9 -5L10 -13Z');
        fill(ink, 'M-31 -13L-21 -23Q-25 -49 -3 -52L10 -44Q21 -25 6 -9Q-9 -6 -15 -14Z');
        fill(pale, 'M8 -43Q23 -28 8 -12Q0 -6 -8 -13L-3 -35Z');
        fill('#354365', 'M-25 -16Q-21 -42 -7 -42Q9 -39 -6 -26L-19 -19L-16 -24Z');
        turn(0, -43, 0.078 * sway, () => {
            dot(ink, 2, -47, 16);
            fill('#f8ce72', 'M8 -58Q-12 -60 -23 -36L-15 -41L-18 -35L-2 -49Z');
            fill(pale, 'M-5 -49Q6 -63 15 -50L14 -39Q1 -30 -5 -49Z');
            fill('#fe6828', 'M13 -51Q29 -51 32 -35L16 -39L10 -41Z');
            fill('#ffac36', 'M15 -52L20 -51L16 -39L12 -41Z');
            dot('#ef5a27', 7, -48, 3);
            eye(7, -48);
        });
    }
    function owl({ fill, dot, turn, sway, ink, pale }) {
        fill('#a99286', 'M-9 -15L-10 0L-2 -1L0 -16ZM5 -14L4 0L13 -1L11 -14Z');
        fill('#c4c7c7', 'M-23 -1L-19 -32Q-19 -62 6 -49Q28 -42 17 -13Q12 -4 1 -4L-11 -10Z');
        fill(pale, 'M-16 -44Q7 -58 19 -40Q27 -9 5 -6L-3 -8L-4 -30Z');
        fill('#74879b', 'M-20 -4Q-25 -40 -12 -44Q2 -45 -3 -27Z');
        fill('#eff1de', 'M-19 -23Q-19 -47 -10 -44L-4 -40L-16 -36L-8 -34L-17 -30L-10 -30Z');
        fill('#877583', 'M3 -25L10 -23L6 -21ZM8 -30L15 -29L11 -27ZM1 -34L7 -32L4 -30ZM11 -18L18 -18L14 -16Z');
        turn(0, -52, 0.13 * sway, () => {
            fill('#fff4d8', 'M-22 -55Q-19 -71 1 -70Q22 -70 23 -54Q21 -37 0 -36Q-22 -39 -22 -55');
            fill('#cec3ad', 'M-18 -59Q-9 -61 1 -54Q7 -60 20 -58L15 -47L2 -42L-14 -47Z');
            for (const x of [-8, 11]) {
                dot(ink, x, -53, 5);
                dot('#ffb923', x, -53, 4);
                dot(ink, x + sway, -53, 2.55);
            }
            fill(ink, 'M-2 -49L5 -49L1 -42Z');
        });
    }
    function jay({ fill, dot, turn, sway, ink }) {
        fill(ink, 'M-5 -29L-11 -6L-5 -6L-7 -10L0 -26ZM6 -28L7 -4L15 -2L10 -7L10 -26Z');
        turn(-9, -26, 0.12 * sway, () => fill('#215094', 'M-8 -37L-50 -7L-45 1L-4 -24Z'));
        fill('#2362a7', 'M-29 -18Q-21 -36 6 -50L25 -39Q18 -10 -9 -23Z');
        fill('#4ec1cb', 'M-19 -28Q0 -47 9 -39Q7 -33 -12 -27L-9 -32Z');
        fill('#143661', 'M-25 -21L-13 -31L-9 -29L-4 -35L0 -32L8 -38Q2 -25 -25 -21');
        turn(12, -40, 0.08 * sway, () => {
            fill(ink, 'M2 -39Q10 -51 1 -70L13 -60L12 -65L26 -55L30 -50L44 -45L28 -44L19 -30Z');
            fill('#3289c9', 'M16 -58Q24 -58 25 -53L20 -54Z M6 -43L17 -34L9 -35L15 -29L-2 -39Z');
            dot('#fbeace', 23, -51, 2);
            dot(ink, 23, -51, 1.25);
        });
    }
    function otter({ fill, dot, eye, turn, sway, ink, pale }) {
        fill('#683838', 'M-58 -4Q-41 -5 -26 -14Q-11 -22 13 -13L27 -22L42 -12L45 -3L34 -1H-36Z');
        fill('#ae6440', 'M-44 -6Q-21 -24 8 -15Q-11 -15 -19 -8Z');
        turn(25, -10, 0.08 * sway, () => {
            fill('#945038', 'M13 -7Q9 -31 28 -33Q42 -34 47 -23L56 -21Q62 -9 42 -6L30 -1Z');
            dot('#603435', 20, -27, 5);
            dot('#e0a367', 20, -27, 2);
            fill('#f2bb7f', 'M27 -15Q39 -19 44 -22L56 -20Q63 -7 40 -6L27 -1L14 -3Z');
            fill(pale, 'M41 -14L60 -12L43 -11L56 -7L38 -11Z');
            eye(39, -24);
            dot(ink, 55, -21, 3);
        });
        fill('#a9e4d7', 'M-62 -4L-22 -5L-33 -2L11 -3L-11 0H-43ZM23 -1L55 -4L65 -2L37 0Z');
    }
    function raccoon({ fill, dot, eye, turn, sway, ink, pale }) {
        turn(-25, -25, 0.09 * sway, () => {
            fill('#a4826b', 'M-21 -35Q-31 -41 -40 -22Q-42 -15 -57 -17Q-64 -4 -45 -4Q-35 -4 -18 -26Z');
            fill(
                ink,
                'M-56 -17L-50 -17L-47 -5Q-64 -5 -56 -17M-44 -18L-39 -23L-33 -12L-38 -7ZM-36 -29L-30 -35L-24 -22L-30 -14Z'
            );
        });
        fill(ink, 'M-26 -24L-23 -3H-11L-16 -7L-14 -21M13 -21L23 -4L31 -5L23 -11L21 -22Z');
        fill('#796067', 'M-30 -30Q-19 -55 11 -40L28 -29L20 -12L-21 -13Z');
        fill('#bb9575', 'M-29 -30Q-20 -54 11 -40L22 -33L-3 -38L-7 -35L-13 -37Z');
        fill('#30293b', 'M-25 -27L-20 -12L-26 0H-15L-15 -5L-7 -21ZM9 -23L10 -6L15 0H24L18 -8L20 -29Z');
        turn(22, -29, 0.11 * sway, () => {
            dot(ink, 21, -42, 7);
            dot(ink, 42, -41, 6);
            fill('#d6bea2', 'M13 -27Q13 -47 33 -45Q49 -43 49 -20L36 -15L21 -21Z');
            fill(ink, 'M15 -32Q26 -38 33 -30Q40 -37 48 -30L51 -21L41 -23L34 -26L28 -22L15 -25Z');
            dot(pale, 27, -29, 1.45);
            dot(pale, 41, -29, 1.4);
            dot(ink, 35, -21, 3.3);
        });
    }
    function marmot({ fill, dot, eye, turn, sway, ink, pale }) {
        fill('#583744', 'M-20 -23Q-27 -8 -40 -7Q-34 2 -13 -3L23 -1L14 -10Z');
        fill('#9d6643', 'M-25 -5Q-30 -22 -16 -34L-8 -49L15 -40Q28 -12 9 -4Z');
        fill('#d09558', 'M-21 -31L-7 -47L4 -39Q-10 -30 -12 -20Q-29 -16 -24 -8Z');
        fill('#e1b379', 'M-3 -42L15 -40Q26 -15 9 -5Q18 -22 -3 -42Z');
        fill('#5c3a39', 'M-12 -34Q1 -34 7 -26L15 -26L19 -21L-3 -24ZM-21 -6L-8 -13L-7 -5L0 -2L-17 -2Z');
        turn(7, -40, 0.1 * sway, () => {
            fill('#986141', 'M-10 -43Q-5 -64 13 -58L30 -48L25 -39L3 -37Z');
            dot('#523345', -4, -54, 5);
            dot('#e19957', -4, -54, 2);
            fill(pale, 'M14 -46L26 -49L30 -44L25 -39L10 -37Z');
            eye(13, -51);
            dot(ink, 29, -47, 2.5);
        });
    }
    function drawAnimal(ctx, animal, x, y, scale, time, lighting = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        // Cool the highlights at night and leave the silhouette readable.
        ctx.globalAlpha *= 1 - 0.18 * lighting;
        animal.paint(brushes(ctx, time));
        ctx.restore();
    }
    function habitat(ctx, animal, time, lighting) {
        const { id, scale } = animal;
        const water = id === 'heron' || id === 'otter';
        const perch = id === 'owl' || id === 'jay';
        const grass = id === 'deer' || id === 'bear' || id === 'fox';
        const { fill } = brushes(ctx, time);
        ctx.save();
        ctx.translate(animal.x, animal.y);
        if (perch) {
            // A weathered, broken fir tip growing from the tree line.
            fill('#27283b', 'M-43 110L-34 11L-54 -29L-31 3L-32 -12L-25 5L12 -3L6 1L-24 9L-32 109Z');
            fill('#b5654f', 'M-34 11L-25 5L12 -3L-23 7L-32 13L-39 71Z');
            if (id === 'jay') fill('#183542', 'M-34 16L-57 26L-53 18L-72 22L-64 15L-82 16L-32 9Z');
        } else if (!water) {
            ctx.save();
            ctx.scale(grass ? 1 : 0.61, 1);
            fill('#242a42', 'M-52 13L-29 -1L15 -4L45 5L56 16L24 12L10 20L-14 11Z');
            fill(grass ? '#477669' : '#a35850', 'M-50 11L-29 -1L15 -4L45 5L17 1L-17 5Z');
            fill(grass ? '#cca355' : '#ef9963', 'M-35 2L-20 -2L15 -4L5 -1L-14 -1Z');
            ctx.restore();
        }
        if (id === 'otter') ctx.translate(Math.sin(time * 0.48) * 16, Math.sin(time * 2) * 1.25);
        drawAnimal(ctx, animal, 0, 0, scale, time, lighting);
        if (water) {
            ctx.save();
            ctx.scale(1 + 0.07 * Math.sin(time * 2.4), 1);
            fill('#ffefc6be', 'M-44 1L-13 -1H26L40 0L8 2L12 3L-20 3Z M-29 6L-10 5L-16 7Z M4 9L28 7L19 9Z');
            fill('#17334caa', 'M-13 3L10 3L30 5H-10ZM-10 8H12L17 10H-19Z');
            ctx.restore();
        } else if (grass) {
            fill(
                '#185049',
                'M-36 4L-39 -5L-33 1L-30 -10L-30 3L-24 -4L-26 6L-14 4L-32 10ZM14 4L26 0L27 -8L30 -2L39 -8L32 1L43 2L25 6Z'
            );
        }
        ctx.restore();
    }
    function portrait(ctx, animal) {
        const { width, height } = ctx.canvas;
        const scale = 0.89 * Math.min(width / animal.width, height / animal.height);
        drawAnimal(ctx, animal, width / 2, (height + animal.height * scale) / 2, scale, 0);
    }
    // Anchor the seated group at the ledge, with boots and paws on the lower rock facets.
    const cameo = { id: 'friends', name: 'Shane, Breann and Diva', width: 248, height: 168, seat: 110, draw: drawCameo };
    function drawCameo(ctx, x, y, scale, time, lighting = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.translate(-cameo.width / 2, -cameo.seat);
        const brush = brushes(ctx, time);
        const { fill, ink } = brush;
        // Small, static facets pick up the warm light on the seaward edge.
        fill(ink, 'M5 125L18 109L55 101L113 103L146 98L183 108L207 107L227 124L243 134L207 148L173 150L148 163L94 160L71 153L38 157L18 150Z');
        fill('#343049', 'M6 125L25 109L55 103L142 101L182 112L207 109L226 125L206 134L178 130L154 143L99 138L67 147L53 132L26 139Z');
        fill('#724054', 'M6 124L23 106L48 104L65 114L47 113L22 122ZM75 126L109 113L144 104L162 112L145 119L116 116ZM138 142L171 122L209 117L230 127L203 134L173 131Z');
        fill('#ce7860', 'M9 122L23 106L51 104L28 111ZM142 140L168 123L196 119L176 125ZM207 117L222 119L234 128L218 123Z');
        fill(ink, 'M16 114L52 103L134 106L155 112L120 117L86 113L57 119ZM162 129L182 123L211 123L226 127L201 131Z');
        shane(brush, time);
        breann(brush, time);
        diva(brush, time);
        if (lighting > 0) {
            ctx.globalAlpha *= lighting;
            fill('#ffda94', 'M17 59L27 46L45 40L34 46L27 49ZM40 22Q34 8 51 5Q38 10 40 22M89 23Q97 8 115 17Q99 13 89 23M168 86L174 104L169 97Z');
            ctx.globalAlpha *= 0.16;
            fill('#292056', 'M9 138L32 115L87 99L161 115L219 129L155 148L122 149L84 146L48 142Z');
        }
        ctx.restore();
    }
    function shane({ fill, turn, eye, ink, pale }, time) {
        // Far sleeve behind Breann, inside of the hood and open rain shell.
        fill('#204564', 'M57 47Q65 36 93 45L139 53L145 68L97 69L76 84Z');
        fill('#14273f', 'M24 49Q24 39 45 38L74 39L85 51L77 106L27 112Z');
        fill('#39678a', 'M21 60L21 50L29 42L46 39L61 49L73 41L84 46L91 91L79 110L45 108L26 111Z');
        fill('#1e4160', 'M46 50L54 74L48 101L38 98L27 84L31 59ZM70 78L81 59L85 91L74 96Z');
        fill('#fcdfb7', 'M48 42L66 40L76 74L74 98L51 103L55 75Z');
        fill('#e1a682', 'M47 31L66 31L66 45L59 52L49 46Z');
        fill('#83424a', 'M47 33L65 35L66 42L60 47Z');
        fill('#fff3d6', 'M48 42L59 51L66 44L69 50L60 57L48 47Z');
        fill('#86b6c3', 'M26 47L42 41L53 49L57 71L49 55L38 50L45 49L38 45ZM67 43L73 39L78 42L71 48L74 72Z');
        fill('#e39d59', 'M48 54L51 54L52 60L50 63ZM74 52L76 53L75 59L73 58Z');
        // Dark denim, one knee drawn up and the other foot on a lower step.
        fill(ink, 'M20 82Q26 74 37 80L59 95L71 92Q86 91 87 102L92 144L75 147L68 113L49 117L34 109L23 134L10 131Z');
        fill('#374463', 'M12 128L21 85L33 80L56 99L48 108L31 99L25 113L25 108L20 128Z');
        fill('#586786', 'M12 127L20 85L28 80L33 82L26 85L20 99L24 96L16 117ZM52 107L72 94L81 96L69 99L61 106Z');
        fill('#303755', 'M49 111L70 98L80 96L86 106L90 139L77 141L73 126L79 128L71 115L72 109Z');
        fill('#6c7a8c', 'M10 127L24 130L23 135L9 132ZM75 139L91 137L92 144L76 145Z');
        fill('#783f36', 'M10 132L24 134L23 148L4 148Q1 144 7 140ZM76 144L91 142L96 150Q105 152 103 158L79 159Z');
        fill('#cd7950', 'M10 132L18 135L13 142L4 146L7 140ZM82 144L91 142L96 150L102 153L90 152Z');
        fill(pale, 'M9 137L15 138L14 140L8 139ZM87 146L93 145L94 147L88 148Z');
        fill(ink, 'M3 146H24V150H3ZM78 156L97 155L104 154L103 159L79 160Z');
        // Forearm across the knee, cuff and relaxed fingers.
        fill('#244768', 'M26 47Q17 48 15 65L11 83Q11 91 26 92L51 98L56 85L33 76L38 56Z');
        fill('#457da0', 'M24 48L19 57L15 79L26 75L23 71L32 74L35 56ZM13 83L24 81L48 88L46 94L21 89Z');
        fill('#9ac3c9', 'M15 72L17 55L23 47L32 45L23 52L20 61ZM15 82L25 78L44 85L25 81Z');
        fill(ink, 'M47 85L55 87L50 99L44 96Z');
        fill('#cc7559', 'M54 89L64 93Q69 96 67 103L65 108Q63 110 61 108Q56 110 53 105L52 98L50 96Z');
        fill('#ffc18e', 'M54 88L64 92L66 99L63 105L61 106L61 101L59 106L56 105L53 96L51 94Z');
        turn(56, 35, 0.09 + 0.026 * Math.sin(time * 0.88), () => {
            fill('#bb6654', 'M41 19L46 9L70 9L74 19L73 31L68 41Q61 46 53 41L46 35Q39 33 40 26Z');
            fill('#f4a474', 'M44 16Q51 7 69 10L74 20L73 31L69 39L62 42L54 39L47 31L44 33L40 26L42 24L46 26Z');
            fill('#ffcc94', 'M47 15L69 10L72 18L68 21L56 19L48 23ZM48 26L55 23L61 28L59 30L52 31ZM65 23L68 29L63 29Z');
            fill('#ce745b', 'M63 24L65 28L68 29L64 31L61 30M48 32L56 35L58 39Z');
            fill('#271e31', 'M44 26Q40 25 40 20L38 15L40 16Q34 9 46 5Q60 -1 71 6L72 9Q78 11 73 22L69 13Q58 16 49 15L46 20L47 26Z');
            fill('#633a38', 'M39 14Q37 7 55 4L50 7Q61 2 69 7Q52 8 43 15L44 11Z');
            fill('#b16849', 'M40 11Q44 5 56 4L47 8L50 8Z');
            fill('#482a33', 'M49 20L52 17L59 18L60 20L54 19ZM65 18L71 17L73 19L66 19Z');
            fill(ink, 'M44 21L49 20L61 20L63 21L66 20L75 20L74 25Q73 30 66 28L63 23H62L60 28Q52 31 49 26L48 23Z');
            fill('#ffc494', 'M51 22H60L59 26Q52 29 51 24ZM65 22H73Q72 29 67 26Z');
            fill(ink, 'M52 25Q54 21 58 24Q55 23 52 25M66 24Q69 21 72 24Q69 23 66 24');
            eye(55.5, 24.7);
            eye(68.9, 24.4);
            fill('#883e3e', 'M54 32Q62 34 70 31Q64 42 54 32Z');
            fill('#fff2cf', 'M56 33L69 32Q63 37 56 33Z');
        });
    }
    function breann({ fill, turn, eye, ink, pale }, time) {
        // Green shell, folded hood and a sleeve reaching behind Diva's ears.
        fill('#103d43', 'M79 52Q83 43 104 47L137 53L147 63L157 78L176 81L173 94L146 96L138 89L145 112L88 113L81 93Z');
        fill('#24815a', 'M81 54L102 47L128 51Q140 53 145 68L155 81L173 83L169 91L150 92L136 80L142 109L118 114L88 106Z');
        fill('#54b575', 'M116 55L135 55L141 65L148 79L143 76L149 85L137 80L132 65ZM116 68L128 64L117 83L133 84L116 88L108 101Z');
        fill('#10554a', 'M114 72L102 90L112 92L132 85L129 90L138 101L125 97L117 103L96 92L82 83L86 66Z');
        fill('#ffe098', 'M98 58L101 62L100 81L97 82ZM110 61L113 59L113 74L109 73Z');
        fill('#a85645', 'M92 40L111 36L117 55L101 65L95 54Z');
        fill('#ffce91', 'M96 48L109 47L110 54L102 60Z');
        fill('#c8e6b0', 'M92 55L101 61L119 52L107 65L101 71Z');
        // Back boot and both bent legs, angled toward the water.
        fill('#202743', 'M84 99L117 96L137 90Q147 88 153 99L164 134L152 141L137 114L122 120L141 147L126 153L100 120L89 116Z');
        fill('#43547a', 'M111 100L136 92L146 94L151 99L162 132L154 135L145 118L147 117L139 105L137 109L121 114Z');
        fill('#7998ae', 'M124 97L141 91L146 93L134 97L147 96L151 102L146 100L140 101L142 98L124 105Z');
        fill('#55779b', 'M82 105L99 98L110 94Q116 91 121 100L124 114L140 142L126 148L110 125L104 118L91 116Z');
        fill('#30446a', 'M82 105L100 105L115 101L105 109L116 118L113 121L125 126L122 128L132 144L126 148L106 120L90 116Z');
        fill('#8aa9b8', 'M98 100L110 94Q117 91 121 100L115 97L105 101L111 101L95 104ZM120 106L125 118L134 132L126 125Z');
        fill('#f5dcb0', 'M148 131L161 126L164 134L152 140ZM121 141L135 134L139 142L126 149Z');
        fill('#743b38', 'M145 134L162 128L168 138L179 141L181 146L153 151ZM119 145L137 137L145 149L157 151L159 156L130 163Z');
        fill('#c97742', 'M151 135L162 130L168 139L178 142L165 145L159 144ZM124 146L137 140L146 150L156 152L136 157L134 150Z');
        fill(pale, 'M160 139L166 136L167 138L161 141ZM135 146L141 144L142 146L136 148ZM138 150L144 148L145 150L139 152Z');
        fill(ink, 'M151 147L180 143L182 147L154 152ZM128 159L158 153L160 157L131 164Z');
        // The near arm folds over the knee. Fingers meet Shane's hand.
        fill('#134c44', 'M91 63L112 66L113 89L103 99L79 103L75 89L92 81Z');
        fill('#268962', 'M101 62L119 58Q128 65 123 76L117 90L110 96L79 100L76 89L100 81Z');
        fill('#61be80', 'M103 65L114 60L110 69L105 80L109 82L96 83L103 86L81 94L79 89L96 83ZM122 67L122 79L111 91L115 81Z');
        fill('#116156', 'M104 77L116 81L109 82ZM112 89L102 95L85 96L98 93L97 89Z');
        fill('#123d41', 'M74 89L81 87L85 101L77 102Z');
        fill('#ce7157', 'M76 91L68 91L60 95L59 99Q58 104 63 102L72 98L78 97Z');
        fill('#ffbd84', 'M75 89L67 89Q61 90 57 97Q56 100 59 99L64 95L60 100Q59 102 62 101L69 96L77 97Z');
        fill('#ffda9d', 'M75 89L67 89L62 92L69 91L76 93Z');
        // Shane's hand rests over the far shoulder.
        fill('#f4a16e', 'M132 53Q143 53 146 59L145 67L141 65L138 59L133 61L129 60Z');
        fill('#ffd095', 'M133 53L141 54L145 58L139 56L134 58L130 57Z');
        turn(107, 49, -0.12 + 0.025 * Math.sin(time * 0.94 + 0.7), () => {
            fill('#572f33', 'M91 22Q97 12 112 16Q129 18 129 41Q130 53 140 57L132 56L137 63L126 60L127 69L114 56L112 43L96 50L93 63L88 57L83 65L82 53L78 57L82 44Q81 31 91 22Z');
            fill('#995239', 'M89 23Q103 10 119 22L125 37L119 37Q120 52 131 60L125 56L124 62L114 47L96 47L88 57L89 50L83 55L87 41L82 46Z');
            fill('#cc7155', 'M89 27L114 23L122 38L118 46L111 51L103 54L96 51L87 41Z');
            fill('#ffb87e', 'M89 32L108 25L119 31L117 43L113 46L108 51L101 52L94 48L88 38Z');
            fill('#ffd697', 'M90 33L95 29L108 30L114 35L100 34ZM98 37L101 36L101 42L97 42ZM103 40L113 36L110 41L106 42Z');
            fill('#d3775b', 'M99 38L98 42L101 44L95 43ZM105 43L109 41L113 42L110 44Z');
            fill('#763939', 'M94 44Q100 46 109 43Q103 54 94 44Z');
            fill('#fff7d9', 'M95 45L108 44Q102 49 95 45Z');
            fill('#875043', 'M87 34Q90 31 98 34L100 35L102 33Q109 30 115 33L118 32L117 35L114 36Q113 43 105 41L101 36H99Q98 43 91 41L88 37L86 36Z');
            fill('#ffc891', 'M89 35Q92 33 98 35Q98 41 92 40ZM103 34Q109 32 113 34Q112 41 106 40Z');
            fill('#472a36', 'M89 36L91 36Q94 34 96 37L92 36.5L90 38ZM104 36Q107 33 110 35L112 34L110 36L107 35.4Z');
            eye(93.6, 37.5);
            eye(107.6, 36.8);
            fill('#fff0c5', 'M86 35Q89 31 98 34L88 35ZM101 34Q107 29 116 33L111 33L106 33Z');
            fill('#a6653d', 'M85 35Q86 17 102 16Q126 12 127 44L122 35L120 44L111 30L103 32L100 25L99 32L89 33L87 43Z');
            fill('#d99a5a', 'M83 38Q87 19 102 16Q92 19 91 30L97 21L94 31L90 31L88 39L88 49L84 54L86 44ZM103 18L111 26L110 22L118 32L114 21Q123 25 126 44L131 53L124 48L120 37L118 42L114 34L108 31Z');
            fill('#fecd7d', 'M85 33Q87 20 102 16Q93 19 89 28ZM97 31L99 20L100 29ZM113 20L120 25L123 35L119 28ZM119 43Q121 53 130 58Q121 56 119 43Z');
            fill('#ffdf90', 'M119 43C122 43 122 50 119 50C116 50 116 43 119 43ZM119 44C118 44 118 49 119 49C120 49 120 44 119 44Z');
        });
    }
    function diva({ fill, dot, turn, ink, pale, eye }, time) {
        // Wag from the haunch and tilt the head without moving the paws.
        const wag = Math.sin(time * 5.1) * (0.22 + 0.14 * Math.sin(time * 1.8));
        turn(213, 115, wag, () => {
            fill('#703943', 'M207 113Q232 122 237 96Q241 102 237 112Q230 125 208 120Z');
            fill('#de8143', 'M215 115Q231 120 237 96Q237 118 215 118Z');
        });
        fill('#bf6237', 'M175 84L193 79L206 92Q224 101 219 120L215 127L191 129L175 121L165 94Z');
        fill('#783840', 'M177 93L196 88L209 100L197 98L210 112L198 110L194 122L177 120Z');
        fill('#e99149', 'M186 85L193 80L202 88L205 96L197 91L200 97L188 91ZM190 110Q198 94 211 101L215 114L210 122L189 126L201 116L196 110Z');
        fill('#873f35', 'M206 94L213 99L216 113L211 107ZM192 101L201 105L206 113L197 110ZM204 118L219 114L216 124L187 130Z');
        fill('#e5c69d', 'M167 88L179 88L189 101L183 112L176 114L168 103Z');
        fill('#fff3d2', 'M165 91L176 88L179 97L175 94L177 102L171 108L167 99Z');
        fill('#9b5035', 'M168 102L176 103L172 128L164 128ZM181 98L188 97L185 126L177 128L182 111Z');
        fill('#e78b48', 'M181 101L185 109L181 122L178 122ZM168 103L171 112L168 122L166 122Z');
        fill(pale, 'M165 119L173 121L172 129H158L158 126L164 124ZM178 120L185 118L185 131H171L172 127L177 126ZM197 122L202 126L199 129H187L190 125Z');
        fill(ink, 'M157 129H173L172 131L158 131ZM171 131H186L184 133H171ZM187 129H202L199 131H187Z');
        fill('#792665', 'M166 82L193 74L197 84L168 94Z');
        fill('#d55da2', 'M166 82L193 75L195 80L166 91Z');
        dot('#ffca51', 174, 92, 3.3);
        dot(pale, 173.3, 91.2, 1.4);
        turn(181, 82, -0.13 + 0.09 * Math.sin(time * 1.5), () => {
            fill('#6c3633', 'M165 70L161 58L162 48Q173 54 178 64L189 62Q198 54 208 57L199 72L192 80L179 86Z');
            fill('#d37a39', 'M166 66L162 48L177 62L188 61L195 70L190 79L174 84L167 78Z');
            fill('#482537', 'M168 65L164 53L173 62ZM187 63Q198 60 206 59L199 72L193 75Z');
            fill('#eda354', 'M186 63Q198 53 207 57L201 60L194 70L192 63ZM168 68Q176 57 188 65L178 68L174 66Z');
            fill('#fff1ce', 'M173 62L178 62L180 70L178 76L174 83L167 83L158 77L156 70L165 71L173 69Z');
            fill('#d3b195', 'M158 75L166 79L175 76L172 81L179 81L173 86L165 83Z');
            fill('#854136', 'M178 74L181 68L187 69L186 74L181 76Z');
            fill(ink, 'M155 70Q159 68 163 70L162 73L159 75L156 73ZM160 76Q169 81 176 76Q169 85 160 76Z');
            fill('#f87775', 'M166 80L172 80Q169 88 166 80Z');
            eye(182, 71);
            eye(169, 68);
            dot(pale, 181, 67, 1);
        });
    }
    return { wildlife, cameo, habitat, portrait };
})();
