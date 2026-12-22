import { element } from './elements.ts';
import { capture } from '../scripts/analytics.ts';

export async function copyScene(url: string) {
    try {
        await navigator.clipboard.writeText(url);
        element('#deckNotice').textContent = 'Scene link copied.';
        capture('scene_link_copied');
    } catch {
        const field = element<HTMLInputElement>('#sceneLink');
        field.value = url;
        field.hidden = false;
        field.select();
    }
}
