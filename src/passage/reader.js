import { SeattleSky } from './sky.js';
import { PassageSound } from './sound.js';

// Both the in-page reader and the canonical article pages load video on demand.
document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-embed]');
    if (!button) return;

    const video = document.createElement('iframe');
    video.title = button.closest('article').querySelector('h1').textContent;
    video.src = button.dataset.embed;
    video.allowFullscreen = true;
    button.replaceWith(video);
});

// Direct article visits have the same light and sound controls without the canvas.
if (!document.getElementById('journey')) {
    const audio = PassageSound.connect();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    const lighting = SeattleSky.connect(redraw, motion);
    function redraw() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    function update(now) {
        frame = null;
        const sky = lighting.tick(now);
        audio.tint(sky.dusk);
        if (sky.moving) redraw();
    }
    redraw();
}
