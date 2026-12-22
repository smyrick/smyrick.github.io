import type { SceneActions } from './scene-panel.ts';
import { sceneOptions } from './scene-options.ts';
const { options, aliases, optionKey } = sceneOptions;
type State = ReturnType<SceneActions['sceneState']>;

function commandsFor(actions: SceneActions, showControls: (show: boolean) => void) {
    const { sceneState, setScene, sceneLink, randomize } = actions;
    return {
        help: () => `passage.options() lists choices. passage.state() shows the current crossing.
passage.set({boat: 'tacoma', animal: 'heron', cameo: true, section: 'writing', time: 'sunset'}) visits the lighthouse.
passage.ferry('tacoma') changes one option. passage.ferry() reads it.
Home shows the ferry and birds, Writing the shore, Talks marine life and Sites the same bird up close.
passage.open() / passage.close() toggle the picker. passage.link() returns a visual scene URL.
passage.randomize() shuffles the crossing. passage.reset() returns home with live time and sound off.`,
        options: () => options,
        state: sceneState,
        set: setScene,
        link: sceneLink,
        randomize: () => randomize(),
        reset: () => randomize(true),
        open: () => showControls(true),
        close: () => showControls(false),
    };
}
type Accessor<K extends keyof State> = {
    (): State[K];
    (value: State[K]): State;
};
type Controls = ReturnType<typeof commandsFor> & { [K in keyof State]: Accessor<K> } & {
    [K in keyof typeof aliases]: Accessor<(typeof aliases)[K]>;
};
declare global {
    interface Window {
        passage: Readonly<Controls>;
    }
}

// Each setting doubles as a getter and a setter. Keep aliases on the same function.
export function installConsole(actions: SceneActions, showControls: (show: boolean) => void) {
    const commands = commandsFor(actions, showControls);
    const { sceneState, setScene } = actions;
    for (const name of Object.keys(options)) {
        const key = optionKey(name);
        const access = (value?: unknown) =>
            value === undefined ? sceneState()[key] : setScene({ [key]: value });
        Object.assign(commands, { [name]: access });
    }
    for (const [alias, key] of Object.entries(aliases)) {
        Object.assign(commands, { [alias]: Reflect.get(commands, key) });
    }
    Object.defineProperty(window, 'passage', { value: Object.freeze(commands), configurable: true });
}
