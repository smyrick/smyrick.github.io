import { element } from './elements.ts';
import { remember, readSetting } from './preferences.ts';
import { recordings, type Track } from './recordings.ts';

function isTrack(value: string | null | undefined): value is Track {
    return value === 'off' || (!!value && Object.hasOwn(recordings.music, value));
}

interface Actions {
    music: (track: Track) => void;
    waves: () => void;
    volume: () => void;
    restart: () => void;
}

export class SoundControls {
    private buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-score]')];
    private resumeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-resume-audio]')];
    private waves = element('#waves');
    private level = element<HTMLInputElement>('#volume');
    private error = element('#audioError');

    get savedTrack(): Track {
        const saved = readSetting('music');
        return isTrack(saved) ? saved : 'off';
    }

    get volume() {
        return Number(this.level.value);
    }
    set volume(value: number) {
        this.level.value = String(value);
    }

    bind(actions: Actions) {
        for (const b of this.resumeButtons) b.onclick = actions.restart;
        for (const b of this.buttons)
            b.onclick = () => {
                const score = b.dataset.score;
                if (!isTrack(score)) return;
                actions.music(score);
                remember('music', score);
            };
        this.waves.onclick = actions.waves;
        this.level.oninput = actions.volume;
        // Back can restore the slider without firing an input event.
        window.addEventListener('pageshow', actions.volume);
    }

    reflect(track: Track, surf: boolean) {
        for (const b of this.buttons) b.setAttribute('aria-pressed', String(b.dataset.score === track));
        this.waves.setAttribute('aria-checked', String(surf));
    }

    promptRetry(enabled: boolean, blocked: boolean) {
        this.error.textContent = blocked ? 'Playback paused by your browser.' : '';
        for (const button of this.resumeButtons) button.hidden = !blocked;
        element('#tune').classList.toggle('playing', enabled && !blocked);
    }

    unavailable() {
        this.error.textContent = 'Audio is unavailable in this browser.';
    }

    loadFailed(channel: 'music' | 'waves') {
        const name = channel === 'music' ? 'music' : 'shore sounds';
        this.error.textContent = 'Could not load ' + name + '. Select it again to retry.';
    }
}

export function watchPlayback(recover: () => void, interact: () => void) {
    document.addEventListener('visibilitychange', recover);
    window.addEventListener('pageshow', recover);
    function firstInteraction(event: Event) {
        if (
            event.target instanceof Element &&
            event.target.closest('[data-score], #waves, [data-resume-audio]')
        )
            return;

        interact();
    }
    for (const event of ['click', 'touchend', 'keydown']) {
        document.addEventListener(event, firstInteraction, { passive: true });
    }
}
