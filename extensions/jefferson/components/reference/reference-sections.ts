/**
 * The reference's sections as data: each one's letter, the word the menu bar calls it, whether it
 * has sources, the texts of its column headers, and its own width rule with its own numbers. Literals
 * and arithmetic only, so adding a section is one entry in this record and one builder (design D1).
 *
 * It also holds the one plain writing of a number the reference draws, beside the `Number` column's
 * width it belongs to, because two builders read it and neither may import the other (design D5).
 *
 * It sits inside `components/reference/` because the view reads it every frame, and the section
 * builders import constants and that rule from it: the grouping rule forbids a file here to import
 * from `extensions/jefferson/`, so nothing of Jefferson's outside this directory may appear (ADR
 * 0009).
 */
import { visibleWidth } from "@earendil-works/pi-tui";

import type { SectionFacts, SectionKey, SectionSpec } from "./reference-lines.ts";

/** How many spaces stand between one column and the next, in every section's plan (part 1's D2). */
export const GAP = 2;

/** Variables' column headers, in drawing order: part 1's `COLUMNS`, which is also `Variable`'s floor. */
const VARIABLES_HEADERS = ["Variable", "Shows", "Number", "Meaning"] as const;

/** The `Number` column: ten columns of text and its two-column gap (part 1's D2). */
const NUMBER_TEXT = 10;
const NUMBER_WIDTH = NUMBER_TEXT + GAP;

/**
 * The reference's one plain writing of a number, read by Variables' `Number` column and by
 * Modifiers' statement row: six decimals of rounding on the fraction alone, so an integer stays
 * exact and a large non-integer never becomes a different integer. No `Intl`, so the pinned strings
 * are the same on Node 22 and Node 26, and no rule of the format language, because `|decimal` is the
 * language's own (design D5).
 */
export function writeNumber(number: number | undefined): string {
  if (number === undefined) return "";
  const fixed = number.toFixed(6);
  // A string holding an `e` is `String`'s own writing of 10^21 and above: stripping its zeros would
  // eat the exponent's last one and change the number.
  const written = fixed.includes(".") && !fixed.includes("e") ? fixed.replace(/\.?0+$/, "") : fixed;
  return written === "-0" ? "0" : written;
}

/** `Shows`' shortest and longest widths, and `Meaning`'s, which decide where each gives way (D2). */
const SHOWS_MIN = 8;
const SHOWS_MAX = 32;
const MEANING_MIN = 20;

/** The width left over from which `Meaning` shows beside `Shows`. */
const MEANING_FROM = SHOWS_MIN + MEANING_MIN;

/**
 * Variables' rule, part 1's D2 moved here unchanged: `Variable` takes its longest name plus its gap
 * and gives way last, `Number` takes its ten, and `Meaning` shows only once `Shows` has its floor.
 * A zero is a column that gives way.
 */
function variablesPlan(shared: number, facts: SectionFacts): readonly number[] {
  const variable = Math.min(shared, Math.max(facts.widest, VARIABLES_HEADERS[0].length) + GAP);
  const number = Math.min(NUMBER_WIDTH, shared - variable);
  const remainder = shared - variable - number;
  if (remainder >= MEANING_FROM) {
    const shows = Math.min(SHOWS_MAX, remainder - MEANING_MIN);
    return [variable, shows, number, remainder - shows];
  }
  return [variable, remainder >= SHOWS_MIN ? remainder : 0, number, 0];
}

/** Instruments' column headers, in drawing order (design D8). */
const INSTRUMENTS_HEADERS = ["Instrument", "Label", "Format"] as const;

/** The narrowest the `Instrument` column is ever drawn, and the widest `Label` may grow (D8). */
const INSTRUMENT_MIN = 12;
const LABEL_MAX = 24;

/** `Label`'s shortest useful width, and `Format`'s: the width left over from which each shows (D8). */
const LABEL_MIN = 8;
const FORMAT_MIN = 20;

/** The width left over from which `Label` shows beside `Format`: both floors together. */
const LABEL_FROM = LABEL_MIN + FORMAT_MIN;

/**
 * Instruments' rule (design D8): the name takes its longest displayed name plus its gap and gives way
 * last; `Label` gives way first and is capped at its own width; `Format` takes the remainder and needs
 * its floor. A zero is a column that gives way. `a >= 28` is the gate `redgreen S2` pins, which is
 * `LABEL_FROM` and not `LABEL_MAX + FORMAT_MIN`.
 */
function instrumentsPlan(shared: number, facts: SectionFacts): readonly number[] {
  const instrument = Math.min(shared, Math.max(INSTRUMENT_MIN, facts.widest + GAP));
  const rest = shared - instrument;
  if (rest >= LABEL_FROM) {
    const label = Math.min(LABEL_MAX, rest - FORMAT_MIN);
    return [instrument, label, rest - label];
  }
  return [instrument, 0, rest >= FORMAT_MIN ? rest : 0];
}

/** Rows' column headers, in drawing order (design D6). */
const ROWS_HEADERS = ["Instrument", "From", "Draws", "Format"] as const;

/**
 * The widest text `Draws` may hold: its cap less the gap, which is the width a value is drawn at.
 * `DRAWN_COLUMNS` is that column's cap, and only Rows' own rule reads it (design D5, D6).
 */
