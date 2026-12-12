import assert from "node:assert/strict";
import { test } from "node:test";

import { stripTerminalSequences } from "@earendil-works/pi-tui";

import {
  DEFAULT_CELL_TEXT, type InstrumentDeclaration,
} from "../extensions/jefferson/components/instruments/instrument.ts";
import type { BoundInstrument } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import type { Row } from "../extensions/jefferson/components/row/row.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import { blank } from "../extensions/jefferson/components/instruments/blank.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import { shippedInstrument } from "./shipped-instrument.ts";
import type { Notice } from "../extensions/jefferson/data/notice.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { foregroundCheck, parseFormat, parsePlain, type Parsed } from "../extensions/jefferson/format.ts";
import type { Fault } from "../extensions/jefferson/faults.ts";
import { layerThreshold } from "../extensions/jefferson/thresholds.ts";
import { OFFERED_OPTIONS } from "../extensions/jefferson/components/instruments/instrument.ts";
import { fakeTheme } from "./fake-theme.ts";
import { lookupWith } from "./lookup.ts";

/** Every instant a store created at 0 holds: these fixtures read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

const fgCheck = foregroundCheck(fakeTheme());

/** The shared set every case parses against. */
const set = lookupWith();

/** The composed value names a notice kind's text may write. */
const noticeValues = Object.keys(SHIPPED.variables.notice!.composed!.values);

/** One kind text, parsed as a plain format against the notice's own values. */
function plainOf(format: string, kind = "miss") {
  return parsePlain(noticeValues, kind, format);
}

const seed: Readings = {
  provider: "anthropic", model: "claude-opus-4", thinkingLevel: "high",
  cwd: "/Users/joelleibow/Projects/pi-jefferson", home: "/Users/joelleibow",
  branch: "main", sessionName: "refactor footer",
  statuses: new Map([["b", "idle"], ["a", "3 tasks"]]),
  contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 },
  totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 },
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  compactionLimit: undefined,
  compactions: 0,
  instants: zeroInstants,
  sampledAt: 0,
};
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

/** Any datum this declaration does not display must remain unread. */
function unreadable(known: Partial<Readings> = {}): Readings {
  const readings = {} as Readings;
  for (const key of Object.keys(unknown) as Array<keyof Readings>) {
    Object.defineProperty(readings, key, Object.hasOwn(known, key)
      ? { value: known[key], enumerable: true }
      : { get: () => { throw new Error(`the instrument read ${key}, a datum it does not display`); }, enumerable: true });
  }
  return readings;
}

const shapes = [
  ["blank", DEFAULT_CELL_TEXT],
  ["spacer", ""],
  ["model", "$provider/$model"],
  ["thinking", "$thinking|capitalize"],
  ["path", "$path"],
  ["context", "$contextPercent/$contextWindow"],
  ["tokens", "$totalTokens"],
  ["cost", "$cost"],
  ["branch", "$branch"],
  ["session", "$sessionName"],
  ["status", "$status"],
  ["notice", "$timed(notice, 10)"],
] as const;

/** Every shipped declaration's default label, and the deliberate absence on `blank` and `spacer` [D3]. */
const labels = {
  blank: undefined, spacer: undefined, model: "Model:", thinking: "Thinking:", path: "Path:", context: "Context:",
  tokens: "Tokens:", cost: "Cost:", branch: "Branch:", session: "Session:", status: "Status:",
  notice: "Notice:",
} as const;

function named(name: string): InstrumentDeclaration {
  const declaration = shippedInstrument(name);
  assert.ok(declaration, `${name} is shipped`);
  assert.equal(declaration.name, `jefferson.default.${name}`);
  return declaration;
}

/**
 * One render through the real binding, fresh per call: the defaults reach the bar by the binding's
 * own path, and `label: ""` keeps the bound label out of a case that formats its own text.
 */
async function render(name: string, readings: Readings, format?: string): Promise<string> {
  const declaration = named(name);
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const lookup = lookupWith();
  const parsed = parseFormat(lookup, format ?? declaration.defaultFormat, fgCheck);
  return instrumentBindings(fgCheck, lookup, () => {}, new Map([[declaration.name, { parsed, style: {}, label: "" }]]))(declaration)
    .render(readings, 80, fakeTheme());
}

test("the twelve shipped declarations own their names, defaults and foundational options", () => {
  const declared: Record<string, string | undefined> = {};
  const declarations = shapes.map(([name, format]) => {
    const declaration = named(name);
    assert.equal(declaration.defaultFormat, format);
    // Every shipped declaration offers the same keys: the parse decides which of the conditional
    // three a document may write, so no declaration holds a list of its own (design D8).
    assert.deepEqual(declaration.options, OFFERED_OPTIONS, name);
    declared[name] = declaration.defaultLabel;
    assert.equal(Object.isFrozen(declaration.options), true);
    return declaration;
  });
  assert.equal(declarations.length, 12);
  assert.deepEqual(declared, labels, "every declaration's default label, and its absence on blank and spacer");
  assert.equal(shippedInstrument("blank"), blank);
});

test("A8 the shipped names are the set the extension shipped", () => {
  const before = ["blank", "spacer", "model", "thinking", "path", "context", "tokens", "cost", "branch", "session", "status", "notice"];
  assert.deepEqual(SHIPPED.instruments.map(declaration => declaration.name), before.map(bare => `jefferson.default.${bare}`));
  for (const bare of before) assert.ok(shippedInstrument(bare), bare);
});

test("every shipped default parses and renders its declared text", async () => {
  const expected = [
    DEFAULT_CELL_TEXT, "", "anthropic/claude-opus-4", fakeTheme().style("High", { fg: "thinkingHigh" }), "pi-jefferson",
    "43.2%/200k", "0", "$0.000", "main", "refactor footer", "3 tasks idle", "",
  ];
  for (const [index, [name]] of shapes.entries()) {
    assert.equal(await render(name, seed), expected[index], name);
  }
});

test("spacer renders nothing, reads no datum and fills at every reading", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  for (const readings of [seed, unknown, unreadable()]) assert.equal(await render("spacer", readings), "");
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {})(named("spacer"));
  for (const readings of [seed, unknown, unreadable()]) assert.equal(bound.fills(readings), true);
  assert.equal(bound.render(seed, 200, fakeTheme()), "", "a spacer draws no text at any width");
});

test("blank resolves its placeholder without reading any datum", async () => {
  assert.equal(await render("blank", seed), DEFAULT_CELL_TEXT);
  assert.equal(await render("blank", unknown), DEFAULT_CELL_TEXT);
  assert.equal(await render("blank", unreadable()), DEFAULT_CELL_TEXT);
});

test("model and thinking default formats render their declared text", async () => {
  assert.equal(await render("model", seed), "anthropic/claude-opus-4");
  assert.equal(await render("thinking", seed), fakeTheme().style("High", { fg: "thinkingHigh" }));
  assert.equal(await render("thinking", { ...seed, thinkingLevel: "off" }), fakeTheme().style("Off", { fg: "thinkingOff" }));
});

test("every thinking level renders its level text in that level's own thinking foreground", async () => {
  const theme = fakeTheme();
  const levels = [
    ["off", "thinkingOff"], ["minimal", "thinkingMinimal"], ["low", "thinkingLow"],
    ["medium", "thinkingMedium"], ["high", "thinkingHigh"], ["xhigh", "thinkingXhigh"], ["max", "thinkingMax"],
  ] as const;
  const foregrounds: string[] = [];
  for (const [level, token] of levels) {
    const capitalized = level[0]!.toUpperCase() + level.slice(1);
    assert.equal(await render("thinking", { ...seed, thinkingLevel: level }), theme.style(capitalized, { fg: token }), level);
    foregrounds.push(theme.getFgAnsi(token));
  }
  assert.equal(new Set(foregrounds).size, levels.length, "no two levels share a foreground");
});

