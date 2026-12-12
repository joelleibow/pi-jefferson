/**
 * The Modifiers section's content for one frame: the statement row naming each group's example
 * variable, the three modifier groups read off `format.ts`'s one table, a live calculation beside
 * Number, the running theme's foreground colours, and the two visuals — a live
 * `$bar(contextPercent)` and a described `$timed(notice, 8)` — in R8's order (design D2, D4–D8;
 * `format-arithmetic` R8, Trap-13).
 *
 * It sits directly under `extensions/jefferson/` because it reads `format.ts`, the registry and the
 * read, which no file under `components/` may (ADR 0009). It holds no state, no timer and no cache:
 * every frame binds its own instruments and drops them, and no Modifiers format holds `$timed`.
 */
import { instrumentBindings } from "./components/instruments/instrument-binding.ts";
import { OFFERED_OPTIONS } from "./components/instruments/instrument.ts";
import type { GroupColour } from "./components/reference/palette.ts";
import type {
  ReferenceHeading, ReferenceNote, ReferenceTableLine,
} from "./components/reference/reference-lines.ts";
import { MODIFIER_BAR_WIDTH, MODIFIERS_COLUMNS, writeNumber } from "./components/reference/reference-sections.ts";
import {
  foregroundCheck, listedModifiers, numberOf, plainText, type ModifierKind,
} from "./format.ts";
import type { ReferenceInputs, SectionBuilder } from "./reference-content.ts";

/** The bare registry key of the variable the string and attribute examples read (design D5). */
const MODEL = "model";

/** The bare registry key of the variable the number examples read, and the statement's number (D5). */
const TOTAL_TOKENS = "totalTokens";

/** The bare registry key of the variable the bar reads (design D8). */
const BAR_VARIABLE = "contextPercent";

/** Which variable each kind's examples apply their modifier to: one home for the three (design D5). */
const EXAMPLE_VARIABLE: Record<ModifierKind, string> = {
  string: MODEL,
  attribute: MODEL,
  number: TOTAL_TOKENS,
};

/**
 * The heading each kind gathers under. The record's key order is `owner-rulings.md` R1's order, so
 * the kinds have one list and the headings cannot be drawn in a second order (design D3).
 */
const GROUP_HEADINGS: Readonly<Record<ModifierKind, string>> = {
  string: "String",
  attribute: "Text attributes",
  number: "Number",
};

/** The kinds in R1's order, read off the heading record rather than written a second time (D3). */
const GROUP_ORDER = Object.keys(GROUP_HEADINGS) as ModifierKind[];

/**
 * The painting colour each group is headed in: one per modifier kind, and the two the format
 * language's own table does not hold, so a group's heading colour is written once (design D2).
 */
const GROUP_COLOURS_BY_HEADING: Readonly<Record<ModifierKind, GroupColour>> = {
  string: "sun",
  attribute: "sea",
  number: "sand",
};

/** `Colours`, `Visuals` and `Calculations` are not modifier kinds, so they take their colours here. */
const COLOURS_GROUP: GroupColour = "magenta";
const VISUALS_GROUP: GroupColour = "purple";
const CALCULATIONS_GROUP: GroupColour = "teal";

/** The `✦` and the words that follow it in the note the table opens with (design D3). */
const NOTE_STAR = "✦";
const NOTE_PREFIX = " examples on ";

/** The bar's written text, its meaning, and the width it draws at (design D8). */
const BAR_WRITTEN = `$bar(${BAR_VARIABLE})`;
const BAR_MEANING = "Fills to the number's share";

/** The timed piece's seconds, its description, its written text and its meaning (design D8). */
const TIMED_EXAMPLE_SECONDS = 8;
const TIMED_DESCRIPTION = `shows ${TIMED_EXAMPLE_SECONDS}s, then hides`;
const TIMED_WRITTEN = `$timed(notice, ${TIMED_EXAMPLE_SECONDS})`;
const TIMED_MEANING = "Shows after each change";

