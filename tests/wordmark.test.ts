/**
 * The approved art: the shape it ships in, and the header the overlay draws compared with the grid
 * as it was handed off. The fixture is the expected value and the source file the actual one, so a
 * test comparing the file with itself proves nothing (design D7; council ruling 18).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { visibleWidth } from "@earendil-works/pi-tui";

import { createReferenceView } from "../extensions/jefferson/components/reference/reference-view.ts";
import { VARIABLES_COLUMNS } from "../extensions/jefferson/components/reference/reference-sections.ts";
import { WORDMARK_COLUMNS, WORDMARK_ROWS, WORDMARK_STOPS } from "../extensions/jefferson/components/reference/wordmark.ts";
import { themeFor } from "./fake-theme.ts";

/** The grid as it was handed off: 72 columns, 6 rows, and each cell's character, foreground and
 * background. Rows are trimmed there, and the art file pads them. */
interface HandedOff {
  readonly width: number;
  readonly height: number;
  readonly rows: ReadonlyArray<ReadonlyArray<readonly [string, string | null, string | null]>>;
}

const handedOff: HandedOff = JSON.parse(
  readFileSync(join(import.meta.dirname, "fixtures", "wordmark-half.json"), "utf8"),
) as HandedOff;

test("W1 the art is six rows of 72 columns, and three stops", () => {
  // The shape the frame draws: 72 columns is why the overlay's narrowest whole-art width is 78.
  assert.equal(WORDMARK_ROWS.length, 6, "six rows");
  for (const row of WORDMARK_ROWS) {
    assert.equal([...row].length, 72, "every row is 72 characters");
    assert.equal(visibleWidth(row), 72, "and 72 terminal columns");
  }
  assert.equal(WORDMARK_COLUMNS.length, 72, "one colour per column");
  for (const colour of WORDMARK_COLUMNS) assert.match(colour, /^#[0-9a-f]{6}$/, colour);
  assert.deepEqual([...WORDMARK_STOPS], ["#fd3064", "#f41cb0", "#a41eff"], "the painting's three stops");
  // The handed-off rows are 28, 70, 72, 72, 72 and 5 characters long before padding: each art row
  // begins with its handed-off row and pads with spaces, so a trimmed row left unpadded fails above.
  assert.deepEqual(handedOff.rows.map(row => row.length), [28, 70, 72, 72, 72, 5]);
  for (const [index, row] of handedOff.rows.entries()) {
    const text = row.map(([character]) => character).join("");
    const drawn = WORDMARK_ROWS[index]!;
    assert.ok(drawn.startsWith(text), `row ${index} begins with the handed-off row`);
    assert.equal(drawn.slice(text.length).trim(), "", `row ${index} is padded with spaces only`);
  }
});

/** One visible cell of a rendered line, and the foreground code in force when it is drawn. */
function cellsOf(line: string): Array<{ char: string; fg: string | undefined }> {
  const cells: Array<{ char: string; fg: string | undefined }> = [];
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

/** The overlay's six art rows, inside the header band, at the narrowest whole-art width. */
function header(mode: "truecolor" | "256color" = "truecolor", width = 78): string[] {
  const view = createReferenceView({
    theme: themeFor(mode),
    rows: () => 30,
    requestRender: () => {},
    content: () => ({
      sources: [{ name: "jefferson", label: "Jefferson" }],
      tab: {
        source: "jefferson",
        label: "Jefferson",
        body: { kind: "table", columns: VARIABLES_COLUMNS, sentence: undefined, entries: [] },
      },
    }),
    copy: async () => {},
    close: () => {},
  });
  // The band opens with one blank row under the top edge, so the art is the six rows after it.
  return view.render(width).slice(2, 2 + WORDMARK_ROWS.length);
}

/** A cell's foreground as the hex the theme was given, or nothing for an uncoloured space. */
function hexOf(fg: string | undefined): string | undefined {
  const match = fg === undefined ? null : /^38;2;(\d+);(\d+);(\d+)$/.exec(fg);
  return match === null ? undefined : `#${[1, 2, 3].map(at => Number(match[at]).toString(16).padStart(2, "0")).join("")}`;
}

test("W2 the header matches the approved grid character by character and colour by colour", () => {
  // The art row the header draws is the frame's edge, one space, the header's two-column inset, the
  // 72 columns, one space and the other edge; the fixture is the approved grid, so each cell is
  // compared with the fixture's own literals, never with this file's stops or positions.
  const rows = header();
  assert.equal(rows.length, 6);
  for (const [y, line] of rows.entries()) {
    const drawn = cellsOf(line).slice(4, 4 + 72);
    assert.equal(drawn.length, 72, `row ${y} draws 72 columns`);
    for (const [x, cell] of drawn.entries()) {
      const approved = handedOff.rows[y]![x] ?? [" ", null, null] as const;
      const [character, foreground] = approved;
      assert.equal(cell.char, character, `row ${y}, column ${x}'s character`);
      assert.equal(hexOf(cell.fg), foreground ?? undefined, `row ${y}, column ${x}'s colour`);
    }
  }
});

test("W3 the three stops are drawn exactly, with the magenta stop at column 29", () => {
  // The magenta stop is where the second `e` begins, not halfway: the art's own colours open on the
  // first stop, step along the ramp, and close on the last, and every coloured cell carries its
  // column's colour (design D7; the art's oracle).
  assert.equal(WORDMARK_COLUMNS[0], "#fd3064", "the first stop opens the art's colours");
  assert.equal(WORDMARK_COLUMNS[29], "#f41cb0", "the magenta stop sits at column 29");
  assert.equal(WORDMARK_COLUMNS[71], "#a41eff", "the last stop closes them");
  let drawn = 0;
  for (const [y, line] of header().entries()) {
    for (const [x, cell] of cellsOf(line).slice(4, 4 + 72).entries()) {
      if (cell.char === " ") continue;
      assert.equal(hexOf(cell.fg), WORDMARK_COLUMNS[x], `row ${y}, column ${x} carries its column's colour`);
      drawn++;
    }
  }
  assert.ok(drawn > 200, `every coloured cell is read: ${drawn}`);
  // Row two is where column 29 first draws, and it draws the magenta stop's exact code; the last
  // stop's exact code is drawn at the art's own last column.
  const row = cellsOf(header()[2]!).slice(4, 4 + 72);
  assert.equal(row[29]!.fg, "38;2;244;28;176");
  assert.equal(row[71]!.fg, "38;2;164;30;255", "the last stop's exact code");
  assert.deepEqual([...WORDMARK_STOPS], ["#fd3064", "#f41cb0", "#a41eff"]);
});

test("W4 the art renders in the codes 256 colours give, and no 24-bit code", () => {
  const rows = header("256color");
  for (const line of rows) {
    assert.equal(line.includes("38;2;"), false, "no 24-bit foreground");
    assert.equal(line.includes("48;2;"), false, "no 24-bit background");
  }
  const drawn = cellsOf(rows[0]!).slice(4, 4 + 72);
  assert.match(drawn.find(cell => cell.char !== " ")!.fg ?? "", /^38;5;\d+$/, "the indexed code that mode gives");
});
