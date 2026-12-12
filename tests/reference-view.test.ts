/**
 * The reference's view: the frame, the header, the tab strip, the table inside its budget, and the
 * keys that move, copy, switch and close. Every case renders the component and reads the lines a
 * terminal would show, in the colour mode the case is about (design D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { visibleWidth } from "@earendil-works/pi-tui";

import {
  GROUP_COLOURS, PALETTE, colourFor, createPalette,
} from "../extensions/jefferson/components/reference/palette.ts";
import { createReferenceView } from "../extensions/jefferson/components/reference/reference-view.ts";
import { createFooter } from "../extensions/jefferson/components/row/row-renderer.ts";
import { referenceContent } from "../extensions/jefferson/reference-content.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { readThroughSource } from "./configuration-source.ts";
import type {
  ReferenceContent, ReferencePictureBody, ReferencePictureItem, ReferenceTableLine,
  SectionColumns, SectionKey,
} from "../extensions/jefferson/components/reference/reference-lines.ts";
import {
  CARD_FIELD_ROW_CAP, GAP, HEADER_INSET, INSTRUMENTS_COLUMNS, MEANING_ROW_CAP, MODIFIERS_COLUMNS,
  ROWS_BODY_FLOOR, SECTIONS, SENTENCE_ROW_CAP, TABLE_BODY_FLOOR, VARIABLES_COLUMNS, pictureWidthOf,
} from "../extensions/jefferson/components/reference/reference-sections.ts";
import { WORDMARK_ROWS, WORDMARK_STOPS } from "../extensions/jefferson/components/reference/wordmark.ts";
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

/**
 * One visible cell of a rendered line, and the foreground and background SGRs in force when it is
 * drawn. One walker reads both colours, so a case about the selection and a case about a value read
 * the same cells (design D10, D13).
 */
interface Cell {
  readonly char: string;
  readonly fg: string | undefined;
  readonly bg: string | undefined;
}

/**
 * One escape sequence's end by its grammar: a CSI runs to its final byte, and an OSC or an APC to BEL
 * or to `ESC \`. The host frames every cell of a table row in `\x1b[0m\x1b]8;;\x07`, so a reader that
 * ran every escape to its next `m` would read that frame as swallowing the cell's own text (D4, D10).
 */
function escapeEnd(line: string, at: number): number {
  const lead = line[at + 1];
  if (lead === "[") {
    let end = at + 2;
    while (end < line.length && (line.charCodeAt(end) < 0x40 || line.charCodeAt(end) > 0x7e)) end++;
    return Math.min(end + 1, line.length);
  }
  if (lead === "]" || lead === "_") {
    for (let end = at + 2; end < line.length; end++) {
      if (line[end] === "\x07") return end + 1;
      if (line[end] === "\x1b" && line[end + 1] === "\\") return end + 2;
    }
    return line.length;
  }
  return Math.min(at + 2, line.length);
}

/** The parameters of the SGR code at one byte, or nothing for any other escape. */
function sgrAt(line: string, at: number): string | undefined {
  const code = line.slice(at, escapeEnd(line, at));
  return code.startsWith("\x1b[") && code.endsWith("m") ? code.slice(2, -1) : undefined;
}

/** A line's cells: each visible character beside the codes that opened it, if any. */
function cellsOf(line: string): Cell[] {
  const cells: Cell[] = [];
  let fg: string | undefined;
  let bg: string | undefined;
  for (let at = 0; at < line.length;) {
    if (line[at] !== "\x1b") {
      cells.push({ char: line[at]!, fg, bg });
      at += 1;
      continue;
    }
    const sgr = sgrAt(line, at);
    if (sgr !== undefined) {
      if (sgr.startsWith("38;")) fg = sgr;
      else if (sgr.startsWith("48;")) bg = sgr;
      else if (sgr === "39") fg = undefined;
      else if (sgr === "49") bg = undefined;
      else if (sgr === "0") {
        fg = undefined;
        bg = undefined;
      }
    }
    at = escapeEnd(line, at);
  }
  return cells;
}

/** One line's cells, with the underline and the background in force over each of them. */
function stylesOf(line: string): Array<{ readonly underline: boolean; readonly bg: string | undefined }> {
  const marks: Array<{ underline: boolean; bg: string | undefined }> = [];
  let underline = false;
  let bg: string | undefined;
  for (let at = 0; at < line.length;) {
    if (line[at] !== "\x1b") {
      marks.push({ underline, bg });
      at += 1;
      continue;
    }
    const sgr = sgrAt(line, at);
    if (sgr === "4") underline = true;
    else if (sgr === "24") underline = false;
    else if (sgr === "0") {
      underline = false;
      bg = undefined;
    } else if (sgr !== undefined && sgr.startsWith("48;")) bg = sgr;
    else if (sgr === "49") bg = undefined;
    at = escapeEnd(line, at);
  }
  return marks;
}

/** One line's visible text, with every escape dropped. */
function visible(line: string): string {
  return cellsOf(line).map(cell => cell.char).join("");
}

/** A line's box-drawing and star cells inside the frame's own two sides. */
function furnitureOf(line: string): Cell[] {
  return cellsOf(line).slice(1, -1).filter(cell => "╭╮╰╯─│✦".includes(cell.char));
}

/** The foreground one painted string opens with, as `cellsOf` reads it. */
function fgOf(painted: string): string | undefined {
  return cellsOf(painted)[0]?.fg;
}

/** A tab holding one variable per name, all under one heading, for the cases that read the frame. */
function tabOf(names: readonly string[], options: { label?: string; source?: string; sentence?: string } = {}) {
  return {
    source: options.source ?? "jefferson",
    label: options.label ?? "Jefferson",
    body: {
      kind: "table" as const,
      columns: VARIABLES_COLUMNS,
      sentence: options.sentence === undefined
        ? undefined
        : [{ text: options.sentence, role: "meaning" as const }],
      entries: [
        { kind: "heading" as const, text: "Model", colour: "sun" as const },
        ...names.map(name => ({
          kind: "line" as const,
          id: name,
          name,
          shownName: name,
          cells: [{ text: name }, { text: "claude-opus-4" }, { text: "" }, { text: "the model the session is running" }],
        })),
      ],
    },
  };
}

/** A view over one fixed tab, at a width the case renders itself. */
function viewAt(options: {
  rows?: number | undefined;
  mode?: "truecolor" | "256color";
  appearance?: "dark" | "light";
  content?: (section: SectionKey, source: string | undefined, width: number) => ReferenceContent;
  copy?: (text: string) => Promise<void>;
  requestRender?: () => void;
  close?: () => void;
}) {
  const content = options.content ?? (() => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: tabOf(["$model"]),
  }));
  return createReferenceView({
    theme: themeFor(options.mode ?? "truecolor", options.appearance ?? "dark"),
    rows: () => options.rows,
    requestRender: options.requestRender ?? (() => {}),
    content,
    copy: options.copy ?? (async () => {}),
    close: options.close ?? (() => {}),
  });
}

test("redgreen S1 the section record holds each section's letter, label, sources and headers", () => {
  // Adding a section is one entry here and one builder, so the entry carries every fact the header,
  // the tab strip, the plan and the hints read (design D1).
  assert.equal(SECTIONS.variables.letter, "v");
  assert.equal(SECTIONS.variables.label, "variables");
  assert.equal(SECTIONS.variables.hasSources, true);
  assert.equal(SECTIONS.variables.colour, "pink");
  assert.equal(SECTIONS.variables.bodyFloor, TABLE_BODY_FLOOR);
  assert.deepEqual([...VARIABLES_COLUMNS.headers], ["name", "shows", "number", "meaning"]);
  assert.equal(GAP, 2, "every plan counts its columns with one gap");
  assert.equal(SECTIONS.instruments.letter, "i");
  assert.equal(SECTIONS.instruments.label, "instruments");
  assert.equal(SECTIONS.instruments.hasSources, true);
  assert.equal(SECTIONS.instruments.colour, "magenta");
  assert.deepEqual([...INSTRUMENTS_COLUMNS.headers], ["instrument", "in your footer", "label", "default format"]);
  assert.equal(SECTIONS.rows.letter, "r");
  assert.equal(SECTIONS.rows.label, "rows");
  assert.equal(SECTIONS.rows.hasSources, false, "Rows is one page with no tabs");
  assert.equal(SECTIONS.rows.colour, "purple");
  assert.equal(SECTIONS.rows.bodyFloor, ROWS_BODY_FLOOR);
  assert.equal(SECTIONS.modifiers.colour, "sea");
  assert.deepEqual([...MODIFIERS_COLUMNS.headers], ["write", "looks like", "meaning"]);
});

// ---- The frame, the clip inside it, and the art in the header (task 4.3) ------------------------

/** The hints row's own text, as the badges and their labels compose it (design D8). */
function hintLine(withSources: boolean): string {
  const parts: ReadonlyArray<readonly [string, string]> = withSources
    ? [["j k", "move"], ["⏎", "copy"], ["⇥", "sources"], ["esc", "close"]]
    : [["j k", "move"], ["⏎", "copy"], ["esc", "close"]];
  return `  ${parts.map(([key, label]) => ` ${key}  ${label}`).join("   ")}`.trim();
}

/** The art's rows as the render draws them: the six lines after the band's top blank. */
function headerRows(lines: readonly string[]): string[] {
  return lines.slice(2, 2 + 6);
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

test("V2 the art is whole at 78 columns and clips inside the frame at 77", () => {
  const whole = viewAt({ rows: 27 }).render(78);
  const rows = headerRows(whole).map(visible);
  assert.equal(rows.length, 6);
  for (const row of rows) assert.equal([...row].length, 78, "both edges are drawn on all six rows");
  // The art is whole: the header's two-column inset, then its own 72 columns, inside the frame.
  const first = cellsOf(headerRows(whole)[0]!);
  assert.equal(first[2]!.char, " ");
  assert.equal(first[3]!.char, " ");
  assert.equal(first[6]!.char, "█", "the art's third column, where its first stroke is");
  const clipped = viewAt({ rows: 27 }).render(77);
  for (const line of clipped) assert.equal(visible(line).length, 77);
  // One column narrower, the art's last column is gone and both edges are still drawn.
  const narrow = cellsOf(headerRows(clipped)[0]!);
  assert.equal(narrow[0]!.char, "│");
  assert.equal(narrow.at(-1)!.char, "│");
  assert.equal(narrow.length, 77);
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
      body: {
        kind: "table",
        columns: VARIABLES_COLUMNS,
        sentence: options.sentence === undefined
          ? undefined
          : [{ text: options.sentence, role: "meaning" as const }],
        entries: [{
          kind: "line",
          id: name,
          name,
          shownName: name,
          cells: [
            { text: name },
            { text: options.shows ?? "SSS" },
            { text: options.number ?? "NNN" },
            { text: options.meaning ?? "MMM" },
          ],
        }],
      },
    },
  };
}

/** The plan a render drew, measured from where its markers land: the numbers, not a second copy. */
function planAt(width: number, content: () => ReferenceContent) {
  const rendered = viewAt({ rows: 12, content }).render(width);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined, `${width}: the highlighted line is drawn`);
  // The frame's own two columns on each side, and then the inner width the table is planned in.
  const text = visible(row).slice(2, -2);
  const inner = width - 4;
  const shows = text.indexOf("SSS");
  const number = text.indexOf("NNN");
  const meaning = text.indexOf("MMM");
  const after = (marker: number, next: number): number => next !== -1 ? next : marker !== -1 ? inner : -1;
  return {
    variable: (shows !== -1 ? shows : number !== -1 ? number : meaning !== -1 ? meaning : inner) - 4,
    shows: shows === -1 ? 0 : after(shows, number !== -1 ? number : meaning) - shows,
    number: number === -1 ? 0 : after(number, meaning) - number,
    meaning: meaning === -1 ? 0 : inner - meaning,
  };
}

test("V9 D2's worked column plan, at every width its table names", () => {
  // Jefferson's own tab, whose longest name is 21 columns: the four widths are the design's table,
  // and 0 is a column that gives way (design D2).
  const plan = (width: number): ReturnType<typeof planAt> => planAt(width, () => probeContent());
  assert.deepEqual(plan(120), { variable: 23, shows: 32, number: 12, meaning: 45 });
  assert.deepEqual(plan(78), { variable: 23, shows: 15, number: 12, meaning: 20 });
  assert.deepEqual(plan(71), { variable: 23, shows: 8, number: 12, meaning: 20 });
  assert.deepEqual(plan(70), { variable: 23, shows: 27, number: 12, meaning: 0 });
  assert.deepEqual(plan(43), { variable: 23, shows: 0, number: 12, meaning: 0 });
  assert.deepEqual(plan(37), { variable: 23, shows: 0, number: 6, meaning: 0 });
  assert.deepEqual(plan(31), { variable: 23, shows: 0, number: 0, meaning: 0 });
});

test("V10 Meaning shows at 71, is gone at 70, and is there again at 72", () => {
  const at = (width: number): ReturnType<typeof planAt> => planAt(width, () => probeContent());
  assert.equal(at(71).meaning, 20, "Meaning shows at the width the design names");
  assert.equal(at(70).meaning, 0, "and is gone one column below it");
  assert.equal(at(72).meaning, 20, "and present one column above");
  for (const width of [70, 71, 72]) {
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

test("V4 a wide glyph at the wrap boundary keeps the column's width", () => {
  // 19 columns of text and a two-column glyph: the wrap moves the glyph whole to the next row, so no
  // column is ever half a glyph, and every row keeps the 20 columns the plan gave it (design D5).
  const content = (): ReferenceContent => probeContent({ meaning: "abcdefghijklmnopqrs世" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined);
  const text = visible(row).slice(2, -2);
  assert.equal(text.length, 72, "the inner width, which is the line's less the frame's");
  assert.equal(text.includes("世"), false, "the glyph is not on the first row");
  const meaning = text.slice(text.indexOf("abcdef"));
  assert.equal(meaning.trimEnd().length, 19, "the first row holds the 19 columns that fit");
  const second = rendered[rendered.indexOf(row) + 1];
  assert.ok(second !== undefined);
  assert.ok(visible(second).includes("世"), "and the glyph starts the next row");
  // The continuation row draws nothing in the earlier columns, so the glyph sits under `meaning`.
  const secondText = visible(second).slice(2, -2);
  assert.equal(secondText.slice(0, secondText.indexOf("世")).trim(), "", "the earlier columns are blank");
});

test("V5 a pad after styled text carries a reset first", () => {
  const content = (): ReferenceContent => probeContent({ shows: "\u001b[31mred", number: "1", meaning: "m" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined);
  // This tab's only line is the highlighted one, so its pad is padded inside the selection: the
  // reset still closes red first, and what reopens after it is the selection and nothing else.
  const after = /red(?:\u001b\[[\d;]*m)*(\u001b\[0m(?:\u001b\[[\d;]*m)*) +/.exec(row);
  assert.ok(after !== null, "a reset closes the open style before the pad");
  assert.equal(after[1]!.includes("\u001b[31m"), false, "and the pad carries none of that style");
  assert.equal(visible(row).length, 76, "and the styles add no columns");
});

test("V5b a column's gap is a pad, and a reset closes the open style before it", () => {
  // At 76 on this tab `Shows` holds 26 columns of text, and this value fills them exactly: the gap
  // that follows is the only pad there is, and a gap written without the reset rule would carry red
  // through `Number` and `Meaning` to the frame's edge (AGENTS.md; design D2).
  const content = (): ReferenceContent => probeContent({
    name: "$b", shows: `\u001b[31m${"r".repeat(26)}`, number: "1", meaning: "m",
  });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined);
  assert.match(row, /r{26}(?:\u001b\[[\d;]*m)*\u001b\[0m/, "a reset closes red at the column's edge");
  assert.equal(visible(row).length, 76, "and the gap adds no column");
  const after = /r{26}(?:\u001b\[[\d;]*m)*(\u001b\[0m(?:\u001b\[[\d;]*m)*) +/.exec(row);
  assert.ok(after !== null, "the reset, and what reopens after it, come before the gap");
  assert.equal(after[1]!.includes("\u001b[31m"), false, "and red is not among what reopens");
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
  assert.ok(rendered.some(line => visible(line).includes("◆ Jefferson")), "and the strip marks the open one");
  assert.ok(rendered.some(line => visible(line).includes("◇ taiknr")), "and names the other");
});

test("V8 the column header appears once, and the keys are offered", () => {
  const rendered = viewAt({ rows: 12 }).render(76);
  const header = rendered.find(line => visible(line).includes("meaning"));
  assert.ok(header !== undefined, "the header row is drawn");
  for (const name of ["name", "shows", "number", "meaning"]) {
    assert.equal(header.split(name).length - 1, 1, `${name} appears once`);
  }
  assert.equal(hintRow(rendered), hintLine(true), "the hints row, literal");
});

test("V12 the sentence wraps whole to its cap at 78 and 76, and taiknr's takes one row", () => {
  // The sentence is runs, and the view wraps it to SENTENCE_ROW_CAP rows instead of clipping it, so a
  // reader keeps the whole instruction at the narrowest whole-art width (design D3, D5).
  const name = "abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrs";
  assert.equal(name.length, 45);
  const content = (label: string, source: string): ReferenceContent => probeContent({
    name: `$${source}.saved`, label, source,
    sentence: `✦ from your extension ${label} · write them as $${source}.‹variable›`,
  });
  const rowsOfSentence = (label: string, source: string, width: number): string[] => {
    const rendered = viewAt({ rows: 20, content: () => content(label, source) }).render(width).map(visible);
    const start = rendered.findIndex(line => line.includes("from your extension"));
    assert.notEqual(start, -1, `${width}: the sentence is drawn`);
    const rows: string[] = [];
    for (let at = start; at < Math.min(start + 3, rendered.length); at++) {
      if (at > start && rendered[at]!.slice(2, -2).trim() === "") break;
      rows.push(rendered[at]!);
    }
    return rows;
  };
  const at78 = rowsOfSentence(name, name, 78);
  const at76 = rowsOfSentence(name, name, 76);
  assert.equal(at78.length, 2, "two rows at 78");
  assert.equal(at76.length, 3, "and three at 76, whole within the cap");
  for (const [width, rows] of [[78, at78], [76, at76]] as const) {
    const joined = rows.map(line => line.slice(2, -2)).join("");
    assert.ok(joined.includes(`$${name}.‹variable›`), `${width}: the whole way to write a name survives`);
    assert.equal(joined.includes("…"), false, `${width}: and nothing is cut`);
    for (const line of rows) {
      const text = line.slice(2, -2);
      assert.equal(text.length - text.trimStart().length, 2, `${width}: each row starts at the table's inset`);
    }
  }
  // taiknr's own sentence takes one row at the same width.
  assert.equal(rowsOfSentence("taiknr", "taiknr", 78).length, 1);
  // A name longer than the cap can hold takes exactly SENTENCE_ROW_CAP rows, the last ending in `…`
  // (design D5; spec "A very long extension name hits the sentence cap").
  const longName = "a".repeat(120);
  const capped = rowsOfSentence(longName, longName, 78);
  assert.equal(capped.length, SENTENCE_ROW_CAP, "the sentence caps at its own row count");
  assert.ok(capped.at(-1)!.slice(2, -2).trimEnd().endsWith("…"), "and its last kept row marks the cut");
});

test("V13 a number wider than its column clips with an ellipsis", () => {
  const content = (): ReferenceContent => probeContent({ number: "123456789012345", shows: "1.2k", meaning: "the cost" });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined);
  const text = visible(row).slice(2, -2);
  const numberAt = text.indexOf("123456789");
  assert.equal(text.slice(numberAt, numberAt + 10), "123456789…", "ten columns, with the marker");
  // The header is drawn in the same columns, so its labels measure the width the value kept.
  const header = rendered.find(line => visible(line).includes("number"));
  assert.ok(header !== undefined);
  const labels = visible(header).slice(2, -2);
  assert.equal(labels.indexOf("meaning") - labels.indexOf("number"), 12, "and the column keeps its width");
});

// ---- The highlight, the tabs, and the keys that move them (task 4.5) ---------------------------

/** One line of a hand-built tab: a heading, or a variable's line. */
type Entry = { heading: string } | { line: string };

/** The label a source is drawn under, as the builder labels it. */
function labelOf(name: string): string {
  return name === "jefferson" ? "Jefferson" : name;
}

/**
 * One hand-built table tab: a name per line and a meaning per line, so a case can give a line the
 * height it needs, under one source and with the extension sentence it names (design D5, D6).
 */
function handTab(options: {
  lines: readonly string[]; meanings: readonly string[]; sentence?: string;
}): ReferenceContent {
  return {
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table",
        columns: VARIABLES_COLUMNS,
        sentence: options.sentence === undefined ? undefined : [{ text: options.sentence, role: "meaning" as const }],
        entries: options.lines.map((name, at) => ({
          kind: "line" as const,
          id: name,
          name,
          shownName: name,
          cells: [{ text: name }, { text: "" }, { text: "" }, { text: options.meanings[at] ?? "" }],
        })),
      },
    },
  };
}

/** A content function over fixed tabs, answering one source's tab and Jefferson's for no source. */
function frames(tabs: Readonly<Record<string, readonly Entry[]>>, order: readonly string[]) {
  return (_section: SectionKey, source: string | undefined): ReferenceContent => {
    const chosen = source !== undefined && order.includes(source) && Object.hasOwn(tabs, source) ? source : "jefferson";
    return {
      sources: order.map(name => ({ name, label: labelOf(name) })),
      tab: {
        source: chosen,
        label: labelOf(chosen),
        body: {
          kind: "table",
          columns: VARIABLES_COLUMNS,
          sentence: undefined,
          entries: tabs[chosen]!.map(entry => "heading" in entry
            ? { kind: "heading" as const, text: entry.heading, colour: "sun" as const }
            : {
              kind: "line" as const,
              id: entry.line,
              name: entry.line,
              shownName: entry.line,
              cells: [{ text: entry.line }, { text: "" }, { text: "" }, { text: "" }],
            }),
        },
      },
    };
  };
}

/** The band a highlighted table line carries in truecolor dark, which is how a case finds it. */
const BAND = createPalette(themeFor("truecolor")).bandBg;

/** The name of the line a frame marks, or nothing when no line is highlighted. */
function marked(rendered: readonly string[]): string | undefined {
  const row = rendered.find(line => line.includes(BAND));
  if (row === undefined) return undefined;
  const text = visible(row).slice(2, -2).trimStart();
  // The gutter draws `✦ ` before the name, so the name is the token after it.
  return text.slice(2).trim().split(/\s+/)[0];
}

/** Two headings and three lines, so a case can watch the highlight skip a heading. */
const skipTab: readonly Entry[] = [
  { heading: "Model" }, { line: "$a" }, { line: "$b" },
  { heading: "Other" }, { line: "$c" },
];

test("V14 j, k and the arrows move the highlight, skipping headings and wrapping", () => {
  const content = frames({ jefferson: skipTab }, ["jefferson"]);
  const view = viewAt({ rows: 12, content });
  const step = (key: string): string | undefined => {
    view.handleInput(key);
    return marked(view.render(76));
  };
  assert.equal(marked(view.render(76)), "$a", "it opens on the first selectable line");
  assert.equal(step("j"), "$b");
  assert.equal(step("j"), "$c", "the heading between them is skipped");
  assert.equal(step("j"), "$a", "and j on the last line wraps");
  assert.equal(step("k"), "$c", "k on the first line wraps back");
  assert.equal(step("k"), "$b", "and moving back returns to the line it came from");
  assert.equal(step("\u001b[A"), "$a", "the up arrow moves as k does");
  assert.equal(step("\u001b[B"), "$b", "and the down arrow as j does");
});

test("V15 an uppercase letter, and a letter no section takes, change nothing", () => {
  let copies = 0;
  const content = frames({ jefferson: skipTab }, ["jefferson"]);
  const view = viewAt({ rows: 12, content, copy: async () => void (copies += 1) });
  const before = view.render(76);
  for (const key of ["J", "V", "C", "x"]) {
    view.handleInput(key);
    assert.deepEqual(view.render(76), before, `${JSON.stringify(key)} changes nothing`);
  }
  assert.equal(copies, 0, "and copies nothing");
});

test("V16 a tab change moves the highlight to the new tab's first line", () => {
  const content = frames({
    jefferson: skipTab, taiknr: [{ heading: "Savings" }, { line: "$taiknr.saved" }],
  }, ["jefferson", "taiknr"]);
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$taiknr.saved");
});

test("V17 a highlight whose line disappears falls back to the first", () => {
  let lines: readonly Entry[] = skipTab;
  const content = (_section: SectionKey, source: string | undefined): ReferenceContent =>
    frames({ jefferson: lines }, ["jefferson"])(_section, source);
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("j");
  view.handleInput("j");
  assert.equal(marked(view.render(76)), "$c");
  lines = [{ heading: "Model" }, { line: "$a" }];
  assert.equal(marked(view.render(76)), "$a", "the first line of what is drawn");
});

test("V18 the highlighted line carries the marker and the theme's selection style", () => {
  const view = viewAt({ rows: 12, content: frames({ jefferson: skipTab }, ["jefferson"]) });
  const rendered = view.render(76);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined);
  assert.ok(visible(row).includes("✦ $a"), "the star cursor, as the painting draws it");
  assert.ok(row.includes(createPalette(themeFor("truecolor")).painting("pink", "✦ ")), "in the painting's pink");
  assert.ok(row.includes(BAND), "on the painting's own selection band");
  assert.ok(row.includes("\x1b[38;2;253;48;100m"), "with the picked name pink too");
  // The marker is what any colour mode shows; only its colours change.
  const indexed = viewAt({ rows: 12, mode: "256color", content: frames({ jefferson: skipTab }, ["jefferson"]) })
    .render(76);
  assert.ok(indexed.some(line => visible(line).includes("✦ $a")), "and the same star in 256 colours");
  assert.equal(indexed.some(line => line.includes("48;2;")), false, "with no 24-bit code");
});

test("V18b the highlighted line stays on the selection where its columns clip", () => {
  // A clipped column ends in a reset, which would end the selection mid-line: the highlight is
  // reopened after every reset inside it, so every column is drawn on `selectedBg` (design D10;
  // spec "The highlighted line"). This value clips in `Shows` and in `Meaning` at both widths.
  const content = (): ReferenceContent => probeContent({
    name: "$path|absolute",
    shows: "/Users/joelleibow/Projects/pi-jefferson",
    number: "12",
    meaning: "the working directory, written in full from the root",
  });
  const selected = createPalette(themeFor("truecolor")).bandBg.slice(2, -1);
  for (const width of [76, 120]) {
    const rendered = viewAt({ rows: 12, content }).render(width);
    const row = rendered.find(line => line.includes(BAND));
    assert.ok(row !== undefined, `${width}: the highlighted line is drawn`);
    const cells = cellsOf(row).slice(2, -2);
    assert.equal(cells.length, width - 4, `${width}: the inner width`);
    for (const cell of cells) {
      assert.equal(cell.bg, selected, `${width}: ${JSON.stringify(cell.char)} is on the selection band`);
    }
  }
});

test("V19 tab and shift+tab cycle the sources and wrap", () => {
  const order = ["jefferson", "taiknr", "other"];
  const content = frames({ jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }], other: [{ line: "$other.x" }] }, order);
  const view = viewAt({ rows: 12, content });
  const strip = (): string => {
    const rendered = view.render(76);
    const row = rendered.find(line => visible(line).includes("◆") || visible(line).includes("◇"));
    return visible(row ?? "").slice(2, -2).trimEnd();
  };
  const says = (label: string): boolean => strip().includes(label);
  view.render(76);
  assert.equal(marked(view.render(76)), "$a");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$taiknr.saved", "the next source in registration order");
  assert.ok(says("taiknr"));
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$other.x");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$a", "tab wraps to Jefferson");
  view.handleInput("\u001b[Z");
  assert.equal(marked(view.render(76)), "$other.x", "and shift+tab wraps back to the last");
});

test("V19b a source registered as `Jefferson` is not drawn in the accent beside Jefferson", () => {
  // D10 holds the selected tab by its source's name, and the label is no name: an extension may
  // register as `Jefferson`, and only the tab in view wears the accent.
  const content = (): ReferenceContent => probeContent({
    sources: [{ name: "jefferson", label: "Jefferson" }, { name: "Jefferson", label: "Jefferson" }],
  });
  const rendered = viewAt({ rows: 12, content }).render(76);
  const strip = rendered.find(line => visible(line).includes("◆") || visible(line).includes("◇"));
  assert.ok(strip !== undefined, "both labels are drawn");
  assert.equal(visible(strip).split("◆").length - 1, 1, "one open marker: the tab in view");
  assert.equal(visible(strip).split("◇").length - 1, 1, "and one shut marker for the other");
});

test("V20 with one source, tab leaves it in view", () => {
  const view = viewAt({ rows: 12, content: frames({ jefferson: [{ line: "$a" }] }, ["jefferson"]) });
  view.render(76);
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$a");
  view.handleInput("\u001b[Z");
  assert.equal(marked(view.render(76)), "$a");
});

test("V21 the source list is read every frame, and a disappeared source falls back", () => {
  let order: string[] = ["jefferson", "taiknr"];
  const tabs = { jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }] };
  const content = (_section: SectionKey, source: string | undefined): ReferenceContent => frames(tabs, order)(_section, source);
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$taiknr.saved");
  // The extension disappears: the builder answers Jefferson's tab, and the view follows it.
  order = ["jefferson"];
  const after = view.render(76);
  assert.equal(marked(after), "$a");
  assert.ok(!visible(after.find(line => visible(line).includes("◆")) ?? "").includes("taiknr"));
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$a", "and the tab key has nowhere else to go");
});

test("V22 a source registering while the overlay is open appears on the next frame", () => {
  let order: string[] = ["jefferson"];
  const tabs = { jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }] };
  const view = viewAt({ rows: 12, content: (section, source) => frames(tabs, order)(section, source) });
  view.render(76);
  assert.equal(marked(view.render(76)), "$a");
  order = ["jefferson", "taiknr"];
  const after = view.render(76);
  assert.ok(visible(after.find(line => visible(line).includes("◆")) ?? "").includes("taiknr"),
    "its tab appears on the next frame");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "$taiknr.saved", "and a key after that frame reaches it");
});

