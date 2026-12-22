import { context } from './elements.ts';
import { cutOutLedge } from './ledge.ts';
import ledgeUrl from './ledge.webp?url';
import { brushes } from './wildlife-brushes.ts';
type Position = [x: number, y: number, scale: number];

// Anchor the portrait at the seated figures, leaving the boots on the lower shelf.
export const cameo = {
    name: 'Shane, Breann and Diva',
    width: 246,
    height: 164,
    seat: 110,
    load: loadCameo,
    draw: drawCameo,
};
let painting: HTMLImageElement, sunlit: HTMLCanvasElement, moonlit: HTMLCanvasElement;
function loadCameo(repaint: () => void) {
    if (painting) return;
    painting = new Image();
    painting.onload = () => {
        sunlit = cutOutLedge(painting);
        // Copy the canvas dimensions. The pixels are painted separately below.
        moonlit = sunlit.cloneNode() as HTMLCanvasElement;
        const ctx = context(moonlit);
        ctx.drawImage(sunlit, 0, 0);
        // Cool the boots into the island's shadow, keeping the faces readable.
        const { width, height } = cameo;
        ctx.scale(moonlit.width / width, moonlit.height / height);
        ctx.globalCompositeOperation = 'source-atop';
        const shade = ctx.createLinearGradient(0, 0, 0, height);
        shade.addColorStop(0, '#29255414');
        shade.addColorStop(0.55, '#24224c38');
        shade.addColorStop(0.75, '#1419366b');
        shade.addColorStop(1, '#0d1128a8');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, width, height);
        // Reflected lantern light on the palm.
        const glow = ctx.createRadialGradient(7, 106, 1, 7, 106, 36);
        glow.addColorStop(0, '#ffbd704a');
        glow.addColorStop(1, '#ff995800');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 70, 44, 72);
        repaint();
    };
    painting.src = ledgeUrl;
}
// The log shows the original portrait. Only the ledge receives scene lighting.
function drawCameo(
    ctx: CanvasRenderingContext2D,
    [x, y, scale]: Position,
    { time, lighting }: { time: number; lighting?: number }
) {
    if (!moonlit) return false;
    const { width, height, seat } = cameo;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -seat);
    ctx.imageSmoothingQuality = 'high';
    if (lighting === undefined) {
        ctx.drawImage(painting, 0, 0, width, height);
    } else {
        // Small contact shadows on the two shelves.
        const { fill } = brushes(ctx, time);
        fill(
            '#0b112b99',
            'M4 112L17 109L43 113L69 117L39 117L23 113L11 115Z M57 111L136 109L168 113L151 118L81 117Z M159 121L199 117L232 118L241 121L214 122L176 124Z'
        );
        fill(
            '#090f2599',
            'M37 157L65 155L82 159L74 162L45 161ZM76 153L101 151L119 155L109 158L88 157ZM112 157L137 154L154 158L143 162L120 161ZM143 152L163 150L179 153L168 156L150 156Z'
        );
        if (lighting < 1) ctx.drawImage(sunlit, 0, 0, width, height);
        if (lighting > 0) {
            const opacity = ctx.globalAlpha;
            ctx.globalAlpha = opacity * lighting;
            ctx.drawImage(moonlit, 0, 0, width, height);
            ctx.globalAlpha = opacity;
        }
    }
    tagGlint(ctx, time);
    ctx.restore();
    return true;
}

function tagGlint(ctx: CanvasRenderingContext2D, time: number) {
    // Diva's brass tag catches the light, with the figures still against the rock.
    const glint = Math.max(0, Math.sin(time * 1.7)) ** 4;
    if (glint > 0.01) {
        ctx.translate(172, 79);
        ctx.scale(glint, glint);
        brushes(ctx, time).fill('#fff3bd', 'M0 -7L1 -1L6 0L1 1L0 7L-1 1L-6 0L-1 -1Z');
    }
}
