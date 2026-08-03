import { Brand } from '@/constants/theme';

/**
 * Shared chart palette for the analytics screen. A single sequential plum ramp
 * (light → dark) drives every chart so "darker = more/higher" reads the same
 * way everywhere. Verified monotonic in lightness, and it ends on the brand
 * plum so charts belong to the same system as the rest of the app.
 *
 * Keep this the one place that defines chart colour — charts import from here
 * rather than hardcoding hex values.
 */
export const BRAND_RAMP = ['#f1eaf6', '#d6c2e6', '#a97fc9', '#7a44a3', Brand] as const;

/** Single-series line/mark colour — 11:1 contrast on white. Matches `Colors.light.tint`. */
export const LINE_COLOR = Brand;

/**
 * Maps a 0-100 percent onto the 5-step ramp, darker = higher. Used by the
 * subject-accuracy bars, where the value being encoded IS the percent.
 */
export function rampForPercent(percent: number): string {
  const clamped = Math.max(0, Math.min(100, percent));
  const step = 100 / BRAND_RAMP.length;
  const index = clamped >= 100 ? BRAND_RAMP.length - 1 : Math.floor(clamped / step);
  return BRAND_RAMP[Math.min(Math.max(index, 0), BRAND_RAMP.length - 1)];
}

/**
 * Maps a value's share of the window maximum onto the 5-step ramp. Used by the
 * streak heatmap, where the encoded quantity (topic views) has no fixed 0-100
 * domain — only a relative "more than other days this window". Callers must
 * special-case `value === 0` themselves (zero reads as absent, not as the
 * lightest ramp step — see the heatmap component).
 */
export function rampForShare(value: number, max: number): string {
  if (max <= 0) return BRAND_RAMP[0];
  const ratio = Math.max(0, Math.min(1, value / max));
  const index = ratio >= 1 ? BRAND_RAMP.length - 1 : Math.floor(ratio * BRAND_RAMP.length);
  return BRAND_RAMP[Math.min(Math.max(index, 0), BRAND_RAMP.length - 1)];
}