test("V23 the builder's fallback tab is the one drawn, and V24 the first frame asks for none", () => {
  // The view starts holding no source, so the first call is `content(undefined)`; a request for a
  // source the builder does not have answers Jefferson's tab, and the view follows it (design D10).
  const asked: Array<string | undefined> = [];
  const tabs = { jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }] };
  const content = (_section: SectionKey, source: string | undefined): ReferenceContent => {
    asked.push(source);
    const known = source !== undefined && Object.hasOwn(tabs, source) ? source : "jefferson";
    return { sources: [{ name: "jefferson", label: "Jefferson" }, { name: "taiknr", label: "taiknr" }],
      tab: frames(tabs, ["jefferson", "taiknr"])("variables", known).tab };
  };
  const view = viewAt({ rows: 12, content });
  assert.deepEqual(asked, [], "no call before the first render");
  const first = view.render(76);
  assert.deepEqual(asked, [undefined], "the first render asks for no source");
  assert.equal(marked(first), "$a");
  assert.equal(asked.length, 1, "one call per render");
  // A tab the builder answers with Jefferson's tab while the view asked for another source.
  const stale = frames({ jefferson: [{ line: "$a" }] }, ["jefferson", "taiknr"]);
  const following = viewAt({ rows: 12, content: () => stale("variables", undefined) });
  following.render(76);
  assert.equal(marked(following.render(76)), "$a", "the tab drawn is the one the builder answered");
});

test("redgreen S8 copying a name that carries a control character", async () => {
  // A row's spelling may hold anything: the clipboard receives it as written, and the confirmation
  // and the table draw it collapsed, so one line stays one line (design D9).
  const clipboard = fakeCopy();
  const content = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
        entries: [{
          kind: "line", id: "1:1", name: "pom\ndoro", shownName: "pom doro",
          cells: [{ text: "pom doro" }, { text: "" }, { text: "" }, { text: "" }],
        }],
      },
    },
  });
  const view = viewAt({ rows: 12, content, copy: clipboard.copy });
  view.render(76);
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["pom\ndoro"], "the clipboard holds the name as written");
  clipboard.pending[0]!.resolve();
  await flushed();
  const rendered = view.render(76);
  assert.equal(hintRow(rendered), "✦ copied pom doro", "the confirmation draws it collapsed");
  for (const line of rendered) assert.equal(visible(line).includes("\n"), false, "no line carries a newline");
});


// ---- Instruments in the view: its plan, its letter and what each section remembers (task 7.3) ----

/** One hand-built Instruments tab, so a case reads the frame rather than the builder. */
function instrumentsContent(names: readonly string[]): ReferenceContent {
  return {
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: INSTRUMENTS_COLUMNS, sentence: undefined,
        entries: names.map(name => ({
          kind: "line" as const, id: name, name, shownName: name,
          cells: [{ text: name }, { text: "● row 1" }, { text: "Model:" }, { text: "$provider/$model" }],
        })),
      },
    },
  };
}

/** Jefferson's twelve bare names, whose longest is `thinking`: D8's table is drawn from them. */
const shippedNames = ["blank", "spacer", "model", "thinking", "path", "context", "tokens", "cost", "branch",
  "session", "status", "notice"] as const;

/** The widths an Instruments render drew, measured from where its header's labels land. */
function instrumentsPlanAt(width: number): { instrument: number; placed: number; label: number; format: number } {
  const content = (): ReferenceContent => instrumentsContent(shippedNames);
  const view = viewAt({ rows: 12, content });
  view.render(width);
  view.handleInput("i");
  const rendered = view.render(width);
  const header = rendered.find(line => visible(line).slice(2, -2).trimStart().startsWith("instrument"));
  assert.ok(header !== undefined, `${width}: the header row is drawn`);
  const text = visible(header).slice(2, -2);
  const inner = width - 4;
  const at = (label: string): number => text.indexOf(label);
  const instrument = at("instrument");
  const placed = at("in your footer");
  const label = at("label");
  const format = at("default format");
  const next = (from: number, ...after: readonly number[]): number => {
    const found = after.find(one => one !== -1);
    return (found ?? inner) - from;
  };
  return {
    instrument: next(instrument, placed, label, format),
    placed: placed === -1 ? 0 : next(placed, label, format),
    label: label === -1 ? 0 : next(label, format),
    format: format === -1 ? 0 : inner - format,
  };
}

test("redgreen S2 Instruments' width table, measured row by row off the drawn header", () => {
  // D5's own arithmetic: the name gives way last, and then `label`, `in your footer` and
  // `default format` give way in that order.
  assert.deepEqual(instrumentsPlanAt(120), { instrument: 12, placed: 16, label: 24, format: 60 });
  assert.deepEqual(instrumentsPlanAt(78), { instrument: 12, placed: 16, label: 22, format: 20 });
  assert.deepEqual(instrumentsPlanAt(64), { instrument: 12, placed: 16, label: 8, format: 20 });
  assert.deepEqual(instrumentsPlanAt(63), { instrument: 12, placed: 16, label: 0, format: 27 });
  assert.deepEqual(instrumentsPlanAt(56), { instrument: 12, placed: 16, label: 0, format: 20 });
  assert.deepEqual(instrumentsPlanAt(55), { instrument: 12, placed: 0, label: 0, format: 35 });
  assert.deepEqual(instrumentsPlanAt(40), { instrument: 12, placed: 0, label: 0, format: 20 });
  const narrow = instrumentsPlanAt(39);
  assert.equal(narrow.format, 0, "at 39 only the name shows");
  // The name column holds the longest name whole, and a format wider than its column clips.
  const view = viewAt({ rows: 12, content: () => instrumentsContent(["thinking"]) });
  view.render(76);
  view.handleInput("i");
  const row = view.render(76).find(line => visible(line).includes("thinking"));
  assert.ok(row !== undefined);
  assert.ok(visible(row).includes("$provider/$model"), "a 15-column format shows whole in 20 columns");
});

test("redgreen S4 the menu bar reads the sections with their letters, the open one in the accent", () => {
  // The header shows the sections like a menu bar, under the art and above the tab strip, and the mark
  // follows the section in view (design D11; spec "The header shows the sections with their letters").
  const theme = themeFor("truecolor");
  const view = viewAt({
    rows: 30,
    content: (section) => section === "instruments" ? instrumentsContent(["model"]) : probeContent({ name: "$model" }),
  });
  const rendered = view.render(76);
  const menuRow = rendered.find(line => visible(line).includes("m modifiers"));
  assert.ok(menuRow !== undefined, "the menu bar is drawn");
  assert.equal(visible(menuRow).slice(2, -2).trimEnd(), "   v variables    i instruments    r rows    m modifiers");
  const palette = createPalette(theme);
  assert.ok(menuRow.includes(palette.pill(true, "pink", "v", "variables")), "the open section is filled");
  for (const [key, label, colour] of [["i", "instruments", "magenta"], ["r", "rows", "purple"], ["m", "modifiers", "sea"]] as const) {
    assert.ok(menuRow.includes(palette.pill(false, colour, key, label)), `${label} keeps its own pill`);
  }
  const artAt = rendered.findIndex(line => /[█▀▄]/.test(visible(line)));
  const menuAt = rendered.indexOf(menuRow);
  const tabsAt = rendered.findIndex(line => visible(line).includes("◆"));
  assert.equal(menuAt, artAt + 9, "the menu bar follows the band's blank, tagline and blank");
  assert.equal(tabsAt, menuAt + 2, "and the tab strip follows the breathing row");
  // The mark moves with the section in view.
  const paints = createPalette(theme);
  view.handleInput("i");
  const instruments = view.render(76).find(line => visible(line).includes("m modifiers"));
  assert.ok(instruments !== undefined);
  assert.ok(instruments.includes(paints.pill(true, "magenta", "i", "instruments")), "Instruments now is filled");
  assert.ok(instruments.includes(paints.pill(false, "pink", "v", "variables")), "and Variables is not");
  view.handleInput("r");
  const rows = view.render(76).find(line => visible(line).includes("m modifiers"));
  assert.ok(rows !== undefined);
  assert.ok(rows.includes(paints.pill(true, "purple", "r", "rows")), "and then Rows");
  view.handleInput("m");
  const modifiers = view.render(76).find(line => visible(line).includes("m modifiers"));
  assert.ok(modifiers !== undefined);
  assert.ok(modifiers.includes(paints.pill(true, "sea", "m", "modifiers")), "and then Modifiers");
  for (const [key, label, colour] of [["v", "variables", "pink"], ["i", "instruments", "magenta"], ["r", "rows", "purple"]] as const) {
    assert.ok(modifiers.includes(paints.pill(false, colour, key, label)), `${label} is no longer marked`);
  }
});

test("redgreen S5 pressing i opens Instruments, i again changes nothing, and I does nothing", () => {
  const view = viewAt({ rows: 12, content: (section) => section === "instruments"
    ? instrumentsContent(["model"])
    : probeContent({ name: "$model" }) });
  view.render(76);
  const headerOf = (rendered: readonly string[]): string =>
    visible(rendered.find(line => /\b(name|instrument)\b/.test(visible(line))) ?? "");
  assert.ok(headerOf(view.render(76)).includes("name"), "the overlay opens on Variables");
  view.handleInput("i");
  const instruments = view.render(76);
  assert.ok(headerOf(instruments).includes("instrument"), "the header is Instruments'");
  assert.equal(headerOf(instruments).includes("shows"), false);
  view.handleInput("i");
  assert.deepEqual(view.render(76), instruments, "the letter of the section already open changes nothing");
  view.handleInput("I");
  assert.deepEqual(view.render(76), instruments, "an uppercase letter does nothing");
});

test("redgreen S7 each section remembers its tab and its line, and a switch does not carry the offset", () => {
  // Two sections, each with its own sources, so switching can restore what it must and leave no
  // scroll offset behind it (design D10).
  const content = (section: SectionKey, source: string | undefined): ReferenceContent => {
    if (section === "instruments") {
      const chosen = source === "taiknr" ? "taiknr" : "jefferson";
      return {
        sources: [{ name: "jefferson", label: "Jefferson" }, { name: "taiknr", label: "taiknr" }],
        tab: {
          source: chosen, label: chosen,
          body: {
            kind: "table", columns: INSTRUMENTS_COLUMNS, sentence: undefined,
            entries: [
              { kind: "heading" as const, text: "Model", colour: "sun" as const },
              ...[chosen === "taiknr" ? "taiknr.savings" : "model", "thinking", "path"].map(name => ({
                kind: "line" as const, id: name, name, shownName: name,
                cells: [{ text: name }, { text: "" }, { text: "" }, { text: "" }],
              })),
            ],
          },
        },
      };
    }
    return frames({ jefferson: longTab(20), taiknr: [{ line: "$taiknr.saved" }] }, ["jefferson", "taiknr"])(
      section, source);
  };
  const view = viewAt({ rows: 10, content });
  view.render(76);
  // The first visit to Instruments opens on its first tab and its first selectable line.
  view.handleInput("i");
  assert.equal(marked(view.render(76)), "model");
  // Move the tab and the line, then leave and come back: both are restored.
  view.handleInput("\t");
  view.handleInput("j");
  assert.equal(marked(view.render(76)), "thinking");
  view.handleInput("v");
  view.render(76);
  view.handleInput("i");
  const restored = view.render(76);
  assert.equal(marked(restored), "thinking", "Instruments is left on the line it was left on");
  assert.ok(visible(restored.find(line => visible(line).includes("◆")) ?? "").includes("taiknr"),
    "and on the tab it was left on: taiknr is the tab in view");
  // A switch does not carry the offset: with Variables scrolled deep, Instruments draws its own top.
  view.handleInput("v");
  view.render(76);
  for (let step = 0; step < 6; step++) view.handleInput("j");
  assert.equal(marked(view.render(76)), "$v6", "Variables scrolled with its highlight");
  view.handleInput("i");
  const instruments = view.render(76);
  assert.equal(visible(instruments[5]!).includes("Model"), true,
    "the body starts at Instruments' first row, not at the offset Variables was scrolled to");
  // A remembered identity that is gone falls back to the first selectable line.
  view.handleInput("v");
  view.render(76);
  assert.equal(marked(view.render(76)), "$v6", "the highlight is remembered");
  view.handleInput("k");
  view.handleInput("k");
  assert.equal(marked(view.render(76)), "$v4");
});

test("redgreen readiness-R3-3 Instruments' tab strip is read live, and a tab steps to the new source", () => {
  // A registration while Instruments is open appears on the next frame, as Variables' does (D10).
  let order: string[] = ["jefferson"];
  const content = (section: SectionKey, source: string | undefined): ReferenceContent =>
    section === "instruments" ? frames({ jefferson: [{ line: "model" }], taiknr: [{ line: "taiknr.savings" }] }, order)(section, source)
      : frames({ jefferson: [{ line: "$model" }] }, ["jefferson"])(section, source);
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("i");
  const before = view.render(76);
  const strip = (rendered: readonly string[]): string =>
    visible(rendered.find(line => visible(line).includes("◆")) ?? "").slice(2, -2).trimEnd();
  assert.equal(strip(before).trim(), "◆ Jefferson   tab ⇥ for more", "one tab, drawn in the strip");
  order = ["jefferson", "taiknr"];
  const after = view.render(76);
  assert.ok(strip(after).includes("◇ taiknr"), "its tab appears on the next frame");
  assert.ok(strip(after).trim().startsWith("◆ Jefferson"), "after the open one");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "taiknr.savings", "and a tab press reaches it");
});

test("redgreen readiness-R1-7 tab and shift+tab cycle Instruments' sources in order", () => {
  const order = ["jefferson", "jefferson.custom", "taiknr", "other"];
  const tabs = {
    jefferson: [{ line: "model" }],
    "jefferson.custom": [{ line: "pomodoro" }],
    taiknr: [{ line: "taiknr.savings" }],
    other: [{ line: "other.x" }],
  };
  const content = frames(tabs, order);
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("i");
  const strip = (): string => {
    const rendered = view.render(76);
    const row = rendered.find(line => visible(line).includes("◆"));
    return visible(row ?? "").slice(2, -2).trimEnd();
  };
  assert.equal(marked(view.render(76)), "model");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "pomodoro", "the file's own tab follows Jefferson's");
  assert.ok(strip().includes("Configuration") || strip().includes("jefferson.custom"));
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "taiknr.savings");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "other.x");
  view.handleInput("\t");
  assert.equal(marked(view.render(76)), "model", "tab wraps back to Jefferson");
  view.handleInput("\u001b[Z");
  assert.equal(marked(view.render(76)), "other.x", "and shift+tab walks back");
});

