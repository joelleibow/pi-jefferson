/**
 * The reference's view: the frame, the header, the tab strip, the table inside its budget, and the
 * keys that move, copy, switch and close. Every case renders the component and reads the lines a
 * terminal would show, in the colour mode the case is about (design D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  GROUP_COLOURS, PALETTE, colourFor, createPalette,
} from "../extensions/jefferson/components/reference/palette.ts";
import { createReferenceView } from "../extensions/jefferson/components/reference/reference-view.ts";
import type {
  ReferenceContent, ReferenceLine, SectionKey,
} from "../extensions/jefferson/components/reference/reference-lines.ts";
import { GAP, SECTIONS } from "../extensions/jefferson/components/reference/reference-sections.ts";
import { WORDMARK_STOPS } from "../extensions/jefferson/components/reference/wordmark.ts";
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

/** A line's cells: each visible character beside the codes that opened it, if any. */
function cellsOf(line: string): Cell[] {
  const cells: Cell[] = [];
  let fg: string | undefined;
  let bg: string | undefined;
  for (let at = 0; at < line.length; at++) {
    if (line[at] !== "\x1b") {
      cells.push({ char: line[at]!, fg, bg });
      continue;
    }
    const end = line.indexOf("m", at);
    assert.notEqual(end, -1, `an unterminated escape in ${JSON.stringify(line)}`);
    const sgr = line.slice(at + 2, end);
    if (sgr.startsWith("38;")) fg = sgr;
    else if (sgr.startsWith("48;")) bg = sgr;
    else if (sgr === "39") fg = undefined;
    else if (sgr === "49") bg = undefined;
    else if (sgr === "0") {
      fg = undefined;
      bg = undefined;
    }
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
    lead: undefined,
    lines: [
      { kind: "heading" as const, text: "Model" },
      ...names.map(name => ({
        kind: "line" as const,
        id: name,
        name,
        shownName: name,
        texts: [name, "claude-opus-4", "", "the model the session is running"],
      })),
    ],
  };
}

