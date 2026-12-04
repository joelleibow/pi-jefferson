/**
 * The reference's sections as data: each one's letter, the word the menu bar calls it, whether it
 * has sources, the texts of its column headers, and its own width rule with its own numbers. Literals
 * and arithmetic only, so adding a section is one entry in this record and one builder (design D1).
 *
 * It sits inside `components/reference/` because the view reads it every frame, and Rows' builder
 * reads one constant from it: the grouping rule forbids a file here to import from
 * `extensions/jefferson/`, so nothing of Jefferson's outside this directory may appear (ADR 0009).
 */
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

/** Every section the reference draws, by the key the view holds. */
export const SECTIONS: Readonly<Record<SectionKey, SectionSpec>> = {
  variables: {
    letter: "v",
    label: "variables",
    hasSources: true,
    headers: VARIABLES_HEADERS,
    plan: variablesPlan,
  },
};