test("each declaration reads only the datums its variables display", async () => {
  assert.equal(await render("model", unreadable({ provider: "anthropic", model: "claude-opus-4" })), "anthropic/claude-opus-4");
  assert.equal(await render("thinking", unreadable({ thinkingLevel: "high" })), fakeTheme().style("High", { fg: "thinkingHigh" }));
  assert.equal(await render("path", unreadable({ cwd: seed.cwd })), "pi-jefferson");
  assert.equal(await render("context", unreadable({ contextUsage: seed.contextUsage })), "43.2%/200k");
  assert.equal(await render("tokens", unreadable({ totals: seed.totals })), "0");
  assert.equal(await render("cost", unreadable({ totals: seed.totals })), "$0.000");
});

test("every datum the store holds is one a variable uses", () => {
  // The store's boundary counts over Jefferson's shared variables, not the shipped defaults (spec "The
  // store holds the data its instruments display", scenario "The datums the variables use").
  const target: Readings = {
    ...seed,
    latestResponseUsage: { input: 4_000, output: 1_200, cacheRead: 22_000, cacheWrite: 800 },
    notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } },
  };
  const read: string[] = [];
  const readings = new Proxy(target, {
    get(held, key) {
      if (typeof key === "string") read.push(key);
      if (!Object.hasOwn(held, key)) throw new Error(`a variable read ${String(key)}, which the store does not hold`);
      return Reflect.get(held, key);
    },
  });
  for (const variable of Object.values(SHIPPED.variables)) {
    variable.text?.(readings);
    variable.number?.(readings);
    variable.changedAt?.(readings);
    for (const form of Object.values(variable.forms ?? {})) form(readings);
    if (variable.composed === undefined) continue;
    variable.composed.select(readings);
    for (const value of Object.values(variable.composed.values)) value(readings);
  }
  // `sampledAt` is the render's own instant, which a `$timed` piece reads, and no datum a variable shows.
  const unread = Object.keys(target).filter(key => key !== "sampledAt" && !read.includes(key));
  assert.deepEqual(unread, [], "no datum the store holds goes unused, and no read names a datum it does not hold");
});

test("an unknown model datum blanks the declaration only when its format names it", async () => {
  assert.equal(await render("model", { ...seed, provider: undefined }, "$model"), "claude-opus-4");
  assert.equal(await render("model", { ...seed, provider: undefined }, "$provider"), "");
  assert.equal(await render("model", { ...seed, model: undefined }), "");
  assert.equal(await render("model", unknown), "");
  assert.equal(await render("model", { ...seed, provider: "" }, "$provider: $model"), ": claude-opus-4");
});

test("the level's token is chosen from the value before a modifier changes it", async () => {
  assert.equal(await render("thinking", seed, "$thinking|capitalize"), fakeTheme().style("High", { fg: "thinkingHigh" }));
});

test("unknown thinking renders nothing and never invents off", async () => {
  assert.equal(await render("thinking", { ...seed, thinkingLevel: undefined }), "");
});

test("compact counts follow the ratified decimal band rather than the host's 10000 cutoff", async () => {
  for (const [value, expected] of [
    [0, "0"], [999, "999"], [1000, "1.0k"], [20400, "20.4k"], [86400, "86.4k"],
    [99999, "100.0k"], [100000, "100k"], [200000, "200k"], [999999, "1000k"],
    [1000000, "1.0M"], [9999999, "10.0M"], [10000000, "10M"],
  ] as const) {
    assert.equal(await render("context", { ...seed, contextUsage: { tokens: value, percent: 43.2, contextWindow: 200000 } }, "$contextTokens"), expected, String(value));
    assert.equal(await render("tokens", { ...seed, totals: { input: value, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 } }, "$inputTokens"), expected, String(value));
  }
});

test("percent and cost variables arrive already formatted without a subscription annotation", async () => {
  assert.equal(await render("context", seed, "$contextPercent"), "43.2%");
  assert.equal(await render("context", { ...seed, contextUsage: { tokens: null, percent: null, contextWindow: 200000 } }, "$contextPercent"), "?");
  assert.equal(await render("cost", { ...seed, totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0.123 } }), "$0.123");
  assert.equal(await render("cost", seed), "$0.000");
});

test("a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate", async () => {
  // No usage at all is unknown, so a format that names only a bar of it renders nothing.
  assert.equal(await render("context", unknown, "$bar(contextPercent)"), "");
  // A null estimate is a known usage with nothing to fill, so the dim track draws unfilled.
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  assert.equal(
    stripTerminalSequences(await render("context", {
      ...seed, contextUsage: { tokens: null, contextWindow: 200000, percent: null },
    }, "$bar(contextPercent)")),
    "░".repeat(80),
  );
});

test("context distinguishes known estimates, null estimates, absent usage and real zero", async () => {
  assert.equal(await render("context", seed), "43.2%/200k");
  assert.equal(await render("context", seed, "$contextTokens"), "86.4k");
  const compacted = { ...seed, contextUsage: { tokens: null, percent: null, contextWindow: 200000 } };
  assert.equal(await render("context", compacted), "?/200k");
  assert.equal(await render("context", compacted, "$contextTokens"), "?");
  assert.equal(await render("context", { ...seed, contextUsage: undefined }), "");
  for (const percent of [0, 100, 150]) {
    assert.equal(await render("context", { ...seed, contextUsage: { tokens: 0, percent, contextWindow: 200000 } }), `${percent.toFixed(1)}%/200k`);
  }
});

test("path renders only the basename including trailing-separator and root boundaries", async () => {
  for (const [cwd, expected] of [
    ["/Users/joelleibow/Projects/pi-jefferson", "pi-jefferson"], ["/a/b/", "b"], ["x", "x"], ["/", ""], [undefined, ""],
  ] as const) {
    assert.equal(await render("path", { ...seed, cwd }), expected);
  }
});

test("path's base form is the basename a bare $path renders", async () => {
  assert.equal(await render("path", seed), "pi-jefferson");
  assert.equal(await render("path", seed, "$path|base"), "pi-jefferson");
  assert.equal(await render("path", seed, "$path|base"), await render("path", seed));
});

test("a variable's forms are its named resolvers, and its base form is the text a bare $path renders", async () => {
  const { pathVariables } = await import("../extensions/jefferson/components/variables/path.ts");
  const forms = pathVariables.path!.forms;
  assert.ok(forms, "path declares forms for $path");
  assert.deepEqual(Object.keys(forms).sort(), ["absolute", "base", "relative"],
    "the forms are the named resolvers, with no second home for the default");
  assert.equal(forms.base, pathVariables.path!.text, "the form named base is the text a bare $path renders");
});

test("path's absolute form is the whole directory", async () => {
  assert.equal(await render("path", seed, "$path|absolute"), "/Users/joelleibow/Projects/pi-jefferson");
});

test("path's relative form is pi's rule: ~ at home, ~/ below it, the path outside it", async () => {
  assert.equal(await render("path", seed, "$path|relative"), "~/Projects/pi-jefferson");
  assert.equal(await render("path", { ...seed, cwd: "/Users/joelleibow" }, "$path|relative"), "~");
  assert.equal(await render("path", { ...seed, cwd: "/opt/work" }, "$path|relative"), "/opt/work");
});

test("path's relative form holds for a trailing separator on home and for a sibling that only shares its prefix", async () => {
  assert.equal(
    await render("path", { ...seed, home: "/Users/joelleibow/", cwd: "/Users/joelleibow/Projects" }, "$path|relative"),
    "~/Projects",
  );
  assert.equal(
    await render("path", { ...seed, home: "/Users/joelleibow", cwd: "/Users/joelleibow2/app" }, "$path|relative"),
    "/Users/joelleibow2/app",
    "joelleibow2 is not under joelleibow",
  );
});