test("redgreen readiness-R5-2 a key pressed before the next frame cannot act on the last section's lists", () => {
  // pi runs every key of one input chunk before it renders, so a `tab` in the same chunk as `i` must
  // not step through the previous section's sources (design D10).
  const content = (section: SectionKey, source: string | undefined): ReferenceContent => {
    if (section === "instruments") {
      const chosen = source === "taiknr" ? "taiknr" : "jefferson";
      return {
        sources: [{ name: "jefferson", label: "Jefferson" },
          { name: "jefferson.custom", label: "Configuration" }, { name: "taiknr", label: "taiknr" }],
        tab: {
          source: chosen, label: chosen,
          body: {
            kind: "table", columns: INSTRUMENTS_COLUMNS, sentence: undefined,
            entries: [chosen === "taiknr" ? "taiknr.savings" : "model", "thinking"].map(name => ({
              kind: "line" as const, id: name, name, shownName: name,
              cells: [{ text: name }, { text: "" }, { text: "" }, { text: "" }],
            })),
          },
        },
      };
    }
    return {
      sources: [{ name: "jefferson", label: "Jefferson" }, { name: "taiknr", label: "taiknr" }],
      tab: {
        source: "jefferson", label: "Jefferson",
        body: {
          kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
          entries: ["$a", "$b"].map(name => ({
            kind: "line" as const, id: name, name, shownName: name,
            cells: [{ text: name }, { text: "" }, { text: "" }, { text: "" }],
          })),
        },
      },
    };
  };
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("i");
  view.handleInput("\t");
  view.handleInput("j");
  const drawn = view.render(76);
  assert.equal(marked(drawn), "model", "Instruments' first line, not taiknr's tab");
  // The tab strip marks Jefferson as the tab in view, so neither key changed the source.
  const strip = drawn.find(line => visible(line).includes("◆"));
  assert.ok(strip !== undefined);
  assert.equal(visible(strip).split("◆").length - 1, 1, "one open marker: Jefferson");
  assert.ok(visible(strip).includes("◆ Jefferson"));
  // The window may leave taiknr's label out, but the cue still says more sources exist.
  assert.ok(visible(strip).includes("tab ⇥ for more") || visible(strip).includes("◇ taiknr"));
});

test("redgreen implement-R1-1 enter or c pressed before the next frame copies nothing from the last section", () => {
  // In the same input chunk as a section's letter, the last frame's lines belong to the section being
  // left, so neither copy key may read them, even where an identity is shared (design D10).
  const clipboard = fakeCopy();
  const lineOf = (id: string, name: string) => ({
    kind: "line" as const, id, name, shownName: name,
    cells: [{ text: name }, { text: "" }, { text: "" }, { text: "" }],
  });
  const content = (section: SectionKey): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table",
        columns: section === "instruments" ? INSTRUMENTS_COLUMNS : VARIABLES_COLUMNS,
        sentence: undefined,
        entries: section === "instruments"
          ? [lineOf("shared", "from-instruments")]
          : [lineOf("$a", "$a"), lineOf("shared", "from-variables")],
      },
    },
  });
  const view = viewAt({ rows: 12, content, copy: clipboard.copy });
  view.render(76);
  view.handleInput("i");
  view.render(76);
  view.handleInput("v");
  view.render(76);
  view.handleInput("i");
  view.handleInput("c");
  view.handleInput("\r");
  assert.deepEqual(clipboard.calls, [], "neither key reads the section that was left");
  view.render(76);
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["from-instruments"], "and after the frame, c copies Instruments' line");
});


// ---- Rows in the view: the picture, its pointer, its card and its statement (design D7) ---------

/**
 * One hand-built Rows picture: `count` picture lines, one item each, with the fields a case decides.
 * Every line is `pictureWidth` columns wide so a case reads the frame rather than a builder.
 */
function rowsContent(options: {
  names?: readonly string[]; from?: string; draws?: string; format?: string;
  statement?: Partial<ReferencePictureBody["statement"]>;
  anchors?: readonly (readonly [number, number] | undefined)[];
  cardColour?: ReferencePictureBody["items"][number]["cardColour"];
} = {}): ReferenceContent {
  const names = options.names ?? ["taiknrUsageInTurn"];
  const pictureWidth = 60;
  const labelWidth = 6;
  const lines = names.map((_, at) => ({ label: `row ${at + 1}`, text: "x".repeat(pictureWidth) }));
  const items: ReferencePictureItem[] = names.map((name, at) => {
    const anchor = options.anchors === undefined ? [0, 8] as const : options.anchors[at];
    return {
      id: `1:${at + 1}`,
      name,
      shownName: name,
      lineIndex: at,
      anchor: anchor === undefined ? undefined : { start: anchor[0], width: anchor[1] },
      cardTitle: name,
      cardColour: options.cardColour ?? "sea",
      fields: [
        { label: "from", text: options.from ?? "Jefferson ships it", role: "star", rowCap: CARD_FIELD_ROW_CAP },
        { label: "where", text: `row 1, on the left`, role: "meaning", rowCap: 1 },
        ...(options.draws === undefined
          ? []
          : [{ label: "draws", text: options.draws, role: "meaning" as const, rowCap: 1 }]),
        ...(options.format === undefined
          ? []
          : [{ label: "format", text: options.format, role: "shows" as const, rowCap: CARD_FIELD_ROW_CAP }]),
      ],
    };
  });
  return {
    sources: [],
    tab: {
      source: undefined,
      label: undefined,
      body: {
        kind: "picture",
        caption: "this is your footer, just as it sits under the editor",
        pictureWidth,
        labelWidth,
        pictureLines: lines,
        items,
        statement: {
          label: "read from",
          separator: " ",
          path: "~/pi-jefferson.json",
          italicLabel: true,
          ...options.statement,
        },
      },
    },
  };
}

/** A content function that answers the picture on Rows and a table everywhere else. */
function rowsOnly(body: () => ReferenceContent): (section: SectionKey, source: string | undefined, width: number) => ReferenceContent {
  return (section) => (section === "rows" ? body() : probeContent({ name: "$model" }));
}

// ---- The shipped tree's own content, through its real builders (design D1, D5, D7, D10) ---------

/** Every instant a store created at 0 holds: these cases read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

/** One live sample with a value in every part these cases read (design D1). */
const live: Readings = {
  provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high",
  cwd: "/home/joel/projects/pi-jefferson", home: "/home/joel", branch: "reference-look",
  sessionName: "demo", statuses: new Map<string, string>([["job", "running"]]),
  contextUsage: { tokens: 86_400, contextWindow: 200_000, percent: 43.2 },
  totals: { input: 1_200, output: 340, cacheRead: 20_400, cacheWrite: 3, cost: 0.042 },
  latestResponseUsage: { input: 4_000, output: 1_200, cacheRead: 22_000, cacheWrite: 800 },
  messageCounts: { total: 67, user: 7, assistant: 32, toolCalls: 5, toolResults: 27 },
  cacheRebilling: { cost: 0.051, tokens: 10_697, misses: 3 },
  compactionLimit: undefined,
  compactions: 0,
  notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } },
  instants: zeroInstants,
  sampledAt: 0,
};

/** A content function over the shipped tree: one written document, and the read it left behind. */
function builtContent(written?: unknown, sample: Readings = live) {
  const read = readThroughSource(written);
  return {
    read,
    content: (section: SectionKey, source: string | undefined, width: number): ReferenceContent =>
      referenceContent({
        sample, registry: read.registry, configuration: read.configuration, theme: themeFor("truecolor"), record: () => {},
      }, section, source, width),
  };
}

/** One picture body from a content function, or a failure naming the shape it answered instead. */
function pictureIn(content: ReferenceContent): ReferencePictureBody {
  assert.equal(content.tab.body.kind, "picture", "the tab answers a picture");
  return content.tab.body as ReferencePictureBody;
}

test("redgreen S5 r opens Rows and r again changes nothing", () => {
  const content = (section: SectionKey): ReferenceContent => section === "rows"
    ? rowsContent()
    : probeContent({ name: "$model" });
  const view = viewAt({ rows: 24, content });
  view.render(76);
  view.handleInput("r");
  const rows = view.render(76);
  const drawn = rows.map(visible);
  assert.ok(drawn.some(line => line.includes("this is your footer, just as it sits under the editor")),
    "the caption is drawn");
  assert.ok(drawn.some(line => line.includes("row 1")), "and the picture's first row label");
  view.handleInput("r");
  assert.deepEqual(view.render(76), rows, "the letter of the section already open changes nothing");
});

test("redgreen structural-S5R1-6 j walks two items carrying one name, and c copies the one marked", async () => {
  // A row may place one instrument twice: the highlight is held by the placement's identity, so both
  // items are reachable and each copies its own text (design D9).
  const clipboard = fakeCopy();
  const content = (): ReferenceContent => rowsContent({ names: ["spacer", "spacer"], anchors: [[0, 4], [20, 4]] });
  const view = viewAt({ rows: 24, content, copy: clipboard.copy });
  view.render(76);
  view.handleInput("r");
  const first = view.render(76);
  const pointer = (rendered: readonly string[]): number => {
    const line = rendered.find(one => visible(one).slice(2, -2).trim() === "✦");
    return line === undefined ? -1 : visible(line).indexOf("✦");
  };
  const at = pointer(first);
  assert.notEqual(at, -1, "the pointer is drawn");
  view.handleInput("j");
  const second = view.render(76);
  assert.notEqual(pointer(second), at, "and j moves the pointer to the other item's column");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["spacer"]);
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)), "✦ copied spacer");
});

test("redgreen S6 Rows offers no source key, and its statement draws under the card", () => {
  // Rows is one page: `tab` and `shift+tab` change nothing, the hints name no source key, and the
  // statement's outcome and path show whole at 76 columns (design D7).
  const content = (): ReferenceContent => rowsContent({
    statement: { label: "rejected; the default row draws", separator: " · ", path: "~/pi-jefferson.json", italicLabel: false, detail: "the rows value is not a list" },
  });
  const view = viewAt({ rows: 30, content });
  view.render(76);
  view.handleInput("r");
  const rendered = view.render(76);
  const rows = rendered.map(visible);
  assert.equal(hintRow(rendered), hintLine(false), "the hints name no key that does nothing");
  assert.equal(rows.some(line => line.includes("tab ⇥ for more")), false, "and the strip is not drawn");
  const lead = rendered.find(line => visible(line).includes("rejected; the default row draws"));
  assert.ok(lead !== undefined, "the statement's lead is drawn");
  assert.ok(visible(lead).includes("rejected; the default row draws · ~/pi-jefferson.json"),
    "the outcome and the path show whole");
  assert.ok(rows.some(line => line.includes("the rows value is not a list")), "and the reason under it");
  // The tab keys change nothing, because Rows has no source to step to.
  const before = view.render(76);
  view.handleInput("\t");
  assert.deepEqual(view.render(76), before);
  view.handleInput("\u001b[Z");
  assert.deepEqual(view.render(76), before);
});

test("redgreen S7 a first visit to Rows opens at its top, and Rows remembers its line", () => {
  // Variables scrolled and `r` pressed for the first time: the picture's first item is picked, and a
  // line Rows was left on is the line it returns to (design D10).
  const variables = frames({ jefferson: longTab(20) }, ["jefferson"]);
  const content = (section: SectionKey, source: string | undefined): ReferenceContent => section === "rows"
    ? rowsContent({ names: ["spacer", "spacer", "context"], anchors: [[0, 4], [20, 4], [40, 4]] })
    : variables(section, source);
  const view = viewAt({ rows: 24, content });
  view.render(76);
  for (let step = 0; step < 6; step++) view.handleInput("j");
  assert.equal(marked(view.render(76)), "$v6", "Variables scrolled");
  view.handleInput("r");
  const first = view.render(76);
  const pointer = (rendered: readonly string[]): string => {
    const line = rendered.find(one => visible(one).slice(2, -2).trim() === "✦");
    return line === undefined ? "" : String(visible(line).indexOf("✦"));
  };
  const start = pointer(first);
  view.handleInput("j");
  view.handleInput("j");
  const third = pointer(view.render(76));
  assert.notEqual(third, start, "the pointer moved along the picture");
  view.handleInput("v");
  view.render(76);
  view.handleInput("r");
  assert.equal(pointer(view.render(76)), third, "Rows is left on the item it was left on");
});

test("redgreen look-E2 the picked instrument is underlined on the band, and the star points to its card", () => {
  // The picked placement is underlined inside the band, the star drops from its middle, and the card
  // names it, frames it in its own colour, and says where it is and where it comes from (design D7).
  const content = (): ReferenceContent => rowsContent({
    names: ["path", "other"], anchors: [[4, 10], [4, 10]], format: "$path",
  });
  const rendered = viewAt({ rows: 34, content }).render(78);
  const drawn = rendered.map(visible);
  assert.ok(drawn.some(line => line.includes("row 1")), "the picture's label is drawn");
  // The picked row's label is the painting's pink, and the other's is the quieter role (design D1).
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(rendered.some(line => line.includes(paints.role("name", "row 1 ", true))), "the picked row's label is the pink name");
  assert.ok(rendered.some(line => line.includes(paints.role("quieter", "row 2 "))), "and an unpicked row's is quieter");
  const banded = rendered.filter(line => line.includes(paints.bandBg));
  assert.equal(banded.length, 1, "one picture line carries the band");
  assert.ok(banded[0]!.includes("\x1b[4m"), "and the underline inside it");
  // The pointer drops from the anchor's middle, in the painting's pink, as the mock draws it (design D1, D7).
  const underlined = stylesOf(banded[0]!).flatMap((style, at) => (style.underline ? [at] : []));
  assert.equal(underlined.length, 10, "the anchor's ten columns are underlined");
  const pointer = rendered.find(line => visible(line).slice(2, -2).trim() === "✦");
  assert.ok(pointer !== undefined, "the pointer is drawn");
  assert.equal(visible(pointer).indexOf("✦"), underlined[0]! + Math.floor(underlined.length / 2),
    "and drops from the underlined text's middle");
  assert.ok(pointer.includes(paints.painting("pink", "✦")), "in the painting's pink");
  const star = rendered.find(line => visible(line).includes("✦ path"));
  assert.ok(star !== undefined, "the card's title names the instrument");
  assert.ok(drawn.some(line => line.includes("row 1, on the left")), "and the card says where it sits");
  assert.ok(drawn.some(line => line.includes("Jefferson ships it")), "and where it comes from");
  assert.ok(drawn.some(line => line.includes("read from")), "with the statement beneath it");
});

test("redgreen look-E3 a picked instrument's own background covers its columns and the underline holds", () => {
  // An instrument may draw its own background: the band reopens after every code that closes it, so
  // the underline holds across the whole anchor and the instrument's own fill stays in its columns.
  // The picture is the footer's own, through the row's real builder (design D4, D7, D10;
  // `prototype-p1-derek.md` Result 4).
  const { content } = builtContent({
    instruments: {
      saved: { format: "$model|underline $model", label: "", style: { bg: "#003060" } },
      trail: { format: "trail", label: "" },
    },
    rows: [[{ instrument: "saved" }, { instrument: "trail" }]],
  });
  const view = viewAt({ rows: 34, content });
  view.render(78);
  view.handleInput("r");
  const rendered = view.render(78);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined, "the picked row is drawn");
  const body = pictureIn(content("rows", undefined, 74));
  const item = body.items[0]!;
  assert.ok(item.anchor !== undefined, "the styled placement has an anchor");
  // The picture's own inset, label and left border come before its text, inside the frame's `│ `.
  const textAt = 2 + 2 + body.labelWidth + 2;
  const styles = stylesOf(row).slice(textAt + item.anchor.start, textAt + item.anchor.start + item.anchor.width);
  assert.equal(styles.length, item.anchor.width, "the anchor's own columns are drawn");
  for (const [at, style] of styles.entries()) {
    assert.equal(style.underline, true, `the underline holds on the anchor's column ${at}`);
    assert.equal(style.bg, "48;2;0;48;96", `the instrument's own fill is in force on its column ${at}`);
  }
  assert.ok(row.includes("\x1b[48;2;0;48;96m"), "the instrument's own background is drawn in its columns");
  // Outside the anchor nothing is underlined: the underline closes at the anchor's last column, and
  // the neighbouring cell draws as it does unpicked.
  const after = stylesOf(row).slice(textAt + item.anchor.start + item.anchor.width, textAt + item.anchor.start + item.anchor.width + 5);
  for (const style of after) assert.equal(style.underline, false, "and closes past the anchor");
  assert.ok(row.includes("trail"), "the neighbour keeps its own text");
  // That placement writes its underline-off and its background-off side by side, so each reopen covers
  // for the other. Here each close stands alone inside the anchor: an underlined piece with no
  // background after it, and a bar whose filled columns alone carry a background (spec 'Band and
  // underline reopen inside styled placements').
  const alone = [
    ["an underline's close", { format: "$model|underline $model", label: "" }],
    ["a fill's close", { format: "$bar(contextPercent)", label: "", fill: { bg: "#003060" } }],
  ] as const;
  for (const [name, styled] of alone) {
    const built = builtContent({
      instruments: { styled, trail: { format: "trail", label: "" } },
      rows: [[{ instrument: "styled" }, { instrument: "trail" }]],
    }).content;
    const picked = viewAt({ rows: 34, content: built });
    picked.render(78);
    picked.handleInput("r");
    const line = picked.render(78).find(one => one.includes(BAND));
    assert.ok(line !== undefined, `${name}: the picked row is drawn`);
    const picture = pictureIn(built("rows", undefined, 74));
    const anchor = picture.items[0]!.anchor;
    assert.ok(anchor !== undefined && anchor.width > 0, `${name}: the styled placement has an anchor`);
    const from = 2 + 2 + picture.labelWidth + 2 + anchor.start;
    const marks = stylesOf(line).slice(from, from + anchor.width);
    assert.equal(marks.length, anchor.width, `${name}: the anchor's own columns are drawn`);
    for (const [at, style] of marks.entries()) {
      assert.equal(style.underline, true, `${name}: the underline holds on the anchor's column ${at}`);
      assert.ok(style.bg !== undefined, `${name}: a background is in force on the anchor's column ${at}`);
    }
  }
});

test("redgreen look-E4 a placement with no drawn columns drops its pointer from row N, and the card says why", () => {
  // Four ways to draw nothing, and each says its own thing: past the tenth, an empty draw, a squeeze,
  // and no live sample (design D4, D7).
  const cases: ReadonlyArray<readonly [string, ReferenceContent]> = [
    ["past the tenth", rowsContent({ names: ["spacer"], anchors: [undefined], draws: "not drawn (past the tenth)" })],
    ["spacer", rowsContent({ names: ["spacer"], anchors: [undefined], format: "(draws nothing)" })],
    ["squeezed", rowsContent({ names: ["spacer"], anchors: [undefined], draws: "not drawn (no columns left in this row)" })],
    ["no sample", rowsContent({ names: ["blank"], anchors: [undefined], format: "(draws nothing)" })],
  ];
  for (const [name, content] of cases) {
    const rendered = viewAt({ rows: 34, content: () => content }).render(78);
    assert.equal(rendered.some(line => line.includes("\x1b[4m")), false, `${name}: nothing is underlined`);
    const pointer = rendered.find(line => visible(line).slice(2, -2).trim() === "✦");
    assert.ok(pointer !== undefined, `${name}: the pointer is drawn`);
    // The pointer drops from the middle of the `row N` label, which starts after the header inset.
    const at = visible(pointer).indexOf("✦");
    assert.equal(at, 2 + HEADER_INSET + Math.floor(visibleWidth("row 1") / 2),
      `${name}: the pointer drops from the label's middle`);
  }
  // The card says why only for the two ways the footer's own columns are the reason: the reader sees
  // a `draws` line for a placement past the tenth and none for an empty draw, whose card says what
  // it draws instead (design D7).
  const cardOf = (content: ReferenceContent): string[] =>
    viewAt({ rows: 34, content: () => content }).render(78).map(innerOf);
  /** Whether a card draws the field a key names, in the card's own key column. */
  const hasField = (lines: readonly string[], key: string): boolean =>
    lines.some(line => line.trimStart().replace(/^│\s*/, "").startsWith(`${key} `));
  const pastDrawn = cardOf(cases[0]![1]);
  assert.ok(hasField(pastDrawn, "draws"), "the past-tenth card says why it is not drawn");
  assert.ok(pastDrawn.some(line => line.includes("not drawn (past the tenth)")), "in the rule's own words");
  const emptyDrawn = cardOf(cases[1]![1]);
  assert.equal(hasField(emptyDrawn, "draws"), false, "an empty draw gets no `draws` field");
  assert.ok(emptyDrawn.some(line => line.includes("(draws nothing)")), "and its `format` field says it draws nothing");
});

