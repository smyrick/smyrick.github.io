import { shoreBirds } from './shore-birds.ts';
import { mammals } from './shore-mammals.ts';

// The shore and pier portraits share dimensions but have independent draws and poses.
export const heron = { id: 'heron', name: 'Great blue heron', width: 86, height: 87 } as const;

// Local coordinates are relative to the foot of the lighthouse. Keep the
// wildlife on the same moving plane as the island, with a habitat per species.
const profiles = [
    {
        id: 'fox',
        name: 'Red fox',
        place: 'In the coastal grass',
        x: -106,
        y: -43,
        scale: 0.54,
        width: 120,
        height: 62,
    },
    {
        ...heron,
        place: 'Wading in the shallows',
        x: -102,
        y: 9,
        scale: 0.78,
    },
    {
        id: 'bear',
        name: 'American black bear',
        place: 'At the forest edge',
        x: -101,
        y: -38,
        scale: 0.77,
        width: 119,
        height: 66,
    },
    {
        id: 'puffin',
        name: 'Tufted puffin',
        place: 'On the outer rocks',
        x: -43,
        y: -11,
        scale: 0.47,
        width: 74,
        height: 68,
    },
    {
        id: 'otter',
        name: 'North American river otter',
        place: 'Swimming in the cove',
        x: -110,
        y: 26,
        scale: 0.6,
        width: 129,
        height: 39,
    },
    {
        id: 'owl',
        name: 'Snowy owl',
        place: 'On a high snag',
        x: -116,
        y: -156,
        scale: 0.48,
        width: 66,
        height: 76,
    },
    {
        id: 'raccoon',
        name: 'Raccoon',
        place: 'By the tide pools',
        x: -65,
        y: -12,
        scale: 0.49,
        width: 124,
        height: 57,
    },
    {
        id: 'jay',
        name: 'Steller’s jay',
        place: 'Among the firs',
        x: -113,
        y: -114,
        scale: 0.44,
        width: 107,
        height: 74,
    },
    {
        id: 'deer',
        name: 'Black-tailed deer',
        place: 'In the clearing',
        x: -107,
        y: -41,
        scale: 0.72,
        width: 104,
        height: 98,
    },
    {
        id: 'marmot',
        name: 'Olympic marmot',
        place: 'On a rocky outcrop',
        x: -48,
        y: -25,
        scale: 0.47,
        width: 86,
        height: 66,
    },
] as const;

const painters = { ...mammals, ...shoreBirds };
export const shoreAnimals = profiles.map((animal) => ({ ...animal, paint: painters[animal.id] }));
