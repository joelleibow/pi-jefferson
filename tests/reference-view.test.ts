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

// ---- The tab strip, the sentence and the column plan (task 4.4) --------------------------------

/** One frame's content built by hand, so a case reads the frame rather than the builder. */
function probeContent(options: {
  name?: string; shows?: string; number?: string; meaning?: string;
  label?: string; source?: string; sentence?: string;
  sources?: ReadonlyArray<{ name: string; label: string }>;
} = {}): ReferenceContent {
  const name = options.name ?? "$turnCacheWriteTokens";
  const source = options.source ?? "jefferson";
  const label = options.label ?? "Jefferson";
  return {
    sources: options.sources ?? [{ name: source, label }],
    tab: {
      source,
      label,
      sentence: options.sentence,
      lines: [{
        kind: "line",
        name,
        variable: name,
        shows: options.shows ?? "SSS",
        number: options.number ?? "NNN",
        meaning: options.meaning ?? "MMM",
      }],
    },
  };
}

/** The plan a render drew, measured from where its markers land: the numbers, not a second copy. */
function planAt(width: number, content: () => ReferenceContent) {
  const rendered = viewAt({ rows: 12, content }).render(width);
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined, `${width}: the highlighted line is drawn`);
  // The frame's own two columns on each side, and then the inner width the table is planned in.
  const text = visible(row).slice(2, -2);
  const inner = width - 4;
  const shows = text.indexOf("SSS");
  const number = text.indexOf("NNN");
  const meaning = text.indexOf("MMM");
  const after = (marker: number, next: number): number => next !== -1 ? next : marker !== -1 ? inner : -1;
  return {
    variable: (shows !== -1 ? shows : number !== -1 ? number : meaning !== -1 ? meaning : inner) - 2,
    shows: shows === -1 ? 0 : after(shows, number !== -1 ? number : meaning) - shows,
    number: number === -1 ? 0 : after(number, meaning) - number,
    meaning: meaning === -1 ? 0 : inner - meaning,
  };
}

test("V9 D2's worked column plan, at every width its table names", () => {
  // Jefferson's own tab, whose longest name is 21 columns: the four widths are the design's table,
  // and 0 is a column that gives way (design D2).
  const plan = (width: number): ReturnType<typeof planAt> => planAt(width, () => probeContent());
  assert.deepEqual(plan(120), { variable: 23, shows: 32, number: 12, meaning: 47 });
  assert.deepEqual(plan(76), { variable: 23, shows: 15, number: 12, meaning: 20 });
  assert.deepEqual(plan(69), { variable: 23, shows: 8, number: 12, meaning: 20 });
  assert.deepEqual(plan(68), { variable: 23, shows: 27, number: 12, meaning: 0 });
  assert.deepEqual(plan(41), { variable: 23, shows: 0, number: 12, meaning: 0 });
  assert.deepEqual(plan(35), { variable: 23, shows: 0, number: 6, meaning: 0 });
  assert.deepEqual(plan(29), { variable: 23, shows: 0, number: 0, meaning: 0 });
});

test("V10 Meaning shows at 69, is gone at 68, and is there again at 70", () => {
  const at = (width: number): ReturnType<typeof planAt> => planAt(width, () => probeContent());
  assert.equal(at(69).meaning, 20, "Meaning shows at the width the design names");
  assert.equal(at(68).meaning, 0, "and is gone one column below it");
  assert.equal(at(70).meaning, 20, "and present one column above");
  for (const width of [68, 69, 70]) {
    assert.equal(at(width).variable, 23, `Variable stays at ${width}`);
    assert.equal(at(width).number, 12, `Number stays at ${width}`);
    assert.ok(at(width).shows > 0, `Shows stays at ${width}`);
  }
});

test("V11 a value's length moves no column", () => {
  const short = planAt(76, () => probeContent({ shows: "SSS", number: "NNN", meaning: "MMM" }));
  const long = planAt(76, () => probeContent({
    shows: `SSS${"s".repeat(30)}`, number: `NNN${"9".repeat(14)}`, meaning: `MMM${"m".repeat(40)}`,
  }));
  assert.deepEqual(long, short, "the plan comes from the tab's fixed facts, never from a value");
});

