/**
 * The footer's picture: one stateless call that renders the footer's own rows at a width and reports
 * where each cell's text landed and which cells the host gave no columns. It shares the footer's
 * tree, so its lines are the footer's own byte for byte, and it reads each cell through the reader it
 * is handed, so it never touches the store (design D4).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { sliceByColumn, stripTerminalSequences, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

import type { Cell, Row } from "../extensions/jefferson/components/row/row.ts";
import type { Instrument } from "../extensions/jefferson/components/instruments/instrument.ts";
import {
  createFooter, renderFooterPicture, type CellText,
} from "../extensions/jefferson/components/row/row-renderer.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { fakeTheme } from "./fake-theme.ts";

/** Every instant a store created at 0 holds: these fixtures read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

/** The readings a geometry fixture's instrument ignores: these cases are about columns, not data. */
const readings: Readings = {
  provider: undefined, model: undefined, thinkingLevel: undefined, cwd: undefined, home: undefined,
  branch: undefined, sessionName: undefined, statuses: undefined, contextUsage: undefined, totals: undefined,
  latestResponseUsage: undefined,
  messageCounts: undefined,
  cacheRebilling: undefined,
  instants: zeroInstants, sampledAt: 0,
};

/** An instrument that draws one fixed text, at any width, and fills no columns. */
function plain(text: string): Instrument {
  return { fills: () => false, render: () => text };
}

/** A row of cells drawing one text each, aligned left unless the case says otherwise. */
function rowOf(texts: readonly string[], align: Cell["align"] = "left", distribution: Row["distribution"] = "content"): Row {
  return { distribution, cells: texts.map(text => ({ holder: { current: plain(text) }, align })) };
}

/** The reader the picture is given: the cell's own render, as the footer would read it. */
const reader: CellText = (instrument, sample, width, theme) => instrument.render(sample, width, theme);

/** A visible line: the host's framing removed, so a case compares what a reader sees. */
function visible(line: string): string {
  return stripTerminalSequences(line);
}

test("redgreen look-B1 the picture's lines are the footer's own, at 78, 100 and 140", () => {
  // The picture shares the footer's tree, so it draws the footer's lines and nothing else: a footer
  // that later changes shape changes both together (design D4).
  const rows = [
    rowOf(["a", "bb", "ccc"]),
    rowOf(["left", "right"], "right", "equal"),
    rowOf(["x".repeat(40)]),
  ];
  for (const rowGap of [0, 1]) {
    const footer = createFooter(rows, () => readings, fakeTheme(), rowGap);
    for (const width of [78, 100, 140]) {
      const before = footer.render(width);
      const picture = renderFooterPicture(rows, readings, fakeTheme(), rowGap, width, reader);
      assert.deepEqual([...picture.lines], before, `the picture is the footer at ${width}, gap ${rowGap}`);
      assert.deepEqual([...footer.render(width)], before, "and the footer still renders its own lines");
    }
  }
});

test("redgreen look-B2 an anchor is exactly the columns its instrument's own text takes", () => {
  // An anchor is the cell's own clipped text: not the slot the host gave it, and not the pad its
  // alignment added, because the reference points at the text and not at the space around it.
  const rowGap = 1;
  const rows = [rowOf(["alpha", "beta"], "left", "equal"), rowOf(["gamma"], "right", "equal")];
  const width = 40;
  const picture = renderFooterPicture(rows, readings, fakeTheme(), rowGap, width, reader);
  assert.equal(picture.anchors.length, 3);
  for (const anchor of picture.anchors) {
    const placement = rows.flatMap((row, index) => row.cells.map(cell => ({ row, index, cell })))
      .find(one => one.cell.holder === anchor.holder)!;
    assert.equal(anchor.line, placement.index * (1 + rowGap), "the row's first line");
    const slice = sliceByColumn(picture.lines[anchor.line]!, anchor.start, anchor.width);
    assert.equal(visibleWidth(slice), anchor.width, "the slice is exactly the anchor's columns");
    const drawn = placement.cell.holder.current.render(readings, anchor.width, fakeTheme());
    assert.equal(visible(slice), visible(truncateToWidth(drawn, anchor.width)),
      "the slice is the cell's own text clipped, not the padded slot");
  }
  // A right-aligned cell's text ends at the row's right edge, so its pad sits before the anchor.
  const right = picture.anchors.find(anchor => anchor.holder === rows[1]!.cells[0]!.holder)!;
  assert.equal(right.start + right.width, width, "the right-aligned text ends at the row's edge");
  // The allocations tile each row's width, which is what makes the walk from `start` sound.
  const first = picture.anchors.filter(anchor => anchor.line === 0);
  assert.equal(first.length, 2);
});