test("redgreen look-picture-walk Rows frames the live picture, walks placements in row order, and copies the written name", async () => {
  // The picture is framed by its own edges and labelled `row N`, the highlight walks the placements
  // in row and written order so `c` copies each spelling as the row wrote it, and the statement is a
  // wrapped reason under an italic `read from` (design D1, D7).
  const clipboard = fakeCopy();
  const content = (): ReferenceContent => rowsContent({
    names: ["spacer", "spacer", "context"], anchors: [[0, 4], [20, 4], [40, 4]],
    statement: { label: "no configuration file", separator: " · ", path: "~/pi-jefferson.json", italicLabel: false, detail: "the default row draws" },
  });
  const view = viewAt({ rows: 34, content, copy: clipboard.copy });
  view.render(78);
  view.handleInput("r");
  const rendered = view.render(78);
  const drawn = rendered.map(innerOf);
  assert.ok(drawn.some(line => line.includes("╭")), "the picture is framed");
  assert.ok(drawn.some(line => line.includes("row 1")), "with its row labels");
  assert.ok(drawn.some(line => line.includes("this is your footer")), "the caption above it");
  assert.ok(drawn.some(line => line.includes("no configuration file")), "and the statement under the card");
  // The caption is quieter and italic; the picture's edges meet its sides in the quiet border; the
  // pointer's star and stem take the painting's pink and every border cell of the card the card's
  // colour; and a blank row stands above the statement, whose outcome is quieter and whose path and
  // reason are the meaning role (design D1, D7).
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(rendered.some(line => line.includes(
    paints.role("quieter", "this is your footer, just as it sits under the editor", false, { italic: true }))),
  "the caption is quieter, italic");
  const top = drawn.findIndex(line => line.trimStart().startsWith("╭"));
  const row = drawn.findIndex(line => line.includes("row 1"));
  const bottom = drawn.findIndex((line, at) => at > top && line.trimStart().startsWith("╰"));
  assert.equal(drawn[top]!.indexOf("╭"), drawn[row]!.indexOf("│"), "the picture's top edge meets its left side");
  for (const at of [top, bottom]) {
    assert.equal(drawn[at]!.trimEnd().length, drawn[row]!.trimEnd().length, `line ${at}: an edge meets the right side`);
  }
  for (const at of [top, row, bottom]) {
    assert.ok(furnitureOf(rendered[at]!).every(cell => cell.fg === fgOf(paints.border("─"))), `line ${at}: the quiet border`);
  }
  const pointer = drawn.findIndex(line => line.trim() === "✦");
  assert.equal(drawn[pointer + 1]!.trim(), "│", "the pointer's stem is under its star");
  assert.equal(drawn[pointer + 1]!.indexOf("│"), drawn[pointer]!.indexOf("✦"), "in the same column");
  for (const at of [pointer, pointer + 1]) {
    assert.ok(furnitureOf(rendered[at]!).every(cell => cell.fg === fgOf(paints.painting("pink", "─"))),
      `line ${at}: the pointer is the painting's pink`);
  }
  const cardBottom = drawn.findIndex((line, at) => at > pointer && line.trimStart().startsWith("╰"));
  for (let at = pointer + 2; at <= cardBottom; at++) {
    assert.ok(furnitureOf(rendered[at]!).every(cell => cell.fg === fgOf(paints.painting("sea", "─"))),
      `line ${at}: the card's border is the card's colour`);
  }
  const from = rendered.find(line => visible(line).includes("Jefferson ships it"));
  assert.ok(from !== undefined, "the card's `from` field is drawn");
  assert.equal(cellsOf(from).find(cell => cell.char === "f")?.fg, fgOf(paints.role("quieter", "f")), "and its key is quieter");
  assert.equal(drawn[cardBottom + 1]!.trim(), "", "a blank row stands above the statement");
  assert.ok(rendered[cardBottom + 2]!.includes(paints.role("quieter", "no configuration file")), "its outcome is quieter");
  assert.ok(rendered[cardBottom + 2]!.includes(paints.role("meaning", "~/pi-jefferson.json")), "its path the meaning role");
  assert.ok(rendered[cardBottom + 3]!.includes(paints.role("meaning", "the default row draws")), "and so is its reason");
  // The caption, the statement's outcome and its reason each start in the column the card's own
  // border does, the header's inset (design D5, D7).
  const inset = drawn[cardBottom]!.indexOf("╰");
  const caption = drawn.find(line => line.includes("this is your footer"))!;
  for (const [what, line] of [["the caption", caption], ["the outcome", drawn[cardBottom + 2]!], ["the reason", drawn[cardBottom + 3]!]] as const) {
    assert.equal(line.length - line.trimStart().length, inset, `${what} starts in the card's own column`);
  }
  // The highlight walks the placements in written order, and each copy carries that placement's own
  // spelling, so two placements carrying one name are both reachable in turn.
  const written = ["spacer", "spacer", "context"];
  for (const [step, expected] of written.entries()) {
    view.handleInput("c");
    assert.deepEqual(clipboard.calls.at(-1), expected, `step ${step} copies ${expected}`);
    clipboard.pending.at(-1)!.resolve();
    await flushed();
    if (step < written.length - 1) view.handleInput("j");
  }
  assert.deepEqual(clipboard.calls, written, "every placement copied its own spelling, in written order");
});

test("redgreen look-picture-card a card's title clips inside its border, and its fields and reason wrap to their caps", () => {
  // The card's title is one-row text inside its own border: both corners stay and the name ends in
  // `…`; a wrapped field and a wrapped reason stop at their caps, each last row ending in `…`; and
  // the statement's `read from` label is italic when the statement says so (design D5, D7).
  const name = `context${"x".repeat(90)}`;
  const format = "$contextPercent ".repeat(14).trim();
  const reason = "the rows value is not a list, and this reason runs on far enough to take three whole rows of the body and then some more words so that the cap is reached and passed";
  const content = (): ReferenceContent => rowsContent({
    names: [name], anchors: [[0, 8]], format,
    statement: { label: "read from", separator: " ", path: "~/pi-jefferson.json", italicLabel: true, detail: reason },
  });
  const rendered = viewAt({ rows: 34, content }).render(78);
  const drawn = rendered.map(innerOf);
  // The card's own colour is `colourFor` of the placement's name, so the case reads it off the body.
  const body = pictureIn(content());
  const title = rendered.find(line => innerOf(line).trimStart().startsWith("╭─") && innerOf(line).includes("✦"));
  assert.ok(title !== undefined, "the card's title row is drawn");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(title.includes(paints.painting(body.items[0]!.cardColour, "╭─")), "with its left corner in the card's colour");
  assert.ok(innerOf(title).trimEnd().endsWith("╮"), "and its right corner drawn");
  assert.ok(innerOf(title).includes("…"), `the long name clips with a mark: ${JSON.stringify(innerOf(title))}`);
  // Every row of the card, the clipped title's included, ends in the picture's own right column (design D7).
  const pictureEnd = drawn.find(line => line.trimStart().startsWith("row 1"))?.trimEnd().length;
  assert.ok(pictureEnd !== undefined, "the picture's row is drawn");
  const cardTop = drawn.findIndex(line => line.trimStart().startsWith("╭─") && line.includes("✦"));
  const cardEnd = drawn.findIndex((line, at) => at > cardTop && line.trimStart().startsWith("╰"));
  for (let at = cardTop; at <= cardEnd; at++) {
    assert.equal(drawn[at]!.trimEnd().length, pictureEnd, `line ${at}: the card ends where the picture does`);
  }
  // The wrapped `format` field takes its cap of rows and marks the cut.
  const formatRows = drawn.filter(line => line.includes("$contextPercent"));
  assert.equal(formatRows.length, CARD_FIELD_ROW_CAP, "the format field takes its two rows");
  assert.ok(formatRows.at(-1)!.includes("…"), `and its last marks the cut: ${JSON.stringify(formatRows.at(-1))}`);
  assert.ok(formatRows[0]!.includes("format ") && !formatRows[1]!.includes("format "),
    "and its key stands on the first row only");
  // The reason wraps under the statement's own lead to its cap, the last row marked.
  const reasonRows = drawn.filter(line => line.includes("the rows value is not a list") || line.includes("rows of the body"));
  assert.equal(reasonRows.length, 2, "the reason takes its two rows");
  assert.ok(reasonRows.at(-1)!.includes("…"), `and its last marks the cut: ${JSON.stringify(reasonRows.at(-1))}`);
  const label = rendered.find(line => line.includes("read from"));
  assert.ok(label !== undefined, "the statement's label draws");
  assert.ok(label.includes(paints.role("quieter", "read from", false, { italic: true })), "and it is italic");
  // An unbroken value fills its wrap width to the column, so the card's interior and the statement
  // must each wrap at their own width, or the border's clip silently takes the cut's `…` (design D5's
  // wrap widths, `cardWidth - 14` among them).
  const unbroken = (): ReferenceContent => rowsContent({
    names: ["context"], anchors: [[0, 8]], from: "y".repeat(200),
    statement: { label: "rejected; the default row draws", separator: " · ", path: "~/pi-jefferson.json", italicLabel: false, detail: "z".repeat(300) },
  });
  const filled = viewAt({ rows: 34, content: unbroken }).render(78).map(innerOf);
  const fromRows = filled.filter(line => line.includes("yyyy"));
  assert.equal(fromRows.length, CARD_FIELD_ROW_CAP, "the unbroken field takes its two rows");
  assert.ok(fromRows.at(-1)!.includes("…"), "and its last still marks the cut");
  const zRows = filled.filter(line => line.includes("zzzz"));
  assert.equal(zRows.length, 2, "the unbroken reason takes its two rows");
  assert.equal(zRows[0]!.includes("…"), false, "its first whole");
  assert.ok(zRows.at(-1)!.includes("…"), "and its last marking the cut");
});

test("redgreen look-picture-empty an empty picture body draws caption, picture, and statement with no pointer or card", () => {
  // A body with no items is a shape the type allows though the builder never makes one: nothing is
  // highlighted, and nothing draws a band, an underline, a pointer or a card (design D7).
  const content = (): ReferenceContent => {
    const base = rowsContent({ names: [] });
    return base;
  };
  const view = viewAt({ rows: 34, content });
  view.render(78);
  view.handleInput("r");
  const rendered = view.render(78);
  const drawn = rendered.map(visible);
  assert.ok(drawn.some(line => line.includes("this is your footer")), "the caption is drawn");
  assert.ok(drawn.some(line => line.includes("read from")), "and the statement");
  assert.equal(rendered.some(line => visible(line).slice(2, -2).trim() === "✦"), false, "with no pointer");
  assert.equal(rendered.some(line => line.includes("\x1b[4m")), false, "and no underline");
  const before = view.render(78);
  for (const key of ["j", "k", "c"]) {
    view.handleInput(key);
    assert.deepEqual(view.render(78), before, `${key} changes nothing`);
  }
});

test("redgreen look-rows-76 a rejected statement at 76 columns keeps the outcome whole and wraps the reason", () => {
  // The outcome precedes the path, so a clip takes the path's end while the outcome words stay whole,
  // and a reason longer than one row wraps beneath it to its own cap (design D5, D7).
  const reason = "instrument \"context\"'s fill needs a bar, and the file was rejected for it";
  const content = (): ReferenceContent => rowsContent({
    statement: {
      label: "rejected; the default row draws", separator: " · ", path: "/a/very/long/path/outside/home/pi-jefferson.json",
      italicLabel: false, detail: reason,
    },
  });
  const rendered = viewAt({ rows: 34, content }).render(76);
  const lead = rendered.find(line => visible(line).includes("rejected; the default row draws"));
  assert.ok(lead !== undefined, "the lead is drawn");
  assert.ok(visible(lead).includes("rejected; the default row draws · "), "the outcome shows whole before the path");
  assert.ok(visible(lead).slice(2, -2).trimEnd().endsWith("…"), "and the path clips at its end");
  const detail = rendered.filter(line => visible(line).includes("instrument \"context\""));
  assert.ok(detail.length >= 1, "the reason is drawn");
});

test("redgreen look-picture-narrow narrow picture renders never throw and stay inside the frame", () => {
  // Below the overlay's minimum the picture keeps no look of its own beyond the frame's clip: every
  // column count is clamped, so no render throws and every line is the render's width (design D5).
  const content = (): ReferenceContent => rowsContent({
    names: ["path"], anchors: [[0, 8]], format: "$path",
    statement: { label: "rejected; the default row draws", separator: " · ", path: "~/pi-jefferson.json", italicLabel: false, detail: "a reason long enough to wrap onto its second row, twice over" },
  });
  const view = viewAt({ rows: 24, content });
  view.render(78);
  view.handleInput("r");
  for (const width of [40, 20, 8, 6, 4, 3, 2, 1]) {
    let rendered: string[] = [];
    assert.doesNotThrow(() => { rendered = view.render(width); }, `${width} columns`);
    for (const line of rendered) {
      assert.equal(visible(line).length, width, `${width}: ${JSON.stringify(visible(line))}`);
    }
    if (width >= 4) {
      for (const line of rendered) {
        assert.match(visible(line)[0] ?? "", /[│╭╰]/, `${width}: a left edge`);
        assert.match(visible(line).at(-1) ?? "", /[│╮╯]/, `${width}: a right edge`);
      }
    }
  }
});

