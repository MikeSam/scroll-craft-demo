export const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);

/** Linear blend from `from` to `to`. */
export const mix = (from, to, amount) => from + (to - from) * amount;

/** How far `value` has travelled between `start` and `end`, clamped to 0..1. */
export const ramp = (value, start, end) => clamp((value - start) / (end - start));

export const smoothstep = (x) => x * x * (3 - 2 * x);

export const easeOutCubic = (x) => 1 - (1 - x) ** 3;

/** A ramp that eases in and out. The workhorse of every scene. */
export const smoothRamp = (value, start, end) => smoothstep(ramp(value, start, end));

/** Reads a value from `[position, value]` stops sorted by position. */
export function interpolate(stops, position) {
  const next = stops.findIndex(([at]) => at > position);
  const index = next === -1 ? stops.length - 1 : Math.max(next, 1);
  const [startAt, startValue] = stops[index - 1];
  const [endAt, endValue] = stops[index];
  return mix(startValue, endValue, ramp(position, startAt, endAt));
}
