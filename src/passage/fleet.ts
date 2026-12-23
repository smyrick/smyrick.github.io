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

// Keep the saved trip order and WSDOT VesselWatch abbreviations.
const vessels = [
    { name: 'Tacoma', kind: 'Jumbo Mark II', code: 'TAC' },
    { name: 'Wenatchee', kind: 'Jumbo Mark II', code: 'WEN' },
    { name: 'Puyallup', kind: 'Jumbo Mark II', code: 'PUY' },
    { name: 'Chimacum', kind: 'Olympic', code: 'CHI' },
    { name: 'Suquamish', kind: 'Olympic', code: 'SUQ' },
    { name: 'Tokitae', kind: 'Olympic', code: 'TOK' },
    { name: 'Samish', kind: 'Olympic', code: 'SAM' },
    { name: 'Salish', kind: 'Kwa-di Tabil', code: 'SAL' },
    { name: 'Kennewick', kind: 'Kwa-di Tabil', code: 'KEN' },
    { name: 'Chetzemoka', kind: 'Kwa-di Tabil', code: 'CHZ' },
] as const;

export const fleet = vessels.map(({ name: label, kind, code }) => ({
    id: label.toLowerCase() as Lowercase<typeof label>,
    name: 'M/V ' + label,
    logLabel: code + ' · ' + kind + ' class',
    label,
    kind,
    code,
}));
