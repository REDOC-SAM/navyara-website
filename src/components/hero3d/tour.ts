/** Scroll choreography for the 3D hero, kept free of three.js so it is cheap to test. */

/** Overview, chain, ring, bangle, overview. */
export const STOP_COUNT = 5;

/** Captions for stops 1-3 (stop 0 is the headline). Mood lines, not product claims. */
export const CAPTIONS = [
  { k: "I", t: "Layer it" },
  { k: "II", t: "Stack it" },
  { k: "III", t: "Wear it every day" },
];

/** Smoothstep easing. */
const ease = (x: number) => x * x * (3 - 2 * x);

/**
 * Which two camera stops a scroll progress (0..1) sits between, and how far
 * along: held still around each stop, eased in between. `nearest` is the stop
 * whose caption should show.
 */
export function stopBlend(p: number, stops = STOP_COUNT) {
  const clamped = Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
  const s = clamped * (stops - 1);
  const from = Math.min(stops - 2, Math.floor(s));
  const f = s - from;
  const k = ease(Math.min(1, Math.max(0, (f - 0.2) / 0.6)));
  return { from, to: from + 1, k, nearest: Math.round(s) };
}

/** Scroll progress through a tall section whose content is sticky. */
export function sectionProgress(top: number, height: number, viewport: number) {
  const travel = height - viewport;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, -top / travel));
}
