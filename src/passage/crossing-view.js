const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const mix = (start, end, t) => start + (end - start) * t;

// Use the same scroll path in both directions. Each layer covers a different
// distance between Home, Writing, Talks and Sites.
export function crossingView(progress, viewport) {
    const { width, height, small, unit, depth } = viewport;
    const leg = Math.min(2, Math.floor(progress));
    const t = ease(progress - leg);
    const pan = (...values) => mix(values[leg], values[leg + 1], t);
    const scale = small ? Math.min(1.1, height / 1280) : Math.min(1.27, height / 890);
    const sea = small
        ? pan(depth, height * 0.155, height * 0.205, height * 0.221)
        : pan(depth, height * 0.235, height * 0.303, height * 0.345);
    const horizon = height - sea;
    const view = { width, height, small, unit, scale, pan, sea, horizon, progress };
    return {
        ...view,
        city: skyline(view),
        island: lighthouse(view),
        marine: marineLife(view),
        range: pan(unit, scale * 0.91, scale * 0.74, scale * 0.625),
        mountain: 1 - ease((progress - 0.26) / 0.66),
    };
}

// Seattle stays in view as the ferry heads east. By Sites we see it across the bay.
function skyline({ progress, small, width, pan, unit, scale }) {
    const departing = mix(small ? 0.785 : 0.788, 0.884, ease(progress));
    const outbound = departing + 0.26 * ease((progress - 0.51) / 0.49);
    const returning = mix(small ? -0.19 : 0.352, small ? 0.298 : 0.716, ease(progress - 2));
    return {
        x: width * (progress < 1 ? outbound : returning),
        scale: small
            ? pan(Math.min(0.54, unit * 0.53), 0.52, 0.417, 0.39)
            : pan(unit * 0.595, scale * 0.46, scale * 0.339, scale * 0.316),
        opacity: 1 - ease((progress - 0.5) / 0.423) + 0.79 * ease((progress - 2.04) / 0.88),
    };
}

function lighthouse({ progress, width, height, small, pan, scale, unit, sea, horizon }) {
    const close = small ? Math.min(height * 0.00114, 2.5) : Math.min(height * 0.00227, 2.55);
    return {
        x: width * (small ? pan(0.211, 0.63, -0.23, -0.23) : pan(0.225, 0.727, -0.083, -0.083)),
        y: horizon + sea * pan(0.199, 0.49, 0.165, 0.165),
        scale: pan(small ? Math.min(1.06, unit) : unit * 0.975, close, scale * 0.3, scale * 0.3),
        opacity: 1 - ease((progress - 1.28) / 0.666),
    };
}

function marineLife({ width, small, pan, scale }) {
    return {
        x: width * pan(1.58, 1.58, small ? 0.391 : 0.241, 1.55),
        scale: scale * (small ? 1.06 : 1.032) * pan(1, 1, 1, 0.305),
    };
}

export function departingFerry(view, { vesselScale, wakeLength }, time) {
    const { progress, width, small, scale, sea, horizon, unit } = view;
    if (progress >= 0.9) return null;
    const start = 1.1 * (small ? Math.min(unit, 1) : unit) * vesselScale;
    const end = (small ? 0.49 : 0.44 * scale) * vesselScale;
    const size = mix(start, end, ease(progress / 0.78));
    // The last tip of the wake and the full drift must clear the right edge.
    const beyond = width + (wakeLength + 20) * end;
    const x = mix(width * (small ? 0.57 : 0.623), beyond, ease(progress / 0.9));
    const distance = mix(0.46, 0.105, ease(progress / 0.74));
    return {
        x: x + Math.sin(time * 0.106) * 9 * size,
        y: horizon + sea * distance + Math.sin(time * 1.64) * 1.2 * size,
        size,
    };
}