test("an unknown home directory renders the absolute directory, and the cell is not empty", async () => {
  const relative = await render("path", { ...seed, home: undefined }, "$path|relative");
  assert.equal(relative, "/Users/joelleibow/Projects/pi-jefferson");
  assert.notEqual(relative, "");
});

test("an unknown working directory renders nothing in every form", async () => {
  for (const format of ["$path", "$path|base", "$path|absolute", "$path|relative"]) {
    assert.equal(await render("path", { ...seed, cwd: undefined }, format), "", format);
  }
});

test("a form with another modifier after it renders the form's text under that modifier", async () => {
  const theme = fakeTheme();
  assert.equal(await render("path", seed, "$path|relative|bold"), theme.style("~/Projects/pi-jefferson", { bold: true }));
  assert.equal(await render("path", seed, "$path|absolute|upper"), "/USERS/JOELLEIBOW/PROJECTS/PI-JEFFERSON");
});

test("branch reads only the branch, and renders the text the host reported", async () => {
  assert.equal(await render("branch", unreadable({ branch: "main" })), "main");
  assert.equal(await render("branch", { ...seed, branch: "detached" }), "detached", "a detached HEAD is the text the host reports");
  assert.equal(await render("branch", unknown), "", "no branch renders nothing");
});

test("session reads only the name, and renders nothing for an unnamed session", async () => {
  assert.equal(await render("session", unreadable({ sessionName: "refactor footer" })), "refactor footer");
  assert.equal(await render("session", { ...seed, sessionName: undefined }), "");
  assert.equal(await render("session", unknown), "");
});

test("status orders by key, collapses whitespace, drops what is left empty and joins by one space", async () => {
  const statuses = (...entries: Array<[string, string]>) => ({ ...seed, statuses: new Map(entries) });
  assert.equal(await render("status", statuses(["b", "idle"], ["a", "3 tasks"])), "3 tasks idle", "insertion order is not key order");
  assert.equal(await render("status", statuses(["a", "building\n  3 files"])), "building 3 files", "a newline and a run of spaces collapse");
  assert.equal(await render("status", statuses(["a", "  trimmed  "])), "trimmed");
  assert.equal(await render("status", statuses(["a", "one"], ["b", "two"])), "one two");
  assert.equal(await render("status", statuses(["a", "  \n\t "])), "", "a status that collapses to nothing is unknown");
  assert.equal(await render("status", statuses(["a", "  \n\t "], ["b", "kept"])), "kept", "and is dropped from the join");
  assert.equal(await render("status", { ...seed, statuses: undefined }), "", "no statuses is unknown");
  assert.equal(await render("status", { ...seed, statuses: new Map() }), "");
});

test("a status's own terminal sequences are stripped, so the cell's style owns the colour", async () => {
  const statuses = (...entries: Array<[string, string]>) => ({ ...seed, statuses: new Map(entries) });
  const text = await render("status", statuses(["a", "\x1b[32m●\x1b[0m ok"]));
  assert.equal(text, "● ok", "the cell renders the text, and the joined texts keep one space");
  assert.ok(!text.includes("\x1b"), "no escape sequence reaches the cell");
});

test("status reads only the statuses", async () => {
  assert.equal(await render("status", unreadable({ statuses: new Map([["a", "3 tasks"]]) })), "3 tasks");
});

test("token variables use the four totals fields and cost uses the same totals", async () => {
  const readings = { ...seed, totals: { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, cost: 0.123 } };
  assert.equal(await render("tokens", readings, "$inputTokens $outputTokens $cacheReadTokens $cacheWriteTokens $totalTokens"), "118 59 23 12 212");
  assert.equal(await render("cost", readings), "$0.123");
  assert.equal(await render("tokens", { ...seed, totals: undefined }), "");
  assert.equal(await render("cost", { ...seed, totals: undefined }), "");
  assert.equal(await render("tokens", seed), "0");
  assert.equal(await render("cost", seed), "$0.000");
  assert.equal(await render("cost", { ...seed, totals: { ...readings.totals, cost: 0.0004 } }), "$0.000");
  assert.equal(await render("tokens", { ...seed, totals: { input: 1000, output: 2000, cacheRead: 0, cacheWrite: 0, cost: 0 } }, "$inputTokens $outputTokens $cacheReadTokens $cacheWriteTokens $totalTokens"), "1.0k 2.0k 0 0 3.0k");
});

test("a turn's counts render their own response, and their sum", async () => {
  const readings = { ...seed, latestResponseUsage: { input: 4_000, output: 1_200, cacheRead: 22_000, cacheWrite: 800 } };
  assert.equal(
    await render("tokens", readings,
      "$turnInputTokens $turnOutputTokens $turnCacheReadTokens $turnCacheWriteTokens $turnTotalTokens"),
    "4.0k 1.2k 22.0k 800 28.0k",
    "each variable hands out its own count, and the sum hands out their sum",
  );
});

test("the session totals stay, and the turn variables do not change them", async () => {
  const readings = {
    ...seed,
    totals: { input: 100_000, output: 20_000, cacheRead: 5_000, cacheWrite: 1_000, cost: 0.5 },
    latestResponseUsage: { input: 4_000, output: 1_200, cacheRead: 22_000, cacheWrite: 800 },
  };
  assert.equal(await render("tokens", readings, "$totalTokens $turnTotalTokens"), "126k 28.0k",
    "the session's sum over every usage-bearing entry, beside the response's own");
});

test("a footer's bound cost and tokens read one identical totals object from one store scan", async () => {
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { fileStateWarning, readConfiguration } = await import("../extensions/jefferson/configuration.ts");
  const { configurationSource } = await import("./configuration-source.ts");
  const { createFooter } = await import("../extensions/jefferson/components/row/row-renderer.ts");
  const { createSessionDataStore } = await import("../extensions/jefferson/data/session-data-store.ts");
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  const { fakeTheme } = await import("./fake-theme.ts");
  const dir = mkdtempSync(join(tmpdir(), "jefferson-agreement-"));
  const agentPath = join(dir, "pi-jefferson.json");
  writeFileSync(agentPath, JSON.stringify({ rows: [[{ instrument: "cost" }, { instrument: "tokens" }]] }));
  const configuration = readConfiguration(configurationSource({
    agentPath, projectPath: join(dir, "missing.json"), projectTrusted: false, theme: fakeTheme(),
  }).source);
  // Written into each cell's holder below, so the rows are the plain instrument type rather than the
  // read's drawn one (design D10).
  const rows: Row[] = configuration.rows;
  assert.equal(fileStateWarning(configuration.path, configuration.file), undefined);
  let scans = 0;
  const store = createSessionDataStore({
    seed,
    requestRender: () => {},
    readUsage: () => ({ contextUsage: seed.contextUsage, sessionId: "session-1", leafId: "leaf-1" }),
    readEntries: () => {
      scans++;
      return [{ type: "usage", usage: { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, totalTokens: 2775, cost: { total: 0.123 } } }] as import("@earendil-works/pi-coding-agent").SessionEntry[];
    },
    readBranch: () => [],
    readCompactionSettings: () => undefined,
    compactionLimitOf: () => undefined,
    now: () => 0,
    schedule: () => () => {},
    cacheReadRate: () => 0,
  });
  const seen: Array<Readings["totals"]> = [];
  for (const cell of rows[0]?.cells ?? []) {
    const bound = cell.holder.current;
    cell.holder.current = { fills: bound.fills, render(readings, width, theme) {
      seen.push(readings.totals);
      return bound.render(readings, width, theme);
    } };
  }
  const footer = createFooter(rows, () => store.sample(), fakeTheme(), 0);
  const line = footer.render(80)[0] ?? "";
  assert.equal(stripTerminalSequences(line), "Cost: $0.123 Tokens: 212".padEnd(80));
  assert.equal(scans, 1);
  assert.equal(seen.length, 6, "each cell is rendered at its probe, the host's measure and its allocation");
  for (const totals of seen) assert.equal(totals, seen[0]);
  assert.deepEqual(seen[0], { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, cost: 0.123 });
});

