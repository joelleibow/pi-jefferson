/**
 * The reference's sections as data: each one's letter, the word the menu bar calls it, whether it
 * has sources, the texts of its column headers, and its own width rule with its own numbers. Literals
 * and arithmetic only, so adding a section is one entry in this record and one builder (design D1).
 *
 * It sits inside `components/reference/` because the view reads it every frame, and Rows' builder
 * reads one constant from it: the grouping rule forbids a file here to import from
 * `extensions/jefferson/`, so nothing of Jefferson's outside this directory may appear (ADR 0009).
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
};
