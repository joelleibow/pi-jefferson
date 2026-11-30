/**
 * The `/jefferson` report: every variable a format may name, and the text each one shows now, as
 * plain text — Jefferson's table, the wording for an extension's variables, then one table per
 * extension (design D21; owner-rulings.md, 2026-11-30). Pure: the sample and the sets arrive as
 * values, so the whole text is asserted in `tests/variables-report.test.ts`.
 */
import { OWN_EXTENSION, variableKey, type InternalVariable } from "./components/variables/variable.ts";
import type { Readings } from "./data/session-data-store.ts";
import { collapse, parsePlain, resolvePlain } from "./format.ts";
import type { ComposedSet } from "./instrument-contract.ts";
import type { VariableSet } from "./registration.ts";

/** The columns every table heads, counted from one pair so no table spells them for itself. */
const COLUMNS = ["Variable", "Shows"] as const;

/** How many spaces stand between a name and the text beside it. */
const GAP = 2;

/** Jefferson's own table's title: the one extension whose table is not headed by its namespace. */
const OWN_TITLE = "Jefferson";

/**
 * The wording the owner approved for an extension's variables: written once here, and printed only
 * before the first extension's table, because Jefferson's names are self-explanatory.
 */
const INSTRUCTIONS = [
  "Variables from other extensions",
  "Write an extension's variable with its name in front, as each table shows: $taiknr.contextTokens.",
  "Modifiers and theme colours follow it like any other variable: $taiknr.savingDollars|warning.",
  "$bar(...) draws any of them that holds a number: $bar(taiknr.contextPercent).",
  "An instrument that names one waits until that extension loads, and shows nothing until then.",
] as const;

/** One row of a table: the name a format writes, and the text beside it. */
type Row = readonly [name: string, shows: string];

/** The text a composed variable shows now: the kind its set selects, in the set's own words. */
function composedShown(composed: ComposedSet<Readings>, readings: Readings): string {
  const kind = composed.select(readings);
  // A kind the set does not name composes nothing, as a format's composition leaves it empty.
  if (kind === undefined || !Object.hasOwn(composed.formats, kind)) return "";
  // A kind text the registration carried parsed at its vet (registration-listener.ts), so it parses
  // here.
  return resolvePlain(composed, parsePlain(Object.keys(composed.values), kind, composed.formats[kind]!), readings);
}

/** The text one variable shows now: its own or its composed kind's, and nothing when unknown. */
function shown(variable: InternalVariable, readings: Readings): string {
  const text = variable.composed === undefined ? variable.text?.(readings)
    : composedShown(variable.composed, readings);
  // One row is one line, whatever a provider's text carries, and the name's gap is the only one
  // before the value (statusline, "A command lists every variable and what it shows").
  return text === undefined ? "" : collapse(text).trim();
}

/** One set's rows in the order it declares them, each name spelled as a format writes it. */
function rows(set: VariableSet, readings: Readings): Row[] {
  return Object.entries(set.variables)
    .map(([name, variable]): Row => [`$${variableKey(set.extension, name)}`, shown(variable, readings)]);
}

/** One table: its title, its column heads, and one line per variable, its names aligned. */
function table(title: string, body: readonly Row[]): string[] {
  const width = Math.max(COLUMNS[0].length, ...body.map(([name]) => name.length));
  return [
    title,
    COLUMNS[0].padEnd(width + GAP) + COLUMNS[1],
    ...body.map(([name, shows]) => (name.padEnd(width + GAP) + shows).trimEnd()),
  ];
}

/**
 * The whole report, in the order it prints: every set with a variable in it, Jefferson's first as
 * its payload registers first, and the wording only when an extension's table follows it.
 */
export function variablesReport(readings: Readings, sets: readonly VariableSet[]): string {
  const blocks: string[][] = [];
  for (const [index, set] of sets.filter(one => Object.keys(one.variables).length > 0).entries()) {
    if (index === 1) blocks.push([...INSTRUCTIONS]);
    const title = set.extension === OWN_EXTENSION ? OWN_TITLE : `$${set.extension}`;
    blocks.push(table(title, rows(set, readings)));
  }
  return blocks.map(block => block.join("\n")).join("\n\n");
}