export const DRAWN_TEXT = 30;
const DRAWN_COLUMNS = DRAWN_TEXT + GAP;

/** The read's mark for an instrument the footer does not draw: `reference-rows.ts` draws it (D7). */
export const NOT_DRAWN = "not drawn";

/** `From`'s floor and cap: about three words, and every sentence a name users write needs (D6). */
const FROM_FLOOR = 20;
const FROM_MAX = 50;

/** `Format`'s floor, its cap, and `Draws`' floor: the mark's own width plus its gap (design D6). */
const FORMAT_FLOOR = 10;
const FORMAT_MAX = 24;
const DRAWS_FLOOR = visibleWidth(NOT_DRAWN) + GAP;

/** The widths left over from which all four columns show, and from which `From` and `Draws` do (D6). */
const ALL_COLUMNS_FROM = FROM_FLOOR + DRAWS_FLOOR + FORMAT_FLOOR;
const FROM_AND_DRAWS_FROM = FROM_FLOOR + DRAWS_FLOOR;

/**
 * Rows' rule (design D6): the name gives way last, then the value, then the reason, and the format
 * goes first. What the rest holds over the floors goes to `From` until its cap, then to `Draws` until
 * its cap, then to `Format` until its cap, and whatever is left goes back to `From`, because `From`
 * carries the sentence the row exists for. A zero is a column that gives way.
 */
function rowsPlan(shared: number, facts: SectionFacts): readonly number[] {
  const instrument = Math.min(shared, Math.max(INSTRUMENT_MIN, facts.widest + GAP));
  const rest = shared - instrument;
  if (rest < FROM_FLOOR) return [instrument, 0, 0, 0];
  if (rest < FROM_AND_DRAWS_FROM) return [instrument, rest, 0, 0];
  let from = FROM_FLOOR;
  let draws = DRAWS_FLOOR;
  let format = rest < ALL_COLUMNS_FROM ? 0 : FORMAT_FLOOR;
  /** One column's share of the spare, up to its cap. */
  const grow = (current: number, cap: number): number => {
    const take = Math.min(spare, cap - current);
    spare -= take;
    return current + take;
  };
  let spare = rest - from - draws - format;
  from = grow(from, FROM_MAX);
  draws = grow(draws, DRAWN_COLUMNS);
  format = grow(format, FORMAT_MAX);
  return [instrument, from + spare, draws, format];
}

/** Modifiers' column headers, in drawing order: never `Shows`, which no column here is (design D9). */
const MODIFIERS_HEADERS = ["Written", "Example", "Meaning"] as const;

/** The width Modifiers draws its live `$bar(contextPercent)` at, and its example column's floor (D8). */
export const MODIFIER_BAR_WIDTH = 10;

/** The narrowest the `Written` column is ever drawn, which is Instruments' own floor (design D9). */
const WRITTEN_MIN = 12;

/** `Example`'s floor: the bar's own columns and its gap, which also fits the header (design D9). */
const EXAMPLE_FLOOR = MODIFIER_BAR_WIDTH + GAP;

/**
 * `Example`'s cap: at least as wide as the bar and the timed description (20 columns), plus the gap
 * that follows it (design D9).
 */
const EXAMPLE_TEXT = 24;
const EXAMPLE_MAX = EXAMPLE_TEXT + GAP;

/** `Meaning`'s cap, which every drafted meaning fits inside (design D9). */
const MEANING_MAX = 40;

/** The width left over from which `Meaning` shows beside `Example`: both floors together (D9). */
const MODIFIERS_MEANING_FROM = EXAMPLE_FLOOR + MEANING_MIN;

/**
 * Modifiers' rule (design D9): the written text takes its longest line plus its gap and gives way
 * last, `Meaning` gives way first, and `Example` next. Both caps are honoured, so a wide render
 * leaves the spare columns to the frame. A zero is a column that gives way.
 */
function modifiersPlan(shared: number, facts: SectionFacts): readonly number[] {
  const written = Math.min(shared, Math.max(WRITTEN_MIN, facts.widest + GAP));
  const rest = shared - written;
  if (rest >= MODIFIERS_MEANING_FROM) {
    const example = Math.min(EXAMPLE_MAX, rest - MEANING_MIN);
    return [written, example, Math.min(MEANING_MAX, rest - example)];
  }
  return [written, rest >= EXAMPLE_FLOOR ? Math.min(EXAMPLE_MAX, rest) : 0, 0];
}

/** Every section the reference draws, by the key the view holds. */
export const SECTIONS: Readonly<Record<SectionKey, SectionSpec>> = {
  variables: {
    letter: "v",
    label: "variables",
    hasSources: true,
    headers: VARIABLES_HEADERS,
    plan: variablesPlan,
  },
  instruments: {
    letter: "i",
    label: "instruments",
    hasSources: true,
    headers: INSTRUMENTS_HEADERS,
    plan: instrumentsPlan,
  },
  rows: {
    letter: "r",
    label: "rows",
    hasSources: false,
    headers: ROWS_HEADERS,
    plan: rowsPlan,
  },
  modifiers: {
    letter: "m",
    label: "modifiers",
    hasSources: false,
    headers: MODIFIERS_HEADERS,
    plan: modifiersPlan,
  },
};
