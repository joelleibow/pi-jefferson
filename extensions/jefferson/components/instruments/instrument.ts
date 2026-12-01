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
  readonly options: readonly string[];
}

/** The three keys every declaration offers, whatever its formats draw. */
export const FOUNDATIONAL_OPTIONS = Object.freeze(["format", "style", "label"] as const);

/**
 * Every key a declaration offers: the foundational three, and the five whose use turns on the
 * instrument's own formats. One constant, read by every shipped declaration, by every definition a
 * document makes (configuration.ts), and by `adaptProvidedDeclaration`'s accepted option names
 * (design D8, D14).
 */
export const OFFERED_OPTIONS = Object.freeze([
  ...FOUNDATIONAL_OPTIONS, "thresholds", "fill", "formats", "active", "inactive",
] as const);