test("an instrument that does not fill renders the same text at width 0 and at width 200", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {});

  // The probe's assumption: a width-0 render is the instrument's text, because nothing but `$bar`
  // reads the width, and a bar declares that it fills.
  const measured: string[] = [];
  for (const [name] of shapes) {
    const instrument = bound(named(name));
    const atZero = instrument.render(seed, 0, theme);
    if (instrument.fills(seed)) {
      assert.ok(name === "blank" || name === "spacer", "blank and spacer are the only shipped defaults that fill");
      assert.equal(atZero, name === "blank" ? DEFAULT_CELL_TEXT : "", "a fill cell's text is its own, whatever the width");
      continue;
    }
    assert.equal(atZero, instrument.render(seed, 200, theme), `${name} does not fill, so the width cannot change its text`);
    measured.push(name);
  }
  assert.deepEqual(
    measured,
    ["model", "thinking", "path", "context", "tokens", "cost", "branch", "session", "status", "notice"],
    "ten of the twelve are measured",
  );

  // The guard discriminates: the one instrument that reads the width is marked, and its text moves.
  const configured = instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([
    [named("context").name, { parsed: parseFormat(set, "$contextPercent $bar(contextPercent)", fgCheck), style: {} }],
  ]));
  const bar = configured(named("context"));
  assert.equal(bar.fills(seed), true, "a format holding $bar fills");
  assert.notEqual(bar.render(seed, 0, theme), bar.render(seed, 200, theme), "and it is the one whose text the width changes");
});

test("the notice's default text is its kind's, in the warning colour, and nothing shows without a notice", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  const theme = fakeTheme();
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {})(named("notice"));
  // The seed samples at 0 with every instant at the store's creation, so every case shows.
  const cases: Array<[Notice, string]> = [
    [{ kind: "miss", values: { tokens: "125k", cost: " (~$0.38)" } }, "Cache miss: 125k tokens re-billed (~$0.38)"],
    [{ kind: "miss", values: { tokens: "125k", cost: "" } }, "Cache miss: 125k tokens re-billed"],
    [{ kind: "missModelSwitch", values: { tokens: "125k", cost: "" } }, "Cache miss after model switch: 125k tokens re-billed"],
    [{ kind: "missIdle", values: { tokens: "125k", cost: "", idle: "6" } }, "Cache miss after 6m idle: 125k tokens re-billed"],
    [{ kind: "compaction", values: { tokens: "125k", cost: " (~$0.38)" } }, "Compaction: 125k tokens billed (~$0.38)"],
    [{ kind: "branchSummary", values: { tokens: "125k", cost: "" } }, "Branch summary: 125k tokens billed"],
    [{ kind: "thinking", values: { blocks: "2" } }, "Anthropic dropped 2 thinking blocks (details in session)"],
    [{ kind: "thinkingOne", values: { blocks: "1" } }, "Anthropic dropped 1 thinking block (details in session)"],
  ];
  for (const [notice, text] of cases) {
    const shown: Readings = { ...seed, notice };
    assert.equal(stripTerminalSequences(bound.render(shown, 80, theme)), `Notice: ${text}`);
    assert.equal(bound.render(shown, 80, theme), "Notice: " + theme.style(text, { fg: "warning" }),
      "the composed text takes the warning colour; the label does not");
    assert.equal(bound.render(shown, 0, theme), bound.render(shown, 200, theme), "the width cannot change the text");
  }
  assert.equal(bound.render(seed, 80, theme), "", "no notice, no label and no gap");
  assert.equal(bound.fills(seed), false);
});

test("a notice's format colour beats warning while its text and columns are unchanged", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const { stripTerminalSequences, visibleWidth } = await import("@earendil-works/pi-tui");
  const theme = fakeTheme();
  const declaration = named("notice");
  const shown: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } } };
  const draw = (format: string): string => instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([
    [declaration.name, { parsed: parseFormat(set, format, fgCheck), style: {} }],
  ]))(declaration).render(shown, 80, theme);
  const plain = draw("$notice");
  assert.equal(plain, "Notice: " + theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "warning" }));
  assert.equal(draw("$notice|accent"), "Notice: " + theme.style("Cache miss: 20k tokens re-billed (~$0.10)", { fg: "accent" }));
  assert.equal(stripTerminalSequences(draw("$notice|accent")), stripTerminalSequences(plain), "the text is the same");
  assert.equal(visibleWidth(draw("$notice|accent")), visibleWidth(plain), "so are the columns");
});

test("the thinking level's own colour holds until the format names one", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("thinking");
  const draw = (format: string): string => instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([
    [declaration.name, { parsed: parseFormat(set, format, fgCheck), style: {} }],
  ]))(declaration).render(seed, 80, theme);
  assert.equal(draw("$thinking"), "Thinking: " + theme.style("high", { fg: "thinkingHigh" }), "the level keeps the input box's colour");
  assert.equal(draw("$thinking|accent"), "Thinking: " + theme.style("high", { fg: "accent" }), "the format's colour is the strongest");
});

test("a label keeps the style while the value takes the format's colour", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("model");
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([[declaration.name, {
    parsed: parseFormat(set, "$model|warning", fgCheck), style: { fg: "accent" }, label: "Model:",
  }]]))(declaration);
  assert.equal(bound.render(seed, 80, theme),
    theme.style("Model: ", { fg: "accent" }) + theme.style("claude-opus-4", { fg: "warning" }));
});

test("the notice instrument shows its text until its instant and nothing after it", async () => {
  // The default format's whole content is one timed piece of ten seconds, counted from the notice's
  // last change, so the tenth second takes the label and its gap too (design D11).
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  const theme = fakeTheme();
  const bound = instrumentBindings(fgCheck, lookupWith(), () => {})(named("notice"));
  const held: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "125k", cost: "" } } };
  assert.equal(stripTerminalSequences(bound.render({ ...held, sampledAt: 4_000 }, 80, theme)),
    "Notice: Cache miss: 125k tokens re-billed", "four seconds after the notice it shows");
  assert.equal(bound.render({ ...held, sampledAt: 10_000 }, 80, theme), "", "at the tenth second: no label and no gap");
  assert.equal(bound.render({ ...held, sampledAt: 10_001 }, 80, theme), "", "after it");
});

test("an empty kind text silences that kind", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  const theme = fakeTheme();
  const boundWith = (formats: Record<string, string>, cell = "$notice") => instrumentBindings(fgCheck, lookupWith(), () => {}, new Map([
    [named("notice").name, { parsed: parseFormat(set, cell, fgCheck), style: {},
      formats: Object.fromEntries(Object.entries(formats)
        .map(([kind, format]) => [kind, plainOf(format)])) }],
  ]))(named("notice"));
  const held: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "125k", cost: " (~$0.38)" } } };
  assert.equal(boundWith({ miss: "" }).render(held, 80, theme), "", "an empty kind text renders nothing, label included");
  assert.equal(boundWith({ miss: "   " }).render(held, 80, theme), "", "whitespace alone trims to the same");
  assert.equal(boundWith({ miss: "$idle" }).render(held, 80, theme), "",
    "and a text that resolves empty because its only value is one this kind does not carry");
  assert.equal(stripTerminalSequences(boundWith({ miss: "" }, "!").render(held, 80, theme)), "Notice: !",
    "the format does not name $notice, so an empty kind text leaves the label and its literal alone");
  assert.equal(stripTerminalSequences(boundWith({ miss: "Spent $tokens" }).render(held, 80, theme)),
    "Notice: Spent 125k", "a kind with text still renders");
});

