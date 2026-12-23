// Loop lengths exclude the MP3 encoder delay and end padding.
export const recordings = {
    music: {
        tide: { file: 'low-tide', seconds: 104.555 },
        pines: { file: 'pines', seconds: 110.704 },
    },
    shore: { file: 'shore-sounds', seconds: 53.7 },
};

export type Track = 'off' | keyof typeof recordings.music;
