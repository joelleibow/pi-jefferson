/**
 * The Variables section's content for one frame: the source list, and the visible source's table,
 * built from one sample and the registry's variable sets. Pure — the sample and the sets arrive as
 * values — so the view holds no store, expires no reading and keeps no line between frames (D1, D9).
 *
 * It sits directly under `extensions/jefferson/` because it reads `format.ts` and the registry, which
 * no file under `components/` may (ADR 0009).
 */
import { containVariable } from "./components/instruments/instrument-binding.ts";
import type { GroupColour } from "./components/reference/palette.ts";
import { colourFor } from "./components/reference/palette.ts";
import type {
  ReferenceCell, ReferenceHeading, ReferenceSource, ReferenceTab, ReferenceTableLine, TextRun,
} from "./components/reference/reference-lines.ts";
import { VARIABLES_COLUMNS, writeNumber } from "./components/reference/reference-sections.ts";
import { OWN_EXTENSION, variableKey, type InternalVariable } from "./components/variables/variable.ts";
import { HEADINGS } from "./components/variables/headings.ts";
import type { Readings } from "./data/session-data-store.ts";
import type { Fault } from "./faults.ts";
import { composeSelected, numberOf, parsePlain, plainText, type FormatSegment } from "./format.ts";
import type { ComposedSet } from "./instrument-contract.ts";
import { sourceLabel, type VariableSet } from "./registration.ts";
import type { SectionBuilder } from "./reference-content.ts";

/** What the view writes where a value is unknown: nothing at all, never a placeholder. */
const NOTHING = "";

/**
 * The painting colour each of Jefferson's own eight groups takes, keyed by the heading record so the
 * compiler refuses a heading left out. A provider's group is never looked up here, so an extension
 * that calls a group `Cost` takes its own hashed colour and never Jefferson's pink (design D2).
 */
const HEADING_COLOURS: Readonly<Record<keyof typeof HEADINGS, GroupColour>> = {
  model: "sun",
  context: "sea",
  messages: "teal",
  tokensThisSession: "sand",
  tokensLastTurn: "gold",
  cost: "pink",
  workspace: "magenta",
  status: "purple",
};

/** Jefferson's own headings, reversed: the title it draws back to the colour it is painted in. */
const OWN_COLOURS: ReadonlyMap<string, GroupColour> = new Map(
  (Object.keys(HEADINGS) as Array<keyof typeof HEADINGS>).map(key => [HEADINGS[key], HEADING_COLOURS[key]]),
);

/** One variable's raw answers, before Jefferson's own work touches them (design D8). */
interface Reading {
  readonly text: string | undefined;
  readonly forms: Readonly<Record<string, string | undefined>>;
  readonly number: number | undefined;
}

/** One variable's lines, and the heading the declaration gave them. */
interface Grouped {
  readonly group: string | undefined;
  readonly lines: readonly ReferenceTableLine[];
}

/**
 * The Variables section's content: every source holding a variable, Jefferson's first as its payload
 * registers first, and the requested tab — Jefferson's when the request names no source the registry
 * holds, in this same one call (design D1, D8, D10).
 */
export const variablesTab: SectionBuilder = (inputs, source) => {
  // A source with nothing to show has no tab: an extension whose registration carried only
  // instruments keeps an empty set, exactly as the report it replaces filtered them.
  const shown = inputs.registry.variableSets().filter(set => Object.keys(set.variables).length > 0);
  const sources: ReferenceSource[] = shown.map(set => ({ name: set.extension, label: sourceLabel(set.extension) }));
  const visible = shown.find(set => set.extension === source)
    ?? shown.find(set => set.extension === OWN_EXTENSION);
  if (visible === undefined) {
    // Nothing has registered: a tab with no lines is still Jefferson's, so the view never draws an
    // empty frame. In pi Jefferson's own payload always registers first.
    return {
      sources,
      tab: {
        source: OWN_EXTENSION,
        label: sourceLabel(OWN_EXTENSION),
        body: { kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined, entries: [] },
      },
    };
  }
  return { sources, tab: tabOf(visible, inputs.sample, inputs.record) };
};

/**
 * The one sentence an extension's tab opens with, as painted runs: the star and the prose in their
 * roles, the extension's name bright and bold, and the way to write a name in the painting's sand
 * (design D3).
 */
function sentenceOf(extension: string): readonly TextRun[] {
  return [
    { text: "✦", role: "gold" },
    { text: " from your extension ", role: "meaning" },
    { text: extension, role: "star", bold: true },
    { text: " · write them as ", role: "meaning" },
    { text: `$${extension}.‹variable›`, role: "sand" },
  ];
}

/** The colour a group's heading is painted in: Jefferson's own by heading, anyone else's by hash. */
function colourOf(extension: string, group: string): GroupColour {
  return extension === OWN_EXTENSION ? OWN_COLOURS.get(group) ?? colourFor(group) : colourFor(group);
}