test("a configured kind's format renders the user's words around the declared values", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const bound = instrumentBindings(fgCheck, set, () => {}, new Map([
    [named("notice").name, { parsed: parseFormat(set, "$notice", fgCheck), style: {},
      formats: { miss: plainOf("Spent $tokens, paid$cost") } }],
  ]))(named("notice"));
  const shown: Readings = { ...seed, notice: { kind: "miss", values: { tokens: "125k", cost: " (~$0.38)" } } };
  assert.equal((await import("@earendil-works/pi-tui")).stripTerminalSequences(bound.render(shown, 80, fakeTheme())),
    "Notice: Spent 125k, paid (~$0.38)");
});

/** The reading a percentage makes, in the form every instrument test samples. */
function pressured(percent: number): Readings {
  return { ...seed, contextUsage: { tokens: 86400, percent, contextWindow: 200000 } };
}

test("A48 a threshold's format decides whether the instrument fills, at any width", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("context");
  const segments = (format: string) => parseFormat(set, format, fgCheck);

  const adding = instrumentBindings(fgCheck, set, () => {}, new Map([[declaration.name, {
    parsed: segments("$contextPercent"), style: {},
    thresholds: [{ activeAt: 70, settings: { parsed: segments("$contextPercent $bar(contextPercent)") } }],
  }]]))(declaration);
  assert.equal(adding.fills(pressured(69.9)), false, "below 70 the instrument takes its text's width");
  assert.equal(adding.fills(pressured(70)), true, "at 70 the state's format adds the bar");

  // The state comes from the reading and never from the width: the same state is in force at both.
  const below = pressured(69.9);
  assert.equal(adding.render(below, 0, theme), adding.render(below, 200, theme), "no bar below 70");
  const at = pressured(70);
  assert.equal(stripTerminalSequences(adding.render(at, 0, theme)), "Context: 70.0% ",
    "at width 0 the same state renders its text, the format's own space, and no bar column");
  assert.equal(stripTerminalSequences(adding.render(at, 200, theme)).startsWith("Context: 70.0%"), true);

  const hiding = instrumentBindings(fgCheck, set, () => {}, new Map([[declaration.name, {
    parsed: segments("$contextPercent $bar(contextPercent)"), style: {},
    thresholds: [{ activeAt: 90, settings: { parsed: segments("$contextPercent") } }],
  }]]))(declaration);
  assert.equal(hiding.fills(pressured(89)), true, "below 90 the top level's bar fills");
  assert.equal(hiding.fills(pressured(90)), false, "at 90 the state's format drops the bar");
  const ninety = pressured(90);
  assert.equal(hiding.render(ninety, 0, theme), hiding.render(ninety, 200, theme), "the width cannot change it");
});

test("A49 a declared fill outlasts a state whose format drops the bar", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const stripTerminal = (await import("@earendil-works/pi-tui")).stripTerminalSequences;
  const filler: InstrumentDeclaration = {
    name: "filler",
    fills: true,
    defaultFormat: "$percent $bar(percent)",
    options: Object.freeze(["format", "style", "label"]),
  };
  const lookup = lookupWith({ percent: { text: () => "95.0%", number: () => 95 } });
  const bound = instrumentBindings(fgCheck, lookup, () => {}, new Map([[filler.name, {
    parsed: parseFormat(lookup, "$percent $bar(percent)", fgCheck), style: {},
    thresholds: [{ activeAt: 90, settings: { parsed: parseFormat(lookup, "$percent", fgCheck) } }],
  }]]))(filler);
  assert.equal(bound.fills(seed), true, "a declaration that fills fills at every reading");
  assert.equal(stripTerminal(bound.render(seed, 80, fakeTheme())), "95.0%", "and the state's format still decides the text");
});

test("A55 the bar is never read when no state can change what the format renders", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  let reads = 0;
  const counted: InstrumentDeclaration = { ...named("context"), name: "counted.context" };
  const lookup = lookupWith({ counted: { text: () => "75", number: () => { reads++; return 75; } } });
  const segments = (format: string) => parseFormat(lookup, format, fgCheck);

  // (i) No state can change what renders, so the number is never asked for.
  const plain = instrumentBindings(fgCheck, lookup, () => {}, new Map([[counted.name, {
    parsed: segments("$counted"), style: {},
  }]]))(counted);
  const sample = pressured(75);
  plain.fills(sample);
  plain.render(sample, 80, theme);
  assert.equal(reads, 0, "a format with no bar and no list needs no reading");

  // (ii) A threshold whose own format draws the bar changes what renders, so one reading serves it.
  reads = 0;
  const drawn = instrumentBindings(fgCheck, lookup, () => {}, new Map([[counted.name, {
    parsed: segments("$counted"), style: {},
    thresholds: [{ activeAt: 50, settings: { parsed: segments("$counted $bar(counted)") } }],
  }]]))(counted);
  const hot = pressured(75);
  drawn.fills(hot);
  assert.equal(stripTerminalSequences(drawn.render(hot, 20, theme)),
    "Context: 75 " + "█".repeat(6) + "░".repeat(2));
  drawn.render(hot, 20, theme);
  assert.equal(reads, 1, "the state changes the format, so one reading serves the sample");
});

/** An empty frozen option list, for a stand-in declaration that takes no configuration. */
const FreeOptions: readonly string[] = Object.freeze([]);

test("A56 a bound state carries its own label, format, composed choice and kind formats", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("context");
  const segments = (format: string) => parseFormat(set, format, fgCheck);
  type Honoured = NonNullable<Parameters<typeof instrumentBindings>[3]> extends ReadonlyMap<string, infer E>
    ? E extends { thresholds?: infer T } ? T : never : never;
  const bound = (thresholds: NonNullable<Honoured>, format = "$contextPercent $bar(contextPercent)") =>
    instrumentBindings(fgCheck, set, () => {}, new Map([[declaration.name, { parsed: segments(format), style: {}, thresholds }]]))(declaration);

  // (a) A state that gives an empty label renders its text alone.
  const blanked = bound([{ activeAt: 70, settings: { label: "" } }]);
  const hot = stripTerminalSequences(blanked.render(pressured(75), 80, theme));
  assert.ok(hot.startsWith("75.0%"), hot);
  assert.equal(hot.includes("Context:"), false, "the state's empty label replaced the default");
  assert.equal(stripTerminalSequences(blanked.render(pressured(50), 80, theme)).startsWith("Context: 50.0%"), true);

  // (b) A state whose format adds the bar after a label gives the label one gap and fills the row.
  const adding = bound([{ activeAt: 70, settings: { parsed: segments("$contextPercent $bar(contextPercent)") } }],
    "$contextPercent");
  assert.equal(stripTerminalSequences(adding.render(pressured(75), 20, theme)),
    "Context: 75.0% " + "█".repeat(3) + "░".repeat(2));
  assert.equal(adding.fills(pressured(75)), true);

  // (c) A state whose format drops the composed variable never runs the set's `select`.
  let selects = 0;
  const composed: InstrumentDeclaration = { name: "composed.fixture", defaultFormat: "$state", options: FreeOptions };
  const composedLookup = lookupWith({
    state: { composed: { select: () => { selects++; return "busy"; }, values: {}, formats: { busy: "Busy" } } },
    other: { text: () => "other" },
    pct: { text: r => String(r.contextUsage?.percent ?? ""), number: r => r.contextUsage?.percent },
  });
  const composedBound = instrumentBindings(fgCheck, composedLookup, () => {}, new Map([[composed.name, {
    parsed: parseFormat(composedLookup, "$state $bar(pct)", fgCheck), style: {},
    thresholds: [{ activeAt: 70, settings: { parsed: parseFormat(composedLookup, "$other", fgCheck) } }],
  }]]))(composed);
  assert.ok(stripTerminalSequences(composedBound.render(pressured(50), 80, theme)).startsWith("Busy"),
    "below the threshold the top level's composed text renders");
  assert.equal(selects, 1);
  const others = stripTerminalSequences(composedBound.render(pressured(75), 80, theme));
  assert.ok(others.startsWith("other"), others);
  assert.equal(selects, 1, "the threshold's format names no composed variable, so `select` never runs for it");

  // (d) A kind a threshold leaves out is the top level's, and one it sets is its own.
  let chosen = "busy";
  const stateful: InstrumentDeclaration = {
    name: "stateful.fixture", defaultFormat: "$state", defaultLabel: "State:", options: FreeOptions,
  };
  const statefulLookup = lookupWith({
    state: { composed: { select: () => chosen, values: {}, formats: { busy: "A", idle: "B" } } },
    pct: { text: r => String(r.contextUsage?.percent ?? ""), number: r => r.contextUsage?.percent },
  });
  const statefulBound = instrumentBindings(fgCheck, statefulLookup, () => {}, new Map([[stateful.name, {
    parsed: parseFormat(statefulLookup, "$state $bar(pct)", fgCheck), style: {}, label: "",
    thresholds: [{ activeAt: 70, settings: {
      parsed: parseFormat(statefulLookup, "$state $bar(pct)", fgCheck),
      formats: { busy: plainOf("C") },
    } }],
  }]]))(stateful);
  assert.equal(stripTerminalSequences(statefulBound.render(pressured(75), 0, theme)).trimEnd(), "C",
    "the threshold's kind text, not the top level's");
  chosen = "idle";
  assert.equal(stripTerminalSequences(statefulBound.render(pressured(75), 0, theme)).trimEnd(), "B",
    "a kind the threshold leaves out stays the top level's");
});

