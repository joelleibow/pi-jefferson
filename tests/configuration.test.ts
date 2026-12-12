import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import type { EventBus, Theme, ThemeStyle } from "@earendil-works/pi-coding-agent";
import { stripTerminalSequences, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

import { createFooter } from "../extensions/jefferson/components/row/row-renderer.ts";
import type { Cell } from "../extensions/jefferson/components/row/row.ts";
import type { Configuration } from "../extensions/jefferson/configuration.ts";
import type { Fault } from "../extensions/jefferson/faults.ts";
import {
  acceptedWarning,
  DEFAULT_CELLS,
  fileStateWarning,
  MAX_CELLS,
  readConfiguration,
  UNREADABLE,
} from "../extensions/jefferson/configuration.ts";
import {
  DEFAULT_CELL_TEXT, FOUNDATIONAL_OPTIONS, type Instrument, type InstrumentDeclaration,
} from "../extensions/jefferson/components/instruments/instrument.ts";
import type { ProvidedDeclaration, ReadingsView } from "../extensions/jefferson/instrument-contract.ts";
import { adaptProvidedDeclaration } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import { FALLBACK, SHIPPED } from "../extensions/jefferson/shipped.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import { configurationSource } from "./configuration-source.ts";
import { fakeTheme } from "./fake-theme.ts";
import { lookupWith } from "./lookup.ts";
import {
  harness, useTempAgentDir, writeAgentDocument, type FakeSession, type Harness,
} from "./session-harness.ts";

/** Every instant a store created at 0 holds: these fixtures read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

const seed: Readings = {
  provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high", cwd: "/a/pi-jefferson",
  home: "/a", branch: "main", sessionName: "refactor footer",
  statuses: new Map([["b", "idle"], ["a", "3 tasks"]]),
  contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 },
  totals: { input: 1000, output: 2000, cacheRead: 0, cacheWrite: 0, cost: 0.123 },
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  compactionLimit: undefined,
  compactions: 0,
  instants: zeroInstants,
  sampledAt: 0,
};

/** `count` placeholder rows: a row lists the instruments it renders, and one `blank` instrument fills it. */
function blankRows(count: number): { instrument: string }[][] {
  return Array.from({ length: count }, () => Array.from({ length: DEFAULT_CELLS }, () => ({ instrument: "blank" })));
}

function cellText(cell: Cell): string {
  return cell.holder.current.render(seed, 80, fakeTheme());
}

/** Write `document` as the agent file of a fresh temp dir and read the configuration. */
function readDocument(document: unknown, theme: Theme = fakeTheme()): Configuration {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, typeof document === "string" ? document : JSON.stringify(document));
  const { source } = configurationSource({
    agentPath,
    projectPath: join(dir, "missing.json"),
    projectTrusted: false,
    theme,
  });
  return readConfiguration(source);
}

/**
 * The warning a read composes, now that the file's state is on the result: one helper every assertion
 * asks, with each literal it compares left byte-identical (design D2).
 */
function withWarning(configuration: Configuration): string | undefined {
  return fileStateWarning(configuration.path, configuration.file);
}

test("a rows list of entry lists yields one row per member, in order", () => {
  const held = readDocument({
    rows: [[{ instrument: "model" }], [{ instrument: "thinking" }, { instrument: "blank" }]],
  });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows.map((row) => row.cells.map(cellText)), [
    ["Model: anthropic/claude-opus-4"],
    ["Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" }), DEFAULT_CELL_TEXT],
  ]);
});

test("a retired top-level key rejects alone, beside an empty rows list, and with another retired key", () => {
  // 0.12.0 read a document without `rows` as one row, so each of these renders ten blanks in
  // silence without the guard, and the guard answers before any other fault in the document.
  rejected({ distribution: "equal" }, RETIRED);
  rejected({ id: "footer" }, RETIRED);
  rejected({ cells: [{ instrument: "model" }] }, RETIRED);
  rejected({ cells: [{ instrument: "model" }], rows: [] }, RETIRED);
  rejected({ cells: [{ instrument: "model" }], id: "footer", distribution: "equal" }, RETIRED);
});

test("rows given as something other than a list is rejected naming rows", () => {
  for (const rows of [{}, "model", 4, null]) {
    rejected({ rows }, "the rows value is not a list");
  }
});

test("an empty rows list is accepted with no warning, alone and beside settings", () => {
  for (const document of [
    { rows: [] },
    { rows: [], rowGap: 2 },
    { rows: [], instruments: { blank: { format: "configured" } } },
  ]) {
    const held = readDocument(document);
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined, JSON.stringify(document));
    assert.equal(rows.length, 1, "the default row stands in for no declared row");
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS);
  }
});

test("a document with no rows and no retired key renders the default row", () => {
  for (const [document, gap] of [
    [{}, 1],
    [{ instruments: { blank: { format: "configured" } } }, 1],
    [{ rowGap: 2 }, 2],
    [{ instruments: {}, rowGap: 3 }, 3],
  ] as const) {
    const held = readDocument(document);
    const { rows, rowGap } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined, JSON.stringify(document));
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS);
    assert.equal(rowGap, gap, "a setting beside no rows still applies");
  }
});

test("the configuration document must be an object", () => {
  for (const document of [42, null, [[]], ["x"]]) {
    rejected(document, "the configuration file is not an object");
  }
});

test("a row written as an object is rejected with the whole rows form, at either mistake", () => {
  const notARow = (row: number): string =>
    `row ${row}: is not a list; a row is a list of instruments, as {"rows": [[{"instrument": "model"}]]}`;
  // A row the way it was written before this change, and a flat list of entries one bracket short.
  rejected({ rows: [{ cells: [{ instrument: "model" }] }] }, notARow(1));
  rejected({ rows: [{ instrument: "model" }] }, notARow(1));
  // A member of `rows` of any other kind is placed by its row alone.
  for (const member of ["model", 4]) {
    rejected({ rows: [member] }, notARow(1));
  }
  rejected({ rows: [[{ instrument: "model" }], null] }, notARow(2));
});

