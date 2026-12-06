/**
 * The Rows section's content for one frame: the answer to "why do I see that there, and where does it
 * come from?" — the footer as it renders, row by row, with every placement the footer draws pointed at
 * and described by a card, and the source statement under the card (design D4, D7).
 *
 * The picture is built through the footer's own row layout at the width the frame leaves it, with a
 * reader that asks `drawn`, which expires nothing and arms nothing: the overlay keeps no store and no
 * cache, and the footer's own timers are left alone (design D4, D7).
 *
 * It sits directly under `extensions/jefferson/` because it reads the configuration read, the registry
 * and `format.ts`, which no file under `components/` may (ADR 0009).
 */
import { visibleWidth } from "@earendil-works/pi-tui";

import type { DrawnInstrument } from "./components/instruments/instrument-binding.ts";
import type { GroupColour } from "./components/reference/palette.ts";
import { colourFor } from "./components/reference/palette.ts";
import type {
  ReferenceCardField, ReferencePictureBody, ReferencePictureItem, ReferencePictureRow,
  ReferencePictureStatement,
} from "./components/reference/reference-lines.ts";
import {
  CARD_FIELD_ROW_CAP, DRAWS_NOTHING, NOT_DRAWN, pictureWidthOf,
} from "./components/reference/reference-sections.ts";
import { renderFooterPicture, type CellText } from "./components/row/row-renderer.ts";
import { homeRelative } from "./components/variables/path.ts";
import { UNREADABLE, type FileState, type Placement } from "./configuration.ts";
import { plainText } from "./format.ts";
import { placementOutcome } from "./placement.ts";
import type { ReferenceInputs, SectionBuilder } from "./reference-content.ts";

/** The caption above the picture: what the reader is looking at (design D7). */
const CAPTION = "this is your footer, just as it sits under the editor";

/** What a row's label says before its number: `row N`, counted from 1 (design D7). */
const ROW_PREFIX = "row ";

/** The narrowest a row's label column is, which is `row ` plus a digit and its gap (design D7). */
const LABEL_FLOOR = 5;

/** What stands between the statement's outcome and the path, and the one space `read from` takes. */
const STATEMENT_JOIN = " · ";
const STATEMENT_SPACE = " ";

/** What the statement says beneath the default row's own words wherever that row shows (D7). */
const DEFAULT_ROW_SENTENCE = "the default row draws";

/** The words the statement leads with when the footer comes from an accepted file (design D7). */
const READ_FROM = "read from";

/** What a placement's `where` says about the side its row put it on (design D4). */
const SIDES = { left: "on the left", right: "on the right", center: "in the center" } as const;

/** The card's field keys, written once (design D7). */
const FROM_KEY = "from";
const WHERE_KEY = "where";
const DRAWS_KEY = "draws";
const FORMAT_KEY = "format";

/** Why a placement the footer does not draw draws nothing, in the read's own words (design D7). */
const PAST_TENTH = `${NOT_DRAWN} (past the tenth)`;
const NO_COLUMNS = `${NOT_DRAWN} (no columns left in this row)`;

/** Where the footer comes from, in the five states the statement draws (design D7). */
function statementOf(file: FileState, path: string): ReferencePictureStatement {
  switch (file.kind) {
    case "none":
      return {
        label: "no configuration file", separator: STATEMENT_JOIN, path, detail: DEFAULT_ROW_SENTENCE, italicLabel: false,
      };
    case "unreadable":
      return {
        label: UNREADABLE, separator: STATEMENT_JOIN, path, detail: DEFAULT_ROW_SENTENCE, italicLabel: false,
      };
    case "rejected":
      return {
        label: `rejected; ${DEFAULT_ROW_SENTENCE}`,
        separator: STATEMENT_JOIN,
        path,
        detail: plainText(file.reason) ?? "",
        italicLabel: false,
      };
    case "accepted":
      return file.rows
        ? { label: READ_FROM, separator: STATEMENT_SPACE, path, italicLabel: true }
        : {
          label: `no rows; ${DEFAULT_ROW_SENTENCE}`, separator: STATEMENT_JOIN, path, italicLabel: false,
        };
  }
}

/**
 * The picture's reader: the instrument's own draw on a live sample, which hands the store no instant,
 * and nothing at all on a released one — because a released store reads no value, and asking a
 * provider's instrument would run its code for a value the overlay must not show (design D7).
 */