test("A50 one reading a sample: every render of one sample draws the reading it first took", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  let reads = 0;
  const counted: InstrumentDeclaration = { ...named("context"), name: "sample.context" };
  // The first sample's read is 40, and every later one is 90: a second read would move the bar.
  const lookup = lookupWith({ counted: { text: () => "50.0%", number: () => (++reads === 1 ? 40 : 90) } });
  const bound = instrumentBindings(fgCheck, lookup, () => {}, new Map([[counted.name, {
    parsed: parseFormat(lookup, "$bar(counted)", fgCheck), style: {}, label: "",
  }]]))(counted);
  const sample = pressured(50);
  const first = stripTerminalSequences(bound.render(sample, 10, theme));
  assert.equal(first, "█".repeat(4) + "░".repeat(6));
  assert.equal(stripTerminalSequences(bound.render(sample, 10, theme)), first,
    "the same sample draws the reading it first took");
  bound.fills(sample);
  assert.equal(reads, 1, "one sample, one reading");

  const next = pressured(50);
  assert.equal(stripTerminalSequences(bound.render(next, 10, theme)), "█".repeat(9) + "░".repeat(1),
    "a new sample reads again");
  assert.equal(reads, 2);
});

// ---- State-based instruments: the flag picks one state per sample (design D2, D7) ----------------

/** The definition these checks bind: taiknr's recall flag, over the row that places it. */
const recallState: InstrumentDeclaration = {
  name: "jefferson.custom.recallState",
  defaultFormat: "$taiknr.recallRunning",
  options: OFFERED_OPTIONS,
};

/** One bound definition from a configured map, as a row's cell holds it (design D2). */
async function boundRecall(
  settings: { format: string; active?: string; inactive?: string; label?: string; flag?: string },
  variables: Readonly<Record<string, InternalVariable>>,
): Promise<BoundInstrument> {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const lookup = lookupWith({}, { taiknr: variables });
  const parse = (text: string) => parseFormat(lookup, text, fgCheck);
  return instrumentBindings(fgCheck, lookup, () => {}, new Map([[recallState.name, {
    parsed: parse(settings.format),
    ...(settings.active === undefined ? {} : { active: parse(settings.active) }),
    ...(settings.inactive === undefined ? {} : { inactive: parse(settings.inactive) }),
    label: settings.label ?? "",
    ...(settings.flag === undefined ? {} : { flag: settings.flag }),
    style: {},
  }]]))(recallState);
}

/** taiknr's recall flag, wording true `deciding`, plus a percentage a check can move or break. */
function recallVariables(state: {
  reported: () => boolean | undefined;
  pct?: () => number;
}): Readonly<Record<string, InternalVariable>> {
  const { reported, pct } = state;
  return {
    recallRunning: {
      text: () => reported() === undefined ? undefined : reported() === true ? "deciding" : "idle",
      isBoolean: () => true,
      booleanValue: reported,
    },
    ...(pct === undefined ? {} : { pct: { text: () => `${pct()}%`, number: pct } }),
  };
}

test("K1 a fill that comes and goes with the flag", async () => {
  // The sample's `fills` comes from the format the flag picks, and a bar only a state's `active`
  // draws cannot make a throwing sample fill the row: the fallback stays the top level's format's.
  const theme = fakeTheme();
  let reported: boolean | undefined = true;
  let throws = false;
  const { containProvided } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const bound = await boundRecall({
    format: "$taiknr.recallRunning", active: "$taiknr.recallRunning $bar(taiknr.pct)", flag: "taiknr.recallRunning",
  }, recallVariables({ reported: () => reported, pct: () => { if (throws) throw new Error("no number"); return 60; } }));
  const wrapped = containProvided(bound, ["taiknr"], () => {});
  assert.equal(wrapped.fills({ ...seed }), true);
  assert.equal(stripTerminalSequences(wrapped.render({ ...seed }, 19, theme)), "deciding " + "█".repeat(6) + "░".repeat(4));
  reported = false;
  assert.equal(wrapped.fills({ ...seed }), false);
  throws = true;
  assert.equal(wrapped.fills({ ...seed }), false, "the throwing-state fallback stays the top level's format's");
});

test("K3 one instrument twice in a row", async () => {
  // Both placements of one row read the sample's one pick, so they render the same text.
  const theme = fakeTheme();
  const bound = await boundRecall(
    { format: "$taiknr.recallRunning", active: "on call", label: "Recall:", flag: "taiknr.recallRunning" },
    recallVariables({ reported: () => true }),
  );
  const sample = { ...seed };
  assert.equal(stripTerminalSequences(bound.render(sample, 80, theme)), "Recall: on call");
  assert.equal(stripTerminalSequences(bound.render(sample, 80, theme)), "Recall: on call",
    "the second placement of the sample renders the first's pick");
});

test("C2 an unavailable variable the chosen format does not name", async () => {
  // `recallIds` is unreported, and the picked format does not name it, so it cannot blank the row.
  const theme = fakeTheme();
  const bound = await boundRecall({
    format: "$taiknr.recallRunning · $taiknr.recallIds ids", active: "deciding",
    label: "Recall:", flag: "taiknr.recallRunning",
  }, { ...recallVariables({ reported: () => true }), recallIds: { text: () => undefined } });
  assert.equal(stripTerminalSequences(bound.render({ ...seed }, 80, theme)), "Recall: deciding");
});

test("C3 an unavailable variable the chosen format names blanks the instrument, label included", async () => {
  // The picked format names `recallIds`, which is unreported: nothing renders, the label included.
  const theme = fakeTheme();
  const bound = await boundRecall({
    format: "$taiknr.recallRunning", active: "$taiknr.recallIds ids",
    label: "Recall:", flag: "taiknr.recallRunning",
  }, { ...recallVariables({ reported: () => true }), recallIds: { text: () => undefined } });
  assert.equal(bound.render({ ...seed }, 80, theme), "");
});

