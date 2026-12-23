import { element as $ } from './elements.ts';

function setFallbackOpen(open: boolean) {
    $('#settings').hidden = !open;
    $('#tune').setAttribute('aria-expanded', String(open));
}

// Keep the native popover in charge of dismissal wherever it is available.
function bindFallback(options: HTMLElement) {
    const trigger = $('#tune');
    $('#settings').removeAttribute('popover');
    trigger.removeAttribute('popovertarget');
    setFallbackOpen(false);
    trigger.onclick = () => setFallbackOpen(!settingsMenu.open);
    document.addEventListener('pointerdown', ({ target }) => {
        if (target instanceof Node && !options.contains(target)) settingsMenu.close();
    });
    window.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !settingsMenu.open) return;
        settingsMenu.close();
        trigger.focus({ preventScroll: true });
    });
}

export const settingsMenu = {
    get open() {
        const panel = $('#settings');
        return panel.hasAttribute('popover') ? panel.matches(':popover-open') : !panel.hidden;
    },
    close() {
        const panel = $('#settings');
        if (panel.hasAttribute('popover')) panel.hidePopover();
        else if (!panel.hidden) setFallbackOpen(false);
    },
    bind() {
        const options = $('.options');
        const panel = $('#settings');
        if (typeof panel.hidePopover === 'function') panel.hidden = false;
        else bindFallback(options);
        options.addEventListener('focusout', ({ relatedTarget }) => {
            if (relatedTarget instanceof Element && !options.contains(relatedTarget)) settingsMenu.close();
        });
    },
};
