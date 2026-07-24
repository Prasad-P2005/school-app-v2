/**
 * Shared chart palette for the analytics screen. A single sequential cobalt
 * ramp (light → dark) drives every chart so "darker = more/higher" reads the
 * same way everywhere. Verified monotonic in lightness.
 *
 * Keep this the one place that defines chart colour — charts import from here
 * rather than hardcoding hex values.
 */
export const COBALT_RAMP = ['#e8eefe', '#bcd0fb', '#7fa0f6', '#3f6bf1', '#0140ED'] as const;

/** Single-series line/mark colour — 7.10:1 contrast on white. Matches `Colors.light.tint`. */
export const LINE_COLOR = '#0140ED';

/**
 * Maps a 0-100 percent onto the 5-step cobalt ramp, darker = higher. Used by
 * the subject-accuracy bars, where the value being encoded IS the percent.
 */
export function cobaltForPercent(percent: number): string {
  const clamped = Math.max(0, Math.min(100, percent));
  const step = 100 / COBALT_RAMP.length;
  const index = clamped >= 100 ? COBALT_RAMP.length - 1 : Math.floor(clamped / step);
  return COBALT_RAMP[Math.min(Math.max(index, 0), COBALT_RAMP.length - 1)];
}

/**
 * Maps a value's share of the window maximum onto the 5-step cobalt ramp.
 * Used by the streak heatmap, where the encoded quantity (topic views) has no
 * fixed 0-100 domain — only a relative "more than other days this window".
 * Callers must special-case `value === 0` themselves (zero reads as absent,
 * not as the lightest ramp step — see the heatmap component).
 */
export function cobaltForShare(value: number, max: number): string {
  if (max <= 0) return COBALT_RAMP[0];
  const ratio = Math.max(0, Math.min(1, value / max));
  const index = ratio >= 1 ? COBALT_RAMP.length - 1 : Math.floor(ratio * COBALT_RAMP.length);
  return COBALT_RAMP[Math.min(Math.max(index, 0), COBALT_RAMP.length - 1)];
}