// ---- What Rows reads off a bound instrument (design D4) -----------------------------------------

test("redgreen A5 Parsed.written is the text parseFormat was handed, before its collapse and trim", () => {
  // The written text is configuration, not a reading: Rows shows the file's own string for the state
  // in force, so whitespace and a tab arrive exactly as the file wrote them (design D4).
  const parse = (format: string) => parseFormat(set, format, fgCheck);
  const spaced = parse("  $contextPercent\t");
  assert.equal(spaced.written, "  $contextPercent\t", "the text as handed, before the collapse and trim");
  assert.deepEqual(spaced.segments.map(segment => segment.kind), ["variable"], "and the parse is unchanged");
  // A state the file leaves unwritten parses the declaration's default, so its `written` is that text.
  assert.equal(parse(named("model").defaultFormat).written, "$provider/$model");
  // A threshold's parse replaces the top level's `written` with its own, and one that writes only a
  // style never touches it, because `layerThreshold` merges a `Parsed` one level deep (design D4).
  const top = parse("$contextPercent");
  type Layer = { parsed?: Parsed; style?: object };
  const styled = layerThreshold<Layer>({ parsed: top }, { style: { fg: "error" } });
  assert.equal(styled.parsed?.written, "$contextPercent", "a style-only threshold keeps the top level's text");
  const rewritten = layerThreshold<Layer>(
    { parsed: top }, { parsed: parse("$bar(contextPercent) hot") },
  );
  assert.equal(rewritten.parsed?.written, "$bar(contextPercent) hot", "a threshold that writes a format replaces it");
});

test("redgreen A3 topLevelFormat is the file's text for the top level, read with no sample and no provider call", async () => {
  // The top level's written format is configuration: Rows shows it with no live sample, so reading it
  // chooses no state and runs no provider code (design D4).
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  let reads = 0;
  const lookup = lookupWith({}, {
    taiknr: {
      saved: { text: () => { reads += 1; return "$4.10"; } },
      recallRunning: { text: () => { reads += 1; return "deciding"; }, isBoolean: () => true, booleanValue: () => true },
    },
  });
  const parse = (format: string) => parseFormat(lookup, format, fgCheck);
  // A file that writes a top level naming a provider's variable: the text is the file's own, and
  // reading it calls nothing.
  const configured = instrumentBindings(fgCheck, lookup, () => {}, new Map([[recallState.name, {
    parsed: parse("$taiknr.saved"), style: {}, label: "",
  }]]))(recallState);
  assert.equal(configured.topLevelFormat, "$taiknr.saved", "the file's text for the top level");
  assert.equal(reads, 0, "the static format runs no provider code");
  // A threshold writing its own format replaces the state's, never the static top level's.
  const thresholded = instrumentBindings(fgCheck, lookup, () => {}, new Map([[named("context").name, {
    parsed: parse("$contextPercent"), style: {},
    thresholds: [{ activeAt: 70, settings: { parsed: parse("$bar(contextPercent) hot") } }],
  }]]))(named("context"));
  assert.equal(thresholded.topLevelFormat, "$contextPercent", "a threshold's own format is not the top level's");
  // A file writing no top-level format: the declaration's default is the text, as handed to the parse.
  const bare = instrumentBindings(fgCheck, lookup, () => {})(named("model"));
  assert.equal(bare.topLevelFormat, named("model").defaultFormat, "the declaration's default where the file writes none");
  assert.equal(reads, 0);
});

test("redgreen A1 drawn answers the text render answers, and hands the store no instant", async () => {
  // Rows reads one bound instrument with no expiry: the reference must never arm the store's timer,
  // and never commit a reading it did not draw (design D4; spec "The overlay leaves the store's
  // readings alone").
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const expired: number[] = [];
  const bound = instrumentBindings(fgCheck, set, instant => void expired.push(instant), new Map([
    [named("context").name, { parsed: parseFormat(set, "$timed(contextPercent, 10)", fgCheck), style: {}, label: "" }],
  ]))(named("context"));
  const sample = pressured(50);
  const { text, format } = bound.drawn(sample, 80, theme);
  assert.deepEqual(expired, [], "drawn alone hands the store no instant");
  assert.equal(format, "$timed(contextPercent, 10)", "and carries the format in force as written");
  assert.equal(text, bound.render(sample, 80, theme), "the text is the one render answers");
  assert.deepEqual(expired, [10_000], "render hands the showing piece's instant on, as it always has");
  // The piece hides from its instant on, and the hidden text is still what both answer.
  const elapsed = { ...sample, sampledAt: 10_000 };
  assert.equal(bound.drawn(elapsed, 80, theme).text, bound.render(elapsed, 80, theme));
  assert.equal(stripTerminalSequences(bound.drawn(elapsed, 80, theme).text), "");
  assert.deepEqual(expired, [10_000], "a hidden piece hands nothing on");
});

test("redgreen A2 the format in force is the picked state's written text, a style-only threshold kept", async () => {
  // The state in force decides both texts: the top level's `$contextPercent`, then the threshold at
  // 80's `$bar(contextPercent) hot`, while the threshold at 90 writes only a style and so keeps the
  // top level's format (design D4).
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const parse = (format: string) => parseFormat(set, format, fgCheck);
  const bound = instrumentBindings(fgCheck, set, () => {}, new Map([[named("context").name, {
    parsed: parse("$contextPercent"),
    style: {},
    label: "",
    thresholds: [
      { activeAt: 80, settings: { parsed: parse("$bar(contextPercent) hot") } },
      { activeAt: 90, settings: { style: { fg: "error" } } },
    ],
  }]]))(named("context"));
  assert.equal(bound.drawn(pressured(95), 40, theme).format, "$contextPercent",
    "a threshold writing only a style keeps the top level's written format");
  assert.equal(bound.drawn(pressured(85), 40, theme).format, "$bar(contextPercent) hot",
    "a threshold writing a format puts its own in force");
  const bar = stripTerminalSequences(bound.drawn(pressured(85), 40, theme).text);
  assert.equal(bar, `${"█".repeat(30)}${"░".repeat(6)} hot`,
    "and the bar draws 30 filled of the 36 columns the width leaves it");
  // A state writing no format falls back to the declaration's default, which is the text it shows.
  const bare = instrumentBindings(fgCheck, set, () => {}, new Map([[named("model").name, { style: {}, label: "" }]]))(named("model"));
  assert.equal(bare.drawn(seed, 80, theme).format, named("model").defaultFormat);
  // A sample whose choice throws rethrows, exactly as `render` does.
  const flagLookup = lookupWith({
    flappy: { text: () => "x", isBoolean: () => true, booleanValue: () => { throw new Error("flag threw"); } },
  });
  const flagged = instrumentBindings(fgCheck, flagLookup, () => {}, new Map([[named("model").name, {
    parsed: parseFormat(flagLookup, "$model", fgCheck),
    active: parseFormat(flagLookup, "$model!", fgCheck),
    style: {}, label: "", flag: "flappy",
  }]]))(named("model"));
  assert.throws(() => flagged.drawn(seed, 80, theme), /flag threw/, "drawn rethrows as render does");
  assert.throws(() => flagged.render(seed, 80, theme), /flag threw/);
});

