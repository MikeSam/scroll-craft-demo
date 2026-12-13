const INK = '#f7efea';

// The supplied files animate themselves in red. Here they are warm white, and scrolling is the pen.
const STYLE = `<style>
  svg { display: block; width: 100%; height: 100%; }
  [fill="#b81818"] { fill: ${INK}; }
  .number { stroke: ${INK} !important; }
</style>`;

/** Turns a self-playing signature SVG into one that can be written, and unwritten, by hand. */
export function createSignature(host, svg) {
  const shadow = host.attachShadow({ mode: 'open' }); // keeps the two files' global styles apart
  shadow.innerHTML = svg + STYLE;

  const strokes = shadow.getAnimations();
  const duration = Math.max(...strokes.map((stroke) => stroke.effect.getComputedTiming().endTime));
  for (const stroke of strokes) stroke.pause();

  return {
    write(progress) {
      for (const stroke of strokes) stroke.currentTime = progress * duration;
    },
  };
}
