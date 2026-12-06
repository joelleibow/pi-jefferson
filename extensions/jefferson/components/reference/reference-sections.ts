/**
 * The reference's sections as data: each one's letter, the word the menu bar calls it, its painting
 * colour, whether it has sources, and the body rows it keeps. A table section's columns travel on its
 * body, in `VARIABLES_COLUMNS`, `INSTRUMENTS_COLUMNS` and `MODIFIERS_COLUMNS` here, because a picture
 * section has no columns and a section record with an optional column set would leave the view a
 * branch it could only throw or draw wrong in (design D3, D5).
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

import type { SectionColumns, SectionFacts, SectionKey, SectionSpec } from "./reference-lines.ts";

/** How many spaces stand between one column and the next, in every section's plan (part 1's D2). */
export const GAP = 2;

/** The columns the frame's content starts after, on both sides (design D5). */
export const HEADER_INSET = 2;

/** The body rows a table keeps before the breathing rows and the header band may take any (D6). */
export const TABLE_BODY_FLOOR = 8;

/** The body rows Rows keeps: the picked row, its card and its statement, and the connectors (D6). */
export const ROWS_BODY_FLOOR = 18;

/** The most rows a meaning wraps to, which is the tallest a table line may grow (design D5). */
export const MEANING_ROW_CAP = 4;

/** The most rows an extension's sentence wraps to (design D5). */
export const SENTENCE_ROW_CAP = 3;

/** The most rows one field of the picked card wraps to (design D5). */
export const CARD_FIELD_ROW_CAP = 2;

/** The most rows a rejection's reason wraps to under the statement (design D5). */
export const REASON_ROW_CAP = 2;

/** The read's mark for an instrument the footer does not draw: `reference-rows.ts` draws it (D7). */
export const NOT_DRAWN = "not drawn";

/** What stands where an instrument's default format is empty: it draws no text at all (D5). */
export const DRAWS_NOTHING = "(draws nothing)";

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

/**
 * The columns the footer's picture draws inside the frame: the inner width less the header's left
 * inset, the `row N` label, the picture's own `│ ` and ` │`, and the right inset that makes the
 * picture's right border and the card's end in the same column. Never fewer than one (design D7).
 */
export function pictureWidthOf(inner: number, labelWidth: number): number {
  return Math.max(1, inner - 2 * HEADER_INSET - labelWidth - 4);
}

// ---- Variables ---------------------------------------------------------------------------------

/** Variables' column headers, in drawing order. `name`'s own width is the name column's floor (D5). */
const VARIABLES_HEADERS = ["name", "shows", "number", "meaning"] as const;

/** The `Number` column: ten columns of text and its two-column gap (part 1's D2). */
const NUMBER_TEXT = 10;
const NUMBER_WIDTH = NUMBER_TEXT + GAP;

/** `Shows`' shortest and longest widths, and `Meaning`'s, which decide where each gives way (D5). */
const SHOWS_MIN = 8;
const SHOWS_MAX = 32;
const MEANING_MIN = 20;

/** The width left over from which `Meaning` shows beside `Shows`. */
const MEANING_FROM = SHOWS_MIN + MEANING_MIN;

/**
 * Variables' rule (design D5): `name` takes its longest name plus its gap, floored at the header's own
 * width, and gives way last; `number` takes its ten; and `meaning` shows only once `shows` has its
 * floor. A zero is a column that gives way.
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

/** Variables' four columns: the name, what it shows, the number a modifier reads, and its meaning. */
export const VARIABLES_COLUMNS: SectionColumns = {
  headers: VARIABLES_HEADERS,
  roles: ["name", "shows", "number", "meaning"],
  rowCaps: [1, 1, 1, MEANING_ROW_CAP],
  plan: variablesPlan,
};

// ---- Instruments -------------------------------------------------------------------------------

/** Instruments' column headers, in drawing order: the default label gives way first (design D5). */
const INSTRUMENTS_HEADERS = ["instrument", "in your footer", "label", "default format"] as const;

/** The narrowest the `instrument` column is ever drawn, and the width of `in your footer` (D5). */
const INSTRUMENT_MIN = INSTRUMENTS_HEADERS[0].length + GAP;
const PLACED_WIDTH = INSTRUMENTS_HEADERS[1].length + GAP;

