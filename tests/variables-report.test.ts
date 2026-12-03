import assert from "node:assert/strict";
import { test } from "node:test";

import {
  INSTANT_NAMES, type Instants, type Readings,
} from "../extensions/jefferson/data/session-data-store.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import { variablesReport } from "../extensions/jefferson/variables-report.ts";

/** Every instant a store created at 0 holds: these cases read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

/** A session with a value in every part of the shared set, so every row shows something. */
const live: Readings = {
  provider: "anthropic",
  model: "claude-opus-4",
  thinkingLevel: "high",
  cwd: "/home/joel/projects/pi-jefferson",
  home: "/home/joel",
  branch: "custom-instruments",
  sessionName: "demo",
  statuses: new Map([["job", "running"]]),
  contextUsage: { tokens: 86_400, contextWindow: 200_000, percent: 43.2 },
  totals: { input: 1_200, output: 340, cacheRead: 20_400, cacheWrite: 3, cost: 0.042 },
  latestResponseUsage: { input: 4_000, output: 1_200, cacheRead: 22_000, cacheWrite: 800 },
  messageCounts: { total: 67, user: 7, assistant: 32, toolCalls: 5, toolResults: 27 },
  cacheRebilling: { cost: 0.051, tokens: 10_697, misses: 3 },
  notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } },
  instants: zeroInstants,
  sampledAt: 0,
};

/** Jefferson's own set, as its payload carries it. */
const own = [{ extension: "jefferson", variables: SHIPPED.variables }];

test("Jefferson's table alone", () => {
  assert.equal(variablesReport(live, own), [
    "Jefferson",
    "Variable               Shows",
    "$provider              anthropic",
    "$model                 claude-opus-4",
    "$thinking              high",
    "$contextTokens         86.4k",
    "$contextWindow         200k",
    "$contextPercent        43.2%",
    "$totalMessages         67",
    "$userMessages          7",
    "$assistantMessages     32",
    "$toolCalls             5",
    "$toolResults           27",
    "$inputTokens           1.2k",
    "$outputTokens          340",
    "$cacheReadTokens       20.4k",
    "$cacheWriteTokens      3",
    "$totalTokens           21.9k",
    "$turnInputTokens       4.0k",
    "$turnOutputTokens      1.2k",
    "$turnCacheReadTokens   22.0k",
    "$turnCacheWriteTokens  800",
    "$turnTotalTokens       28.0k",
    "$promptTokens          21.6k",
    "$cachedPercent         94.4%",
    "$uncachedTokens        1.2k",
    "$cost                  $0.042",
    "$rebilledCost          $0.051",
    "$rebilledTokens        10.7k",
    "$cacheMisses           3",
    "$sessionName           demo",
    "$path                  pi-jefferson",
    "$branch                custom-instruments",
    "$status                running",
    "$notice                Cache miss: 20k tokens re-billed (~$0.10)",
  ].join("\n"), "no extension registered a variable, so nothing follows Jefferson's table");
});

test("An extension's table", () => {
  const report = variablesReport(live, [
    ...own,
    {
      extension: "taiknr",
      variables: {
        contextTokens: { text: () => "125000" },
        savingDollars: { text: () => "$4.10" },
      },
    },
  ]);
  // The wording stands between Jefferson's table and the first extension's, and each table counts
  // its own name column, so the extension's longer names line up under its own header.
  assert.equal(report.slice(report.indexOf("Variables from other extensions")), [
    "Variables from other extensions",
    "Write an extension's variable with its name in front, as each table shows: $taiknr.contextTokens.",
    "Modifiers and theme colours follow it like any other variable: $taiknr.savingDollars|warning.",
    "$bar(...) draws any of them that holds a number: $bar(taiknr.contextPercent).",
    "An instrument that names one waits until that extension loads, and shows nothing until then.",
    "",
    "$taiknr",
    "Variable               Shows",
    "$taiknr.contextTokens  125000",
    "$taiknr.savingDollars  $4.10",
  ].join("\n"));
});

test("The Shows column", () => {
  // The scenario's session: the model is known, no notice is held, and the host carries no branch.
  const { notice: held, ...unheld } = live;
  assert.ok(held !== undefined, "the fixture holds a notice to leave out");
  const lines = variablesReport({ ...unheld, branch: undefined }, own).split("\n");
  const row = (name: string): string | undefined => lines.find(line => line === name || line.startsWith(`${name} `));
  assert.equal(row("$model"), "$model                 claude-opus-4", "a known value shows its text beside its name");
  assert.equal(row("$notice"), "$notice", "a composed variable with no kind live shows nothing, not a placeholder");
  assert.equal(row("$branch"), "$branch", "and so does a value the host does not carry");
});

test("An extension's text shows on one line, and a kind its set does not carry shows nothing", () => {
  // A provider's text arrives as it posted it, and its select may answer any string, an inherited
  // name included: each variable stays on one line, and only a kind the set carries composes.
  const lines = variablesReport(live, [...own, {
    extension: "taiknr",
    variables: {
      status: { text: () => " saving\nnow " },
      mode: { composed: { select: () => "constructor", values: {}, formats: { on: "on" } } },
    },
  }]).split("\n");
  assert.deepEqual(lines.slice(-2), ["$taiknr.status  saving now", "$taiknr.mode"]);
});

test("An extension that registered no variable prints no table", () => {
  const report = variablesReport(live, [...own, { extension: "taiknr", variables: {} }]);
  assert.equal(report, variablesReport(live, own), "the whole report is Jefferson's, with no wording and no title");
});
