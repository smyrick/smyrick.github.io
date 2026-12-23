// Only the four illustrated slots contribute to the rarity ranking.
export const slots = ['ferry', 'bird', 'marine', 'shore'] as const;
export type Trip = Readonly<Record<(typeof slots)[number], number> & { cameo: boolean }>;
