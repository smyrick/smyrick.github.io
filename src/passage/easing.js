export const clamp = (value) => Math.min(1, Math.max(0, value));
export const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