/** `label`'s shortest and longest widths, and `default format`'s floor (design D5). */
const LABEL_MIN = 8;
const LABEL_MAX = 24;
const FORMAT_MIN = 20;

/** The widths left over from which `label` shows, and from which `in your footer` shows beside it. */
const LABEL_FROM = LABEL_MIN + PLACED_WIDTH + FORMAT_MIN;
const PLACED_FROM = PLACED_WIDTH + FORMAT_MIN;

/**
 * Instruments' rule (design D5): `instrument` takes its longest displayed name plus its gap and gives
 * way last, and then `label`, `in your footer` and `default format` take what is left in that order,
 * which is the order they give way in. A zero is a column that gives way.
 */
function instrumentsPlan(shared: number, facts: SectionFacts): readonly number[] {
  const instrument = Math.min(shared, Math.max(INSTRUMENT_MIN, facts.widest + GAP));
  let left = shared - instrument;
  let label = 0;
  if (left >= LABEL_FROM) {
    label = Math.min(LABEL_MAX, left - PLACED_WIDTH - FORMAT_MIN);
    left -= label;
  }
  let placed = 0;
  if (left >= PLACED_FROM) {
    placed = PLACED_WIDTH;
    left -= placed;
  }
  return [instrument, placed, label, left >= FORMAT_MIN ? left : 0];
}

/** Instruments' four columns: the name, where it sits, its default label, and its default format. */
export const INSTRUMENTS_COLUMNS: SectionColumns = {
  headers: INSTRUMENTS_HEADERS,
  roles: ["name", "placed", "meaning", "shows"],
  rowCaps: [1, 1, 1, 1],
  plan: instrumentsPlan,
};

// ---- Modifiers ---------------------------------------------------------------------------------

/** Modifiers' column headers, in drawing order: never `Shows`, which no column here is (design D5). */
const MODIFIERS_HEADERS = ["write", "looks like", "meaning"] as const;

/** The width Modifiers draws its live `$bar(contextPercent)` at, and its example column's floor (D5). */
export const MODIFIER_BAR_WIDTH = 10;

/** The narrowest the `write` column is ever drawn, which is Instruments' own floor (design D5). */
const WRITTEN_MIN = 12;

/** `looks like`'s floor: the bar's own columns and its gap, which also fits the header (design D5). */
const EXAMPLE_FLOOR = MODIFIER_BAR_WIDTH + GAP;

/** `looks like`'s cap: at least as wide as the bar and the timed description, plus its gap (D5). */
const EXAMPLE_TEXT = 24;
const EXAMPLE_MAX = EXAMPLE_TEXT + GAP;

/** `meaning`'s cap, which every drafted meaning fits inside (design D5). */
const MEANING_MAX = 40;

/** The width left over from which `meaning` shows beside `looks like`: both floors together (D5). */
const MODIFIERS_MEANING_FROM = EXAMPLE_FLOOR + MEANING_MIN;

/**
 * Modifiers' rule (design D5): the written text takes its longest line plus its gap and gives way
 * last, `meaning` gives way first, and `looks like` next. Both caps are honoured, so a wide render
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

/** Modifiers' three columns: what to write, how it looks, and what it means. */
export const MODIFIERS_COLUMNS: SectionColumns = {
  headers: MODIFIERS_HEADERS,
  roles: ["name", "quieter", "meaning"],
  rowCaps: [1, 1, MEANING_ROW_CAP],
  plan: modifiersPlan,
};

/** Every section the reference draws, by the key the view holds. */
export const SECTIONS: Readonly<Record<SectionKey, SectionSpec>> = {
  variables: {
    letter: "v", label: "variables", colour: "pink", hasSources: true, bodyFloor: TABLE_BODY_FLOOR,
  },
  instruments: {
    letter: "i", label: "instruments", colour: "magenta", hasSources: true, bodyFloor: TABLE_BODY_FLOOR,
  },
  rows: {
    letter: "r", label: "rows", colour: "purple", hasSources: false, bodyFloor: ROWS_BODY_FLOOR,
  },
  modifiers: {
    letter: "m", label: "modifiers", colour: "sea", hasSources: false, bodyFloor: TABLE_BODY_FLOOR,
  },
};