/** The bare registry key of the variable the calculation example reads (design Trap-13). */
const COST_VARIABLE = "cost";

/** The calculation's written text and its meaning; a calculation draws a number, not a picture. */
const CALCULATION_WRITTEN = `$calc(${COST_VARIABLE} * 100)`;
const CALCULATION_MEANING = "The session's cost in cents.";

/** What stands between the statement's two parts. */
const STATEMENT_JOIN = " · ";

/**
 * The binder's expiry hook: `drawn` drops the expiries it resolves and never calls this, and no
 * Modifiers format holds `$timed`, so the overlay hands the store no instant (design D4).
 */
const ignoreExpiry = (_instant: number): void => {};

/** One example variable's unmodified text, or `undefined` when the registry cannot answer it (D5). */
function textOf(inputs: ReferenceInputs, name: string): string | undefined {
  const answer = inputs.registry.variable(name);
  return answer.kind === "known" ? plainText(answer.variable.text?.(inputs.sample)) : undefined;
}

/** The statement's `$totalTokens` part: its text, and the number it was read from when they differ. */
function tokensPartOf(inputs: ReferenceInputs): string {
  const text = textOf(inputs, TOTAL_TOKENS);
  if (text === undefined) return `$${TOTAL_TOKENS}`;
  const answer = inputs.registry.variable(TOTAL_TOKENS);
  const number = answer.kind === "known" ? writeNumber(numberOf(answer.variable, inputs.sample)) : "";
  // The parenthetical is written only where it says something the text does not, so a reader can
  // compare `$totalTokens|group` or `|decimal` against the number the modifiers received (D5).
  const parenthetical = number === "" || number === text ? "" : ` (${number})`;
  return `$${TOTAL_TOKENS}: ${text}${parenthetical}`;
}

/** The statement's `$model` part: its unmodified text, or its name alone when it has none (D5). */
function modelPartOf(inputs: ReferenceInputs): string {
  const text = textOf(inputs, MODEL);
  return text === undefined ? `$${MODEL}` : `$${MODEL}: ${text}`;
}

/**
 * The note the table opens with: the number first and the model second, so a clip at the row's right
 * edge takes the end of the model id rather than the number. A released store names only the
 * variables (D3, D5).
 */
function statementOf(inputs: ReferenceInputs): string {
  if (inputs.sample.sampledAt === undefined) return `$${TOTAL_TOKENS}${STATEMENT_JOIN}$${MODEL}`;
  return `${tokensPartOf(inputs)}${STATEMENT_JOIN}${modelPartOf(inputs)}`;
}

/**
 * The Modifiers section's content: one page with no sources, the statement as the note that opens
 * the table's body, and one table of six groups (design D1, D4–D8).
 */
