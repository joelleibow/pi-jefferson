/**
 * The reference's view: the frame, the header, the tab strip, the table inside its budget, and the
 * keys that move, copy, switch and close. Every case renders the component and reads the lines a
 * terminal would show, in the colour mode the case is about (design D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { createReferenceView } from "../extensions/jefferson/components/reference/reference-view.ts";
import type { ReferenceContent } from "../extensions/jefferson/components/reference/reference-lines.ts";
import { themeFor } from "./fake-theme.ts";

test("V0 the theme helper renders in either colour mode, and its tokens are distinct", () => {
  // The frame, the art and the colour-mode cases compare theme codes, so a shared placeholder would
  // let them pass with the wrong token: every token gets its own, and the six the view names are
  // pairwise different in truecolor, where `getFgAnsi` keeps them apart (design D13).
  const truecolor = themeFor("truecolor");
  const codes = ["accent", "muted", "text", "success", "error", "warning"] as const;
  const fg = codes.map(token => truecolor.getFgAnsi(token));
  assert.equal(new Set(fg).size, codes.length, `pairwise distinct: ${JSON.stringify(fg)}`);
  const bg = truecolor.getBgAnsi("selectedBg");
  for (const [index, code] of fg.entries()) assert.notEqual(bg, code, `${codes[index]} is not the selection`);
  // 256 colours folds nearby hexes into one code, which is why the cases compare in truecolor: the
  // same two tokens come back the same here, and the helper still answers a real Theme.
  assert.equal(themeFor("256color").getColorMode(), "256color");
  assert.equal(themeFor("truecolor").getColorMode(), "truecolor");
});

// ---- What every case reads: a rendered line, split into its cells -------------------------------

/** One visible cell of a rendered line, and the foreground SGR in force when it is drawn. */
interface Cell {
  readonly char: string;
  readonly fg: string | undefined;
}

/** A line's cells: each visible character beside the foreground code that opened it, if any. */
function cellsOf(line: string): Cell[] {
  const cells: Cell[] = [];
  let fg: string | undefined;
  for (let at = 0; at < line.length; at++) {
    if (line[at] !== "\x1b") {
      cells.push({ char: line[at]!, fg });
      continue;
    }
    const end = line.indexOf("m", at);
    assert.notEqual(end, -1, `an unterminated escape in ${JSON.stringify(line)}`);
    const sgr = line.slice(at + 2, end);
    if (sgr.startsWith("38;")) fg = sgr;
    else if (sgr === "39" || sgr === "0") fg = undefined;
    at = end;
  }
  return cells;
}

/** One line's visible text, with every escape dropped. */
function visible(line: string): string {
  return cellsOf(line).map(cell => cell.char).join("");
}

/** A tab holding one variable per name, all under one heading, for the cases that read the frame. */
function tabOf(names: readonly string[], options: { label?: string; source?: string; sentence?: string } = {}) {
  return {
    source: options.source ?? "jefferson",
    label: options.label ?? "Jefferson",
    sentence: options.sentence,
    lines: [
      { kind: "heading" as const, text: "Model" },
      ...names.map(name => ({
        kind: "line" as const,
        name,
        variable: name,
        shows: "claude-opus-4",
        number: "",
        meaning: "the model the session is running",
      })),
    ],
  };
}

/** A view over one fixed tab, at a width the case renders itself. */
function viewAt(options: {
  rows?: number | undefined;
  mode?: "truecolor" | "256color";
  content?: () => ReferenceContent;
  copy?: (text: string) => Promise<void>;
  requestRender?: () => void;
  close?: () => void;
}) {
  const content = options.content ?? (() => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: tabOf(["$model"]),
  }));
  return createReferenceView({
    theme: themeFor(options.mode ?? "truecolor"),
    rows: () => options.rows,
    requestRender: options.requestRender ?? (() => {}),
    content,
    copy: options.copy ?? (async () => {}),
    close: options.close ?? (() => {}),
  });
}

// ---- The frame, the clip inside it, and the art in the header (task 4.3) ------------------------

/** The art's rows as the render draws them: the six lines between the top edge and the tab strip. */
function headerRows(lines: readonly string[]): string[] {
  return lines.slice(1, 1 + 6);
}