test("redgreen A4 containProvided wraps drawn as it wraps render", async () => {
  // The reference draws inside the footer's own boundary: a provider's throw leaves the line with no
  // value, keeps the top level's format, and records the sentence the footer records (design D4).
  const { instrumentBindings, containProvided } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const lookup = lookupWith({}, { taiknr: { saved: { text: () => { throw new Error("provider getter"); } } } });
  const bound = instrumentBindings(fgCheck, lookup, () => {}, new Map([[recallState.name, {
    parsed: parseFormat(lookup, "$taiknr.saved", fgCheck), style: {}, label: "",
  }]]))(recallState);
  const recorded: Fault[] = [];
  const wrapped = containProvided(bound, ["taiknr"], fault => void recorded.push(fault));
  assert.deepEqual(wrapped.drawn(seed, 80, theme), { text: "", format: "$taiknr.saved" },
    "an escaping throw answers no text and the top level's format");
  assert.deepEqual(recorded.map(fault => fault.part),
    ["an instrument naming taiknr's variables failed to render"], "in the sentence the footer's record carries");
  assert.equal(recorded[0]?.scope, "taiknr");
  assert.equal(wrapped.render(seed, 80, theme), "", "render is contained as it always was");
  assert.equal(wrapped.topLevelFormat, "$taiknr.saved", "the static format passes through the wrapper");
});

test("FA-I4 a provider number beside an unknown text still chooses the state", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  // The state is chosen from the number alone, so a provider's `pct` that answers 95 and no text
  // takes the threshold at 90, whose state names no unknown text (statusline, "A provider number
  // beside an unknown text"). Green at the base: this is the reading the change must not disturb.
  const lookup = lookupWith({}, { taiknr: { pct: { text: () => undefined, number: () => 95 } } });
  const declaration = named("context");
  const bound = instrumentBindings(fgCheck, lookup, () => {}, new Map([[declaration.name, {
    parsed: parseFormat(lookup, "$bar(taiknr.pct)", fgCheck), style: {}, label: "",
    thresholds: [{ activeAt: 90, settings: { parsed: parseFormat(lookup, "hot", fgCheck) } }],
  }]]))(declaration);
  assert.equal(stripTerminalSequences(bound.render(seed, 20, fakeTheme())), "hot");
});

/** The reading a counted token total makes: the window is fixed, so the share is the tokens'. */
function atTokens(tokens: number): Readings {
  return { ...seed, contextUsage: { tokens, percent: (tokens / 200000) * 100, contextWindow: 200000 } };
}

/** A provider set whose numbers a calculated bar can reach. */
const numbered = lookupWith({}, {
  taiknr: {
    saved: { text: () => "4.10", number: () => 4.1 },
    zero: { text: () => "0", number: () => 0 },
    recallRunning: { text: () => "deciding", number: () => 1, isBoolean: () => true },
  },
});

test("FA-I1 a calculated bar whose operand the registry does not know renders nothing and throws nothing", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const declaration = named("context");
  // Parsed where taiknr's variable is known, and bound where it is not: the lookup is live, so a
  // render can meet an operand the registry does not know (registration.ts's live lookup).
  const bound = instrumentBindings(fgCheck, set, () => {}, new Map([[declaration.name, {
    parsed: parseFormat(numbered, "$bar(taiknr.saved * 2)", fgCheck), style: {}, label: "",
  }]]))(declaration);
  assert.equal(bound.render(seed, 20, fakeTheme()), "", "nothing renders, and nothing throws");
  assert.equal(bound.fills(seed), true, "the row's spare columns are still the bar's");
});

test("FA-I2 a threshold is chosen by the number a calculated bar draws", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("context");
  /** One bound instrument whose states are the `activeAt` and format pairs a case names. */
  const bound = (format: string, lookup: typeof set, states: ReadonlyArray<readonly [number, string]> = []) =>
    instrumentBindings(fgCheck, lookup, () => {}, new Map([[declaration.name, {
      parsed: parseFormat(lookup, format, fgCheck), style: {}, label: "",
      thresholds: states.map(([activeAt, stateFormat]) => ({
        activeAt, settings: { parsed: parseFormat(lookup, stateFormat, fgCheck) },
      })),
    }]]))(declaration);

  // 75 takes the threshold at 70, whose state renders its own text; 50 takes the top level's track.
  const hot = bound("$bar(contextTokens / contextWindow * 100)", set, [[70, "hot"]]);
  assert.equal(stripTerminalSequences(hot.render(atTokens(150000), 20, theme)), "hot");
  const half = bound("$bar(contextTokens / contextWindow * 100)", set, [[70, "hot"]]);
  assert.equal(stripTerminalSequences(half.render(atTokens(100000), 20, theme)), "█".repeat(10) + "░".repeat(10));
  // A threshold's own format may be the calculation, and it renders the number the state was chosen by.
  const shown = bound("$bar(contextTokens / contextWindow * 100)", set, [[70, "$calc(contextTokens / contextWindow * 100)"]]);
  assert.equal(stripTerminalSequences(shown.render(atTokens(150000), 20, theme)), "75");
  // The flag half: a Boolean's number is never read, so both bars choose the state at 0.
  const flagThresholds = [[0, "zero"], [50, "half"]] as const;
  assert.equal(stripTerminalSequences(bound("$bar(taiknr.saved / taiknr.zero)", numbered, flagThresholds).render(seed, 20, theme)),
    "zero", "a divisor that reads 0 is no number");
  assert.equal(stripTerminalSequences(bound("$bar(taiknr.recallRunning * 100)", numbered, flagThresholds).render(seed, 20, theme)),
    "zero", "a Boolean is no number");
});

test("FA-I3 one calculation is read once per sample, operands included", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  let calls = 0;
  const counted = lookupWith({ counted: { text: () => "75", number: () => { calls += 1; return 75; } } });
  const declaration: InstrumentDeclaration = { ...named("context"), name: "counted.calc" };
  const bound = instrumentBindings(fgCheck, counted, () => {}, new Map([[declaration.name, {
    parsed: parseFormat(counted, "$bar(counted / 2)", fgCheck), style: {}, label: "",
  }]]))(declaration);
  const theme = fakeTheme();
  const first = bound.render(seed, 20, theme);
  const second = bound.render(seed, 20, theme);
  assert.equal(first, second, "both placements draw the one number the sample chose");
  assert.equal(stripTerminalSequences(first), "█".repeat(7) + "░".repeat(13));
  assert.equal(calls, 1, "the operand's number ran once for the sample");
});

test("FA-I5 an unknown operand blanks only the state in force that draws the bar", async () => {
  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { parseFormat } = await import("../extensions/jefferson/format.ts");
  const theme = fakeTheme();
  const declaration = named("context");
  const unknownThinking: Readings = { ...seed, thinkingLevel: undefined };
  const bound = instrumentBindings(fgCheck, set, () => {}, new Map([[declaration.name, {
    parsed: parseFormat(set, "$bar(thinking / 2)", fgCheck), style: {},
    thresholds: [{ activeAt: 0, settings: { parsed: parseFormat(set, "no estimate", fgCheck) } }],
  }]]))(declaration);
  assert.equal(stripTerminalSequences(bound.render(unknownThinking, 20, theme)), "Context: no estimate",
    "the state at 0 names neither the bar nor its operand");
});

test("A46 no shipped instrument names either compaction name, and context's default format is unchanged", () => {
  // Publishing the names adds no instrument and changes no default (spec "Publishing the two names
  // changes no instrument"; S5, B15). A name written without its `$` inside `$calc(...)` or
  // `$bar(...)` is caught too, so the match is on the bare name.
  const names = /\bcompaction(?:Limit|s)\b/;
  for (const declaration of SHIPPED.instruments) {
    assert.equal(names.test(declaration.defaultFormat), false,
      `${declaration.name}'s default format names no compaction variable`);
    assert.equal(names.test(declaration.defaultLabel ?? ""), false,
      `${declaration.name}'s default label names no compaction variable`);
  }
  const context = SHIPPED.instruments.find(declaration => declaration.name === "jefferson.default.context");
  assert.equal(context?.defaultFormat, "$contextPercent/$contextWindow");
});
