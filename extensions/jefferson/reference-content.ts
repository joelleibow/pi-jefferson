/**
 * One frame's content for the `/jefferson` reference: the source list, and the visible source's
 * lines, built from one sample and the registry. Pure — the sample and the sets arrive as values —
 * so the view holds no store, expires no reading and keeps no line between frames (design D8, D9).
 *
 * It sits directly under `extensions/jefferson/` because it is the reference's per-frame flow: it
 * reads `format.ts` and the registry, which no file under `components/` may (ADR 0009).
 */
import { containVariable } from "./components/instruments/instrument-binding.ts";
import type {
  ReferenceContent, ReferenceHeading, ReferenceLine, ReferenceSource, ReferenceTab,
} from "./components/reference/reference-lines.ts";
import { OWN_EXTENSION, variableKey, type InternalVariable } from "./components/variables/variable.ts";
import type { Readings } from "./data/session-data-store.ts";
import type { Fault } from "./faults.ts";
import { collapse, composeSelected, numberOf, parsePlain, type FormatSegment } from "./format.ts";
import type { ComposedSet } from "./instrument-contract.ts";
import type { VariableSet } from "./registration.ts";

/** Jefferson's tab's label: the one extension whose tab is not headed by its registered name (R7). */
const JEFFERSON_LABEL = "Jefferson";

/** What the view writes where a value is unknown: nothing at all, never a placeholder. */
const NOTHING = "";

/** One variable's raw answers, before Jefferson's own work touches them (design D8). */
interface Reading {
  readonly text: string | undefined;
  readonly forms: Readonly<Record<string, string | undefined>>;
  readonly number: number | undefined;
}

/** One variable's lines, and the heading the declaration gave them. */
interface Grouped {
  readonly group: string | undefined;
  readonly lines: readonly ReferenceLine[];
}

/**
 * The reference's content for one frame: every source holding a variable, Jefferson's first as its
 * payload registers first, and the requested tab — Jefferson's when the request names no source the
 * registry holds, in this same one call (design D8, D10).
 */
export function referenceContent(
  sample: Readings,
  sets: readonly VariableSet[],
  source: string | undefined,
  record: (fault: Fault) => void,
): ReferenceContent {
  // A source with nothing to show has no tab: an extension whose registration carried only
  // instruments keeps an empty set, exactly as the report it replaces filtered them.
  const shown = sets.filter(set => Object.keys(set.variables).length > 0);
  const sources: ReferenceSource[] = shown.map(set => ({ name: set.extension, label: labelOf(set.extension) }));
  const visible = shown.find(set => set.extension === source)
    ?? shown.find(set => set.extension === OWN_EXTENSION)
    ?? shown[0];
  if (visible === undefined) {
    // Nothing has registered: a tab with no lines is still Jefferson's, so the view never draws an
    // empty frame. In pi Jefferson's own payload always registers first.
    return { sources, tab: { source: OWN_EXTENSION, label: JEFFERSON_LABEL, sentence: undefined, lines: [] } };
  }
  return { sources, tab: tabOf(visible, sample, record) };
}

/** What the tab strip calls a source: Jefferson's own label, or the registered name (R7). */
function labelOf(extension: string): string {
  return extension === OWN_EXTENSION ? JEFFERSON_LABEL : extension;
}

/** The one sentence an extension's tab opens with, saying how a name is written before where it is
 * from, so a clipped sentence keeps `$<name>.<variable>` (R7; design D10). */
function sentenceOf(extension: string): string | undefined {
  return extension === OWN_EXTENSION
    ? undefined
    : `Write them as $${extension}.<variable>, from your extension "${extension}".`;
}

/** One source's tab: its label, its sentence, and its lines gathered under their headings. */
function tabOf(set: VariableSet, sample: Readings, record: (fault: Fault) => void): ReferenceTab {
  const grouped: Grouped[] = Object.entries(set.variables).map(([name, variable]) => ({
    group: plainText(variable.group),
    lines: linesOf(set.extension, name, variable, sample, record),
  }));
  const lines: (ReferenceHeading | ReferenceLine)[] = [];
  // Ungrouped variables come first, in registration order, under no heading: a line with no heading
  // drawn below one would read as that heading's member (D9).
  for (const entry of grouped) {
    if (entry.group === undefined) lines.push(...entry.lines);
  }
  const gathered = new Map<string, ReferenceLine[]>();
  for (const entry of grouped) {
    if (entry.group === undefined) continue;
    const held = gathered.get(entry.group);
    if (held === undefined) gathered.set(entry.group, [...entry.lines]);
    else held.push(...entry.lines);
  }
  for (const [heading, members] of gathered) lines.push({ kind: "heading", text: heading }, ...members);
  return { source: set.extension, label: labelOf(set.extension), sentence: sentenceOf(set.extension), lines };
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
): ReferenceLine[] {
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
  const lines: ReferenceLine[] = [{
    kind: "line",
    name: key,
    variable: key,
    shows: plainText(reading.text) ?? NOTHING,
    number,
    meaning: plainText(variable.meaning) ?? NOTHING,
  }];
  for (const [form, value] of Object.entries(reading.forms)) {
    // A form's copy text is its name as a format writes it, and its indent belongs to the column
    // alone; the contract carries one meaning per variable, so a form's `Meaning` is blank (D8).
    const written = `${key}|${form}`;
    lines.push({
      kind: "line",
      name: written,
      variable: `  ${written}`,
      shows: plainText(value) ?? NOTHING,
      number,
      meaning: NOTHING,
    });
  }
  return lines;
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

/**
 * Provider text at the trust edge: one line, its control characters collapsed to spaces and its
 * edges trimmed, and absent when nothing is left. Never a string a terminal would interpret (D9).
 */
function plainText(text: string | undefined): string | undefined {
  if (text === undefined) return undefined;
  const collapsed = collapse(text).trim();
  return collapsed === "" ? undefined : collapsed;
}

/**
 * The `Number` column's writing, and the one home of it: six decimals of rounding on the fraction
 * alone, so an integer stays exact and a large non-integer never becomes a different integer. No
 * `Intl`, so the pinned strings are the same on Node 22 and Node 26 (design D5).
 */
function writeNumber(number: number | undefined): string {
  if (number === undefined) return NOTHING;
  const fixed = number.toFixed(6);
  // A string holding an `e` is `String`'s own writing of 10^21 and above: stripping its zeros would
  // eat the exponent's last one and change the number.
  const written = fixed.includes(".") && !fixed.includes("e") ? fixed.replace(/\.?0+$/, "") : fixed;
  return written === "-0" ? "0" : written;
}
