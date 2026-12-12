/**
 * The bar: the one function that turns a reading into the number it draws, and the drawing itself.
 * A user places it with `$bar(name)` or `$bar(calculation)`. It draws what it is handed and chooses
 * neither a colour nor a percentage, so it needs no theme and imports no other file of this package.
 */
import type { ThemeStyle } from "@earendil-works/pi-coding-agent";

/** The most a bar draws: a reading at or above this fills the track. */
const MAX_PERCENT = 100;

/** One drawn part of the bar. The format language applies the theme to each part it is given. */
export interface BarPart {
  readonly text: string;
  readonly style: ThemeStyle;
}

/**
 * The one normaliser: a reading that is no number is 0, and one outside 0-100 is clamped to it, so
 * the state a threshold chooses and the track the bar draws read one number and cannot disagree
 * (design D7; statusline, "A bar of a value that is no number draws empty").
 */
export function percentDrawn(reading: unknown): number {
  if (typeof reading !== "number" || !Number.isFinite(reading)) return 0;
  return Math.min(MAX_PERCENT, Math.max(0, reading));
}

/**
 * The bar's parts, the filled one first: its text and the style each takes. The filled columns take
 * the style with the fill laid over it, and the track takes the style plus `dim`; which fill is in
 * force is the settings' answer, never the drawing's (design DEC-3).
 */
export function drawBar(
  barWidth: number, percent: number, style: ThemeStyle, fill: ThemeStyle,
): [BarPart, BarPart] {
  const filled = Math.max(0, Math.min(barWidth, Math.floor((percent / 100) * barWidth)));
  return [
    { text: "\u2588".repeat(filled), style: { ...style, ...fill } },
    { text: "\u2591".repeat(barWidth - filled), style: { ...style, dim: true } },
  ];
}
