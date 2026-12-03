/**
 * The texts more than one datum group writes: the dollars text the cost and the re-billed cost both
 * show, and the one-decimal-and-`%` text the two percentages both show. Each is one rule, stated
 * once here and called from the groups that show it (design D7).
 */

/** The dollars text: three decimals, as the host's own footer writes a cost. */
export function dollarsText(dollars: number): string {
  return `$${dollars.toFixed(3)}`;
}

/** A percentage on the 0–100 scale: one decimal and `%`. */
export function percentText(percent: number): string {
  return `${percent.toFixed(1)}%`;
}
