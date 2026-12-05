/**
 * The Modifiers section's content for one frame: the statement row naming each group's example
 * variable, the three modifier groups read off `format.ts`'s one table, the running theme's
 * foreground colours, and the two visuals — a live `$bar(contextPercent)` and a described
 * `$timed(notice, 8)` (design D2, D4–D8).
 *
 * It sits directly under `extensions/jefferson/` because it reads `format.ts`, the registry and the
 * read, which no file under `components/` may (ADR 0009). It holds no state, no timer and no cache:
 * every frame binds its own instruments and drops them, and no Modifiers format holds `$timed`.
 */
import { instrumentBindings } from "./components/instruments/instrument-binding.ts";
import { OFFERED_OPTIONS } from "./components/instruments/instrument.ts";
import type { ReferenceHeading, ReferenceLine } from "./components/reference/reference-lines.ts";
import { MODIFIER_BAR_WIDTH, writeNumber } from "./components/reference/reference-sections.ts";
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

/** The bar's written text, its meaning, and the width it draws at (design D8). */
const BAR_WRITTEN = `$bar(${BAR_VARIABLE})`;
const BAR_MEANING = "Fills to the number's share";

/** The timed piece's seconds, its description, its written text and its meaning (design D8). */
const TIMED_EXAMPLE_SECONDS = 8;
const TIMED_DESCRIPTION = `shows ${TIMED_EXAMPLE_SECONDS}s, then hides`;
const TIMED_WRITTEN = `$timed(notice, ${TIMED_EXAMPLE_SECONDS})`;
const TIMED_MEANING = "Shows after each change";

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
 * The statement row: the number first and the model second, so a clip at the row's right edge takes
 * the end of the model id rather than the number. A released store names only the variables (D5).
 */
function statementOf(inputs: ReferenceInputs): string {
  if (inputs.sample.sampledAt === undefined) return `Examples: $${TOTAL_TOKENS}${STATEMENT_JOIN}$${MODEL}`;
  return `Examples: ${tokensPartOf(inputs)}${STATEMENT_JOIN}${modelPartOf(inputs)}`;
}

/**
 * The Modifiers section's content: one page with no sources, the statement in the tab strip's row,
 * and one table of five groups (design D1, D4–D8).
 */
export const modifiersPage: SectionBuilder = (inputs, _source) => {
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

  const lines: (ReferenceHeading | ReferenceLine)[] = [];
  const listed = listedModifiers();
  for (const kind of GROUP_ORDER) {
    lines.push({ kind: "heading", text: GROUP_HEADINGS[kind] });
    for (const one of listed.filter(entry => entry.kind === kind)) {
      const written = `|${one.name}`;
      const variable = EXAMPLE_VARIABLE[kind];
      lines.push({
        kind: "line",
        id: written,
        name: written,
        shownName: written,
        texts: [written, exampleAt(variable, `$${variable}${written}`, 0), one.meaning],
      });
    }
  }

  // The running theme's own answer, filtered the way the parse filters it and sorted by code unit, so
  // `|dim` stays under Text attributes, no background appears, and no theme's enumeration shows
  // (design D7). A throw here is pi's to report: the overlay catches nothing of its own.
  const modifierNames = new Set(listed.map(one => one.name));
  const colours = Object.keys(inputs.theme.colors)
    .filter(isForeground)
    .filter(name => !modifierNames.has(name))
    .sort();
  lines.push({ kind: "heading", text: "Colours" });
  for (const colour of colours) {
    const written = `|${colour}`;
    lines.push({
      kind: "line",
      id: written,
      name: written,
      shownName: written,
      texts: [inputs.theme.style(written, { fg: colour }), exampleAt(MODEL, `$${MODEL}${written}`, 0), ""],
    });
  }

  // The bar is the placed instrument's own draw at one fixed width; the timed piece is a description
  // built from constants, never bound and never resolved (design D8).
  lines.push({ kind: "heading", text: "Visuals" });
  lines.push({
    kind: "line",
    id: BAR_WRITTEN,
    name: BAR_WRITTEN,
    shownName: BAR_WRITTEN,
    texts: [BAR_WRITTEN, exampleAt(BAR_VARIABLE, BAR_WRITTEN, MODIFIER_BAR_WIDTH), BAR_MEANING],
  });
  lines.push({
    kind: "line",
    id: TIMED_WRITTEN,
    name: TIMED_WRITTEN,
    shownName: TIMED_WRITTEN,
    texts: [TIMED_WRITTEN, TIMED_DESCRIPTION, TIMED_MEANING],
  });

  return {
    sources: [],
    tab: { source: undefined, label: undefined, sentence: undefined, lead: statementOf(inputs), lines },
  };
};