test("redgreen look-picture-light on a light theme every Rows element draws design D1's light role", () => {
  // A light terminal adapts every readable piece of the card and keeps the painting's furniture: the
  // title name is the theme's text, the border its own colour, and the band the theme's selection.
  const light = themeFor("truecolor", "light");
  const paints = createPalette(light);
  const content = (): ReferenceContent => rowsContent({
    names: ["path", "other"], anchors: [[0, 8], [0, 8]], format: "$path", cardColour: "sea",
  });
  const view = createReferenceView({
    theme: light,
    rows: () => 34,
    requestRender: () => {},
    content: (_section, _source, _width) => content(),
    copy: async () => {},
    close: () => {},
  });
  view.render(78);
  view.handleInput("r");
  const rendered = view.render(78);
  const title = rendered.find(line => visible(line).includes("✦ path"));
  assert.ok(title !== undefined, "the card's title is drawn");
  assert.ok(title.includes(light.getFgAnsi("text")), "the name takes the theme's own text");
  assert.ok(title.includes(paints.painting("sea", "╭─")), "and the border keeps the painting");
  // The title's star is furniture and keeps the card's colour; only the name after it is text, which
  // a light terminal draws in its own colour (design D1; owner-rulings.md R4 Q1 B).
  const sea = paints.painting("sea", "✦");
  const seaFg = sea.slice(0, sea.indexOf("✦"));
  const fgBefore = (line: string): string | undefined =>
    line.slice(0, line.indexOf("✦")).match(/\x1b\[38;[0-9;]*m/g)?.at(-1);
  assert.equal(fgBefore(title), seaFg, "and the title's star keeps the card's colour");
  assert.ok(title.includes(paints.painting("sea", " ✦", { bold: true })), "bold, as the mock's whole title is");
  const pointer = rendered.find(line => visible(line).slice(2, -2).trim() === "✦");
  const pink = paints.painting("pink", "✦");
  assert.ok(pointer !== undefined && fgBefore(pointer) === pink.slice(0, pink.indexOf("✦")), "and the pointer keeps the painting's pink");
  const readFrom = rendered.find(line => visible(line).includes("read from"));
  assert.ok(readFrom !== undefined && readFrom.includes(paints.role("quieter", "read from", false, { italic: true })),
    "`read from` is the theme's muted, italic");
  assert.equal(rendered.some(line => line.includes(light.getBgAnsi("selectedBg"))), true, "the band is the theme's selection");
  const from = rendered.find(line => visible(line).includes("Jefferson ships it"));
  assert.ok(from !== undefined && from.includes(light.getFgAnsi("text")), "`from` takes the theme's text");
  const keys = rendered.find(line => visible(line).includes("format"));
  assert.ok(keys !== undefined && keys.includes(light.getFgAnsi("muted")), "the card's keys are muted");
  // The picked row's own `row N` label is readable text like any other, so it takes the theme's text
  // rather than the painting's pink (design D1's light column; owner-rulings.md R4 Q1 B).
  const label = rendered.find(line => innerOf(line).trimStart().startsWith("row 1"));
  assert.ok(label !== undefined, "the picked row's label is drawn");
  assert.ok(label.includes(`${light.getFgAnsi("text")}\x1b[1mrow 1`), "and it is the theme's own text, bold");
  // An unpicked label is quieter than any readable text, so on light it takes the theme's muted.
  const unpicked = rendered.find(line => innerOf(line).trimStart().startsWith("row 2"));
  assert.ok(unpicked !== undefined, "the unpicked row's label is drawn");
  assert.ok(unpicked.includes(`${light.getFgAnsi("muted")}row 2`), "and it is the theme's muted");
  // The rest of design D1's light column for Rows: the caption muted and italic, the picture's border
  // the quiet border token, the pointer's stem the painting's pink, every border cell of the card the
  // card's colour, `where` and the path muted, and `format` the theme's text.
  assert.ok(rendered.some(line => line.includes(
    paints.role("quieter", "this is your footer, just as it sits under the editor", false, { italic: true }))),
  "the caption is the theme's muted, italic");
  const drawn = rendered.map(innerOf);
  const top = drawn.findIndex(line => line.trimStart().startsWith("╭"));
  const bottom = drawn.findIndex((line, at) => at > top && line.trimStart().startsWith("╰"));
  for (let at = top; at <= bottom; at++) {
    assert.ok(furnitureOf(rendered[at]!).every(cell => cell.fg === fgOf(paints.border("─"))), `line ${at}: the quiet border token`);
  }
  const star = drawn.findIndex(line => line.trim() === "✦");
  assert.ok(furnitureOf(rendered[star + 1]!).every(cell => cell.fg === fgOf(paints.painting("pink", "─"))), "the stem is the painting's pink");
  const cardBottom = drawn.findIndex((line, at) => at > star && line.trimStart().startsWith("╰"));
  for (let at = star + 2; at <= cardBottom; at++) {
    assert.ok(furnitureOf(rendered[at]!).every(cell => cell.fg === fgOf(paints.painting("sea", "─"))), `line ${at}: the card's colour`);
  }
  assert.ok(rendered.some(line => line.includes(paints.role("meaning", "row 1, on the left"))), "`where` is the theme's muted");
  assert.ok(rendered.some(line => line.includes(paints.role("shows", "$path"))), "`format` is the theme's text");
  assert.ok(rendered.some(line => line.includes(paints.role("meaning", "~/pi-jefferson.json"))), "and the path is muted");
});

/**
 * One rejected Rows picture of `count` labelled rows with a card under every placement: at six rows
 * the body's core is eight rows (the picked row, a five-row card, and a two-row statement), which is
 * design D7's own floor arithmetic.
 */
function rejectedPicture(count: number): ReferenceContent {
  const names = Array.from({ length: count }, (_, at) => `line${at}`);
  return rowsContent({
    names,
    anchors: names.map((_, at) => [at * 4, 4] as const),
    format: "$model",
    statement: {
      label: "rejected; the default row draws", separator: " · ", path: "~/pi-jefferson.json",
      italicLabel: false, detail: "the rows value is not a list",
    },
  });
}

/** One render of that picture at a body height, at 78 columns, with Rows open and row 1 picked. */
function pictureAt(body: number, count = 6): string[] {
  const view = viewAt({ rows: body + 4, content: () => rejectedPicture(count) });
  view.render(78);
  view.handleInput("r");
  return view.render(78).map(innerOf);
}

/** The picture rows a body draws, as the row numbers its own labels name. */
function rowsDrawn(drawn: readonly string[]): number[] {
  return drawn.flatMap(line => {
    const match = /^row (\d+) /.exec(line.trimStart());
    return match === null ? [] : [Number(match[1])];
  });
}

test("redgreen look-picture-floor connectors take five rows when something is picked, so the core survives the floor", () => {
  // The core is the picked row, its card and the statement (eight rows here), and the connectors are
  // the picture's two edges, the pointer's two rows and the blank above the statement: five rows
  // with something picked and three without. A four-row block left one row of surplus that
  // `rows.slice` then took from the statement's own bottom, losing the file's reason (design D7).
  const core = 8;
  for (const body of [ROWS_BODY_FLOOR, ROWS_BODY_FLOOR - 1, core + 6, core + 5, core + 4]) {
    const drawn = pictureAt(body);
    assert.ok(drawn.some(line => line.trimStart().startsWith("row 1")), `body ${body}: the picked row draws`);
    assert.ok(drawn.some(line => line.includes("✦ line0")), `body ${body}: its card draws`);
    assert.ok(drawn.some(line => line.includes("rejected; the default row draws")), `body ${body}: the outcome draws`);
    assert.ok(drawn.some(line => line.includes("the rows value is not a list")), `body ${body}: and the reason`);
  }
  // The caption takes the row under the connectors, and the pointer's own rows the row below it.
  assert.equal(pictureAt(core + 6).some(line => line.includes("this is your footer")), true,
    "the caption draws at core + 6");
  assert.equal(pictureAt(core + 5).some(line => line.includes("this is your footer")), false,
    "and not at core + 5");
  const pointer = (body: number): boolean => pictureAt(body).some(line => line.trim() === "✦");
  assert.equal(pointer(core + 5), true, "the pointer's own rows draw at core + 5");
  assert.equal(pointer(core + 4), false, "and are the connector that gives way below it");
});

test("redgreen look-picture-parity an unpicked picture row is the footer's own row, byte for byte", () => {
  // The picture is the footer's own lines at the picture's width, so an unpicked row sits inside the
  // frame exactly as the footer drew it: that is what makes Rows "your footer, just as it sits under
  // the editor" (spec "The footer's own output stays identical"; design D4, D7, D10).
  const written = {
    instruments: {
      alpha: { format: "alpha", label: "" },
      wide: { format: "\u{1F469}\u200D\u{1F4BB}", label: "" },
      styled: { format: "styled", label: "", style: { bg: "#003060" } },
      done: { format: "done", label: "" },
    },
    rowGap: 1,
    rows: [
      [{ instrument: "alpha" }, { instrument: "styled" }],
      [{ instrument: "done", align: "right" }],
      [{ instrument: "wide", align: "center" }],
    ],
  };
  for (const width of [78, 100, 140]) {
    const { read, content } = builtContent(written);
    const view = viewAt({ rows: 60, content });
    view.render(width);
    view.handleInput("r");
    const body = pictureIn(content("rows", undefined, width - 4));
    const footer = createFooter(read.configuration.rows, () => live, themeFor("truecolor"), read.configuration.rowGap)
      .render(body.pictureWidth);
    /** The rendered line a `row N` label opens, or nothing when that row does not draw. */
    const rowLine = (rendered: readonly string[], label: string): string | undefined =>
      rendered.find(line => innerOf(line).trimStart().startsWith(`${label} `));
    /** Every labelled picture row that is not the picked one is the footer's own line. */
    const unpicked = (rendered: readonly string[], pickedLine: number | undefined): void => {
      let checked = 0;
      for (const [index, line] of body.pictureLines.entries()) {
        if (line.label === undefined || index === pickedLine) continue;
        const drawnRow = rowLine(rendered, line.label);
        assert.ok(drawnRow !== undefined, `${width}: ${line.label} draws`);
        assert.ok(drawnRow.includes(footer[index]!), `${width}: ${line.label} is the footer's own line`);
        checked += 1;
      }
      assert.ok(checked >= 1, `${width}: at least one unpicked row was compared`);
    };
    unpicked(view.render(width), body.items[0]!.lineIndex);
    // The footer's gap lines draw inside the same two sides as its rows, their label's columns left
    // blank (design D7: `rowGap` renders as unlabelled blank rows inside the picture border).
    const framedPicture = view.render(width).map(innerOf);
    const top = framedPicture.findIndex(line => line.trimStart().startsWith("╭"));
    const bottom = framedPicture.findIndex((line, at) => at > top && line.trimStart().startsWith("╰"));
    assert.equal(bottom - top - 1, body.pictureLines.length, `${width}: every picture line draws between the edges`);
    for (let at = top + 1; at < bottom; at++) {
      assert.equal(framedPicture[at]!.indexOf("│"), framedPicture[top]!.indexOf("╭"), `${width}, line ${at}: the picture's left side`);
    }
    // Walking the pick off row 1 makes row 1 an unpicked row like any other.
    view.handleInput("j");
    view.handleInput("j");
    assert.equal(body.items[2]!.lineIndex, 2, "the third placement sits on row 2");
    unpicked(view.render(width), body.items[2]!.lineIndex);
  }
});

test("redgreen look-picture-window Rows windows tall pictures and drops below its floor in design D7 order", () => {
  // A picture taller than the body is windowed around the picked row, nearest first, and a body
  // below the core's height loses the reason, the outcome, the card's borders and its fields from
  // the bottom up, leaving the picked row alone at one (design D7).
  const core = 8;
  // At the floor the connectors, the caption and four rows beside the picked one draw, and the far
  // rows give way.
  const atFloor = pictureAt(ROWS_BODY_FLOOR, 12);
  assert.deepEqual(rowsDrawn(atFloor), [1, 2, 3, 4, 5], "the window starts at the picked row, nearest first");
  assert.ok(atFloor.some(line => line.includes("this is your footer")), "with the caption above it");
  assert.ok(atFloor.some(line => line.trim() === "✦"), "and the pointer's rows below");
  // A pick in the middle of the picture keeps the rows on both sides of it, nearest first.
  const middle = viewAt({ rows: ROWS_BODY_FLOOR + 4, content: () => rejectedPicture(12) });
  middle.render(78);
  middle.handleInput("r");
  middle.render(78);
  for (let step = 0; step < 6; step++) middle.handleInput("j");
  assert.deepEqual(rowsDrawn(middle.render(78).map(innerOf)), [5, 6, 7, 8, 9],
    "a middle pick keeps the rows either side of it");
  // One row lower windows one picture row less, and gives up nothing else: not the pointer's rows,
  // and not the reason.
  const below = pictureAt(ROWS_BODY_FLOOR - 1, 12);
  assert.deepEqual(rowsDrawn(below), [1, 2, 3, 4], "one row lower windows four, not five");
  assert.ok(below.some(line => line.trim() === "✦"), "and keeps the pointer's rows");
  assert.ok(below.some(line => line.includes("the rows value is not a list")), "and the reason");
  // Below the core's height the core is cut from the bottom, the reason before the outcome, and the
  // connectors and the caption give way with them.
  const short = pictureAt(core - 1);
  assert.deepEqual(rowsDrawn(short), [1], "only the picked row of the picture draws");
  assert.ok(short.some(line => line.includes("✦ line0")), "and its card");
  assert.equal(short.some(line => line.includes("the rows value is not a list")), false, "the reason is cut first");
  assert.ok(short.some(line => line.includes("rejected; the default row draws")), "and the outcome is still drawn");
  assert.equal(short.some(line => line.includes("this is your footer")), false, "with the caption gone");
  assert.equal(short.some(line => line.trim() === "✦"), false, "and no pointer, the connectors being gone");
  // Then the card goes from the bottom up: its bottom border, its fields from the last, and its
  // title last of all (design D7 (a)).
  const cardRows = (drawn: readonly string[]): string[] => drawn.flatMap(line => {
    const text = line.trim();
    if (text.startsWith("╭─ ✦")) return ["title"];
    if (text.startsWith("╰")) return ["bottom"];
    const field = /^│ (\S+)/.exec(text);
    return field === null ? [] : [field[1]!];
  });
  assert.deepEqual(cardRows(pictureAt(core - 2)), ["title", "from", "where", "format", "bottom"], "the statement gone, the card is whole");
  assert.deepEqual(cardRows(pictureAt(core - 3)), ["title", "from", "where", "format"], "then its bottom border goes");
  assert.deepEqual(cardRows(pictureAt(core - 4)), ["title", "from", "where"], "then its last field");
  assert.deepEqual(cardRows(pictureAt(2)), ["title"], "and its title is the last of it to go");
  // At a single body row only the picked row is left.
  const one = pictureAt(1);
  assert.deepEqual(rowsDrawn(one), [1], "one row draws the picked row alone");
  assert.equal(one.some(line => line.includes("✦ line0")), false, "with no card");
});

// ---- The height budget (task 4.6) ---------------------------------------------------------------

/** A tab of `count` selectable lines under one heading, for the body to scroll through. */
function longTab(count: number): Entry[] {
  return [{ heading: "Model" }, ...Array.from({ length: count }, (_, at) => ({ line: `$v${at}` }))];
}

test("V25 D6's nine tiers, from one usable row to thirty, and no height read as nine", () => {
  // Each tier is taken whole while it fits, and the first that does not takes every tier after it
  // with it: the hints, the frame, the menu, the tab strip, the column header, the section's floor,
  // the breathing rows, and the whole header band (design D6).
  const content = frames({ jefferson: longTab(12) }, ["jefferson"]);
  const rendered = (usable: number | undefined): string[] => viewAt({ rows: usable, content }).render(76);
  /** What one drew line is: an edge, the band, furniture, a heading, or a body row. */
  const kinds = (lines: readonly string[]): string[] => lines.map(line => {
    const text = visible(line);
    const inside = text.slice(2, -2);
    if (text.startsWith("╭")) return "top";
    if (text.startsWith("╰")) return "bottom";
    if (/[█▀▄]/.test(text)) return "art";
    if (inside.includes("j k  move")) return "hints";
    if (inside.includes("m modifiers")) return "menu";
    if (inside.includes("◆")) return "tabs";
    if (inside.trimStart().startsWith("name")) return "header";
    if (inside.startsWith("✦ ")) return "heading";
    if (line.includes(BAND)) return "line";
    if (inside.trim() === "") return "blank";
    return "content";
  });
  for (let usable = 1; usable <= 30; usable++) {
    const drawn = kinds(rendered(usable));
    assert.equal(drawn.length, usable, `${usable} usable rows draw ${usable} lines`);
    if (usable === 1) assert.deepEqual(drawn, ["line"], "the highlighted line alone");
    if (usable === 2) assert.deepEqual(drawn, ["line", "hints"], "and the hints under it");
    if (usable === 3) assert.deepEqual(drawn, ["heading", "line", "hints"], "the heading, its line, and the hints");
    if (usable === 4) assert.deepEqual(drawn, ["top", "line", "hints", "bottom"], "the smallest framed height");
    if (usable === 5) assert.deepEqual(drawn, ["top", "menu", "line", "hints", "bottom"], "plus the menu bar");
    if (usable === 7) {
      assert.deepEqual(drawn, ["top", "menu", "tabs", "content", "line", "hints", "bottom"],
        "plus the tab strip and its underline");
    }
    if (usable === 8) {
      assert.deepEqual(drawn, ["top", "menu", "tabs", "content", "header", "line", "hints", "bottom"],
        "plus the column header");
    }
    // The breathing rows are one block: they draw whole once the section's floor holds, and none of
    // them draws while any of them would not fit.
    if (usable === 16) {
      assert.deepEqual(drawn.slice(0, 5), ["top", "menu", "tabs", "content", "header"],
        "no breathing row at all, the block being taken whole or not at all");
    }
    if (usable === 17) {
      assert.deepEqual(drawn.slice(0, 6), ["top", "menu", "blank", "tabs", "content", "blank"],
        "both breathing rows, once the floor holds");
    }
    // The band comes last, and only when the floor survives it.
    if (usable === 26) assert.equal(drawn.includes("art"), false, "no band one row below its threshold");
    if (usable === 27) assert.equal(drawn.filter(one => one === "art").length, 6, "the band at its threshold");
  }
  // A terminal reporting no height, or none at all, is read as nine usable rows.
  for (const none of [undefined, 0]) {
    const drawn = kinds(rendered(none));
    assert.equal(drawn.length, 9, `${none}: nine lines`);
    assert.equal(drawn.includes("art"), false, `${none}: no band on a guess`);
    assert.deepEqual(drawn.slice(0, 5), ["top", "menu", "tabs", "content", "header"], `${none}: the furniture`);
    assert.deepEqual(drawn.slice(-2), ["hints", "bottom"], `${none}: and the hints above the edge`);
  }
});

test("V26 the art shows at 27 usable rows and not at 26", () => {
  const content = frames({ jefferson: longTab(12) }, ["jefferson"]);
  const artOf = (usable: number): number => viewAt({ rows: usable, content }).render(76)
    .filter(line => /[█▀▄]/.test(visible(line))).length;
  assert.equal(artOf(27), 6, "the art is drawn whole at its threshold");
  assert.equal(artOf(26), 0, "and left out whole one row below it");
  assert.equal(artOf(30), 6, "a taller terminal keeps it");
});

test("V27 the body scrolls to keep the highlight, with the hints still above the bottom edge", () => {
  const view = viewAt({ rows: 10, content: frames({ jefferson: longTab(20) }, ["jefferson"]) });
  view.render(76);
  for (let step = 0; step < 6; step++) view.handleInput("j");
  const rendered = view.render(76);
  assert.equal(rendered.length, 10, "the frame keeps its height");
  assert.equal(marked(rendered), "$v6", "the highlighted line is drawn");
  assert.equal(visible(rendered.at(-2)!).trim() !== "", true, "the hints are the line above the bottom edge");
  assert.ok(visible(rendered.at(-2)!).includes("j k  move"), "and they are the hints, not a body row");
  assert.ok(visible(rendered.at(-1)!).startsWith("╰"), "the bottom edge is the last line");
});

// ---- Copying, the queue, and the lifetime after escape (task 4.7) ------------------------------

/** A clipboard whose promises a case settles itself, in the order the view asked. */
function fakeCopy() {
  const calls: string[] = [];
  const pending: Array<{ resolve: () => void; reject: (error: unknown) => void }> = [];
  return {
    calls,
    pending,
    copy: (text: string): Promise<void> => new Promise<void>((resolve, reject) => {
      calls.push(text);
      pending.push({ resolve, reject });
    }),
  };
}

/** Let every queued microtask run, so a settled copy has reached the view. */
async function flushed(): Promise<void> {
  await new Promise(resolve => setImmediate(resolve));
}

/** The row the hints draw: the line above the bottom edge, without its frame. */
function hintRow(rendered: readonly string[]): string {
  const row = rendered.at(-2);
  assert.ok(row !== undefined, "the hints row is drawn");
  return visible(row).slice(2, -2).trim();
}

/** A tab of one variable line and one form line, so a copy can be watched on either. */
const copyTab: readonly Entry[] = [{ line: "$path" }, { line: "$path|relative" }];

test("V28 enter and c copy a variable's name and a form's, as written", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("\r");
  assert.deepEqual(clipboard.calls, ["$path"]);
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)), "✦ copied $path", "the confirmation names what it copied");
  assert.ok(innerOf(view.render(76).at(-2)!).startsWith("  ✦ copied"), "its star at column 2, the cursor's own column (design D8)");
  view.handleInput("j");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["$path", "$path|relative"], "a form copies with its `|`");
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)), "✦ copied $path|relative");
});

test("V29 the confirmation lasts until the next key", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("\r");
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.match(hintRow(view.render(76)), /^✦ copied \$path/);
  view.handleInput("j");
  assert.equal(hintRow(view.render(76)), hintLine(true),
    "any key clears it");
  assert.equal(marked(view.render(76)), "$path|relative", "and is handled normally");
});

test("V30 a refusal shows the clipboard's message, and one fixed message otherwise", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("\r");
  clipboard.pending[0]!.reject(new Error("Clipboard unavailable: no xclip or xsel"));
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "Clipboard unavailable: no xclip or xsel");
  view.handleInput("j");
  view.handleInput("\r");
  clipboard.pending[1]!.reject("not an error");
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "copy failed", "one fixed message for a non-Error");
  assert.equal(marked(view.render(76)), "$path|relative", "the overlay stays open and its table is unchanged");
});

test("V31 three quick copies then escape: the first and third reach the clipboard", async () => {
  const clipboard = fakeCopy();
  let repaints = 0;
  const three: readonly Entry[] = [{ line: "$a" }, { line: "$b" }, { line: "$c" }];
  const view = viewAt({
    rows: 12, content: frames({ jefferson: three }, ["jefferson"]), copy: clipboard.copy,
    requestRender: () => void (repaints += 1),
  });
  view.render(76);
  view.handleInput("c");
  view.handleInput("j");
  view.handleInput("c");
  view.handleInput("j");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["$a"], "one copy runs, and one waits behind it");
  view.handleInput("\u001b");
  assert.equal(repaints, 0, "no frame is requested by a key");
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.deepEqual(clipboard.calls, ["$a", "$c"], "the waiting copy starts, and it is the last key's");
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(repaints, 0, "and nothing asks for a frame after escape");
  assert.deepEqual(clipboard.calls, ["$a", "$c"], "the second name never reaches the clipboard");
});

test("V32 two quick copies leave the second name in the confirmation", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("c");
  view.handleInput("j");
  view.handleInput("c");
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "✦ copied $path", "the first copy's confirmation, until the next");
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "✦ copied $path|relative", "and then the second's");
});

test("V33 a refused copy still starts the one waiting behind it", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("c");
  view.handleInput("j");
  view.handleInput("c");
  clipboard.pending[0]!.reject(new Error("no clipboard"));
  await flushed();
  assert.deepEqual(clipboard.calls, ["$path", "$path|relative"]);
  assert.equal(hintRow(view.render(76)).trimEnd(), "no clipboard");
});

test("V34 a copy that settles after close requests nothing and throws nothing", async () => {
  for (const refusal of [new Error("too late"), "too late"]) {
    const clipboard = fakeCopy();
    let repaints = 0;
    let closes = 0;
    const view = viewAt({
      rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy,
      requestRender: () => void (repaints += 1), close: () => void (closes += 1),
    });
    view.render(76);
    view.handleInput("\r");
    view.handleInput("\u001b");
    assert.equal(closes, 1, "escape closes the overlay");
    clipboard.pending[0]!.reject(refusal);
    await flushed();
    assert.equal(repaints, 0, "and a refusal after close asks for no frame");
    assert.equal(marked(view.render(76)), "$path", "and changes nothing it draws");
  }
});

test("V35 dispose is idempotent, and escape closes once", () => {
  let closes = 0;
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), close: () => void (closes += 1) });
  view.render(76);
  view.handleInput("\u001b");
  view.handleInput("\u001b");
  assert.equal(closes, 1, "a second escape calls nothing");
  view.dispose();
  view.dispose();
  view.handleInput("j");
  assert.equal(closes, 1, "and a key after close is not handled");
});

test("V36 one content call per render, and none from a key", () => {
  let calls = 0;
  const inner = frames({ jefferson: copyTab }, ["jefferson"]);
  const content = (_section: SectionKey, source: string | undefined): ReferenceContent => {
    calls += 1;
    return inner(_section, source);
  };
  const view = viewAt({ rows: 12, content });
  view.render(76);
  assert.equal(calls, 1);
  view.handleInput("j");
  view.handleInput("k");
  view.handleInput("\t");
  assert.equal(calls, 1, "a key never reads the store");
  view.render(76);
  assert.equal(calls, 2, "and the next frame reads it once");
});

test("V38 the hints are quieter, a confirmation in the star role and a refusal in error", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  const theme = themeFor("truecolor");
  const paints = createPalette(theme);
  const hints = view.render(76).at(-2)!;
  assert.ok(hints.includes(paints.role("quieter", "move")), "the hints' labels are the quieter role");
  assert.ok(hints.includes(paints.badge("j k")), "and their keys are badges");
  view.handleInput("\r");
  clipboard.pending[0]!.resolve();
  await flushed();
  const confirmation = view.render(76).at(-2)!;
  assert.ok(confirmation.includes(paints.role("star", "copied $path")), "a confirmation is drawn in the star role");
  assert.ok(confirmation.includes(paints.painting("teal", "✦")), "with the painting's teal star");
  view.handleInput("j");
  view.handleInput("\r");
  clipboard.pending[1]!.reject(new Error("no clipboard"));
  await flushed();
  const refusal = view.render(76).at(-2)!;
  assert.ok(refusal.includes(theme.getFgAnsi("error")), "a refusal is drawn in error");
});

test("V39 a copy that settles while open requests exactly one frame", async () => {
  const clipboard = fakeCopy();
  let repaints = 0;
  const view = viewAt({
    rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy,
    requestRender: () => void (repaints += 1),
  });
  view.render(76);
  view.handleInput("\r");
  assert.equal(repaints, 0, "the key itself asks for nothing");
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(repaints, 1, "the settling copy asks for one frame");
  // Rejecting with an Error, and with a string, asks for one frame each.
  for (const refusal of [new Error("x"), "y", undefined]) {
    view.handleInput("j");
    view.handleInput("\r");
    assert.equal(repaints, 1);
    if (refusal === undefined) clipboard.pending.at(-1)!.resolve();
    else clipboard.pending.at(-1)!.reject(refusal);
    await flushed();
    assert.equal(repaints, 2, "each settled copy asks for its own frame");
    repaints = 1;
  }
});

// ---- Modifiers in the view: one page, its plan, its keys and its styling (design D1, D2, D9) -----

/** The theme the Modifiers cases style their examples with, so a span is the theme's own bytes. */
const modifiersTheme = themeFor("truecolor");

/**
 * One hand-built Modifiers tab, so a case reads the frame rather than the builder: five headings and
 * the eleven lines a case needs, with `id`, `name` and `shownName` all the written text (design D4).
 */
function modifiersContent(example = "claude-opus-4"): ReferenceContent {
  const line = (written: string, exampleText: string, meaning: string): ReferenceTableLine => ({
    kind: "line", id: written, name: written, shownName: written,
    cells: [{ text: written }, { text: exampleText, role: "raw" }, { text: meaning }],
  });
  const attribute = (name: "bold" | "dim" | "italic" | "underline" | "inverse" | "strikethrough"): ReferenceTableLine =>
    line(`|${name}`, modifiersTheme.style(example, { [name]: true }), `Adds the ${name} attribute`);
  return {
    sources: [],
    tab: {
      source: undefined, label: undefined,
      body: {
        kind: "table", columns: MODIFIERS_COLUMNS, sentence: undefined,
        entries: [
          { kind: "note", runs: [{ text: "✦", role: "gold" }, { text: " examples on $totalTokens · $model", role: "meaning" }] },
          { kind: "heading", text: "String", colour: "sun" },
        line("|capitalize", "Claude-opus-4", "Upper-cases the first character only"),
        { kind: "heading", text: "Text attributes", colour: "sea" },
        attribute("bold"),
        attribute("dim"),
        attribute("italic"),
        attribute("underline"),
        attribute("inverse"),
        attribute("strikethrough"),
        { kind: "heading", text: "Number", colour: "sand" },
        line("|group", "125,000", "Adds locale separators to a number"),
        { kind: "heading", text: "Colours", colour: "magenta" },
        // A colour's name and its example both carry that colour (design D2).
        {
          kind: "line", id: "|accent", name: "|accent", shownName: "|accent",
          cells: [{ text: "|accent", role: "name" }, { text: modifiersTheme.style(example, { fg: "accent" }), role: "raw" }, { text: "" }],
        },
        { kind: "heading", text: "Visuals", colour: "purple" },
        line("$bar(contextPercent)", "████░░░░░░", "Fills to the number's share"),
        line("$timed(notice, 8)", "shows 8s, then hides", "Shows after each change"),
        ],
      },
    },
  };
}

/** The content function the Modifiers cases read: each section's own table, and Modifiers' page. */
function sectionContent(section: SectionKey): ReferenceContent {
  if (section === "instruments") return instrumentsContent(["model"]);
  if (section === "rows") return rowsContent();
  if (section === "modifiers") return modifiersContent();
  return probeContent({ name: "$model" });
}

/** Modifiers' eleven selectable lines, in drawing order, as the written column spells them. */
const modifierLines: readonly string[] = [
  "|capitalize", "|bold", "|dim", "|italic", "|underline", "|inverse", "|strikethrough",
  "|group", "|accent", "$bar(contextPercent)", "$timed(notice, 8)",
];

/** The written text of the row the frame marks, matched against the lines a case knows. */
function markedLine(rendered: readonly string[], known: readonly string[]): string | undefined {
  const row = rendered.find(line => line.includes(BAND));
  if (row === undefined) return undefined;
  const text = visible(row).slice(2, -2).trimStart().replace(/^✦ /, "");
  return known.find(one => text.startsWith(`${one} `));
}

/** The rendered frame with the highlight walked onto `written`, so a case reads that line. */
function walkTo(view: ReturnType<typeof viewAt>, written: string, width = 76): string[] {
  let rendered = view.render(width);
  for (let step = 0; step < 40 && markedLine(rendered, [written]) === undefined; step++) {
    view.handleInput("j");
    rendered = view.render(width);
  }
  assert.equal(markedLine(rendered, [written]), written, `the highlight reached ${written}`);
  return rendered;
}

/** The row a written text starts, as the frame drew it. */
function rowOf(rendered: readonly string[], written: string): string {
  const row = rendered.find(line => visible(line).slice(2, -2).trimStart().replace(/^✦ /, "").startsWith(`${written} `));
  assert.ok(row !== undefined, `no row for ${written} in ${JSON.stringify(rendered.map(visible))}`);
  return row;
}

