/**
 * Each instrument owns its name, default format, default label and accepted options. A declaration
 * holds no variable: the variables a format may name are the one shared set (design D1, D8).
 */
import type { Theme } from "@earendil-works/pi-coding-agent";

import type { Readings } from "../../data/session-data-store.ts";

export const DEFAULT_CELL_TEXT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor";

export interface Instrument {
  /**
   * Whether the cell holding it fills the columns its row leaves, rather than taking its content's,
   * for the sample it is handed: the state in force decides it, so one answer serves one sample
   * (design DEC-7).
   */
  fills(readings: Readings): boolean;
  render(readings: Readings, width: number, theme: Theme): string;
}

/** The instrument's declaration: the name it registers under, and how it renders by default. */
export interface InstrumentDeclaration {
  readonly name: string;
  readonly defaultFormat: string;
  readonly defaultLabel?: string;
  /** Whether the instrument takes the columns its row leaves, at every reading. */
  readonly fills?: boolean;
  /**
   * A timed datum's instant: the reading the timed visual compares against the render's instant.
   * A declaration carrying it is timed, and the whole cell shows or hides with the datum.
   */
  readonly shownUntil?: (readings: Readings) => number | undefined;
  readonly options: readonly string[];
}

/** The three keys every declaration offers, whatever its formats draw. */
export const FOUNDATIONAL_OPTIONS = Object.freeze(["format", "style", "label"] as const);

/**
 * Every key a shipped declaration offers: the foundational three and the three the parse decides.
 * One constant, read by the ten declarations that offer them all, by `notice`'s own list, and by
 * `adaptProvidedDeclaration`'s accepted option names (design D8).
 */
export const OFFERED_OPTIONS = Object.freeze(["format", "style", "label", "thresholds", "fill", "formats"] as const);
