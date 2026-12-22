export const scores = {
    tide: {
        beat: 1.08,
        chords: [
            [38, 50, 57, 61, 64, 69],
            [33, 52, 56, 59, 61, 68],
            [35, 50, 57, 61, 66, 69],
            [31, 50, 54, 59, 62, 69],
        ],
        melody: [4, 3, null, 2, 5, null, 4, null, 3, null, 2, 4, null, 5, 3, null],
    },
    pines: {
        beat: 0.77,
        chords: [
            [41, 53, 57, 60, 64, 67],
            [36, 52, 55, 59, 62, 67],
            [43, 50, 55, 59, 62, 69],
            [38, 53, 57, 60, 65, 69],
        ],
        melody: [2, 4, 3, 5, null, 4, 2, null, 3, 5, 4, 2, 3, null, 1, 4],
    },
};

export type Track = 'off' | keyof typeof scores;