/** One source's tab: its label, its sentence, and its lines gathered under their headings. */
function tabOf(set: VariableSet, sample: Readings, record: (fault: Fault) => void): ReferenceTab {
  const grouped: Grouped[] = Object.entries(set.variables).map(([name, variable]) => ({
    group: plainText(variable.group),
    lines: linesOf(set.extension, name, variable, sample, record),
  }));
  const entries: (ReferenceHeading | ReferenceTableLine)[] = [];
  // Ungrouped variables come first, in registration order, under no heading: a line with no heading
  // drawn below one would read as that heading's member (D9).
  for (const entry of grouped) {
    if (entry.group === undefined) entries.push(...entry.lines);
  }
  const gathered = new Map<string, ReferenceTableLine[]>();
  for (const entry of grouped) {
    if (entry.group === undefined) continue;
    const held = gathered.get(entry.group);
    if (held === undefined) gathered.set(entry.group, [...entry.lines]);
    else held.push(...entry.lines);
  }
  for (const [heading, members] of gathered) {
    entries.push({ kind: "heading", text: heading, colour: colourOf(set.extension, heading) }, ...members);
  }
  return {
    source: set.extension,
    label: sourceLabel(set.extension),
    body: {
      kind: "table",
      columns: VARIABLES_COLUMNS,
      sentence: set.extension === OWN_EXTENSION ? undefined : sentenceOf(set.extension),
      entries,
    },
  };
}

/**
 * One variable's lines: its own, then one per form it declares in declaration order. A provider's
 * whole reading runs inside one containment, so an escape from its code blanks this variable and
 * leaves every other line drawing (design D8).
 */
function linesOf(
  extension: string,
  name: string,
  variable: InternalVariable,
  sample: Readings,
  record: (fault: Fault) => void,
): ReferenceTableLine[] {
  // Jefferson's own work on the registration's strings happens before the read: a composed
  // variable's kind texts were parsed at the vet, and parsing them again here must never be
  // recorded as a provider's throw.
  const composedPlain = variable.composed === undefined ? undefined : plainTexts(variable.composed);
  const absent: Reading = {
    text: undefined,
    forms: Object.fromEntries(Object.keys(variable.forms ?? {}).map(form => [form, undefined])),
    number: undefined,
  };
  // A released store reads no instant, so the builder reads no variable at all: every line takes
  // its absent answers, no provider function is called, and nothing is recorded (design D8).
  const live = sample.sampledAt !== undefined;
  const read = (): Reading => readVariable(variable, composedPlain, sample);
  const reading = !live ? absent
    : extension === OWN_EXTENSION ? read()
    : containVariable(extension, name, record, read, absent);

  const key = `$${variableKey(extension, name)}`;
  const number = writeNumber(reading.number);
  const lines: ReferenceTableLine[] = [{
    kind: "line",
    // The copy text is unique within a tab, so the highlight is held by it (design D9).
    id: key,
    name: key,
    shownName: plainText(key) ?? NOTHING,
    cells: cellsOf(key, plainText(reading.text) ?? NOTHING, number, plainText(variable.meaning) ?? NOTHING),
  }];
  for (const [form, value] of Object.entries(reading.forms)) {
    // A form's copy text is its name as a format writes it, and its indent belongs to the column
    // alone; the contract carries one meaning per variable, so a form's meaning is blank. The form's
    // own name takes the meaning role, so it reads as a member of the variable above it (D3, D5).
    const written = `${key}|${form}`;
    lines.push({
      kind: "line",
      id: written,
      name: written,
      shownName: plainText(written) ?? NOTHING,
      cells: [
        { text: `  ${written}`, role: "meaning" },
        { text: plainText(value) ?? NOTHING },
        { text: number },
        { text: NOTHING },
      ],
    });
  }
  return lines;
}

/** One variable's four cells, each taking its column's role: only a form overrides one (design D5). */
function cellsOf(name: string, shows: string, number: string, meaning: string): ReferenceCell[] {
  return [{ text: name }, { text: shows }, { text: number }, { text: meaning }];
}

/** What one variable's members answer now: its text, each form's, and the number a modifier reads. */
function readVariable(
  variable: InternalVariable,
  composedPlain: Readonly<Record<string, FormatSegment[]>> | undefined,
  sample: Readings,
): Reading {
  const composed = variable.composed;
  const text = composed === undefined
    ? variable.text?.(sample)
    : composeSelected(composed, composedPlain ?? {}, sample);
  const forms = Object.fromEntries(Object.entries(variable.forms ?? {}).map(([form, read]) => [form, read(sample)]));
  return { text, forms, number: numberOf(variable, sample) };
}

/** A composed variable's kind texts as segments: what the set's own values may be composed into. */
function plainTexts(composed: ComposedSet<Readings>): Readonly<Record<string, FormatSegment[]>> {
  const names = Object.keys(composed.values);
  return Object.fromEntries(Object.entries(composed.formats).map(([kind, text]) => [kind, parsePlain(names, kind, text)]));
}