test("redgreen M1 m opens Modifiers, whose three columns sit under a four-section menu bar", () => {
  // The section is one entry in the record and one builder: its letter, its label, no sources, and
  // its three headers, none of them `Shows` (design D1, D9; specs "A section is chosen by a letter
  // key", "The header shows the sections with their letters", "One table's header").
  assert.equal(SECTIONS.modifiers.letter, "m");
  assert.equal(SECTIONS.modifiers.label, "modifiers");
  assert.equal(SECTIONS.modifiers.hasSources, false, "Modifiers is one page with no tabs");
  assert.deepEqual([...MODIFIERS_COLUMNS.headers], ["write", "looks like", "meaning"]);
  const view = viewAt({ rows: 30, content: sectionContent });
  const headerOf = (rendered: readonly string[]): string => {
    const row = rendered.find(line => visible(line).slice(2, -2).trimStart().startsWith("name")
      || visible(line).slice(2, -2).trimStart().startsWith("instrument")
      || visible(line).slice(2, -2).trimStart().startsWith("write"));
    return row === undefined ? "" : visible(row).slice(2, -2);
  };
  assert.ok(headerOf(view.render(76)).includes("shows"), "the overlay opens on Variables");
  view.handleInput("i");
  assert.ok(headerOf(view.render(76)).includes("in your footer"), "i draws Instruments' header");
  assert.equal(headerOf(view.render(76)).includes("shows"), false, "and Variables' table is gone");
  view.handleInput("m");
  const rendered = view.render(76);
  const header = headerOf(rendered);
  assert.ok(header.includes("write"), "the Modifiers header row is drawn");
  for (const name of ["write", "looks like", "meaning"]) {
    assert.equal(visible(header).split(name).length - 1, 1, `${name} appears once`);
  }
  assert.equal(visible(header).includes("Shows"), false, "and no column is headed Shows");
  assert.equal(marked(rendered), "|capitalize", "the first selectable line is highlighted");
  // The menu bar lists all four sections with their letters, and marks the one in view.
  const menu = rendered.find(line => visible(line).includes("m modifiers"));
  assert.ok(menu !== undefined, "the menu bar is drawn");
  assert.equal(visible(menu).slice(2, -2).trimEnd(), "   v variables    i instruments    r rows    m modifiers");
  assert.ok(menu.includes(createPalette(modifiersTheme).pill(true, "sea", "m", "modifiers")),
    "Modifiers is the filled pill");
});

test("redgreen M2 Modifiers is one page: no tab keys, no letter of its own, and every heading skipped", () => {
  // `tab`, `shift+tab`, `m` when open, `M` and a letter no section takes all change nothing, the
  // hints name no source key, and a move steps over every heading (design D1; specs "The tab keys in
  // Modifiers", "Headings are skipped", "The hints in Modifiers").
  const view = viewAt({ rows: 30, content: sectionContent });
  view.render(76);
  view.handleInput("m");
  const before = view.render(76);
  for (const key of ["\t", "\u001b[Z", "m", "M", "x"]) {
    view.handleInput(key);
    assert.deepEqual(view.render(76), before, `${JSON.stringify(key)} changes nothing`);
  }
  assert.equal(hintRow(before), hintLine(false),
    "the hints name no key that does nothing here");
  // Rows' hints are the same row, so the source key is absent there too.
  view.handleInput("r");
  assert.equal(hintRow(view.render(76)), hintLine(false));
  view.handleInput("m");
  view.render(76);
  // Walking forward visits every line and no heading, across all five group boundaries.
  const visited: string[] = [];
  for (let step = 0; step < 11; step++) {
    visited.push(markedLine(view.render(76), modifierLines)!);
    view.handleInput("j");
  }
  assert.deepEqual(visited, modifierLines);
  // And walking back crosses the same headings the other way.
  const back: string[] = [];
  for (let step = 0; step < 5; step++) {
    view.handleInput("k");
    back.push(markedLine(view.render(76), modifierLines)!);
  }
  // Eleven moves wrap back to the first line, so the walk back starts at the last.
  assert.deepEqual(back, ["$timed(notice, 8)", "$bar(contextPercent)", "|accent", "|group", "|strikethrough"]);
});

test("redgreen M21 Modifiers remembers the line it was left on, and a switch resets the offset", () => {
  // The section's own record holds its highlight, so leaving and coming back restores it, and the
  // scroll offset is the frame's alone (design D1, D10).
  const view = viewAt({ rows: 12, content: sectionContent });
  view.render(76);
  view.handleInput("m");
  view.render(76);
  view.handleInput("j");
  view.handleInput("j");
  assert.equal(marked(view.render(76)), "|dim", "the highlight moved inside Modifiers");
  view.handleInput("v");
  view.render(76);
  view.handleInput("m");
  assert.equal(marked(view.render(76)), "|dim", "Modifiers is left on the line it was left on");
  // A switch does not carry the offset: with Variables scrolled deep, Modifiers draws its own top.
  const scrolled = viewAt({ rows: 10, content: (section, source) => section === "modifiers"
    ? modifiersContent()
    : frames({ jefferson: longTab(20) }, ["jefferson"])(section, source) });
  scrolled.render(76);
  for (let step = 0; step < 6; step++) scrolled.handleInput("j");
  assert.equal(marked(scrolled.render(76)), "$v6", "Variables scrolled with its highlight");
  scrolled.handleInput("m");
  assert.equal(visible(scrolled.render(76)[5]!).includes("String"), true,
    "the body starts at Modifiers' first row, not at the offset Variables was scrolled to");
});

test("redgreen M4 a styled example keeps the selection open, and inverse swaps the pair in its span", () => {
  // Every example span is the theme's own styling of the example and nothing more, so it writes no
  // background code and no full reset; on the highlighted row every reset reopens the selection, and
  // `inverse` keeps `selectedBg` in force across the marker, the pads and the neighbouring columns
  // (design D2; spec "Highlighting a styled example").
  const view = viewAt({ rows: 30, content: sectionContent });
  view.render(76);
  view.handleInput("m");
  const selection = createPalette(modifiersTheme).bandBg;
  const spans: ReadonlyArray<readonly [string, string]> = [
    ["|bold", modifiersTheme.style("claude-opus-4", { bold: true })],
    ["|dim", modifiersTheme.style("claude-opus-4", { dim: true })],
    ["|italic", modifiersTheme.style("claude-opus-4", { italic: true })],
    ["|underline", modifiersTheme.style("claude-opus-4", { underline: true })],
    ["|inverse", modifiersTheme.style("claude-opus-4", { inverse: true })],
    ["|strikethrough", modifiersTheme.style("claude-opus-4", { strikethrough: true })],
    ["|accent", modifiersTheme.style("claude-opus-4", { fg: "accent" })],
  ];
  for (const [written, span] of spans) {
    const rendered = walkTo(view, written);
    const row = rowOf(rendered, written);
    // The span is the theme's own bytes: no background code, no full reset, nothing added.
    assert.equal(/\x1b\[(0|4[89])[;m]/.test(span), false, `${written}: the theme writes no background or reset`);
    assert.ok(row.includes(span), `${written}: the example is that span`);
    // Every reset inside the row is followed by the selection again, so no column loses it.
    for (const match of row.matchAll(/\x1b\[0m/g)) {
      const rest = row.slice(match.index! + 4);
      // The band's closing reset ends it, and the frame's own space and edge follow: every reset
      // still inside the band reopens it.
      if (/^ *│$/.test(rest.replace(/\x1b\[[0-9;]*m/g, ""))) continue;
      assert.equal(rest.slice(0, selection.length), selection,
        `${written}: the reset at ${match.index} reopens the selection`);
    }
    // Every visible cell of the row is drawn on the selection's background.
    const cells = cellsOf(row).slice(2, -2);
    for (const cell of cells) {
      assert.equal(cell.bg, selection.slice(2, -1), `${written}: ${JSON.stringify(cell.char)}`);
    }
  }
  // `inverse` writes the pair's own codes inside its span, which is what swaps them visually.
  const inverse = modifiersTheme.style("claude-opus-4", { inverse: true });
  assert.ok(inverse.includes("\x1b[7m") && inverse.includes("\x1b[27m"), "inverse opens and closes in its span");
  assert.ok(rowOf(walkTo(view, "|inverse"), "|inverse").includes(inverse));
});

test("redgreen M17 Modifiers' width table, and the two columns that give way", () => {
  // D9's own arithmetic, read off the plan: the meaning column drops first at 59, the example column
  // next at 39, and the written column clips below 28 (design D9; specs "The width where the meaning
  // column drops" and its three siblings).
  // `6` is the frame's four columns plus the gutter's two, which this file cannot import.
  const plan = (render: number): readonly number[] => MODIFIERS_COLUMNS.plan(render - 8, { widest: 20 });
  assert.deepEqual(plan(120), [22, 26, 40]);
  assert.deepEqual(plan(78), [22, 26, 22]);
  assert.deepEqual(plan(62), [22, 12, 20]);
  assert.deepEqual(plan(61), [22, 26, 0]);
  assert.deepEqual(plan(42), [22, 12, 0]);
  assert.deepEqual(plan(41), [22, 0, 0]);
  assert.deepEqual(plan(30), [22, 0, 0]);
  // The drawn header agrees one column either side of each threshold.
  const headerAt = (width: number): string => {
    const view = viewAt({ rows: 12, content: () => modifiersContent() });
    view.render(width);
    view.handleInput("m");
    const header = view.render(width).find(line => visible(line).slice(2, -2).trimStart().startsWith("write"));
    assert.ok(header !== undefined, `${width}: the header row is drawn`);
    return visible(header).slice(2, -2);
  };
  for (const width of [63, 62]) assert.ok(headerAt(width).includes("meaning"), `${width}: meaning is drawn`);
  assert.equal(headerAt(61).includes("meaning"), false, "61: and gone");
  for (const width of [43, 42]) assert.ok(headerAt(width).includes("looks like"), `${width}: looks like is drawn`);
  assert.equal(headerAt(41).includes("looks like"), false, "41: and gone");
  for (const width of [61, 60, 59, 41, 40, 39]) assert.ok(headerAt(width).includes("write"), `${width}: write`);
});

test("redgreen M17b a live example that changes length moves no column", () => {
  // The plan reads the written column's widest text and nothing else, so a model id that grows or
  // shrinks while Modifiers is open leaves every label where it was (design D9; spec "A live example
  // that changes length").
  const headerAt = (example: string): string => {
    const view = viewAt({ rows: 12, content: () => modifiersContent(example) });
    view.render(76);
    view.handleInput("m");
    const header = view.render(76).find(line => visible(line).slice(2, -2).trimStart().startsWith("write"));
    assert.ok(header !== undefined);
    return visible(header).slice(2, -2);
  };
  const long = "a".repeat(48);
  assert.equal(headerAt(long), headerAt("x"), "a 48-column example and a one-column one plan the same columns");
});

test("redgreen M18 each line copies the text a format writes, whatever the width draws", async () => {
  // A copy takes the line's own name, never a drawn cell, so the clipboard receives the whole text
  // even where the written column clips (design D8, D9; specs "Copying a modifier", "Copying a theme
  // colour", "Copying each visual", "Copying when the written column clips").
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 30, content: sectionContent, copy: clipboard.copy });
  view.render(76);
  view.handleInput("m");
  walkTo(view, "|group");
  view.handleInput("\r");
  assert.deepEqual(clipboard.calls, ["|group"]);
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "✦ copied |group");
  walkTo(view, "|accent");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["|group", "|accent"]);
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "✦ copied |accent");
  walkTo(view, "$bar(contextPercent)");
  view.handleInput("\r");
  assert.deepEqual(clipboard.calls.at(-1), "$bar(contextPercent)");
  clipboard.pending[2]!.resolve();
  await flushed();
  walkTo(view, "$timed(notice, 8)");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls.at(-1), "$timed(notice, 8)");
  clipboard.pending[3]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "✦ copied $timed(notice, 8)");
  // At the width D9 names, the written column clips and the copy is still whole.
  const narrow = fakeCopy();
  const clipped = viewAt({ rows: 12, content: () => modifiersContent(), copy: narrow.copy });
  clipped.render(27);
  clipped.handleInput("m");
  clipped.render(27);
  // Nine moves from `|capitalize` reach the bar; the written column cannot spell it whole here.
  for (let step = 0; step < 9; step++) clipped.handleInput("j");
  const walked = clipped.render(27);
  const markedRow = walked.find(line => line.includes(BAND));
  assert.ok(markedRow !== undefined, "the bar line is highlighted");
  assert.ok(visible(markedRow).includes("$bar(contextPerc"), "the written column draws the beginning");
  assert.ok(visible(markedRow).includes("…"), "and marks the clip");
  clipped.handleInput("c");
  assert.deepEqual(narrow.calls, ["$bar(contextPercent)"], "and the clipboard holds it whole");
});

test("redgreen look-appearance themeFor selects dark by default and light when requested", () => {
  // The view paints every readable role from the theme's appearance, so the helper has to be able to
  // build one: pi detects `light` from a theme's own colours, and a fixture's dark placeholders would
  // never answer it (design D1, D10).
  assert.equal(themeFor("truecolor").appearance, "dark", "dark when the appearance is not named");
  assert.equal(themeFor("truecolor", "light").appearance, "light");
  assert.equal(themeFor("truecolor", "dark").appearance, "dark");
  assert.equal(themeFor("256color").appearance, "dark");
  assert.equal(themeFor("256color", "light").appearance, "light");
});

// ---- The palette: the painting's colours in one home, and the roles a frame paints (task 1.2) ----

test("redgreen look-A1 the painting's hexes live once, and the eight group names arrive in R2's order", () => {
  // `pink`, `magenta` and `purple` are the wordmark's own stops: one home for the three, so the art,
  // the frame and a group heading can never drift apart (design D1, D2).
  assert.deepEqual(
    [PALETTE.pink, PALETTE.magenta, PALETTE.purple],
    [WORDMARK_STOPS[0], WORDMARK_STOPS[1], WORDMARK_STOPS[2]],
  );
  assert.deepEqual(GROUP_COLOURS, ["sun", "sea", "teal", "sand", "gold", "pink", "magenta", "purple"]);
  // Every group colour names a palette entry, and the other nine painting colours are the mock's.
  for (const name of GROUP_COLOURS) assert.equal(PALETTE[name], PALETTE[name].toLowerCase());
  assert.equal(PALETTE.sun, "#ff7a3d");
  assert.equal(PALETTE.sea, "#3aa7ff");
  assert.equal(PALETTE.teal, "#2dd4bf");
  assert.equal(PALETTE.sand, "#ffb100");
  assert.equal(PALETTE.gold, "#ffd36b");
  assert.equal(PALETTE.star, "#fff6d0");
  assert.equal(PALETTE.name, "#f4efff");
  assert.equal(PALETTE.shows, "#ffcf5c");
  assert.equal(PALETTE.number, "#5fc4b8");
  assert.equal(PALETTE.meaning, "#a39cbd");
  assert.equal(PALETTE.quieter, "#5f5878");
  assert.equal(PALETTE.faint, "#3a3450");
  assert.equal(PALETTE.selBg, "#2b1f42");
  assert.equal(PALETTE.pillBg, "#241d36");
  assert.equal(PALETTE.ink, "#16121f");
});

test("redgreen look-A2 a group's colour comes from its collapsed title, the same on every frame", () => {
  // A provider's group has no palette of its own, so its colour is a hash of its title: stable across
  // calls and frames, spread over more than one colour, and always one of the eight (design D2).
  for (const label of ["Model", "Cost", "Context", "Tokens this session"]) {
    assert.equal(colourFor(label), colourFor(label), `${label} keeps its colour`);
    assert.ok(GROUP_COLOURS.includes(colourFor(label)), `${label} takes one of the eight`);
  }
  const spread = new Set(["Model", "Cost", "Context", "Status", "Workspace", "Tokens"].map(colourFor));
  assert.ok(spread.size >= 2, `distinct labels spread over the palette: ${JSON.stringify([...spread])}`);
  // The boundaries: an empty title, and one that differs only in the whitespace around it.
  assert.ok(GROUP_COLOURS.includes(colourFor("")));
  assert.equal(colourFor(" Cost "), colourFor("Cost"), "the collapse is part of the colour");
  assert.equal(colourFor("Tokens   this\tsession"), colourFor("Tokens this session"));
});

test("redgreen look-A3 the pill background keeps the mock in truecolor and stays distinct in 256 colours", () => {
  // pi-tui folds `#241d36` and the selection's `#2b1f42` onto one 256-colour index, so the pill takes
  // index 235 there and the mock's own hex in truecolor (design D1).
  const dark = createPalette(themeFor("truecolor", "dark"));
  assert.ok(dark.pill(false, "pink", "v", "variables").includes("\x1b[48;2;36;29;54m"), dark.pill(false, "pink", "v", "variables"));
  assert.ok(dark.badge("esc").includes("\x1b[48;2;36;29;54m"));
  assert.equal(dark.bandBg, "\x1b[48;2;43;31;66m");
  // The open pill fills in the section's own colour, with the page's ink on it.
  assert.ok(dark.pill(true, "pink", "v", "variables").includes("\x1b[48;2;253;48;100m"));
  assert.ok(dark.pill(true, "pink", "v", "variables").includes("\x1b[38;2;22;18;31m"));
  // Each pill and each key badge is the mock's to the byte: the open pill's key bold in the page's ink
  // and its label plain; another pill's key bold in sand and its label in the meaning colour; and a
  // hint's key in sand, not bold (design D8; handoff/jefferson-mock.ts.txt:243-244 and :421).
  assert.equal(dark.pill(true, "pink", "v", "variables"),
    "\x1b[48;2;253;48;100m\x1b[38;2;22;18;31m\x1b[1m v \x1b[22m\x1b[39m\x1b[38;2;22;18;31mvariables \x1b[39m\x1b[49m");
  assert.equal(dark.pill(false, "pink", "v", "variables"),
    "\x1b[48;2;36;29;54m\x1b[38;2;255;177;0m\x1b[1m v \x1b[22m\x1b[39m\x1b[38;2;163;156;189mvariables \x1b[39m\x1b[49m");
  assert.equal(dark.badge("esc"), "\x1b[48;2;36;29;54m\x1b[38;2;255;177;0m esc \x1b[39m\x1b[49m");

  const few = createPalette(themeFor("256color", "dark"));
  assert.ok(few.pill(false, "pink", "v", "variables").includes("\x1b[48;5;235m"));
  assert.ok(few.badge("esc").includes("\x1b[48;5;235m"));
  assert.equal(few.bandBg, "\x1b[48;5;17m");
  assert.ok(few.role("faint", "x").startsWith("\x1b[38;5;59m"), few.role("faint", "x"));
  for (const drawn of [
    few.pill(false, "pink", "v", "variables"), few.badge("esc"), few.role("name", "x"), few.role("shows", "x"),
  ]) {
    assert.ok(!drawn.includes("38;2;") && !drawn.includes("48;2;"), `no 24-bit code in ${JSON.stringify(drawn)}`);
  }
});

test("redgreen look-A4 a light theme adapts every readable role and keeps the painting's furniture", () => {
  // On a dark terminal every role is the painting's colour and `name` is bold (design D1).
  const dark = themeFor("truecolor");
  const palette = createPalette(dark);
  assert.equal(palette.role("name", "x"), "\x1b[38;2;244;239;255m\x1b[1mx\x1b[22m\x1b[39m");
  assert.equal(palette.role("name", "x", true), "\x1b[38;2;253;48;100m\x1b[1mx\x1b[22m\x1b[39m");
  assert.ok(palette.role("shows", "x").startsWith("\x1b[38;2;255;207;92m"));
  assert.ok(palette.role("number", "x").startsWith("\x1b[38;2;95;196;184m"));
  assert.ok(palette.role("meaning", "x").startsWith("\x1b[38;2;163;156;189m"));
  assert.ok(palette.role("quieter", "x").startsWith("\x1b[38;2;95;88;120m"));
  assert.ok(palette.role("placed", "x").startsWith("\x1b[38;2;45;212;191m"));
  assert.equal(palette.cardTitle("sun", "x"), "\x1b[38;2;255;122;61m\x1b[1mx\x1b[22m\x1b[39m");
  assert.equal(palette.border("x"), "\x1b[38;2;58;52;80mx\x1b[39m", "the quiet border is the painting's faint");
  assert.equal(palette.fadeTail("x"), "\x1b[38;2;22;18;31mx\x1b[39m", "and a rule's tail the page's ink");
  // A format-language example is the format language's own output, so no role paints it.
  assert.equal(palette.role("raw", "\x1b[1mclaude\x1b[22m"), "\x1b[1mclaude\x1b[22m");
  // The attributes ride in the same `theme.style` call, on either appearance.
  assert.equal(palette.role("star", "x", false, { bold: true }), "\x1b[38;2;255;246;208m\x1b[1mx\x1b[22m\x1b[39m");
  assert.equal(palette.role("meaning", "x", false, { italic: true }), "\x1b[38;2;163;156;189m\x1b[3mx\x1b[23m\x1b[39m");
  assert.equal(palette.painting("sun", "x", { bold: true }), "\x1b[38;2;255;122;61m\x1b[1mx\x1b[22m\x1b[39m");

  // A light terminal takes the theme's readable tokens and keeps the painting's furniture (R4 Q1 B).
  const lightTheme = themeFor("truecolor", "light");
  const light = createPalette(lightTheme);
  assert.equal(light.role("name", "x"), `${lightTheme.getFgAnsi("text")}\x1b[1mx\x1b[22m\x1b[39m`);
  assert.equal(light.role("name", "x", true), `${lightTheme.getFgAnsi("text")}\x1b[1mx\x1b[22m\x1b[39m`);
  assert.ok(light.role("shows", "x").startsWith(lightTheme.getFgAnsi("text")));
  assert.ok(light.role("meaning", "x").startsWith(lightTheme.getFgAnsi("muted")));
  assert.ok(light.role("quieter", "x").startsWith(lightTheme.getFgAnsi("muted")));
  assert.ok(light.role("faint", "x").startsWith(lightTheme.getFgAnsi("muted")));
  for (const role of ["number", "placed", "sand"] as const) {
    assert.equal(light.role(role, "x"), `${lightTheme.getFgAnsi("text")}x\x1b[39m`, `${role} is the theme's text`);
  }
  assert.equal(light.role("gold", "x"), "\x1b[38;2;255;211;107mx\x1b[39m", "and gold, which marks only a star, keeps the painting");
  assert.equal(light.painting("sun", "x", { bold: true }), "\x1b[38;2;255;122;61m\x1b[1mx\x1b[22m\x1b[39m");
  assert.equal(light.cardTitle("sun", "x"), `${lightTheme.getFgAnsi("text")}\x1b[1mx\x1b[22m\x1b[39m`);
  assert.ok(light.border("x").startsWith(lightTheme.getFgAnsi("borderMuted")));
  assert.ok(light.fadeTail("x").startsWith(lightTheme.getFgAnsi("borderMuted")));
  assert.equal(light.bandBg, lightTheme.getBgAnsi("selectedBg"));
  // The pill and its badge are furniture, so they keep the painting on both appearances.
  assert.ok(light.pill(false, "pink", "v", "variables").includes("\x1b[48;2;36;29;54m"));
  assert.equal(light.role("star", "x", false, { bold: true }), `${lightTheme.getFgAnsi("text")}\x1b[1mx\x1b[22m\x1b[39m`);
  assert.equal(light.role("meaning", "x", false, { italic: true }), `${lightTheme.getFgAnsi("muted")}\x1b[3mx\x1b[23m\x1b[39m`);
});

