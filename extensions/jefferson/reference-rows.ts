/**
 * The Rows section's content for one frame: the answer to "why do I see that there, and where does it
 * come from?" — one heading per footer row, one line per instrument that row writes, each saying
 * whose it is or why it renders the blank instrument, what it draws now, and the format in force;
 * plus the source statement's two rows (design D5–D7, D9, D13).
 *
 * It sits directly under `extensions/jefferson/` because it reads the configuration read, the registry
 * and `format.ts`, which no file under `components/` may (ADR 0009).
 */
import { stripTerminalSequences } from "@earendil-works/pi-tui";

import type { ReferenceHeading, ReferenceLine } from "./components/reference/reference-lines.ts";
import { DRAWN_TEXT, NOT_DRAWN } from "./components/reference/reference-sections.ts";
import { homeRelative } from "./components/variables/path.ts";
import { UNREADABLE, type FileState, type Placement } from "./configuration.ts";
import { plainText } from "./format.ts";
import { placementOutcome } from "./placement.ts";
import type { ReferenceInputs, SectionBuilder } from "./reference-content.ts";

/** The word a footer row's heading carries before its number: `Row <N>`, counted from 1 (R1). */
const ROW_PREFIX = "Row ";

/** What stands between the statement's outcome and the path it names (design D13). */
const STATEMENT_JOIN = " · ";

/** What the statement says beneath the default row's own words wherever that row shows (D13). */
const DEFAULT_ROW_SENTENCE = "the default row draws";

/** Where the footer comes from, in the two rows the tab strip and the row beneath it draw (D13). */
interface Statement {
  readonly lead: string;
  readonly sentence: string | undefined;
}

/** What the statement's five states say, each in its own words, with the reason only for a rejection. */
function statementOf(file: FileState, path: string): Statement {
  const where = (words: string): string => `${words}${STATEMENT_JOIN}${path}`;
  switch (file.kind) {
    case "none": return { lead: where("no configuration file"), sentence: DEFAULT_ROW_SENTENCE };
    case "unreadable": return { lead: where(UNREADABLE), sentence: DEFAULT_ROW_SENTENCE };
    case "rejected": return { lead: where("rejected; the default row draws"), sentence: plainText(file.reason) ?? "" };
    case "accepted": return file.rows
      ? { lead: where("the configuration file"), sentence: undefined }
      : { lead: where("no rows; the default row draws"), sentence: undefined };
  }
}

/**
 * What an instrument draws, as plain text in the default foreground: the theme's own styling is
 * stripped first and the helper collapses whatever control character survived, in that order, because
 * the helper first would turn an escape into a space and expose the sequence's own bytes (design D5).
 */
function valueText(text: string): string {
  return plainText(stripTerminalSequences(text)) ?? "";
}

/** One placement's line: its name, whose it is, what it draws now, and its format (design D7). */
function lineOf(placement: Placement, inputs: ReferenceInputs, live: boolean): ReferenceLine {
  const outcome = placementOutcome(placement, inputs.configuration, inputs.registry);
  const holder = placement.holder;
  const shown = plainText(placement.written) ?? "";
  // A placement past its row's tenth has no holder: the footer draws nothing there, so no instrument
  // is asked, and the line says so with the read's own mark.
  if (holder === undefined) return {
    kind: "line", id: `${placement.row}:${placement.position}`, name: placement.written, shownName: shown,
    texts: [shown, plainText(outcome.text) ?? "", NOT_DRAWN, ""],
  };
  // No live sample reads no instrument at all: every value is blank, and a line the footer draws
  // still carries the top level's written format, which is configuration and not a reading.
  const draw = live ? holder.current.drawn(inputs.sample, DRAWN_TEXT, inputs.theme) : undefined;
  const draws = draw === undefined ? "" : valueText(draw.text);
  const format = outcome.kind !== "source" ? ""
    : plainText(draw === undefined ? holder.current.topLevelFormat : draw.format) ?? "";
  return {
    kind: "line", id: `${placement.row}:${placement.position}`, name: placement.written, shownName: shown,
    texts: [shown, plainText(outcome.text) ?? "", draws, format],
  };
}

/**
 * The Rows section's content: one page with no sources, the statement in its two rows, and a heading
 * per footer row above the lines that row writes, in the row's own order (design D6, D7, D13).
 */
export const rowsPage: SectionBuilder = (inputs, _source) => {
  const { configuration, sample } = inputs;
  const path = plainText(homeRelative(configuration.path, sample.home)) ?? "";
  const live = sample.sampledAt !== undefined;
  const lines: (ReferenceHeading | ReferenceLine)[] = [];
  for (const placement of configuration.placements) {
    // The placements come in row order, so a heading opens each row at its first instrument.
    if (placement.position === 1) lines.push({ kind: "heading", text: `${ROW_PREFIX}${placement.row}` });
    lines.push(lineOf(placement, inputs, live));
  }
  const statement = statementOf(configuration.file, path);
  return {
    sources: [],
    tab: { source: undefined, label: undefined, lead: statement.lead, sentence: statement.sentence, lines },
  };
};
