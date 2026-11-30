/** Posición dentro de una lista de `count` elementos dando la vuelta: después de la última viene la primera. */
export const wrapIndex = (index: number, count: number): number => ((index % count) + count) % count
