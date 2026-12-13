const phoneQuery = matchMedia('(max-width: 860px)');

/** Live: changes when the window is resized or the device is rotated. */
export const isPhone = () => phoneQuery.matches;

export const isCoarsePointer = matchMedia('(pointer: coarse)').matches;
export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