test("an absent configuration yields the default row and the default gap, with no warning", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const { source } = configurationSource({
    agentPath: join(dir, "missing-agent.json"),
    projectPath: join(dir, "missing-project.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  });
  const held = readConfiguration(source);
  const { rows, rowGap } = held;
  const warning = withWarning(held);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, 10);
  assert.equal(rowGap, 1, "no document to set a gap, so the default one");
  assert.equal(warning, undefined);
});

test("a row list is both the count and the placement, in order", () => {
  const held = readDocument({ rows: [[{ instrument: "model" }, { instrument: "thinking" }, { instrument: "blank" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.deepEqual(
    rows[0]?.cells.map(cellText),
    ["Model: anthropic/claude-opus-4", "Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" }), DEFAULT_CELL_TEXT],
  );
  assert.equal(warning, undefined);
});

test("a cell object with an unrecognised key rejects and names the key", () => {
  for (const [entry, key] of [
    [{ instrument: "model", width: 4 }, "width"],
    [{ instrument: "model", aling: "right" }, "aling"],
    [{ text: "x" }, "text"],
  ] as const) {
    const held = readDocument({ rows: [[entry]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.cells.length, 10);
    assert.ok(warning, "a rejected document warns");
    assert.match(warning, /unrecognised key/);
    assert.ok(warning.includes(key));
  }
});

test("a row list of strings is rejected with no converted read", () => {
  const held = readDocument({ rows: [["model", "thinking"]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, 10);
  assert.ok(warning, "a rejected document warns");
  assert.match(warning, /not an object/);
});

test("a cell that declares no align normalizes to left", () => {
  const noAlign = readDocument({ rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(noAlign), undefined);
  assert.deepEqual(noAlign.rows[0]?.cells.map(cellText), ["Model: anthropic/claude-opus-4"]);
  for (const cell of noAlign.rows[0]?.cells ?? []) {
    assert.equal(cell.align, "left");
  }

  const right = readDocument({ rows: [[{ instrument: "model", align: "right" }]] });
  assert.equal(withWarning(right), undefined);
  assert.deepEqual(right.rows[0]?.cells.map((cell) => cell.align), ["right"]);
});

test("an entry past the ceiling that is not an object rejects the document", () => {
  const cells: unknown[] = Array.from({ length: 11 }, () => ({ instrument: "blank" }));
  cells.push(42);
  const held = readDocument({ rows: [cells] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, 10);
  assert.ok(warning, "a rejected document warns");
  assert.match(warning, /not an object/);
});

test("an entry past the ceiling naming an unknown instrument warns and renders ten cells", () => {
  const { rows, path, unknownNames } = readDocument({
    rows: [Array.from({ length: 12 }, (_, i) => ({ instrument: i === 11 ? "brnach" : "blank" }))],
  });
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, 10);
  const warning = acceptedWarning(path, unknownNames, []);
  assert.ok(warning, "the unknown instrument still warns past the ceiling");
  assert.match(warning, /brnach/);
});

test("the cell-count constants are named for cells", () => {
  assert.equal(DEFAULT_CELLS, 10);
  assert.equal(MAX_CELLS, 10);
});

test("with a level and nothing configured, the thinking cell renders its default label and capitalized level", () => {
  const held = readDocument({ rows: [[{ instrument: "thinking" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows[0]?.cells.map(cellText), ["Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" })]);
  assert.equal(rows[0]?.cells[0]?.holder.current.render({ ...seed, thinkingLevel: "off" }, 80, fakeTheme()), "Thinking: " + fakeTheme().style("Off", { fg: "thinkingOff" }), "off is a level like the others, not an unknown");
});

test("a configured label replaces the default label", () => {
  const replaced = readDocument({ instruments: { thinking: { label: "🤔" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(withWarning(replaced), undefined);
  assert.deepEqual(replaced.rows[0]?.cells.map(cellText), ["🤔 " + fakeTheme().style("High", { fg: "thinkingHigh" })]);
  assert.equal(replaced.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme())?.includes("Thinking: "), false, "the default label is not shown beside a configured one");
  const removed = readDocument({ instruments: { thinking: { label: "" } }, rows: [[{ instrument: "thinking" }]] });
  assert.deepEqual(removed.rows[0]?.cells.map(cellText), [fakeTheme().style("High", { fg: "thinkingHigh" })], "an empty label removes the default");
});

test("an unknown name warns by its row, and its cell renders blank", () => {
  const { rows, path, unknownNames } = readDocument({
    rows: [
      [{ instrument: "blank" }],
      [{ instrument: "blank" }],
      [{ instrument: "model" }, { instrument: "taiknr.savings" }, { instrument: "thinking" }],
    ],
  });
  assert.equal(acceptedWarning(path, unknownNames, []), `pi-jefferson: ${path} row 3: "taiknr.savings" is not a known instrument`);
  assert.deepEqual(
    rows[2]?.cells.map(cellText),
    ["Model: anthropic/claude-opus-4", DEFAULT_CELL_TEXT, "Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" })],
    "the unknown name renders blank while the rest of the row renders its instruments",
  );
});

test("one unknown name in two rows is reported once for each row, in row order", () => {
  const { path, unknownNames } = readDocument({
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "blank" }], [{ instrument: "taiknr.savings" }]],
  });
  assert.equal(
    acceptedWarning(path, unknownNames, []),
    `pi-jefferson: ${path} row 1: "taiknr.savings" is not a known instrument; row 3: "taiknr.savings" is not a known instrument`,
    "one part per row a user must fix",
  );
});

test("a configured unregistered instrument warns once per row it is placed in", () => {
  // Whether the block configures it makes no difference to the warning: a name nothing answers is
  // one part per row a user must fix, and that is the shape both halves of this case hold.
  const configured = readDocument({
    instruments: { "taiknr.savings": { format: "x" } },
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "taiknr.savings" }]],
  });
  assert.equal(
    acceptedWarning(configured.path, configured.unknownNames, configured.pendingNamespaces),
    `pi-jefferson: ${configured.path} row 1: "taiknr.savings" is not a known instrument; row 2: "taiknr.savings" is not a known instrument`,
  );
  const blank = readDocument({ rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "taiknr.savings" }]] });
  assert.equal(
    acceptedWarning(blank.path, blank.unknownNames, blank.pendingNamespaces),
    `pi-jefferson: ${blank.path} row 1: "taiknr.savings" is not a known instrument; row 2: "taiknr.savings" is not a known instrument`,
    "the same parts, configured or not",
  );
});

test("one unknown name twice in one row is reported once", () => {
  const { path, unknownNames } = readDocument({ rows: [[{ instrument: "taiknr.savings" }, { instrument: "taiknr.savings" }]] });
  assert.equal(acceptedWarning(path, unknownNames, []), `pi-jefferson: ${path} row 1: "taiknr.savings" is not a known instrument`);
});

test("a name only the instruments block configures draws no warning", () => {
  const held = readDocument({ instruments: { "taiknr.savings": {}, "taiknr.other": 5 } });
  const { path, unknownNames } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "the document is accepted");
  assert.equal(acceptedWarning(path, unknownNames, []), undefined,
    "no row holds the name, so nothing renders blank and nothing is reported");
});

test("a name a row and the block both name is reported by its row alone", () => {
  const { path, unknownNames } = readDocument({
    rows: [[{ instrument: "blank" }], [{ instrument: "taiknr.savings" }]],
    instruments: { "taiknr.savings": {} },
  });
  assert.equal(
    acceptedWarning(path, unknownNames, []),
    `pi-jefferson: ${path} row 2: "taiknr.savings" is not a known instrument`,
    "the block's entry draws nothing: only the row renders blank",
  );
});

test("every placed part joins in row order", () => {
  const { path, unknownNames } = readDocument({
    rows: [[{ instrument: "aa" }], [{ instrument: "bb" }]],
    instruments: { "taiknr.savings": {} },
  });
  assert.equal(
    acceptedWarning(path, unknownNames, []),
    `pi-jefferson: ${path} row 1: "aa" is not a known instrument; row 2: "bb" is not a known instrument`,
  );
});

test("two unknown names in one row follow the position of each name's first entry", () => {
  const { path, unknownNames } = readDocument({ rows: [[{ instrument: "bb" }, { instrument: "aa" }]] });
  assert.equal(
    acceptedWarning(path, unknownNames, []),
    `pi-jefferson: ${path} row 1: "bb" is not a known instrument; row 1: "aa" is not a known instrument`,
    "each name keeps the place of its first entry, so a user reads the row left to right",
  );
});

test("an empty row is rejected and placed by its row alone", () => {
  rejected({ rows: [[{ instrument: "model" }], []] }, "row 2: is empty; a row lists the instruments it renders");
});

test("an entry that is not an object is rejected and named by row and instrument", () => {
  for (const entry of ["model", 4, ["model"], null]) {
    rejected({ rows: [[entry]] }, 'row 1, instrument 1: is not an object; declare {"instrument": "model"}');
  }
});

test("an entry with an unrecognised key is rejected naming the key", () => {
  for (const key of ["distribution", "width", "aling"]) {
    rejected(
      { rows: [[{ instrument: "model", [key]: 4 }]] },
      `row 1, instrument 1: has an unrecognised key "${key}"; an instrument in a row takes only "instrument" and "align"`,
    );
  }
});

test("an entry with no instrument is rejected in Joel's words, placed by position", () => {
  rejected({ rows: [[{ instrument: "model" }, { align: "right" }]] }, 'row 1, instrument 2: no "instrument" named');
});

test("an instrument that is not a non-empty string is rejected", () => {
  for (const instrument of [4, ""]) {
    rejected(
      { rows: [[{ instrument: "blank" }], [{ instrument: "blank" }], [{ instrument: "blank" }, { instrument }]] },
      'row 3, instrument 2: "instrument" is not a non-empty string',
    );
  }
});

test("an align outside the three is rejected naming the value", () => {
  // A value that is not a string is shown unquoted, as 0.12.0 showed it.
  for (const [align, shown] of [["middle", '"middle"'], ["Center", '"Center"'], [4, "4"]] as const) {
    rejected(
      { rows: [[{ instrument: "model", align }]] },
      `row 1, instrument 1: align is not "left", "right" or "center": ${shown}`,
    );
  }
});

test("a row above the ceiling renders ten cells and is accepted", () => {
  const entries = Array.from({ length: 12 }, () => ({ instrument: "blank" }));
  const held = readDocument({ rows: [entries] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "the ceiling truncates the list, it does not reject it");
  assert.equal(rows[0]?.cells.length, MAX_CELLS);
});

test("an entry past the ceiling is still validated and placed by its position", () => {
  const entries: { instrument: string; align?: string }[] = Array.from({ length: 11 }, () => ({ instrument: "blank" }));
  entries.push({ instrument: "blank", align: "middle" });
  rejected(
    { rows: [[{ instrument: "blank" }], entries] },
    'row 2, instrument 12: align is not "left", "right" or "center": "middle"',
  );
});

test("an unknown name past the ceiling still warns", () => {
  const entries = Array.from({ length: 12 }, (_, index) => ({ instrument: index === 11 ? "brnach" : "blank" }));
  const { rows, path, unknownNames } = readDocument({ rows: [entries] });
  assert.equal(rows[0]?.cells.length, MAX_CELLS, "the ceiling still truncates the list");
  assert.equal(acceptedWarning(path, unknownNames, []), `pi-jefferson: ${path} row 1: "brnach" is not a known instrument`);
});

for (const [name, entry] of [
  ["zero", 0],
  ["negative", -1],
  ["non-integer", 2.5],
  ["null", null],
] as const) {
  test(`an entry of ${name} is rejected`, () => {
    const held = readDocument({ rows: [[entry]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.cells.length, 10);
    assert.ok(warning, "a rejected document warns");
  });
}

test("a trusted project document replaces the agent document whole", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "agent.json");
  const projectPath = join(dir, "project.json");
  writeFileSync(
    agentPath,
    JSON.stringify({ rows: [[{ instrument: "blank" }, { instrument: "blank" }, { instrument: "blank" }]] }),
  );
  writeFileSync(projectPath, JSON.stringify({ rows: blankRows(2) }));
  const { rows } = readConfiguration(configurationSource({ agentPath, projectPath, projectTrusted: true, theme: fakeTheme() }).source);
  assert.deepEqual(
    rows.map((row) => row.cells.length),
    [10, 10],
  );
});

test("an untrusted project document is ignored", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "agent.json");
  const projectPath = join(dir, "project.json");
  writeFileSync(
    agentPath,
    JSON.stringify({ rows: [[{ instrument: "blank" }, { instrument: "blank" }, { instrument: "blank" }]] }),
  );
  writeFileSync(projectPath, JSON.stringify({ rows: blankRows(2) }));
  const { rows } = readConfiguration(configurationSource({ agentPath, projectPath, projectTrusted: false, theme: fakeTheme() }).source);
  assert.deepEqual(
    rows.map((row) => row.cells.length),
    [3],
  );
});

test("with only the agent file present, its rows are used", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "agent.json");
  writeFileSync(
    agentPath,
    JSON.stringify({ rows: [[{ instrument: "blank" }, { instrument: "blank" }, { instrument: "blank" }]] }),
  );
  const { rows } = readConfiguration(configurationSource({
    agentPath,
    projectPath: join(dir, "missing.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  }).source);
  assert.deepEqual(
    rows.map((row) => row.cells.length),
    [3],
  );
});

test("every cell carries an instrument and an alignment", () => {
  for (const count of [1, 3, 8]) {
    const { rows } = readDocument({ rows: [Array.from({ length: count }, () => ({ instrument: "blank" }))] });
    const cells = rows[0]?.cells;
    assert.ok(Array.isArray(cells) && cells.length === count);
    for (const cell of cells ?? []) {
      assert.deepEqual(Object.keys(cell), ["holder", "align"]);
      assert.equal(cellText(cell), DEFAULT_CELL_TEXT);
      assert.equal(cell.holder.current, cells[0]?.holder.current);
      assert.equal(cell.align, "left");
    }
  }

  const declared = readDocument({
    rows: [[{ instrument: "model", align: "right" }, { instrument: "thinking", align: "center" }]],
  });
  assert.deepEqual(declared.rows[0]?.cells.map((cell) => cell.align), ["right", "center"]);
});

test("the default row's cells carry the left alignment", () => {
  const { rows } = readDocument({});
  const cells = rows[0]?.cells ?? [];
  for (const cell of cells) {
    assert.deepEqual(Object.keys(cell), ["holder", "align"]);
    assert.equal(cell.align, "left");
  }
});

test("an unparseable document is rejected", () => {
  const held = readDocument("{ not json");
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, 10);
  assert.ok(warning, "an unparseable document warns");
});

/** One row holding one model cell: a line whose text the seed fixes, for the line-list assertions. */
const MODEL_ROW = [{ instrument: "model" }];
const MODEL_LINE = "Model: anthropic/claude-opus-4".padEnd(40);

/** The lines a document renders at `width`, its escapes stripped: what a reader sees. */
function documentLines(document: unknown, width: number): string[] {
  const { rows, rowGap } = readDocument(document);
  return createFooter(rows, () => seed, fakeTheme(), rowGap).render(width).map(stripTerminalSequences);
}

test("an absent rowGap renders one empty line between the rows", () => {
  const read = readDocument({ rows: [MODEL_ROW, MODEL_ROW] });
  assert.equal(withWarning(read), undefined);
  assert.equal(read.rowGap, 1, "absent leaves the default");
  assert.deepEqual(documentLines({ rows: [MODEL_ROW, MODEL_ROW] }, 40), [MODEL_LINE, "", MODEL_LINE]);
});

test("a rowGap that is not a whole number from 0 to 3 is refused, and the default row renders with the default space", () => {
  for (const value of [-1, 1.5, "1", null, 4, 1e21]) {
    rejected({ rows: blankRows(2), rowGap: value }, `rowGap must be a whole number from 0 to 3: ${JSON.stringify(value)}`);
  }

  const refused = readDocument({ rows: blankRows(2), rowGap: 4 });
  assert.equal(refused.rowGap, 1, "a refusal carries the default gap");
  const lines = createFooter(refused.rows, () => seed, fakeTheme(), refused.rowGap).render(20);
  assert.equal(lines.length, 1, "the default row renders as one line");
  assert.equal(visibleWidth(lines[0] ?? ""), 20);
});

test("rowGap 3, the ceiling, is accepted and renders three empty lines between the rows", () => {
  const read = readDocument({ rows: [MODEL_ROW, MODEL_ROW], rowGap: 3 });
  assert.equal(withWarning(read), undefined);
  assert.equal(read.rowGap, 3);
  assert.deepEqual(documentLines({ rows: [MODEL_ROW, MODEL_ROW], rowGap: 3 }, 40), [
    MODEL_LINE, "", "", "", MODEL_LINE,
  ]);
});

test("rowGap sits beside a rows list and in a document with no rows", () => {
  const listed = readDocument({ rows: [MODEL_ROW, MODEL_ROW], rowGap: 2 });
  assert.equal(withWarning(listed), undefined, "rowGap beside rows is not a conflict");
  assert.equal(listed.rowGap, 2);

  const rowless = readDocument({ rowGap: 2 });
  assert.equal(withWarning(rowless), undefined);
  assert.equal(rowless.rowGap, 2);
  assert.equal(rowless.rows.length, 1, "a setting and no rows renders the default row");
  assert.equal(rowless.rows[0]?.cells.length, DEFAULT_CELLS);
});

test("a misspelt rowgap is ignored without a warning and the default space renders", () => {
  const misspelt = { rows: [MODEL_ROW, MODEL_ROW], rowgap: 0 };
  const read = readDocument(misspelt);
  assert.equal(withWarning(read), undefined, "an unknown document key stays silent");
  assert.equal(read.rowGap, 1);
  assert.deepEqual(documentLines(misspelt, 40), [MODEL_LINE, "", MODEL_LINE]);
});

test("a document refused for another reason, and an unparseable one, render the default gap", () => {
  const refused = readDocument({ cells: [{ instrument: "model" }], rows: [{}] });
  assert.ok(withWarning(refused), "a rejected document warns");
  assert.equal(refused.rowGap, 1);
  const lines = createFooter(refused.rows, () => seed, fakeTheme(), refused.rowGap).render(40);
  assert.equal(lines.length, 1, "the default row renders as one line");
  assert.equal(visibleWidth(lines[0] ?? ""), 40);

  const unparseable = readDocument("{ not json");
  assert.ok(withWarning(unparseable), "an unparseable document warns");
  assert.equal(unparseable.rowGap, 1);
});

test("the instruments section alone configures the default row", () => {
  const configured = readDocument({ instruments: { blank: { format: "configured" } } });
  assert.equal(withWarning(configured), undefined);
  assert.equal(configured.rows[0]?.cells.length, 10);
  assert.deepEqual(configured.rows[0]?.cells.map(cellText), Array<string>(10).fill("configured"));
  const empty = readDocument({ instruments: {} });
  assert.equal(withWarning(empty), undefined);
  assert.deepEqual(empty.rows[0]?.cells.map(cellText), Array<string>(10).fill(DEFAULT_CELL_TEXT));
});

test("a document giving every shipped instrument a string label is accepted with no warning", () => {
  const instruments = Object.fromEntries(
    ["blank", "model", "thinking", "path", "context", "tokens", "cost"].map((name) => [name, { label: `${name}: ` }]),
  );
  const held = readDocument({ instruments });
  const warning = withWarning(held);
  assert.equal(warning, undefined);
});

test("the instruments section sits beside a rows list", () => {
  const held = readDocument({
    rows: [[{ instrument: "model" }]],
    instruments: { model: { format: "configured $model" } },
  });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows[0]?.cells.map(cellText), ["Model: configured claude-opus-4"]);
});

test("a configured label is placed in front of a configured format and a default format", () => {
  const configured = readDocument({ instruments: { model: { label: "🧠 ", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(configured), undefined);
  assert.deepEqual(configured.rows[0]?.cells.map(cellText), ["🧠 claude-opus-4"]);
  const defaulted = readDocument({ instruments: { context: { label: "ctx " } }, rows: [[{ instrument: "context" }]] });
  assert.equal(withWarning(defaulted), undefined);
  assert.deepEqual(defaulted.rows[0]?.cells.map(cellText), ["ctx 43.2%/200k"]);
  const unlabelled = readDocument({ rows: [[{ instrument: "model" }]] });
  assert.deepEqual(unlabelled.rows[0]?.cells.map(cellText), ["Model: anthropic/claude-opus-4"], "with no label configured the shipped default label renders");
  const emptied = readDocument({ instruments: { model: { label: "", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.deepEqual(emptied.rows[0]?.cells.map(cellText), ["claude-opus-4"], 'an empty label leaves the format text unchanged');
});

test("a label with no trailing whitespace gets a one-column gap before its content", () => {
  const result = readDocument({ instruments: { model: { label: "🧠", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["🧠 claude-opus-4"]);
});

test("every instrument that has a label gets the gap", () => {
  for (const name of ["blank", "model", "thinking", "path", "context", "tokens", "cost"]) {
    const result = readDocument({ instruments: { [name]: { label: "L" } }, rows: [[{ instrument: name }]] });
    assert.equal(withWarning(result), undefined, name);
    const text = stripTerminalSequences(result.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()) ?? "");
    assert.ok(text.startsWith("L "), `${name} renders its label, then one blank column: ${JSON.stringify(text)}`);
    assert.notEqual(text.charAt(2), " ", `${name} renders one gap, not two`);
    assert.ok(text.length > 2, `${name} renders content after the gap`);
  }
});

test("a label that ends in whitespace or in a control character gets one gap, never two", () => {
  for (const label of [" 🧠 ", "🧠\n", "🧠\u0085", "🧠\u00a0"]) {
    const result = readDocument({ instruments: { model: { label, format: "$model" } }, rows: [[{ instrument: "model" }]] });
    assert.equal(withWarning(result), undefined, JSON.stringify(label));
    assert.deepEqual(result.rows[0]?.cells.map(cellText), ["🧠 claude-opus-4"], JSON.stringify(label));
  }
});

test("a label that is empty after the trim shows no label and no gap", () => {
  const result = readDocument({ instruments: { model: { label: "  ", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["claude-opus-4"]);
});

test("a document carrying Joel's three labels renders each cell with one gap", () => {
  const result = readDocument({
    instruments: {
      model: { label: "🧠 ", format: "$model" },
      thinking: { label: "🤔 " },
      context: { label: "🔋 ", format: "$bar(contextPercent) $contextPercent" },
    },
    rows: [[{ instrument: "model" }, { instrument: "thinking" }, { instrument: "context" }]],
  });
  assert.equal(withWarning(result), undefined);
  const cells = ["🧠", "🤔", "🔋"].map((label, index) => {
    const raw = result.rows[0]?.cells[index]?.holder.current.render(seed, 20, fakeTheme()) ?? "";
    const text = stripTerminalSequences(raw);
    assert.ok(text.startsWith(label + " "), `${label} renders its label and one gap: ${JSON.stringify(text)}`);
    assert.notEqual(text.charAt(label.length + 1), " ", `${label} renders one gap, not two`);
    return raw;
  });
  assert.ok(visibleWidth(cells[2] ?? "") <= 20, "the context cell is no wider than its width");
});

test("an unknown datum the format names suppresses the whole cell, label included", () => {
  const unknownLevel: Readings = { ...seed, thinkingLevel: undefined };
  for (const [format, expected] of [["$thinking", ""], ["", "Thinking:"]] as const) {
    const held = readDocument({ instruments: { thinking: { label: "Thinking: ", format } }, rows: [[{ instrument: "thinking" }]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined);
    assert.equal(rows[0]?.cells[0]?.holder.current.render(unknownLevel, 80, fakeTheme()), expected,
      `a format of ${JSON.stringify(format)}: only a variable the format names can blank the cell`);
  }
  const known = readDocument({ instruments: { thinking: { label: "Thinking: ", format: "$thinking" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(known.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "Thinking: " + fakeTheme().style("high", { fg: "thinkingHigh" }), "the same label with a known level renders");
});

test("a known datum with an intentionally empty format renders the label alone", () => {
  const labelled = readDocument({ instruments: { thinking: { label: "🤔", format: "" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(withWarning(labelled), undefined);
  assert.equal(labelled.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "🤔");
  const bare = readDocument({ instruments: { thinking: { label: "", format: "" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(bare.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "");
});

test("a whitespace-only format counts as empty and leaves the label alone", () => {
  const result = readDocument({ instruments: { thinking: { label: "🤔", format: "   " } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(withWarning(result), undefined);
  assert.equal(result.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "🤔");
});

test("an unknown datum the format names leaves no label and no lone gap, and a format naming none leaves the label alone", () => {
  const unknownLevel: Readings = { ...seed, thinkingLevel: undefined };
  for (const [format, expected] of [["$thinking", ""], ["", "🤔"], ["   ", "🤔"]] as const) {
    const result = readDocument({ instruments: { thinking: { label: "🤔", format } }, rows: [[{ instrument: "thinking" }]] });
    assert.equal(withWarning(result), undefined, JSON.stringify(format));
    assert.equal(result.rows[0]?.cells[0]?.holder.current.render(unknownLevel, 80, fakeTheme()), expected,
      `an unknown level with ${JSON.stringify(format)}: only a variable the format names can blank the cell`);
  }
  const known = readDocument({ instruments: { thinking: { label: "🤔", format: "$thinking" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(known.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()),
    "🤔 " + fakeTheme().style("high", { fg: "thinkingHigh" }), "the same label with a known level renders it after the gap");
});

test("a label is literal text, never a variable and never parsed", () => {
  const dollar = readDocument({ instruments: { model: { label: "$level ", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(dollar), undefined);
  assert.deepEqual(dollar.rows[0]?.cells.map(cellText), ["$level claude-opus-4"]);
  const escaped = readDocument({ instruments: { model: { label: "a\\$b ", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.deepEqual(escaped.rows[0]?.cells.map(cellText), ["a\\$b claude-opus-4"], "an escape inside a label is not consumed");
  rejected({ instruments: { model: { format: "$label" } } }, '"model"\'s format names a variable Jefferson does not provide: "$label"');
});

test("a label's control characters each become one space so the label stays on one line", () => {
  const result = readDocument({ instruments: { thinking: { label: "A\nB\u0085C ", format: "$thinking" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(withWarning(result), undefined);
  const text = result.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()) ?? "";
  assert.equal(text, "A B C " + fakeTheme().style("high", { fg: "thinkingHigh" }));
  assert.equal(text.includes("\n"), false);
  const controls = readDocument({ instruments: { thinking: { label: "T\tB\r", format: "$thinking" } }, rows: [[{ instrument: "thinking" }]] });
  assert.equal(controls.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "T B " + fakeTheme().style("high", { fg: "thinkingHigh" }), "a tab and a carriage return each become one space");
});

test("the label takes the instrument's configured style", () => {
  const theme = fakeTheme();
  const styled = readDocument({ instruments: { model: { label: "Q: ", format: "$model", style: { fg: "accent" } } }, rows: [[{ instrument: "model" }]] }, theme);
  assert.equal(withWarning(styled), undefined);
  assert.deepEqual(styled.rows[0]?.cells.map(cellText), [theme.style("Q: ", { fg: "accent" }) + theme.style("claude-opus-4", { fg: "accent" })]);
  const plain = readDocument({ instruments: { model: { label: "Q: ", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.deepEqual(plain.rows[0]?.cells.map(cellText), ["Q: claude-opus-4"], "with no style the label is unstyled text");
});

test("the label's width reduces what the bar has left", () => {
  const theme = fakeTheme();
  const result = readDocument({ instruments: { context: { label: "ab ", format: "$contextPercent $bar(contextPercent)" } }, rows: [[{ instrument: "context" }]] });
  assert.equal(withWarning(result), undefined);
  const text = result.rows[0]?.cells[0]?.holder.current.render(seed, 20, theme) ?? "";
  assert.equal(text, "ab 43.2% " + "█".repeat(4) + theme.style("░".repeat(7), { dim: true }));
  assert.equal(visibleWidth(text), 20);
  const full = readDocument({ instruments: { context: { label: "x".repeat(20), format: "$bar(contextPercent)" } }, rows: [[{ instrument: "context" }]] });
  assert.equal(full.rows[0]?.cells[0]?.holder.current.render(seed, 20, theme), "x".repeat(20) + " ", "a label as wide as the cell leaves the bar nothing");
});

test("a label narrower than the cell shrinks the bar by its columns and the gap's one", () => {
  const theme = fakeTheme();
  const result = readDocument({ instruments: { context: { label: "ab", format: "$contextPercent $bar(contextPercent)" } }, rows: [[{ instrument: "context" }]] });
  assert.equal(withWarning(result), undefined);
  const text = result.rows[0]?.cells[0]?.holder.current.render(seed, 20, theme) ?? "";
  assert.equal(text, "ab 43.2% " + "█".repeat(4) + theme.style("░".repeat(7), { dim: true }));
  assert.equal(visibleWidth(text), 20);
});

/** Nothing configured: the cell's text with each datum known, and the message that names a failing row. */
const DEFAULT_LABEL_TEXTS = [
  ["path", seed, "Path: pi-jefferson", "path"],
  ["context", seed, "Context: 43.2%/200k", "context"],
  ["tokens", seed, "Tokens: 3.0k", "tokens"],
  ["cost", seed, "Cost: $0.123", "cost"],
  ["model", seed, "Model: anthropic/claude-opus-4", "model"],
  ["context", { ...seed, contextUsage: { tokens: null, percent: null, contextWindow: 200000 } }, "Context: ?/200k", "context with a null token estimate"],
] as const;

test("each of the five shipped default labels renders in front of its default format", () => {
  for (const [instrument, readings, text, message] of DEFAULT_LABEL_TEXTS) {
    const held = readDocument({ rows: [[{ instrument }]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined, message);
    assert.equal(rows[0]?.cells[0]?.holder.current.render(readings, 80, fakeTheme()), text, message);
  }
});

test("a configured label replaces a shipped default and keeps the one gap", () => {
  for (const name of ["path", "context", "tokens", "cost", "model"]) {
    const labelled = readDocument({ instruments: { [name]: { label: "L" } }, rows: [[{ instrument: name }]] });
    assert.equal(withWarning(labelled), undefined, name);
    const bare = readDocument({ instruments: { [name]: { label: "" } }, rows: [[{ instrument: name }]] });
    assert.equal(withWarning(bare), undefined, name);
    const [labelledText = ""] = labelled.rows[0]?.cells.map(cellText) ?? [];
    const [bareText = ""] = bare.rows[0]?.cells.map(cellText) ?? [];
    assert.equal(labelledText, "L " + bareText, `${name} renders its configured label, one gap and its content, and no default label`);
  }
});

test("an empty configured label removes a shipped default and its gap", () => {
  for (const name of ["path", "context", "tokens", "cost", "model"]) {
    const held = readDocument({ instruments: { [name]: { label: "", format: "x" } }, rows: [[{ instrument: name }]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined, name);
    assert.deepEqual(rows[0]?.cells.map(cellText), ["x"], `${name} configured with label "" renders its format alone, with no label and no gap`);
  }
});

test("a shipped default label does not render over an unknown datum", () => {
  const unknown: Readings = {
    provider: undefined, model: undefined, thinkingLevel: undefined,
    cwd: undefined, home: undefined, branch: undefined, sessionName: undefined, statuses: undefined,
    contextUsage: undefined, totals: undefined, latestResponseUsage: undefined,
    messageCounts: undefined,
    cacheRebilling: undefined,
    compactionLimit: undefined,
    compactions: undefined,
    instants: zeroInstants, sampledAt: undefined,
  };
  for (const name of ["path", "context", "tokens", "cost", "model"]) {
    const held = readDocument({ rows: [[{ instrument: name }]] });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(warning, undefined, name);
    assert.deepEqual(
      rows[0]?.cells.map((cell) => cell.holder.current.render(unknown, 80, fakeTheme())),
      [""],
      `${name} renders nothing over an unknown datum, with no default label and no gap`,
    );
  }
});

test("blank declares no default label, so its placeholder and its empty format carry none", () => {
  const placeholder = readDocument({ rows: [[{ instrument: "blank" }]] });
  assert.equal(withWarning(placeholder), undefined);
  assert.deepEqual(placeholder.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT], "nothing configured, and no label in front of the placeholder");
  const emptied = readDocument({ instruments: { blank: { format: "" } }, rows: [[{ instrument: "blank" }]] });
  assert.equal(withWarning(emptied), undefined);
  assert.deepEqual(emptied.rows[0]?.cells.map(cellText), [""], 'a format of "" renders nothing, not a lone label');
});

test("the branch cell renders its default label, and nothing at all outside a repository", () => {
  const known = readDocument({ rows: [[{ instrument: "branch" }]] });
  assert.equal(withWarning(known), undefined);
  assert.deepEqual(known.rows[0]?.cells.map(cellText), ["Branch: main"]);

  const outside = readDocument({ rows: [[{ instrument: "branch" }]] });
  assert.deepEqual(
    outside.rows[0]?.cells.map((cell) => cell.holder.current.render({ ...seed, branch: undefined }, 80, fakeTheme())),
    [""],
    "unknown is not an empty string: no label and no gap",
  );
  const empty = outside.rows[0]?.cells.map((cell) => cell.holder.current.render({ ...seed, branch: "" }, 80, fakeTheme()));
  assert.deepEqual(empty, ["Branch: "], "an empty string is a datum, so the bare label renders");
});

test("the session cell renders its default label, and nothing at all for an unnamed session", () => {
  const named = readDocument({ rows: [[{ instrument: "session" }]] });
  assert.equal(withWarning(named), undefined);
  assert.deepEqual(named.rows[0]?.cells.map(cellText), ["Session: refactor footer"]);
  assert.deepEqual(
    named.rows[0]?.cells.map((cell) => cell.holder.current.render({ ...seed, sessionName: undefined }, 80, fakeTheme())),
    [""],
    "no name means no label and no gap, not a lone `Session:`",
  );
});

test("the status cell renders its default label over the statuses, and nothing over none", () => {
  const set = readDocument({ rows: [[{ instrument: "status" }]] });
  assert.equal(withWarning(set), undefined);
  assert.deepEqual(set.rows[0]?.cells.map(cellText), ["Status: 3 tasks idle"]);
  const none = readDocument({ rows: [[{ instrument: "status" }]] });
  assert.deepEqual(
    none.rows[0]?.cells.map((cell) => cell.holder.current.render({ ...seed, statuses: undefined }, 80, fakeTheme())),
    [""],
    "no statuses means no label and no gap",
  );
  const blankText = none.rows[0]?.cells.map((cell) => cell.holder.current.render({ ...seed, statuses: new Map([["a", " \n "]]) }, 80, fakeTheme()));
  assert.deepEqual(blankText, [""], "a status that collapses to nothing renders nothing, as with no statuses");
});

test("a coloured status is measured as its text, so the cell's plan counts '● ok' only", () => {
  const held = readDocument({ rows: [[{ instrument: "status" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  const cell = rows[0]!.cells[0]!;
  const coloured = { ...seed, statuses: new Map([["a", "\x1b[32m●\x1b[0m ok"]]) };
  // A row sizes a cell from its text rendered at width 0: its probe.
  const probe = cell.holder.current.render(coloured, 0, fakeTheme());
  assert.equal(probe, "Status: ● ok");
  assert.equal(visibleWidth(probe), visibleWidth("Status: ● ok"), "the plan counts the text, not the sequences");
});

test("a shipped default label precedes a configured format", () => {
  const held = readDocument({ instruments: { path: { format: "$path!" } }, rows: [[{ instrument: "path" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows[0]?.cells.map(cellText), ["Path: pi-jefferson!"], "no label configured, so the default label comes first");
});

test("an empty format on a shipped instrument leaves its default label alone", () => {
  const held = readDocument({ instruments: { context: { format: "" } }, rows: [[{ instrument: "context" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows[0]?.cells.map(cellText), ["Context:"], 'a format of "" renders the default label alone');
});

test("a path, model and thinking row at 80 columns keeps every text in its columns", () => {
  const held = readDocument({
    rows: [[
      { instrument: "path" },
      { instrument: "model", align: "right" },
      { instrument: "thinking", align: "right" },
    ]],
  });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  const [line = ""] = createFooter(rows, () => seed, fakeTheme(), 0).render(80);
  assert.equal(visibleWidth(line), 80, "one line of the row's width");
  assert.equal(
    stripTerminalSequences(line),
    "Path: pi-jefferson" + " ".repeat(17) + "Model: anthropic/claude-opus-4 Thinking: High",
    "path absorbs the slack, the model text ends at column 65 and the thinking text at 80",
  );
});

test("a configured foreground does not beat the level's color", () => {
  const theme = fakeTheme();
  const held = readDocument({ instruments: { thinking: { style: { fg: "accent" } } }, rows: [[{ instrument: "thinking" }]] }, theme);
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  const text = rows[0]?.cells[0]?.holder.current.render(seed, 80, theme) ?? "";
  assert.equal(stripTerminalSequences(text), "Thinking: High");
  assert.equal(text, theme.style("Thinking: ", { fg: "accent" }) + theme.style("High", { fg: "thinkingHigh" }));
});

test("a configured background and boolean attributes survive on the level", () => {
  const theme = fakeTheme();
  const style = { bg: "selectedBg", bold: true } as const;
  const { rows } = readDocument({ instruments: { thinking: { style } }, rows: [[{ instrument: "thinking" }]] }, theme);
  assert.equal(rows[0]?.cells[0]?.holder.current.render(seed, 80, theme), theme.style("Thinking: ", style) + theme.style("High", { ...style, fg: "thinkingHigh" }));
  const italic = { italic: true } as const;
  const attrs = readDocument({ instruments: { thinking: { style: italic } }, rows: [[{ instrument: "thinking" }]] }, theme);
  assert.equal(attrs.rows[0]?.cells[0]?.holder.current.render(seed, 80, theme), theme.style("Thinking: ", italic) + theme.style("High", { italic: true, fg: "thinkingHigh" }));
});

test("only the level segment is recolored", () => {
  const theme = fakeTheme();
  const style = { fg: "accent" } as const;
  const { rows } = readDocument({ instruments: { thinking: { style, format: "[$thinking]", label: "Q: " } }, rows: [[{ instrument: "thinking" }]] }, theme);
  assert.equal(rows[0]?.cells[0]?.holder.current.render(seed, 80, theme),
    theme.style("Q: ", style) + theme.style("[", style) + theme.style("high", { fg: "thinkingHigh" }) + theme.style("]", style));
});

test("a level outside the seven keeps the instrument's own style", () => {
  const theme = fakeTheme();
  const plain = readDocument({ rows: [[{ instrument: "thinking" }]] }, theme);
  const styled = readDocument({ instruments: { thinking: { style: { fg: "accent" } } }, rows: [[{ instrument: "thinking" }]] }, theme);
  // An inherited object name is no more a token than a future host level is, so it renders unstyled.
  const levels = [["ultra", "Ultra"], ["toString", "ToString"], ["constructor", "Constructor"], ["__proto__", "__proto__"]] as const;
  for (const [level, capitalized] of levels) {
    const readings: Readings = { ...seed, thinkingLevel: level };
    assert.equal(plain.rows[0]?.cells[0]?.holder.current.render(readings, 80, theme), "Thinking: " + capitalized, `${level} renders with no token to give it`);
    assert.equal(styled.rows[0]?.cells[0]?.holder.current.render(readings, 80, theme),
      theme.style("Thinking: ", { fg: "accent" }) + theme.style(capitalized, { fg: "accent" }), `${level} keeps the configured foreground`);
  }
});

test("the level's token resolves against the theme passed to each render", () => {
  const a = fakeTheme();
  const b = fakeTheme({ thinkingHigh: "\x1b[38;5;99m" });
  const { rows } = readDocument({ rows: [[{ instrument: "thinking" }]] }, a);
  const cell = rows[0]?.cells[0];
  assert.ok(cell);
  assert.equal(cell.holder.current.render(seed, 80, a), "Thinking: " + a.style("High", { fg: "thinkingHigh" }));
  assert.equal(cell.holder.current.render(seed, 80, b), "Thinking: " + b.style("High", { fg: "thinkingHigh" }), "the second render uses the second theme");
  assert.notEqual(a.getFgAnsi("thinkingHigh"), b.getFgAnsi("thinkingHigh"));
});

test("trusted project instruments replace the agent document whole and untrusted instruments are ignored", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "agent.json"), projectPath = join(dir, "project.json");
  writeFileSync(agentPath, JSON.stringify({ instruments: { blank: { format: "agent" }, model: { format: "agent-model" } }, rows: [[{ instrument: "blank" }, { instrument: "model" }]] }));
  writeFileSync(projectPath, JSON.stringify({ instruments: { blank: { format: "project" } }, rows: [[{ instrument: "blank" }, { instrument: "model" }]] }));
  const trusted = readConfiguration(configurationSource({ agentPath, projectPath, projectTrusted: true, theme: fakeTheme() }).source);
  assert.deepEqual(trusted.rows[0]?.cells.map(cellText), ["project", "Model: anthropic/claude-opus-4"]);
  const untrusted = readConfiguration(configurationSource({ agentPath, projectPath, projectTrusted: false, theme: fakeTheme() }).source);
  assert.deepEqual(untrusted.rows[0]?.cells.map(cellText), ["agent", "Model: agent-model"]);
});

test("A8 a bare name and jefferson.default.* name one instrument, with one configuration", () => {
  const held = readDocument({
    instruments: { path: { format: "at $path", label: "" }, notice: { format: "$timed(notice, 7)" } },
    rows: [
      [{ instrument: "path" }, { instrument: "jefferson.default.path" }],
      [{ instrument: "notice" }, { instrument: "jefferson.default.notice" }],
    ],
  });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "both spellings name a registered instrument, so nothing is unknown");
  assert.deepEqual(rows[0]?.cells.map(cellText), ["at pi-jefferson", "at pi-jefferson"],
    "the one configuration in the block reaches both spellings");
  assert.equal(rows[1]?.cells[0]?.holder.current, rows[1]?.cells[1]?.holder.current,
    "one instrument, so one visible time and one expiry");
});

test("A8 both spellings in one block reject the document, quoting both keys", () => {
  const oneInstrument = (first: string, second: string): string =>
    `the instruments block configures ${JSON.stringify(first)} and ${JSON.stringify(second)}, which are one instrument`;
  rejected({ instruments: { path: {}, "jefferson.default.path": {} } }, oneInstrument("path", "jefferson.default.path"));
  rejected({ instruments: { "jefferson.default.path": {}, path: {} } }, oneInstrument("jefferson.default.path", "path"));
});

test("A8 a bare name does not reach a provided instrument", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify({ rows: [[{ instrument: "savings" }]] }));
  const { source, registry } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  });
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [
    { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS },
  ]);
  const result = readConfiguration(source);
  assert.match(acceptedWarning(result.path, result.unknownNames, result.pendingNamespaces) ?? "", /row 1: "savings" is not a known instrument/);
  assert.equal(cellText(result.rows[0]!.cells[0]!), DEFAULT_CELL_TEXT, "the entry renders as an unknown name does");
});

test("a configured name binds once across cells and rows while unconfigured names keep defaults", () => {
  const held = readDocument({
    instruments: { model: { format: "🧠: $model from $provider" }, tokens: { format: "↑$inputTokens ↓$outputTokens" }, context: { format: "unused" } },
    rows: [
      [{ instrument: "model" }, { instrument: "model" }, { instrument: "thinking" }, { instrument: "tokens" }],
      [{ instrument: "model" }, { instrument: "tokens" }],
    ],
  });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(rows.map(row => row.cells.map(cellText)), [
    ["Model: 🧠: claude-opus-4 from anthropic", "Model: 🧠: claude-opus-4 from anthropic", "Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" }), "Tokens: ↑1.0k ↓2.0k"],
    ["Model: 🧠: claude-opus-4 from anthropic", "Tokens: ↑1.0k ↓2.0k"],
  ]);
  assert.equal(rows[0]?.cells[0]?.holder.current, rows[0]?.cells[1]?.holder.current);
  assert.equal(rows[0]?.cells[0]?.holder.current, rows[1]?.cells[0]?.holder.current);
  assert.equal(rows[0]?.cells[3]?.holder.current, rows[1]?.cells[1]?.holder.current);
});

test("an unknown name in the block draws no part, in a row it does, and its cell renders the configured blank", () => {
  const onlySection = readDocument({ instruments: { "taiknr.savings": {} }, rows: [[{ instrument: "model" }]] });
  assert.equal(acceptedWarning(onlySection.path, onlySection.unknownNames, onlySection.pendingNamespaces), undefined);
  assert.deepEqual(onlySection.rows[0]?.cells.map(cellText), ["Model: anthropic/claude-opus-4"]);
  const both = readDocument({ instruments: { "taiknr.savings": {}, blank: { format: "configured blank" } }, rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }, { instrument: "thinking" }]] });
  assert.equal(acceptedWarning(both.path, both.unknownNames, both.pendingNamespaces), `pi-jefferson: ${both.path} row 1: "taiknr.savings" is not a known instrument`);
  assert.deepEqual(both.rows[0]?.cells.map(cellText), ["Model: anthropic/claude-opus-4", "configured blank", "Thinking: " + fakeTheme().style("High", { fg: "thinkingHigh" })]);
});

test("several unknown names in the instruments block draw no warning, beside the default row", () => {
  const result = readDocument({ instruments: { "taiknr.savings": {}, "taiknr.other": {} } });
  assert.equal(withWarning(result), undefined, "a rejected document would also render the default row with no accepted warning");
  assert.equal(acceptedWarning(result.path, result.unknownNames, result.pendingNamespaces), undefined);
  assert.equal(result.rows[0]?.cells.length, DEFAULT_CELLS);
});

/** Decision 5's one part for a row at the document's top level, shown form and all. */
const RETIRED = 'a row at the top level is retired; declare rows as {"rows": [[{"instrument": "model"}]]} and drop any top-level id or distribution';

function rejected(document: unknown, message: string): void {
  let result!: ReturnType<typeof readDocument>;
  assert.doesNotThrow(() => { result = readDocument(document); }, `reject with ${message}, not an uncaught exception`);
  assert.equal(withWarning(result), `pi-jefferson: ${result.path} was rejected (${message}); rendering the default row`);
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0]?.cells.length, 10);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), Array<string>(10).fill(DEFAULT_CELL_TEXT));
}

test("A6 Jefferson's own instrument renders unwrapped", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify({ rows: [[{ instrument: "boom" }]] }));
  const { source, registry, reported } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
    jefferson: { boom: { text: () => { throw new Error("Jefferson's own defect"); } } },
  });
  const boom: InstrumentDeclaration = {
    name: "jefferson.default.boom",
    defaultFormat: "$boom",
    options: FOUNDATIONAL_OPTIONS,
  };
  registry.accept("jefferson", undefined, [boom]);
  const result = readConfiguration(source);
  // Jefferson's own instruments get no boundary, so their defects still fail the suite.
  assert.throws(() => cellText(result.rows[0]!.cells[0]!), /Jefferson's own defect/);
  assert.deepEqual(reported, [], "nothing contained it, so nothing was recorded");
});

test("A3 Jefferson's own instrument still rejects the document", () => {
  // J1(b) is the provided instruments' rule; Jefferson's own keep the whole-document rejection.
  rejected({ instruments: { path: { frmát: "x" } } },
    'instrument "path" carries an option its declaration does not have: "frmát"');
  rejected({ instruments: { context: { width: 20 } } },
    'instrument "context" carries an option its declaration does not have: "width"');
});

test("the instruments section shape guard rejects non-objects with the exact message", () => {
  for (const instruments of [null, [], 42, "model"]) {
    rejected({ instruments, rows: [[{ instrument: "model" }]] }, "the instruments value is not an object");
  }
});

test("the instrument entry shape guard rejects non-objects even without a holding cell", () => {
  for (const entry of [null, [], 42, "format"]) {
    rejected({ instruments: { model: entry } }, 'the instruments configuration for "model" is not an object');
  }
});

test("the declaration option-key guard names misspellings and the declined width option", () => {
  for (const key of ["frmát", "width", "lable"]) {
    rejected({ instruments: { model: { [key]: 4 } } }, `instrument "model" carries an option its declaration does not have: ${JSON.stringify(key)}`);
  }
});

test("the format type guard rejects present non-strings including null", () => {
  for (const format of [42, null, true, {}]) {
    rejected({ instruments: { model: { format } } }, 'instrument "model" has a format that is not a string');
  }
});

test("a label that is not a string rejects the document naming the instrument and the option", () => {
  for (const label of [3, {}]) {
    rejected({ instruments: { model: { label } } }, 'instrument "model" has a label that is not a string');
  }
  const empty = readDocument({ instruments: { model: { label: "" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(empty), undefined);
});

test("an explicitly empty configured format is accepted and leaves the default label alone", () => {
  const result = readDocument({ instruments: { model: { format: "" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["Model:"]);
});

test("the document surfaces the unknown-variable guard's full message", () => {
  rejected({ instruments: { model: { format: "$nope" } } }, '"model"\'s format names a variable Jefferson does not provide: "$nope"');
});

test("the document surfaces the second-bar guard's full message", () => {
  rejected({ instruments: { context: { format: "$bar(contextPercent) $bar(contextTokens)" } } }, '"context"\'s format draws a second bar: "$bar(contextTokens)"');
});

test("an own instrument's format naming a colour is accepted and draws it", () => {
  const theme = fakeTheme({ toolDiffRemoved: "\x1b[38;5;1m" });
  const held = readDocument({
    rows: [[{ instrument: "model" }]],
    instruments: { model: { format: "$model|toolDiffRemoved" } },
  }, theme);
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "a colour is a modifier, not a fault");
  assert.equal(rows[0]!.cells[0]!.holder.current.render(seed, 80, theme),
    "Model: " + theme.style("claude-opus-4", { fg: "toolDiffRemoved" }));
});

test("the document surfaces the unknown-name guard's full message", () => {
  rejected({ instruments: { model: { format: "$model|bd" } } },
    '"model"\'s format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|bd"');
});

test("a background colour's name is refused in a document, naming the instrument and the name", () => {
  rejected({ instruments: { model: { format: "$model|selectedBg" } } },
    '"model"\'s format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|selectedBg"');
});

test("the style shape guard rejects a non-object with the full composed message", () => {
  for (const style of [null, [], 42, "bold"]) {
    rejected({ instruments: { model: { style } } }, 'instrument "model" has a style that is not an object');
  }
});

test("the style-key guard rejects unknown keys with the full composed message", () => {
  rejected({ instruments: { model: { style: { colour: "red" } } } }, 'instrument "model" has a style key that pi\'s ThemeStyle does not have: "colour"');
});

test("the style-key guard rejects inherited-name own keys including JSON proto keys", () => {
  for (const key of ["constructor", "toString", "__proto__"]) {
    rejected(`{"instruments":{"model":{"style":{${JSON.stringify(key)}:true}}}}`, `instrument "model" has a style key that pi's ThemeStyle does not have: ${JSON.stringify(key)}`);
  }
});

test("the style attribute guard rejects non-booleans for all six attributes", () => {
  for (const key of ["bold", "dim", "italic", "underline", "inverse", "strikethrough"]) {
    rejected({ instruments: { model: { style: { [key]: "true" } } } }, `instrument "model" has a style attribute that is not a boolean: ${JSON.stringify(key)}`);
  }
});

test("the foreground value guard reports rejected types, wrong slots, colors and indices", () => {
  for (const fg of ["nope", "selectedBg", "", {}, true, null, 256, ["#bf5700"]]) {
    rejected({ instruments: { model: { style: { fg } } } }, `instrument "model" has a style whose fg is neither a foreground-slot theme token nor a color pi's parser accepts: ${JSON.stringify(fg)}`);
  }
});

test("the background value guard reports rejected colors, wrong slots and fractional indices", () => {
  for (const bg of ["nope", "accent", 1.5, ["#bf5700"]]) {
    rejected({ instruments: { model: { style: { bg } } } }, `instrument "model" has a style whose bg is neither a background-slot theme token nor a color pi's parser accepts: ${JSON.stringify(bg)}`);
  }
});

test("all six attributes accept boolean values and empty styles preserve unstyled bytes", () => {
  const style = { bold: true, dim: true, italic: true, underline: true, inverse: true, strikethrough: true };
  const result = readDocument({ instruments: { model: { format: "$model", style } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), [fakeTheme().style("Model: ", style) + fakeTheme().style("claude-opus-4", style)]);
  const falseAttributes = Object.fromEntries(Object.keys(style).map(key => [key, false]));
  const disabled = readDocument({ instruments: { model: { format: "$model", style: falseAttributes } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(disabled), undefined);
  assert.deepEqual(disabled.rows[0]?.cells.map(cellText), ["Model: claude-opus-4"]);
  const empty = readDocument({ instruments: { model: { style: {} } }, rows: [[{ instrument: "model" }]] });
  const absent = readDocument({ rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(empty), undefined);
  assert.deepEqual(empty.rows[0]?.cells.map(cellText), absent.rows[0]?.cells.map(cellText));
});

test("error precedence reads the envelope and the rowGap before instruments and instruments before a row", () => {
  // The retired-key guard answers first, whatever else the document carries.
  rejected({ cells: [{ instrument: "model" }], rows: 42, rowGap: 1.5, instruments: 42 }, RETIRED);
  rejected({ id: "footer", rows: [[]] }, RETIRED);
  rejected({ instruments: { model: { format: 42 } }, rows: [[{ instrument: "model", align: "middle" }]] }, 'instrument "model" has a format that is not a string');
  // The gap is a document-level key, read before any row and before the instruments section.
  rejected({ instruments: { model: { format: 42 } }, rows: blankRows(1), rowGap: 1.5 }, "rowGap must be a whole number from 0 to 3: 1.5");
});

const FRAME = "\x1b[0m\x1b]8;;\x07";
const RESET = "\x1b[0m";

function footerFor(document: unknown, theme: Theme = fakeTheme()) {
  const result = readDocument(document, theme);
  assert.equal(withWarning(result), undefined);
  // These tests read a row's line, so the vertical gap is 0 and line 0 is that row.
  return createFooter(result.rows, () => seed, theme, 0);
}

test("configured styled cells reset before every trailing pad, including attribute-only styles", () => {
  const theme = fakeTheme();
  for (const style of [{ fg: "accent" }, { bold: true }, { strikethrough: true }] as const) {
    const footer = footerFor({ instruments: { blank: { format: "ab", style } }, rows: [Array.from({ length: 3 }, () => ({ instrument: "blank" }))]}, theme);
    const line = footer.render(20)[0] ?? "";
    assert.equal(visibleWidth(line), 20);
    const styled = theme.style("ab", style);
    const settings = styled.match(/\x1b\[[0-9;]*m/g) ?? [];
    const cells = line.split(FRAME).slice(1, 4);
    assert.equal(cells.length, 3);
    for (const [index, cell] of cells.entries()) {
      assert.equal(cell, styled + RESET + " ".repeat(index === 2 ? 4 : 5));
      assert.equal(cell.match(/\x1b\[[0-9;]*m/g)?.length, settings.length + 1, "only the style's SGR and our pad reset");
      assert.equal(cell.match(/\x1b\[0m/g)?.length, 1, "one reset immediately before the pad");
    }
  }
});

test("the gap takes the label's style, so the background runs unbroken across it", () => {
  const theme = fakeTheme();
  for (const style of [{ bg: "selectedBg" }, { underline: true }] as const) {
    const document = { instruments: { context: { label: "Q", format: "$contextPercent", style } }, rows: [[{ instrument: "context" }]] };
    const { rows } = readDocument(document, theme);
    const text = theme.style("Q ", style) + theme.style("43.2%", style);
    assert.equal(rows[0]?.cells[0]?.holder.current.render(seed, 80, theme), text, JSON.stringify(style));
    const line = footerFor(document, theme).render(20)[0] ?? "";
    assert.equal(visibleWidth(line), 20);
    assert.ok(line.includes(text + RESET + " ".repeat(13)), "the cell's pad follows the styled gap and one reset");
  }
});

test("a cell narrower than the label, the gap and the content clips them together", () => {
  const footer = footerFor({ instruments: { model: { label: "ab", format: "$model" } }, rows: [[{ instrument: "model" }]] });
  const lines = footer.render(10);
  assert.equal(lines.length, 1);
  assert.equal(visibleWidth(lines[0] ?? ""), 10);
  assert.ok(stripTerminalSequences(lines[0] ?? "").startsWith("ab c"), "the label, the gap, then the clipped content");
});

test("right-aligned styled cells lead with unstyled pad and exact-fill cells add no reset", () => {
  const theme = fakeTheme();
  const footer = footerFor({ instruments: { blank: { format: "ab", style: { fg: "accent" } } }, rows: [[{ instrument: "blank", align: "right" }]] }, theme);
  for (const width of [7, 2]) {
    const line = footer.render(width)[0] ?? "";
    const cell = line.split(FRAME)[1] ?? "";
    assert.equal(stripTerminalSequences(cell), " ".repeat(width - 2) + "ab");
    assert.ok(cell.startsWith(" ".repeat(width - 2) + theme.getFgAnsi("accent")));
    assert.equal(cell.match(/\x1b\[0m/g)?.length ?? 0, 0, "no trailing pad means no reset of ours");
    assert.equal((cell.match(/\x1b\[[0-9;]*m/g) ?? []).filter(sgr => sgr === theme.getFgAnsi("accent")).length, 1);
  }
});

test("styled clips retain the clip's own resets around ellipsis before a wide-glyph pad", () => {
  const theme = fakeTheme();
  const footer = footerFor({ instruments: { blank: { format: "ab漢字cd", style: { fg: "accent" } } }, rows: [Array.from({ length: 3 }, () => ({ instrument: "blank" }))]}, theme);
  const line = footer.render(20)[0] ?? "";
  assert.equal(visibleWidth(line), 20);
  const third = line.split(FRAME)[3] ?? "";
  assert.equal(third, theme.getFgAnsi("accent") + "ab" + RESET + "..." + RESET + " ");
  assert.equal(third.match(/\x1b\[0m/g)?.length, 2);
});

test("configured prose around a bar is styled per segment and the dim track retains its background", () => {
  const theme = fakeTheme();
  const style: ThemeStyle = { fg: "accent", bg: "selectedBg" };
  const footer = footerFor({ instruments: { context: { label: "", format: "[$bar(contextPercent)]", style } }, rows: [[{ instrument: "context" }]] }, theme);
  const line = footer.render(12)[0] ?? "";
  const cell = line.split(FRAME)[1] ?? "";
  const filled = theme.style("█".repeat(4), style);
  const empty = theme.style("░".repeat(6), { ...style, dim: true });
  assert.equal(stripTerminalSequences(cell), "[" + "█".repeat(4) + "░".repeat(6) + "]");
  assert.ok(cell.startsWith(theme.style("[", style) + filled + empty));
  const sgr = cell.match(/\x1b\[[0-9;]*m/g) ?? [];
  assert.equal(sgr.filter(code => code === theme.getFgAnsi("accent")).length, 4, "both literals and both track portions carry their own style");
  assert.equal(sgr.filter(code => code === theme.getBgAnsi("selectedBg")).length, 4, "the dim track keeps the configured background");
  assert.equal(sgr.filter(code => code === "\x1b[2m").length, 1);
});

test("empty configured styles are byte-identical to absent styles through the footer", () => {
  const cells = [{ instrument: "blank" }, { instrument: "blank" }];
  const absent = footerFor({ instruments: { blank: { format: "ab" } }, rows: [cells] }).render(21);
  const empty = footerFor({ instruments: { blank: { format: "ab", style: {} } }, rows: [cells] }).render(21);
  assert.deepEqual(empty, absent);
  assert.equal(absent[0], FRAME + "ab".padEnd(11) + FRAME + "ab".padEnd(10) + FRAME);
});

test("theme invalidation re-styles the same footer with no bytes cached from the old theme", () => {
  const a = fakeTheme(), b = fakeTheme({ accent: "\x1b[35m" });
  let current = a;
  let styles = 0;
  const live = new Proxy(a, { get(_target, key) {
    if (key === "style") return (text: string, style: ThemeStyle) => { styles++; return current.style(text, style); };
    return Reflect.get(current, key);
  } });
  const footer = footerFor({ instruments: { blank: { format: "ab", style: { fg: "accent" } } }, rows: [[{ instrument: "blank" }]] }, live);
  const first = footer.render(10)[0] ?? "";
  assert.equal(first, FRAME + a.style("ab", { fg: "accent" }) + RESET + " ".repeat(8) + FRAME);
  assert.equal(styles, 1);
  current = b;
  footer.invalidate();
  footer.invalidate();
  const second = footer.render(10)[0] ?? "";
  assert.equal(second, FRAME + b.style("ab", { fg: "accent" }) + RESET + " ".repeat(8) + FRAME);
  assert.equal(second.includes(a.getFgAnsi("accent")), false);
  assert.equal(styles, 2);
  const resized = footer.render(20)[0] ?? "";
  assert.equal(resized, FRAME + b.style("ab", { fg: "accent" }) + RESET + " ".repeat(18) + FRAME);
  assert.equal(styles, 3);
  footer.invalidate();
  assert.equal(footer.render(20)[0], resized);
  assert.equal(styles, 4, "even invalidation without a theme change re-resolves");
});

test("a row carries a distribution and no id, and the parser writes content", () => {
  const held = readDocument({ rows: [[{ instrument: "model" }]] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined);
  assert.deepEqual(Object.keys(rows[0] ?? {}).sort(), ["cells", "distribution"]);
  assert.equal(rows[0]?.distribution, "content");
});

test("a top-level containers key is an ordinary unknown key and is ignored in silence", () => {
  const held = readDocument({ containers: 3, rows: [] });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "the key has not been read since 2026-11-03, so it says nothing");
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.cells.length, DEFAULT_CELLS);
});

test("every row the parser writes is sized by content", () => {
  const declared = readDocument({ rows: [[{ instrument: "model" }], [{ instrument: "blank" }, { instrument: "thinking" }]] });
  assert.equal(withWarning(declared), undefined);
  assert.equal(declared.rows.length, 2);
  assert.deepEqual(declared.rows.map((row) => row.distribution), ["content", "content"], "nothing a document writes changes it");

  // Both rows the extension makes for itself: the absent file, and a rejection's default row.
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const absent = readConfiguration(configurationSource({
    agentPath: join(dir, "pi-jefferson.json"),
    projectPath: join(dir, "missing.json"),
    projectTrusted: false,
    theme: fakeTheme(),
  }).source);
  assert.equal(withWarning(absent), undefined);
  assert.deepEqual(absent.rows.map((row) => row.distribution), ["content"]);

  const refused = readDocument({ rows: 42 });
  assert.ok(withWarning(refused), "a rejected document warns");
  assert.deepEqual(refused.rows.map((row) => row.distribution), ["content"]);
});

test("blank fills, and so does an instrument whose format takes the width", () => {
  const defaults = readDocument({
    rows: [["blank", "model", "thinking", "path", "tokens", "cost", "context"].map((instrument) => ({ instrument }))],
  });
  assert.equal(withWarning(defaults), undefined);
  assert.deepEqual(
    defaults.rows[0]?.cells.map((cell) => cell.holder.current.fills(seed)),
    [true, false, false, false, false, false, false],
    "blank fills; context's default $percent/$window has no bar",
  );

  const configured = readDocument({ instruments: { context: { format: "$contextPercent $bar(contextPercent)" } }, rows: [[{ instrument: "context" }]] });
  assert.equal(withWarning(configured), undefined);
  assert.deepEqual(configured.rows[0]?.cells.map((cell) => cell.holder.current.fills(seed)), [true], "a configured bar fills");

  const escaped = readDocument({ instruments: { context: { format: "\\$contextPercent \\$bar(contextPercent)" } }, rows: [[{ instrument: "context" }]] });
  assert.equal(withWarning(escaped), undefined);
  assert.deepEqual(escaped.rows[0]?.cells.map((cell) => cell.holder.current.fills(seed)), [false], "an escaped \\$bar is plain text");
});

test("a notice cell takes a configured format for its kind, in the document's words", () => {
  const { rows } = readDocument({
    rows: [[{ instrument: "notice" }]],
    instruments: { notice: { formats: { miss: "Spent $tokens, paid$cost" } } },
  });
  const shown: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "125k", cost: " (~$0.38)" } } };
  assert.equal(stripTerminalSequences(rows[0]!.cells[0]!.holder.current.render(shown, 80, fakeTheme())),
    "Notice: Spent 125k, paid (~$0.38)");
});

test("a configured format's undeclared variable, modifier and form each reject the document", () => {
  for (const [formats, detail] of [
    [{ miss: "Spent $nope" }, 'formats.miss names a value its composed variable does not carry: "$nope"'],
    [{ miss: "$tokens|bold" }, 'puts a modifier in a plain format: "|bold"'],
    [{ miss: "$tokens|accent" }, 'puts a modifier in a plain format: "|accent"'],
    [{ miss: "$notice" }, 'formats.miss names a value its composed variable does not carry: "$notice"'],
  ] as const) {
    const held = readDocument({ rows: [[{ instrument: "notice" }]], instruments: { notice: { formats } } });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, 10, "the default row renders");
    assert.ok(warning?.includes(detail), `${detail} in the warning: ${warning}`);
  }
});

test("a formats key the notice's declaration does not carry rejects the document", () => {
  // `thinkingOne` is a kind now; a near miss like `thinkingTwo` is still unknown.
  for (const kind of ["warm", "thinkingTwo"]) {
    const held = readDocument({ rows: [[{ instrument: "notice" }]], instruments: { notice: { formats: { [kind]: "x" } } } });
    const warning = withWarning(held);
    assert.ok(warning?.includes(`formats names a kind $notice does not carry: ${JSON.stringify(kind)}`), warning ?? "");
  }
});

test("a formats fault keeps the instrument's possessive, whole", () => {
  // These two are the whole-document rule's own sentences, not the parser's: they name the
  // instrument as every other own-path sentence does, rather than the parser's `"<name>"'s`.
  for (const [formats, message] of [
    [{ warm: "x" }, 'instrument "notice"\'s formats names a kind $notice does not carry: "warm"'],
    [{ miss: 5 }, 'instrument "notice"\'s formats has a kind whose format is not a string: "miss"'],
  ] as const) {
    const held = readDocument({ rows: [[{ instrument: "notice" }]], instruments: { notice: { formats } } });
    const warning = withWarning(held);
    assert.ok(warning?.includes(`(${message})`), `${message} in the warning: ${warning}`);
  }
});

test("a formats value that is not a string, and formats that is not an object, each reject", () => {
  const notString = readDocument({ rows: [[{ instrument: "notice" }]], instruments: { notice: { formats: { miss: 5 } } } });
  assert.ok(withWarning(notString)?.includes("has a kind whose format is not a string"), withWarning(notString) ?? "");
  const notObject = readDocument({ rows: [[{ instrument: "notice" }]], instruments: { notice: { formats: ["x"] } } });
  assert.ok(withWarning(notObject)?.includes("has formats that is not an object"), withWarning(notObject) ?? "");
});

test("no notice cell, the default row and a rejected document each take no visible time", () => {
  assert.equal(readDocument({ rows: [[{ instrument: "blank" }]] }).namesNotice, false, "no placed format names it");
  assert.equal(readDocument({ rows: [] }).namesNotice, false, "the default row");
  assert.equal(readDocument({ cells: [{ instrument: "notice" }], rows: [{}] }).namesNotice, false, "a rejected document");
  assert.equal(readDocument("not json").namesNotice, false, "an unparseable document");
});

test("a notice cell past the ten-cell ceiling does not count as placement", () => {
  const cells = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const { rows, namesNotice } = readDocument({ rows: [[...cells, { instrument: "notice" }]] });
  assert.equal(rows[0]?.cells.length, 10, "the ceiling truncates the notice cell");
  assert.equal(namesNotice, false, "the rows the root installs place no notice");
});

/** A read that also answers what it reported, for the checks about a warning's scope and kind. */
function readReported(document: unknown, theme: Theme = fakeTheme()): { configuration: Configuration; reported: Fault[] } {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify(document));
  const { source, reported } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme,
  });
  return { configuration: readConfiguration(source), reported };
}

/** The reading a percentage makes. */
function at(percent: number): Readings {
  return { ...seed, contextUsage: { tokens: 86400, percent, contextWindow: 200000 } };
}

/** One instrument's cell from a document that configures it, with its document accepted. */
function configuredCell(settings: unknown, readings: Readings = seed, instrument = "context"): Cell {
  const held = readDocument({ rows: [[{ instrument }]], instruments: { [instrument]: settings } });
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, `the document is accepted: ${warning}`);
  return rows[0]!.cells[0]!;
}

test("A23 a threshold's format and fill are in force at its percentage, and the top level's below it", () => {
  const theme = fakeTheme();
  const cell = configuredCell({
    format: "$contextPercent", label: "", style: { bold: true }, fill: { fg: "accent" },
    thresholds: [{ activeAt: 70, format: "$contextPercent $bar(contextPercent)", fill: { fg: "error" } }],
  });
  assert.equal(cell.holder.current.render(at(50), 20, theme), theme.style("50.0%", { bold: true }),
    "below the threshold the top level renders, with no bar");
  const drawn = cell.holder.current.render(at(72), 20, theme);
  const barWidth = 20 - "72.0% ".length;
  const filled = Math.floor((72 / 100) * barWidth);
  assert.equal(stripTerminalSequences(drawn), "72.0% " + "█".repeat(filled) + "░".repeat(barWidth - filled));
  assert.ok(drawn.includes(theme.style("█".repeat(filled), { bold: true, fg: "error" })),
    "the threshold's fill is in force, with the top level's style under it");
});

test("A24 one threshold leaves no default colour, and an empty list colours nothing", () => {
  const theme = fakeTheme();
  const one = configuredCell({ format: "$bar(contextPercent)", label: "", thresholds: [{ activeAt: 90, fill: { fg: "error" } }] });
  const below = one.holder.current.render(at(75), 10, theme);
  assert.equal(below.includes(theme.getFgAnsi("warning")), false, "no default warning reaches the fill");
  assert.equal(stripTerminalSequences(below), "█".repeat(7) + "░".repeat(3));
  const none = configuredCell({ format: "$bar(contextPercent)", label: "", thresholds: [] });
  const at95 = none.holder.current.render(at(95), 10, theme);
  assert.equal(at95.includes(theme.getFgAnsi("error")), false, "an empty list colours nothing");
});

test("A25 the default fill colours the bar at exactly seventy and ninety, and never the text", () => {
  const theme = fakeTheme();
  const cell = configuredCell({ format: "$contextPercent $bar(contextPercent)", label: "C:", style: { bold: true } });
  const draw = (percent: number) => cell.holder.current.render(at(percent), 20, theme);
  // The text is the instrument's, the fill is the state's: twelve columns of bar after "C: 70.0% ".
  const barWidth = 20 - "C: 70.0% ".length;
  const filled = Math.floor((70 / 100) * barWidth);
  const at70 = draw(70);
  assert.ok(at70.includes(theme.style("█".repeat(filled), { bold: true, fg: "warning" })), "exactly 70 is warning");
  assert.ok(at70.startsWith(theme.style("C: ", { bold: true }) + theme.style("70.0%", { bold: true })),
    "the text keeps the instrument's style and takes none of the threshold's colour");
  const at90 = draw(90);
  const filledAt90 = Math.floor((90 / 100) * (20 - "C: 90.0% ".length));
  assert.ok(at90.includes(theme.style("█".repeat(filledAt90), { bold: true, fg: "error" })), "exactly 90 is error");
  const below = draw(69.9);
  assert.equal(below.includes(theme.getFgAnsi("warning")), false, "below 70 the style's own fill stands");
});

test("A25 a style with no fill covers the whole instrument, as an empty list does", () => {
  const theme = fakeTheme();
  // Below 70 no default applies, so the style alone is what the whole instrument takes.
  for (const settings of [
    { format: "$contextPercent $bar(contextPercent)", label: "C:", style: { bold: true } },
    { format: "$contextPercent $bar(contextPercent)", label: "C:", style: { bold: true }, thresholds: [] },
  ]) {
    const cell = configuredCell(settings);
    const drawn = cell.holder.current.render(at(50), 20, theme);
    const barWidth = 20 - "C: 50.0% ".length;
    const filled = Math.floor((50 / 100) * barWidth);
    assert.ok(drawn.includes(theme.style("█".repeat(filled), { bold: true })),
      "the filled part takes the style");
    assert.ok(drawn.includes(theme.style("░".repeat(barWidth - filled), { bold: true, dim: true })),
      "the track takes the style plus dim");
    assert.equal(drawn.includes(theme.getFgAnsi("warning")), false, JSON.stringify(settings));
  }
  // An empty list means no threshold at all, so nothing colours the fill where the defaults would.
  const none = configuredCell({ format: "$contextPercent $bar(contextPercent)", label: "C:", style: { bold: true }, thresholds: [] });
  const drawn = none.holder.current.render(at(95), 20, theme);
  assert.equal(drawn.includes(theme.getFgAnsi("error")), false, "95 takes no default colour under an empty list");
});

test("A26 a top-level fill colours the bar, and a default replaces only the key it names", () => {
  const theme = fakeTheme();
  const cell = configuredCell({ format: "$bar(contextPercent)", label: "", fill: { fg: "accent", bold: true } });
  const draw = (percent: number) => cell.holder.current.render(at(percent), 10, theme);
  assert.ok(draw(50).includes(theme.style("█".repeat(5), { fg: "accent", bold: true })),
    "below 70 the top-level fill colours the bar and keeps its other key");
  assert.ok(draw(75).includes(theme.style("█".repeat(7), { fg: "warning", bold: true })),
    "the default replaces the foreground it names and bold survives");
});

test("A27 a threshold's style colours the text and never the fill or the track", () => {
  const theme = fakeTheme();
  const cell = configuredCell({
    format: "$contextPercent $bar(contextPercent)", label: "C:", fill: { fg: "accent" },
    thresholds: [{ activeAt: 70, style: { fg: "error" } }],
  });
  const drawn = cell.holder.current.render(at(75), 20, theme);
  assert.ok(drawn.startsWith(theme.style("C: ", { fg: "error" }) + theme.style("75.0%", { fg: "error" })),
    "the threshold's style colours the text");
  const barWidth = 20 - "C: 75.0% ".length;
  const filled = Math.floor((75 / 100) * barWidth);
  assert.ok(drawn.includes(theme.style("█".repeat(filled), { fg: "accent" })),
    "the fill keeps the top level's fill, and the style never overrides it");
  assert.ok(drawn.includes(theme.style("░".repeat(barWidth - filled), { fg: "error", dim: true })),
    "the track takes the state's style plus dim");
});

test("A28 a label a threshold leaves out renders, and a second threshold inherits nothing", () => {
  const theme = fakeTheme();
  const cell = configuredCell({
    format: "$bar(contextPercent)$contextPercent", label: "C:",
    thresholds: [{ activeAt: 30, label: "A:", style: { bg: "selectedBg" } }, { activeAt: 60, style: { fg: "error" } }],
  });
  // Width 0 leaves the bar no column, so the text is the label and the value alone.
  assert.equal(cell.holder.current.render(at(45), 0, theme),
    theme.style("A: ", { bg: "selectedBg" }) + theme.style("45.0%", { bg: "selectedBg" }),
    "the threshold at 30 sets its own label");
  assert.equal(cell.holder.current.render(at(65), 0, theme),
    theme.style("C: ", { fg: "error" }) + theme.style("65.0%", { fg: "error" }),
    "at 65 the label is the top-level's and the background is not the one at 30");
});

test("A29 five thresholds choose the fourth from below, and warn once through the ledger", () => {
  const labels = [10, 20, 30, 40, 50].map(activeAt => ({ activeAt, label: `L${activeAt}:` }));
  const { configuration, reported } = readReported({
    rows: [[{ instrument: "context" }]],
    instruments: { context: { format: "$bar(contextPercent)$contextPercent", thresholds: labels } },
  });
  assert.equal(withWarning(configuration), undefined, "five thresholds load");
  const drawn = configuration.rows[0]!.cells[0]!.holder.current.render(at(60), 0, fakeTheme());
  assert.equal(stripTerminalSequences(drawn), "L40: 60.0%", "the state at 40 applies and the fifth never renders");
  assert.deepEqual(reported, [{
    scope: "jefferson.default.context",
    kind: "thresholds-over-four",
    part: 'instrument "context" defines 5 thresholds, more than the maximum of 4; those beyond the 4 lowest are ignored',
  }]);
});

test("A30 every own-path threshold sentence names the instrument, the key and the position", () => {
  const rejectedWith = (thresholds: unknown, message: string): void => {
    const held = readDocument({
      rows: [[{ instrument: "context" }]],
      instruments: { context: { format: "$bar(contextPercent)$contextPercent", thresholds } },
    });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS, `${message}: the default row renders`);
    assert.ok(warning?.includes(`(${message})`), `${message}: ${warning}`);
  };
  for (const thresholds of [{}, null, 70]) {
    rejectedWith(thresholds, 'instrument "context" has thresholds that is not a list');
  }
  for (const entry of [70, null, []]) {
    rejectedWith([entry], 'instrument "context", thresholds 1: is not an object');
  }
  for (const entry of [{ activeAt: -5 }, { activeAt: 70.5 }, { activeAt: "70" }, {}, { activeAt: 1e400 }]) {
    rejectedWith([entry], 'instrument "context", thresholds 1: has an activeAt that is not a whole number at or above 0');
  }
  rejectedWith([{ activeAt: 70 }, { activeAt: 70 }], 'instrument "context", thresholds 2: repeats the threshold at 70');
  rejectedWith([{ activeAt: 110 }, { activeAt: 110 }], 'instrument "context", thresholds 2: repeats the threshold at 110');
  rejectedWith([{ activeAt: 0 }, { activeAt: -0 }], 'instrument "context", thresholds 2: repeats the threshold at 0');
});

test("A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track", () => {
  const theme = fakeTheme();
  const unknownUsage: Readings = { ...seed, contextUsage: undefined };
  const drops = configuredCell(
    { format: "no estimate $bar(contextPercent)", thresholds: [{ activeAt: 0, format: "no estimate" }] }, unknownUsage,
  );
  assert.equal(stripTerminalSequences(drops.holder.current.render(unknownUsage, 80, theme)), "Context: no estimate");
  const names = configuredCell(
    { format: "no estimate", thresholds: [{ activeAt: 0, format: "no estimate $bar(contextPercent)" }] }, unknownUsage,
  );
  assert.equal(names.holder.current.render(unknownUsage, 80, theme), "",
    "the state's format names the bar, so the instrument blanks, label included");
  const nullEstimate = configuredCell(
    { format: "$bar(contextPercent)", label: "", thresholds: [{ activeAt: 0, label: "hot" }] },
    { ...seed, contextUsage: { tokens: null, percent: null, contextWindow: 200000 } },
  );
  const drawn = nullEstimate.holder.current.render(
    { ...seed, contextUsage: { tokens: null, percent: null, contextWindow: 200000 } }, 10, theme,
  );
  assert.equal(drawn, "hot " + theme.style("░".repeat(6), { dim: true }),
    "no fraction to fill draws the whole track dim, and the state at 0 owns the label");
});

test("A51 a reading between two printed values is compared, not the text it prints", () => {
  const cell = configuredCell({ format: "$bar(contextPercent)$contextPercent", thresholds: [{ activeAt: 70, label: "hot" }] });
  assert.equal(stripTerminalSequences(cell.holder.current.render(at(69.99), 0, fakeTheme())), "Context: 70.0%",
    "the printed text says 70.0, and the threshold at 70 does not apply");
  assert.equal(stripTerminalSequences(cell.holder.current.render(at(70), 0, fakeTheme())), "hot 70.0%");
});

test("A58 a threshold's state changes only the keys it names, through Jefferson's own path", () => {
  const cell = configuredCell({ format: "$bar(contextPercent)$contextPercent", thresholds: [{ activeAt: 50, label: "hot" }] });
  assert.equal(stripTerminalSequences(cell.holder.current.render(at(60), 0, fakeTheme())), "hot 60.0%",
    "the label is the threshold's and the format the top level's, never the declaration's default");
  assert.equal(stripTerminalSequences(cell.holder.current.render(at(40), 0, fakeTheme())), "Context: 40.0%");
});

test("A31 a fault inside a threshold rejects the document at its written position", () => {
  const rejectedWith = (thresholds: readonly unknown[], message: string): void => {
    const held = readDocument({
      rows: [[{ instrument: "context" }]],
      instruments: { context: { format: "$bar(contextPercent)$contextPercent", thresholds } },
    });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS, `${message}: the default row renders`);
    assert.ok(warning?.includes(`(${message})`), `${message}: ${warning}`);
  };
  const four = [10, 20, 30, 40].map(activeAt => ({ activeAt }));
  // A `fill` the theme cannot use, on a threshold the reader drops: every threshold is checked.
  rejectedWith([...four, { activeAt: 101, fill: { fg: "nope" } }],
    'instrument "context", thresholds 5: has a fill whose fg is neither a foreground-slot theme token nor a color pi\'s parser accepts: "nope"');
  // A format that does not parse, past the fourth.
  rejectedWith([10, 20, 30, 40, 50].map(activeAt => ({ activeAt, format: activeAt === 50 ? "$nope" : "$contextPercent" })),
    'instrument "context", thresholds 5: format names a variable Jefferson does not provide: "$nope"');
  // A position counted before the sort: written second though it applies first.
  rejectedWith([{ activeAt: 90, format: "$contextPercent" }, { activeAt: 10, format: "$nope" }],
    'instrument "context", thresholds 2: format names a variable Jefferson does not provide: "$nope"');
});

test("A32 a key a threshold does not take is refused by the unknown-option rule", () => {
  for (const key of ["width", "thresholds"]) {
    const held = readDocument({
      rows: [[{ instrument: "context" }]],
      instruments: {
        context: { format: "$bar(contextPercent)$contextPercent", thresholds: [{ activeAt: 10, [key]: key === "width" ? 5 : [] }] },
      },
    });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS, "the default row renders");
    // A threshold's keys are the declaration's options minus `thresholds`, so the second list is its
    // own refusal and an unknown key keeps the unknown-option rule.
    assert.ok(warning?.includes(key === "thresholds"
      ? '(instrument "context", thresholds 1: carries a thresholds list inside a threshold)'
      : `(instrument "context", thresholds 1: carries an option its declaration does not have: ${JSON.stringify(key)})`),
      warning ?? "");
  }
});

test("A33 a Jefferson instrument without a bar refuses both keys", () => {
  for (const key of ["thresholds", "fill"]) {
    const held = readDocument({
      rows: [[{ instrument: "model" }]], instruments: { model: { [key]: key === "fill" ? {} : [] } },
    });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS, `${key}: the default row renders`);
    assert.ok(warning?.includes(`(instrument "model"'s ${key} ${key === "thresholds" ? "need" : "needs"} a bar)`),
      `${key}: ${warning}`);
  }
});

test("A35 a rejected document reports no over-four warning", () => {
  const five = [10, 20, 30, 40, 50].map(activeAt => ({ activeAt }));
  const { configuration, reported } = readReported({
    // The instruments block is read before the rows, so the count is composed and then discarded.
    rows: [[{ instrument: "context" }], []],
    instruments: { context: { format: "$bar(contextPercent)$contextPercent", thresholds: five } },
  });
  assert.match(withWarning(configuration) ?? "", /was rejected \(row 2: is empty/);
  assert.deepEqual(reported, [], "the rejected document installs nothing and warns nothing else");
});

test("A36 a fill fault names fill, and a fill key names the key", () => {
  for (const [fill, message] of [
    [{ fg: "nope" }, 'instrument "context" has a fill whose fg is neither a foreground-slot theme token nor a color pi\'s parser accepts: "nope"'],
    [{ colour: "red" }, 'instrument "context" has a fill key that pi\'s ThemeStyle does not have: "colour"'],
    [{ bold: "true" }, 'instrument "context" has a fill attribute that is not a boolean: "bold"'],
    [[], 'instrument "context" has a fill that is not an object'],
  ] as const) {
    const held = readDocument({
      rows: [[{ instrument: "context" }]], instruments: { context: { fill } },
    });
    const { rows } = held;
    const warning = withWarning(held);
    assert.equal(rows[0]?.cells.length, DEFAULT_CELLS, `${message}: the default row renders`);
    assert.ok(warning?.includes(`(${message})`), `${message}: ${warning}`);
    assert.equal(warning?.includes(" has an fg that "), false, "a fill fault never reads as a style one");
  }
});

// ---- The shared set's names (tasks 2.1 and 2.10) -------------------------------------------------

/** A document read against a registry that already holds the provider sets given. */
function readWithProvider(
  document: unknown,
  providers: Readonly<Record<string, Readonly<Record<string, InternalVariable>>>>,
  instruments: readonly InstrumentDeclaration[] = [],
): {
  configuration: Configuration;
  reported: Fault[];
  registry: ReturnType<typeof configurationSource>["registry"];
  source: ReturnType<typeof configurationSource>["source"];
} {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify(document));
  const { source, registry, reported } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  });
  for (const [extension, variables] of Object.entries(providers)) {
    registry.accept(extension, variables, extension === "taiknr" ? instruments : []);
  }
  return { configuration: readConfiguration(source), reported, registry, source };
}

test("S1a A retired name", () => {
  rejected({ instruments: { thinking: { format: "$level" } } },
    '"thinking"\'s format names a variable Jefferson does not provide: "$level"');
});

test("S1b the two context names render from the shared set", () => {
  // `$contextPercent` and `$contextWindow` are the shared names; a shipped instrument that used to
  // own the datum answers them from the registry like any other (design D9).
  const result = readDocument({
    instruments: { context: { label: "", format: "$contextPercent $contextWindow" } },
    rows: [[{ instrument: "context" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["43.2% 200k"]);
});

test("A retired name (tokens)", () => {
  rejected({ instruments: { tokens: { format: "↑$input ↓$output" } } },
    '"tokens"\'s format names a variable Jefferson does not provide: "$input"');
});

test("A retired name (session)", () => {
  rejected({ instruments: { session: { format: "$name" } } },
    '"session"\'s format names a variable Jefferson does not provide: "$name"');
});

test("A name an instrument used to own", () => {
  // The datum is now one shared name, so the spelling the instrument used to own is an unknown
  // bare name in its own file and in another instrument's alike (owner-rulings.md, 2026-11-30).
  rejected({ instruments: { session: { format: "$sessionName $name" } } },
    '"session"\'s format names a variable Jefferson does not provide: "$name"');
  rejected({ instruments: { tokens: { format: "$inputTokens $input" } } },
    '"tokens"\'s format names a variable Jefferson does not provide: "$input"');
});

test("A notice kind's own values stay local", () => {
  // A kind's text names the composed set's values, and they are no shared name: `$tokens` renders
  // the notice's own count in a kind's text, and is unknown in an instrument's format (design D18).
  const miss: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "1200", cost: "$0.03" } } };
  const local = readDocument({
    instruments: { notice: { label: "", formats: { miss: "Cache miss: $tokens tokens$cost" } } },
    rows: [[{ instrument: "notice" }]],
  });
  assert.equal(withWarning(local), undefined);
  assert.deepEqual(local.rows[0]?.cells.map(cell => cell.holder.current.render(miss, 80, fakeTheme())),
    [fakeTheme().style("Cache miss: 1200 tokens$0.03", { fg: "warning" })]);
  rejected({ instruments: { notice: { format: "$tokens" } } },
    '"notice"\'s format names a variable Jefferson does not provide: "$tokens"');
});

test("A name with two meanings", () => {
  // `$cost` is the shared cost variable and a notice kind's own value: the cost instrument's format
  // and the kind's text each read the one they mean, and neither document is refused.
  const result = readDocument({
    instruments: {
      cost: { label: "", format: "$cost" },
      notice: { label: "", formats: { compaction: "Compaction: $tokens tokens billed$cost" } },
    },
    rows: [[{ instrument: "cost" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["$0.123"]);
});

test("An instrument's own variables", () => {
  // No shipped declaration carries a variable: the set lives under `components/variables/`, and the
  // declaration keeps only its name, its formats, its label and its keys (design D2, R8).
  const retired = ["variables", "variableForms", "variableFg", "composed"];
  for (const declaration of SHIPPED.instruments) {
    for (const member of [...retired, "bar"]) {
      assert.equal(Object.hasOwn(declaration, member), false, `${declaration.name} carries ${member}`);
    }
  }
  const dir = fileURLToPath(new URL("../extensions/jefferson/components/instruments", import.meta.url));
  const files = readdirSync(dir).filter(name => name.endsWith(".ts") && name !== "instrument.ts" && name !== "instrument-binding.ts");
  assert.ok(files.length >= 11, `the instrument files are read: ${files.length}`);
  for (const name of files) {
    const source = readFileSync(join(dir, name), "utf8");
    for (const member of [...retired, "bar"]) {
      assert.equal(new RegExp(`\\b${member}\\s*:`).test(source), false, `${name} declares ${member}`);
    }
  }
});

test("S3 The card's instrument", () => {
  // Joel's card: a document defines `llm`, and the one format names data from three instruments
  // (owner-rulings.md, 2026-11-07; design D14).
  const result = readDocument({
    instruments: { llm: { label: "", format: "$model via|dim $provider 🤔 $thinking|capitalize" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(result), undefined);
  const theme = fakeTheme();
  assert.deepEqual(result.rows[0]?.cells.map(cellText), [
    `claude-opus-4 ${theme.style("via", { dim: true })} anthropic 🤔 ${theme.style("High", { fg: "thinkingHigh" })}`,
  ]);
});

test("S8a A definition with no format", () => {
  // A bare key with no `format` writes no instrument: it is neither a shipped name nor a definition.
  const accepted = readDocument({
    instruments: { llm: { label: "", format: "$model" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(accepted), undefined);
  assert.deepEqual(accepted.rows[0]?.cells.map(cellText), ["claude-opus-4"]);
  rejected({ instruments: { modle: { label: "" } } },
    'instrument "modle" writes no format, and Jefferson ships no instrument by that name');
});

test("S8b A definition does not outlive its document", () => {
  const first = readDocument({ instruments: { llm: { format: "$model" } }, rows: [[{ instrument: "llm" }]] });
  assert.equal(withWarning(first), undefined);
  assert.deepEqual(first.rows[0]?.cells.map(cellText), ["claude-opus-4"]);

  const second = readDocument({ rows: [[{ instrument: "llm" }]] });
  assert.equal(withWarning(second), undefined);
  assert.deepEqual(second.unknownNames, [{ written: "llm", normalized: "jefferson.default.llm", row: 1 }],
    "the definition ended with the read that carried it");
  assert.deepEqual(second.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT]);
});

test("One definition, two rows", () => {
  const result = readDocument({
    instruments: { llm: { format: "$model" } },
    rows: [[{ instrument: "llm" }], [{ instrument: "llm" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows.map(row => row.cells.map(cellText)), [["claude-opus-4"], ["claude-opus-4"]]);
});

test("Both spellings of one definition", () => {
  rejected({
    instruments: { llm: { format: "$model" }, "jefferson.custom.llm": { format: "$provider" } },
    rows: [[{ instrument: "llm" }]],
  }, 'the instruments block configures "llm" and "jefferson.custom.llm", which are one instrument');
});

test("One definition, one configuration", () => {
  const result = readDocument({
    instruments: { llm: { label: "llm:", format: "$model" } },
    rows: [[{ instrument: "llm" }], [{ instrument: "jefferson.custom.llm" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows.map(row => row.cells.map(cellText)), [["llm: claude-opus-4"], ["llm: claude-opus-4"]],
    "one definition, one configuration, whichever spelling placed it");
});

test("A custom instrument's thresholds", () => {
  // A definition takes the keys a shipped instrument takes, and its thresholds watch the bar its
  // format draws (design D8, D14; owner-rulings.md, 2026-11-30 Q2).
  const result = readDocument({
    instruments: {
      llm: {
        label: "",
        format: "$contextPercent $bar(contextPercent)",
        thresholds: [{ activeAt: 90, format: "$contextPercent|error $bar(contextPercent)" }],
      },
    },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(result), undefined);
  const theme = fakeTheme();
  const cell = result.rows[0]!.cells[0]!;
  const below = cell.holder.current.render(seed, 80, theme);
  assert.ok(below.startsWith("43.2% "), below);
  assert.equal(below.includes("\x1b[31m"), false, "below the threshold the percentage takes no error colour");

  const high: Readings = { ...seed, contextUsage: { tokens: 190_000, percent: 95, contextWindow: 200_000 } };
  const above = cell.holder.current.render(high, 80, theme);
  assert.ok(above.startsWith(`${theme.style("95.0%", { fg: "error" })} `), above);
});

test("S2 A custom instrument naming an unregistered extension's variable", () => {
  // A definition is held on the same terms a shipped instrument is: blank while the namespace is
  // pending, and the value once it registers (design D12, D14).
  const { configuration, registry } = readWithProvider({
    instruments: { llm: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  const cell = configuration.rows[0]!.cells[0]!;
  assert.equal(cell.holder.current.render(seed, 80, fakeTheme()), DEFAULT_CELL_TEXT, "blank while taiknr is pending");

  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.equal(cell.holder.current.render(seed, 80, fakeTheme()), "$4.10");
});

test("A definition refused for a provider's fault", () => {
  // The one check that needs a registration refuses the definition alone, under its full name, and
  // its rows render blank (design D13, D14).
  const { configuration, reported } = readWithProvider({
    instruments: { llm: { format: "$taiknr.nosuch" } },
    rows: [[{ instrument: "llm" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT]);
  assert.deepEqual(reported, [{
    scope: "jefferson.custom.llm",
    kind: "unknown-provider-name",
    part: '"llm"\'s format names $taiknr.nosuch, which taiknr does not provide',
  }]);
});

test("A bare name the document defines", () => {
  const { configuration, registry } = readWithProvider({
    instruments: { llm: { label: "", format: "$model" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.unknownNames, [], "the document provides that name");
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), ["claude-opus-4"]);
  assert.equal(registry.instrument("jefferson.custom.llm"), undefined, "a definition never enters the registry");
  assert.equal(registry.instrument("jefferson.default.llm"), undefined);
});

test("A definition whose value is not an object", () => {
  for (const entry of [5, null, []]) {
    rejected({ instruments: { llm: entry } }, 'the instruments configuration for "llm" is not an object');
  }
});

test("A definition whose format is not a string", () => {
  for (const format of [5, null]) {
    rejected({ instruments: { llm: { format } } }, 'instrument "llm" has a format that is not a string');
  }
});

test("A custom instrument naming the notice", () => {
  // `$notice` is a shared variable, so a document's own instrument shows it too, and only the timed
  // piece hides (spec "A custom instrument naming the notice").
  const { configuration } = readWithProvider({
    instruments: { llm: { label: "", format: "$model $timed(notice, 8)" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const shown: Readings = { ...seed, notice, sampledAt: 4_000 } as Readings;
  assert.equal(configuration.rows[0]!.cells[0]!.holder.current.render(shown, 80, theme),
    `claude-opus-4 ${theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" })}`);
});

test("A format's `$timed` number", () => {
  // The visible time is the number the format writes, counted from the notice's last change.
  const { configuration } = readWithProvider({
    instruments: { llm: { label: "", format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const cell = configuration.rows[0]!.cells[0]!;
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 7_999 } as Readings, 80, theme),
    theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" }), "one millisecond before eight seconds");
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 8_000 } as Readings, 80, theme), "",
    "hidden at eight seconds");
});

test("A custom instrument words its own notice kinds", () => {
  // Each instrument that names `$notice` words the kinds its own way, and the shipped instrument's
  // own wording is untouched (design D18; owner-rulings.md, 2026-11-30).
  const { configuration } = readWithProvider({
    instruments: {
      llm: { label: "", format: "$timed(notice, 8)", formats: { miss: "llm says: $tokens tokens" } },
      notice: { label: "", format: "$notice" },
    },
    rows: [[{ instrument: "llm" }], [{ instrument: "notice" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const shown: Readings = { ...seed, notice, sampledAt: 4_000 } as Readings;
  assert.equal(configuration.rows[0]!.cells[0]!.holder.current.render(shown, 80, theme),
    theme.style("llm says: 20k tokens", { fg: "warning" }));
  assert.equal(configuration.rows[1]!.cells[0]!.holder.current.render(shown, 80, theme),
    theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" }));
});

/** Read a document the way the composition root does, and answer every instant it handed the store. */
function readExpiring(document: unknown): { configuration: Configuration; expired: number[] } {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify(document));
  const { source, expired } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  });
  return { configuration: readConfiguration(source), expired };
}

test("A timed piece hands its hide instant to the store", () => {
  // The binding compares nothing: it forwards what the resolution answered (design D11 point 3).
  const { configuration, expired } = readExpiring({
    instruments: { llm: { label: "", format: "$timed(model, 8)" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(configuration), undefined);
  const cell = configuration.rows[0]!.cells[0]!;
  const readings: Readings = { ...seed, instants: { ...zeroInstants, model: 1_000 } };
  assert.equal(cell.holder.current.render({ ...readings, sampledAt: 8_999 }, 80, fakeTheme()), "claude-opus-4");
  assert.deepEqual(expired, [9_000], "the instant the piece hides at");
  assert.equal(cell.holder.current.render({ ...readings, sampledAt: 9_000 }, 80, fakeTheme()), "");
  assert.deepEqual(expired, [9_000], "a piece that hid hands nothing");
});

test("A blank instrument hands no hide instant to the store", () => {
  // A showing piece beside a variable that blanks the instrument has nothing to expire: the text is
  // "", and `expiries` is empty whenever the text is (design D11 point 3).
  const { configuration, expired } = readExpiring({
    instruments: { llm: { label: "", format: "$timed(model, 8) $thinking" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(configuration), undefined);
  const readings: Readings = {
    ...seed, thinkingLevel: undefined, instants: { ...zeroInstants, model: 1_000 },
  };
  assert.equal(configuration.rows[0]!.cells[0]!.holder.current.render({ ...readings, sampledAt: 2_000 }, 80, fakeTheme()), "");
  assert.deepEqual(expired, []);
});

test("A timed piece whose text is empty hands no hide instant to the store", () => {
  // The piece shows, but its text is the empty base name of `/`, so the instrument renders "" and
  // there is nothing on screen to expire (design D11 point 3; task 3.5's empty-text boundary case).
  const { configuration, expired } = readExpiring({
    instruments: { llm: { label: "", format: "$timed(path, 5)" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(configuration), undefined);
  const readings: Readings = { ...seed, cwd: "/", sampledAt: 1_000 };
  assert.equal(configuration.rows[0]!.cells[0]!.holder.current.render(readings, 80, fakeTheme()), "");
  assert.deepEqual(expired, [], "a text of nothing has nothing to expire");
});

test("A document's own visible time", () => {
  // The visible time is the number the format writes, counted from the notice's last change.
  const result = readDocument({
    instruments: { notice: { format: "$timed(notice, 3)" } },
    rows: [[{ instrument: "notice" }]],
  });
  assert.equal(withWarning(result), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const cell = result.rows[0]!.cells[0]!;
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 2_999 } as Readings, 80, theme),
    `Notice: ${theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" })}`, "three seconds is not up");
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 3_000 } as Readings, 80, theme), "",
    "and the third second hides it");
});

test("Two instruments hide the notice in one render", () => {
  // The instant belongs to the datum, so one render hides every piece that counts from it.
  const result = readDocument({
    instruments: { llm: { label: "", format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "notice" }], [{ instrument: "llm" }]],
  });
  assert.equal(withWarning(result), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const at = (sampledAt: number): string[] => result.rows.map(row =>
    row.cells[0]!.holder.current.render({ ...seed, notice, sampledAt } as Readings, 80, theme));
  assert.deepEqual(at(7_999).map(text => text === ""), [false, false], "both show one millisecond before the shorter time");
  assert.deepEqual(at(10_000), ["", ""], "both have run their time by the tenth second");
});

test("A notice format with no timed piece", () => {
  // Only a timed piece has a visible time, so a bare `$notice` keeps showing (design D11's accepted cost).
  const result = readDocument({
    instruments: { notice: { format: "$notice" } },
    rows: [[{ instrument: "notice" }]],
  });
  assert.equal(withWarning(result), undefined);
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  assert.equal(result.rows[0]!.cells[0]!.holder.current.render({ ...seed, notice, sampledAt: 10_000 } as Readings, 80, theme),
    `Notice: ${theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" })}`);
});

test("The retired option", () => {
  rejected({ instruments: { notice: { seconds: 8 } }, rows: [[{ instrument: "notice" }]] },
    'instrument "notice" carries an option its declaration does not have: "seconds"');
});

test("A custom instrument alone hides the notice", () => {
  // A document that places only its own instrument still runs the notice path, and the piece's own
  // expiry reaches the store (design D10, D11).
  const { configuration, expired } = readExpiring({
    instruments: { llm: { label: "", format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(configuration.namesNotice, true, "the placed format names the notice");
  const theme = fakeTheme();
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  const cell = configuration.rows[0]!.cells[0]!;
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 4_000 } as Readings, 80, theme),
    theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" }));
  assert.deepEqual(expired, [8_000], "the piece's instant reached the store");
  assert.equal(cell.holder.current.render({ ...seed, notice, sampledAt: 8_000 } as Readings, 80, theme), "");
  assert.deepEqual(expired, [8_000], "a hidden piece asks for nothing more");
});

test("An unplaced instrument binds later", () => {
  // The hook fires only for an instrument a row holds: nothing placed renders the notice, so
  // nothing opens the path (design D10).
  const declaration = { name: "taiknr.savings", defaultFormat: "Savings", options: FOUNDATIONAL_OPTIONS };
  const unplaced = readAwaiting({
    instruments: { "taiknr.savings": { format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(unplaced.configuration.namesNotice, false);
  unplaced.registry.accept("taiknr", {}, [declaration]);
  assert.equal(unplaced.notices.named, 0, "the instrument that bound is placed in no row");

  const placed = readAwaiting({
    instruments: { "taiknr.savings": { format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  });
  assert.equal(placed.configuration.namesNotice, false, "held at the read, so nothing names the notice yet");
  placed.registry.accept("taiknr", {}, [declaration]);
  assert.equal(placed.notices.named, 1, "the placed instrument's bind opened the notice path");
});

test("A held instrument binds later", () => {
  const { configuration, registry, notices } = readAwaiting({
    instruments: { llm: { format: "$timed(notice, 8) $taiknr.saved" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(configuration.namesNotice, false, "its settings wait on taiknr");
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.equal(notices.named, 1, "the join opened the notice path");
});

test("A held instrument that never binds", () => {
  // taiknr never registers, so the instrument never binds and the notice path never opens, however
  // long the session runs. A refused registration reaches the same moment: it never binds either.
  const { configuration, notices } = readAwaiting({
    instruments: { llm: { format: "$timed(notice, 8) $taiknr.saved" } },
    rows: [[{ instrument: "llm" }]],
  });
  assert.equal(configuration.namesNotice, false, "no placed format names the notice yet");
  assert.equal(notices.named, 0, "and no bind opened it");
});

test("Text written before the timed notice", () => {
  // Text outside the piece stays, and the whitespace the hidden piece leaves at the content's end
  // does not (design D11 (a), (b)).
  const result = readDocument({
    instruments: { notice: { format: "⚠ $timed(notice, 10)" } },
    rows: [[{ instrument: "notice" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), ["Notice: ⚠"]);
});

test("a definition whose format names nothing, and one no row places", () => {
  // An empty format is a definition like any other, and defining one without placing it is silent:
  // neither warns (design D14).
  const empty = readDocument({ instruments: { llm: { format: "" } }, rows: [[{ instrument: "llm" }]] });
  assert.equal(withWarning(empty), undefined);
  assert.deepEqual(empty.rows[0]?.cells.map(cellText), [""]);

  const unplaced = readDocument({ instruments: { llm: { format: "$model" } }, rows: [[{ instrument: "model" }]] });
  assert.equal(withWarning(unplaced), undefined);
  assert.deepEqual(unplaced.unknownNames, []);
  assert.deepEqual(unplaced.rows[0]?.cells.map(cellText), ["Model: anthropic/claude-opus-4"]);
});

test("A name a shipped instrument has", () => {
  // A shipped name configures the shipped instrument and defines nothing (design D14).
  const { configuration, registry } = readWithProvider({
    instruments: { model: { format: "$model" } },
    rows: [[{ instrument: "model" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), ["Model: claude-opus-4"]);
  assert.equal(registry.instrument("jefferson.custom.model"), undefined);
});

test("A dotted key", () => {
  // A dotted key is an extension's instrument as it always was, and defines nothing (design D14).
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.savings": { format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }]],
  }, {});
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(reported, []);
  assert.deepEqual(configuration.unknownNames, []);
});

test("each of Jefferson's variables counts from the instant of the reading it shows", () => {
  // D11 point 1: one last-change instant per reading, and every variable reads the one its datum
  // comes from. The instants are distinct, so a variable reading the wrong one fails.
  const instants = Object.fromEntries(INSTANT_NAMES.map((name, index) => [name, (index + 1) * 1_000])) as Instants;
  const readings: Readings = { ...seed, instants };
  const lookup = lookupWith();
  // Each expected instant is taken from the object it was built in, and the list's completeness from
  // the shared set's own keys, so a name added to either moves no assertion here (ruling 11).
  const at = (name: keyof Instants): number => instants[name];
  const named: Array<[string, number]> = [
    ["provider", at("provider")], ["model", at("model")], ["thinking", at("thinkingLevel")],
    ["contextTokens", at("contextTokens")], ["contextWindow", at("contextWindow")],
    ["contextPercent", at("contextPercent")],
    ["compactionLimit", at("compactionLimit")], ["compactions", at("compactions")],
    ["totalMessages", at("totalMessages")], ["userMessages", at("userMessages")],
    ["assistantMessages", at("assistantMessages")], ["toolCalls", at("toolCalls")],
    ["toolResults", at("toolResults")],
    ["inputTokens", at("inputTokens")], ["outputTokens", at("outputTokens")],
    ["cacheReadTokens", at("cacheReadTokens")], ["cacheWriteTokens", at("cacheWriteTokens")],
    ["totalTokens", at("cacheWriteTokens")],
    ["turnInputTokens", at("turnInputTokens")], ["turnOutputTokens", at("turnOutputTokens")],
    ["turnCacheReadTokens", at("turnCacheReadTokens")], ["turnCacheWriteTokens", at("turnCacheWriteTokens")],
    ["turnTotalTokens", at("turnCacheWriteTokens")],
    ["promptTokens", Math.max(at("inputTokens"), at("cacheReadTokens"), at("cacheWriteTokens"))],
    ["cachedPercent", Math.max(at("inputTokens"), at("cacheReadTokens"), at("cacheWriteTokens"))],
    ["uncachedTokens", Math.max(at("inputTokens"), at("cacheWriteTokens"))],
    ["cost", at("cost")],
    ["rebilledCost", at("rebilledCost")], ["rebilledTokens", at("rebilledTokens")],
    ["cacheMisses", at("cacheMisses")],
    ["sessionName", at("sessionName")], ["path", Math.max(at("cwd"), at("home"))],
    ["branch", at("branch")], ["status", at("statuses")], ["notice", at("notice")],
  ];
  assert.deepEqual(named.map(([name]) => name).sort(), Object.keys(SHIPPED.variables).sort(),
    "every variable the shared set holds is named once");
  for (const [name, instant] of named) {
    const answer = lookup(name);
    assert.equal(answer.kind, "known", name);
    assert.equal(answer.kind === "known" ? answer.variable.changedAt?.(readings) : undefined, instant, name);
  }

  // A probe later than every instant, derived from the object so that a name added to it cannot make
  // the probe stale, as the turn totals' literals once did.
  const LATEST = Math.max(...Object.values(instants)) + 1_000;

  // `totalTokens` is the latest of its four counts, whichever of the four is the latest.
  for (const key of ["inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens"] as const) {
    const later = { ...readings, instants: { ...instants, [key]: LATEST } };
    const variable = lookup("totalTokens");
    assert.equal(variable.kind === "known" ? variable.variable.changedAt?.(later) : undefined, LATEST, key);
  }

  // `turnTotalTokens` is the latest of its four counts, as `totalTokens` is of its own.
  for (const key of [
    "turnInputTokens", "turnOutputTokens", "turnCacheReadTokens", "turnCacheWriteTokens",
  ] as const) {
    const later = { ...readings, instants: { ...instants, [key]: LATEST } };
    const variable = lookup("turnTotalTokens");
    assert.equal(variable.kind === "known" ? variable.variable.changedAt?.(later) : undefined, LATEST, key);
  }

  // Each derived token figure answers the latest change among the totals its formula reads, so
  // moving any one of them past every instant moves the figure.
  for (const [name, keys] of [
    ["promptTokens", ["inputTokens", "cacheReadTokens", "cacheWriteTokens"]],
    ["cachedPercent", ["inputTokens", "cacheReadTokens", "cacheWriteTokens"]],
    ["uncachedTokens", ["inputTokens", "cacheWriteTokens"]],
  ] as const) {
    for (const key of keys) {
      const later = { ...readings, instants: { ...instants, [key]: LATEST } };
      const variable = lookup(name);
      assert.equal(variable.kind === "known" ? variable.variable.changedAt?.(later) : undefined, LATEST,
        `${name} counts from ${key}`);
    }
  }
  // A total a figure does not read leaves it where it was: the cache-read total is not one of
  // `uncachedTokens`'.
  const cacheReadLater = { ...readings, instants: { ...instants, cacheReadTokens: LATEST } };
  const uncached = lookup("uncachedTokens");
  assert.equal(uncached.kind === "known" ? uncached.variable.changedAt?.(cacheReadLater) : undefined,
    Math.max(at("inputTokens"), at("cacheWriteTokens")), "cache-read leaves uncachedTokens at its own latest");

  // `path` is the later of its two directories, whichever of the two is the later.
  for (const [key, instant] of [["cwd", 30_000], ["home", 40_000], ["cwd", 50_000]] as const) {
    const later = { ...readings, instants: { ...instants, [key]: instant } };
    const variable = lookup("path");
    assert.equal(variable.kind === "known" ? variable.variable.changedAt?.(later) : undefined, instant, key);
  }

  // A variable whose instant is 0 answers 0, and so does a reading the host never supplied.
  const never = { ...seed, instants: zeroInstants };
  for (const [name] of named) {
    const answer = lookup(name);
    assert.equal(answer.kind === "known" ? answer.variable.changedAt?.(never) : undefined, 0, name);
  }
});

test("The extension registered before the read", () => {
  // A name in a registered extension's namespace is answered from its set, so the check that asks
  // whether taiknr provides it can run at the read: `nosuch` is refused, and the instrument beside it
  // renders (design D12; task 4.5).
  const { configuration, reported } = readWithProvider({
    instruments: { thinking: { label: "", format: "$thinking $taiknr.nosuch" } },
    rows: [[{ instrument: "thinking" }, { instrument: "path" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT, "Path: pi-jefferson"]);
  assert.deepEqual(reported, [{
    scope: "jefferson.default.thinking",
    kind: "unknown-provider-name",
    part: '"thinking"\'s format names $taiknr.nosuch, which taiknr does not provide',
  }]);
});

test("One shared name for one datum", () => {
  // One datum, one name: the model's row and a row placing `context` show one percentage.
  const result = readDocument({
    instruments: { model: { label: "", format: "$contextPercent" } },
    rows: [[{ instrument: "model" }], [{ instrument: "context" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows.map(row => row.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme()))), [
    ["43.2%"],
    ["Context: 43.2%/200k"],
  ]);
});

test("Another provider's variable", () => {
  // A name in a registered extension's namespace is a name like any other: Jefferson's own
  // instrument may name it, and the answer comes from that extension's set (design D9, D12).
  const { configuration } = readWithProvider({
    instruments: { thinking: { format: "$thinking $taiknr.tokensWithheld" } },
    rows: [[{ instrument: "thinking" }]],
  }, { taiknr: { tokensWithheld: { text: () => "3" } } });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText),
    [`Thinking: ${fakeTheme().style("high", { fg: "thinkingHigh" })} 3`]);
});

test("An extension's variable in another instrument", () => {
  // A form belongs to the variable, so an extension's form renders in any instrument that names it.
  const { configuration, reported } = readWithProvider({
    instruments: { model: { label: "", format: "$taiknr.tokensWithheld|compact" } },
    rows: [[{ instrument: "model" }]],
  }, {
    taiknr: { tokensWithheld: { text: () => "3", forms: { compact: () => "3k" } } },
  });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), ["3k"]);
  assert.deepEqual(reported, []);
});

test("The level's colour in another instrument", () => {
  // The colour belongs to the variable, so `$thinking` takes the level's colour wherever it is named.
  const theme = fakeTheme();
  const result = readDocument({
    instruments: { model: { label: "", format: "$model $thinking|capitalize" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText),
    [`claude-opus-4 ${theme.style("High", { fg: "thinkingHigh" })}`]);
});

test("One datum, three instruments", () => {
  // Joel's own example: one instrument composing three instruments' data, and nothing declared twice.
  const theme = fakeTheme();
  const result = readDocument({
    instruments: { model: { label: "", format: "$model via|dim $provider 🤔 $thinking|capitalize" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(result), undefined);
  assert.deepEqual(result.rows[0]?.cells.map(cellText), [
    `claude-opus-4 ${theme.style("via", { dim: true })} anthropic 🤔 ${theme.style("High", { fg: "thinkingHigh" })}`,
  ]);
});

test("A bar of a count", () => {
  // A count's number is the count: 86,400 tokens of a 200,000-token window is over the whole track,
  // so the one normaliser clamps it to 100 and every column fills (design D7).
  const result = readDocument({
    instruments: { context: { label: "", format: "$bar(contextTokens)" } },
    rows: [[{ instrument: "context" }]],
  });
  assert.equal(withWarning(result), undefined);
  const drawn = stripTerminalSequences(result.rows[0]!.cells[0]!.holder.current.render(seed, 80, fakeTheme()));
  assert.equal(drawn, "█".repeat(80));
});

test("A bar of a cost", () => {
  // The cost's number is the cost in dollars and nothing else, so 0.42% of 300 columns is floored to
  // one filled column: the drawing floors, and it never rescales what the variable handed it (D7).
  const spent: Readings = { ...seed, totals: { ...seed.totals!, cost: 0.42 } };
  const result = readDocument({
    instruments: { cost: { label: "", format: "$bar(cost)" } },
    rows: [[{ instrument: "cost" }]],
  });
  assert.equal(withWarning(result), undefined);
  const drawn = stripTerminalSequences(result.rows[0]!.cells[0]!.holder.current.render(spent, 300, fakeTheme()));
  assert.equal(drawn, "█" + "░".repeat(299));
});

test("A bar of a value that is no number", () => {
  // A variable with no `number` member has no number, and "no number" draws 0: the model's bar is a
  // whole dim track beside a known text, never a blank cell (owner-rulings.md, 2026-11-30; design D7).
  const result = readDocument({
    instruments: { model: { label: "", format: "$bar(model)" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(result), undefined);
  const drawn = stripTerminalSequences(result.rows[0]!.cells[0]!.holder.current.render(seed, 20, fakeTheme()));
  assert.equal(drawn, "░".repeat(20));
  assert.equal(visibleWidth(drawn), 20);
});

test("The bar's number beside the text", () => {
  // The bar draws the number its own variable carries: 86,400 of 200,000 is 43.2% of the cell's 80
  // columns, floored to 34 filled ones (design D7).
  const result = readDocument({
    instruments: { model: { label: "", format: "$bar(contextPercent)" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(result), undefined);
  const drawn = stripTerminalSequences(cellText(result.rows[0]!.cells[0]!));
  assert.equal(drawn, "█".repeat(34) + "░".repeat(46));
  assert.equal(visibleWidth(drawn), 80);
});

test("A threshold whose own format draws the bar", () => {
  // A bar in a threshold's own format is a bar the instrument has, so the document is accepted and
  // that state decides whether the cell fills. The spec's input, with the readings the two states
  // need: below 70 the top level draws no bar, and from 70 the threshold's format does (design D6).
  const configuration = readDocument({
    instruments: {
      context: {
        label: "",
        format: "$contextPercent",
        thresholds: [{ activeAt: 70, format: "$contextPercent $bar(contextPercent)" }],
      },
    },
    rows: [[{ instrument: "context" }], [{ instrument: "path" }]],
  });
  assert.equal(withWarning(configuration), undefined, "the document is accepted");
  const cell = configuration.rows[0]!.cells[0]!;
  const below: Readings = { ...seed, contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 } };
  const from70: Readings = { ...seed, contextUsage: { tokens: 172000, percent: 86, contextWindow: 200000 } };
  assert.equal(cell.holder.current.fills(below), false, "below 70 the top level's format draws no bar");
  assert.equal(cell.holder.current.render(below, 40, fakeTheme()), "43.2%");
  assert.equal(cell.holder.current.fills(from70), true, "from 70 the threshold's format draws the bar");
  const drawn = stripTerminalSequences(cell.holder.current.render(from70, 40, fakeTheme()));
  assert.equal(drawn, "86.0% " + "█".repeat(29) + "░".repeat(5), "the bar takes the columns the prose leaves");
  assert.equal(configuration.rows[1]?.cells.map(cellText).join(""), "Path: pi-jefferson");
});

test("Two distinct bar arguments across states", () => {
  // One instrument draws one bar, whichever of its formats names it: a second argument is refused,
  // and the warning names the argument the second state wrote (design D6, D8; D13's `second-bar`).
  rejected({
    instruments: {
      context: {
        format: "$contextPercent $bar(contextPercent)",
        thresholds: [{ activeAt: 70, format: "$contextPercent $bar(contextTokens)" }],
      },
    },
  }, 'instrument "context" draws two bars: $bar(contextTokens)');

  // A provided instrument's two arguments refuse it alone: its declaration draws one and the
  // document's threshold the other, so the instrument renders blank and its sibling renders.
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.usage": { thresholds: [{ activeAt: 70, format: "Used $bar(taiknr.saved)" }] } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "path" }]],
  }, { taiknr: { saved: { text: () => "$4.10", number: () => 10 }, pct: { text: () => "50%", number: () => 50 } } }, [
    { name: "taiknr.usage", defaultFormat: "Used $bar(taiknr.pct)", options: [...FOUNDATIONAL_OPTIONS, "thresholds"] },
  ]);
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT]);
  assert.deepEqual(configuration.rows[1]?.cells.map(cellText), ["Path: pi-jefferson"]);
  assert.deepEqual(reported, [{
    scope: "taiknr.usage",
    kind: "second-bar",
    part: '"taiknr.usage" draws two bars: $bar(taiknr.saved)',
  }]);
});

// ---- The join, and the read's one provider-dependent check (tasks 4.1 and 4.5) -------------------

/** A document read with no provider registered, so whatever it names waits for one. */
function readAwaiting(document: unknown): {
  configuration: Configuration;
  registry: ReturnType<typeof configurationSource>["registry"];
  reported: Fault[];
  notices: { named: number };
} {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify(document));
  const { source, registry, reported, notices } = configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  });
  return { configuration: readConfiguration(source), registry, reported, notices };
}

/** The row's first cell as a reader sees it. */
function firstText(configuration: Configuration, readings: Readings = seed): string {
  return configuration.rows[0]?.cells[0]?.holder.current.render(readings, 80, fakeTheme()) ?? "";
}

test("S2 an instrument naming a provider's variable is held, joins, and then renders", () => {
  // Three moments: blank while the namespace is pending, a repaint's worth of nothing until the
  // registration lands, and the value once the provider reports (design D12).
  const { configuration, registry } = readAwaiting({
    instruments: { model: { label: "", format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(configuration), undefined, "an accepted document says nothing at the read");
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, "pending: the entry renders blank");
  assert.deepEqual(configuration.pendingNamespaces,
    [{ written: "model", normalized: "jefferson.default.model", extension: "taiknr" }]);

  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.equal(firstText(configuration), "$4.10", "joined: the value renders with no restart");
});

test("The extension not yet registered", () => {
  // The instrument is held, its rows render blank, and its format waits for the namespace.
  const { configuration } = readAwaiting({
    instruments: { model: { label: "", format: "$thinking $taiknr.saved" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT);
  assert.deepEqual(configuration.pendingNamespaces,
    [{ written: "model", normalized: "jefferson.default.model", extension: "taiknr" }]);
  assert.equal(acceptedWarning("/x", configuration.unknownNames, configuration.pendingNamespaces),
    'pi-jefferson: /x "model" names taiknr, which has not registered');
});

test("The extension's registration is refused", () => {
  // A refused registration registers nothing, so the placed instrument stays blank and the startup
  // warning names it, beside the refusal's own warning, which the listener raises (design D12).
  const { configuration } = readAwaiting({
    instruments: { "taiknr.savings": { format: "$taiknr.saved" } },
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "path" }]],
  });
  assert.equal(withWarning(configuration), undefined, "the document itself is accepted");
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, "the instrument stays blank");
  assert.equal(configuration.rows[1]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "Path: pi-jefferson",
    "and the rest of the document renders");
  assert.match(acceptedWarning("/x", configuration.unknownNames, configuration.pendingNamespaces) ?? "",
    /row 1: "taiknr.savings" is not a known instrument/);
});

test("A dot and a name after it", () => {
  // One namespace and no more: a second level is refused at the read, whatever registered.
  rejected({ instruments: { model: { format: "$taiknr.a.b" } } },
    '"model"\'s format names a variable more than one namespace deep: "$taiknr.a.b"');
});

test("A held instrument's own rules are judged at the read", () => {
  // A key the parse alone decides is judged whatever namespace the formats name: `fill` needs a bar,
  // and a document that says otherwise is rejected while the provider is still pending, in either
  // order (design D8, D12; the defect this case was written for accepted it silently forever).
  const held = readAwaiting({
    instruments: { thinking: { format: "$thinking $taiknr.saved", fill: { fg: "accent" } } },
    rows: [[{ instrument: "thinking" }]],
  });
  assert.match(withWarning(held.configuration) ?? "", /instrument "thinking"'s fill needs a bar/,
    "pending: the document is rejected, not held");

  rejected({ instruments: { thinking: { format: "$thinking $taiknr.saved", fill: { fg: "accent" } } } },
    'instrument "thinking"\'s fill needs a bar');

  const offered = readAwaiting({
    instruments: { thinking: { format: "$thinking $taiknr.saved", bogus: 1 } },
    rows: [[{ instrument: "thinking" }]],
  });
  assert.match(withWarning(offered.configuration) ?? "",
    /instrument "thinking" carries an option its declaration does not have: "bogus"/,
    "a key no declaration offers is judged at the read too");
});

test("A provided instrument naming a second pending namespace binds once both register", () => {
  // The join learns the second namespace when the first registration arrives: the instrument waits
  // on it too, the warning names it, and the row renders once it lands (design D12).
  const { configuration, registry } = readAwaiting({
    instruments: { "taiknr.savings": { label: "", format: "$taiknr.saved $other.y" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  });
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, "nothing registered yet");
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [
    { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS },
  ]);
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, "one namespace is still pending");
  assert.deepEqual(configuration.pendingNamespaces,
    [{ written: "taiknr.savings", normalized: "taiknr.savings", extension: "other" }],
    "the warning names the namespace still missing");
  registry.accept("other", { y: { text: () => "Y" } }, []);
  assert.equal(firstText(configuration), "$4.10 Y", "both registered: the held instrument binds");
});

test("Two extensions, in either order", () => {
  // The join waits for the last key it needs, so the order two providers post in changes nothing.
  for (const order of [["a", "b"], ["b", "a"]] as const) {
    const { configuration, registry } = readAwaiting({
      instruments: { model: { label: "", format: "$a.x $b.y" } },
      rows: [[{ instrument: "model" }]],
    });
    assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, order.join(","));
    const sets: Record<string, Readonly<Record<string, { text: () => string }>>> = {
      a: { x: { text: () => "one" } }, b: { y: { text: () => "two" } },
    };
    registry.accept(order[0]!, sets[order[0]!]!, []);
    assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, `${order.join(",")}: one key is still missing`);
    registry.accept(order[1]!, sets[order[1]!]!, []);
    assert.equal(firstText(configuration), "one two", order.join(","));
  }
});

test("A provided instrument's own variable's form, registered late", () => {
  // The form a document wrote is judged when the registration arrives, and the row renders it.
  const { configuration, registry, reported } = readAwaiting({
    instruments: { "taiknr.savings": { label: "", format: "$taiknr.saved|short" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  });
  assert.equal(firstText(configuration), DEFAULT_CELL_TEXT, "nothing registered yet");
  registry.accept("taiknr", {
    saved: { text: () => "$4.10", forms: { short: () => "$4" } },
  }, [{ name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS }]);
  assert.equal(firstText(configuration), "$4");
  assert.deepEqual(reported, []);
});

test("A provider's variable inside the bar", () => {
  // `$bar(name)` takes a provider's variable like any other name, and draws its number.
  const { configuration } = readWithProvider({
    instruments: { model: { label: "", format: "$bar(taiknr.pct)" } },
    rows: [[{ instrument: "model" }]],
  }, { taiknr: { pct: { text: () => "50%", number: () => 50 } } });
  assert.equal(stripTerminalSequences(firstText(configuration)), "█".repeat(40) + "░".repeat(40));
});

test("A |name after a provider's variable", () => {
  // A name that is no form, no modifier and no colour of the theme is D12's to refuse, naming the
  // variable and the name (design D12, D13).
  const registered = readWithProvider({
    instruments: { thinking: { format: "$thinking $taiknr.saved|bogus" } },
    rows: [[{ instrument: "thinking" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } });
  assert.deepEqual(registered.reported, [{
    scope: "jefferson.default.thinking",
    kind: "unknown-provider-name",
    part: "\"thinking\"'s format puts |bogus after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme",
  }]);
  assert.equal(firstText(registered.configuration), DEFAULT_CELL_TEXT, "the refused instrument renders blank");

  // Registering after the read, the join refuses it with the same sentence.
  const late = readAwaiting({
    instruments: { thinking: { format: "$thinking $taiknr.saved|bogus" } },
    rows: [[{ instrument: "thinking" }], [{ instrument: "path" }]],
  });
  late.registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.deepEqual(late.reported.map(fault => fault.part), [
    "\"thinking\"'s format puts |bogus after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme",
  ]);
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT);
});

test("a |name after a provider's variable is its form when the variable declares it", () => {
  // The same spelling renders as a form once the extension declares one: the verdict follows the
  // set, never the spelling (design D12).
  const registered = readWithProvider({
    instruments: { model: { label: "", format: "$taiknr.saved|warning" } },
    rows: [[{ instrument: "model" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } });
  assert.deepEqual(registered.reported, [], "no form `warning` declared, so the name is the colour");
  assert.equal(firstText(registered.configuration), fakeTheme().style("$4.10", { fg: "warning" }));
});

test("A provided instrument's format names a colour the theme does not have", () => {
  // One record, naming the instrument and the misspelt name, and the row placing `path` renders.
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.savings": { format: "$taiknr.saved|acccent" } },
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "path" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } }, [
    { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS },
  ]);
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT], "the refused instrument alone renders blank");
  assert.deepEqual(configuration.rows[1]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    ["Path: pi-jefferson"]);
  assert.deepEqual(reported, [{
    scope: "taiknr.savings",
    kind: "unknown-provider-name",
    part: "\"taiknr.savings\"'s format puts |acccent after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme; it renders blank",
  }]);
});

test("Two rows placing one held instrument warn once for the namespace", () => {
  const { configuration, registry } = readAwaiting({
    instruments: { model: { label: "", format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }], [{ instrument: "model" }]],
  });
  assert.deepEqual(configuration.pendingNamespaces,
    [{ written: "model", normalized: "jefferson.default.model", extension: "taiknr" }]);
  assert.equal(acceptedWarning("/x", configuration.unknownNames, configuration.pendingNamespaces),
    'pi-jefferson: /x "model" names taiknr, which has not registered');
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.deepEqual(configuration.rows.map(row => row.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme()))),
    [["$4.10"], ["$4.10"]], "both placements joined");
});

// ---- The keys the formats name (tasks 5.1 and 5.3) -----------------------------------------------

test("S7a formats on an instrument with no composed variable", () => {
  rejected({ instruments: { path: { formats: { miss: "x" } } } },
    'instrument "path"\'s formats need a composed variable');
});

test("S7b Thresholds with no bar", () => {
  rejected({ instruments: { context: { format: "$contextPercent", thresholds: [{ activeAt: 50 }] } } },
    'instrument "context"\'s thresholds need a bar');
});

test("A format that leaves the bar out", () => {
  // The top level's written format names no bar, and neither does any threshold, so the list has
  // nothing to watch (design D8).
  rejected({ instruments: { context: { format: "$contextPercent", thresholds: [{ activeAt: 50, label: "hot" }] } } },
    'instrument "context"\'s thresholds need a bar');
});

test("A list that changes only the fill", () => {
  rejected({
    instruments: { context: { format: "$contextPercent", thresholds: [{ activeAt: 50, fill: { fg: "accent" } }] } },
  }, 'instrument "context"\'s thresholds need a bar');
});

test("Thresholds on another instrument's bar", () => {
  // Any instrument whose format draws a bar takes thresholds, and they watch that bar (Q2).
  const theme = fakeTheme();
  const document = {
    instruments: {
      model: {
        label: "",
        format: "$contextPercent $bar(contextPercent)",
        thresholds: [{ activeAt: 90, format: "$contextPercent|error $bar(contextPercent)" }],
      },
    },
    rows: [[{ instrument: "model" }]],
  };
  const result = readDocument(document);
  assert.equal(withWarning(result), undefined);
  const at = (percent: number): string => firstText(result, {
    ...seed, contextUsage: { tokens: 0, percent, contextWindow: 200000 },
  });
  assert.ok(!at(43.2).includes(theme.getFgAnsi("error")), "below 90 the top level's colour stands");
  assert.ok(at(95).includes(theme.getFgAnsi("error")), "from 90 the percentage takes error");
});

test("A written format that drops the default's composed variable", () => {
  // A written format replaces the default, so `formats` has no composed variable left to key.
  rejected({ instruments: { notice: { format: "!", formats: { miss: "" } } } },
    'instrument "notice"\'s formats need a composed variable');
});

test("A provided instrument without a bar", () => {
  // The declaration offers `thresholds` and its formats draw no bar: the document's list is what
  // refuses that instrument, alone, and the sibling renders (design D8).
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.usage": { thresholds: [] } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "path" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } }, [
    { name: "taiknr.usage", defaultFormat: "$taiknr.saved", options: [...FOUNDATIONAL_OPTIONS, "thresholds"] },
  ]);
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT]);
  assert.deepEqual(configuration.rows[1]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    ["Path: pi-jefferson"]);
  assert.deepEqual(reported, [{
    scope: "taiknr.usage",
    kind: "option-without-format",
    part: '"taiknr.usage"\'s thresholds need a bar; it renders blank',
  }]);

  // Registering after the read: the join judges the same list and refuses that instrument alone.
  const late = readAwaiting({
    instruments: { "taiknr.usage": { thresholds: [] } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "path" }]],
  });
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT, "held while nothing is registered");
  late.registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [
    { name: "taiknr.usage", defaultFormat: "$taiknr.saved", options: [...FOUNDATIONAL_OPTIONS, "thresholds"] },
  ]);
  assert.deepEqual(late.reported, [{
    scope: "taiknr.usage",
    kind: "option-without-format",
    part: '"taiknr.usage"\'s thresholds need a bar; it renders blank',
  }], "the same sentence, whichever load order");
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT, "and the instrument stays on the fallback");
  assert.equal(late.configuration.rows[1]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "Path: pi-jefferson");
});

test("A provided instrument's formats over Jefferson's variables", () => {
  // A `formats` object needs a composed variable, and `$model` is not one.
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.savings": { format: "$model", formats: { miss: "x" } } },
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "path" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } }, [
    { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: [...FOUNDATIONAL_OPTIONS, "formats"] },
  ]);
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT], "the instrument alone renders blank");
  assert.deepEqual(configuration.rows[1]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    ["Path: pi-jefferson"]);
  assert.deepEqual(reported.map(fault => fault.kind), ["option-without-format"]);
});

// ---- The provider's dependent check (task 5.4) ---------------------------------------------------

/** taiknr's set for the composed-variable cases: a datum, and one composed variable over its fields. */
const composedProvider: Readonly<Record<string, InternalVariable>> = {
  saved: { text: () => "$4.10" },
  state: {
    composed: {
      select: readings => (readings as unknown as Record<string, unknown>)["working"] === true ? "busy" : "idle",
      values: {
        secs: readings => String((readings as unknown as Record<string, unknown>)["secs"] ?? ""),
      },
      formats: { busy: "Busy", idle: "Idle" },
    },
  },
};

test("A provided instrument's formats", () => {
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.status": { formats: { busy: "working $secs" } } },
    rows: [[{ instrument: "taiknr.status" }]],
  }, { taiknr: composedProvider }, [
    { name: "taiknr.status", defaultFormat: "$taiknr.state", options: [...FOUNDATIONAL_OPTIONS, "formats"] },
  ]);
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(reported, [], "the option is accepted");
  const busy = { ...seed, working: true, secs: 12 } as unknown as Readings;
  assert.equal(configuration.rows[0]?.cells[0]?.holder.current.render(busy, 80, fakeTheme()), "working 12");
});

test("A provider's composed variable, in either order", () => {
  const document = {
    instruments: { model: { label: "", format: "$taiknr.state", formats: { busy: "working $secs" } } },
    rows: [[{ instrument: "model" }]],
  };
  const before = readWithProvider(document, { taiknr: composedProvider });
  assert.equal(withWarning(before.configuration), undefined);
  const busy = { ...seed, working: true, secs: 12 } as unknown as Readings;
  assert.equal(firstText(before.configuration, busy), "working 12", "registered before the read");

  const after = readAwaiting(document);
  after.registry.accept("taiknr", composedProvider, []);
  assert.equal(firstText(after.configuration, busy), "working 12", "registered after the read");
});

test("A bar of a composed variable", () => {
  // A composed variable's text is the kind it composes, and the bar judges its variable known by that
  // text as it does any name a format writes: a known variable with no number draws 0
  // (owner-rulings.md, 2026-11-30; design D7).
  const notice = readDocument({
    instruments: { notice: { label: "", format: "$bar(notice)" } },
    rows: [[{ instrument: "notice" }]],
  });
  assert.equal(withWarning(notice), undefined);
  const shown: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "1200", cost: "$0.03" } } };
  assert.equal(stripTerminalSequences(notice.rows[0]!.cells[0]!.holder.current.render(shown, 20, fakeTheme())),
    "░".repeat(20), "while a kind is selected the composed variable is known");
  assert.equal(notice.rows[0]!.cells[0]!.holder.current.render(seed, 20, fakeTheme()), "",
    "with no notice shown there is no text, so the bar blanks the instrument");

  const state = readWithProvider({
    instruments: { model: { label: "", format: "$bar(taiknr.state)" } },
    rows: [[{ instrument: "model" }]],
  }, { taiknr: composedProvider });
  assert.equal(withWarning(state.configuration), undefined);
  assert.equal(stripTerminalSequences(state.configuration.rows[0]!.cells[0]!.holder.current.render(seed, 20, fakeTheme())),
    "░".repeat(20), "a provider's composed variable is known while it composes a text");
  assert.deepEqual(state.reported, []);
});

test("A second composed variable from a provider", () => {
  // `$notice` is Jefferson's one composed variable, and a provider's state is another: the notice
  // instrument may name both, and the second is what refuses it (design D8, D13).
  const { configuration, reported } = readWithProvider({
    instruments: { notice: { format: "$notice $taiknr.state" } },
    rows: [[{ instrument: "notice" }], [{ instrument: "path" }]],
  }, { taiknr: composedProvider });
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT]);
  assert.deepEqual(configuration.rows[1]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    ["Path: pi-jefferson"]);
  assert.deepEqual(reported, [{
    scope: "jefferson.default.notice",
    kind: "second-composed",
    part: 'instrument "notice" names two composed variables: $taiknr.state',
  }]);

  // The after order: held while taiknr is pending, refused by the join with the same sentence.
  const late = readAwaiting({
    instruments: { notice: { format: "$notice $taiknr.state" } },
    rows: [[{ instrument: "notice" }], [{ instrument: "path" }]],
  });
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT);
  late.registry.accept("taiknr", composedProvider, []);
  assert.deepEqual(late.reported, [{
    scope: "jefferson.default.notice",
    kind: "second-composed",
    part: 'instrument "notice" names two composed variables: $taiknr.state',
  }]);
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT, "the notice instrument stays on the fallback");
  assert.equal(late.configuration.rows[1]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "Path: pi-jefferson");
});

test("formats over a provider's variable that is not composed", () => {
  const { configuration, reported } = readWithProvider({
    instruments: { model: { format: "$taiknr.saved", formats: { miss: "x" } } },
    rows: [[{ instrument: "model" }], [{ instrument: "path" }]],
  }, { taiknr: composedProvider });
  assert.deepEqual(configuration.rows[0]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    [DEFAULT_CELL_TEXT], "the instrument alone renders blank");
  assert.deepEqual(configuration.rows[1]?.cells.map(cell => cell.holder.current.render(seed, 80, fakeTheme())),
    ["Path: pi-jefferson"]);
  assert.deepEqual(reported.map(fault => fault.kind), ["option-without-format"]);

  // The after order: held while the provider is pending, refused by the join once it registers.
  const late = readAwaiting({
    instruments: { model: { format: "$taiknr.saved", formats: { miss: "x" } } },
    rows: [[{ instrument: "model" }], [{ instrument: "path" }]],
  });
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT);
  late.registry.accept("taiknr", composedProvider, []);
  assert.deepEqual(late.reported.map(fault => fault.kind), ["option-without-format"],
    "the same refusal, whichever load order");
  assert.equal(firstText(late.configuration), DEFAULT_CELL_TEXT);
  assert.equal(late.configuration.rows[1]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), "Path: pi-jefferson");
});

// ---- A refused chain, at each of the three boundaries (design D2; statusline, "A refused chain names
// its instrument and its two modifiers") ------------------------------------------------------------

test("C7 a chain that cannot apply rejects a document for Jefferson's own instruments", () => {
  rejected({ instruments: { cost: { format: "$cost|bytes|duration" } }, rows: [[{ instrument: "cost" }]] },
    '"cost"\'s format cannot apply |bytes and |duration: a chain takes at most one style');
});

test("C8 a clash in a provided instrument the document configures refuses that instrument alone", () => {
  const { configuration, reported } = readWithProvider({
    instruments: { "taiknr.savings": { format: "$cost|round|decimal" } },
    rows: [[{ instrument: "taiknr.savings" }, { instrument: "model" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } }, [
    { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS },
  ]);
  assert.equal(withWarning(configuration), undefined, "the document loads");
  assert.deepEqual(reported, [{
    scope: "taiknr.savings", kind: "settings-parse",
    part: '"taiknr.savings"\'s format cannot apply |round and |decimal: a chain takes at most one digit count; it renders blank',
  }], "one warning, naming the instrument and both modifiers");
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT, "Model: anthropic/claude-opus-4"],
    "only that instrument is refused, and its rows render blank");
});

test("C9 a clash found when the extension registers refuses that instrument alone, and its neighbour renders", () => {
  const { configuration, reported, registry } = readWithProvider({
    instruments: { cost: { format: "$taiknr.saved|bytes|compact" } },
    rows: [[{ instrument: "cost" }, { instrument: "model" }]],
  }, {});
  assert.deepEqual(reported, [], "nothing is checked until the namespace it waits on lands");
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.equal(withWarning(configuration), undefined, "the document loads");
  assert.deepEqual(reported, [{
    scope: "jefferson.default.cost", kind: "settings-parse",
    part: '"cost"\'s format cannot apply |bytes and |compact: bytes scales its own number and a notation would scale it again',
  }], "one warning, naming cost and both modifiers");
  assert.deepEqual(configuration.rows[0]?.cells.map(cellText), [DEFAULT_CELL_TEXT, "Model: anthropic/claude-opus-4"],
    "cost alone renders blank, and its neighbour renders");
});

// ---- The document's locale and the machine's own (design D5, D13; statusline, "A top-level locale
// overrides the machine's" and "Number modifiers follow the machine's locale") -------------------------

/** A document that renders the session's total through `|group`, in the locale it carries. */
function groupedDocument(locale: unknown): unknown {
  return {
    ...(locale === undefined ? {} : { locale }),
    instruments: { tokens: { format: "$totalTokens|group", label: "" } },
    rows: [[{ instrument: "tokens" }]],
  };
}

/** What that document's one cell renders. */
function groupedText(document: unknown): string {
  const held = readDocument(document);
  const { rows } = held;
  const warning = withWarning(held);
  assert.equal(warning, undefined, "the document loads");
  return cellText(rows[0]!.cells[0]!);
}

test("C1 a document's locale sets every number modifier", () => {
  assert.equal(groupedText(groupedDocument("en-US")), "3,000", "en-US");
  assert.equal(groupedText(groupedDocument("de-DE")), "3.000", "de-DE, whatever the machine's own locale is");
});

test("C2 a tag in another case is accepted and used canonically", () => {
  assert.equal(groupedText(groupedDocument("de-de")), "3.000", "de-de is de-DE's canonical form");
  assert.equal(groupedText(groupedDocument("en-us")), "3,000", "en-us is en-US's");
  assert.equal(groupedText(groupedDocument("de-XX")), "3.000",
    "a region the platform has no data for is answered from its base language");
});

test("C3 a locale the platform cannot use rejects the document, naming locale and en-US", () => {
  for (const locale of ["en_US.UTF-8", "xx", "", "not a tag"]) {
    rejected(groupedDocument(locale), `locale must be a language tag such as "en-US": ${JSON.stringify(locale)}`);
  }
  for (const locale of [5, null, ["en-US"], true]) {
    rejected(groupedDocument(locale), `locale must be a language tag such as "en-US": ${JSON.stringify(locale)}`);
  }
});

test("C4 a project document's locale replaces the agent's", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "agent.json");
  const projectPath = join(dir, "project.json");
  writeFileSync(agentPath, JSON.stringify(groupedDocument("en-US")));
  writeFileSync(projectPath, JSON.stringify(groupedDocument("de-DE")));
  const configuration = readConfiguration(configurationSource({
    agentPath, projectPath, projectTrusted: true, theme: fakeTheme(),
  }).source);
  assert.equal(withWarning(configuration), undefined);
  assert.equal(cellText(configuration.rows[0]!.cells[0]!), "3.000", "the project's whole document replaces the agent's");
});

test("C5 an instrument held for a namespace binds in the document's locale", () => {
  const { configuration, registry } = readWithProvider({
    locale: "de-DE",
    instruments: { llm: { format: "$taiknr.contextTokens|group", label: "" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(cellText(configuration.rows[0]!.cells[0]!), DEFAULT_CELL_TEXT, "blank while taiknr is pending");
  registry.accept("taiknr", { contextTokens: { text: () => "117.9k", number: () => 117986 } }, []);
  assert.equal(cellText(configuration.rows[0]!.cells[0]!), "117.986",
    "the join binds the held instrument with the same locale");
});

test("C6 a chain waiting on a registration is read as the number modifier once the namespace lands", () => {
  const { configuration, registry } = readWithProvider({
    locale: "en-US",
    instruments: { tokens: { format: "$taiknr.contextTokens|compact", label: "" } },
    rows: [[{ instrument: "tokens" }]],
  }, {});
  assert.equal(cellText(configuration.rows[0]!.cells[0]!), DEFAULT_CELL_TEXT, "the held name renders the fallback");
  registry.accept("taiknr", { contextTokens: { text: () => "117.9k", number: () => 117986 } }, []);
  assert.equal(cellText(configuration.rows[0]!.cells[0]!), "118K",
    "the join re-parses the held chain, so `compact` is the modifier and not a form");
});

test("C10 number modifiers follow the machine's locale when the document sets none", () => {
  const fixture = join(import.meta.dirname, "fixtures", "machine-locale.ts");
  // The platform fixes its default locale when the process starts, so each environment is its own
  // child. `process.execPath` because a spawn of `node` by name fails under an empty environment.
  for (const [env, expected] of [
    [{ LANG: "de_DE.UTF-8" }, "3.000"],
    [{ LC_NUMERIC: "de_DE.UTF-8" }, "3,000"],
    [{ LC_ALL: "C", LANG: "de_DE.UTF-8" }, "3,000"],
    [{ LANG: "C.UTF-8" }, "3,000"],
    [{ LANG: "de_DE.UTF-8@euro" }, "3.000"],
    [{}, "3,000"],
  ] as const) {
    const run = spawnSync(process.execPath, [fixture], { env, encoding: "utf8" });
    assert.equal(run.status, 0, `${JSON.stringify(env)}: ${run.stderr}`);
    assert.equal(run.stdout, expected, JSON.stringify(env));
  }
});

// ---- State-based instruments: an instrument takes an active format and an inactive format --------
// The settings surface reads the two keys, refuses them on the channels the design gives them, and
// settles the instrument's one flag (design D1, D4, D5, D7).

/** One provider as these checks hand it to a registry: its variables, and any instruments. */
interface Provider {
  readonly variables: Readonly<Record<string, InternalVariable>>;
  readonly instruments?: readonly InstrumentDeclaration[];
}

/**
 * Read one document against the provider sets given, as the spike's own `read` did: each provider's
 * variables reach the registry, and its instruments ride with `taiknr`, which is the one extension
 * `readWithProvider` hands them to.
 */
function read(
  document: unknown,
  providers: Readonly<Record<string, Provider>> = {},
): { configuration: Configuration; reported: Fault[] } {
  const variables = Object.fromEntries(Object.entries(providers).map(([extension, provider]) => [extension, provider.variables]));
  return readWithProvider(document, variables, providers.taiknr?.instruments ?? []);
}

/** One row placing one instrument. */
function row(instrument: string): Array<Array<{ instrument: string }>> {
  return [[{ instrument }]];
}

/** The instrument `index` cells into `rowIndex`'s row, as a document's rows hold it. */
function cellOf(configuration: Configuration, index = 0, rowIndex = 0): Instrument {
  return configuration.rows[rowIndex]!.cells[index]!.holder.current;
}

/** One cell's rendered text, without the host's framing. */
function rendered(configuration: Configuration, readings: Readings = seed, width = 80, index = 0, rowIndex = 0): string {
  return cellOf(configuration, index, rowIndex).render(readings, width, fakeTheme());
}

function shown(configuration: Configuration, readings: Readings = seed, width = 80, index = 0, rowIndex = 0): string {
  return stripTerminalSequences(rendered(configuration, readings, width, index, rowIndex)).trimEnd();
}

/** What the fallback instrument draws: a refused instrument's cell, clipped to the row. */
function placeholder(width = 80): string {
  return stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, width)).trimEnd();
}

/** The fault parts a read reported, in order. */
function parts(reported: readonly Fault[]): string[] {
  return reported.map(fault => fault.part);
}

/** taiknr's recall flag: the field `recallRunning` declared boolean, wording true `deciding`. */
function recall(
  reported: () => boolean | undefined,
  extra: { text?: () => string | undefined; number?: () => number } = {},
): Provider {
  const variable: InternalVariable = {
    text: () => extra.text === undefined
      ? reported() === undefined ? undefined : reported() === true ? "deciding" : "idle"
      : extra.text(),
    isBoolean: () => true,
    booleanValue: reported,
    ...(extra.number === undefined ? {} : { number: extra.number }),
  };
  return { variables: { recallRunning: variable } };
}

/** A document defining `recallState` as the spec's own example does, over the row that places it. */
function recallDocument(settings: Record<string, unknown>): unknown {
  return {
    instruments: { recallState: { label: "Recall:", format: "$taiknr.recallRunning", ...settings } },
    rows: row("recallState"),
  };
}

/** taiknr with a bar's number a check can move, and a flag it can flip. */
function layered(state: { pct: () => number; reported: () => boolean | undefined }): Provider {
  return {
    variables: {
      recallRunning: {
        text: () => state.reported() === true ? "deciding" : "idle",
        isBoolean: () => true,
        booleanValue: state.reported,
      },
      pct: { text: () => `${state.pct()}%`, number: state.pct },
    },
  };
}

/** Start one session from `document`, emitting what `before` posts before the read and `after` after. */
async function start(
  t: { after(fn: () => void): void },
  document: unknown,
  before: (events: EventBus) => void = () => {},
  after?: (events: EventBus) => void,
): Promise<{ session: FakeSession; h: Harness }> {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, document);
  const h = harness();
  before(h.events);
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    ...(after === undefined ? {} : { afterSessionStart: () => after(h.events) }),
  });
  return { session, h };
}

/** Every line the footer drew, without the host's framing. */
function lines(session: FakeSession, width = 80): string[] {
  return session.lines(width).map(one => stripTerminalSequences(one).trimEnd());
}

/** Let the ledger's microtask deliver what a render recorded. */
async function settle(): Promise<void> {
  await new Promise(resolve => setImmediate(resolve));
}

test("I1 a settings object where a format belongs", () => {
  // A settings object where a format belongs: the document is rejected, and the warning names the
  // instrument and `active`.
  const { configuration } = read({ instruments: { path: { active: { fg: "warning" } } }, rows: row("path") });
  assert.match(withWarning(configuration) ?? "", /was rejected/);
  assert.ok((withWarning(configuration) ?? "").includes('instrument "path" has an active format that is not a string'),
    withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("I2 a format naming no variable", () => {
  // A format naming no variable: the warning names the instrument and the variable, as a bad
  // `format` is refused.
  const { configuration } = read({
    instruments: { model: { inactive: "idle · $recallIds" } },
    rows: row("model"),
  });
  assert.match(withWarning(configuration) ?? "", /was rejected/);
  assert.ok((withWarning(configuration) ?? "").includes(
    '"model"\'s inactive format names a variable Jefferson does not provide: "$recallIds"'), withWarning(configuration) ?? "");
});

test("I3 a bad value on a provided instrument is refused alone", async (t) => {
  // A bad value on a provided instrument: only that instrument is refused, one warning names it and
  // `inactive`, as a bad `format` on a provided instrument is refused.
  const { session } = await start(t, {
    rowGap: 0,
    instruments: { "taiknr.usage": { label: "", inactive: { fg: "warning" } } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "model" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { saved: "string" },
      variables: { saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined } },
      instruments: [{ name: "usage", defaultFormat: "$taiknr.saved", options: ["inactive"] }],
    });
  });
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr.usage" is configured with an inactive format that is not a string; it renders blank',
    type: "warning",
  }]);
});

test("Q6 a key's value in a threshold the reader drops is still checked", () => {
  // Every value inside a threshold is checked as a top-level value is: a value that is not a string
  // is refused wherever a threshold writes it, whether or not the reader honours that threshold.
  const { configuration } = read({
    instruments: { context: { format: "$contextPercent $bar(contextPercent)", thresholds: [{ activeAt: 150, active: 5 }] } },
    rows: row("context"),
  });
  assert.match(withWarning(configuration) ?? "", /was rejected/);
  assert.ok((withWarning(configuration) ?? "").includes("active"), withWarning(configuration) ?? "");
  assert.ok((withWarning(configuration) ?? "").includes("not a string"), withWarning(configuration) ?? "");
});

test("Q4 a provider variable misnamed in `active` takes the provider-name sentence", () => {
  // A provider variable misnamed in `active` keeps today's `unknown-provider-name` sentence, which
  // names the instrument, the extension and the name: the check spans a state's `active` (design D7).
  const { configuration, reported } = read({
    instruments: { recall: { label: "", format: "$taiknr.recallRunning", active: "$taiknr.recallIdz" } },
    rows: row("recall"),
  }, { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.ok(parts(reported)[0]!.includes("$taiknr.recallIdz"), parts(reported)[0]!);
  assert.ok(parts(reported)[0]!.includes("does not provide"), parts(reported)[0]!);
});

test("J6 a second bar across the two states", () => {
  // The document is rejected and the warning names the second bar, because the instrument has one
  // bar whatever state's text renders.
  const { configuration } = read({
    instruments: { context: { format: "$contextPercent $bar(contextPercent)", active: "$bar(contextTokens)" } },
    rows: row("context"),
  });
  assert.ok((withWarning(configuration) ?? "").includes('(instrument "context" draws two bars: $bar(contextTokens))'),
    withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("J7 a second composed variable across the two states is refused alone", async (t) => {
  // Only that instrument is refused, as a second composed variable from a provider is refused today.
  const registration = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      state: { composed: { select: () => "busy", values: { saved: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined }, formats: { busy: "Working on $saved" } } },
    },
    instruments: [],
  };
  const document = {
    rowGap: 0,
    instruments: { llm: { label: "", format: "$notice", active: "$taiknr.state" } },
    rows: [[{ instrument: "llm" }], [{ instrument: "model" }]],
  };
  const { session } = await start(t, document, events => { events.emit("jefferson:registration", registration); });
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.equal(session.notified.length, 1, JSON.stringify(session.notified));
  assert.ok(session.notified[0]!.message.includes("$taiknr.state"), session.notified[0]!.message);
});

test("J3 thresholds a state's bar makes acceptable, at the read", () => {
  // A `$bar` a state's `active` draws is a format drawing a bar, so `thresholds` is acceptable; the
  // render is 4.4's.
  const { configuration, reported } = readWithProvider({
    instruments: {
      recallState: {
        label: "Recall:", format: "$taiknr.recallRunning", active: "$bar(taiknr.pct) deciding",
        thresholds: [{ activeAt: 50, inactive: "idle, busy" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: { recallRunning: { text: () => "idle", isBoolean: () => true, booleanValue: () => false }, pct: { text: () => "60%", number: () => 60 } } });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(reported, []);
});

test("O5 a provider that never registers is held and warns once, at the read", () => {
  // An extension named only in `active` is a namespace the instrument waits on, so it is held.
  const { configuration, reported } = readWithProvider({
    instruments: { recall: { format: "$model", active: "$taiknr.recallRunning" } },
    rows: row("recall"),
  }, {});
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(configuration.pendingNamespaces,
    [{ written: "recall", normalized: "jefferson.custom.recall", extension: "taiknr" }]);
  assert.deepEqual(reported, []);
});

test("G1 one of Jefferson's own instruments refuses the key", () => {
  // `path` writes `active`, and no variable its formats name is a flag, so the document is rejected
  // and the warning names the instrument and the key (design D5 step 4).
  const { configuration } = read({ instruments: { path: { active: "hot" } }, rows: row("path") });
  assert.ok((withWarning(configuration) ?? "").includes(
    '(instrument "path"\'s active needs a flag, and no variable its formats name is one)'), withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("G2 a document's own definition naming no extension's variable", () => {
  // `llm` with the format `$model` and `"active": "working"`: no variable either format names is a
  // flag, so the document is rejected, naming the definition and the key.
  const { configuration } = read({ instruments: { llm: { format: "$model", active: "working" } }, rows: row("llm") });
  assert.ok((withWarning(configuration) ?? "").includes(
    '(instrument "llm"\'s active needs a flag, and no variable its formats name is one)'), withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("G4 a key written beside a variable that is no flag", () => {
  // `inactive` beside `$model` on the shipped `model`: the document is rejected, naming it.
  const { configuration } = read({ instruments: { model: { inactive: "idle" } }, rows: row("model") });
  assert.ok((withWarning(configuration) ?? "").includes(
    '(instrument "model"\'s inactive needs a flag, and no variable its formats name is one)'), withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("F5 a composed variable names no flag", () => {
  // A composed variable is no flag, so a definition naming one and writing `active` is rejected.
  const { configuration } = read({
    instruments: { noticeState: { format: "$notice", active: "on" } },
    rows: row("noticeState"),
  });
  assert.ok((withWarning(configuration) ?? "").includes(
    '(instrument "noticeState"\'s active needs a flag, and no variable its formats name is one)'), withWarning(configuration) ?? "");
  assert.equal(shown(configuration), placeholder());
});

test("G3 a provided instrument that names no flag is refused alone", () => {
  // It opted in and names no flag, so `inactive` refuses it alone: its rows render blank, one
  // warning names it and the key, and the rest of the document renders.
  const declaration = adaptProvidedDeclaration("taiknr.usage", {
    name: "taiknr.usage", defaultFormat: "$taiknr.saved", options: ["inactive"],
  } as ProvidedDeclaration);
  assert.ok(!("refused" in declaration), JSON.stringify(declaration));
  const provided = "refused" in declaration ? undefined : declaration;
  const { configuration, reported } = read({
    rowGap: 0,
    instruments: { "taiknr.usage": { inactive: "idle" } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "model" }]],
  }, {
    taiknr: {
      variables: { saved: { text: () => "$4.10" } },
      instruments: provided === undefined ? [] : [provided],
    },
  });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, seed, 80, 0, 0), placeholder());
  assert.equal(shown(configuration, seed, 80, 0, 1), "Model: anthropic/claude-opus-4");
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.ok(parts(reported)[0]!.includes('"taiknr.usage"'), parts(reported)[0]!);
  assert.ok(parts(reported)[0]!.includes("inactive"), parts(reported)[0]!);
  assert.equal(reported[0]!.kind, "settings-inactive");
});

test("H1 two flags in one instrument", () => {
  // One flag in `format`, another in `active`: refused alone, one warning names the second flag.
  const { configuration, reported } = read({
    rowGap: 0,
    instruments: { recall: { label: "", format: "$taiknr.recallRunning", active: "$taiknr.archiving" } },
    rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
  }, { taiknr: { variables: { ...recall(() => true).variables, archiving: { text: () => "archiving", isBoolean: () => true, booleanValue: () => false } } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, seed, 80, 0, 0), placeholder());
  assert.equal(shown(configuration, seed, 80, 0, 1), "Model: anthropic/claude-opus-4");
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.equal(reported[0]!.kind, "second-flag");
  assert.ok(parts(reported)[0]!.includes("$taiknr.archiving"), parts(reported)[0]!);
});

test("H2 a second flag named in a bar", () => {
  // A bar names its variable as a format does, so `$bar(taiknr.otherFlag)` is a second flag.
  const { configuration, reported } = read({
    instruments: { recall: { label: "", format: "$taiknr.recallRunning", active: "$bar(taiknr.otherFlag)" } },
    rows: row("recall"),
  }, { taiknr: { variables: { ...recall(() => true).variables, otherFlag: { text: () => "x", isBoolean: () => true, booleanValue: () => true } } } });
  assert.equal(shown(configuration), placeholder());
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.equal(reported[0]!.kind, "second-flag");
  assert.ok(parts(reported)[0]!.includes("$taiknr.otherFlag"), parts(reported)[0]!);
});

test("H3 a threshold's own key names another flag", () => {
  // A threshold's own `inactive` counts as a second flag, wherever the first is named.
  const { configuration, reported } = read({
    instruments: {
      recall: {
        label: "", format: "$taiknr.recallRunning $bar(taiknr.pct)",
        thresholds: [{ activeAt: 50, inactive: "$taiknr.archiving" }],
      },
    },
    rows: row("recall"),
  }, {
    taiknr: {
      variables: {
        ...recall(() => true).variables,
        pct: { text: () => "60%", number: () => 60 },
        archiving: { text: () => "archiving", isBoolean: () => true, booleanValue: () => false },
      },
    },
  });
  assert.equal(shown(configuration), placeholder());
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.equal(reported[0]!.kind, "second-flag");
  assert.ok(parts(reported)[0]!.includes("$taiknr.archiving"), parts(reported)[0]!);
});

test("H4 one flag named twice", () => {
  // `format` and `active` naming the same flag is accepted, because the instrument answers to one.
  const { configuration, reported } = read(
    recallDocument({ active: "$taiknr.recallRunning" }), { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(parts(reported), []);
  assert.equal(shown(configuration), "Recall: deciding");
});

test("G6 pin: a key in a threshold the reader drops plays no part", () => {
  // A threshold above 100 is dropped by the reader, so its key neither refuses nor renders.
  const { configuration, reported } = read({
    instruments: { context: { format: "$contextPercent $bar(contextPercent)", thresholds: [{ activeAt: 150, active: "hot" }] } },
    rows: row("context"),
  });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(parts(reported), []);
  for (const readings of [{ ...seed }, { ...seed, contextUsage: { tokens: 86400, percent: 100, contextWindow: 200000 } }]) {
    assert.equal(shown(configuration, readings).includes("hot"), false, "a dropped threshold never renders");
  }
});

test("H5 pin: two flags and neither key written", () => {
  // The one-flag limit answers only which flag picks, so a document writing neither key keeps both.
  const { configuration, reported } = read({
    instruments: { llm: { label: "", format: "$ext.working · $ext.connected" } },
    rows: row("llm"),
  }, {
    ext: {
      variables: {
        working: { text: () => "working", isBoolean: () => true },
        connected: { text: () => "connected", isBoolean: () => true },
      },
    },
  });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(parts(reported), []);
  assert.equal(shown(configuration), "working · connected");
});

test("A2 pin: a document that writes neither key renders exactly what it renders today", () => {
  const { configuration, reported } = read({
    instruments: { recallState: { label: "Recall:", format: "$taiknr.recallRunning" } },
    rows: [[{ instrument: "model" }], [{ instrument: "recallState" }]],
  }, { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, seed, 80, 0, 0), "Model: anthropic/claude-opus-4");
  assert.equal(shown(configuration, seed, 80, 0, 1), "Recall: deciding");
  assert.deepEqual(parts(reported), []);
});

test("A3 pin: a definition still writes a format, so the two keys never stand in for it", () => {
  const { configuration } = read({ instruments: { recall: { active: "on", inactive: "off" } }, rows: row("blank") });
  assert.match(withWarning(configuration) ?? "",
    /was rejected \(instrument "recall" writes no format, and Jefferson ships no instrument by that name\)/);
  assert.equal(shown(configuration), placeholder());
});

test("A1 Joel's recall flag: `active` renders while the provider reports true", () => {
  // The spec's own example: label `Recall:`, format `$taiknr.recallRunning`, active `deciding`,
  // inactive `idle`, taiknr reports true → `Recall: deciding`. The provider words the flag
  // `flagged`, so the format alone would render that and only the pick renders `deciding`.
  const { configuration, reported } = read(
    recallDocument({ active: "deciding", inactive: "idle" }), { taiknr: recall(() => true, { text: () => "flagged" }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "Recall: deciding");
  assert.deepEqual(parts(reported), []);
});

test("A4 one setting, two rows: the settings belong to the instrument's name", () => {
  // The provider words the flag `flagged`, so only the pick renders `deciding`.
  const { configuration } = read({
    instruments: { recallState: { label: "Recall:", format: "$taiknr.recallRunning", active: "deciding", inactive: "idle" } },
    rows: [[{ instrument: "recallState" }], [{ instrument: "recallState" }]],
  }, { taiknr: recall(() => true, { text: () => "flagged" }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, seed, 80, 0, 0), "Recall: deciding");
  assert.equal(shown(configuration, seed, 80, 0, 1), "Recall: deciding");
});

test("B1 a flag that starts and stops", () => {
  // True renders `active`, false renders `inactive`.
  let reported: boolean | undefined = true;
  const { configuration } = read(recallDocument({ active: "on call", inactive: "round over" }), {
    taiknr: {
      variables: {
        recallRunning: {
          text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported,
        },
      },
    },
  });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, { ...seed }), "Recall: on call");
  reported = false;
  assert.equal(shown(configuration, { ...seed }), "Recall: round over");
});

test("B2 a provider's own wording is not what picks", () => {
  // The variable words false `idle`, and the row renders the document's `round over` while false.
  const { configuration } = read(
    recallDocument({ active: "on call", inactive: "round over" }), { taiknr: recall(() => false) });
  assert.equal(shown(configuration), "Recall: round over");
});

test("B3 a value once reported stays in force", () => {
  // Several renders, no further report.
  const { configuration } = read(
    recallDocument({ active: "on call", inactive: "round over" }), { taiknr: recall(() => true) });
  for (const sampledAt of [1_000, 2_000, 3_000]) {
    assert.equal(shown(configuration, { ...seed, sampledAt }), "Recall: on call", String(sampledAt));
  }
});

test("B4 the provider's own text is not consulted", () => {
  // The text resolver would throw, `active` names no variable, and the row renders `active`'s text
  // with no fault: the pick reads the field store, not the variable.
  const throwing: InternalVariable = {
    text: () => { throw new Error("no text"); },
    number: () => { throw new Error("no number"); },
    isBoolean: () => true,
    booleanValue: () => true,
  };
  const { configuration, reported } = read(
    recallDocument({ label: "", active: "deciding" }), { taiknr: { variables: { recallRunning: throwing } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "deciding");
  assert.deepEqual(parts(reported), []);
});

test("C1 the whole text replaces the format", () => {
  // The ids are gone: the chosen format is the instrument's whole text.
  const { configuration, reported } = read({
    instruments: {
      recallState: {
        label: "Recall:",
        format: "$taiknr.recallRunning · $taiknr.recallIds ids",
        active: "deciding",
      },
    },
    rows: row("recallState"),
  }, { taiknr: { variables: { ...recall(() => true).variables, recallIds: { text: () => "4" } } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "Recall: deciding");
  assert.deepEqual(parts(reported), []);
});

test("C4 the label still goes in front", () => {
  // `Recall: idle`, with the one gap. The provider words the flag `flagged`, so only the pick
  // renders `idle`.
  const { configuration } = read(
    recallDocument({ active: "deciding", inactive: "idle" }), { taiknr: recall(() => false, { text: () => "flagged" }) });
  assert.equal(shown(configuration), "Recall: idle");
});

test("C5 the style covers the chosen text", () => {
  // The instrument's background covers the label and the chosen text, and the provider words the
  // flag `flagged`, so only the pick renders `deciding`.
  const theme = fakeTheme();
  const { configuration } = read(
    recallDocument({ active: "deciding", inactive: "idle", style: { bg: "selectedBg" } }), { taiknr: recall(() => true, { text: () => "flagged" }) });
  const drawn = rendered(configuration);
  assert.ok(drawn.includes(theme.style("deciding", { bg: "selectedBg" })), drawn);
  assert.ok(drawn.includes(theme.style("Recall: ", { bg: "selectedBg" })), drawn);
});

test("D1 before the provider's first report, the state in force's format renders", () => {
  // Nothing at all where the format names only the flag.
  const { configuration, reported } = read(
    recallDocument({ active: "deciding", inactive: "idle" }), { taiknr: recall(() => undefined) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "");
  assert.deepEqual(parts(reported), []);
});

test("D2 a provider that never reports renders the format, never `inactive`", () => {
  const { configuration } = read(
    recallDocument({ active: "deciding", inactive: "idle" }), { taiknr: recall(() => undefined, { text: () => "flagged" }) });
  assert.equal(shown(configuration), "Recall: flagged");
});

test("D3 a number is no value", () => {
  // The numeric reading answers 0 and the format still renders.
  const { configuration } = read(
    recallDocument({ active: "deciding", inactive: "idle" }),
    { taiknr: recall(() => undefined, { text: () => "flagged", number: () => 0 }) });
  assert.equal(shown(configuration), "Recall: flagged", "a number does not stand in for a reported value");
});

test("E1 only active written", () => {
  // `active` while true, the state in force's format while false. The provider words the flag
  // `deciding` / `idle`, so the true assertion can only pass by the pick.
  let reported: boolean | undefined = true;
  const { configuration, reported: faults } = read(
    recallDocument({ active: "on call" }),
    { taiknr: { variables: { recallRunning: { text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported } } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, { ...seed }), "Recall: on call");
  reported = false;
  assert.equal(shown(configuration, { ...seed }), "Recall: idle");
  assert.deepEqual(parts(faults), []);
});

test("E2 only inactive written", () => {
  // `inactive` while false, the format while true.
  let reported: boolean | undefined = false;
  const { configuration } = read(
    recallDocument({ inactive: "round over" }),
    { taiknr: { variables: { recallRunning: { text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported } } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, { ...seed }), "Recall: round over");
  reported = true;
  assert.equal(shown(configuration, { ...seed }), "Recall: deciding");
});

test("E3 no warning for the missing key", () => {
  const { configuration, reported } = read(
    recallDocument({ active: "deciding" }), { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(parts(reported), []);
});

test("F3 a bar of a flag", () => {
  // `$bar(...)` names its variable as a format does.
  const { configuration } = read({
    instruments: { recallState: { label: "", format: "$bar(taiknr.recallRunning)", active: "busy" } },
    rows: row("recallState"),
  }, { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "busy");
});

test("I4 an empty string leaves the label alone", () => {
  // An empty `inactive` renders the label alone.
  const { configuration } = read(
    recallDocument({ inactive: "" }), { taiknr: recall(() => false) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "Recall:");
});

test("J1 a colour per state", () => {
  // The first text renders in the theme's `warning` foreground, and the second keeps the
  // instrument's own style.
  const theme = fakeTheme();
  let reported: boolean | undefined = true;
  const { configuration } = read(recallDocument({ active: "deciding|warning", inactive: "idle" }),
    { taiknr: { variables: { recallRunning: { text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported } } } });
  assert.ok(rendered(configuration, { ...seed }).includes(theme.style("deciding", { fg: "warning" })), rendered(configuration));
  reported = false;
  assert.equal(shown(configuration, { ...seed }), "Recall: idle");
  assert.equal(rendered(configuration, { ...seed }).includes(theme.style("idle", { fg: "warning" })), false,
    "the second keeps the instrument's own style");
});

test("J4 a timed piece in a state", () => {
  // The notice for eight seconds, then `deciding`: a state's format opens the notice path and its
  // timed piece hides at its own instant.
  const theme = fakeTheme();
  const { configuration } = read({
    instruments: { llm: { label: "", format: "$taiknr.working", active: "$timed(notice, 8) deciding" } },
    rows: row("llm"),
  }, { taiknr: { variables: { working: { text: () => "working", isBoolean: () => true, booleanValue: () => true } } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(configuration.namesNotice, true, "a state's format naming the notice opens the feed");
  const notice = { kind: "miss" as const, values: { tokens: "20k", cost: " (~$0.10)" } };
  assert.equal(rendered(configuration, { ...seed, notice, sampledAt: 4_000 }),
    `${theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" })} deciding`);
  assert.equal(rendered(configuration, { ...seed, notice, sampledAt: 8_000 }), "deciding");
});

test("J5 whitespace at a key's edges", () => {
  // `  idle  ` renders `idle`. The provider words the flag `flagged`, so only the pick renders
  // `idle`.
  const { configuration } = read(
    recallDocument({ inactive: "  idle  " }), { taiknr: recall(() => false, { text: () => "flagged" }) });
  assert.equal(shown(configuration), "Recall: idle");
});

test("L1 a threshold that writes only a format", () => {
  // The row renders the top-level `active`: the threshold inherits both keys, and the flag picks
  // before its own `format` is consulted.
  const reported: boolean = true;
  const { configuration } = read({
    instruments: {
      recallState: {
        label: "", format: "$taiknr.recallRunning $bar(taiknr.pct)", active: "on call", inactive: "resting",
        thresholds: [{ activeAt: 90, format: "busy at 90" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: layered({ pct: () => 95, reported: () => reported }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "on call");
});

test("L2 a threshold's format where the top level writes one key", () => {
  // The threshold's `format` renders, because the state in force carries no `inactive` for the
  // reported value.
  const { configuration } = read({
    instruments: {
      recallState: {
        label: "", format: "$taiknr.recallRunning $bar(taiknr.pct)", active: "on call",
        thresholds: [{ activeAt: 90, format: "busy at 90" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: layered({ pct: () => 95, reported: () => false }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "busy at 90");
});

test("L3 a threshold's own two keys", () => {
  // The row renders that threshold's `active`.
  const { configuration } = read({
    instruments: {
      recallState: {
        label: "", format: "$taiknr.recallRunning $bar(taiknr.pct)",
        thresholds: [{ activeAt: 70, active: "surging", inactive: "quiet" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: layered({ pct: () => 75, reported: () => true }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "surging");
});

test("L4 a key the threshold leaves out comes from the top level", () => {
  // The row renders the top-level `inactive`.
  const { configuration } = read({
    instruments: {
      recallState: {
        label: "", format: "$taiknr.recallRunning $bar(taiknr.pct)", inactive: "round over",
        thresholds: [{ activeAt: 70, active: "surging" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: layered({ pct: () => 75, reported: () => false }) });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "round over");
});

test("Q5 a fault from an extension only `active` names is contained", () => {
  // An extension named only in `active` wraps the instrument, so a fault from it cannot escape the
  // row: the row renders nothing and one fault names the extension.
  const { configuration, reported } = read({
    instruments: { llm: { label: "", format: "$model", active: "$taiknr.working" } },
    rows: row("llm"),
  }, { taiknr: { variables: {
    working: {
      text: () => "working", isBoolean: () => true,
      booleanValue: () => { throw new Error("no report"); },
    },
  } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration), "", "the row renders nothing rather than letting the fault escape");
  assert.equal(parts(reported).length, 1, JSON.stringify(parts(reported)));
  assert.ok(parts(reported)[0]!.includes("taiknr"), parts(reported)[0]!);
});

test("J2 a bar in one state", () => {
  // The bar draws where that format puts it, with 60% filled at `pct` 60; while the flag is false
  // the format renders and the instrument takes the width its text needs.
  let reported: boolean | undefined = true;
  const { configuration } = read({
    instruments: { recallState: { label: "", format: "$taiknr.recallRunning", active: "$bar(taiknr.pct)" } },
    rows: row("recallState"),
  }, { taiknr: { variables: {
    recallRunning: { text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported },
    pct: { text: () => "60%", number: () => 60 },
  } } });
  assert.equal(withWarning(configuration), undefined);
  assert.equal(shown(configuration, { ...seed }, 100), "\u2588".repeat(60) + "\u2591".repeat(40));
  reported = false;
  assert.equal(shown(configuration, { ...seed }, 100), "idle", "no state draws a bar while the flag is false");
  assert.equal(cellOf(configuration).fills({ ...seed }), false, "the instrument takes the width its text needs");
});

test("J3 thresholds a state's bar makes acceptable", () => {
  // Accepted on the strength of a bar only `active` draws: with the flag false the row renders
  // `idle, busy` where `pct` reads 60, and the top-level format's own text where it reads 40.
  let pct = 60;
  const { configuration, reported } = read({
    instruments: {
      recallState: {
        label: "", format: "$taiknr.recallRunning", active: "$bar(taiknr.pct) deciding",
        thresholds: [{ activeAt: 50, inactive: "idle, busy" }],
      },
    },
    rows: row("recallState"),
  }, { taiknr: { variables: {
    recallRunning: { text: () => "idle", isBoolean: () => true, booleanValue: () => false },
    pct: { text: () => `${pct}%`, number: () => pct },
  } } });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(parts(reported), []);
  assert.equal(shown(configuration, { ...seed }), "idle, busy");
  pct = 40;
  assert.equal(shown(configuration, { ...seed }), "idle", "the top-level format renders at 40");
});

// ---- The read's facts and the file's state (design D2, D3) --------------------------------------

test("redgreen Q6 the unreadable file's warning is the phrase, and no parser message is kept", () => {
  // The unreadable warning's words are pinned before they move into `fileStateWarning`: the phrase
  // alone, the path, and nothing of the parser's own message (design D2).
  const read = readDocument("{");
  assert.equal(withWarning(read), `pi-jefferson: ${read.path} could not be read or parsed; rendering the default row`);
  assert.equal(withWarning(read)?.includes("JSON"), false, "no parser message is kept");
  // A file that cannot be read at all answers the same words: the catch is about both failures.
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const agentPath = join(dir, "pi-jefferson.json");
  mkdirSync(agentPath);
  const { source } = configurationSource({
    agentPath,
    projectPath: join(dir, "missing.json"),
    projectTrusted: false,
    theme: fakeTheme(),
  });
  const unreadable = readConfiguration(source);
  assert.equal(withWarning(unreadable), `pi-jefferson: ${agentPath} could not be read or parsed; rendering the default row`);
});

test("redgreen Q5 the read's result carries the file's state, a rejection's reason verbatim", () => {
  // The state is one home: with it on the result, a second copy of the reason inside a warning string
  // would be the same fact twice (design D2).
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const absent = readConfiguration(configurationSource({
    agentPath: join(dir, "missing-agent.json"),
    projectPath: join(dir, "missing-project.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  }).source);
  assert.deepEqual(absent.file, { kind: "none" }, "no file at all");
  assert.deepEqual(readDocument("{").file, { kind: "unreadable" }, "a malformed file");
  assert.deepEqual(readDocument({ rows: "not a list" }).file,
    { kind: "rejected", reason: "the rows value is not a list" }, "a rejected file, with its reason verbatim");
  assert.deepEqual(readDocument({ rows: [[{ instrument: "model" }]] }).file,
    { kind: "accepted", rows: true }, "an accepted file that places rows");
  assert.deepEqual(readDocument({}).file, { kind: "accepted", rows: false },
    "an accepted file that places no rows, which is not the same state as no file");
});

test("redgreen Q7 a warning naming an unknown instrument and a waiting one keeps its one envelope and order", () => {
  // The accepted file's warning has one composer, and its text, order and prefixes do not move when
  // its parts start coming from the outcome rule's two sentence functions (design D3).
  const read = readDocument({
    instruments: { model: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }], [{ instrument: "brnach" }]],
  });
  assert.equal(acceptedWarning(read.path, read.unknownNames, read.pendingNamespaces),
    `pi-jefferson: ${read.path} row 2: "brnach" is not a known instrument; "model" names taiknr, which has not registered`);
});

test("redgreen Q6 fileStateWarning is byte-identical to the two warnings the read held", () => {
  // One composer per warning, and each state's words are the words the read wrote before: the
  // unreadable phrase is a constant, because two homes for it would drift (design D2).
  const path = "/tmp/x/pi-jefferson.json";
  assert.equal(UNREADABLE, "could not be read or parsed");
  assert.equal(fileStateWarning(path, { kind: "unreadable" }),
    `pi-jefferson: ${path} could not be read or parsed; rendering the default row`);
  assert.equal(fileStateWarning(path, { kind: "rejected", reason: "the rows value is not a list" }),
    `pi-jefferson: ${path} was rejected (the rows value is not a list); rendering the default row`);
  assert.equal(fileStateWarning(path, { kind: "none" }), undefined, "no file says nothing");
  assert.equal(fileStateWarning(path, { kind: "accepted", rows: true }), undefined, "an accepted file's warning is acceptedWarning's");
  assert.equal(fileStateWarning(path, { kind: "accepted", rows: false }), undefined);
  // The words are the read's own: both failures a real read finds answer the pinned text.
  const unreadable = readDocument("{");
  assert.equal(fileStateWarning(unreadable.path, unreadable.file),
    `pi-jefferson: ${unreadable.path} could not be read or parsed; rendering the default row`);
  const rejected = readDocument({ rows: "not a list" });
  assert.equal(fileStateWarning(rejected.path, rejected.file),
    `pi-jefferson: ${rejected.path} was rejected (the rows value is not a list); rendering the default row`);
});

test("redgreen Q1 every placement carries its own static facts and its cell's very holder", () => {
  // The facts the reference shows about a placement live on the read's result, and each holds the same
  // holder object its cell holds, so a late registration's write reaches both (design D2, D4).
  const rowsOf = (counts: readonly number[]) => counts.map(count => Array.from({ length: count },
    () => ({ instrument: "blank" })));
  const read = readDocument({ rows: rowsOf([6, 6, 11]) });
  assert.deepEqual(read.rows.map(row => row.cells.length), [6, 6, 10], "the ceiling truncates the third row's cells");
  assert.equal(read.placements.length, 23, "every instrument a row writes is a placement");
  const of = (row: number, position: number) => read.placements.find(one => one.row === row && one.position === position);
  for (const placement of read.placements.filter(one => one.row < 3 || one.position <= 10)) {
    const cell = read.rows[placement.row - 1]?.cells[placement.position - 1];
    assert.equal(placement.holder, cell?.holder, `${placement.row}:${placement.position} holds its cell's holder`);
    assert.notEqual(placement.holder, undefined);
  }
  assert.equal(of(3, 11)?.holder, undefined, "an instrument past its row's tenth has no holder");
  assert.equal(of(3, 11)?.written, "blank", "and still says what the row wrote");
  assert.deepEqual(read.placements.filter(one => one.row === 1).map(one => one.position), [1, 2, 3, 4, 5, 6],
    "a row of six marks nothing as past the ceiling");
});

test("redgreen Q2 the default row's ten placements are written blank and carry the fallback's name", () => {
  // Where the default row shows, its placements go through the same rule as any other: the first ten
  // holders are the very objects its cells hold, so Rows reads one list (design D2).
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const absent = readConfiguration(configurationSource({
    agentPath: join(dir, "missing-agent.json"),
    projectPath: join(dir, "missing-project.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  }).source);
  assert.equal(absent.placements.length, DEFAULT_CELLS);
  assert.deepEqual(absent.placements.map(one => one.written), Array.from({ length: 10 }, () => "blank"));
  assert.deepEqual(absent.placements.map(one => one.full), Array.from({ length: 10 }, () => FALLBACK.name));
  assert.deepEqual(absent.placements.map(one => [one.row, one.position]),
    Array.from({ length: 10 }, (_, at) => [1, at + 1]));
  for (const placement of absent.placements) {
    assert.equal(placement.holder, absent.rows[0]?.cells[placement.position - 1]?.holder,
      "the very holder object, not its `current`");
  }
  // The three states that show the default row place the same ten.
  for (const document of ["{", { rows: "not a list" }, {}]) {
    const read = readDocument(document);
    assert.equal(read.placements.length, DEFAULT_CELLS, JSON.stringify(document));
    for (const placement of read.placements) {
      assert.equal(placement.holder, read.rows[0]?.cells[placement.position - 1]?.holder, JSON.stringify(document));
    }
  }
});

test("redgreen A2b the placement's holder is its cell's holder, and a style-only threshold keeps its format", () => {
  // Through a real read: the reference reaches the bound instrument through the placement it already
  // has, and the format in force is the picked state's own (design D4).
  const held = readDocument({
    instruments: {
      context: {
        label: "",
        format: "$contextPercent",
        thresholds: [
          { activeAt: 80, format: "$bar(contextPercent) hot" },
          { activeAt: 90, style: { fg: "error" } },
        ],
      },
    },
    rows: [[{ instrument: "context" }]],
  });
  assert.equal(withWarning(held), undefined, "the document is accepted");
  const holder = held.placements[0]?.holder;
  assert.equal(holder, held.rows[0]?.cells[0]?.holder, "the very holder object its cell holds");
  const theme = fakeTheme();
  const at = (percent: number): Readings => ({
    ...seed, contextUsage: { tokens: 1, percent, contextWindow: 200_000 },
  });
  assert.equal(holder?.current.drawn(at(95), 80, theme).format, "$contextPercent",
    "a threshold writing only a style keeps the top level's written format");
  assert.equal(holder?.current.drawn(at(85), 80, theme).format, "$bar(contextPercent) hot",
    "and the threshold at 80 puts its own in force");
});

test("redgreen codebase-CB-1 the format Rows shows is the flag's own state, through a real read", () => {
  // The `active` text is the state in force while the flag reports true, and `inactive`'s while it
  // reports false: the written format follows the pick, not the top level (design D4).
  let reported: boolean | undefined = true;
  const { configuration } = read(recallDocument({ active: "on call", inactive: "round over" }), {
    taiknr: {
      variables: {
        recallRunning: {
          text: () => reported === true ? "deciding" : "idle", isBoolean: () => true, booleanValue: () => reported,
        },
      },
    },
  });
  const theme = fakeTheme();
  const holder = configuration.placements[0]?.holder;
  assert.equal(holder?.current.drawn({ ...seed }, 30, theme).format, "on call");
  reported = false;
  assert.equal(holder?.current.drawn({ ...seed }, 30, theme).format, "round over");
});

test("redgreen Q3 a refused name's part is kept under its full name", () => {
  // A refusal is final and its words are the read's own: the reference shows them verbatim, so the
  // part is kept where the read and the join write it, keyed by the full name (design D2, D3).
  const declaration = { name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS };
  const atRead = readWithProvider({
    instruments: { "taiknr.savings": { format: "$taiknr.nope" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  }, { taiknr: { saved: { text: () => "$4.10" } } }, [declaration]);
  assert.deepEqual([...atRead.configuration.refusals], [[
    "taiknr.savings",
    '"taiknr.savings"\'s format names $taiknr.nope, which taiknr does not provide; it renders blank',
  ]], "a refusal found as the read ran");
  // A refusal found at the late join lands in the same map.
  const late = readWithProvider({
    instruments: { llm: { format: "$taiknr.nosuch" } },
    rows: [[{ instrument: "llm" }]],
  }, {});
  assert.equal(late.configuration.refusals.size, 0, "nothing is refused while taiknr has not registered");
  late.registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.deepEqual([...late.configuration.refusals], [[
    "jefferson.custom.llm",
    '"llm"\'s format names $taiknr.nosuch, which taiknr does not provide',
  ]], "a refusal found at the join");
  // The states with no document, and one with a document that places no rows.
  for (const document of ["{", { rows: "not a list" }, {}]) {
    assert.equal(readDocument(document).refusals.size, 0, JSON.stringify(document));
  }
  const blockOnly = readWithProvider({ instruments: { "taiknr.savings": { format: "$taiknr.nope" } } },
    { taiknr: { saved: { text: () => "$4.10" } } }, [declaration]);
  assert.deepEqual([...blockOnly.configuration.refusals.keys()], ["taiknr.savings"],
    "an accepted file placing no rows holds the block's refusals");
});

test("redgreen Q4 the definitions in force carry the key, the full name and the format as written", () => {
  // The reference lists a definition with the format the file wrote, whitespace and tab included, and
  // says why a refused one renders blank, so the facts are the read's own (design D2).
  const read = readDocument({
    instruments: { pomodoro: { format: "  $contextPercent\t" } },
    rows: [[{ instrument: "pomodoro" }]],
  });
  assert.deepEqual(read.definitions,
    [{ key: "pomodoro", name: "jefferson.custom.pomodoro", format: "  $contextPercent\t" }]);
  // A definition refused for its own instrument channel is still a definition the file wrote.
  const refused = readWithProvider({
    instruments: { pomodoro: { format: "$taiknr.x" } },
    rows: [[{ instrument: "pomodoro" }]],
  }, { taiknr: { saved: { text: () => "s" } } });
  assert.deepEqual(refused.configuration.definitions,
    [{ key: "pomodoro", name: "jefferson.custom.pomodoro", format: "$taiknr.x" }]);
  assert.deepEqual([...refused.configuration.refusals.keys()], ["jefferson.custom.pomodoro"],
    "while the refusal holds its full name");
  assert.deepEqual(readDocument({}).definitions, [], "a file that defines nothing defines nothing");
});

test("redgreen Q8 a pending entry carries the full name beside the spelling the warning quotes", () => {
  // The rule matches every per-name fact by the placement's full name, and a row's spelling need not
  // be that name: the entry carries both (design D3).
  const { configuration } = readAwaiting({
    instruments: { pomodoro: { format: "$nope.x" } },
    rows: [[{ instrument: "jefferson.custom.pomodoro" }]],
  });
  assert.deepEqual(configuration.pendingNamespaces, [{
    written: "jefferson.custom.pomodoro", normalized: "jefferson.custom.pomodoro", extension: "nope",
  }], "the row's spelling, and the name it means");
  // A row-only name waits on its own registration, and its full name is the default one.
  const rowOnly = readAwaiting({
    instruments: { model: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.deepEqual(rowOnly.configuration.pendingNamespaces, [{
    written: "model", normalized: "jefferson.default.model", extension: "taiknr",
  }], "a bare row name means the shipped one");
  // A name that waits on nothing is in no entry.
  const settled = readDocument({ instruments: { pomodoro: { format: "$contextPercent" } }, rows: [[{ instrument: "pomodoro" }]] });
  assert.deepEqual(settled.pendingNamespaces, []);
});

test("redgreen M13 the read carries the locale it accepted, and none for a file it did not", () => {
  // The reference's `Number` examples format in the locale that installed the footer, so the read
  // answers it beside the rows: a file that names one, an accepted file that writes none, and the
  // three states that bind no locale at all (design D6).
  assert.equal(readDocument({ locale: "de-DE" }).locale, "de-DE", "an accepted file's own tag");
  assert.equal(readDocument({ rows: [] }).locale, undefined, "an accepted file that writes none");
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const absent = readConfiguration(configurationSource({
    agentPath: join(dir, "missing-agent.json"),
    projectPath: join(dir, "missing-project.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  }).source);
  assert.equal(absent.file.kind, "none");
  assert.equal(absent.locale, undefined, "no file at all");
  const unreadable = readDocument("{");
  assert.equal(unreadable.file.kind, "unreadable");
  assert.equal(unreadable.locale, undefined, "a file that could not be parsed");
  // A rejection discards the whole document, so a valid tag written beside the fault is not kept:
  // the default row's instruments bind with no locale, and the examples must match them (D6).
  const rejected = readDocument({ locale: "de-DE", rowGap: 99 });
  assert.equal(rejected.file.kind, "rejected");
  assert.equal(rejected.locale, undefined, "a rejected file's valid tag is not kept");
});

test("redgreen look-B5 every placement carries the alignment its row wrote, past the tenth included", () => {
  // The card says where a placement sits, so the read hands the alignment on beside the row and the
  // position, and an entry past its row's tenth keeps the alignment the document wrote (design D4).
  const read = readDocument({
    rows: [
      [{ instrument: "blank" }, { instrument: "blank", align: "right" }, { instrument: "blank", align: "center" }],
      Array.from({ length: 11 }, () => ({ instrument: "blank", align: "center" })),
    ],
  });
  assert.deepEqual(read.placements.filter(one => one.row === 1).map(one => one.align), ["left", "right", "center"]);
  assert.equal(read.placements.find(one => one.row === 2 && one.position === 11)?.align, "center",
    "an eleventh placement keeps the alignment the document wrote");
  // An omitted alignment is the left one, and the no-file default row places ten of them.
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  const absent = readConfiguration(configurationSource({
    agentPath: join(dir, "missing-agent.json"),
    projectPath: join(dir, "missing-project.json"),
    projectTrusted: true,
    theme: fakeTheme(),
  }).source);
  assert.deepEqual(absent.placements.map(one => one.align), Array.from({ length: DEFAULT_CELLS }, () => "left"));
});

// ---- A calculation's operands are names the gates read ------------------------------------------

test("FA-C1 an operand's namespace holds the instrument, which renders after the registration", () => {
  const { configuration, registry } = readWithProvider({
    instruments: { llm: { label: "", format: "$calc(taiknr.saved * 2)" } },
    rows: row("llm"),
  }, {});
  assert.equal(withWarning(configuration), undefined);
  // The instrument is held on the namespace its operand names, so the operator's own name reaches
  // the pending list exactly as a `$taiknr.saved` in text does.
  assert.deepEqual(configuration.pendingNamespaces.map(pending => pending.extension), ["taiknr"]);
  const cell = configuration.rows[0]!.cells[0]!;
  assert.equal(cell.holder.current.render(seed, 80, fakeTheme()), DEFAULT_CELL_TEXT, "held while taiknr is pending");
  registry.accept("taiknr", { saved: { text: () => "4.10", number: () => 4.1 } }, []);
  assert.equal(cell.holder.current.render(seed, 80, fakeTheme()), "8.2", "one warning, and the value once it registers");
});

test("FA-C2 a calculated bar is a bar, so thresholds and fill load on it", () => {
  const held = readDocument({
    instruments: {
      context: { label: "", format: "$bar(50 + 50)", thresholds: [{ activeAt: 90, fill: { fg: "error" } }] },
    },
    rows: row("context"),
  });
  assert.equal(withWarning(held), undefined, "a calculated bar accepts thresholds and fill");
  const drawn = rendered(held, seed, 20);
  assert.equal(stripTerminalSequences(drawn), "█".repeat(20));
  assert.equal(drawn, fakeTheme().style("█".repeat(20), { fg: "error" }), "100 takes the threshold at 90");
});

test("FA-C3 a composed operand makes formats usable and opens the notice feed", () => {
  const notice = readDocument({
    instruments: {
      notice: { label: "", format: "$calc(notice + 1)", formats: { miss: "Cache miss: $tokens tokens$cost" } },
    },
    rows: row("notice"),
  });
  assert.equal(withWarning(notice), undefined);
  assert.equal(notice.namesNotice, true, "the operand opens the notice subscriptions");
  const cell = notice.rows[0]!.cells[0]!;
  const withNotice: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "1200", cost: "$0.03" } } };
  assert.equal(stripTerminalSequences(cell.holder.current.render(withNotice, 80, fakeTheme())), "?",
    "a composed operand is known by its kind text and carries no number");
  assert.equal(cell.holder.current.render(seed, 80, fakeTheme()), "", "no notice means no kind text, so it blanks");

  // The bar half, beside the `$bar(notice)` case: an empty dim track while a notice shows, and
  // nothing at all while none does.
  const bar = readDocument({ instruments: { notice: { label: "", format: "$bar(notice + 1)" } }, rows: row("notice") });
  assert.equal(withWarning(bar), undefined);
  assert.equal(bar.namesNotice, true);
  const barCell = bar.rows[0]!.cells[0]!;
  assert.equal(stripTerminalSequences(barCell.holder.current.render(withNotice, 20, fakeTheme())), "░".repeat(20));
  assert.equal(barCell.holder.current.render(seed, 20, fakeTheme()), "");
});

test("FA-C4 a Boolean operand names the flag, and two operands are two flags", () => {
  const { configuration, reported } = read({
    instruments: { recallState: { label: "", format: "$calc(taiknr.recallRunning * 100)", active: "busy" } },
    rows: row("recallState"),
  }, { taiknr: recall(() => true) });
  assert.equal(withWarning(configuration), undefined);
  assert.deepEqual(reported, [], "one Boolean operand names the flag, so active is usable");
  assert.equal(shown(configuration), "busy");
  // A calculation in `inactive` renders while the flag reads false, so all three of a state's keys
  // take one (statusline, "Calculations in thresholds, active, inactive, and provider defaults").
  const idle = read({
    instruments: {
      recallState: {
        label: "", format: "$calc(taiknr.recallRunning * 100)", active: "busy", inactive: "$calc(2 + 2)",
      },
    },
    rows: row("recallState"),
  }, { taiknr: recall(() => false) });
  assert.deepEqual(idle.reported, []);
  assert.equal(shown(idle.configuration), "4");
  // A flag operand beside a calculated bar in `active`: the state draws its own text and its own bar,
  // and the Boolean's no-number leaves the track empty rather than refusing the pair as two bars.
  const barred = read({
    instruments: {
      recallState: {
        label: "",
        format: "$bar(taiknr.recallRunning * 100)",
        active: "busy $bar(taiknr.recallRunning * 100)",
      },
    },
    rows: row("recallState"),
  }, { taiknr: recall(() => true) });
  assert.deepEqual(barred.reported, []);
  assert.equal(shown(barred.configuration, seed, 20), "busy " + "░".repeat(15));
  // Two flag operands are refused as naming two flags, and the pair is the second one met.
  const two = read({
    instruments: { recallState: { label: "", format: "$calc(taiknr.recallRunning + taiknr.otherFlag)", active: "busy" } },
    rows: row("recallState"),
  }, { taiknr: { variables: { ...recall(() => true).variables, otherFlag: { text: () => "x", isBoolean: () => true, booleanValue: () => true } } } });
  assert.equal(shown(two.configuration), placeholder());
  assert.deepEqual(parts(two.reported), ['instrument "recallState" names two flags: $taiknr.otherFlag']);
});

test("FA-C5 an operand the provider does not provide refuses that instrument alone", () => {
  for (const format of ["$calc(taiknr.nosuch + 1)", "$bar(taiknr.nosuch / 2)"]) {
    const { configuration, reported } = readWithProvider({
      instruments: { llm: { format } },
      rows: [[{ instrument: "llm" }], [{ instrument: "model" }]],
    }, { taiknr: { saved: { text: () => "$4.10" } } });
    assert.equal(withWarning(configuration), undefined, format);
    assert.equal(configuration.rows[0]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()), DEFAULT_CELL_TEXT, format);
    assert.equal(configuration.rows[1]?.cells[0]?.holder.current.render(seed, 80, fakeTheme()),
      "Model: anthropic/claude-opus-4", "the rest of the document renders");
    assert.deepEqual(reported, [{
      scope: "jefferson.custom.llm",
      kind: "unknown-provider-name",
      part: '"llm"\'s format names $taiknr.nosuch, which taiknr does not provide',
    }], format);
  }
});

test("FA-C6 a calculation in a notice kind's plain text is refused naming the kind", () => {
  rejected({ instruments: { notice: { formats: { miss: "$calc(1 + 1)" } } } },
    '"notice"\'s formats.miss puts a calculation in a plain format: "$calc(1 + 1)"');
  // A bare `$calc` with no `(` stays a value name, and takes the value row rather than a
  // calculation's refusal.
  rejected({ instruments: { notice: { formats: { miss: "$calc" } } } },
    '"notice"\'s formats.miss names a value its composed variable does not carry: "$calc"');
});

// ---- The compaction limit and the compaction count (tasks 2.6, 2.7) ------------------------------

/** One readings literal at the limit the case names, over the usage the case names. */
function atLimit(limit: number | undefined, usage: Readings["contextUsage"] = seed.contextUsage): Readings {
  return { ...seed, contextUsage: usage, compactionLimit: limit };
}

/** A 200,000-token window with `tokens` in use, as the host reports it; `null` is after a compaction. */
function usageOf(tokens: number | null, contextWindow = 200_000): Readings["contextUsage"] {
  return { tokens, percent: tokens === null ? null : (tokens / contextWindow) * 100, contextWindow };
}

/**
 * One row's cells, each rendered at the width the case names for it and stripped of terminal
 * sequences. The document is asserted accepted first, so a case's red is the refusal it would get
 * from a format naming a variable Jefferson does not provide.
 */
function renderedCells(document: unknown, readings: Readings, widths: number[]): string[] {
  const held = readDocument(document);
  const warning = withWarning(held);
  assert.equal(warning, undefined, `the document is accepted: ${warning}`);
  return (held.rows[0]?.cells ?? []).map((cell, index) =>
    stripTerminalSequences(cell.holder.current.render(readings, widths[index] ?? 80, fakeTheme())));
}

test("A27 the limit's own text is the compact count the window writes", () => {
  // A 1,000,000-token window and a 600,000-token reserve leave 400,000, which writes as `$contextWindow`
  // writes 400,000 (spec "The limit's own text").
  assert.deepEqual(
    renderedCells({
      instruments: { compactLimit: { label: "", format: "$compactionLimit" } },
      rows: [[{ instrument: "compactLimit" }]],
    }, atLimit(400_000, usageOf(200_000, 1_000_000)), [80]),
    ["400k"],
  );
});

test("A28 a negative limit writes a hyphen-minus before its compact magnitude", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { compactLimit: { label: "", format: "$compactionLimit" } },
      rows: [[{ instrument: "compactLimit" }]],
    }, atLimit(-400_000), [80]),
    ["-400k"],
  );
});

test("A29 context measured against the limit fills the bar's share of the row", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { context: { label: "", format: "$bar(contextTokens / compactionLimit * 100)" } },
      rows: [[{ instrument: "context" }]],
    }, atLimit(400_000, usageOf(200_000, 1_000_000)), [20]),
    ["█".repeat(10) + "░".repeat(10)],
  );
});

test("A30 a reserve past the window writes a negative ratio", () => {
  assert.deepEqual(
    renderedCells({
      locale: "en-US",
      instruments: { context: { label: "", format: "$calc(contextTokens / compactionLimit * 100)" } },
      rows: [[{ instrument: "context" }]],
    }, atLimit(-400_000, usageOf(100_000)), [80]),
    ["-25"],
  );
});

test("A31 a negative limit against the bar draws an empty track and keeps its label", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { toward: { label: "Toward:", format: "$bar(contextTokens / compactionLimit * 100)" } },
      rows: [[{ instrument: "toward" }]],
    }, atLimit(-400_000, usageOf(100_000)), [20]),
    ["Toward: " + "░".repeat(12)],
  );
});

test("A32 a limit of exactly zero renders zero", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { compactLimit: { label: "", format: "$compactionLimit" } },
      rows: [[{ instrument: "compactLimit" }]],
    }, atLimit(0), [80]),
    ["0"],
  );
});

test("A33 a zero limit against the ratio writes a question mark and the instrument stays", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { used: { label: "Used:", format: "$calc(contextTokens / compactionLimit * 100)" } },
      rows: [[{ instrument: "used" }]],
    }, atLimit(0, usageOf(100_000)), [80]),
    ["Used: ?"],
  );
});

test("A34 a zero limit against the bar draws an empty track and keeps its label", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { toward: { label: "Toward:", format: "$bar(contextTokens / compactionLimit * 100)" } },
      rows: [[{ instrument: "toward" }]],
    }, atLimit(0, usageOf(100_000)), [20]),
    ["Toward: " + "░".repeat(12)],
  );
});

test("A35 after a compaction the limit renders and the ratio does not", () => {
  // pi reports a null token count with a known window, so the limit stays known and only the usage
  // is missing (spec "After a compaction"; ruling 9).
  const document = {
    instruments: {
      compactLimit: { label: "", format: "$compactionLimit" },
      used: { label: "Used:", format: "$calc(contextTokens / compactionLimit * 100)" },
      toward: { label: "Toward:", format: "$bar(contextTokens / compactionLimit * 100)" },
    },
    rows: [[{ instrument: "compactLimit" }, { instrument: "used" }, { instrument: "toward" }]],
  };
  assert.deepEqual(renderedCells(document, atLimit(170_000, usageOf(null)), [80, 80, 20]),
    ["170k", "Used: ?", "Toward: " + "░".repeat(12)]);
});

test("A36 automatic compaction off blanks the instrument, label included", () => {
  const off = atLimit(undefined);
  assert.deepEqual(
    renderedCells({
      instruments: { compactLimit: { label: "Limit:", format: "$compactionLimit" } },
      rows: [[{ instrument: "compactLimit" }]],
    }, off, [80]),
    [""],
  );
});

test("A37 no context usage blanks the instrument, never a question mark and never the window", () => {
  const none: Readings = { ...seed, contextUsage: undefined, compactionLimit: undefined };
  assert.deepEqual(
    renderedCells({
      instruments: { compactLimit: { label: "Limit:", format: "$compactionLimit" } },
      rows: [[{ instrument: "compactLimit" }]],
    }, none, [80]),
    [""],
  );
});

test("A38 a neighbour in the row still renders when the limit's instrument blanks", () => {
  assert.deepEqual(
    renderedCells({
      instruments: {
        compactLimit: { label: "Limit:", format: "$compactionLimit" },
        window: { label: "Window:", format: "$contextWindow" },
      },
      rows: [[{ instrument: "compactLimit" }, { instrument: "window" }]],
    }, atLimit(undefined), [80, 80]),
    ["", "Window: 200k"],
  );
});

test("the limit's number is unrounded", () => {
  // The limit pi's default reserve leaves of a 200,000-token window is 183,616, which the text writes
  // as `184k`; the number a calculation reads is the whole figure, so the subtraction lands on 0.
  assert.deepEqual(
    renderedCells({
      instruments: { limit: { label: "", format: "$compactionLimit $calc(compactionLimit - 183616)" } },
      rows: [[{ instrument: "limit" }]],
    }, atLimit(183_616), [80]),
    ["184k 0"],
  );
});

test("A39 the compaction count is the branch's whole number", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { compacted: { label: "", format: "$compactions" } },
      rows: [[{ instrument: "compacted" }]],
    }, { ...seed, compactions: 2 }, [80]),
    ["2"],
  );
});

test("A40 a session with no compaction renders zero", () => {
  assert.deepEqual(
    renderedCells({
      instruments: { compacted: { label: "", format: "$compactions" } },
      rows: [[{ instrument: "compacted" }]],
    }, { ...seed, compactions: 0 }, [80]),
    ["0"],
  );
});

test("A41 a timed count shows for eight seconds after the count changes", () => {
  const document = {
    instruments: { compacted: { label: "", format: "$timed(compactions, 8)" } },
    rows: [[{ instrument: "compacted" }]],
  };
  const readings: Readings = { ...seed, compactions: 1, instants: { ...zeroInstants, compactions: 1_000 } };
  assert.deepEqual(renderedCells(document, { ...readings, sampledAt: 8_999 }, [80]), ["1"],
    "one millisecond before eight seconds");
  assert.deepEqual(renderedCells(document, { ...readings, sampledAt: 9_000 }, [80]), [""],
    "and hidden at eight seconds");
});

test("A42 a first render shows the count the session restored with", () => {
  // The first sample is the value's first change, so a restored session's count is timed from it.
  const readings: Readings = {
    ...seed, compactions: 2, instants: { ...zeroInstants, compactions: 5_000 }, sampledAt: 5_000,
  };
  assert.deepEqual(renderedCells({
    instruments: { compacted: { label: "", format: "$timed(compactions, 8)" } },
    rows: [[{ instrument: "compacted" }]],
  }, readings, [80]), ["2"]);
});

test("A43 a leaf move that lowers the count is timed too", () => {
  const document = {
    instruments: { compacted: { label: "", format: "$timed(compactions, 8)" } },
    rows: [[{ instrument: "compacted" }]],
  };
  const readings: Readings = { ...seed, compactions: 1, instants: { ...zeroInstants, compactions: 1_000 } };
  assert.deepEqual(renderedCells(document, { ...readings, sampledAt: 8_999 }, [80]), ["1"],
    "no compaction landed, and the count changed");
  assert.deepEqual(renderedCells(document, { ...readings, sampledAt: 9_000 }, [80]), [""]);
});

test("A44 an equal count does not restart the timed piece", () => {
  const readings: Readings = { ...seed, compactions: 1, instants: { ...zeroInstants, compactions: 1_000 } };
  assert.deepEqual(renderedCells({
    instruments: { compacted: { label: "", format: "$timed(compactions, 8)" } },
    rows: [[{ instrument: "compacted" }]],
  }, { ...readings, sampledAt: 20_000 }, [80]), [""], "an unchanged count is not a change");
});

test("A45 a document written before this change renders as it rendered", () => {
  // The two new names are additive: a document that names neither renders exactly as it did, because
  // only a variable a format names can blank an instrument (spec "A document written before this
  // change"; ADR 0020). The limit reads unknown here, as every live fixture's does.
  const held = readDocument({
    instruments: { usage: { label: "Context: ", format: "$contextTokens/$contextWindow" } },
    rows: [[{ instrument: "usage" }, { instrument: "model" }]],
  });
  assert.equal(withWarning(held), undefined);
  assert.deepEqual(
    held.rows[0]?.cells.map(cell => stripTerminalSequences(cell.holder.current.render(seed, 80, fakeTheme()))),
    ["Context: 86.4k/200k", "Model: anthropic/claude-opus-4"],
  );
});
