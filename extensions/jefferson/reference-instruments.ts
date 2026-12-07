/**
 * The Instruments section's content for one frame: one table per source — Jefferson's own set, the
 * file's own definitions, and each extension that registered an instrument this session — with the
 * name a row writes, where the footer places it, the default label its declaration gives and the
 * default format it draws with. It reads no sample and calls no instrument (design D5, D8, D14).
 *
 * It sits directly under `extensions/jefferson/` because it reads the registry and the read, which no
 * file under `components/` may (ADR 0009).
 */
import type {
  ReferenceCell, ReferenceSource, ReferenceTab, ReferenceTableLine,
} from "./components/reference/reference-lines.ts";
import {
  DRAWS_NOTHING, INSTRUMENTS_COLUMNS, NOT_DRAWN,
} from "./components/reference/reference-sections.ts";
import { OWN_EXTENSION } from "./components/variables/variable.ts";
import type { Definition, Placement } from "./configuration.ts";
import { plainText } from "./format.ts";
import { normalizeName, sourceLabel, type InstrumentSet } from "./registration.ts";
import type { SectionBuilder } from "./reference-content.ts";

/** The key the file's own tab is held by: it contains a dot, so no registration can take it (D14). */
const FILE_SOURCE = "jefferson.custom";

/** What the file's own tab is labelled, apart from its key, as a source's name is (design D14). */
const FILE_LABEL = "Configuration";

/** What stands where a value is absent: nothing at all, never a placeholder. */
const NOTHING = "";

/** The mark a placement the footer draws carries, and the one it does not (design D5). */
const DRAWN_MARK = "●";
const NOT_PLACED_MARK = "○";

/** What the `in your footer` column says when the footer places no instrument of this name. */
const NOT_PLACED = "not placed";

/** One source's tab with no lines: what a section that holds nothing still answers (design D1). */
function emptyTab(): ReferenceTab {
  return {
    source: OWN_EXTENSION,
    label: sourceLabel(OWN_EXTENSION),
    body: { kind: "table", columns: INSTRUMENTS_COLUMNS, sentence: undefined, entries: [] },
  };
}

/**
 * Where one instrument sits in the footer, by the full name the read matched it under: one drawn row
 * as `● row N`, several as `● rows 1, 3` in ascending order, and a name placed only past its row's
 * tenth as the read's own mark, because the footer draws nothing there (design D5).
 */
function placedOf(placements: readonly Placement[], full: string): ReferenceCell {
  const held = placements.filter(one => one.full === full);
  const drawn = [...new Set(held.filter(one => one.holder !== undefined).map(one => one.row))].sort((a, b) => a - b);
  if (drawn.length === 1) return { text: `${DRAWN_MARK} row ${drawn[0]}`, role: "placed" };
  if (drawn.length > 1) return { text: `${DRAWN_MARK} rows ${drawn.join(", ")}`, role: "placed" };
  if (held.length > 0) return { text: `${NOT_PLACED_MARK} ${NOT_DRAWN}`, role: "faint" };
  return { text: `${NOT_PLACED_MARK} ${NOT_PLACED}`, role: "faint" };
}

/** The default format's cell: the declaration's own text, or the mark for one that draws nothing. */
function formatCell(text: string): ReferenceCell {
  return text === NOTHING ? { text: DRAWS_NOTHING, role: "quieter" } : { text };
}

/**
 * One line per declaration a source lists, in registration order: the spelling a row writes is the
 * line's identity and its copy text, and the label and format are the declaration's own, drawn plain
 * because a provider wrote them (design D5, D9).
 */
function linesOfSet(set: InstrumentSet, placements: readonly Placement[]): readonly ReferenceTableLine[] {
  return set.instruments.map(one => {
    const shown = plainText(one.spelling) ?? NOTHING;
    const format = plainText(one.declaration.defaultFormat) ?? NOTHING;
    return {
      kind: "line" as const,
      id: one.spelling,
      name: one.spelling,
      shownName: shown,
      cells: [
        { text: shown },
        placedOf(placements, normalizeName(one.spelling)),
        { text: plainText(one.declaration.defaultLabel) ?? NOTHING, role: "meaning" },
        formatCell(format),
      ],
    };
  });
}

/** The file's own tab's lines: each definition's bare key, no label, and the format as written. */
function definitionLines(
  definitions: readonly Definition[], placements: readonly Placement[],
): readonly ReferenceTableLine[] {
  return definitions.map(definition => {
    const shown = plainText(definition.key) ?? NOTHING;
    const format = plainText(definition.format) ?? NOTHING;
    return {
      kind: "line" as const,
      id: definition.key,
      name: definition.key,
      shownName: shown,
      cells: [
        { text: shown },
        placedOf(placements, definition.name),
        { text: NOTHING, role: "meaning" },
        formatCell(format),
      ],
    };
  });
}

/**
 * The Instruments section's content: Jefferson's own set first, then the file's own definitions, then
 * every other set in `instrumentSets()` order, and the requested tab or Jefferson's (design D8, D14).
 */
export const instrumentsTab: SectionBuilder = (inputs, source) => {
  const sets = inputs.registry.instrumentSets();
  const jefferson = sets.find(set => set.extension === OWN_EXTENSION);
  const definitions = inputs.configuration.definitions;
  const placements = inputs.configuration.placements;
  // Each source carries its own lines, so the chosen tab reads the lines it was built with rather
  // than finding its source again (design D8, D14).
  const tabs: { readonly source: ReferenceSource; readonly lines: () => readonly ReferenceTableLine[] }[] = [];
  if (jefferson !== undefined) {
    tabs.push({
      source: { name: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION) },
      lines: () => linesOfSet(jefferson, placements),
    });
  }
  if (definitions.length > 0) {
    tabs.push({
      source: { name: FILE_SOURCE, label: FILE_LABEL },
      lines: () => definitionLines(definitions, placements),
    });
  }
  for (const set of sets) {
    if (set.extension === OWN_EXTENSION) continue;
    tabs.push({
      source: { name: set.extension, label: sourceLabel(set.extension) },
      lines: () => linesOfSet(set, placements),
    });
  }
  const sources = tabs.map(tab => tab.source);
  const wanted = tabs.find(tab => tab.source.name === source)
    ?? tabs.find(tab => tab.source.name === OWN_EXTENSION);
  if (wanted === undefined) return { sources, tab: emptyTab() };
  // No `sentence` is set on any Instruments tab: the tab strip's row draws the sources' labels, and
  // the label already names the source the table came from (design D14).
  return {
    sources,
    tab: {
      source: wanted.source.name,
      label: wanted.source.label,
      body: {
        kind: "table", columns: INSTRUMENTS_COLUMNS, sentence: undefined, entries: wanted.lines(),
      },
    },
  };
};
