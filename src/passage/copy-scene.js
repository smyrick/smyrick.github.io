import { capture } from '../scripts/analytics.js';

export async function copyScene(url) {
    try {
        await navigator.clipboard.writeText(url);
        document.querySelector('#deckNotice').textContent = 'Scene link copied.';
        capture('scene_link_copied');
    } catch {
        const field = document.querySelector('#sceneLink');
        field.value = url;
        field.hidden = false;
        field.select();
    }
}
