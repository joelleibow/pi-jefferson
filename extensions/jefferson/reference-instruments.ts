/**
 * The Instruments section's content for one frame: one table per source — Jefferson's own set, the
 * file's own definitions, and each extension that registered an instrument this session — with the
 * name a row writes, the default label its declaration gives and the default format it draws with.
 * It reads no sample and calls no instrument (design D8, D14).
 *
 * It sits directly under `extensions/jefferson/` because it reads the registry and the read, which no
 * file under `components/` may (ADR 0009).
 */
import type {
  ReferenceLine, ReferenceSource, ReferenceTab,
} from "./components/reference/reference-lines.ts";
import { OWN_EXTENSION } from "./components/variables/variable.ts";
import type { Definition } from "./configuration.ts";
import { plainText } from "./format.ts";
import { sourceLabel, type InstrumentSet } from "./registration.ts";
import type { SectionBuilder } from "./reference-content.ts";

/** The key the file's own tab is held by: it contains a dot, so no registration can take it (D14). */
const FILE_SOURCE = "jefferson.custom";

/** What the file's own tab is labelled, apart from its key, as a source's name is (design D14). */
const FILE_LABEL = "Configuration";

/** What stands where a value is absent: nothing at all, never a placeholder. */
const NOTHING = "";

/** One source's tab with no lines: what a section that holds nothing still answers (design D1). */
function emptyTab(): ReferenceTab {
  return {
    source: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION), sentence: undefined, lead: undefined, lines: [],
  };
}

/**
 * One line per declaration a source lists, in registration order: the spelling a row writes is the
 * line's identity and its copy text, and the label and format are the declaration's own, drawn plain
 * because a provider wrote them (design D8, D9).
 */
function linesOfSet(set: InstrumentSet): readonly ReferenceLine[] {
  return set.instruments.map(one => {
    const shown = plainText(one.spelling) ?? NOTHING;
    return {
      kind: "line" as const,
      id: one.spelling,
      name: one.spelling,
      shownName: shown,
      texts: [shown, plainText(one.declaration.defaultLabel) ?? NOTHING, plainText(one.declaration.defaultFormat) ?? NOTHING],
    };
  });
}

/** The file's own tab's lines: each definition's bare key, no label, and the format as written. */
function definitionLines(definitions: readonly Definition[]): readonly ReferenceLine[] {
  return definitions.map(definition => {
    const shown = plainText(definition.key) ?? NOTHING;
    return {
      kind: "line" as const,
      id: definition.key,
      name: definition.key,
      shownName: shown,
      texts: [shown, NOTHING, plainText(definition.format) ?? NOTHING],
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
  // Each source carries its own lines, so the chosen tab reads the lines it was built with rather
  // than finding its source again (design D8, D14).
  const tabs: { readonly source: ReferenceSource; readonly lines: () => readonly ReferenceLine[] }[] = [];
  if (jefferson !== undefined) {
    tabs.push({
      source: { name: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION) },
      lines: () => linesOfSet(jefferson),
    });
  }
  if (definitions.length > 0) {
    tabs.push({ source: { name: FILE_SOURCE, label: FILE_LABEL }, lines: () => definitionLines(definitions) });
  }
  for (const set of sets) {
    if (set.extension === OWN_EXTENSION) continue;
    tabs.push({ source: { name: set.extension, label: sourceLabel(set.extension) }, lines: () => linesOfSet(set) });
  }
  const sources = tabs.map(tab => tab.source);
  const wanted = tabs.find(tab => tab.source.name === source)
    ?? tabs.find(tab => tab.source.name === OWN_EXTENSION);
  if (wanted === undefined) return { sources, tab: emptyTab() };
  // Neither `lead` nor `sentence` is set on any Instruments tab: the tab strip's row draws the
  // sources' labels, and the label already names the source the table came from (design D14).
  return {
    sources,
    tab: {
      source: wanted.source.name, label: wanted.source.label, sentence: undefined, lead: undefined,
      lines: wanted.lines(),
    },
  };
};