test("redgreen look-B3 a cell the host gave no columns reports no anchor and is squeezed; past the tenth reports neither", () => {
  // A host that gives a cell no columns draws none of its text, so the picture reports the squeeze
  // rather than an anchor in a column that is not there (design D4).
  const wide = rowOf(["o".repeat(200)]);
  const squeezed = rowOf(["ok"]);
  const rows: Row[] = [{
    distribution: "content",
    cells: [...squeezed.cells, ...wide.cells],
  }];
  const picture = renderFooterPicture(rows, readings, fakeTheme(), 0, 20, reader);
  assert.equal(picture.anchors.length, 1, "only the wide cell kept columns");
  assert.ok(picture.squeezed.has(squeezed.cells[0]!.holder), "the narrow cell is reported squeezed");
  assert.equal(picture.anchors[0]!.holder, wide.cells[0]!.holder);

  // A cell whose text is empty draws nothing, so it is never called squeezed.
  const empty = rowOf(["", "o".repeat(200)]);
  const withEmpty = renderFooterPicture([{ distribution: "content", cells: empty.cells }], readings, fakeTheme(), 0, 20, reader);
  assert.equal(withEmpty.squeezed.size, 0, "an empty draw is not a squeeze");

  // A placement past its row's tenth has no holder, so the picture is never asked about it at all:
  // the rows it is handed hold ten cells, and the eleventh is not among them.
  const ten = renderFooterPicture([rowOf(Array.from({ length: 10 }, () => "x"))], readings, fakeTheme(), 0, 80, reader);
  assert.equal(ten.anchors.length, 10);
  assert.equal(ten.squeezed.size, 0);
});

test("redgreen look-B4 the picture hands the store no instant while the footer still hands its own", () => {
  // The picture's reader is the caller's, and Rows' reader asks `drawn`, which expires nothing. The
  // footer's own reader asks `render`, which hands its instants over: one call each, and the
  // difference is visible in what the store was told (design D4, D7).
  const expired: number[] = [];
  const timed: Instrument = {
    fills: () => false,
    render: (_sample, width) => {
      expired.push(width);
      return "timed";
    },
  };
  const rows: Row[] = [{ distribution: "content", cells: [{ holder: { current: timed }, align: "left" }] }];
  const pictureReader: CellText = (_instrument, _sample, width) => (width === 0 ? "timed" : "timed");
  const picture = renderFooterPicture(rows, readings, fakeTheme(), 0, 78, pictureReader);
  assert.deepEqual(expired, [], "the picture asks the instrument nothing");
  assert.equal(picture.anchors.length, 1, "and still anchors the text its reader answered");

  createFooter(rows, () => readings, fakeTheme(), 0).render(78);
  assert.ok(expired.length > 0, "the footer's own reader asks the instrument, and hands over its instants");

  // With a released store the reader answers nothing, so no cell has an anchor.
  const released = renderFooterPicture(rows, { ...readings, sampledAt: undefined }, fakeTheme(), 0, 78,
    () => "");
  assert.equal(released.anchors.length, 0, "a reader that draws nothing anchors nothing");
});