test("V1 the frame's edges run the three stops evenly, and its corners are rounded", () => {
  // At 77 columns the middle stop lands exactly on column 38, and the quarters are the lab's own
  // colours: the ramp runs pink to purple with the magenta stop where the art's second `e` begins.
  const rendered = viewAt({ rows: 24 }).render(77);
  assert.equal(rendered.length, 24);
  const top = cellsOf(rendered[0]!);
  assert.equal(top.length, 77);
  const at = (column: number): string | undefined => top[column]!.fg;
  assert.equal(at(0), "38;2;253;48;100");
  assert.equal(at(19), "38;2;249;38;138");
  assert.equal(at(38), "38;2;244;28;176", "the magenta stop, exactly at the middle");
  assert.equal(at(57), "38;2;204;29;216");
  assert.equal(at(76), "38;2;164;30;255");
  // The bottom edge is the same run, and the corners are the rounded ones.
  assert.deepEqual(cellsOf(rendered.at(-1)!).map(cell => cell.fg), top.map(cell => cell.fg));
  assert.equal(top[0]!.char, "╭");
  assert.equal(top[76]!.char, "╮");
  assert.equal(cellsOf(rendered.at(-1)!)[0]!.char, "╰");
  assert.equal(cellsOf(rendered.at(-1)!).at(-1)!.char, "╯");
  // The sides take the first stop and the last, on every row between the edges.
  for (const line of rendered.slice(1, -1)) {
    const cells = cellsOf(line);
    assert.equal(cells[0]!.fg, "38;2;253;48;100", "the left edge is the first stop");
    assert.equal(cells.at(-1)!.fg, "38;2;164;30;255", "the right edge is the last");
  }
});

test("V2 the art is whole at 76 columns and clips inside the frame at 75", () => {
  const whole = viewAt({ rows: 24 }).render(76);
  const rows = headerRows(whole).map(visible);
  assert.equal(rows.length, 6);
  for (const row of rows) assert.equal([...row].length, 76, "both edges are drawn on all six rows");
  // The art is whole: its own 72 columns, between the frame's edges and their one-space padding.
  const first = cellsOf(headerRows(whole)[0]!);
  assert.equal(first[2]!.char, " ");
  assert.equal(first[3]!.char, " ");
  assert.equal(first[4]!.char, "█", "the art's third column, where its first stroke is");
  const clipped = viewAt({ rows: 24 }).render(75);
  for (const line of clipped) assert.equal(visible(line).length, 75);
  // One column narrower, the art's last column is gone and both edges are still drawn.
  const narrow = cellsOf(headerRows(clipped)[0]!);
  assert.equal(narrow[0]!.char, "│");
  assert.equal(narrow.at(-1)!.char, "│");
  assert.equal(narrow.length, 75);
});

test("V3 every line is exactly the render width from 4 columns down to 1", () => {
  // Below four columns the framed line is clipped by columns, so the right edge is dropped and
  // nothing is left for pi's compositor to slice (design D1; spec "The narrowest render").
  for (const width of [4, 3, 2, 1]) {
    const view = viewAt({ rows: 8 });
    const rendered = view.render(width);
    assert.equal(rendered.length, 8, `${width}: the furniture and one body row`);
    for (const line of rendered) assert.equal(visible(line).length, width, `${width}: ${JSON.stringify(visible(line))}`);
  }
  const four = cellsOf(viewAt({ rows: 8 }).render(4)[0]!);
  assert.equal(four[0]!.char, "╭");
  assert.equal(four.at(-1)!.char, "╮", "four columns still holds both corners");
  assert.equal(cellsOf(viewAt({ rows: 8 }).render(3)[0]!)[0]!.char, "╭");
});

test("V6 256 colours draw no 24-bit code", () => {
  const rendered = viewAt({ rows: 24, mode: "256color" }).render(76);
  for (const line of rendered) {
    assert.equal(line.includes("38;2;"), false, `no truecolor foreground: ${JSON.stringify(visible(line).slice(0, 20))}`);
    assert.equal(line.includes("48;2;"), false, "no truecolor background");
  }
  // The colour mode is not ignored: the same cells carry the indexed codes that mode gives.
  assert.equal(cellsOf(rendered[0]!)[0]!.fg, "38;5;203");
});
