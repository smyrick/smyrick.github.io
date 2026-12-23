export const mix = (start: number, end: number, t: number) => start + (end - start) * t;

// Interpolate the red, green, blue and optional alpha channels separately.
export const blend = (x: string, z: string, t: number) => {
    const channel = (i: number) =>
        Math.round(mix(parseInt(x.slice(i, i + 2), 16), parseInt(z.slice(i, i + 2), 16), t))
            .toString(16)
            .padStart(2, '0');
    return '#' + channel(1) + channel(3) + channel(5) + (x.length === 9 ? channel(7) : '');
};