// ---- The column plans and the picture's geometry (design D5, D7) --------------------------------

/** The plan a section's rule answers at one render width: `shared` is the render less the frame and insets. */
function planAtWidth(columns: SectionColumns, render: number, widest: number): readonly number[] {
  return columns.plan(Math.max(0, render - 8), { widest });
}

test("redgreen look-C1 Variables' four columns, and the widths design D5 names", () => {
  assert.deepEqual([...VARIABLES_COLUMNS.headers], ["name", "shows", "number", "meaning"]);
  assert.deepEqual([...VARIABLES_COLUMNS.roles], ["name", "shows", "number", "meaning"]);
  assert.deepEqual([...VARIABLES_COLUMNS.rowCaps], [1, 1, 1, MEANING_ROW_CAP]);
  // Jefferson's widest name is 21 columns, so its name column is 23 and gives way last.
  const jefferson: Array<[number, number[]]> = [
    [120, [23, 32, 12, 45]], [78, [23, 15, 12, 20]], [71, [23, 8, 12, 20]], [70, [23, 27, 12, 0]],
    [43, [23, 0, 12, 0]], [37, [23, 0, 6, 0]], [31, [23, 0, 0, 0]],
  ];
  for (const [render, expected] of jefferson) {
    assert.deepEqual([...planAtWidth(VARIABLES_COLUMNS, render, 21)], expected, `at ${render} columns`);
  }
  // A tab whose names are short takes the six-column floor, which is `name`'s own width and gap.
  assert.deepEqual([...planAtWidth(VARIABLES_COLUMNS, 54, 4)], [6, 8, 12, 20]);
  assert.deepEqual([...planAtWidth(VARIABLES_COLUMNS, 53, 4)], [6, 27, 12, 0]);
});

test("redgreen look-C2 Instruments' four columns, with the default label first to give way", () => {
  assert.deepEqual([...INSTRUMENTS_COLUMNS.headers], ["instrument", "in your footer", "label", "default format"]);
  assert.deepEqual([...INSTRUMENTS_COLUMNS.roles], ["name", "placed", "meaning", "shows"]);
  assert.deepEqual([...INSTRUMENTS_COLUMNS.rowCaps], [1, 1, 1, 1]);
  // Jefferson's widest instrument name is eight columns, so the instrument column is twelve.
  const widths: Array<[number, number[]]> = [
    [120, [12, 16, 24, 60]], [78, [12, 16, 22, 20]], [64, [12, 16, 8, 20]], [63, [12, 16, 0, 27]],
    [56, [12, 16, 0, 20]], [55, [12, 0, 0, 35]], [40, [12, 0, 0, 20]], [39, [12, 0, 0, 0]],
  ];
  for (const [render, expected] of widths) {
    assert.deepEqual([...planAtWidth(INSTRUMENTS_COLUMNS, render, 8)], expected, `at ${render} columns`);
  }
});

test("redgreen look-C3 Modifiers' three columns, and the widths design D5 names", () => {
  assert.deepEqual([...MODIFIERS_COLUMNS.headers], ["write", "looks like", "meaning"]);
  assert.deepEqual([...MODIFIERS_COLUMNS.roles], ["name", "quieter", "meaning"]);
  assert.deepEqual([...MODIFIERS_COLUMNS.rowCaps], [1, 1, MEANING_ROW_CAP]);
  const widths: Array<[number, number[]]> = [
    [120, [22, 26, 40]], [78, [22, 26, 22]], [62, [22, 12, 20]], [61, [22, 26, 0]],
    [42, [22, 12, 0]], [41, [22, 0, 0]], [30, [22, 0, 0]], [29, [21, 0, 0]],
  ];
  for (const [render, expected] of widths) {
    assert.deepEqual([...planAtWidth(MODIFIERS_COLUMNS, render, 20)], expected, `at ${render} columns`);
  }
});

test("redgreen look-C4 the picture's width fits inside the frame", () => {
  // The picture keeps the header's left inset, the label column, its own borders, and a matching
  // right inset, and never takes fewer than one column (design D7).
  assert.equal(pictureWidthOf(74, 6), 60);
  assert.equal(pictureWidthOf(74, 7), 59);
  assert.equal(pictureWidthOf(4, 6), 1, "a narrow frame still leaves one column");
});

// ---- The look: pills, tabs, roles, the cursor, headings, badges, the height budget (D1–D8) ------

/** One inner-width body row of a render, by its visible text. */
function innerOf(line: string): string {
  return visible(line).slice(2, -2);
}

test("redgreen look-D1 flat pills", () => {
  // No cap glyphs and two spaces between the pills: the open one is filled in its section's colour
  // with the page's ink on it, and the others keep the pill background with a sand key (design D8).
  const rendered = viewAt({ rows: 30 }).render(78);
  const menu = rendered.find(line => innerOf(line).includes("m modifiers"));
  assert.ok(menu !== undefined, "the menu bar is drawn");
  assert.equal(innerOf(menu).trimEnd(), "   v variables    i instruments    r rows    m modifiers");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(menu.includes(paints.pill(true, "pink", "v", "variables")), "the open pill is filled");
  for (const [key, label, colour] of [["i", "instruments", "magenta"], ["r", "rows", "purple"], ["m", "modifiers", "sea"]] as const) {
    assert.ok(menu.includes(paints.pill(false, colour, key, label)), `${label} keeps the dark pill`);
  }
});

test("redgreen look-D2 source tabs", () => {
  // `◆` marks the open source and `◇` the others, two spaces apart, with the cue after them, and a
  // section with no sources draws no strip at all (design D6).
  const content = frames({ jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }] }, ["jefferson", "taiknr"]);
  const rendered = viewAt({ rows: 30, content }).render(78);
  const strip = rendered.find(line => innerOf(line).includes("◆"));
  assert.ok(strip !== undefined, "the strip is drawn");
  assert.ok(innerOf(strip).includes("◆ Jefferson"), "the open source carries `◆`");
  assert.ok(innerOf(strip).includes("◇ taiknr"), "and the others `◇`");
  assert.ok(innerOf(strip).includes("tab ⇥ for more"), "with the cue");
  assert.equal(innerOf(strip).includes(" · "), false, "and two spaces, not a dot, between them");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(strip.includes(paints.role("star", " ◆ Jefferson ", false, { bold: true })),
    "the open label is bold in the star role");
  assert.ok(strip.includes(paints.role("meaning", " ◇ taiknr ")), "an inactive label is the meaning role");
  assert.ok(strip.includes(paints.role("quieter", "tab ⇥ for more", false, { italic: true })), "and the cue is quieter, italic");
  // Rows and Modifiers are one page each: no strip, no cue.
  const rows = viewAt({ rows: 30, content: rowsOnly(() => rowsContent()) });
  rows.render(78);
  rows.handleInput("r");
  const drawn = rows.render(78).map(innerOf);
  assert.equal(drawn.some(line => line.includes("◆") || line.includes("tab ⇥ for more")), false);
});

test("redgreen look-D3 lowercase headers, and no name clips at 78", () => {
  // Every header is lowercase, and the name column takes its longest name, so the widest shipped name
  // draws whole at the narrowest whole-art width (design D5).
  for (const width of [78, 120]) {
    const rendered = viewAt({ rows: 30 }).render(width);
    const header = rendered.find(line => innerOf(line).trimStart().startsWith("name"));
    assert.ok(header !== undefined, `${width}: the header is drawn`);
    assert.ok(innerOf(header).includes("name"), `${width}: lowercase \`name\``);
    assert.ok(innerOf(header).includes("shows"), `${width}: lowercase \`shows\``);
    assert.equal(innerOf(header).includes("Name"), false, `${width}: no capitalised header`);
  }
  const wide = viewAt({
    rows: 30,
    content: () => probeContent({ name: "$turnCacheWriteTokens", meaning: "a meaning" }),
  }).render(78);
  assert.ok(wide.some(line => innerOf(line).includes("$turnCacheWriteTokens")), "the longest name draws whole");
  assert.equal(wide.some(line => innerOf(line).includes("$turnCacheWriteTokens…")), false, "and never clips");
});

test("redgreen look-D4 the painting's roles", () => {
  // A table's row text is painted by role: the name bright, the value sand, the number teal, the
  // meaning lavender, and the header quieter (design D1).
  const content = (): ReferenceContent => probeContent({
    name: "$model", shows: "claude-opus-4", number: "42", meaning: "the model",
  });
  const view = viewAt({ rows: 30, content });
  // The first line is the highlighted one, so the case moves the highlight off it first.
  view.render(78);
  const painted = view.render(78);
  const row = painted.find(line => innerOf(line).includes("$model"));
  assert.ok(row !== undefined, "the row is drawn");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(row.includes(paints.role("shows", "claude-opus-4")), "the value is the painting's sand");
  assert.ok(row.includes(paints.role("number", "42")), "the number is the painting's teal");
  assert.ok(row.includes(paints.role("meaning", "the model")), "the meaning its lavender");
  const header = painted.find(line => innerOf(line).trimStart().startsWith("name"));
  assert.ok(header !== undefined);
  assert.ok(header.includes(paints.role("quieter", "name")), "the header is the quieter role");
  // Off the highlight the name is the painting's bright role.
  const second = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
        entries: ["$turnCacheWriteTokens", "$other"].map(name => ({
          kind: "line" as const, id: name, name, shownName: name,
          cells: [{ text: name }, { text: "" }, { text: "" }, { text: "x" }],
        })),
      },
    },
  });
  const other = viewAt({ rows: 30, content: second }).render(78);
  const plain = other.find(line => innerOf(line).includes("$other"));
  assert.ok(plain !== undefined, "the unpicked row is drawn");
  assert.equal(plain.includes(BAND), false, "and it is not the highlighted one");
  assert.ok(plain.includes(paints.role("name", "$other")), "with the name bright and bold");
});

test("redgreen look-D5 the star cursor, the pink name and the band on the highlighted line", () => {
  // The cursor is the painting's pink star, the picked name is pink and bold, and the band runs the
  // whole inner width of the line (design D1, D5).
  const content = (): ReferenceContent => probeContent({ meaning: "a meaning wide enough to wrap onto more than one row at this width" });
  const rendered = viewAt({ rows: 30, content }).render(78);
  const row = rendered.find(line => line.includes(BAND));
  assert.ok(row !== undefined, "the picked line is drawn");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(row.includes(paints.painting("pink", "✦ ")), "the star cursor is the painting's pink");
  assert.ok(row.includes(paints.role("name", "$turnCacheWriteTokens", true)), "and the name is pink and bold");
  const cells = cellsOf(row).slice(2, -2);
  assert.equal(cells.length, 74, "the band covers the whole inner width");
  for (const cell of cells) assert.equal(cell.bg, paints.bandBg.slice(2, -1), "every column of the line is banded");
});

test("redgreen look-D6 a group heading stands apart", () => {
  // A blank row precedes every heading, the heading is a star and a bold title in the group's own
  // colour, and its rule fades out across the row (design D5).
  const content = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
        entries: [
          { kind: "heading", text: "Model", colour: "sun" },
          { kind: "line", id: "$a", name: "$a", shownName: "$a", cells: [{ text: "$a" }, { text: "" }, { text: "" }, { text: "" }] },
          { kind: "heading", text: "Cost", colour: "pink" },
          { kind: "line", id: "$b", name: "$b", shownName: "$b", cells: [{ text: "$b" }, { text: "" }, { text: "" }, { text: "" }] },
        ],
      },
    },
  });
  const rendered = viewAt({ rows: 30, content }).render(78);
  const drawn = rendered.map(innerOf);
  const at = drawn.findIndex(line => line.startsWith("✦ Model"));
  assert.ok(at !== -1, "the heading is drawn at the inner width's first column");
  assert.equal(drawn[at - 1]!.trim(), "", "with exactly one blank row before it");
  assert.ok(drawn[at - 2]!.trimStart().startsWith("name"), "and the column header above that blank");
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(rendered[at]!.includes(paints.painting("sun", "✦")), "the star is the group's colour");
  assert.ok(rendered[at]!.includes(paints.painting("sun", "Model", { bold: true })), "and the title is bold");
  // Column by column the rule is the mock's: the group's colour below 35% of its length, the quiet
  // border below 70%, and the page's ink after (design D1, D5).
  const rule = cellsOf(rendered[at]!).filter(cell => cell.char === "─");
  assert.deepEqual(rule.map(cell => cell.fg), rule.map((_, column) => fgOf(column < rule.length * 0.35
    ? paints.painting("sun", "─")
    : column < rule.length * 0.7 ? paints.border("─") : paints.fadeTail("─"))),
  "the rule fades at 35% and 70% of its length");
  // The second heading stands apart too, and the note's own group has one.
  const second = drawn.findIndex(line => line.startsWith("✦ Cost"));
  assert.ok(second !== -1);
  assert.equal(drawn[second - 1]!.trim(), "", "one blank row before the second heading as well");
  // An extension tab whose variables carry no group draws no heading at all.
  const plain = viewAt({ rows: 30, content: () => probeContent({ name: "$x" }) }).render(78).map(innerOf);
  assert.equal(plain.some(line => line.startsWith("✦ ")), false, "no heading, and no blank row for one");
  // A heading's title is one-row text like any other, so a title the row cannot hold clips with `…`
  // and its rule takes the columns that are left (design D5).
  const title = "G".repeat(120);
  const clipped = viewAt({
    rows: 30,
    content: () => ({
      sources: [{ name: "jefferson", label: "Jefferson" }],
      tab: {
        source: "jefferson", label: "Jefferson",
        body: {
          kind: "table" as const, columns: VARIABLES_COLUMNS, sentence: undefined,
          entries: [{ kind: "heading" as const, text: title, colour: "sun" as const }],
        },
      },
    }),
  }).render(78).map(innerOf);
  const cut = clipped.find(line => line.startsWith("✦ G"));
  assert.ok(cut !== undefined, "the long heading is drawn");
  assert.ok(cut.trimEnd().endsWith("…"), `and its title clips with a mark: ${JSON.stringify(cut)}`);
  assert.equal(cut.includes("─"), false, "with no rule, the title filling the row");
});

test("redgreen look-D7 badge hints and the toast", () => {
  // The hints are sand key badges on the dark pill, and a copy draws a teal star and the collapsed
  // name until the next key (design D8).
  const rendered = viewAt({ rows: 30 }).render(78);
  const paints = createPalette(themeFor("truecolor"));
  const hints = rendered.at(-2)!;
  assert.equal(hintRow(rendered), hintLine(true), "the hints, literal");
  assert.ok(innerOf(hints).startsWith("   j k "), "two columns in, then the first badge's own space, as the mock draws them");
  assert.ok(hints.includes(paints.badge("j k")), "each key is a badge");
  assert.ok(hints.includes(paints.badge("esc")), "the close key too");
  assert.ok(hints.includes(paints.role("quieter", "move")), "and each label the quieter role");
});

test("redgreen look-D8 the header band draws at its threshold, whole, and is gone one row below it", () => {
  // The band is the last tier and is taken whole: at 27 usable rows its top blank, the six art rows,
  // the blank under it, the tagline and the blank below them all draw, and one row lower none of
  // them does (design D6; spec "At the header band's threshold", "One row below it").
  const content = frames({ jefferson: longTab(12) }, ["jefferson"]);
  const drawn = (usable: number): string[] => viewAt({ rows: usable, content }).render(78).map(innerOf);
  const artRows = (lines: readonly string[]): number => lines.filter(line => /[█▀▄]/.test(line)).length;
  assert.equal(artRows(drawn(27)), WORDMARK_ROWS.length, "the art is whole at its threshold");
  assert.ok(drawn(27).some(line => line.includes("a cosmic star dragon's guide to your footer")), "and the tagline");
  assert.ok(drawn(27).some(line => line.startsWith("  ✦ a cosmic star dragon's guide")),
    "its star at column 2, the cursor's own column (design D5)");
  assert.equal(drawn(27).length, 27, "the frame keeps the height it was given");
  assert.equal(artRows(drawn(26)), 0, "one row below the threshold no art row draws");
  assert.equal(drawn(26).some(line => line.includes("cosmic star dragon")), false, "and no tagline either");
  assert.equal(drawn(26).length, 26, "and the frame keeps its own height");
});

test("redgreen look-D9 the shipped case wraps a meaning taller than the body to two rows at 78 with no height", () => {
  // A terminal that reports no height is read as nine usable rows, leaving a two-row body on
  // Jefferson's Variables tab: `$uncachedTokens`'s meaning takes more rows than that, so its second
  // row ends in `…` (design D5's shipped case; spec "A highlighted line taller than the body").
  const { content } = builtContent();
  const view = viewAt({ rows: 0, content });
  view.render(78);
  const rendered = walkTo(view, "$uncachedTokens", 78);
  const rows = rendered.filter(line => line.includes(BAND)).map(innerOf);
  assert.equal(rows.length, 2, "the body holds two rows of the highlighted line");
  assert.ok(rows[0]!.includes("$uncachedTokens"), "the first carries the name");
  assert.ok(rows[0]!.includes("input and cache"), "and the meaning's first words");
  assert.ok(rows[1]!.trimEnd().endsWith("…"), `and the second marks the cut: ${JSON.stringify(rows[1])}`);
});

test("redgreen look-mods-note the note is one row at 78, clipping the model's tail and never the number", () => {
  // The note is one-row text, and the number comes before the model so a clip at the row's right
  // edge takes the end of the model id (design D5's one-row rule).
  const noteAt = (model: string): string[] => {
    const { content } = builtContent(undefined, { ...live, model });
    const view = viewAt({ rows: 30, content });
    view.render(78);
    view.handleInput("m");
    return view.render(78).map(innerOf).filter(line => line.includes("examples on"));
  };
  const clipped = noteAt("x".repeat(21));
  assert.equal(clipped.length, 1, "the note is one quite literal row");
  assert.ok(clipped[0]!.trimEnd().endsWith("…"), `clipped at its right edge: ${JSON.stringify(clipped[0])}`);
  assert.ok(clipped[0]!.includes("$totalTokens:"), "with the number's own part whole");
  assert.ok(clipped[0]!.includes("· $model:"), "and the model's part reached");
  const whole = noteAt("x".repeat(20));
  assert.equal(whole.length, 1, "one column shorter is still one row");
  assert.equal(whole[0]!.includes("…"), false, `and draws whole: ${JSON.stringify(whole[0])}`);
  assert.ok(whole[0]!.includes(`$model: ${"x".repeat(20)}`), "naming the whole model id");
});

test("redgreen look-hints-78 badge hints draw every badge and label whole at 78 columns", () => {
  // The badges and their labels fit the narrowest whole-art width with room to spare, so no hint is
  // clipped there (design D8).
  const rendered = viewAt({ rows: 30 }).render(78);
  const hints = visible(rendered.at(-2)!).slice(2, -2);
  for (const part of [" j k  move", " ⏎  copy", " ⇥  sources", " esc  close"]) {
    assert.ok(hints.includes(part), `${JSON.stringify(part)} is drawn whole`);
  }
  assert.equal(hints.includes("…"), false, "and nothing is clipped");
  assert.ok(visibleWidth(hints.trimEnd()) <= 74, "the whole row fits the inner width");
});

test("redgreen look-tab-overflow source tab strip windows around the active label at 78 columns", () => {
  // A long label is windowed around the open one: the marks say which side has more, and the cue
  // always stays (design D6).
  const long = "a".repeat(45);
  const wider = "b".repeat(47);
  /** The drawn label row, raw, so a case can read both its columns and the roles they are painted in. */
  const stripLine = (labels: readonly string[], source: string, width = 78): string => {
    const content = (): ReferenceContent => ({
      sources: labels.map(label => ({ name: label, label })),
      tab: {
        source,
        label: source,
        body: {
          kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
          entries: [{ kind: "line", id: "$a", name: "$a", shownName: "$a", cells: [{ text: "$a" }] }],
        },
      },
    });
    const rendered = viewAt({ rows: 30, content }).render(width);
    const line = rendered.find(one => innerOf(one).includes("◆"));
    assert.ok(line !== undefined, "the label row is drawn");
    return line;
  };
  const stripOf = (labels: readonly string[], source: string, width = 78): string =>
    visible(stripLine(labels, source, width)).slice(2, -2).trimEnd();
  // A 45-character label cycled to last draws the left mark, the whole open label, and the cue.
  const last = stripOf(["Jefferson", long], long);
  assert.ok(last.includes("…"), "the left mark says a label is hidden");
  assert.ok(last.includes(`◆ ${long}`), "the whole open label is drawn");
  assert.ok(last.includes("tab ⇥ for more"), "and the cue");
  /** The marks and the labels alone: the strip before the cue, less the inset and the join. */
  const labelsOf = (strip: string): number => visibleWidth(strip.slice(0, strip.indexOf("tab ⇥ for more"))) - 4;
  assert.equal(labelsOf(last), 52, "which is 52 of the 56 label columns");
  // The same label open in the middle draws both marks.
  const middle = stripOf(["x", long, "y"], long);
  assert.equal(middle.split("…").length - 1, 2, "both marks are drawn");
  assert.equal(labelsOf(middle), 55);
  // A 47-character label open in the middle keeps the left mark and the whole open label, and leaves
  // the right mark out: it would need 57 of the 56 columns.
  const wide = stripOf(["x", wider, "y"], wider);
  assert.equal(wide.split("…").length - 1, 1, "only the left mark fits");
  assert.ok(wide.includes(`◆ ${wider}`), "and the whole open label");
  assert.equal(labelsOf(wide), 54);
  // An overflow mark is furniture on no row of its own, so it takes the inactive labels' role
  // rather than the terminal's default foreground (design D1's table, D6).
  const paints = createPalette(themeFor("truecolor"));
  assert.ok(stripLine(["x", wider, "y"], wider).includes(paints.role("meaning", "…")),
    "the mark is drawn in the meaning role");
  assert.equal(stripLine(["x", long, "y"], long).split(paints.role("meaning", "…")).length - 1, 2,
    "and so are both marks when both are drawn");
});

