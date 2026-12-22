import { capture } from '../scripts/analytics.ts';

export async function copyScene(url: string) {
    try {
        await navigator.clipboard.writeText(url);
        document.querySelector('#deckNotice')!.textContent = 'Scene link copied.';
        capture('scene_link_copied');
    } catch {
        const field = document.querySelector<HTMLInputElement>('#sceneLink')!;
        field.value = url;
        field.hidden = false;
        field.select();
    }
}