export const modifiersPage: SectionBuilder = (inputs, _source, _width) => {
  const isForeground = foregroundCheck(inputs.theme);
  // One binder per call, and none at all without a live sample: `drawn` drops expiries and never
  // calls `expireAt`, and no binder outlives the frame (design D4).
  const bind = inputs.sample.sampledAt === undefined
    ? undefined
    : instrumentBindings(isForeground, name => inputs.registry.variable(name), ignoreExpiry, new Map(),
      inputs.configuration.locale);

  /** One example: the format language's own output, or nothing when it cannot be read (design D4). */
  const exampleAt = (variable: string, format: string, width: number): string => {
    if (bind === undefined || inputs.registry.variable(variable).kind !== "known") return "";
    return bind({ name: format, defaultFormat: format, options: OFFERED_OPTIONS })
      .drawn(inputs.sample, width, inputs.theme).text;
  };

  const entries: (ReferenceNote | ReferenceHeading | ReferenceTableLine)[] = [{
    kind: "note",
    runs: [{ text: NOTE_STAR, role: "gold" }, { text: `${NOTE_PREFIX}${statementOf(inputs)}`, role: "meaning" }],
  }];
  const listed = listedModifiers();
  for (const kind of GROUP_ORDER) {
    entries.push({ kind: "heading", text: GROUP_HEADINGS[kind], colour: GROUP_COLOURS_BY_HEADING[kind] });
    for (const one of listed.filter(entry => entry.kind === kind)) {
      const written = `|${one.name}`;
      const variable = EXAMPLE_VARIABLE[kind];
      entries.push({
        kind: "line",
        id: written,
        name: written,
        shownName: written,
        // The example is the format language's own output, so no role paints it (design D5).
        cells: [
          { text: written },
          { text: exampleAt(variable, `$${variable}${written}`, 0), role: "raw" },
          { text: one.meaning },
        ],
      });
    }
  }

  // A calculation draws a number, not a picture, and it sits beside the modifiers that format its
  // result, so the group comes directly after Number and before Colours (owner-rulings.md R8). Its
  // example is the format language's own output at width 0, and the binder blanks the column when an
  // operand's text is unknown, so no live sample and no cost both draw an empty `looks like`.
  entries.push({ kind: "heading", text: "Calculations", colour: CALCULATIONS_GROUP });
  entries.push({
    kind: "line",
    id: CALCULATION_WRITTEN,
    name: CALCULATION_WRITTEN,
    shownName: CALCULATION_WRITTEN,
    cells: [
      { text: CALCULATION_WRITTEN },
      { text: exampleAt(COST_VARIABLE, CALCULATION_WRITTEN, 0), role: "raw" },
      { text: CALCULATION_MEANING },
    ],
  });

  // The running theme's own answer, filtered the way the parse filters it and sorted by code unit, so
  // `|dim` stays under Text attributes, no background appears, and no theme's enumeration shows
  // (design D7). A throw here is pi's to report: the overlay catches nothing of its own.
  const modifierNames = new Set(listed.map(one => one.name));
  const colours = Object.keys(inputs.theme.colors)
    .filter(isForeground)
    .filter(name => !modifierNames.has(name))
    .sort();
  entries.push({ kind: "heading", text: "Colours", colour: COLOURS_GROUP });
  for (const colour of colours) {
    const written = `|${colour}`;
    entries.push({
      kind: "line",
      id: written,
      name: written,
      shownName: written,
      // The written name is plain, because the palette paints it bright; the example is the format
      // language's own output and keeps its own styling (design D5).
      cells: [
        { text: written, role: "name" },
        { text: exampleAt(MODEL, `$${MODEL}${written}`, 0), role: "raw" },
        { text: "" },
      ],
    });
  }

  // The bar is the placed instrument's own draw at one fixed width; the timed piece is a description
  // built from constants, never bound and never resolved (design D8).
  entries.push({ kind: "heading", text: "Visuals", colour: VISUALS_GROUP });
  entries.push({
    kind: "line",
    id: BAR_WRITTEN,
    name: BAR_WRITTEN,
    shownName: BAR_WRITTEN,
    cells: [
      { text: BAR_WRITTEN },
      { text: exampleAt(BAR_VARIABLE, BAR_WRITTEN, MODIFIER_BAR_WIDTH), role: "raw" },
      { text: BAR_MEANING },
    ],
  });
  // The timed piece is a description and not an example, so it takes no override and inherits the
  // column's quieter role (design D5).
  entries.push({
    kind: "line",
    id: TIMED_WRITTEN,
    name: TIMED_WRITTEN,
    shownName: TIMED_WRITTEN,
    cells: [{ text: TIMED_WRITTEN }, { text: TIMED_DESCRIPTION }, { text: TIMED_MEANING }],
  });

  return {
    sources: [],
    tab: {
      source: undefined,
      label: undefined,
      body: { kind: "table", columns: MODIFIERS_COLUMNS, sentence: undefined, entries },
    },
  };
};
