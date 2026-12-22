import { element as $ } from './elements.ts';
import { sceneOptions, type ScenePatch } from './scene-options.ts';
import { fleet } from './fleet.ts';
import { birds } from './birds.ts';
import { copyScene } from './copy-scene.ts';
import { Shore } from './shore.ts';

const { options, optionKey } = sceneOptions;
const guide = $<HTMLDialogElement>('#guide');
const controls = $('#controls'),
    toggle = $('#controlsToggle');
const inputs = [...controls.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-option]')];

export interface SceneActions {
    sceneState: () => Required<ScenePatch>;
    setScene: (changes: unknown) => Required<ScenePatch>;
    sceneLink: () => string;
    randomize: (reset?: boolean) => Required<ScenePatch>;
}

function populate(setScene: SceneActions['setScene']) {
    const labels = {
        ferry: fleet.map(([name]) => name),
        bird: birds.map((bird) => ('label' in bird ? bird.label : bird.name)),
        marine: ['Orcas', 'Harbor seals', 'Humpback'],
        shore: Shore.wildlife.map((entry) => entry.name),
        cameo: ['Off', 'Shane, Breann & Diva'],
        time: ['Seattle time', ...options.time.slice(1).map((t) => t[0].toUpperCase() + t.slice(1))],
        section: ['Home · Ferry', 'Writing · Shore', 'Talks · Sea', 'Sites · Seattle'],
        music: ['Off', 'Low Tide', 'Pines'],
        waves: ['Off', 'On'],
    };
    for (const input of inputs) {
        const key = optionKey(input.dataset.option ?? '');
        if (key === 'volume') {
            input.oninput = () => setScene({ volume: Number(input.value) });
            continue;
        }
        options[key].forEach((value, i) => {
            const item = document.createElement('option');
            item.textContent = labels[key][i];
            item.value = String(value);
            input.append(item);
        });
        input.onchange = () =>
            setScene({ [key]: typeof options[key][0] === 'boolean' ? input.value === 'true' : input.value });
    }
}

function bind(
    actions: SceneActions,
    showControls: (show: boolean, mini?: boolean) => void,
    syncControls: () => void
) {
    const { randomize, sceneLink } = actions;
    toggle.onclick = () => showControls(true);
    $('#collapse').onclick = () => showControls(false, true);
    $('#deckReset').onclick = () => randomize(true);
    $('#deckCopy').onclick = () => copyScene(sceneLink());
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !controls.hidden) showControls(false, true);
        if (e.ctrlKey && e.shiftKey && e.code === 'Period') {
            e.preventDefault();
            showControls(Boolean(controls.hidden));
        }
    });
    document.addEventListener('click', (e) => {
        if (!controls.hidden && e.target instanceof Element && e.target.closest('header')) syncControls();
    });
    $('#volume').addEventListener('input', syncControls);
}

export function connectPanel(actions: SceneActions) {
    const { sceneState } = actions;
    function syncControls() {
        if (controls.hidden) return;
        const current = sceneState();
        for (const input of inputs) {
            const key = optionKey(input.dataset.option ?? '');
            const value = String(current[key]);

            if (input.value !== value) input.value = value;
        }
        $('#level').textContent = current.volume + '%';
        $('#sceneLink').hidden = true;
        $('#deckNotice').textContent = '';
    }
    function showControls(show: boolean, mini = false) {
        controls.hidden = !show;
        toggle.hidden = !mini;
        if (show) {
            if (guide.open) guide.close();
            if (!$('#settings').hidden) $('#tune').click();
            syncControls();
        }
    }

    populate(actions.setScene);
    bind(actions, showControls, syncControls);
    return { showControls, syncControls };
}