test("V4 a wide glyph at the clip boundary keeps the column's width", () => {
  // 19 columns of text and a two-column glyph: the clip drops the glyph whole, and the pad is the
  // clipped text's own width, so the column still occupies the 20 the plan gave it (design D2).
  const content = (): ReferenceContent => probeContent({ meaning: "abcdefghijklmnopqrs世" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined);
  const text = visible(row).slice(2, -2);
  assert.equal(text.includes("世"), false, "the wide glyph does not straddle the cut");
  assert.equal(text.length, 72, "the inner width, which is the line's less the frame's");
  const meaning = text.slice(text.indexOf("abcdef"));
  assert.equal(meaning.length, 20, "the Meaning column keeps its 20 columns");
  assert.equal(meaning.endsWith("…"), true, "the clip is marked in the column's own text");
});

test("V5 a pad after styled text carries a reset first", () => {
  const content = (): ReferenceContent => probeContent({ shows: "\u001b[31mred", number: "1", meaning: "m" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined);
  assert.match(row, /red\u001b\[0m +/, "a reset closes the open style before the pad");
  assert.equal(visible(row).length, 76, "and the styles add no columns");
});

test("V7 the overlay opens on Jefferson's tab", () => {
  const view = viewAt({
    rows: 12,
    content: () => probeContent({
      name: "$model", shows: "claude-opus-4", number: "", meaning: "the model",
      sources: [{ name: "jefferson", label: "Jefferson" }, { name: "taiknr", label: "taiknr" }],
    }),
  });
  const rendered = view.render(76);
  assert.ok(rendered.some(line => visible(line).includes("$model")), "Jefferson's own tab is drawn");
  assert.ok(rendered.some(line => visible(line).includes("Jefferson · taiknr")), "and the strip names both");
});

test("V8 the column header appears once, and the keys are offered", () => {
  const rendered = viewAt({ rows: 12 }).render(76);
  const header = rendered.find(line => visible(line).includes("Variable"));
  assert.ok(header !== undefined, "the header row is drawn");
  for (const name of ["Variable", "Shows", "Number", "Meaning"]) {
    assert.equal(visible(header).split(name).length - 1, 1, `${name} appears once`);
  }
  const hints = rendered.at(-2)!;
  assert.equal(visible(hints).slice(2, -2).trimEnd(), "esc close · j k arrows move · enter copy · tab sources · v variables",
    "the hints row, literal");
});

test("V12 the sentence at 76 shows whole, and a 45-character name keeps $<name>.<variable>", () => {
  const name = "abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrs";
  assert.equal(name.length, 45);
  const sentence = `Write them as $${name}.<variable>, from your extension "${name}".`;
  const content = (): ReferenceContent => probeContent({
    name: "$taiknr.saved", label: name, source: name, sentence,
  });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => visible(line).includes("Write them as"));
  assert.ok(row !== undefined, "the sentence row is drawn");
  const text = visible(row).slice(2, -2);
  assert.equal(text.length, 72);
  assert.ok(text.includes(`$${name}.<variable>`), "the whole way to write a name survives");
  assert.equal(text.includes(`"${name}".`), false, "only the rest of the sentence clips");
  // taiknr's own sentence shows whole at the same width.
  const taiknr = (): ReferenceContent => probeContent({
    name: "$taiknr.saved", label: "taiknr", source: "taiknr",
    sentence: 'Write them as $taiknr.<variable>, from your extension "taiknr".',
  });
  const drawn = viewAt({ rows: 12, content: taiknr }).render(76);
  const sentenceRow = drawn.find(line => visible(line).includes("Write them as"));
  assert.equal(visible(sentenceRow!).slice(2, -2).trimEnd(),
    'Write them as $taiknr.<variable>, from your extension "taiknr".');
});

test("V13 a number wider than its column clips with an ellipsis", () => {
  const content = (): ReferenceContent => probeContent({ number: "123456789012345", shows: "1.2k", meaning: "the cost" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined);
  const text = visible(row).slice(2, -2);
  const numberAt = text.indexOf("123456789");
  assert.equal(text.slice(numberAt, numberAt + 10), "123456789…", "ten columns, with the marker");
  // The header is drawn in the same columns, so its labels measure the width the value kept.
  const header = rendered.find(line => visible(line).includes("Number"));
  assert.ok(header !== undefined);
  const labels = visible(header).slice(2, -2);
  assert.equal(labels.indexOf("Meaning") - labels.indexOf("Number"), 12, "and the column keeps its width");
});
