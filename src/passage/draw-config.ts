// Relative weights within each group. Skipping the last pick changes the
// long-run percentages shown in the log. The two heron draws are independent.
export const drawWeights = {
    ferry: {
        tacoma: 17,
        wenatchee: 15,
        puyallup: 14,
        chimacum: 12,
        suquamish: 9,
        tokitae: 10,
        samish: 8,
        salish: 6,
        kennewick: 5,
        chetzemoka: 4,
    },
    bird: {
        gulls: 54,
        eagle: 16,
        geese: 30,
        heron: 19,
    },
    marine: {
        orcas: 32,
        seals: 54,
        humpback: 14,
    },
    shore: {
        fox: 13,
        heron: 19,
        bear: 6,
        puffin: 5,
        otter: 14,
        owl: 3,
        raccoon: 11,
        jay: 10,
        deer: 15,
        marmot: 4,
    },
} as const;

// Probability on an eligible trip. The trip after a cameo is ineligible.
export const cameoRate = 0.01;
