import { SeattleSky } from './sky.ts';
import { PassageSound } from './sound.ts';

// Both the in-page reader and the canonical article pages load video on demand.
document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-embed]');
    if (!button?.dataset.embed) return;

    const video = document.createElement('iframe');
    video.title = button.closest('article')?.querySelector('h1')?.textContent ?? document.title;
    video.src = button.dataset.embed;
    video.allowFullscreen = true;
    button.replaceWith(video);
});

// Direct article visits have the same light and sound controls without the canvas.
if (!document.getElementById('journey')) {
    const audio = PassageSound.connect();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame: number | null = null;
    const lighting = SeattleSky.connect(redraw, motion);
    function redraw() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    function update(now: number) {
        frame = null;
        const sky = lighting.tick(now);
        audio.tint(sky.dusk);
        if (sky.moving) redraw();
    }
    redraw();
}
