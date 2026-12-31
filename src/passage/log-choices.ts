import { element as $ } from './elements.ts';
import type { ScenePatch } from './scene-options.ts';

const guide = $<HTMLDialogElement>('#guide');
const toggle = $('#showCode');
const form = $('#cameoForm');
const code = $<HTMLInputElement>('#crossingCode');
const message = $('#codeMessage');

function clearError() {
    code.removeAttribute('aria-invalid');
    message.textContent = '';
}

function hideCode() {
    form.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    code.value = '';
    clearError();
}

// Only move focus when the new portrait replaces an open code field.
export function syncCode(cameo: boolean) {
    toggle.hidden = cameo;
    if (!cameo || form.hidden) return;
    hideCode();
    $<HTMLDetailsElement>('#oddsGuide').open = false;
    $('#cameoEntry a').focus();
}

export function connectLogChoices(setScene: (patch: ScenePatch) => void) {
    // The gallery creates its radios on first open.
    $('#wildlifeGuide').addEventListener('change', ({ target }) => {
        if (target instanceof HTMLInputElement) setScene({ [target.name]: target.value });
    });
    toggle.onclick = () => {
        if (!form.hidden) return hideCode();
        toggle.setAttribute('aria-expanded', 'true');
        form.hidden = false;
        $('.log-body', guide).scrollTop = 0;
        code.focus();
    };
    guide.addEventListener('close', hideCode);
    guide.addEventListener('cancel', (event) => {
        if (form.hidden) return;
        event.preventDefault();
        hideCode();
        toggle.focus();
    });
    code.oninput = clearError;
    form.onsubmit = (event) => {
        event.preventDefault();
        if (code.value.trim().toLowerCase() !== 'diva') {
            code.setAttribute('aria-invalid', 'true');
            message.textContent = 'No match. Try a four-letter name.';
            code.focus();
            code.select();
            return;
        }
        setScene({ cameo: true });
    };
}
