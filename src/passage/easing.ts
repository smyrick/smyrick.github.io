export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