const reader: CellText<DrawnInstrument> = (instrument, readings, width, theme) =>
  readings.sampledAt === undefined ? "" : instrument.drawn(readings, width, theme).text;

/** One placement's card: whose it is, where it sits, why it draws nothing, and its format (design D7). */
function fieldsOf(
  placement: Placement,
  inputs: ReferenceInputs,
  squeezed: boolean,
): readonly ReferenceCardField[] {
  const outcome = placementOutcome(placement, inputs.configuration, inputs.registry);
  const fields: ReferenceCardField[] = [{
    label: FROM_KEY, text: plainText(outcome.text) ?? "", role: "star", rowCap: CARD_FIELD_ROW_CAP,
  }, {
    label: WHERE_KEY,
    text: `${ROW_PREFIX}${placement.row}, ${SIDES[placement.align]}`,
    role: "meaning",
    rowCap: 1,
  }];
  // A placement the footer draws but cannot fit, and one past its row's tenth, both draw nothing:
  // the card says which, because the two are fixed differently (design D7).
  if (placement.holder === undefined) {
    fields.push({ label: DRAWS_KEY, text: PAST_TENTH, role: "meaning", rowCap: 1 });
  } else if (squeezed) {
    fields.push({ label: DRAWS_KEY, text: NO_COLUMNS, role: "meaning", rowCap: 1 });
  }
  // Only an instrument a source answers carries a format: a refused, pending or unknown name renders
  // the blank instrument, whose format is not the name's, and a placement past the tenth has none.
  if (placement.holder !== undefined && outcome.kind === "source") {
    const drawn = inputs.sample.sampledAt === undefined
      ? placement.holder.current.topLevelFormat
      : placement.holder.current.drawn(inputs.sample, 0, inputs.theme).format;
    const text = plainText(drawn) ?? "";
    fields.push({
      label: FORMAT_KEY,
      text: text === "" ? DRAWS_NOTHING : text,
      role: "shows",
      rowCap: CARD_FIELD_ROW_CAP,
    });
  }
  return fields;
}

/**
 * The Rows section's content: one page with no sources, the footer's picture at the width the frame
 * leaves it, one item per placement in row and written order, and the statement under the card
 * (design D4, D7).
 */
export const rowsPage: SectionBuilder = (inputs, _source, width) => {
  const { configuration, sample } = inputs;
  const path = plainText(homeRelative(configuration.path, sample.home)) ?? "";
  const rowGap = configuration.rowGap;
  const maxRow = configuration.placements.reduce((most, one) => Math.max(most, one.row), 1);
  const labelWidth = Math.max(LABEL_FLOOR, visibleWidth(`${ROW_PREFIX}${maxRow}`)) + 1;
  const pictureWidth = pictureWidthOf(width, labelWidth);
  const picture = renderFooterPicture(
    configuration.rows, sample, inputs.theme, rowGap, pictureWidth, reader,
  );
  const pictureLines: ReferencePictureRow[] = picture.lines.map((text, at) => {
    const row = at % (1 + rowGap) === 0 ? at / (1 + rowGap) + 1 : undefined;
    return row === undefined ? { text } : { label: `${ROW_PREFIX}${row}`, text };
  });
  const items: ReferencePictureItem[] = configuration.placements.map(placement => {
    const found = placement.holder === undefined
      ? undefined
      : picture.anchors.find(anchor => anchor.holder === placement.holder);
    const squeezed = placement.holder !== undefined && picture.squeezed.has(placement.holder);
    const shown = plainText(placement.written) ?? "";
    const cardColour: GroupColour = colourFor(placement.full);
    return {
      id: `${placement.row}:${placement.position}`,
      name: placement.written,
      shownName: shown,
      lineIndex: (placement.row - 1) * (1 + rowGap),
      anchor: found === undefined ? undefined : { start: found.start, width: found.width },
      squeezed,
      cardTitle: shown,
      cardColour,
      fields: fieldsOf(placement, inputs, squeezed),
    };
  });
  const body: ReferencePictureBody = {
    kind: "picture",
    caption: CAPTION,
    pictureWidth,
    labelWidth,
    pictureLines,
    items,
    statement: statementOf(configuration.file, path),
  };
  return { sources: [], tab: { source: undefined, label: undefined, body } };
};
