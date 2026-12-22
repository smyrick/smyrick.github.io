import { ease } from './easing.ts';

interface Viewport {
    width: number;
    height: number;
    small: boolean;
    unit: number;
    depth: number;
}

interface Frame extends Viewport {
    pan: (...values: number[]) => number;
    sea: number;
    horizon: number;
    scale: number;
    progress: number;
}

const mix = (start: number, end: number, t: number) => start + (end - start) * t;

// Each stop frames a nearer part of the same crossing. Derive the entire
// view from scroll position so reversing or jumping to a section retraces it.
export function crossingView<T extends Viewport>(progress: number, viewport: T) {
    const { width, height, small, unit, depth } = viewport;
    const leg = Math.min(2, Math.floor(progress));
    const t = ease(progress - leg);
    const pan = (...values: number[]) => mix(values[leg], values[leg + 1], t);
    const scale = small ? Math.min(1.1, height / 1280) : Math.min(1.27, height / 890);
    const sea = small
        ? pan(depth, height * 0.175, height * 0.195, height * 0.21)
        : pan(depth, height * 0.302, height * 0.325, height * 0.35);
    const horizon = height - sea;
    const view = { ...viewport, scale, pan, sea, horizon, progress };
    const zoom = pan(1, 1.08, 1.16, 1.26);
    return {
        ...view,
        zoom,
        offset: width * 0.65 * (1 - zoom),
        range: (small ? Math.min(unit, height / 1850) : unit) * zoom,
        city: skyline(view),
        island: lighthouse(view),
        marine: marineLife(view),
        pier: pierView(view),
    };
}

function skyline({ small, width, height, pan }: Frame) {
    // The Space Needle marks the approach. Keep its tip below the mobile text.
    const close = small ? Math.min(0.82, height / 3030) : Math.min(0.96, height / 1120);
    return {
        x: width * (small ? pan(0.82, 0.848, 0.606, 0.304) : pan(0.795, 0.874, 0.737, 0.613)),
        scale: close * pan(0.41, 0.55, 0.73, 1),
        opacity: pan(0.76, 0.81, 0.86, 0.91),
    };
}

// Let the next subject emerge through the haze as we settle at each stop.
// It gains full contrast early in the following leg, as it comes closer.
function visibility(leg: number) {
    return 0.56 * ease((leg + 0.45) / 0.45) + 0.44 * ease(leg / 0.4);
}

function lighthouse({ width, height, small, pan, sea, horizon, scale, progress }: Frame) {
    const close = small ? Math.min(height * 0.00113, 2.5) : Math.min(height * 0.00233, 2.6);
    const passing = close * 1.38;
    return {
        x: pan(width * 0.657, width * (small ? 0.64 : 0.79), -210 * passing, -210 * passing),
        y: horizon + sea * pan(0.089, 0.56, 1.23, 1.23),
        scale: pan(0.56 * scale, close, passing, passing),
        wildlife: visibility(progress),
    };
}

function marineLife({ width, small, pan, scale, sea, horizon, progress }: Frame) {
    const close = scale * (small ? 1.14 : 1.05);
    const depth = pan(0, small ? 0.14 : 0.11, 1, 1.45);
    // Start in the strip of water beyond the ledge and pass below the frame.
    const waterline = horizon + sea * pan(0, 0.045, 0, 2.3);
    return {
        x: width * (small ? pan(0.86, 0.86, 0.408, -0.12) : pan(0.94, 0.94, 0.719, 0.307)),
        scale: close * depth,
        surface: waterline + sea * depth * 0.67,
        far: waterline + sea * depth * 0.39,
        opacity: visibility(progress - 1),
    };
}

function pierView({ width, height, small, progress, sea, horizon, pan }: Frame) {
    const scale = small ? Math.min(1.52, height / 1180) : Math.min(1.31, height / 790);
    // Keep the distant pier clear of the pod and leave room for tail feathers up close.
    const perch = Math.min(width * (small ? 0.808 : 0.902), width - 106 * scale - 10);
    const distant = width * (small ? 0.885 : 0.947);
    return {
        x: pan(distant, distant, distant, perch),
        horizon,
        depth: sea * pan(0, 0, 0.225, 1),
        scale: scale * pan(0, 0, small ? 0.115 : 0.092, 1),
        opacity: visibility(progress - 2),
    };
}

export function departingFerry(
    view: Frame,
    { vesselScale, wakeLength }: { vesselScale: number; wakeLength: number },
    time: number
) {
    const { progress, width, small, depth, sea, horizon } = view;
    if (progress >= 0.9) return null;
    // Give smaller ferries a closer framing while retaining the class size differences.
    const start = Math.min(small ? 1.95 : 1.88, depth / (small ? 173 : 132)) * Math.sqrt(vesselScale);
    const departure = ease(progress / 0.9);
    const size = start * (1 + 0.16 * departure);
    // The last tip of the wake and the full drift must clear the right edge.
    const beyond = width + (wakeLength + 20) * size;
    const x = mix(width * 0.51, beyond, departure);
    return {
        x: x + Math.sin(time * 0.106) * 9 * size,
        y: horizon + sea * mix(small ? 0.432 : 0.58, 0.95, departure) + Math.sin(time * 1.64) * 1.2 * size,
        size,
    };
}
