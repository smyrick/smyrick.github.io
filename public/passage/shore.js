// The ledge and shoreline share the same hand-drawn profiles and landscape palette.
export const Shore = (() => {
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
    function habitat(ctx, animal, time, lighting, withPeople) {
        const { id, scale } = animal;
        const water = id === 'heron' || id === 'otter';
        const perch = id === 'owl' || id === 'jay';
        const grass = id === 'deer' || id === 'bear' || id === 'fox';
        const { fill } = brushes(ctx, time);
        ctx.save();
        ctx.translate(animal.x, animal.y);
        // When hikers are present the two groups share an obvious scale reference.
        const size = withPeople ? (['bear', 'deer', 'heron'].includes(id) ? 0.64 : 0.52) : 1;
        if (perch) {
            // A weathered, broken fir tip growing from the tree line.
            fill('#27283b', 'M-43 110L-34 11L-54 -29L-31 3L-32 -12L-25 5L12 -3L6 1L-24 9L-32 109Z');
            fill('#b5654f', 'M-34 11L-25 5L12 -3L-23 7L-32 13L-39 71Z');
            if (id === 'jay') fill('#183542', 'M-34 16L-57 26L-53 18L-72 22L-64 15L-82 16L-32 9Z');
        } else if (!water) {
            ctx.save();
            ctx.scale((grass ? 1 : 0.61) * size, size);
            fill('#242a42', 'M-52 13L-29 -1L15 -4L45 5L56 16L24 12L10 20L-14 11Z');
            fill(grass ? '#477669' : '#a35850', 'M-50 11L-29 -1L15 -4L45 5L17 1L-17 5Z');
            fill(grass ? '#cca355' : '#ef9963', 'M-35 2L-20 -2L15 -4L5 -1L-14 -1Z');
            ctx.restore();
        }
        ctx.scale(size, size);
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
    // Anchor the portrait at the seated figures, leaving the boots on the lower shelf.
    const cameo = {
        name: 'Shane, Breann and Diva',
        width: 246,
        height: 164,
        seat: 110,
        load: loadCameo,
        draw: drawCameo,
    };
    let painting, sunlit, moonlit;
    function loadCameo(repaint) {
        if (painting) return;
        painting = new Image();
        painting.onload = () => {
            // The log keeps the full painting. In the scene, follow the palm, boots
            // and paws so the existing basalt, grass and highlights show through.
            sunlit = document.createElement('canvas');
            sunlit.width = painting.naturalWidth;
            sunlit.height = painting.naturalHeight;
            const day = sunlit.getContext('2d');
            day.scale(sunlit.width / 1536, sunlit.height / 1024);
            day.clip(new Path2D(
                'M0 0H1536V580L1412 593L1397 708Q1464 736 1495 715L1485 683L1519 691V730' +
                'L1491 751L1437 757L1364 752L1173 755L1165 743L1188 721L1245 719L1167 680' +
                'L1155 740L1148 769L1099 770L1091 749L1115 728L1122 680L1086 679L1090 753' +
                'L1063 762L1027 757L1027 740L1049 721L1054 680' +
                'L967 670L994 830L984 843L1011 884L1062 902L1076 942L1058 962L942 965L908 949' +
                'L908 885L884 787L848 658L818 681L836 865L818 874L846 915L883 926L898 966L890 996' +
                'L825 999L719 982L715 894L706 866L680 725L589 706L607 831L601 840L637 899L678 912' +
                'L696 943L693 972L615 976L503 957L498 835L513 793L476 705L405 710L372 846L362 871' +
                'L399 915L439 937L455 987L446 1000L346 1005L250 984L262 833L277 727L230 702L140 678' +
                'L158 693L147 698L107 694L82 710L53 710L29 702Q39 682 64 674L83 649L58 584L0 570Z'
            ));
            day.drawImage(painting, 0, 0, 1536, 1024);
            moonlit = document.createElement('canvas');
            moonlit.width = sunlit.width;
            moonlit.height = sunlit.height;
            const ctx = moonlit.getContext('2d');
            ctx.drawImage(sunlit, 0, 0);
            // Cool the boots into the island's shadow, keeping the faces readable.
            const { width, height } = cameo;
            ctx.scale(moonlit.width / width, moonlit.height / height);
            ctx.globalCompositeOperation = 'source-atop';
            const shade = ctx.createLinearGradient(0, 0, 0, height);
            shade.addColorStop(0, '#29255414');
            shade.addColorStop(0.55, '#24224c38');
            shade.addColorStop(0.75, '#1419366b');
            shade.addColorStop(1, '#0d1128a8');
            ctx.fillStyle = shade;
            ctx.fillRect(0, 0, width, height);
            // Reflected lantern light on the palm.
            const glow = ctx.createRadialGradient(7, 106, 1, 7, 106, 36);
            glow.addColorStop(0, '#ffbd704a');
            glow.addColorStop(1, '#ff995800');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 70, 44, 72);
            repaint();
        };
        painting.src = '/passage/ledge.webp';
    }
    function drawCameo(ctx, x, y, scale, time, lighting) {
        if (!moonlit) return;
        const { width, height, seat } = cameo;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.translate(-width / 2, -seat);
        ctx.imageSmoothingQuality = 'high';
        if (lighting === undefined) {
            ctx.drawImage(painting, 0, 0, width, height);
        } else {
            // Small contact shadows on the two shelves.
            const { fill } = brushes(ctx, time);
            fill('#0b112b99', 'M4 112L17 109L43 113L69 117L39 117L23 113L11 115Z M57 111L136 109L168 113L151 118L81 117Z M159 121L199 117L232 118L241 121L214 122L176 124Z');
            fill('#090f2599', 'M37 157L65 155L82 159L74 162L45 161ZM76 153L101 151L119 155L109 158L88 157ZM112 157L137 154L154 158L143 162L120 161ZM143 152L163 150L179 153L168 156L150 156Z');
            if (lighting < 1) ctx.drawImage(sunlit, 0, 0, width, height);
        }
        if (lighting > 0) {
            const opacity = ctx.globalAlpha;
            ctx.globalAlpha = opacity * lighting;
            ctx.drawImage(moonlit, 0, 0, width, height);
            ctx.globalAlpha = opacity;
        }
        // Diva's brass tag catches the light, with the figures still against the rock.
        const glint = Math.max(0, Math.sin(time * 1.7)) ** 4;
        if (glint > 0.01) {
            ctx.translate(172, 79);
            ctx.scale(glint, glint);
            brushes(ctx, time).fill('#fff3bd', 'M0 -7L1 -1L6 0L1 1L0 7L-1 1L-6 0L-1 -1Z');
        }
        ctx.restore();
    }
    return { wildlife, cameo, habitat, portrait };
})();
