import { birds } from './birds.ts';
import { fleet } from './fleet.ts';
import { Shore } from './shore.ts';
import { SeattleSky } from './sky.ts';
import { PassageSound } from './sound.ts';

const subjects = ['ferry', 'bird', 'marine', 'shore', 'cameo'] as const;
const aliases = { boat: 'ferry', animal: 'shore' } as const;
const options = {
    ferry: fleet.map(([name]) => name.toLowerCase()),
    bird: birds.map((item) => item.id),
    marine: ['orcas', 'seals', 'humpback'] as const,
    shore: Shore.wildlife.map((item) => item.id),
    cameo: [false, true],
    time: SeattleSky.modes,
    section: ['home', 'writing', 'talks', 'sites'],
    music: PassageSound.tracks,
    waves: [false, true],
    volume: Array.from({ length: 101 }, (_, i) => i),
};
Object.values(options).forEach(Object.freeze);
Object.freeze(options);

type Key = keyof typeof options;
type State = { [K in Key]: (typeof options)[K][number] };
export type ScenePatch = Partial<State>;

function optionKey(name: string): Key {
    const key = Object.hasOwn(aliases, name) ? aliases[name as keyof typeof aliases] : name;
    if (!Object.hasOwn(options, key))
        throw new TypeError('Unknown option ' + key + '. See passage.options()');
    return key as Key;
}

function normalize(key: Key, value: unknown) {
    if (typeof value !== 'string') return value;
    const next = value.toLowerCase().trim();
    return key === 'ferry' ? next.replace(/^m\/v\s*/, '') : next;
}

function choice(key: Key, value: unknown): ScenePatch | undefined {
    if (key === 'shore' && value === 'friends') return { cameo: true };
    const choices: readonly unknown[] = options[key];
    if (choices.includes(value)) return { [key]: value };
}

function cameoFlag(value: unknown) {
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    return value;
}

// Validate the entire command before changing the crossing or starting sound.
function validate(changes: unknown) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes))
        throw new TypeError('Expected a scene options object');
    const patch: ScenePatch = {};
    for (const [name, value] of Object.entries(changes)) {
        const key = optionKey(name);
        const change = choice(key, normalize(key, value));
        if (!change) throw new RangeError('Invalid ' + key + '. See passage.options().' + key);
        Object.assign(patch, change);
    }
    return patch;
}

// Links can pin visuals only. Ignore stale choices and let canonical names override aliases.
function fromLink(params: URLSearchParams) {
    const patch: ScenePatch = {};
    for (const name of [...Object.keys(aliases), ...subjects, 'time']) {
        if (!params.has(name)) continue;
        const key = optionKey(name);
        const value = normalize(key, params.get(name));
        Object.assign(patch, choice(key, key === 'cameo' ? cameoFlag(value) : value));
    }
    return patch;
}

export const sceneOptions = { subjects, aliases, options, optionKey, validate, fromLink };
