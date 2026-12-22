export const classes = {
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

// The weights are for this illustration, independent of actual WSF assignments.
// Name, class, draw weight, and WSDOT VesselWatch abbreviation.
export const fleet: [string, keyof typeof classes, number, string][] = [
    ['Tacoma', 'Jumbo Mark II', 17, 'TAC'],
    ['Wenatchee', 'Jumbo Mark II', 15, 'WEN'],
    ['Puyallup', 'Jumbo Mark II', 14, 'PUY'],
    ['Chimacum', 'Olympic', 12, 'CHI'],
    ['Suquamish', 'Olympic', 9, 'SUQ'],
    ['Tokitae', 'Olympic', 10, 'TOK'],
    ['Samish', 'Olympic', 8, 'SAM'],
    ['Salish', 'Kwa-di Tabil', 6, 'SAL'],
    ['Kennewick', 'Kwa-di Tabil', 5, 'KEN'],
    ['Chetzemoka', 'Kwa-di Tabil', 4, 'CHZ'],
];