test("redgreen look-tab-underline the open label's ━ in sand and ─ faint across the rest", () => {
  // The underline row matches the open label's own columns in the painting's sand, and the quiet
  // border fills the rest (design D6).
  const content = frames({ jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }] }, ["jefferson", "taiknr"]);
  const rendered = viewAt({ rows: 30, content }).render(78);
  const paints = createPalette(themeFor("truecolor"));
  const label = rendered.find(line => innerOf(line).includes("◆"));
  assert.ok(label !== undefined);
  const underline = rendered[rendered.indexOf(label) + 1]!;
  const open = " ◆ Jefferson ".length;
  const start = innerOf(label).indexOf("◆") - 1;
  assert.ok(underline.includes(paints.painting("sand", "━".repeat(open))), "the open label's own columns");
  assert.ok(innerOf(underline).includes("─"), "and the rest in the quiet border");
  const rule = cellsOf(underline).filter(cell => cell.char === "─");
  assert.ok(rule.length > 0 && rule.every(cell => cell.fg === fgOf(paints.border("─"))), "drawn in the painting's faint");
  // With the second source open, the quiet border runs before the open label as well as after it.
  const moved = viewAt({ rows: 30, content });
  moved.render(78);
  moved.handleInput("\t");
  const after = moved.render(78);
  const movedRule = cellsOf(after[after.findIndex(line => innerOf(line).includes("◆ taiknr")) + 1]!);
  const thick = movedRule.findIndex(cell => cell.char === "━");
  assert.ok(movedRule.slice(0, thick).some(cell => cell.char === "─"), "the quiet border runs before the open label");
  assert.ok(movedRule.filter(cell => cell.char === "─").every(cell => cell.fg === fgOf(paints.border("─"))),
    "in the painting's faint on both sides");
  assert.equal(innerOf(underline).slice(start, start + open), "━".repeat(open), "starting where the label does");
  // A section with no sources draws no underline.
  const rows = viewAt({ rows: 30, content: rowsOnly(() => rowsContent()) });
  rows.render(78);
  rows.handleInput("r");
  assert.equal(rows.render(78).some(line => innerOf(line).includes("━")), false, "no strip, no underline");
});

test("redgreen look-roles-modes table roles draw in truecolor dark, light, and 256 colours", async () => {
  // Every role follows the theme: the painting in truecolor dark, the theme's readable tokens on a
  // light terminal, and indexed codes in 256 colours (design D1).
  const dark = viewAt({ rows: 30, mode: "truecolor" }).render(78);
  const darkRow = dark.find(line => innerOf(line).includes("claude-opus-4"));
  assert.ok(darkRow !== undefined);
  assert.ok(darkRow.includes("38;2;255;207;92"), "the value is the painting's sand in truecolor");

  const few = viewAt({ rows: 30, mode: "256color" }).render(78);
  const fewRow = few.find(line => innerOf(line).includes("claude-opus-4"));
  assert.ok(fewRow !== undefined);
  assert.equal(fewRow.includes("38;2;"), false, "no 24-bit foreground in 256 colours");
  assert.ok(fewRow.includes("\x1b[38;5;"), "an indexed code instead");

  // The body rows start where design D5 says: the header after four columns, the cursor after two.
  const header = dark.find(line => innerOf(line).trimStart().startsWith("name"));
  assert.ok(header !== undefined);
  assert.equal(innerOf(header).indexOf("name"), 4, "the header's first word starts after four columns");
  assert.equal(innerOf(darkRow).indexOf("✦"), 2, "and the cursor after two");

  // A light terminal draws every readable role in the theme's own text and muted tokens, and keeps
  // the cursor in the painting's pink (design D1's light column; owner-rulings.md R4 Q1 B).
  const lightTheme = themeFor("truecolor", "light");
  const light = viewAt({
    rows: 30,
    appearance: "light",
    content: () => handTab({ lines: ["$model", "$other"], meanings: ["the model the session is running", "the other one"] }),
  }).render(78);
  const lightRow = light.find(line => innerOf(line).includes("$model"));
  assert.ok(lightRow !== undefined, "the light row is drawn");
  assert.ok(lightRow.includes(`${lightTheme.getFgAnsi("text")}\x1b[1m$model`), "the name is the theme's text, bold");
  assert.ok(lightRow.includes(`${lightTheme.getFgAnsi("text")}the model the`), "and so is the picked row's meaning");
  assert.ok(lightRow.includes(createPalette(lightTheme).painting("pink", "✦ ")), "while the cursor keeps the painting's pink");
  const lightPlain = light.find(line => innerOf(line).includes("$other"));
  assert.ok(lightPlain !== undefined, "the unpicked row is drawn");
  assert.ok(lightPlain.includes(`${lightTheme.getFgAnsi("muted")}the other one`), "with its meaning in the theme's muted");

  // Instruments' and Modifiers' rows take their own columns' roles rather than Variables' (D1, D5).
  const paints = createPalette(themeFor("truecolor"));
  const instruments = viewAt({ rows: 30, content: () => instrumentsContent(["model"]) }).render(78);
  const placed = instruments.find(line => innerOf(line).includes("● row 1"));
  assert.ok(placed !== undefined, "the Instruments row is drawn");
  assert.ok(placed.includes(paints.role("placed", "● row 1")), "with its placement in the teal placed role");
  assert.ok(placed.includes(paints.role("shows", "$provider/$model")), "and its default format in shows");
  const modifiers = viewAt({ rows: 30, content: () => modifiersContent() }).render(78);
  const example = modifiers.find(line => innerOf(line).includes("Claude-opus-4"));
  assert.ok(example !== undefined, "the Modifiers row is drawn");
  const meaningFg = cellsOf(paints.role("meaning", "U"))[0]!.fg;
  assert.equal(cellsOf(example).find(cell => cell.char === "U")?.fg, meaningFg,
    "its meaning is drawn in the meaning role");
  assert.ok(example.includes("Claude-opus-4"), "and its example exactly as the format language wrote it");
  // A refusal draws in the theme's error and carries no star, the star being the copy's own mark.
  const clipboard = fakeCopy();
  const refused = viewAt({
    rows: 30,
    content: () => ({ sources: [{ name: "jefferson", label: "Jefferson" }], tab: tabOf(["$model"]) }),
    copy: clipboard.copy,
  });
  refused.render(78);
  refused.handleInput("c");
  clipboard.pending[0]!.reject(new Error("no clipboard"));
  await flushed();
  const toast = refused.render(78).at(-2)!;
  assert.ok(toast.includes(themeFor("truecolor").getFgAnsi("error")), "the refusal is drawn in error");
  assert.equal(toast.includes(paints.painting("teal", "✦")), false, "and draws no star");
});

test("redgreen look-roles-light a light theme's group heading keeps its own colour, at column 0", () => {
  // A light terminal adapts the readable text and keeps the painting's furniture, so a group heading's
  // star and title stay in the group's colour and the heading starts at the inner width's first column
  // (design D1's light column, D5; owner-rulings.md R4 Q1 B). D10's "Light-terminal card title vs
  // group heading" is two cases because the card exists only once the picture body draws.
  const paints = createPalette(themeFor("truecolor", "light"));
  const rendered = viewAt({
    rows: 30,
    appearance: "light",
    content: () => ({ sources: [{ name: "jefferson", label: "Jefferson" }], tab: tabOf(["$model"]) }),
  }).render(78);
  const heading = rendered.find(line => innerOf(line).startsWith("✦ Model"));
  assert.ok(heading !== undefined, "the heading is drawn at the inner width's first column");
  assert.ok(heading.includes(paints.painting("sun", "✦")), "its star keeps the group's colour");
  assert.ok(heading.includes(paints.painting("sun", "Model", { bold: true })), "and its title too");
  // A note and a sentence are never highlighted, so a light terminal keeps the note's star gold and
  // draws their prose in the theme's muted (design D1's 'Intro / sentence' row).
  const noted = viewAt({ rows: 30, appearance: "light", content: () => modifiersContent() }).render(78);
  assert.ok(noted.some(line => line.includes(`${paints.role("gold", "✦")}${paints.role("meaning", " examples on $totalTokens · $model")}`)),
    "the note's star is gold and its prose muted");
  const sentenced = viewAt({
    rows: 30,
    appearance: "light",
    content: () => ({ sources: [{ name: "jefferson", label: "Jefferson" }], tab: tabOf(["$model"], { sentence: "from your extension" }) }),
  }).render(78);
  assert.ok(sentenced.some(line => line.includes(paints.role("meaning", "from your extension"))), "and so is the sentence's prose");
});

test("redgreen look-wrap-rules column-safe wrapping, continuation alignment, and one-row clips", () => {
  // A capped cell wraps by terminal column and marks its last kept row; a continuation row blanks the
  // earlier columns and draws its text under its own column; a one-row cell clips with `…` (D5).
  const meaning = "word ".repeat(20).trim();
  const wrapped = viewAt({
    rows: 30,
    content: () => probeContent({ name: "$a", shows: "S", number: "1", meaning }),
  }).render(78).map(innerOf);
  const first = wrapped.findIndex(line => line.includes("word"));
  assert.ok(first !== -1, "the meaning is drawn");
  const continuation = wrapped[first + 1]!;
  assert.equal(continuation.slice(0, continuation.indexOf("word") >= 0 ? continuation.indexOf("word") : 0).trim(), "",
    "the earlier columns of a continuation row are blank");
  assert.equal(continuation.indexOf("word"), wrapped[first]!.indexOf("word"),
    "and its text starts at the meaning column's first column");
  // A 4,000-character unspaced meaning hard-breaks to the cap and marks the cut.
  const long = viewAt({
    rows: 30,
    content: () => probeContent({ name: "$a", meaning: "z".repeat(4000) }),
  }).render(78).map(innerOf);
  const cut = long.filter(line => line.includes("z"));
  assert.equal(cut.length, MEANING_ROW_CAP, "exactly the cap's rows");
  assert.ok(cut.at(-1)!.includes("…"), "and the last kept row marks the cut");
  // A 40-character label in Instruments is a one-row cell: the meaning role's cap is one there, so
  // it clips with `…` rather than wrapping (design D5, D10).
  const instruments = viewAt({
    rows: 30,
    content: () => ({
      sources: [{ name: "jefferson", label: "Jefferson" }],
      tab: {
        source: "jefferson", label: "Jefferson",
        body: {
          kind: "table",
          columns: INSTRUMENTS_COLUMNS,
          sentence: undefined,
          entries: [{
            kind: "line", id: "a", name: "a", shownName: "a",
            cells: [
              { text: "jefferson.default.a" }, { text: "○ not drawn" },
              { text: "tagged ".repeat(6).slice(0, 40) }, { text: "$model" },
            ],
          }],
        },
      },
    }),
  }).render(120).map(innerOf);
  const labelled = instruments.filter(line => line.includes("tagged"));
  assert.equal(labelled.length, 1, "a 40-character label takes one row");
  assert.ok(labelled[0]!.includes("…"), "and clips with the mark");
  // An empty meaning takes one row.
  const empty = viewAt({ rows: 30, content: () => probeContent({ name: "$a", meaning: "" }) }).render(78).map(innerOf);
  assert.equal(empty.filter(line => line.includes("$a")).length, 1, "an empty meaning takes one row");
  // A one-row cell clips: a five-column slot with `abc de` shows one row ending in `…`.
  const clipped = viewAt({
    rows: 30,
    content: () => ({
      sources: [{ name: "jefferson", label: "Jefferson" }],
      tab: {
        source: "jefferson", label: "Jefferson",
        body: {
          kind: "table",
          columns: { ...VARIABLES_COLUMNS, plan: () => [5, 0, 0, 0] },
          sentence: undefined,
          entries: [{
            kind: "line", id: "$a", name: "$a", shownName: "$a", cells: [{ text: "abc de" }],
          }],
        },
      },
    }),
  }).render(78).map(innerOf);
  const row = clipped.find(line => innerOf(line).trimStart().startsWith("✦ ab"));
  assert.ok(row !== undefined, `the clipped value is drawn: ${JSON.stringify(clipped.filter(one => innerOf(one).includes("ab")))}`);
  assert.ok(row.includes("…"), `and the clip is marked inside the slot: ${JSON.stringify(row)}`);
  assert.ok(row.indexOf("…") <= 2 + 2 + 5, "within the slot's own columns");
});

test("redgreen look-wrap-move j steps past a 3-row wrapped meaning to the next item", () => {
  // A wrapped meaning's continuation rows are not selectable: `j` steps to the next item (design D5).
  const content = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
        entries: ["$a", "$b"].map((name, at) => ({
          kind: "line" as const, id: name, name, shownName: name,
          cells: [{ text: name }, { text: "" }, { text: "" }, {
            text: at === 0 ? "a meaning long enough to wrap onto three whole rows at this width here" : "short",
          }],
        })),
      },
    },
  });
  const view = viewAt({ rows: 30, content });
  view.render(78);
  assert.equal(marked(view.render(78)), "$a");
  assert.ok(view.render(78).filter(line => line.includes(BAND)).length > 1, "its meaning wraps over rows");
  view.handleInput("j");
  assert.equal(marked(view.render(78)), "$b", "j steps past the wrapped meaning to the next item");
});

test("redgreen look-wrap-band the band covers every wrapped row of the highlighted line, and leaves with the highlight", () => {
  // Every physical row of the highlighted line carries the band, only the first carries the cursor,
  // and the band leaves when the highlight moves (design D5).
  const content = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson",
      body: {
        kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined,
        entries: ["$a", "$b"].map((name, at) => ({
          kind: "line" as const, id: name, name, shownName: name,
          cells: [{ text: name }, { text: "" }, { text: "" }, {
            text: at === 0 ? "a meaning long enough to wrap onto several rows at this width for sure" : "short",
          }],
        })),
      },
    },
  });
  const view = viewAt({ rows: 30, content });
  view.render(78);
  const rendered = view.render(78);
  const banded = rendered.filter(line => line.includes(createPalette(themeFor("truecolor")).bandBg));
  assert.ok(banded.length >= 2, `every wrapped row is banded: ${banded.length}`);
  const cursors = banded.filter(line => innerOf(line).includes("✦"));
  assert.equal(cursors.length, 1, "only the first row carries the cursor");
  view.handleInput("j");
  const after = view.render(78);
  const moved = after.filter(line => line.includes(createPalette(themeFor("truecolor")).bandBg));
  assert.equal(moved.length, 1, "and the band leaves with the highlight");
  assert.ok(innerOf(moved[0]!).includes("$b"), "to the line it moved to");
});

test("redgreen look-wrap-given-way a column that gives way takes no rows, so each line keeps one row", () => {
  // At 70 columns Variables' plan gives `meaning` 0 for a 21-column name, and at 61 Modifiers' does
  // too (design D5): the meaning a given-way column holds draws nothing and adds no row, so the next
  // line starts on the very next row and the band covers the highlighted line's one row (spec "One
  // column either side of it" and "One column either side of the meaning threshold").
  const variables = (): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: tabOf(["$model", "$turnCacheWriteTokens"]),
  });
  const rendered = viewAt({ rows: 40, content: variables }).render(70);
  const text = rendered.map(line => visible(line));
  const first = text.findIndex(line => line.includes("$model"));
  assert.ok(text[first + 1]!.includes("$turnCacheWriteTokens"), "the next variable starts on the next row");
  assert.equal(rendered.filter(line => line.includes(BAND)).length, 1, "the band covers one row");
  const view = viewAt({ rows: 40, content: () => modifiersContent() });
  view.render(61);
  view.handleInput("m");
  const modifiers = view.render(61).map(line => visible(line));
  const bold = modifiers.findIndex(line => line.includes("|bold"));
  assert.ok(modifiers[bold + 1]!.includes("|dim"), "Modifiers' next line starts on the next row");
});

test("redgreen look-budget-tiers 9-tier layoutOf drops breathing rows, tab strip, multi-row sentence, and small-height wrapped lines in order", () => {
  // The tiers go in design D6's order, and each is taken whole: the band last, then the breathing
  // rows, then the strip (design D6).
  const content = frames({ jefferson: longTab(20) }, ["jefferson"]);
  const drawn = (usable: number): string[] => viewAt({ rows: usable, content }).render(78).map(innerOf);
  // The tagline is drawn with the band and gone without it.
  assert.ok(drawn(27).some(line => line.includes("a cosmic star dragon's guide to your footer")));
  assert.equal(drawn(26).some(line => line.includes("a cosmic star dragon's guide to your footer")), false);
  // The tagline's star is the painting's sand and its words the quieter role, italic.
  const paints = createPalette(themeFor("truecolor"));
  const tagline = viewAt({ rows: 27, content }).render(78).find(line => innerOf(line).includes("cosmic star dragon"));
  assert.ok(tagline !== undefined);
  assert.ok(tagline.includes(paints.painting("sand", "✦")));
  assert.ok(tagline.includes(paints.role("meaning", "a cosmic star dragon's guide to your footer", false, { italic: true })));
  // The strip drops before the menu does.
  assert.ok(drawn(7).some(line => line.includes("◆")));
  assert.equal(drawn(6).some(line => line.includes("◆")), false);
  assert.ok(drawn(6).some(line => line.includes("m modifiers")));
  // The body keeps at least one row at every height, and the frame's height is stable.
  for (let usable = 1; usable <= 30; usable++) assert.equal(drawn(usable).length, usable, `${usable}`);
  // The breathing rows are one block: at 17 the row after the menu and the one after the strip both
  // draw, and at 16 neither does (design D6's tier 8).
  const blankAfter = (lines: readonly string[], of: (line: string) => boolean): boolean => {
    const at = lines.findIndex(of);
    return at !== -1 && (lines[at + 1] ?? "x").trim() === "";
  };
  const afterMenu = (lines: readonly string[]): boolean => blankAfter(lines, line => line.includes("m modifiers"));
  const afterStrip = (lines: readonly string[]): boolean => blankAfter(lines, line => line.includes("━"));
  assert.equal(afterMenu(drawn(17)), true, "the menu's blank draws at 17");
  assert.equal(afterStrip(drawn(17)), true, "and the strip's");
  assert.equal(afterMenu(drawn(16)), false, "and neither draws at 16");
  assert.equal(afterStrip(drawn(16)), false, "the block being taken whole or not at all");
  // A line taller than the body shows as many of its rows as the body holds, the last ending in `…`,
  // and at every small height the name's own row is the first body row (design D6).
  const fourRow = (): ReferenceContent => handTab({
    lines: ["$a", "$b"],
    meanings: ["marker ".repeat(11).trim(), "short"],
  });
  const at = (usable: number): string[] => viewAt({ rows: usable, content: fourRow }).render(78).map(innerOf);
  const markerRows = (rows: readonly string[]): string[] => rows.filter(line => line.includes("marker"));
  // The body each small height holds: one row at 1, 2 and 4 (the frame gives way at 1 and 2, the menu
  // and the frame at 4), two at 3, and three and four at 10 and 11 (the floor gate leaves the rest).
  const smallHeights: ReadonlyArray<readonly [usable: number, rows: number]> = [
    [1, 1], [2, 1], [3, 2], [4, 1], [10, 3], [11, 4],
  ];
  for (const [usable, expected] of smallHeights) {
    const rows = at(usable);
    assert.equal(rows.length, usable, `${usable}: no render returns more lines than usable`);
    assert.ok(rows.some(line => line.includes("$a")), `${usable}: the name's own row draws`);
    assert.equal(markerRows(rows).length, expected, `${usable}: the body holds ${expected} meaning rows`);
    if (expected < 4) assert.ok(markerRows(rows).at(-1)!.trimEnd().endsWith("…"), `${usable}: cut, and marked`);
    else assert.equal(rows.some(line => line.includes("…")), false, `${usable}: whole, and nothing cut`);
  }
  // A line's height never depends on where the highlight is: the four-row meaning draws whole while
  // it is picked and whole while it is not (the `only the highlighted line is capped` mutation).
  const steady = viewAt({ rows: 14, content: fourRow });
  steady.render(78);
  assert.equal(markerRows(steady.render(78).map(innerOf)).length, 4, "the picked line draws its four rows");
  steady.handleInput("j");
  assert.equal(markerRows(steady.render(78).map(innerOf)).length, 4, "and keeps them once the highlight leaves");
  // A sentence that wraps to three rows takes them whole at ten usable rows, leaving one body row
  // and no column header; one row lower it gives way with the header and the body takes three (D6).
  const sentence = `${"a".repeat(160)} · x`;
  const rowsAt = (usable: number): string[] => viewAt({
    rows: usable,
    content: () => handTab({ lines: ["$v0", "$v1", "$v2", "$v3"], meanings: [], sentence }),
  }).render(78).map(innerOf);
  assert.equal(rowsAt(10).filter(line => line.includes("aaaa")).length, 3, "the sentence draws whole at ten");
  assert.equal(rowsAt(9).filter(line => line.includes("aaaa")).length, 0, "and not at nine");
  assert.equal(rowsAt(10).filter(line => line.includes("$v")).length, 1, "leaving one body row at ten");
  assert.equal(rowsAt(9).filter(line => line.includes("$v")).length, 3, "and three at nine");
  assert.equal(rowsAt(10).some(line => line.trimStart().startsWith("name")), false, "with no header at ten");
  assert.equal(rowsAt(9).some(line => line.trimStart().startsWith("name")), false, "and none at nine either");
});