/** A view over one fixed tab, at a width the case renders itself. */
function viewAt(options: {
  rows?: number | undefined;
  mode?: "truecolor" | "256color";
  content?: (section: SectionKey, source: string | undefined) => ReferenceContent;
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

test("redgreen S1 the section record holds each section's letter, label, sources and headers", () => {
  // Adding a section is one entry here and one builder, so the entry carries every fact the header,
  // the tab strip, the plan and the hints read (design D1).
  assert.equal(SECTIONS.variables.letter, "v");
  assert.equal(SECTIONS.variables.label, "variables");
  assert.equal(SECTIONS.variables.hasSources, true);
  assert.deepEqual(SECTIONS.variables.headers, ["Variable", "Shows", "Number", "Meaning"]);
  assert.equal(GAP, 2, "every plan counts its columns with one gap");
  assert.equal(SECTIONS.instruments.letter, "i");
  assert.equal(SECTIONS.instruments.label, "instruments");
  assert.equal(SECTIONS.instruments.hasSources, true);
  assert.deepEqual(SECTIONS.instruments.headers, ["Instrument", "Label", "Format"]);
  assert.equal(SECTIONS.rows.letter, "r");
  assert.equal(SECTIONS.rows.label, "rows");
  assert.equal(SECTIONS.rows.hasSources, false, "Rows is one page with no tabs");
  assert.deepEqual(SECTIONS.rows.headers, ["Instrument", "From", "Draws", "Format"]);
});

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
      lead: undefined,
      lines: [{
        kind: "line",
        id: name,
        name,
        shownName: name,
        texts: [name, options.shows ?? "SSS", options.number ?? "NNN", options.meaning ?? "MMM"],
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
  // This tab's only line is the highlighted one, so its pad is padded inside the selection: the
  // reset still closes red first, and what reopens after it is the selection and nothing else.
  const after = /red(\u001b\[0m(?:\u001b\[[\d;]*m)*) +/.exec(row);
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
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined);
  assert.match(row, /r{26}\u001b\[0m/, "a reset closes red at the column's edge");
  assert.equal(visible(row).length, 76, "and the gap adds no column");
  const after = /r{26}(\u001b\[0m(?:\u001b\[[\d;]*m)*) +/.exec(row);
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
  assert.equal(visible(hints).slice(2, -2).trimEnd(), "esc close · j k arrows move · enter copy · tab sources",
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

// ---- The highlight, the tabs, and the keys that move them (task 4.5) ---------------------------

/** One line of a hand-built tab: a heading, or a variable's line. */
type Entry = { heading: string } | { line: string };

/** The label a source is drawn under, as the builder labels it. */
function labelOf(name: string): string {
  return name === "jefferson" ? "Jefferson" : name;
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
        sentence: undefined,
        lead: undefined,
        lines: tabs[chosen]!.map(entry => "heading" in entry
          ? { kind: "heading" as const, text: entry.heading }
          : {
            kind: "line" as const, id: entry.line, name: entry.line, shownName: entry.line, texts: [entry.line, "", "", ""],
          }),
      },
    };
  };
}

/** The name of the line a frame marks, or nothing when no line is highlighted. */
function marked(rendered: readonly string[]): string | undefined {
  const row = rendered.find(line => visible(line).includes("→ "));
  if (row === undefined) return undefined;
  const text = visible(row).slice(2, -2).trimStart();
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
  const row = rendered.find(line => visible(line).includes("→ "));
  assert.ok(row !== undefined);
  assert.match(row, /→ \$a/, "the marker, as pi's select list draws its own");
  assert.ok(row.includes(themeFor("truecolor").getBgAnsi("selectedBg")), "on the theme's selection background");
  assert.ok(row.includes(themeFor("truecolor").getFgAnsi("text")), "with the theme's text colour");
  // The marker is what any colour mode shows; only its colours change.
  const indexed = viewAt({ rows: 12, mode: "256color", content: frames({ jefferson: skipTab }, ["jefferson"]) })
    .render(76);
  assert.ok(indexed.some(line => visible(line).includes("→ $a")));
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
  const selected = themeFor("truecolor").getBgAnsi("selectedBg").slice(2, -1);
  for (const width of [76, 120]) {
    const rendered = viewAt({ rows: 12, content }).render(width);
    const row = rendered.find(line => visible(line).includes("→ "));
    assert.ok(row !== undefined, `${width}: the highlighted line is drawn`);
    const cells = cellsOf(row).slice(2, -2);
    assert.equal(cells.length, width - 4, `${width}: the inner width`);
    for (const cell of cells) {
      assert.equal(cell.bg, selected, `${width}: ${JSON.stringify(cell.char)} is on the selection`);
    }
  }
});

test("V19 tab and shift+tab cycle the sources and wrap", () => {
  const order = ["jefferson", "taiknr", "other"];
  const content = frames({ jefferson: [{ line: "$a" }], taiknr: [{ line: "$taiknr.saved" }], other: [{ line: "$other.x" }] }, order);
  const view = viewAt({ rows: 12, content });
  const strip = (): string => {
    const rendered = view.render(76);
    const row = rendered.find(line => visible(line).includes("Jefferson ·"));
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
  const strip = rendered.find(line => visible(line).includes("Jefferson · Jefferson"));
  assert.ok(strip !== undefined, "both labels are drawn");
  const accent = themeFor("truecolor").getFgAnsi("accent");
  assert.equal(strip.split(accent).length - 1, 1, "one label in the accent: the tab in view");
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
  assert.ok(!visible(after.find(line => visible(line).includes("Jefferson ·")) ?? "").includes("taiknr"));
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
  assert.ok(visible(after.find(line => visible(line).includes("Jefferson ·")) ?? "").includes("taiknr"),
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
      source: "jefferson", label: "Jefferson", sentence: undefined, lead: undefined,
      lines: [{
        kind: "line", id: "1:1", name: "pom\ndoro", shownName: "pom doro", texts: ["pom doro", "", "", ""],
      }],
    },
  });
  const view = viewAt({ rows: 12, content, copy: clipboard.copy });
  view.render(76);
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["pom\ndoro"], "the clipboard holds the name as written");
  clipboard.pending[0]!.resolve();
  await flushed();
  const rendered = view.render(76);
  assert.equal(hintRow(rendered).trimEnd(), "copied pom doro", "the confirmation draws it collapsed");
  for (const line of rendered) assert.equal(visible(line).includes("\n"), false, "no line carries a newline");
});


// ---- Instruments in the view: its plan, its letter and what each section remembers (task 7.3) ----

/** One hand-built Instruments tab, so a case reads the frame rather than the builder. */
function instrumentsContent(names: readonly string[]): ReferenceContent {
  return {
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson", sentence: undefined, lead: undefined,
      lines: names.map(name => ({
        kind: "line" as const, id: name, name, shownName: name,
        texts: [name, "Model:", "$provider/$model"],
      })),
    },
  };
}

/** Jefferson's twelve bare names, whose longest is `thinking`: D8's table is drawn from them. */
const shippedNames = ["blank", "spacer", "model", "thinking", "path", "context", "tokens", "cost", "branch",
  "session", "status", "notice"] as const;

/** The widths an Instruments render drew, measured from where its header's labels land. */
function instrumentsPlanAt(width: number): { instrument: number; label: number; format: number } {
  const content = (): ReferenceContent => instrumentsContent(shippedNames);
  const view = viewAt({ rows: 12, content });
  view.render(width);
  view.handleInput("i");
  const rendered = view.render(width);
  const header = rendered.find(line => visible(line).includes("Instrument"));
  assert.ok(header !== undefined, `${width}: the header row is drawn`);
  const text = visible(header).slice(2, -2);
  const inner = width - 4;
  const instrument = text.indexOf("Instrument");
  const label = text.indexOf("Label");
  const format = text.indexOf("Format");
  const next = label !== -1 ? label : format !== -1 ? format : inner;
  return {
    instrument: next - instrument,
    label: label === -1 ? 0 : (format !== -1 ? format : inner) - label,
    format: format === -1 ? 0 : inner - format,
  };
}

test("redgreen S2 Instruments' width table, measured row by row off the drawn header", () => {
  // D8's own arithmetic: the name gives way last, `Label` gives way first, and the label's gate is
  // `a >= 28` — the width the design's table reproduces, not `a >= 44`.
  assert.deepEqual(instrumentsPlanAt(120), { instrument: 12, label: 24, format: 78 });
  assert.deepEqual(instrumentsPlanAt(76), { instrument: 12, label: 24, format: 34 });
  assert.deepEqual(instrumentsPlanAt(46), { instrument: 12, label: 8, format: 20 });
  assert.deepEqual(instrumentsPlanAt(45), { instrument: 12, label: 0, format: 27 });
  assert.deepEqual(instrumentsPlanAt(38), { instrument: 12, label: 0, format: 20 });
  const narrow = instrumentsPlanAt(37);
  assert.equal(narrow.label, 0, "at 37 only the name shows");
  assert.equal(narrow.format, 0);
  // The name column holds the longest name whole, and a format wider than its column clips.
  const view = viewAt({ rows: 12, content: () => instrumentsContent(["thinking"]) });
  view.render(76);
  view.handleInput("i");
  const row = view.render(76).find(line => visible(line).includes("thinking"));
  assert.ok(row !== undefined);
  assert.ok(visible(row).includes("$provider/$model"), "a 15-column format shows whole in 34 columns");
});

test("redgreen S4 the menu bar reads the sections with their letters, the open one in the accent", () => {
  // The header shows the sections like a menu bar, under the art and above the tab strip, and the mark
  // follows the section in view (design D11; spec "The header shows the sections with their letters").
  const theme = themeFor("truecolor");
  const view = viewAt({
    rows: 24,
    content: (section) => section === "instruments" ? instrumentsContent(["model"]) : probeContent({ name: "$model" }),
  });
  const rendered = view.render(76);
  const menuRow = rendered.find(line => visible(line).includes("i instruments"));
  assert.ok(menuRow !== undefined, "the menu bar is drawn");
  assert.equal(visible(menuRow).slice(2, -2).trimEnd(), "v variables · i instruments · r rows · m modifiers");
  assert.ok(menuRow.includes(`${theme.getFgAnsi("accent")}v variables`), "the open section wears the accent");
  assert.ok(menuRow.includes(`${theme.getFgAnsi("muted")}i instruments`), "and the rest are muted");
  for (const label of ["r rows", "m modifiers"]) {
    assert.ok(menuRow.includes(`${theme.getFgAnsi("muted")}${label}`), `${label} is muted too`);
  }
  const artAt = rendered.findIndex(line => /[█▀▄]/.test(visible(line)));
  const menuAt = rendered.indexOf(menuRow);
  const tabsAt = rendered.findIndex(line => visible(line).includes("Jefferson"));
  assert.equal(menuAt, artAt + 6, "the menu bar is the row under the art");
  assert.equal(tabsAt, menuAt + 1, "and above the tab strip");
  // The mark moves with the section in view.
  view.handleInput("i");
  const instruments = view.render(76).find(line => visible(line).includes("i instruments"));
  assert.ok(instruments !== undefined);
  assert.ok(instruments.includes(`${theme.getFgAnsi("accent")}i instruments`), "Instruments now wears it");
  assert.ok(instruments.includes(`${theme.getFgAnsi("muted")}v variables`));
  view.handleInput("r");
  const rows = view.render(76).find(line => visible(line).includes("r rows"));
  assert.ok(rows !== undefined);
  assert.ok(rows.includes(`${theme.getFgAnsi("accent")}r rows`), "and then Rows");
  view.handleInput("m");
  const modifiers = view.render(76).find(line => visible(line).includes("m modifiers"));
  assert.ok(modifiers !== undefined);
  assert.ok(modifiers.includes(`${theme.getFgAnsi("accent")}m modifiers`), "and then Modifiers");
  for (const label of ["v variables", "i instruments", "r rows"]) {
    assert.ok(modifiers.includes(`${theme.getFgAnsi("muted")}${label}`), `${label} is no longer marked`);
  }
});

test("redgreen S5 pressing i opens Instruments, i again changes nothing, and I does nothing", () => {
  const view = viewAt({ rows: 12, content: (section) => section === "instruments"
    ? instrumentsContent(["model"])
    : probeContent({ name: "$model" }) });
  view.render(76);
  assert.equal(visible(view.render(76)[4]!).includes("Variable"), true, "the overlay opens on Variables");
  view.handleInput("i");
  const instruments = view.render(76);
  assert.equal(visible(instruments[4]!).includes("Instrument"), true, "the header is Instruments'");
  assert.equal(visible(instruments[4]!).includes("Variable"), false);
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
          source: chosen, label: chosen, sentence: undefined, lead: undefined,
          lines: [
            { kind: "heading" as const, text: "Model" },
            ...[chosen === "taiknr" ? "taiknr.savings" : "model", "thinking", "path"].map(name => ({
              kind: "line" as const, id: name, name, shownName: name, texts: [name, "", ""],
            })),
          ],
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
  assert.ok(visible(restored.find(line => visible(line).includes("Jefferson ·")) ?? "").includes("taiknr"),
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
    visible(rendered.find(line => visible(line).includes("Jefferson")) ?? "").slice(2, -2).trimEnd();
  assert.equal(strip(before), "Jefferson", "one tab, drawn in the strip");
  order = ["jefferson", "taiknr"];
  const after = view.render(76);
  assert.equal(strip(after), "Jefferson · taiknr", "its tab appears on the next frame");
  assert.ok(visible(after.find(line => visible(line).includes("Jefferson · taiknr"))!).includes("taiknr"),
    "on the row that carries the Jefferson label");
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
    const row = rendered.find(line => visible(line).includes("Jefferson ·"));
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
          source: chosen, label: chosen, sentence: undefined, lead: undefined,
          lines: [chosen === "taiknr" ? "taiknr.savings" : "model", "thinking"].map(name => ({
            kind: "line" as const, id: name, name, shownName: name, texts: [name, "", ""],
          })),
        },
      };
    }
    return {
      sources: [{ name: "jefferson", label: "Jefferson" }, { name: "taiknr", label: "taiknr" }],
      tab: {
        source: "jefferson", label: "Jefferson", sentence: undefined, lead: undefined,
        lines: ["$a", "$b"].map(name => ({
          kind: "line" as const, id: name, name, shownName: name, texts: [name, "", "", ""],
        })),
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
  const strip = drawn.find(line => visible(line).includes("Jefferson ·"));
  assert.ok(strip !== undefined);
  const accent = themeFor("truecolor").getFgAnsi("accent");
  assert.equal(strip.includes(`${accent}Jefferson`), true, "Jefferson wears the accent");
  assert.equal(strip.includes(`${accent}taiknr`), false, "and taiknr does not");
});

test("redgreen implement-R1-1 enter or c pressed before the next frame copies nothing from the last section", () => {
  // In the same input chunk as a section's letter, the last frame's lines belong to the section being
  // left, so neither copy key may read them, even where an identity is shared (design D10).
  const clipboard = fakeCopy();
  const lineOf = (id: string, name: string) => ({
    kind: "line" as const, id, name, shownName: name, texts: [name, "", "", ""],
  });
  const content = (section: SectionKey): ReferenceContent => ({
    sources: [{ name: "jefferson", label: "Jefferson" }],
    tab: {
      source: "jefferson", label: "Jefferson", sentence: undefined, lead: undefined,
      lines: section === "instruments"
        ? [lineOf("shared", "from-instruments")]
        : [lineOf("$a", "$a"), lineOf("shared", "from-variables")],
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


// ---- Rows in the view: one page, its plan, its keys and what it remembers (task 8.3) ------------

/** One hand-built Rows tab: `count` lines under one heading, with the texts a case decides. */
function rowsContent(options: {
  names?: readonly string[]; from?: string; draws?: string; format?: string; lead?: string; sentence?: string;
} = {}): ReferenceContent {
  const names = options.names ?? ["taiknrUsageInTurn"];
  return {
    sources: [],
    tab: {
      source: undefined, label: undefined, lead: options.lead, sentence: options.sentence,
      lines: [
        { kind: "heading" as const, text: "Row 1" },
        ...names.map((name, at) => ({
          kind: "line" as const, id: `1:${at + 1}`, name, shownName: name,
          texts: [name, options.from ?? "Jefferson ships it", options.draws ?? "Draws", options.format ?? "$contextPercent"],
        })),
      ],
    },
  };
}

/** The widths a Rows render drew, measured from where its header's labels land. */
function rowsPlanAt(width: number, content: () => ReferenceContent = () => rowsContent()): {
  instrument: number; from: number; draws: number; format: number;
} {
  const view = viewAt({ rows: 12, content });
  view.render(width);
  view.handleInput("r");
  const rendered = view.render(width);
  const header = rendered.find(line => visible(line).includes("Instrument"));
  assert.ok(header !== undefined, `${width}: the header row is drawn`);
  const text = visible(header).slice(2, -2);
  const inner = width - 4;
  const instrument = text.indexOf("Instrument");
  const from = text.indexOf("From");
  const draws = text.indexOf("Draws");
  const format = text.indexOf("Format");
  return {
    instrument: (from !== -1 ? from : draws !== -1 ? draws : format !== -1 ? format : inner) - instrument,
    from: from === -1 ? 0 : (draws !== -1 ? draws : format !== -1 ? format : inner) - from,
    draws: draws === -1 ? 0 : (format !== -1 ? format : inner) - draws,
    format: format === -1 ? 0 : inner - format,
  };
}

test("redgreen S3 Rows' width table, twelve renders for a 17-column longest name", () => {
  // D6's own arithmetic, measured off the drawn header: the format gives way first, then the value,
  // then the reason, and the name gives way last.
  const plan = rowsPlanAt;
  assert.deepEqual(plan(131), { instrument: 19, from: 50, draws: 32, format: 24 });
  assert.deepEqual(plan(120), { instrument: 19, from: 50, draws: 32, format: 13 });
  assert.deepEqual(plan(117), { instrument: 19, from: 50, draws: 32, format: 10 });
  assert.deepEqual(plan(108), { instrument: 19, from: 50, draws: 23, format: 10 });
  assert.deepEqual(plan(96), { instrument: 19, from: 50, draws: 11, format: 10 });
  assert.deepEqual(plan(90), { instrument: 19, from: 44, draws: 11, format: 10 });
  assert.deepEqual(plan(76), { instrument: 19, from: 30, draws: 11, format: 10 },
    "at the overlay's 76-column minimum all four columns show, and the mark needs all of its floor");
  assert.deepEqual(plan(66), { instrument: 19, from: 20, draws: 11, format: 10 });
  assert.deepEqual(plan(65), { instrument: 19, from: 29, draws: 11, format: 0 });
  assert.deepEqual(plan(62), { instrument: 19, from: 26, draws: 11, format: 0 });
  assert.deepEqual(plan(52), { instrument: 19, from: 27, draws: 0, format: 0 });
  const narrow = plan(44);
  assert.equal(narrow.from, 0, "at 44 only the name shows");
  assert.equal(narrow.draws, 0);
  assert.equal(narrow.format, 0);
});

test("redgreen validate-R1-1 past the three caps, Rows' spare goes back to From", () => {
  // Design D6, step 3: once From, Draws and Format hold their caps, every further column is From's.
  assert.deepEqual(rowsPlanAt(140), { instrument: 19, from: 59, draws: 32, format: 24 });
  assert.deepEqual(rowsPlanAt(200), { instrument: 19, from: 119, draws: 32, format: 24 });
});

test("redgreen structural-S5R1-1 Rows' columns come from fixed facts, never from a value or a reason", () => {
  const short = rowsPlanAt(76, () => rowsContent({ draws: "D", from: "J" }));
  const long = rowsPlanAt(76, () => rowsContent({
    draws: `D${"d".repeat(30)}`, from: `J${"j".repeat(20)}`,
  }));
  assert.deepEqual(long, short, "the plan comes from the names and the headers alone");
});

test("redgreen S5 r opens Rows and r again changes nothing", () => {
  const content = (section: SectionKey): ReferenceContent => section === "rows"
    ? rowsContent()
    : probeContent({ name: "$model" });
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("r");
  const rows = view.render(76);
  assert.equal(visible(rows[4]!).includes("Draws"), true, "the header is Rows'");
  view.handleInput("r");
  assert.deepEqual(view.render(76), rows, "the letter of the section already open changes nothing");
});

test("redgreen structural-S5R1-6 j walks two lines carrying one name, and c copies the one marked", async () => {
  // A row may place one instrument twice: the highlight is held by the placement's coordinates, so
  // both lines are reachable and each copies its own text (design D9).
  const clipboard = fakeCopy();
  const content = (): ReferenceContent => ({
    sources: [],
    tab: {
      source: undefined, label: undefined, lead: "no configuration file · ~/pi-jefferson.json",
      sentence: "the default row draws",
      lines: [
        { kind: "heading", text: "Row 1" },
        { kind: "line", id: "1:1", name: "spacer", shownName: "spacer", texts: ["spacer", "Jefferson ships it", "", ""] },
        { kind: "line", id: "1:2", name: "spacer", shownName: "spacer", texts: ["spacer", "Jefferson ships it", "", ""] },
      ],
    },
  });
  const view = viewAt({ rows: 12, content, copy: clipboard.copy });
  view.render(76);
  view.handleInput("r");
  const first = view.render(76);
  const markedRows = (rendered: readonly string[]): number =>
    rendered.filter(line => visible(line).includes("→ ")).length;
  assert.equal(markedRows(first), 1, "one line carries the marker");
  assert.ok(visible(first.find(line => visible(line).includes("→ "))!).includes("→ spacer"),
    "the first of the two carries the marker");
  view.handleInput("j");
  const second = view.render(76);
  assert.equal(markedRows(second), 1, "and j moves it to the second of the two");
  const markedAt = (rendered: readonly string[]): number =>
    rendered.findIndex(line => visible(line).includes("→ "));
  assert.equal(markedAt(second), markedAt(first) + 1, "the marker moved down one line");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["spacer"]);
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied spacer");
});

test("redgreen S6 Rows offers no source key, and its two statement rows draw plainly", () => {
  // Rows is one page: `tab` and `shift+tab` change nothing, the hints name no source key, the tab
  // strip's row holds the outcome and the path whole, and the row beneath holds the reason clipped —
  // both in the default foreground (design D12, D13).
  const reason = "instrument \"context\"'s fill needs a bar, and the file was rejected for it";
  const content = (): ReferenceContent => rowsContent({
    lead: "rejected; the default row draws · ~/pi-jefferson.json", sentence: reason,
  });
  const view = viewAt({ rows: 12, content });
  view.render(76);
  view.handleInput("r");
  const rendered = view.render(76);
  const rows = rendered.map(visible);
  assert.equal(hintRow(rendered).trimEnd(), "esc close · j k arrows move · enter copy",
    "the hints name no key that does nothing");
  assert.equal(rows.some(line => line.includes("tab sources")), false);
  const leadRow = rendered.find(line => visible(line).includes("rejected; the default row draws"));
  assert.ok(leadRow !== undefined, "the statement's first row is drawn");
  assert.equal(visible(leadRow).slice(2, -2).trimEnd(), "rejected; the default row draws · ~/pi-jefferson.json",
    "the outcome and the path show whole at 76 columns");
  const sentenceRow = rendered.find(line => visible(line).includes("instrument \"context\""));
  assert.ok(sentenceRow !== undefined, "and the reason is on the row beneath");
  assert.ok(visible(sentenceRow).slice(2, -2).trimEnd().endsWith("…"), "clipped by columns");
  const theme = themeFor("truecolor");
  for (const row of [leadRow, sentenceRow]) {
    assert.equal(row.includes(theme.getFgAnsi("accent")), false, "no accent");
    assert.equal(row.includes(theme.getFgAnsi("muted")), false, "and no muted token");
  }
  // The tab keys change nothing, because Rows has no source to step to.
  const before = view.render(76);
  view.handleInput("\t");
  assert.deepEqual(view.render(76), before);
  view.handleInput("\u001b[Z");
  assert.deepEqual(view.render(76), before);
});

test("redgreen S7 a first visit to Rows opens at its top, and Rows remembers its line", () => {
  // Variables scrolled and `r` pressed for the first time: `Row 1` is the body's first line, with its
  // first instrument highlighted (design D10).
  const variables = frames({ jefferson: longTab(20) }, ["jefferson"]);
  const content = (section: SectionKey, source: string | undefined): ReferenceContent => section === "rows"
    ? rowsContent({ names: ["spacer", "spacer", "context"] })
    : variables(section, source);
  const view = viewAt({ rows: 10, content });
  view.render(76);
  for (let step = 0; step < 6; step++) view.handleInput("j");
  assert.equal(marked(view.render(76)), "$v6", "Variables scrolled");
  view.handleInput("r");
  const first = view.render(76);
  assert.equal(visible(first[5]!).includes("Row 1"), true, "Row 1 is the body's first line");
  assert.ok(visible(first[6]!).includes("→ "), "and its first instrument is highlighted");
  // Walk to the third line, leave, and come back: Rows remembers it.
  view.handleInput("j");
  view.handleInput("j");
  assert.equal(visible(view.render(76)[7]!).includes("→ "), true, "the marker is on the third line");
  view.handleInput("v");
  view.render(76);
  view.handleInput("r");
  const restored = view.render(76);
  assert.equal(visible(restored[7]!).includes("→ "), true, "Rows is left on the line it was left on");
});

// ---- The height budget (task 4.6) ---------------------------------------------------------------

/** A tab of `count` selectable lines under one heading, for the body to scroll through. */
function longTab(count: number): Entry[] {
  return [{ heading: "Model" }, ...Array.from({ length: count }, (_, at) => ({ line: `$v${at}` }))];
}

test("V25 D3's height table, from one usable row to twenty, and no height read as nine", () => {
  const content = frames({ jefferson: longTab(12) }, ["jefferson"]);
  const rendered = (usable: number | undefined): string[] => viewAt({ rows: usable, content }).render(76);
  /** What one drew line is: an edge, the art, furniture, or a body row. */
  const kinds = (lines: readonly string[]): string[] => lines.map(line => {
    const text = visible(line);
    const inside = text.slice(2, -2);
    if (text.startsWith("╭")) return "top";
    if (text.startsWith("╰")) return "bottom";
    if (/[█▀▄]/.test(text)) return "art";
    if (inside.includes("→ ")) return "line";
    if (inside.trimStart().startsWith("Variable")) return "header";
    if (inside.includes("esc close")) return "hints";
    if (inside.includes("i instruments")) return "menu";
    if (inside.includes("Jefferson")) return "tabs";
    if (inside.trim() === "") return "blank";
    return "content";
  });
  // longTab(12) puts a heading first, then twelve lines; the first of those is highlighted.
  const bodyKinds = (rows: number): string[] => Array.from({ length: rows }, (_, at) => at === 1 ? "line" : "content");
  const furniture = ["menu", "tabs", "blank", "header"];
  for (let usable = 1; usable <= 20; usable++) {
    const drawn = kinds(rendered(usable));
    assert.equal(drawn.length, usable, `${usable} usable rows draw ${usable} lines`);
    assert.equal(rendered(usable).length, usable);
    if (usable === 1) assert.deepEqual(drawn, ["line"], "the highlighted line alone");
    if (usable === 2) assert.deepEqual(drawn, ["line", "hints"], "and the hints under it");
    if (usable === 3) assert.deepEqual(drawn, ["content", "line", "hints"], "two body rows and the hints");
    if (usable === 4) assert.deepEqual(drawn, ["top", "line", "hints", "bottom"], "the smallest framed height");
    if (usable === 5) assert.deepEqual(drawn, ["top", ...furniture.slice(0, 1), "line", "hints", "bottom"], "plus the menu bar");
    if (usable === 6) assert.deepEqual(drawn, ["top", ...furniture.slice(0, 2), "line", "hints", "bottom"], "plus the tab strip");
    if (usable === 7) {
      assert.deepEqual(drawn, ["top", ...furniture.slice(0, 3), "line", "hints", "bottom"], "plus the source statement");
    }
    if (usable === 8) assert.deepEqual(drawn, ["top", ...furniture, "line", "hints", "bottom"], "the furniture and one body row");
    if (usable >= 9 && usable < 20) {
      assert.deepEqual(drawn, ["top", ...furniture, ...bodyKinds(usable - 7), "hints", "bottom"],
        `${usable}: the furniture and ${usable - 7} body rows`);
    }
    if (usable === 20) {
      assert.deepEqual(drawn, ["top", ...furniture, ...bodyKinds(13), "hints", "bottom"],
        "below the art's threshold, so the rest are body rows");
    }
  }
  // A terminal reporting no height, or none at all, is read as the furniture and two body rows.
  for (const none of [undefined, 0]) {
    const drawn = kinds(rendered(none));
    assert.equal(drawn.length, 9, `${none}: nine lines`);
    assert.deepEqual(drawn, ["top", ...furniture, ...bodyKinds(2), "hints", "bottom"], `${none}: and no art on a guess`);
  }
});

test("V26 the art shows at 21 usable rows and not at 20", () => {
  const content = frames({ jefferson: longTab(12) }, ["jefferson"]);
  const artOf = (usable: number): number => viewAt({ rows: usable, content }).render(76)
    .filter(line => /[█▀▄]/.test(visible(line))).length;
  assert.equal(artOf(21), 6, "the art is drawn whole at its threshold");
  assert.equal(artOf(20), 0, "and left out whole one row below it");
  assert.equal(artOf(23), 6, "a standard 24-row terminal keeps it");
});

test("V27 the body scrolls to keep the highlight, with the hints still above the bottom edge", () => {
  const view = viewAt({ rows: 10, content: frames({ jefferson: longTab(20) }, ["jefferson"]) });
  view.render(76);
  for (let step = 0; step < 6; step++) view.handleInput("j");
  const rendered = view.render(76);
  assert.equal(rendered.length, 10, "the frame keeps its height");
  assert.equal(marked(rendered), "$v6", "the highlighted line is drawn");
  assert.equal(visible(rendered.at(-2)!).trim() !== "", true, "the hints are the line above the bottom edge");
  assert.ok(visible(rendered.at(-2)!).includes("esc close"), "and they are the hints, not a body row");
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
  return visible(row).slice(2, -2);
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
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied $path", "the confirmation names what it copied");
  view.handleInput("j");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["$path", "$path|relative"], "a form copies with its `|`");
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied $path|relative");
});

test("V29 the confirmation lasts until the next key", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  view.render(76);
  view.handleInput("\r");
  clipboard.pending[0]!.resolve();
  await flushed();
  assert.match(hintRow(view.render(76)), /^copied \$path/);
  view.handleInput("j");
  assert.equal(hintRow(view.render(76)).trimEnd(), "esc close · j k arrows move · enter copy · tab sources",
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
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied $path", "the first copy's confirmation, until the next");
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied $path|relative", "and then the second's");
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

test("V38 the hints are muted, a confirmation success and a refusal error", async () => {
  const clipboard = fakeCopy();
  const view = viewAt({ rows: 12, content: frames({ jefferson: copyTab }, ["jefferson"]), copy: clipboard.copy });
  const theme = themeFor("truecolor");
  const hints = view.render(76).at(-2)!;
  assert.ok(hints.includes(theme.getFgAnsi("muted")), "the hints row is drawn in muted");
  view.handleInput("\r");
  clipboard.pending[0]!.resolve();
  await flushed();
  const confirmation = view.render(76).at(-2)!;
  assert.ok(confirmation.includes(theme.getFgAnsi("success")), "a confirmation is drawn in success");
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
  const line = (written: string, exampleText: string, meaning: string): ReferenceLine => ({
    kind: "line", id: written, name: written, shownName: written, texts: [written, exampleText, meaning],
  });
  const attribute = (name: "bold" | "dim" | "italic" | "underline" | "inverse" | "strikethrough"): ReferenceLine =>
    line(`|${name}`, modifiersTheme.style(example, { [name]: true }), `Adds the ${name} attribute`);
  return {
    sources: [],
    tab: {
      source: undefined, label: undefined, sentence: undefined, lead: "Examples: $totalTokens · $model",
      lines: [
        { kind: "heading", text: "String" },
        line("|capitalize", "Claude-opus-4", "Upper-cases the first character only"),
        { kind: "heading", text: "Text attributes" },
        attribute("bold"),
        attribute("dim"),
        attribute("italic"),
        attribute("underline"),
        attribute("inverse"),
        attribute("strikethrough"),
        { kind: "heading", text: "Number" },
        line("|group", "125,000", "Adds locale separators to a number"),
        { kind: "heading", text: "Colours" },
        // A colour's name and its example both carry that colour (design D2).
        {
          kind: "line", id: "|accent", name: "|accent", shownName: "|accent",
          texts: [modifiersTheme.style("|accent", { fg: "accent" }), modifiersTheme.style(example, { fg: "accent" }), ""],
        },
        { kind: "heading", text: "Visuals" },
        line("$bar(contextPercent)", "████░░░░░░", "Fills to the number's share"),
        line("$timed(notice, 8)", "shows 8s, then hides", "Shows after each change"),
      ],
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
  const row = rendered.find(line => visible(line).includes("→ "));
  if (row === undefined) return undefined;
  const text = visible(row).slice(2, -2).trimStart().replace(/^→ /, "");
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
  const row = rendered.find(line => visible(line).slice(2, -2).trimStart().replace(/^→ /, "").startsWith(`${written} `));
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
  assert.deepEqual(SECTIONS.modifiers.headers, ["Written", "Example", "Meaning"]);
  const view = viewAt({ rows: 12, content: sectionContent });
  assert.equal(visible(view.render(76)[4]!).includes("Variable"), true, "the overlay opens on Variables");
  view.handleInput("i");
  assert.equal(visible(view.render(76)[4]!).includes("Instrument"), true, "i draws Instruments' header");
  assert.equal(visible(view.render(76)[4]!).includes("Variable"), false, "and Variables' table is gone");
  view.handleInput("r");
  assert.equal(visible(view.render(76)[4]!).includes("Draws"), true, "r draws Rows' header");
  view.handleInput("m");
  const rendered = view.render(76);
  const header = rendered.find(line => visible(line).includes("Written"));
  assert.ok(header !== undefined, "the Modifiers header row is drawn");
  for (const name of ["Written", "Example", "Meaning"]) {
    assert.equal(visible(header).split(name).length - 1, 1, `${name} appears once`);
  }
  assert.equal(visible(header).includes("Shows"), false, "and no column is headed Shows");
  assert.equal(marked(rendered), "|capitalize", "the first selectable line is highlighted");
  // The menu bar lists all four sections with their letters, and marks the one in view.
  const menu = rendered.find(line => visible(line).includes("m modifiers"));
  assert.ok(menu !== undefined, "the menu bar is drawn");
  assert.equal(visible(menu).slice(2, -2).trimEnd(), "v variables · i instruments · r rows · m modifiers");
  assert.ok(menu.includes(`${modifiersTheme.getFgAnsi("accent")}m modifiers`), "Modifiers wears the accent");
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
  assert.equal(hintRow(before).trimEnd(), "esc close · j k arrows move · enter copy",
    "the hints name no key that does nothing here");
  // Rows' hints are the same row, so the source key is absent there too.
  view.handleInput("r");
  assert.equal(hintRow(view.render(76)).trimEnd(), "esc close · j k arrows move · enter copy");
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
  const selection = `${modifiersTheme.getFgAnsi("text")}${modifiersTheme.getBgAnsi("selectedBg")}`;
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
      assert.equal(row.slice(match.index! + 4, match.index! + 4 + selection.length), selection,
        `${written}: the reset at ${match.index} reopens the selection`);
    }
    // Every visible cell of the row is drawn on the selection's background.
    const cells = cellsOf(row).slice(2, -2);
    for (const cell of cells) {
      assert.equal(cell.bg, modifiersTheme.getBgAnsi("selectedBg").slice(2, -1), `${written}: ${JSON.stringify(cell.char)}`);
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
  const plan = (render: number): readonly number[] => SECTIONS.modifiers.plan(render - 6, { widest: 20 });
  assert.deepEqual(plan(120), [22, 26, 40]);
  assert.deepEqual(plan(94), [22, 26, 40]);
  assert.deepEqual(plan(90), [22, 26, 36]);
  assert.deepEqual(plan(76), [22, 26, 22]);
  assert.deepEqual(plan(74), [22, 26, 20]);
  assert.deepEqual(plan(61), [22, 13, 20]);
  assert.deepEqual(plan(60), [22, 12, 20], "the narrowest width showing Meaning");
  assert.deepEqual(plan(59), [22, 26, 0], "one column narrower: Meaning is gone");
  assert.deepEqual(plan(41), [22, 13, 0]);
  assert.deepEqual(plan(40), [22, 12, 0], "the narrowest width showing Example");
  assert.deepEqual(plan(39), [22, 0, 0], "one column narrower: Example is gone");
  assert.deepEqual(plan(28), [22, 0, 0], "Written whole");
  assert.deepEqual(plan(27), [21, 0, 0], "and Written clips one column below");
  // The drawn header agrees one column either side of each threshold.
  const headerAt = (width: number): string => {
    const view = viewAt({ rows: 12, content: () => modifiersContent() });
    view.render(width);
    view.handleInput("m");
    const header = view.render(width).find(line => visible(line).includes("Written"));
    assert.ok(header !== undefined, `${width}: the header row is drawn`);
    return visible(header).slice(2, -2);
  };
  for (const width of [61, 60]) assert.ok(headerAt(width).includes("Meaning"), `${width}: Meaning is drawn`);
  assert.equal(headerAt(59).includes("Meaning"), false, "59: and gone");
  for (const width of [41, 40]) assert.ok(headerAt(width).includes("Example"), `${width}: Example is drawn`);
  assert.equal(headerAt(39).includes("Example"), false, "39: and gone");
  for (const width of [61, 60, 59, 41, 40, 39]) assert.ok(headerAt(width).includes("Written"), `${width}: Written`);
});

test("redgreen M17b a live example that changes length moves no column", () => {
  // The plan reads the written column's widest text and nothing else, so a model id that grows or
  // shrinks while Modifiers is open leaves every label where it was (design D9; spec "A live example
  // that changes length").
  const headerAt = (example: string): string => {
    const view = viewAt({ rows: 12, content: () => modifiersContent(example) });
    view.render(76);
    view.handleInput("m");
    const header = view.render(76).find(line => visible(line).includes("Written"));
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
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied |group");
  walkTo(view, "|accent");
  view.handleInput("c");
  assert.deepEqual(clipboard.calls, ["|group", "|accent"]);
  clipboard.pending[1]!.resolve();
  await flushed();
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied |accent");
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
  assert.equal(hintRow(view.render(76)).trimEnd(), "copied $timed(notice, 8)");
  // At the width D9 names, the written column clips and the copy is still whole.
  const narrow = fakeCopy();
  const clipped = viewAt({ rows: 12, content: () => modifiersContent(), copy: narrow.copy });
  clipped.render(27);
  clipped.handleInput("m");
  clipped.render(27);
  // Nine moves from `|capitalize` reach the bar; the written column cannot spell it whole here.
  for (let step = 0; step < 9; step++) clipped.handleInput("j");
  const walked = clipped.render(27);
  const markedRow = walked.find(line => visible(line).includes("→ "));
  assert.ok(markedRow !== undefined, "the bar line is highlighted");
  assert.ok(visible(markedRow).includes("$bar(contextPercen…"), "the written column draws the clip");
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
