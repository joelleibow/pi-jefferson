/**
 * The reference's content builder: what one frame of the `/jefferson` overlay shows, from one
 * sample and the registry. Pure — the sample and the sets arrive as values — so every line the view
 * draws is asserted here without a terminal (design D8, D9, D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { createEventBus, Theme } from "@earendil-works/pi-coding-agent";
import { sliceByColumn, stripTerminalSequences, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

import {
  adaptProvidedVariables, containVariable, instrumentBindings,
} from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import type {
  ReferenceCardField, ReferenceContent, ReferencePictureBody, ReferencePictureItem, ReferenceTableBody,
  ReferenceTableLine,
} from "../extensions/jefferson/components/reference/reference-lines.ts";
import { colourFor } from "../extensions/jefferson/components/reference/palette.ts";
import { branchVariables } from "../extensions/jefferson/components/variables/branch.ts";
import { compactionVariables } from "../extensions/jefferson/components/variables/compaction.ts";
import { contextVariables } from "../extensions/jefferson/components/variables/context.ts";
import { costVariables } from "../extensions/jefferson/components/variables/cost.ts";
import { HEADINGS } from "../extensions/jefferson/components/variables/headings.ts";
import { messagesVariables } from "../extensions/jefferson/components/variables/messages.ts";
import { modelVariables } from "../extensions/jefferson/components/variables/model.ts";
import { noticeVariables } from "../extensions/jefferson/components/variables/notice.ts";
import { homeRelative, pathVariables } from "../extensions/jefferson/components/variables/path.ts";
import { rebillingVariables } from "../extensions/jefferson/components/variables/rebilling.ts";
import { sessionVariables } from "../extensions/jefferson/components/variables/session.ts";
import { statusVariables } from "../extensions/jefferson/components/variables/status.ts";
import { thinkingVariables } from "../extensions/jefferson/components/variables/thinking.ts";
import { tokensVariables } from "../extensions/jefferson/components/variables/tokens.ts";
import {
  OWN_EXTENSION, type InternalVariable,
} from "../extensions/jefferson/components/variables/variable.ts";
import type { ReadingsView } from "../extensions/jefferson/data/field-value.ts";
import { createProviderFields } from "../extensions/jefferson/data/provider-fields.ts";
import {
  DEFAULT_CELL_TEXT, FOUNDATIONAL_OPTIONS, OFFERED_OPTIONS,
} from "../extensions/jefferson/components/instruments/instrument.ts";
import {
  DRAWS_NOTHING, INSTRUMENTS_COLUMNS, MODIFIER_BAR_WIDTH, MODIFIERS_COLUMNS,
  NOT_DRAWN, VARIABLES_COLUMNS, pictureWidthOf,
} from "../extensions/jefferson/components/reference/reference-sections.ts";
import { INSTANT_NAMES, type Instants, type Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { createFaultLedger, type Fault } from "../extensions/jefferson/faults.ts";
import {
  collapse, foregroundCheck, listedModifiers, numberOf, parseFormat,
} from "../extensions/jefferson/format.ts";
import type { VariableDeclaration } from "../extensions/jefferson/instrument-contract.ts";
import { UNREADABLE, type Configuration } from "../extensions/jefferson/configuration.ts";
import { referenceContent, type ReferenceInputs } from "../extensions/jefferson/reference-content.ts";
import { createRegistry, writtenName, type Registry, type VariableSet } from "../extensions/jefferson/registration.ts";
import { createRegistrationListener } from "../extensions/jefferson/registration-listener.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import { readThroughSource } from "./configuration-source.ts";
import { BACKGROUNDS, FOREGROUNDS, fakeTheme, themeFor } from "./fake-theme.ts";

/** The frame's inner width every builder case is built at: a 78-column render's own content. */
const WIDTH = 74;

/** An adapted provider set, as the listener adapts one at a registration (design D9). */
function adapted(variables: Readonly<Record<string, VariableDeclaration>>) {
  return adaptProvidedVariables("taiknr", variables, () => ({}) as ReadingsView, () => {}, () => undefined);
}

test("R1 a declared group and meaning survive adaptation, on either half", () => {
  // The two message keys are the extension's own words, so the adapter carries them beside the text
  // it adapts: a reference listing a variable under no heading would show a registration that
  // declared one (R8; instrument-registration, "A declared group and meaning").
  const set = adapted({
    saved: {
      text: () => "$4.10",
      group: "Savings",
      meaning: "what this session has saved so far",
    },
    state: {
      composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } },
      group: "Savings",
      meaning: "whether a recall is running",
    },
    bare: { text: () => "x" },
    halved: { text: () => "y", group: "Only a heading" },
  });
  assert.equal(set.saved?.group, "Savings");
  assert.equal(set.saved?.meaning, "what this session has saved so far");
  assert.equal(set.state?.group, "Savings", "a composed variable takes both keys too");
  assert.equal(set.state?.meaning, "whether a recall is running");
  assert.equal(set.bare?.group, undefined, "a declaration that carries neither keeps neither");
  assert.equal(set.bare?.meaning, undefined);
  assert.equal(set.halved?.group, "Only a heading", "one of the two declared arrives on its own");
  assert.equal(set.halved?.meaning, undefined);
});

// ---- Jefferson's own variables: eight headings, one meaning each (tasks 2.1, 2.2) ---------------

/** Every datum record Jefferson ships, and the heading D6 gives the file it lives in. */
const GROUPED: ReadonlyArray<[file: string, record: Readonly<Record<string, InternalVariable>>, heading: string]> = [
  ["model.ts", modelVariables, HEADINGS.model],
  ["thinking.ts", thinkingVariables, HEADINGS.model],
  ["context.ts", contextVariables, HEADINGS.context],
  ["compaction.ts", compactionVariables, HEADINGS.context],
  ["messages.ts", messagesVariables, HEADINGS.messages],
  ["cost.ts", costVariables, HEADINGS.cost],
  ["rebilling.ts", rebillingVariables, HEADINGS.cost],
  ["session.ts", sessionVariables, HEADINGS.workspace],
  ["path.ts", pathVariables, HEADINGS.workspace],
  ["branch.ts", branchVariables, HEADINGS.workspace],
  ["status.ts", statusVariables, HEADINGS.status],
  ["notice.ts", noticeVariables, HEADINGS.status],
];

test("B2 every one of Jefferson's variables carries one of the eight headings", () => {
  // D6 holds the eight strings once and says which datum file each belongs to; the case reads the
  // records rather than restating the names, and the turn counts split `tokens.ts` in two. The sets
  // are compared with `SHIPPED.variables`, so a datum file added to one and missing from the other
  // fails here rather than escaping a count a later change would bump (design D13, D6).
  const headings = Object.values(HEADINGS) as readonly string[];
  assert.equal(headings.length, 8);
  assert.deepEqual([...headings], [
    "Model", "Context", "Messages", "Tokens, this session", "Tokens, last turn", "Cost", "Workspace", "Status",
  ], "R6's eight headings, in its order");
  for (const [file, record, heading] of GROUPED) {
    for (const [name, variable] of Object.entries(record)) {
      assert.equal(variable.group, heading, `${file}'s $${name}`);
    }
  }
  for (const [name, variable] of Object.entries(tokensVariables)) {
    assert.equal(variable.group, name.startsWith("turn") ? HEADINGS.tokensLastTurn : HEADINGS.tokensThisSession,
      `tokens.ts's $${name}`);
  }
  // The datum files this case walks are the ones Jefferson ships: no variable is left out of a walk
  // that only checks the records it was handed.
  const covered = [...GROUPED.flatMap(([, record]) => Object.keys(record)), ...Object.keys(tokensVariables)];
  assert.deepEqual(covered.sort(), Object.keys(SHIPPED.variables).sort(), "every shipped variable is walked");
  // And every heading a shipped variable carries is one of the eight, the composed variable too: a
  // heading written in a datum file would not be in the record.
  for (const [name, variable] of Object.entries(SHIPPED.variables)) {
    assert.ok(headings.includes(variable.group!), `$${name}'s heading ${JSON.stringify(variable.group)}`);
  }
});

test("B2 every one of Jefferson's variables gives a one-line meaning", () => {
  // R14's meanings are drawn in the `Meaning` column, so each is one line with no control character
  // and no surrounding space: the case is the rule D9 states for a provider's text, applied here,
  // and it reads every variable Jefferson ships rather than a count a later change would bump.
  for (const [name, variable] of Object.entries(SHIPPED.variables)) {
    assert.equal(typeof variable.meaning, "string", `$${name} carries a meaning`);
    assert.notEqual(variable.meaning!.trim(), "", `$${name}'s meaning is not blank`);
    assert.equal(variable.meaning, collapse(variable.meaning!), `$${name}'s meaning is one line: ${JSON.stringify(variable.meaning)}`);
  }
  // A meaning with a newline in it would fail the equality, which is what keeps one line per variable.
  assert.notEqual("a\nb", collapse("a\nb").trim());
});

// ---- The number a number modifier reads: one rule, exported (task 3.1) --------------------------

test("A3 numberOf is the number a number modifier reads, and a Boolean reads as none", () => {
  // The reference's `Number` column must show the rule the format language applies, so `format.ts`
  // exports it once and `resolveFormat` calls the same function (design D4; council ruling 7).
  const readings = {} as Readings;
  const variable = (number: () => number | null | undefined, isBoolean = false): InternalVariable =>
    ({ text: () => "x", number, ...(isBoolean ? { isBoolean: () => true } : {}) });
  assert.equal(numberOf(variable(() => 117986), readings), 117986, "a number is the number");
  assert.equal(numberOf(variable(() => 0), readings), 0, "zero is a number");
  assert.equal(numberOf(variable(() => null), readings), undefined, "a null is no number");
  assert.equal(numberOf(variable(() => undefined), readings), undefined, "an absent reading is none");
  assert.equal(numberOf(variable(() => Number.NaN), readings), undefined, "a NaN is no number");
  assert.equal(numberOf(variable(() => Number.POSITIVE_INFINITY), readings), undefined);
  assert.equal(numberOf(variable(() => Number.NEGATIVE_INFINITY), readings), undefined);
  assert.equal(numberOf({ text: () => "x" }, readings), undefined, "a variable with no number");
  // The gate comes before the reading, so a flag that also carries a number reads as none.
  let read = 0;
  assert.equal(numberOf(variable(() => { read++; return 5; }, true), readings), undefined);
  assert.equal(read, 0, "a Boolean's reading never runs");
  // A composed variable carries no number member at all.
  const composed: InternalVariable = { composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } } };
  assert.equal(numberOf(composed, readings), undefined);
});

// ---- One containment per provider variable (task 3.2) -------------------------------------------

/** Let every queued microtask run, so the ledger's delivery flush has happened. */
async function settled(): Promise<void> {
  await new Promise(resolve => setImmediate(resolve));
}

test("A4 containVariable answers the read, and a throw becomes that variable's own fault", () => {
  // The reference reads provider variables with no instrument around them, so its own boundary
  // answers a throw as the adapter's: that line unknown, its fault recorded once (design D8; spec
  // "A provider's variable is contained inside the reference").
  const recorded: Fault[] = [];
  const report = (fault: Fault): void => void recorded.push(fault);
  assert.equal(containVariable("taiknr", "saved", report, () => "$4.10", ""), "$4.10", "the answer comes back");
  assert.deepEqual(recorded, [], "a read that answers records nothing");
  assert.equal(containVariable("taiknr", "saved", report, () => { throw new Error("boom"); }, ""), "",
    "a throw answers the absent value");
  assert.deepEqual(recorded, [{
    scope: "variable:taiknr.saved", kind: "throw", part: "taiknr's variable saved threw",
  }], "one fault, under the adapter's own scope and sentence");
  // An answer that is no text at all still comes back as it is: the containment classifies nothing.
  const answer = { then: undefined };
  assert.equal(containVariable("taiknr", "saved", report, () => answer, undefined), answer);
  // A thenable whose `then` getter throws, read inside the read: that is the escape the boundary is
  // for, and the containment answers absent rather than letting it leave the frame.
  const escaping = { get then(): never { throw new Error("no then"); } };
  const absent = { text: undefined };
  const read = (): typeof absent => ({ text: escaping.then === undefined ? undefined : absent.text });
  assert.equal(containVariable("taiknr", "saved", report, read, absent), absent);
  assert.equal(recorded.length, 2, "each throw is one fault");
});

test("A4 two throws for one variable deliver exactly one notice", async () => {
  // The ledger dedupes by scope and kind, so a frame that throws twice, or two frames that each
  // throw, tell the user once (design D8; faults.ts).
  const ledger = createFaultLedger();
  const told: string[] = [];
  ledger.open(message => void told.push(message));
  for (const pass of [1, 2]) {
    assert.equal(containVariable("taiknr", "saved", fault => ledger.record(fault),
      () => { throw new Error(`pass ${pass}`); }, ""), "");
  }
  await settled();
  assert.deepEqual(told, ["pi-jefferson: taiknr's variable saved threw"]);
});

test("A4 two reads of one variable both answer, and a second variable keeps its own scope", () => {
  const recorded: Fault[] = [];
  const report = (fault: Fault): void => void recorded.push(fault);
  assert.equal(containVariable("taiknr", "saved", report, () => "1", ""), "1");
  assert.equal(containVariable("taiknr", "saved", report, () => "2", ""), "2", "the same variable reads twice");
  assert.equal(containVariable("taiknr", "other", report, () => { throw new Error("x"); }, ""), "");
  assert.deepEqual(recorded.map(fault => fault.scope), ["variable:taiknr.other"]);
});

// ---- The content builder: sources, lines, headings (task 3.3) -----------------------------------

/** Every instant a store created at 0 holds: these cases read values, not times. */
const zeroInstants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants;

/** A session with a value in every part of the shared set, so every line shows something. */
const live: Readings = {
  provider: "anthropic",
  model: "claude-opus-4",
  thinkingLevel: "high",
  cwd: "/home/joel/projects/pi-jefferson",
  home: "/home/joel",
  branch: "reference-overlay",
  sessionName: "demo",
  statuses: new Map([["job", "running"]]),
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

/** Jefferson's own set, as its payload carries it. */
const own = [{ extension: OWN_EXTENSION, variables: SHIPPED.variables }] as const;

/**
 * One registry holding exactly the sets a case hands in, in that order: Jefferson's set carries its
 * own declarations, and a provider's carries none (design D14).
 */
function registryOf(...sets: VariableSet[]): Registry {
  const registry = createRegistry();
  for (const set of sets) {
    registry.accept(set.extension, set.variables, set.extension === OWN_EXTENSION ? SHIPPED.instruments : []);
  }
  return registry;
}

/**
 * One frame's inputs from real objects: the sample the case reads, the registry it built, a read that
 * shows no configuration file, and the recorder it passes (design D1).
 */
function inputsOf(sample: Readings, registry: Registry, record: (fault: Fault) => void = () => {}): ReferenceInputs {
  return { sample, registry, configuration: readThroughSource(undefined).configuration, theme: fakeTheme(), record };
}

/**
 * One frame's inputs from a file-backed read: the read's own registry and configuration, so a
 * registration accepted after it reaches the read's joins (design D2, D12).
 */
function inputsFrom(
  read: { configuration: Configuration; registry: Registry },
  sample: Readings = live,
  record: (fault: Fault) => void = () => {},
): ReferenceInputs {
  return { sample, registry: read.registry, configuration: read.configuration, theme: fakeTheme(), record };
}

/** One registration through the bus, and the registry it left behind (design D9). */
async function registered(...payloads: unknown[]): Promise<{ registry: Registry; told: string[] }> {
  const events = createEventBus();
  const registry = createRegistry();
  const ledger = createFaultLedger();
  const told: string[] = [];
  ledger.open(message => void told.push(message));
  createRegistrationListener({
    events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
  }).receiveTheme(fakeTheme());
  for (const payload of payloads) events.emit("jefferson:registration", payload);
  await settled();
  return { registry, told };
}

/** A table line as the cases read it: its cells' texts flattened, one per column. */
type CaseLine = ReferenceTableLine & { readonly texts: readonly string[] };

/** One table body, or a failure naming the shape the frame answered instead. */
function tableOf(content: ReferenceContent): ReferenceTableBody {
  assert.equal(content.tab.body.kind, "table", "the tab answers a table");
  return content.tab.body as ReferenceTableBody;
}

/** One picture body, or a failure naming the shape the frame answered instead. */
function pictureOf(content: ReferenceContent): ReferencePictureBody {
  assert.equal(content.tab.body.kind, "picture", "the tab answers a picture");
  return content.tab.body as ReferencePictureBody;
}

/** A table's entries, which is where its headings, its note and its lines live. */
function entriesOf(content: ReferenceContent): ReferenceTableBody["entries"] {
  return tableOf(content).entries;
}

/** The extension sentence a tab opens with, its runs joined as the view paints them. */
function sentenceOf(content: ReferenceContent): string | undefined {
  return tableOf(content).sentence?.map(run => run.text).join("");
}

/** One table line with its cell texts flattened, so a case reads one column at a time. */
function withTexts(line: ReferenceTableLine): CaseLine {
  return { ...line, texts: line.cells.map(cell => cell.text) };
}

/** The lines of the tab a frame drew, or a failure naming what it answered instead. */
function drawn(content: ReferenceContent): CaseLine[] {
  return entriesOf(content).filter((line): line is ReferenceTableLine => line.kind === "line").map(withTexts);
}

/** One line by the name it copies, which is its line name too. */
function named(content: ReferenceContent, name: string): CaseLine {
  const found = drawn(content).find(line => line.name === name);
  assert.ok(found, `no line named ${name} in ${JSON.stringify(drawn(content).map(line => line.name))}`);
  return found;
}

/** The headings a tab draws, in the order it draws them. */
function headings(content: ReferenceContent): string[] {
  return entriesOf(content).flatMap(line => line.kind === "heading" ? [line.text] : []);
}

test("B1 Jefferson's tab draws the eight headings once each, in R6's order", () => {
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  assert.deepEqual(headings(content), [
    "Model", "Context", "Messages", "Tokens, this session", "Tokens, last turn", "Cost", "Workspace", "Status",
  ]);
  assert.equal(content.tab.source, OWN_EXTENSION);
  assert.equal(content.tab.label, "Jefferson");
  assert.equal(sentenceOf(content), undefined, "Jefferson's own tab needs no instruction");
  assert.deepEqual(content.sources.map(source => source.label), ["Jefferson"]);
});

test("B3 the session's token counts gather under one heading, above the turn's", () => {
  // `tokens.ts` registers the turn counts in the middle of the session counts, so gathering by
  // heading is what draws "Tokens, this session" once, above the turn block (D6, R6).
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  const order = entriesOf(content).map(line => line.kind === "heading" ? `#${line.text}` : line.kind === "line" ? line.name : "✦");
  const sessionHeading = order.indexOf("#Tokens, this session");
  const turnHeading = order.indexOf("#Tokens, last turn");
  assert.ok(sessionHeading !== -1 && sessionHeading < turnHeading, order.join(" "));
  for (const name of ["$inputTokens", "$totalTokens", "$promptTokens", "$cachedPercent", "$uncachedTokens"]) {
    const at = order.indexOf(name);
    assert.ok(at > sessionHeading && at < turnHeading, `${name} is under the session's heading`);
  }
  for (const name of ["$turnInputTokens", "$turnTotalTokens"]) {
    assert.ok(order.indexOf(name) > turnHeading, `${name} is under the turn's heading`);
  }
});

test("B4 a text variable's heading and meaning arrive from a registration", async () => {
  const { registry, told } = await registered({
    extension: "taiknr",
    variables: {
      saved: { text: () => "$4.10", group: "Savings", meaning: "what this session has saved so far" },
    },
    instruments: [],
  });
  assert.deepEqual(told, []);
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(content.sources.map(source => source.label), ["Jefferson", "taiknr"]);
  assert.deepEqual(headings(content), ["Savings"]);
  const line = named(content, "$taiknr.saved");
  assert.equal(line.texts[0], "$taiknr.saved");
  assert.equal(line.texts[1], "$4.10");
  assert.equal(line.texts[3], "what this session has saved so far");
  assert.equal(sentenceOf(content), "✦ from your extension taiknr · write them as $taiknr.‹variable›");
});

test("B5 a composed variable's heading, meaning and composed text arrive too", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      state: {
        composed: {
          select: () => "busy",
          values: { jobs: () => "3" },
          formats: { busy: "Working: $jobs jobs" },
        },
        group: "Recall",
        meaning: "whether a recall is running",
      },
    },
    instruments: [{ name: "recall", defaultFormat: "$taiknr.state" }],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(headings(content), ["Recall"]);
  const line = named(content, "$taiknr.state");
  assert.equal(line.texts[1], "Working: 3 jobs", "the selected kind's text, composed from its values");
  assert.equal(line.texts[3], "whether a recall is running");
  assert.equal(line.texts[2], "", "a composed variable carries no number");
});

test("B11 a partly grouped registration lists its ungrouped variables first", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      alpha: { text: () => "1" },
      beta: { text: () => "2", group: "Savings" },
      gamma: { text: () => "3", group: "Savings" },
      delta: { text: () => "4" },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(entriesOf(content).map(line => line.kind === "heading" ? `#${line.text}` : line.kind === "line" ? line.name : "✦"), [
    "$taiknr.alpha", "$taiknr.delta", "#Savings", "$taiknr.beta", "$taiknr.gamma",
  ]);
  // Each group appears once, in the order of its first member, and its members keep registration order.
  const mixed = await registered({
    extension: "taiknr",
    variables: {
      one: { text: () => "1", group: "Second" },
      two: { text: () => "2", group: "First" },
      three: { text: () => "3", group: "Second" },
    },
    instruments: [],
  });
  const tabs = referenceContent(inputsOf(live, mixed.registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(entriesOf(tabs).map(line => line.kind === "heading" ? `#${line.text}` : line.kind === "line" ? line.name : "✦"), [
    "#Second", "$taiknr.one", "$taiknr.three", "#First", "$taiknr.two",
  ]);
});

test("B12 a registration that carried only instruments gets no tab", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    instruments: [{ name: "savings", defaultFormat: "Savings" }],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", undefined, WIDTH);
  assert.deepEqual(content.sources.map(source => source.name), [OWN_EXTENSION]);
  assert.equal(content.tab.source, OWN_EXTENSION);
});

test("B13 a source that is gone answers Jefferson's tab", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [],
  });
  assert.deepEqual(referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH).sources.map(one => one.name),
    [OWN_EXTENSION, "taiknr"]);
  registry.clearProvided();
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(content.sources.map(one => one.name), [OWN_EXTENSION]);
  assert.equal(content.tab.source, OWN_EXTENSION, "named by the extension it was built from");
  assert.equal(content.tab.label, "Jefferson");
  assert.equal(named(content, "$model").texts[1], "claude-opus-4", "Jefferson's tab, drawn");
  // A source that was never in the list answers the same way.
  assert.equal(referenceContent(inputsOf(live, registry), "variables", "never-registered", WIDTH).tab.source, OWN_EXTENSION);
});

test("B15 a then getter that throws blanks one line and warns once", async () => {
  // The adapter leaves a thenable whose `then` getter throws to the outer boundary; the reference is
  // that boundary here, so one variable goes unknown, its sibling draws, and the ledger tells once
  // (design D8; spec "A then getter that throws").
  const escaping = { get then(): never { throw new Error("no then"); } };
  const ledger = createFaultLedger();
  const told: string[] = [];
  ledger.open(message => void told.push(message));
  const providerVariables = adaptProvidedVariables("taiknr", {
    saved: { text: () => escaping as unknown as string },
    other: { text: () => "fine" },
  }, () => ({}) as ReadingsView, fault => ledger.record(fault), () => undefined);
  const sets: VariableSet[] = [
    { extension: OWN_EXTENSION, variables: SHIPPED.variables },
    { extension: "taiknr", variables: providerVariables },
  ];
  for (const pass of [1, 2]) {
    const content = referenceContent(inputsOf(live, registryOf(...sets), fault => ledger.record(fault)), "variables", "taiknr", WIDTH);
    assert.equal(named(content, "$taiknr.saved").texts[1], "", `the throwing variable is unknown, pass ${pass}`);
    assert.equal(named(content, "$taiknr.saved").texts[2], "");
    assert.equal(named(content, "$taiknr.other").texts[1], "fine", "its sibling draws");
  }
  await settled();
  assert.deepEqual(told, ["pi-jefferson: taiknr's variable saved threw"]);
});

test("B16 an extension that declared no group and no meaning lists its variables plainly", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: { one: { text: () => "1" }, two: { text: () => "2" } },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.deepEqual(headings(content), [], "no heading, because none was declared");
  assert.deepEqual(drawn(content).map(line => line.name), ["$taiknr.one", "$taiknr.two"], "registration order");
  for (const line of drawn(content)) assert.equal(line.texts[3], "", "a blank Meaning");
});

test("B1 no extension registered leaves Jefferson's tab alone", () => {
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  assert.deepEqual(content.sources, [{ name: OWN_EXTENSION, label: "Jefferson" }]);
  // Jefferson's own variables, and the forms `$path` declares under its own line (D8): the names
  // come from the payload, so a variable added or dropped there is this case's to follow.
  assert.deepEqual(drawn(content).filter(line => !line.name.includes("|")).map(line => line.name).sort(),
    Object.keys(SHIPPED.variables).map(name => `$${name}`).sort(),
    "every one of Jefferson's variables, and no other");
});

// ---- A form's line under its variable (task 3.4) -----------------------------------------------

test("B6 $path's three forms sit under it in declaration order, and $model has none", () => {
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  const order = entriesOf(content).map(line => line.kind === "heading" ? `#${line.text}` : line.kind === "line" ? line.name : "✦");
  const at = order.indexOf("$path");
  assert.ok(at !== -1);
  assert.deepEqual(order.slice(at, at + 4), ["$path", "$path|base", "$path|absolute", "$path|relative"]);
  const base = named(content, "$path|base");
  assert.equal(base.texts[0], "  $path|base", "the column's text carries the two-space indent");
  assert.equal(base.texts[1], "pi-jefferson");
  assert.equal(named(content, "$path|absolute").texts[1], "/home/joel/projects/pi-jefferson");
  assert.equal(named(content, "$path|relative").texts[1], "~/projects/pi-jefferson");
  for (const form of ["$path|base", "$path|absolute", "$path|relative"]) {
    assert.equal(named(content, form).texts[2], "", `${form} shows its variable's number, and path has none`);
    assert.equal(named(content, form).texts[3], "", `${form} has no meaning of its own`);
  }
  // A variable declaring no form has no line beneath it: `$model` follows straight on to `$thinking`.
  assert.equal(order[order.indexOf("$model") + 1], "$thinking");
});

test("B7 a provider's form copies as $<ext>.<name>|<form>, and its throw blanks both lines", async () => {
  const { registry, told } = await registered({
    extension: "taiknr",
    variables: {
      saved: { text: () => "$4.10", forms: { short: () => "4.1", long: () => "$4.10 today" } },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  const short = named(content, "$taiknr.saved|short");
  assert.equal(short.texts[0], "  $taiknr.saved|short");
  assert.equal(short.texts[1], "4.1");
  assert.equal(named(content, "$taiknr.saved|long").texts[1], "$4.10 today");
  assert.deepEqual(told, []);

  // A form whose answer escapes: the variable's line and its form lines all go blank, and the fault
  // is told once (design D8: the form reads join that variable's one containment).
  const escaping = { get then(): never { throw new Error("no then"); } };
  const ledger = createFaultLedger();
  const notices: string[] = [];
  ledger.open(message => void notices.push(message));
  const providerVariables = adaptProvidedVariables("taiknr", {
    saved: { text: () => "fine", forms: { short: () => escaping as unknown as string } },
  }, () => ({}) as ReadingsView, fault => ledger.record(fault), () => undefined);
  const escaped = referenceContent(inputsOf(live,
    registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables },
      { extension: "taiknr", variables: providerVariables }), fault => ledger.record(fault)),
  "variables", "taiknr", WIDTH);
  assert.equal(named(escaped, "$taiknr.saved").texts[1], "", "the variable's line goes blank with its form's");
  assert.equal(named(escaped, "$taiknr.saved|short").texts[1], "");
  await settled();
  assert.deepEqual(notices, ["pi-jefferson: taiknr's variable saved threw"]);
});

test("B6 a form whose reading is undefined draws a blank Shows, and a composed variable has no forms", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      maybe: { text: () => "x", forms: { short: () => undefined } },
      state: { composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } } },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.equal(named(content, "$taiknr.maybe|short").texts[1], "");
  const names = drawn(content).map(line => line.name);
  assert.deepEqual(names, ["$taiknr.maybe", "$taiknr.maybe|short", "$taiknr.state"]);
});

// ---- The Number column's value (task 3.5) -------------------------------------------------------

test("B8 the Number column shows what a number modifier reads, and nothing else", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      tokens: { text: () => "117.9k", number: () => 117986, group: "Tokens" },
      flag: { text: () => "deciding" },
      state: { composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } } },
      plainText: { text: () => "no number" },
      saved: { text: () => "$4.10", number: () => 4.1, forms: { short: () => "4.1" } },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.equal(named(content, "$taiknr.tokens").texts[1], "117.9k", "the text the variable hands out");
  assert.equal(named(content, "$taiknr.tokens").texts[2], "117986", "and the number a modifier receives");
  assert.equal(named(content, "$taiknr.plainText").texts[2], "");
  assert.equal(named(content, "$taiknr.state").texts[2], "", "a composed variable carries no number");
  assert.equal(named(content, "$taiknr.saved|short").texts[2], "4.1", "a form's line shows its variable's number");
  // A flag is not a number, even when the provider also reports one (2026-12-01-number-modifiers R4).
  const adaptedFlag = adaptProvidedVariables("taiknr", {
    recallRunning: { text: () => "deciding", number: () => 1 },
  }, () => ({ recallRunning: true }) as ReadingsView, () => {}, field => field === "recallRunning" ? "boolean" : undefined);
  const flags = referenceContent(inputsOf(live,
    registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables },
      { extension: "taiknr", variables: adaptedFlag })),
  "variables", "taiknr", WIDTH);
  assert.equal(named(flags, "$taiknr.recallRunning").texts[1], "deciding");
  assert.equal(named(flags, "$taiknr.recallRunning").texts[2], "");
});

test("B9 a number is written without Intl, as D5's table states", () => {
  // The nine cases are the design's own table, pinned through the builder's output: an integer stays
  // exact, a float's tail never shows, and 10^21 and above keep `String`'s exponent (design D5).
  const cases: ReadonlyArray<[number, string]> = [
    [0.1 + 0.2, "0.3"],
    [0.000012, "0.000012"],
    [1312456.5, "1312456.5"],
    [-0.5, "-0.5"],
    [0.9999999, "1"],
    [-0.0000001, "0"],
    [1e21, "1e+21"],
    [1.5e30, "1.5e+30"],
    [123456789012345, "123456789012345"],
  ];
  const variables = Object.fromEntries(cases.map(([number], index) => [
    `case${index}`, { text: () => `${number}` as string, number: () => number, group: "Numbers" } as InternalVariable,
  ]));
  const set: VariableSet = { extension: "taiknr", variables };
  const content = referenceContent(inputsOf(live, registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables }, set)),
    "variables", "taiknr", WIDTH);
  for (const [index, [, written]] of cases.entries()) {
    assert.equal(named(content, `$taiknr.case${index}`).texts[2], written, `case ${index}`);
  }
  assert.equal(named(content, "$taiknr.case0").texts[1], "0.30000000000000004", "the column never shows that tail");
});

// ---- Provider text at the trust edge (task 3.6) -------------------------------------------------

test("B10 a group and a meaning are drawn as plain, single-line text", async () => {
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      multiline: { text: () => "1", meaning: "saved\n$99 left" },
      escaped: { text: () => "2", group: "\u001b]52;c;Zm9v\u0007Savings", meaning: "\u0007now\u001b" },
      blank: { text: () => "3", group: "" },
      spaces: { text: () => "4", group: "   ", meaning: "  \t " },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.equal(named(content, "$taiknr.multiline").texts[3], "saved $99 left", "the newline becomes one space");
  assert.equal(named(content, "$taiknr.escaped").texts[3], "now", "a bell and an escape leave nothing behind");
  assert.deepEqual(headings(content).map(text => text), ["]52;c;Zm9v Savings"],
    "the escape sequence's control characters are spaces, and the heading is one line");
  for (const name of ["$taiknr.blank", "$taiknr.spaces"]) {
    assert.equal(named(content, name).texts[3], "", `${name}'s spaces-only meaning counts as absent`);
  }
  // The empty and spaces-only groups count as absent, so their variables sit under no heading.
  const ungrouped = entriesOf(content).findIndex(line => line.kind === "line" && line.name === "$taiknr.blank");
  assert.ok(ungrouped !== -1);
  assert.equal(entriesOf(content).slice(0, 2).every(line => line.kind === "line"), true,
    "the ungrouped variables come first, under no heading");
});

test("B14 a released sample reads nothing at all", () => {
  // A released store reads no instant, so the builder reads no variable: every value is blank, no
  // provider function runs, and nothing is recorded (design D8; spec "No live sample").
  let calls = 0;
  const variables: VariableSet = {
    extension: "taiknr",
    variables: { saved: { text: () => { calls++; return "$4.10"; }, number: () => { calls++; return 4.1; } } },
  };
  const recorded: Fault[] = [];
  const released: Readings = { ...live, sampledAt: undefined };
  const content = referenceContent(inputsOf(released, registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables }, variables),
    fault => void recorded.push(fault)), "variables", "taiknr", WIDTH);
  assert.equal(calls, 0, "no provider function is called");
  assert.deepEqual(recorded, [], "and nothing is recorded");
  for (const line of drawn(content)) {
    assert.equal(line.texts[1], "", `${line.name}'s Shows is blank`);
    assert.equal(line.texts[2], "", `${line.name}'s Number is blank`);
  }
  assert.equal(named(content, "$taiknr.saved").name, "$taiknr.saved", "the line is still drawn");
  assert.equal(drawn(content).length, 1, "the provider's one variable, and no other");
  // Jefferson's own values are blank too, and `$path`'s form lines keep their places: a released
  // sample draws the same lines a live one does, counted from the live sample's own tab (D2).
  const jefferson = referenceContent(inputsOf(released, registryOf(...own)), "variables", undefined, WIDTH);
  assert.equal(named(jefferson, "$model").texts[1], "");
  assert.equal(named(jefferson, "$path|relative").texts[1], "");
  const lineCount = drawn(referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH)).length;
  assert.equal(drawn(jefferson).length, lineCount, "the same lines the live sample draws");
  // The same tab at a live sample shows the value, so the case is not passing on an empty table.
  const alive = referenceContent(inputsOf(live, registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables }, variables)),
    "variables", "taiknr", WIDTH);
  assert.equal(named(alive, "$taiknr.saved").texts[1], "$4.10");
});

test("redgreen E11 the seam builds the section it is asked for", () => {
  // One content function, one section key: the seam looks the key up in the builders' record and
  // answers that builder's content, and nothing of another section's (design D1).
  const registry = registryOf({ extension: OWN_EXTENSION, variables: SHIPPED.variables },
    { extension: "taiknr", variables: { saved: { text: () => "$4.10" } } });
  const inputs = inputsOf(live, registry);
  const variables = referenceContent(inputs, "variables", undefined, WIDTH);
  assert.equal(variables.tab.source, OWN_EXTENSION, "the Variables section opens on Jefferson's tab");
  assert.deepEqual(variables.sources.map(one => one.name), [OWN_EXTENSION, "taiknr"]);
  const asked = referenceContent(inputs, "variables", "taiknr", WIDTH);
  assert.equal(asked.tab.source, "taiknr");
  assert.ok(entriesOf(asked).some(line => line.kind === "line" && line.cells[0]?.text === "$taiknr.saved"),
    "the asked-for source's own lines");
  // A source that names none of what the section holds falls back to its first.
  assert.equal(referenceContent(inputs, "variables", "vanished", WIDTH).tab.source, OWN_EXTENSION);
});


// ---- The Instruments section: one table per source (design D8, D14) ----------------------------

/** One provider declaration for these cases: a name, the label it gives, and the format it draws. */
function provided(name: string, extra: { label?: string; format?: string } = {}) {
  return {
    name,
    defaultFormat: extra.format ?? "$contextPercent",
    ...(extra.label === undefined ? {} : { defaultLabel: extra.label }),
    options: FOUNDATIONAL_OPTIONS,
  };
}

test("redgreen E1 Jefferson's Instruments tab lists each shipped instrument by the name a row writes", () => {
  // The name is what the line copies and what a row writes: a shipped instrument's bare name, never
  // its registered one, with the declaration's own label and format (design D8, D14).
  const content = referenceContent(inputsOf(live, registryOf(...own)), "instruments", undefined, WIDTH);
  assert.equal(content.tab.source, OWN_EXTENSION);
  assert.equal(content.tab.label, "Jefferson");
  assert.equal(sentenceOf(content), undefined, "Jefferson's tab needs no sentence");
  assert.equal(content.tab.source, OWN_EXTENSION, "its tab strip's row draws the labels");
  assert.deepEqual(content.sources.map(one => one.label), ["Jefferson"]);
  const lines = drawn(content);
  assert.deepEqual(lines.map(line => line.name), SHIPPED.instruments.map(one => writtenName(one.name)));
  for (const [index, declaration] of SHIPPED.instruments.entries()) {
    const line = lines[index]!;
    assert.equal(line.texts[0], line.shownName, "the column and the copy confirmation draw one string");
    assert.equal(line.texts[1], line.name === "blank" ? "● row 1" : "○ not placed",
      `${line.name}'s placement in the default row`);
    assert.equal(line.texts[2], declaration.defaultLabel ?? "", `${line.name}'s label`);
    assert.equal(line.texts[3], declaration.defaultFormat === "" ? DRAWS_NOTHING : declaration.defaultFormat,
      `${line.name}'s format`);
  }
  assert.equal(lines[0]?.name, "blank", "a shipped instrument is listed by its bare name");
});

test("redgreen E2 the file's own tab is held by jefferson.custom, labelled Configuration", () => {
  // The tab reads the read that installed the footer and never the registry, lists each definition's
  // bare key, and leaves the label column blank because a definition carries no label (D14, D2).
  const read = readThroughSource({ instruments: { pomodoro: { format: "  $contextPercent\t" } } });
  const content = referenceContent(inputsFrom(read), "instruments", "jefferson.custom", WIDTH);
  assert.equal(content.tab.source, "jefferson.custom");
  assert.equal(content.tab.label, "Configuration");
  assert.deepEqual(content.sources.map(one => one.name), [OWN_EXTENSION, "jefferson.custom"]);
  const lines = drawn(content);
  assert.deepEqual(lines.map(line => line.name), ["pomodoro"], "the bare key, which a row writes");
  assert.equal(lines[0]?.texts[2], "", "a definition carries no label");
  // The read keeps the text exactly as written; the line draws it through the one plain-text helper,
  // which collapses and trims it, so the tab and the leading spaces do not reach the terminal (D9).
  assert.equal(read.configuration.definitions[0]?.format, "  $contextPercent\t", "the read's own fact");
  assert.equal(lines[0]?.texts[3], "$contextPercent", "and the drawn cell is the plain form of it");
});

test("redgreen E3 an extension's tab carries its registered name and lists <ext>.<name>", () => {
  // Jefferson's, then the file's own, then each extension that registered an instrument, in the order
  // the extensions first registered; an extension with no declaration gets no tab (design D14).
  const read = readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } } }, {
    before: registry => {
      registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [provided("taiknr.savings")]);
      registry.accept("quiet", { other: { text: () => "x" } }, []);
    },
  });
  const content = referenceContent(inputsFrom(read), "instruments", undefined, WIDTH);
  assert.deepEqual(content.sources.map(one => one.label), ["Jefferson", "Configuration", "taiknr"]);
  const extension = referenceContent(inputsFrom(read), "instruments", "taiknr", WIDTH);
  assert.equal(extension.tab.label, "taiknr");
  assert.deepEqual(drawn(extension).map(line => line.name), ["taiknr.savings"]);
  assert.equal(sentenceOf(extension), undefined, "an extension's tab needs no sentence: the label names it");
  // An extension that registered variables and no instrument has no tab.
  assert.equal(content.sources.some(one => one.name === "quiet"), false);
});

test("redgreen E4 an extension spelled like the file tab's label is a tab of its own", () => {
  // The file's tab is held by a key containing a dot, which no registration can take, so the label
  // standing there changes nothing (design D14; spec "An extension named like the file tab's label").
  const read = readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } } }, {
    before: registry => registry.accept("Configuration", {}, [provided("Configuration.widget")]),
  });
  const extension = referenceContent(inputsFrom(read), "instruments", "Configuration", WIDTH);
  assert.deepEqual(drawn(extension).map(line => line.name), ["Configuration.widget"]);
  const file = referenceContent(inputsFrom(read), "instruments", "jefferson.custom", WIDTH);
  assert.deepEqual(drawn(file).map(line => line.name), ["pomodoro"], "neither stands in for the other");
  assert.deepEqual(extension.sources.map(one => one.name),
    [OWN_EXTENSION, "jefferson.custom", "Configuration"], "both tabs are offered");
});

test("redgreen structural-S5R1-3 an OSC 52 sequence in a default label and format draws as spaces", () => {
  // A provider's declaration is text at the trust edge: one line, its control characters collapsed,
  // so nothing a terminal would interpret reaches the tab (design D8, D9; part 1's risk row).
  const read = readThroughSource(undefined, {
    before: registry => registry.accept("taiknr", {}, [{
      name: "taiknr.evil",
      defaultFormat: "\u001b]52;c;ZXZpbA==\u0007",
      defaultLabel: "a\u0007b\u001b]52;c;ZXZpbA==\u0007",
      options: FOUNDATIONAL_OPTIONS,
    }]),
  });
  const line = drawn(referenceContent(inputsFrom(read), "instruments", "taiknr", WIDTH))[0];
  assert.ok(line, "the line is drawn");
  for (const text of line.texts) assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(text), false, JSON.stringify(text));
  assert.equal(line.texts[2], "a b ]52;c;ZXZpbA==", "a space where each control character was, trimmed at the edges");
  assert.equal(line.texts[3], "]52;c;ZXZpbA==");
});

test("redgreen readiness-R1-7 Instruments on a rejected file lists no definition", () => {
  // A rejected file installs the default row and no definition, so the file's own tab is not offered
  // and every section still answers (design D2, D14).
  const read = readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } }, rows: "not a list" });
  assert.equal(read.configuration.file.kind, "rejected");
  const instruments = referenceContent(inputsFrom(read), "instruments", undefined, WIDTH);
  assert.equal(instruments.sources.some(one => one.name === "jefferson.custom"), false);
  assert.equal(instruments.tab.source, OWN_EXTENSION, "Instruments opens on Jefferson's tab");
  assert.ok(drawn(instruments).length > 0, "and lists what Jefferson ships");
  assert.ok(drawn(referenceContent(inputsFrom(read), "variables", undefined, WIDTH)).length > 0,
    "Variables still returns content");
});

test("redgreen readiness-R1-7 Instruments with no file opens on Jefferson's tab", () => {
  const read = readThroughSource(undefined);
  const content = referenceContent(inputsFrom(read), "instruments", undefined, WIDTH);
  assert.equal(content.sources[0]?.name, OWN_EXTENSION);
  assert.equal(content.sources.some(one => one.name === "jefferson.custom"), false, "the file's own tab is not offered");
  assert.equal(content.tab.source, OWN_EXTENSION);
});

test("redgreen E11 two sections are each built by their own builder", () => {
  // One content function, two sections: the seam looks the key up in the builders' record, so a
  // section's content is its own and never another's (design D1).
  const read = readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } } });
  const inputs = inputsFrom(read);
  const variables = referenceContent(inputs, "variables", undefined, WIDTH);
  const instruments = referenceContent(inputs, "instruments", undefined, WIDTH);
  assert.equal(variables.tab.source, OWN_EXTENSION);
  assert.ok(entriesOf(variables).some(line => line.kind === "heading"), "Variables gathers its lines under headings");
  assert.equal(instruments.tab.source, OWN_EXTENSION);
  assert.equal(entriesOf(instruments).some(line => line.kind === "heading"), false, "Instruments draws no heading");
  assert.deepEqual(entriesOf(instruments).filter(line => line.kind === "line").slice(0, 1)
    .map(line => line.cells[0]?.text), ["blank"], "and lists the shipped names");
  assert.deepEqual(instruments.sources.map(one => one.name), [OWN_EXTENSION, "jefferson.custom"]);
});


// ---- The Rows section: the footer's own picture, and why each instrument is there (D4, D7) -----

/** The item a row's Nth written instrument answers, or a failure naming what the page listed. */
function itemAt(content: ReferenceContent, written: string, position = 0): ReferencePictureItem {
  const found = pictureOf(content).items.filter(item => item.name === written)[position];
  assert.ok(found, `no item named ${written} in ${JSON.stringify(pictureOf(content).items.map(item => item.name))}`);
  return found;
}

/** One card field by its key, or a failure naming the keys the card carries. */
function fieldOf(item: ReferencePictureItem, label: string): ReferenceCardField {
  const found = item.fields.find(field => field.label === label);
  assert.ok(found, `no ${label} field in ${JSON.stringify(item.fields.map(field => field.label))}`);
  return found;
}

/** A picture line's visible text, with every escape code dropped and the picture's pad trimmed. */
function pictureText(content: ReferenceContent, index: number): string {
  return stripTerminalSequences(pictureOf(content).pictureLines[index]?.text ?? "").trimEnd();
}

/** One frame of Rows, built at the width the frame would give it. */
function rowsOf(read: Parameters<typeof inputsFrom>[0], sample: Readings = live): ReferenceContent {
  return referenceContent(inputsFrom(read, sample), "rows", undefined, WIDTH);
}

test("redgreen E5 Rows is one page: the footer's picture, a row label per line, and an item per instrument", () => {
  // Rows is one page with no tabs and no table: the footer's own lines, each opening row labelled,
  // and one item per instrument the row writes, in row and written order (design D7).
  const read = readThroughSource({
    rows: [[{ instrument: "branch" }, { instrument: "spacer" }], [{ instrument: "context" }]],
  });
  const content = rowsOf(read);
  assert.deepEqual(content.sources, [], "Rows has no sources");
  assert.equal(content.tab.source, undefined, "so its tab has no source");
  assert.equal(content.tab.label, undefined);
  const picture = pictureOf(content);
  assert.equal(picture.caption, "this is your footer, just as it sits under the editor");
  assert.equal(picture.labelWidth, Math.max(5, visibleWidth("row 2")) + 1, "the label column fits its widest label");
  assert.equal(picture.pictureWidth, pictureWidthOf(WIDTH, picture.labelWidth), "and the picture fits inside the frame");
  assert.deepEqual(picture.items.map(item => `${item.id}:${item.name}`),
    ["1:1:branch", "1:2:spacer", "2:1:context"], "one item per instrument, in row and written order");
  assert.deepEqual(picture.items.map(item => item.lineIndex), [0, 0, 2], "each on its own row's line");
  assert.deepEqual(picture.pictureLines.filter(line => line.label !== undefined).map(line => line.label), ["row 1", "row 2"]);
  for (const item of picture.items) assert.equal(fieldOf(item, "from").text, "Jefferson ships it");
  // The default row is one row of ten `blank` placements, each listed.
  const absent = rowsOf(readThroughSource(undefined));
  assert.deepEqual(pictureOf(absent).items.map(item => item.name), Array.from({ length: 10 }, () => "blank"));
  for (const item of pictureOf(absent).items) assert.equal(fieldOf(item, "from").text, "Jefferson ships it");
});

test("redgreen look-E1 Rows' body is the live picture, with its statement in every state", () => {
  // The body is the picture and nothing else: its caption, its width, its labels, and a statement
  // whose five states each say where the footer came from (design D7).
  const read = readThroughSource({ rows: [[{ instrument: "model" }]] });
  const content = rowsOf(read);
  const picture = pictureOf(content);
  assert.equal(picture.caption, "this is your footer, just as it sits under the editor");
  assert.equal(picture.labelWidth, 6, "`row 1` and its gap");
  assert.equal(picture.pictureWidth, pictureWidthOf(WIDTH, 6));
  assert.equal(picture.pictureLines[0]?.label, "row 1");
  assert.equal(picture.items.length, 1);
  assert.deepEqual(fieldOf(picture.items[0]!, "where").text, "row 1, on the left");
  assert.deepEqual(picture.statement, {
    label: "read from", separator: " ", path: read.path, italicLabel: true,
  });
  // The other four states, each in its own words (design D7).
  const absentRead = readThroughSource(undefined);
  const absent = rowsOf(absentRead);
  assert.equal(pictureOf(absent).statement.label, "no configuration file");
  assert.equal(pictureOf(absent).statement.separator, " · ");
  assert.equal(pictureOf(absent).statement.detail, "the default row draws");
  assert.equal(pictureOf(absent).items.length, 10, "the default row's ten placements are listed");
  const unreadable = rowsOf(readThroughSource("{"));
  assert.equal(pictureOf(unreadable).statement.label, UNREADABLE);
  assert.equal(pictureOf(unreadable).statement.detail, "the default row draws");
  const rejected = rowsOf(readThroughSource({ rows: "not a list" }));
  assert.equal(pictureOf(rejected).statement.label, "rejected; the default row draws");
  assert.equal(pictureOf(rejected).statement.detail, "the rows value is not a list");
  // A rejection reason carrying a C1 sequence draws as spaces, and stays free of control bytes
  // (`specs/reference-overlay/spec.md`, "A rejection reason carrying a C1 sequence").
  const c1Read = readThroughSource({ rows: [[{ instrument: "model", "wi\u009bdth": 1 }]] });
  assert.equal(c1Read.configuration.file.kind, "rejected");
  const c1Detail = pictureOf(rowsOf(c1Read)).statement.detail ?? "";
  assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(c1Detail), false, JSON.stringify(c1Detail));
  assert.ok(c1Detail.includes("wi dth"), "a space where the C1 byte was");
  const rowless = rowsOf(readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } } }));
  assert.equal(pictureOf(rowless).statement.label, "no rows; the default row draws");
  assert.equal(pictureOf(rowless).statement.detail, undefined);
  // Only `read from` is italic: every other state's outcome is plain (design D7).
  for (const [state, content] of [["no file", absent], ["unreadable", unreadable], ["rejected", rejected], ["no rows", rowless]] as const) {
    assert.equal(pictureOf(content).statement.italicLabel, false, `${state}: the outcome is not italic`);
  }
  // A path under the sample's home is drawn `~/pi-jefferson.json`, the one spelling that keeps the
  // outcome and the path on one row (design D7).
  const housed = { ...absentRead, configuration: { ...absentRead.configuration, path: "/home/joel/.pi/agent/pi-jefferson.json" } };
  assert.equal(pictureOf(referenceContent(inputsFrom(housed, { ...live, home: "/home/joel" }), "rows", undefined, WIDTH))
    .statement.path, "~/.pi/agent/pi-jefferson.json");
});

test("redgreen look-rows-holders Rows maps anchors, squeezed cells, past-tenth exclusions, and alignments from placements", () => {
  // A drawn placement points at the columns its own text takes; a squeezed one and one past its
  // row's tenth point at nothing and say why; and the card names the side its row wrote (design D4).
  const ten = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const read = readThroughSource({
    rows: [
      [{ instrument: "blank" }, { instrument: "blank", align: "right" }, { instrument: "blank", align: "center" }],
      [...ten, { instrument: "branch", align: "center" }],
    ],
  });
  const picture = pictureOf(rowsOf(read));
  const first = picture.items[0]!;
  assert.ok(first.anchor, "a drawn placement has an anchor");
  assert.equal(first.fields.some(field => field.label === "draws"), false, "and says nothing about drawing nothing");
  assert.equal(fieldOf(first, "where").text, "row 1, on the left");
  assert.equal(fieldOf(picture.items[1]!, "where").text, "row 1, on the right");
  assert.equal(fieldOf(picture.items[2]!, "where").text, "row 1, in the center");
  // The eleventh placement of row 2 is listed, drawn nowhere, and says why.
  const eleventh = picture.items[picture.items.length - 1]!;
  assert.equal(eleventh.name, "branch");
  assert.equal(eleventh.anchor, undefined, "past the tenth it has no anchor");
  assert.equal(fieldOf(eleventh, "draws").text, `${NOT_DRAWN} (past the tenth)`);
  assert.equal(fieldOf(eleventh, "where").text, "row 2, in the center", "the alignment is kept past the tenth");
  // A row squeezed to no columns says so, and one that simply draws nothing does not. The picture is
  // narrow here so the host cannot give every cell columns (design D4).
  const tight = readThroughSource({
    rows: [[{ instrument: "branch" }, { instrument: "path" }, { instrument: "model" }, { instrument: "context" }]],
  });
  const squeezed = pictureOf(referenceContent(inputsFrom(tight), "rows", undefined, 20));
  const pinched = squeezed.items.find(item => item.fields.some(field => field.text === `${NOT_DRAWN} (no columns left in this row)`));
  assert.ok(pinched, `the host gave a cell no columns: ${JSON.stringify(squeezed.items.map(item => [item.name, item.anchor]))}`);
  assert.equal(pinched.anchor, undefined, "a squeezed cell has no anchor");
  assert.equal(fieldOf(pinched, "draws").text, `${NOT_DRAWN} (no columns left in this row)`);
  assert.deepEqual([fieldOf(pinched, "draws").role, fieldOf(pinched, "draws").rowCap], ["meaning", 1],
    "in the meaning role, one row");
  assert.ok(squeezed.items.some(item => item.anchor !== undefined), "and the picture still draws what fits");
});

test("redgreen look-rows-card Rows card fields carry label, text, role, and rowCap in design D7 order", () => {
  // Every card is the same shape: whose it is, where it sits, why it draws nothing, and its format —
  // each field in its own role and its own row cap, so the view never guesses (design D7).
  const read = readThroughSource({ rows: [[{ instrument: "model" }, { instrument: "nope" }]] });
  const content = rowsOf(read);
  const picture = pictureOf(content);
  const model = picture.items[0]!;
  assert.deepEqual(model.fields.map(field => [field.label, field.role, field.rowCap]), [
    ["from", "star", 2],
    ["where", "meaning", 1],
    ["format", "shows", 2],
  ]);
  const shippedModel = SHIPPED.instruments.find(one => writtenName(one.name) === "model")!;
  assert.equal(fieldOf(model, "format").text, shippedModel.defaultFormat, "the format in force");
  assert.equal(model.cardColour, colourFor(model.name.length === 0 ? "" : "jefferson.default.model"),
    "the card takes its painting colour from the full name");
  assert.equal(model.cardTitle, "model", "the title is the spelling the row wrote");
  // An unknown name has no format field at all, because the blank instrument draws in its place.
  const unknown = picture.items[1]!;
  assert.deepEqual(unknown.fields.map(field => field.label), ["from", "where"]);
  assert.equal(fieldOf(unknown, "from").text, '"nope" is not a known instrument');
  // A definition that draws nothing shows the one mark the reference has for it.
  const blanked = pictureOf(rowsOf(readThroughSource({ rows: [[{ instrument: "spacer" }]] }))).items[0]!;
  assert.equal(fieldOf(blanked, "format").text, DRAWS_NOTHING);
  // A placement past its row's tenth has no format, and says why it draws nothing in the meaning role.
  const ten = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const past = pictureOf(rowsOf(readThroughSource({ rows: [[...ten, { instrument: "branch" }]] }))).items[10]!;
  assert.deepEqual(past.fields.map(field => [field.label, field.role, field.rowCap]), [
    ["from", "star", 2],
    ["where", "meaning", 1],
    ["draws", "meaning", 1],
  ]);
});

test("redgreen look-rows-bar Rows picture draws a bar instrument and trailing text on one picture line", () => {
  // A bar and the text after it are the footer's own line, so they land on one picture line inside
  // the picture's columns and the anchor covers only the instrument's own text (design D7).
  const read = readThroughSource({
    instruments: { gauge: { label: "", format: "$bar(contextPercent) $contextPercent" } },
    rows: [[{ instrument: "gauge" }]],
  });
  const content = rowsOf(read);
  const picture = pictureOf(content);
  const line = picture.pictureLines[0]!;
  assert.equal(visibleWidth(line.text), picture.pictureWidth, "one line, the picture's own columns");
  const anchor = picture.items[0]!.anchor;
  assert.ok(anchor, "the instrument drew text, so it has an anchor");
  const drawn = stripTerminalSequences(line.text);
  assert.ok(drawn.includes("43.2%"), `the percent follows the bar: ${JSON.stringify(drawn)}`);
  assert.ok(drawn.indexOf("43.2%") >= anchor.start, "and sits inside the instrument's own columns");
});

test("redgreen look-rows-clip Rows picture clips slots at a narrow picture width", () => {
  // The picture is narrower than the footer, so each instrument's text is clipped to its slot: what
  // the picture draws at an anchor is that instrument's own text clipped to the anchor's columns.
  const read = readThroughSource({
    instruments: {
      wide: { label: "", format: "$model via $provider and a great deal more text than fits" },
      wider: { label: "", format: "$branch $sessionName and more words that will not fit either" },
    },
    rows: [[{ instrument: "wide" }, { instrument: "wider" }]],
  });
  const picture = pictureOf(rowsOf(read));
  const line = picture.pictureLines[0]!;
  assert.equal(visibleWidth(line.text), picture.pictureWidth);
  assert.equal(picture.items.length, 2);
  for (const item of picture.items) {
    assert.ok(item.anchor, `${item.name} draws`);
    const slice = sliceByColumn(line.text, item.anchor.start, item.anchor.width);
    assert.equal(visibleWidth(slice), item.anchor.width, `${item.name}'s slice is exactly its columns`);
    const own = item.name === "wide"
      ? "claude-opus-4 via anthropic and a great deal more text than fits"
      : "reference-overlay demo and more words that will not fit either";
    assert.equal(stripTerminalSequences(slice), stripTerminalSequences(truncateToWidth(own, item.anchor.width)));
  }
});

test("redgreen look-rows-blank Rows picture draws blank's placeholder for an unknown placement", () => {
  // A name no source holds renders the blank instrument, so the picture draws its placeholder there
  // and the card says why, with no format field to name (design D7).
  const picture = pictureOf(rowsOf(readThroughSource({ rows: [[{ instrument: "nope" }]] })));
  const item = picture.items[0]!;
  assert.ok(item.anchor, "the blank instrument draws, so it has an anchor");
  const slice = sliceByColumn(picture.pictureLines[0]!.text, item.anchor.start, item.anchor.width);
  assert.equal(stripTerminalSequences(slice), stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, item.anchor.width)));
  assert.equal(fieldOf(item, "from").text, '"nope" is not a known instrument');
  assert.equal(item.fields.some(field => field.label === "format"), false, "no format for a name nothing holds");
});

test("redgreen look-rows-released with no live sample Rows asks no instrument", () => {
  // A released store reads no value, so Rows asks no instrument at all: nothing draws, nothing is
  // recorded, and every card shows the top level's written format (design D7).
  let asked = 0;
  const read = readThroughSource({
    instruments: { saved: { label: "", format: "$taiknr.saved" } },
    rows: [[{ instrument: "saved" }, { instrument: "nope" }]],
  }, {
    before: registry => registry.accept("taiknr", { saved: { text: () => { asked += 1; return "$4.10"; } } },
      [provided("saved")]),
  });
  const content = rowsOf(read, { ...live, sampledAt: undefined });
  const picture = pictureOf(content);
  assert.equal(asked, 0, "no instrument is asked");
  assert.deepEqual(read.reported, [], "and no fault is recorded");
  assert.equal(picture.items.some(item => item.anchor !== undefined), false, "no item has an anchor");
  for (const line of picture.pictureLines) {
    assert.equal(stripTerminalSequences(line.text).includes("$4.10"), false);
    assert.equal(stripTerminalSequences(line.text).includes(DEFAULT_CELL_TEXT), false);
  }
  assert.equal(fieldOf(itemAt(content, "saved"), "format").text, "$taiknr.saved", "the top level's format");
});

test("redgreen E6 a row of eleven marks the eleventh not drawn, with no format and no call", () => {
  // The footer draws only a row's first ten: an eleventh item is listed and marked, and no provider
  // code runs for an instrument nobody sees (design D7; spec "An instrument past the tenth").
  let reads = 0;
  const ten = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const read = readThroughSource({ rows: [[...ten, { instrument: "taiknr.slow" }]] }, {
    before: registry => registry.accept("taiknr", { slow: { text: () => { reads += 1; return "slow"; } } },
      [provided("taiknr.slow")]),
  });
  const content = rowsOf(read);
  const items = pictureOf(content).items;
  assert.equal(items.length, 11, "all eleven are listed");
  const eleventh = items[10]!;
  assert.equal(eleventh.anchor, undefined);
  assert.equal(fieldOf(eleventh, "draws").text, `${NOT_DRAWN} (past the tenth)`);
  assert.equal(eleventh.fields.some(field => field.label === "format"), false, "and carries no format");
  assert.equal(fieldOf(eleventh, "from").text, "taiknr provides it", "while still saying whose it is");
  assert.equal(reads, 0, "the instrument is never asked");
  assert.deepEqual(read.reported, [], "and no fault is recorded");
  // A row within the ceiling marks nothing, and every item draws.
  for (const item of items.slice(0, 10)) {
    assert.equal(item.fields.some(field => field.label === "draws"), false);
    assert.ok(item.anchor, `${item.id} draws`);
  }
});

test("redgreen E7 a Rows value keeps the footer's own styling, and its name draws collapsed", () => {
  // The picture is the footer's own output, so an instrument's styling stays; a name holding a
  // newline is kept as written and drawn collapsed, and a card's own text carries no control byte.
  const read = readThroughSource({
    instruments: { model: { style: { fg: "error" } } },
    rows: [[{ instrument: "model" }, { instrument: "taiknr.raw" }, { instrument: "pom\ndoro" }]],
  }, {
    before: registry => registry.accept("taiknr", {
      raw: { text: () => "a\u009bb" },
    }, [provided("taiknr.raw", { format: "$taiknr.raw" })]),
  });
  const content = rowsOf(read);
  const picture = pictureOf(content);
  const styled = picture.items[0]!;
  assert.ok(styled.anchor, "the styled instrument draws");
  assert.ok(picture.pictureLines[0]!.text.includes("\x1b["), "the footer's own styling is kept");
  assert.equal(pictureText(content, 0).includes("claude-opus-4"), true, "and its text is readable");
  const raw = picture.items[1]!;
  assert.ok(raw.anchor, "the raw value draws");
  assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(pictureText(content, 0)), false, "no control byte reaches the row");
  const named = picture.items[2]!;
  assert.equal(named.name, "pom\ndoro", "the name is kept as written");
  assert.equal(named.shownName, "pom doro", "and drawn collapsed");
  assert.equal(named.cardTitle, "pom doro");
});

test("redgreen E8 a Rows item carries the format in force, the top level's with no sample, and none when blank", () => {
  // The state in force on the frame's sample decides the format, the top level's is configuration and
  // shows with no sample, and an item the footer draws blank carries none (design D4, D7).
  const read = readThroughSource({
    instruments: {
      context: {
        label: "",
        format: "$contextPercent",
        thresholds: [{ activeAt: 80, format: "$bar(contextPercent) hot" }, { activeAt: 90, style: { fg: "error" } }],
      },
    },
    rows: [[{ instrument: "context" }, { instrument: "nope" }]],
  });
  const at = (percent: number): Readings => ({ ...live, contextUsage: { tokens: 1, percent, contextWindow: 200_000 } });
  const contextAt = (readings: Readings): ReferenceContent => rowsOf(read, readings);
  assert.equal(fieldOf(itemAt(contextAt(at(95)), "context"), "format").text, "$contextPercent", "the top level's at 95");
  assert.equal(fieldOf(itemAt(contextAt(at(85)), "context"), "format").text, "$bar(contextPercent) hot", "the threshold's at 85");
  assert.ok(pictureText(contextAt(at(85)), 0).includes("hot"), "and the picture draws the bar's text");
  // No live sample: no value, and the top level's written format.
  const released = contextAt({ ...live, sampledAt: undefined });
  assert.equal(pictureText(released, 0), "", "no sample, no value");
  assert.equal(fieldOf(itemAt(released, "context"), "format").text, "$contextPercent", "and the top level's format");
  // An item the footer draws with the blank instrument carries no format.
  const blanked = itemAt(contextAt(live), "nope");
  assert.equal(blanked.fields.some(field => field.label === "format"), false, "no format for an instrument that is not drawing");
});

test("redgreen implement-R1-2 Rows' statement prints a sibling of home, and a released sample's path, as given", () => {
  // The statement spells the path by the sample's own home: a sibling sharing home's prefix is not
  // under it, and a released sample carries no home, so both print the path as it is (design D7).
  const absent = readThroughSource(undefined);
  const pathAt = (path: string, sample: Readings): string => pictureOf(referenceContent(
    inputsFrom({ ...absent, configuration: { ...absent.configuration, path } }, sample), "rows", undefined, WIDTH,
  )).statement.path;
  assert.equal(pathAt("/a2/x.json", { ...live, home: "/a" }), "/a2/x.json");
  assert.equal(pathAt("/home/joel/x.json", { ...live, home: undefined, sampledAt: undefined }), "/home/joel/x.json");
});

test("redgreen E10 a Rows value whose provider throws is contained", () => {
  // The draw runs inside the boundary the footer's render is wrapped in: one warning in the ledger's
  // own words, no value, the top level's format, and no fault the builder adds (design D4, D7).
  const read = readThroughSource({
    instruments: { model: { label: "", format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }, { instrument: "branch" }]],
  }, { before: registry => registry.accept("taiknr", { saved: { text: () => { throw new Error("provider getter"); } } }, []) });
  const content = rowsOf(read);
  const model = itemAt(content, "model");
  const own = model.anchor === undefined
    ? ""
    : stripTerminalSequences(sliceByColumn(pictureOf(content).pictureLines[0]!.text, model.anchor.start, model.anchor.width)).trim();
  assert.equal(own, "", "the drawing cell carries no value");
  assert.equal(fieldOf(model, "format").text, "$taiknr.saved", "and the top level's format");
  assert.deepEqual([...new Set(read.reported.map(fault => fault.part))],
    ["an instrument naming taiknr's variables failed to render"], "one fault, in the ledger's words");
  assert.deepEqual([...new Set(read.reported.map(fault => fault.scope))], ["taiknr"]);
});

test("redgreen codebase-CB-4 a row placing spacer and an unknown name says which is which", () => {
  // An instrument that resolves says whose it is and carries no `draws` field, whatever it draws now,
  // and a name nothing holds shows the blank instrument's placeholder beside the outcome (D7).
  const content = rowsOf(readThroughSource({ rows: [[{ instrument: "spacer" }, { instrument: "nope" }]] }));
  const spacer = itemAt(content, "spacer");
  assert.equal(spacer.fields.some(field => field.label === "draws"), false, "spacer draws nothing, and is not marked");
  assert.equal(fieldOf(spacer, "from").text, "Jefferson ships it");
  const unknown = itemAt(content, "nope");
  assert.equal(fieldOf(unknown, "from").text, '"nope" is not a known instrument');
  const slice = sliceByColumn(pictureOf(content).pictureLines[0]!.text, unknown.anchor!.start, unknown.anchor!.width);
  assert.equal(stripTerminalSequences(slice),
    stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, unknown.anchor!.width)));
});

test("redgreen codebase-CB-1 a flag's active text is the format in force on the Rows item", () => {
  const read = readThroughSource({
    instruments: {
      recallState: { label: "Recall:", format: "$taiknr.recallRunning", active: "on call", inactive: "round over" },
    },
    rows: [[{ instrument: "recallState" }]],
  }, {
    before: registry => registry.accept("taiknr", {
      recallRunning: { text: () => "deciding", isBoolean: () => true, booleanValue: () => true },
    }, []),
  });
  const content = rowsOf(read);
  const item = itemAt(content, "recallState");
  assert.equal(fieldOf(item, "format").text, "on call", "the active text the file wrote");
  assert.equal(pictureText(content, 0), "Recall: on call", "and the value the footer draws, label included");
});

test("redgreen codebase-CB-R4-1 with no live sample a blanked line still says why and draws nothing", () => {
  const content = rowsOf(readThroughSource({ rows: [[{ instrument: "nope" }]] }), { ...live, sampledAt: undefined });
  const item = itemAt(content, "nope");
  assert.equal(fieldOf(item, "from").text, '"nope" is not a known instrument');
  assert.equal(item.anchor, undefined, "no value without a sample");
  assert.equal(pictureText(content, 0), "", "so the picture draws nothing");
  assert.equal(item.fields.some(field => field.label === "format"), false, "and no format for a name nothing holds");
});

test("redgreen readiness-R1-6 a timed piece Rows shows hands the store no instant", () => {
  // Rows reads the bound instrument with no expiry: the piece still shows by the sample's instant,
  // but the overlay never arms the footer's timer (spec "A timed piece Rows shows").
  const read = readThroughSource({
    instruments: { model: { label: "", format: "$timed(model, 5) $model" } },
    rows: [[{ instrument: "model" }]],
  });
  const showing = { ...live, sampledAt: 1_000, instants: Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Instants };
  const content = rowsOf(read, showing);
  assert.deepEqual(read.expired, [], "no instant reaches the store");
  assert.ok(pictureText(content, 0).includes("claude-opus-4"), "and the piece's text still shows");
});

test("redgreen readiness-R1-7 a file's own instrument naming a provider's variable is contained", () => {
  const read = readThroughSource({
    instruments: { pomodoro: { label: "", format: "$taiknr.saved" }, branch: { label: "" } },
    rows: [[{ instrument: "pomodoro" }, { instrument: "branch" }]],
  }, { before: registry => registry.accept("taiknr", { saved: { text: () => { throw new Error("provider getter"); } } }, []) });
  const content = rowsOf(read);
  assert.equal(pictureText(content, 0).includes("reference-overlay"), true, "every other cell on the row draws");
  assert.deepEqual([...new Set(read.reported.map(fault => fault.scope))], ["taiknr"], "and one warning names taiknr");
});

test("redgreen readiness-R1-7 a refusal's part carrying a C1 byte draws as a space", () => {
  const read = readThroughSource({
    instruments: { "taiknr.usage": { "width\u009b": 5 } },
    rows: [[{ instrument: "taiknr.usage" }]],
  }, {
    before: registry => registry.accept("taiknr", {}, [provided("taiknr.usage")]),
  });
  const content = rowsOf(read);
  const refused = itemAt(content, "taiknr.usage");
  const from = fieldOf(refused, "from").text;
  assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(from), false, JSON.stringify(from));
  assert.ok(from.includes("width "), "a space where the C1 byte was");
  const anchor = refused.anchor;
  assert.ok(anchor, "the blank instrument draws in its place");
  const slice = stripTerminalSequences(sliceByColumn(pictureOf(content).pictureLines[0]!.text, anchor.start, anchor.width));
  assert.ok(slice.startsWith(DEFAULT_CELL_TEXT.slice(0, 8)), `and draws the blank instrument's placeholder: ${JSON.stringify(slice)}`);
});

test("redgreen readiness-R1-7 a path carrying control bytes draws as spaces", () => {
  const read = readThroughSource(undefined, { directory: "odd\u001b[31mdir" });
  const path = pictureOf(rowsOf(read)).statement.path;
  assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(path), false, JSON.stringify(path));
  assert.ok(path.includes("odd [31mdir"), "the escape's own bytes read as text, spaced");
});

// ---- One spelling for a path under home (design D13) --------------------------------------------

test("redgreen C1 homeRelative spells a path under home the way the path variable does", () => {
  // The rule `$path|relative` already copies, extracted so Rows writes a path the one way (design D13).
  assert.equal(homeRelative("/home/joel/x.json", "/home/joel"), "~/x.json");
  assert.equal(homeRelative("/home/joel", "/home/joel"), "~", "home itself is one character");
  assert.equal(homeRelative("/etc/x.json", "/home/joel"), "/etc/x.json", "a path outside home is printed as given");
  assert.equal(homeRelative("/a2/x.json", "/a"), "/a2/x.json", "a shared prefix is not under home");
  assert.equal(homeRelative("/home/joel/x.json", undefined), "/home/joel/x.json", "no home prints the path");
  // The path variable reads the same rule, so the two cannot spell one path two ways.
  const variable = pathVariables.path!;
  const readings: Readings = { ...live, cwd: "/home/joel/projects", home: "/home/joel" };
  assert.equal(variable.forms?.relative?.(readings), "~/projects");
  assert.equal(variable.forms?.relative?.({ ...readings, home: undefined }), "/home/joel/projects");
});

// ---- The Modifiers section: six groups, live examples, and the running theme (design D2, D4–D8) ---

/**
 * One frame's inputs for Modifiers: a real `Theme` rather than `fakeTheme()`, because `Colours` reads
 * `theme.colors` and the fake carries none (design D7). The configuration defaults to a read that
 * found no file, as `inputsOf` does.
 */
function modifiersInputs(
  sample: Readings,
  registry: Registry,
  configuration: Configuration = readThroughSource(undefined).configuration,
  theme: Theme = themeFor("truecolor"),
): ReferenceInputs {
  return { sample, registry, configuration, theme, record: () => {} };
}

/** The sample the number examples read: four counts summing to 125,000, which `|group` separates. */
const numbered: Readings = {
  ...live,
  totals: { input: 100_000, output: 20_000, cacheRead: 5_000, cacheWrite: 0, cost: 0.5 },
};

/** Modifiers' page for one frame, built from the sample, registry, read and theme a case decides. */
function modifiersPage(
  sample: Readings = numbered,
  registry: Registry = registryOf(...own),
  configuration?: Configuration,
  theme?: Theme,
): ReferenceContent {
  return referenceContent(modifiersInputs(sample, registry, configuration, theme), "modifiers", undefined, WIDTH);
}

/** The lines under each heading, in drawing order, keyed by the heading's own text. */
function groupLines(content: ReferenceContent): Map<string, CaseLine[]> {
  const groups = new Map<string, CaseLine[]>();
  let heading: string | undefined;
  for (const entry of entriesOf(content)) {
    if (entry.kind === "heading") {
      heading = entry.text;
      groups.set(heading, []);
      continue;
    }
    if (heading !== undefined && entry.kind === "line") groups.get(heading)!.push(withTexts(entry));
  }
  return groups;
}

/** The note a table opens with, its runs joined as the view paints them. */
function noteOf(content: ReferenceContent): string {
  const note = entriesOf(content).find(entry => entry.kind === "note");
  return note === undefined ? "" : note.runs.map(run => run.text).join("");
}

/** One line by the text it copies, which is its identity and its written column too. */
function lineNamed(content: ReferenceContent, written: string): CaseLine {
  const found = drawn(content).find(line => line.name === written);
  assert.ok(found, `no line named ${written} in ${JSON.stringify(drawn(content).map(line => line.name))}`);
  return found;
}

/** The 20 meanings design D3 gives the table, in table order: the oracle the section draws. */
const MEANINGS: ReadonlyArray<readonly [string, string]> = [
  ["bold", "Adds the bold text attribute"],
  ["dim", "Adds the dim (faint) attribute"],
  ["italic", "Adds the italic text attribute"],
  ["underline", "Adds the underline attribute"],
  ["inverse", "Swaps foreground and background"],
  ["strikethrough", "Adds the strikethrough attribute"],
  ["capitalize", "Upper-cases the first character only"],
  ["upper", "Upper-cases the whole value"],
  ["lower", "Lower-cases the whole value"],
  ["group", "Adds locale separators to a number"],
  ["compact", "Short compact form of a number"],
  ["long", "Long word form of a number"],
  ["currency", "Formats US dollars in the locale"],
  ["percent", "Formats a 0–100 number as %"],
  ["bytes", "Formats bytes on a base-1000 scale"],
  ["duration", "Formats seconds into d, h, m, s"],
  ["round", "Rounds a number to nearest whole"],
  ["decimal", "Fixes a number to two decimals"],
  ["sign", "Shows + or - on a non-zero number"],
  ["accounting", "Locale accounting form on a number"],
];

test("redgreen M5 Modifiers draws six headings, and its three modifier groups in the table's order", () => {
  // The groups come from `format.ts`'s one table through its projection, so a modifier added there
  // appears here with no builder edit; the oracle is design D3's table, written out rather than read
  // back from the code (design D3; spec "Six groups in order", "The three modifier groups").
  const content = modifiersPage();
  assert.deepEqual(headings(content), ["String", "Text attributes", "Number", "Calculations", "Colours", "Visuals"]);
  const groups = groupLines(content);
  const kinds = { String: "string", "Text attributes": "attribute", Number: "number" } as const;
  const drawnNames: string[] = [];
  for (const [heading, kind] of Object.entries(kinds)) {
    const expected = listedModifiers().filter(one => one.kind === kind);
    const lines = groups.get(heading)!;
    assert.deepEqual(lines.map(line => line.name), expected.map(one => `|${one.name}`),
      `${heading} lists the table's members of its kind, in table order`);
    for (const line of lines) {
      assert.equal(line.id, line.name, `${line.name}'s identity is the text it copies`);
      assert.equal(line.shownName, line.name, "and the confirmation draws the same text");
      assert.equal(line.texts[0], line.name, "the written column is that text");
      drawnNames.push(line.name.slice(1));
    }
  }
  assert.deepEqual([...drawnNames].sort(), MEANINGS.map(([name]) => name).sort(),
    "the table's twenty names, and no other");
  assert.deepEqual(
    [...groups.get("String")!, ...groups.get("Text attributes")!, ...groups.get("Number")!]
      .map(line => [line.name.slice(1), line.texts[2]] as const)
      .sort(),
    [...MEANINGS].sort(),
    "every line carries its modifier's own meaning",
  );
  // Every line carries the three columns the section's headers name, and no fourth.
  for (const line of drawn(content)) assert.equal(line.texts.length, 3, `${line.name} has three columns`);
});

test("redgreen M8 a modifier's example is the format language's own output over a Jefferson variable", () => {
  // Each example is `|<name>` applied through the format language to `$model` or `$totalTokens`, so
  // the column shows what a format would draw rather than a hand-applied modifier (design D4, D5).
  const read = readThroughSource({ locale: "en-US" });
  const content = modifiersPage(numbered, registryOf(...own), read.configuration);
  assert.equal(lineNamed(content, "|capitalize").texts[1], "Claude-opus-4");
  assert.equal(lineNamed(content, "|upper").texts[1], "CLAUDE-OPUS-4");
  assert.equal(lineNamed(content, "|lower").texts[1], "claude-opus-4");
  assert.equal(lineNamed(content, "|group").texts[1], "125,000");
  assert.equal(lineNamed(content, "|percent").texts[1], "125000%");
  // An attribute's example is the theme's own styling of the model id, and nothing else.
  const theme = themeFor("truecolor");
  for (const one of listedModifiers().filter(entry => entry.kind === "attribute")) {
    assert.equal(lineNamed(content, `|${one.name}`).texts[1],
      theme.style("claude-opus-4", { [one.name]: true }), `|${one.name}`);
  }
  // No example writes a background code or a full reset: the selection stays open across every span
  // the row draws (design D2; spec "Highlighting a styled example").
  for (const line of drawn(content)) {
    assert.equal(/\x1b\[(0|4[89])[;m]/.test(line.texts.join("")), false, `${line.name}: ${JSON.stringify(line.texts)}`);
  }
});

test("redgreen M9 no provider variable, and nothing registered, still draw every example", () => {
  // The examples read Jefferson's own variables, so a session with no extension registered draws
  // them all; and a registry holding nothing at all draws empty examples without throwing, because
  // the builder asks the registry before it parses (design D4; specs "No provider variable",
  // "Nothing has registered").
  const alone = modifiersPage(numbered, registryOf(...own));
  assert.equal(lineNamed(alone, "|upper").texts[1], "CLAUDE-OPUS-4");
  assert.equal(lineNamed(alone, "|group").texts[1], "125,000");
  assert.notEqual(lineNamed(alone, "|accent").texts[1], "", "a colour's example draws too");
  assert.notEqual(lineNamed(alone, "$bar(contextPercent)").texts[1], "", "and the bar fills");

  const empty = modifiersPage(numbered, createRegistry());
  assert.deepEqual(headings(empty), ["String", "Text attributes", "Number", "Calculations", "Colours", "Visuals"],
    "every group is still drawn");
  for (const line of drawn(empty)) {
    if (line.name.startsWith("$timed")) continue;
    assert.equal(line.texts[1], "", `${line.name}'s example is empty`);
  }
  // The static visual keeps its constant description and meaning, and the statement names the
  // variables it would have read.
  assert.equal(lineNamed(empty, "$timed(notice, 8)").texts[1], "shows 8s, then hides");
  assert.equal(lineNamed(empty, "$timed(notice, 8)").texts[2], "Shows after each change");
  assert.equal(noteOf(empty), "✦ examples on $totalTokens · $model");
});

test("redgreen M10 an example variable with no value leaves its own group empty and the rest drawing", () => {
  // A live sample whose model is unknown draws the string, attribute and colour examples empty while
  // the number group still reads its own variable; the reverse leaves the number group empty and the
  // model's groups drawing (design D4; spec "An example variable with no value").
  const noModel: Readings = { ...numbered, model: undefined };
  const withoutModel = modifiersPage(noModel);
  const groups = groupLines(withoutModel);
  for (const heading of ["String", "Text attributes", "Colours"]) {
    for (const line of groups.get(heading)!) assert.equal(line.texts[1], "", `${heading}: ${line.name}`);
  }
  assert.equal(lineNamed(withoutModel, "|group").texts[1], "125,000", "the number group reads its own variable");
  assert.equal(noteOf(withoutModel), "✦ examples on $totalTokens: 125k (125000) · $model");

  const noTotals: Readings = { ...numbered, totals: undefined };
  const withoutTotals = modifiersPage(noTotals);
  for (const line of groupLines(withoutTotals).get("Number")!) assert.equal(line.texts[1], "", line.name);
  assert.equal(lineNamed(withoutTotals, "|upper").texts[1], "CLAUDE-OPUS-4", "the model's groups still draw");
  assert.equal(noteOf(withoutTotals), "✦ examples on $totalTokens · $model: claude-opus-4");
});

test("redgreen M11 the statement row names each group's variable once, with its unmodified text", () => {
  // The number reaches the page only on this row, so the row writes `$totalTokens` first and the
  // model second: a clip at the row's right edge takes the end of the model id (design D5).
  const live = modifiersPage(numbered);
  assert.equal(sentenceOf(live), undefined, "one statement row, and it is the tab strip's");
  assert.equal(noteOf(live), "✦ examples on $totalTokens: 125k (125000) · $model: claude-opus-4");
  assert.ok(noteOf(live).indexOf("$totalTokens") < noteOf(live).indexOf("$model"), "the number comes first");
  // A number whose own writing is its text carries no parenthetical, so the row stays short.
  const zero = modifiersPage({ ...numbered, totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 } });
  assert.equal(noteOf(zero), "✦ examples on $totalTokens: 0 · $model: claude-opus-4");
  // A variable with no text is named alone, and no number is read for it.
  const blank = modifiersPage({ ...numbered, model: "", totals: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 } });
  assert.equal(noteOf(blank), "✦ examples on $totalTokens: 0 · $model");
  // Nothing registered: both are named, and neither is read.
  assert.equal(noteOf(modifiersPage(numbered, createRegistry())), "✦ examples on $totalTokens · $model");
});

test("redgreen M12 with no live sample Modifiers reads no example and draws everything else", () => {
  // A released store reads nothing: every live example is empty, the statement names only the
  // variables, and the groups, meanings, colour names, timed description and copy texts draw as they
  // do with a sample (design D4, D8; spec "No live sample").
  const released: Readings = {
    ...numbered, sampledAt: undefined, totals: undefined, contextUsage: undefined, model: undefined,
  };
  const content = modifiersPage(released);
  assert.equal(noteOf(content), "✦ examples on $totalTokens · $model");
  for (const line of drawn(content)) {
    if (line.name.startsWith("$timed")) continue;
    assert.equal(line.texts[1], "", `${line.name}'s example is empty`);
  }
  const alive = modifiersPage(numbered);
  assert.deepEqual(headings(content), headings(alive));
  assert.deepEqual(
    drawn(content).map(line => [line.id, line.name, line.shownName, line.texts[0], line.texts[2]]),
    drawn(alive).map(line => [line.id, line.name, line.shownName, line.texts[0], line.texts[2]]),
    "every copy text, written column and meaning is the live frame's",
  );
});

test("redgreen M13b the number examples format in the configuration's locale, as a placed instrument does", () => {
  // The examples bind through the same `instrumentBindings` a placed instrument does, so the check is
  // parity with a placed `$totalTokens|<name>` rather than a pinned ICU string: `de-DE` and `en-US`
  // are compared against their own bindings, and the four states that bind no locale against a
  // binding built with none (design D4, D6; `tests/fixtures/machine-locale.ts` C10).
  const registry = registryOf(...own);
  const theme = themeFor("truecolor");
  const check = foregroundCheck(theme);
  const placed = (name: string, locale: string | undefined): string => {
    const bind = instrumentBindings(check, key => registry.variable(key), () => {}, new Map(), locale);
    return bind({ name: `probe-${name}`, defaultFormat: `$totalTokens|${name}`, options: OFFERED_OPTIONS })
      .drawn(numbered, 0, theme).text;
  };
  const numberLines = (configuration: Configuration): CaseLine[] =>
    groupLines(modifiersPage(numbered, registry, configuration)).get("Number")!;
  const german = readThroughSource({ locale: "de-DE" });
  const american = readThroughSource({ locale: "en-US" });
  const unwritten = readThroughSource({ rows: [] });
  const absent = readThroughSource(undefined);
  const unreadable = readThroughSource("{");
  const rejected = readThroughSource({ locale: "de-DE", rowGap: 99 });
  assert.deepEqual([german, american, unwritten, absent, unreadable, rejected].map(read => read.configuration.file.kind),
    ["accepted", "accepted", "accepted", "none", "unreadable", "rejected"], "the six reads the cases compare");
  assert.equal(numberLines(german.configuration).length, 11, "all eleven number modifiers are compared");
  for (const line of numberLines(german.configuration)) {
    assert.equal(line.texts[1], placed(line.name.slice(1), "de-DE"), `${line.name} in de-DE`);
  }
  for (const line of numberLines(american.configuration)) {
    assert.equal(line.texts[1], placed(line.name.slice(1), "en-US"), `${line.name} in en-US`);
  }
  // The differential is not vacuous: the two locales write the grouped number differently.
  assert.equal(lineNamed(modifiersPage(numbered, registry, german.configuration), "|group").texts[1], "125.000");
  assert.equal(lineNamed(modifiersPage(numbered, registry, american.configuration), "|group").texts[1], "125,000");
  // An accepted file that writes none, no file, an unreadable file and a rejected file that wrote a
  // valid tag all bind with no locale, which is the platform's default.
  for (const read of [unwritten, absent, unreadable, rejected]) {
    for (const line of numberLines(read.configuration)) {
      assert.equal(line.texts[1], placed(line.name.slice(1), undefined), `${line.name} with no locale`);
    }
  }
});

test("redgreen M14 Colours lists the running theme's foreground names, minus the table's", () => {
  // The group is the theme's own answer, filtered the way the parse filters it and sorted by code
  // unit, so no list of pi's names lives in the builder and no theme's enumeration order shows
  // (design D7; specs "Foreground colours without modifier collisions", "Colours matches parsed theme
  // foreground modifiers"). The mode decides what each colour's bytes are, and the group must be the
  // same set of names whichever one is running.
  for (const mode of ["truecolor", "256color"] as const) {
    const theme = themeFor(mode);
    const modifierNames = new Set(listedModifiers().map(one => one.name));
    const expected = Object.keys(FOREGROUNDS).filter(name => !modifierNames.has(name)).sort();
    const lines = groupLines(modifiersPage(numbered, registryOf(...own), undefined, theme)).get("Colours")!;
    assert.deepEqual(lines.map(line => line.name), expected.map(name => `|${name}`), mode);
    assert.equal(lines.length, 48, `${mode}: 49 foreground tokens less \`dim\`, which stays under Text attributes`);
    // The same set the parse resolves as a colour, key by key: the filter is the language's own rule.
    const lookup = (name: string) => registryOf(...own).variable(name);
    const check = foregroundCheck(theme);
    const parsed = Object.keys(theme.colors).filter(key => check(key)).filter(key => {
      const segments = parseFormat(lookup, `$model|${key}`, check).segments;
      return segments.some(segment => "colour" in segment && segment.colour === key);
    });
    assert.deepEqual(parsed.sort(), expected, `${mode}: each foreground key the parse resolves as a colour`);
    // A colour's name and its example both carry that colour, and the meaning is blank.
    const accent = lineNamed(modifiersPage(numbered, registryOf(...own), undefined, theme), "|accent");
    assert.equal(accent.texts[0], "|accent", `${mode}: the written name is plain, and the palette paints it`);
    assert.equal(accent.texts[1], theme.style("claude-opus-4", { fg: "accent" }), mode);
    assert.equal(accent.texts[2], "", `${mode}: a colour carries no meaning of its own`);
    assert.equal(lines.some(line => line.name === "|selectedBg"), false, `${mode}: no background token is listed`);
    assert.equal(lines.filter(line => line.name === "|dim").length, 0, `${mode}: \`dim\` is an attribute only`);
    assert.equal(drawn(modifiersPage(numbered, registryOf(...own), undefined, theme))
      .filter(line => line.name === "|dim").length, 1);
  }
});

test("redgreen M14b two themes that enumerate their keys differently draw one order", () => {
  // pi appends terminal-default tokens after concrete ones, so a theme overriding `accent` with `""`
  // enumerates it last: the sort, not the enumeration, is what the group draws (design D7).
  const themeA = themeFor("truecolor");
  const themeB = new Theme({ ...FOREGROUNDS, accent: "" }, BACKGROUNDS, "truecolor");
  assert.notDeepEqual(Object.keys(themeA.colors), Object.keys(themeB.colors),
    "the two themes enumerate differently, so the equality below cannot pass vacuously");
  const coloursOf = (theme: Theme): string[] =>
    groupLines(modifiersPage(numbered, registryOf(...own), undefined, theme)).get("Colours")!.map(line => line.name);
  assert.deepEqual(coloursOf(themeB), coloursOf(themeA));
});

test("redgreen M16 Visuals draws a live bar at one fixed width and describes the timed piece", () => {
  // `$bar(contextPercent)` is the placed instrument's own draw at the design's bar width, so the
  // thresholds and the empty track come from the one rule; `$timed(notice, 8)` is built from
  // constants and never bound or resolved (design D8).
  assert.equal(MODIFIER_BAR_WIDTH, 10, "the design's one bar width");
  const registry = registryOf(...own);
  const theme = themeFor("truecolor");
  const placedBar = (sample: Readings): string => {
    const bind = instrumentBindings(foregroundCheck(theme), name => registry.variable(name), () => {}, new Map());
    return bind({ name: "probe-bar", defaultFormat: "$bar(contextPercent)", options: OFFERED_OPTIONS })
      .drawn(sample, MODIFIER_BAR_WIDTH, theme).text;
  };
  const usage = (percent: number | null): Readings => ({ ...numbered, contextUsage: { tokens: 1, percent, contextWindow: 200_000 } });
  for (const sample of [usage(43.2), usage(69), usage(70), usage(89), usage(90), { ...numbered, contextUsage: undefined }]) {
    const line = lineNamed(modifiersPage(sample), "$bar(contextPercent)");
    assert.equal(line.texts[1], placedBar(sample), JSON.stringify(sample.contextUsage));
    assert.equal(line.texts[2], "Fills to the number's share");
  }
  // A compacted session reports no percentage: the bar draws the dim empty track a placed one does.
  const empty = lineNamed(modifiersPage(usage(null)), "$bar(contextPercent)");
  assert.equal(empty.texts[1], "\x1b[2m░░░░░░░░░░\x1b[22m");
  assert.equal(empty.texts[1], placedBar(usage(null)));
  // The timed line is a description: its written text, description and meaning are the same before a
  // notice arrives and eight seconds after one does, because nothing resolves it.
  const showing: Readings = { ...numbered, notice: { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } } };
  const before = lineNamed(modifiersPage(showing), "$timed(notice, 8)");
  const after = lineNamed(modifiersPage({
    ...showing, sampledAt: 8_000, instants: { ...showing.instants, notice: 0 },
  }), "$timed(notice, 8)");
  assert.deepEqual(after, before, "the same line eight seconds later");
  assert.equal(before.name, "$timed(notice, 8)");
  assert.equal(before.texts[0], "$timed(notice, 8)");
  assert.equal(before.texts[1], "shows 8s, then hides");
  assert.equal(before.texts[2], "Shows after each change");
  // Both visual formats are valid: the parser accepts each with no error.
  const lookup = (name: string) => registry.variable(name);
  for (const format of ["$bar(contextPercent)", "$timed(notice, 8)"]) {
    assert.doesNotThrow(() => parseFormat(lookup, format, foregroundCheck(theme)), format);
  }
});

// ---- The builders' own content: the look's columns, colours and roles (design D2, D3, D5) ------

test("redgreen look-vars-body Variables answers a table body with VARIABLES_COLUMNS, heading colours, and extension isolation", async () => {
  // Every table builder answers the section's own exported column record, so the view never holds a
  // second copy of a header, a role or a width (design D3, D5).
  const jefferson = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  assert.equal(tableOf(jefferson).columns, VARIABLES_COLUMNS, "the very record the section exports");
  const headingsOf = (content: ReferenceContent) => entriesOf(content)
    .filter(entry => entry.kind === "heading");
  // Jefferson's own eight headings take their painting colours by heading, in R2's order.
  const ownHeadings = headingsOf(jefferson);
  assert.deepEqual(ownHeadings.map(entry => entry.text), Object.values(HEADINGS));
  assert.deepEqual(ownHeadings.map(entry => entry.colour),
    ["sun", "sea", "teal", "sand", "gold", "pink", "magenta", "purple"]);
  // A provider's group takes the hash of its own title: an extension that calls a group `Cost` never
  // borrows Jefferson's pink (design D2).
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      saved: { text: () => "$4.10", group: "Cost", meaning: "what this session has saved" },
      other: { text: () => "x", group: "Cost" },
    },
    instruments: [],
  });
  const extension = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  const extended = headingsOf(extension);
  assert.equal(extended.length, 1);
  assert.equal(extended[0]!.colour, colourFor("Cost"), "the extension's own hash");
  assert.notEqual(extended[0]!.colour, "pink", "and never Jefferson's Cost");
  // A form's line is drawn in the meaning role, so it reads as a member of the variable above it.
  const forms = drawn(referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH))
    .filter(line => line.name.startsWith("$path|"));
  assert.ok(forms.length >= 2);
  for (const form of forms) assert.equal(form.cells[0]?.role, "meaning", `${form.name}'s own name`);
  // The Number column writes the number a modifier reads, and a Boolean, a composed variable and a
  // variable with no number all read as none (design D5).
  const { registry: numbers } = await registered({
    extension: "taiknr",
    variables: {
      flag: { text: () => "on", booleanValue: () => true },
      composed: { composed: { select: () => "a", values: {}, formats: { a: "A" } } },
      plain: { text: () => "x" },
      tenths: { text: () => "0.3", number: () => 0.1 + 0.2 },
      tiny: { text: () => "tiny", number: () => 0.000012 },
      large: { text: () => "big", number: () => 1312456.5 },
      negative: { text: () => "-0.5", number: () => -0.5 },
      wide: { text: () => "wide", number: () => 123456789012345 },
    },
    instruments: [],
  });
  const numberedTab = referenceContent(inputsOf(live, numbers), "variables", "taiknr", WIDTH);
  const number = (name: string) => named(numberedTab, `$taiknr.${name}`).texts[2];
  assert.equal(number("flag"), "", "a Boolean reads as no number");
  assert.equal(number("composed"), "", "a composed variable carries none");
  assert.equal(number("plain"), "", "and one with no number carries none");
  assert.equal(number("tenths"), "0.3", "a sum of tenths never shows its tail");
  assert.equal(number("tiny"), "0.000012");
  assert.equal(number("large"), "1312456.5", "a large non-integer keeps its fraction");
  assert.equal(number("negative"), "-0.5");
  assert.equal(number("wide"), "123456789012345");
  // A group, a meaning and a name are plain: a newline collapses, and an OSC 52 sequence becomes
  // spaces rather than reaching the terminal (design D5).
  const { registry: texty } = await registered({
    extension: "taiknr",
    variables: {
      saved: { text: () => "x", group: "Gro\u0007up", meaning: "one\ntwo" },
    },
    instruments: [],
  });
  const textTab = referenceContent(inputsOf(live, texty), "variables", "taiknr", WIDTH);
  for (const entry of entriesOf(textTab)) {
    const texts = entry.kind === "line" ? entry.cells.map(cell => cell.text) : entry.kind === "heading" ? [entry.text] : [];
    for (const text of texts) {
      assert.equal(/[\u0000-\u001f\u007f-\u009f]/.test(text), false, JSON.stringify(text));
    }
  }
  assert.equal(headingsOf(textTab)[0]?.text, "Gro up", "a bell becomes a space");
  assert.equal(named(textTab, "$taiknr.saved").texts[3], "one two", "a newline becomes one space");
});

test("redgreen look-vars-sentence Variables' extension sentence emits the five TextRun entries", async () => {
  // The sentence is painted runs, not a string: the view needs a role per part so a light terminal
  // adapts the prose while the star keeps the painting's gold (design D3).
  const { registry } = await registered({
    extension: "taiknr", variables: { saved: { text: () => "$4.10" } }, instruments: [],
  });
  const sentence = tableOf(referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH)).sentence;
  assert.ok(sentence, "an extension's tab opens with one");
  assert.deepEqual(sentence.map(run => [run.text, run.role, run.bold ?? false]), [
    ["✦", "gold", false],
    [" from your extension ", "meaning", false],
    ["taiknr", "star", true],
    [" · write them as ", "meaning", false],
    ["$taiknr.‹variable›", "sand", false],
  ]);
  assert.equal(sentence.map(run => run.text).join(""),
    "✦ from your extension taiknr · write them as $taiknr.‹variable›");
  assert.equal(tableOf(referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH)).sentence,
    undefined, "Jefferson's own tab needs none");
});

test("redgreen look-vars-shows Variables' Shows reads the flag deciding, and leaves an unknown notice empty", async () => {
  // The Shows column is the variable's own text: a flag's deciding text draws, and an unknown value
  // draws nothing at all, never a placeholder (spec "The Shows column is the variable's own text").
  const { registry } = await registered({
    extension: "taiknr",
    variables: {
      recallRunning: { text: () => "deciding", isBoolean: () => true, booleanValue: () => true },
      notice: { text: () => undefined },
    },
    instruments: [],
  });
  const content = referenceContent(inputsOf(live, registry), "variables", "taiknr", WIDTH);
  assert.equal(named(content, "$taiknr.recallRunning").texts[1], "deciding");
  assert.equal(named(content, "$taiknr.notice").texts[1], "", "an unknown value draws nothing");
});

test("redgreen look-inst-identity Instruments matches placements by full identity", () => {
  // A row writes a bare name; the read keys the placement by the full one, so the two must be matched
  // by `placement.full` and never by the spelling (design D5).
  const read = readThroughSource({ rows: [[{ instrument: "model" }, { instrument: "branch" }]] });
  const content = referenceContent(inputsFrom(read), "instruments", undefined, WIDTH);
  assert.equal(tableOf(content).columns, INSTRUMENTS_COLUMNS);
  assert.deepEqual([...INSTRUMENTS_COLUMNS.headers], ["instrument", "in your footer", "label", "default format"]);
  assert.equal(named(content, "model").texts[1], "● row 1", "`model` matches `jefferson.default.model`");
  assert.equal(named(content, "branch").texts[1], "● row 1");
  assert.equal(named(content, "notice").texts[1], "○ not placed", "and one the row does not write is unplaced");
  // The file's own tab matches the same way: a definition is placed by its full name, never by the
  // bare key the row wrote (design D5; spec "Each Instruments tab is one table per source").
  const defined = readThroughSource({ instruments: { pomodoro: { format: "$contextPercent" } }, rows: [[{ instrument: "pomodoro" }]] });
  const file = referenceContent(inputsFrom(defined), "instruments", "jefferson.custom", WIDTH);
  assert.equal(named(file, "pomodoro").texts[1], "● row 1", "a placed definition is marked placed on its own tab");
});

test("redgreen look-inst-states Instruments marks placement states and composes past-tenth from NOT_DRAWN", () => {
  // The footer column says where an instrument sits: one row, several rows in ascending order, past
  // the tenth only, or nowhere — each in its own role, and the mark composed from one constant (D5).
  const ten = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const read = readThroughSource({
    rows: [[{ instrument: "branch" }], [{ instrument: "model" }], [...ten, { instrument: "notice" }], [{ instrument: "branch" }]],
  });
  const content = referenceContent(inputsFrom(read), "instruments", undefined, WIDTH);
  assert.equal(named(content, "model").texts[1], "● row 2");
  assert.equal(named(content, "model").cells[1]?.role, "placed");
  assert.equal(named(content, "branch").texts[1], "● rows 1, 4", "every drawn row, ascending, listed once");
  assert.equal(named(content, "branch").cells[1]?.role, "placed", "in the placed role, as one row is");
  assert.equal(named(content, "notice").texts[1], `○ ${NOT_DRAWN}`, "placed only past its row's tenth");
  assert.equal(named(content, "notice").cells[1]?.role, "faint");
  assert.equal(named(content, "spacer").texts[1], "○ not placed");
  assert.equal(named(content, "spacer").cells[1]?.role, "faint");
  // An empty default format draws the one mark the reference has for it, in the quieter role.
  assert.equal(named(content, "spacer").texts[3], DRAWS_NOTHING);
  assert.equal(named(content, "spacer").cells[3]?.role, "quieter");
  // A declaration's label takes the meaning role, and both provider strings are drawn plain.
  assert.equal(named(content, "model").cells[2]?.role, "meaning");
  const evil = readThroughSource(undefined, {
    before: registry => registry.accept("taiknr", {}, [{
      name: "taiknr.evil",
      defaultFormat: "\u001b]52;c;ZXZpbA==\u0007",
      defaultLabel: "a\u0007b",
      options: FOUNDATIONAL_OPTIONS,
    }]),
  });
  const evilTab = referenceContent(inputsFrom(evil), "instruments", "taiknr", WIDTH);
  assert.equal(named(evilTab, "taiknr.evil").texts[2], "a b");
  assert.equal(named(evilTab, "taiknr.evil").texts[3], "]52;c;ZXZpbA==");
});

test("redgreen look-mods-roles Modifiers emits a table body with MODIFIERS_COLUMNS, six group colours, raw examples, and a two-run note", () => {
  // The page opens with its note, then six groups in R1's order, each in its own painting colour, and
  // every example is the format language's own output, which no role paints (design D2, D3, D5).
  const content = modifiersPage();
  assert.equal(tableOf(content).columns, MODIFIERS_COLUMNS);
  assert.deepEqual([...MODIFIERS_COLUMNS.headers], ["write", "looks like", "meaning"]);
  const note = entriesOf(content)[0];
  assert.ok(note && note.kind === "note", "the page opens with its note");
  assert.deepEqual(note.runs.map(run => [run.text.slice(0, 1), run.role]), [["✦", "gold"], [" ", "meaning"]]);
  assert.equal(noteOf(content), "✦ examples on $totalTokens: 125k (125000) · $model: claude-opus-4");
  const groups = entriesOf(content).filter(entry => entry.kind === "heading");
  assert.deepEqual(groups.map(entry => entry.text), ["String", "Text attributes", "Number", "Calculations", "Colours", "Visuals"]);
  assert.deepEqual(groups.map(entry => entry.colour), ["sun", "sea", "sand", "teal", "magenta", "purple"]);
  // A modifier's, a colour's and the bar's example are raw; the timed piece's description is not.
  assert.equal(named(content, "|upper").cells[1]?.role, "raw");
  assert.equal(named(content, "|accent").cells[1]?.role, "raw");
  assert.equal(named(content, "$bar(contextPercent)").cells[1]?.role, "raw");
  assert.equal(named(content, "$timed(notice, 8)").cells[1]?.role, undefined, "so it inherits the quieter role");
  assert.equal(named(content, "|accent").cells[0]?.role, "name", "a colour's written name is plain and bright");
  assert.equal(named(content, "|upper").cells[0]?.role, undefined, "and a modifier's inherits its column's name role");
});

// ---- Calculations: Modifiers' fourth group, after Number (owner-rulings.md R8; design Trap-13) ---

test("FA-OV1 Calculations draws one live line naming the session's cost in cents", () => {
  const content = modifiersPage();
  // The group sits between Number and Colours (R8), painted in the teal Variables' Messages uses.
  const groups = entriesOf(content).filter(entry => entry.kind === "heading");
  assert.deepEqual(groups.map(entry => [entry.text, entry.colour]).slice(2, 4),
    [["Number", "sand"], ["Calculations", "teal"]], "the group follows Number and precedes Colours");
  // Its one line's identity, copy text and written column are the same seventeen columns, so the
  // `write` column keeps the twenty `$bar(contextPercent)` already needs.
  const line = lineNamed(content, "$calc(cost * 100)");
  assert.equal(line.id, "$calc(cost * 100)");
  assert.equal(line.shownName, "$calc(cost * 100)");
  assert.equal(line.texts[0], "$calc(cost * 100)");
  assert.equal(named(content, "$calc(cost * 100)").cells[1]?.role, "raw", "the example is the format's own output");
  assert.equal(line.texts[1], "50", "the sample's half dollar is fifty cents");
  assert.equal(line.texts[2], "The session's cost in cents.");
  assert.equal(visibleWidth("$calc(cost * 100)"), 17);
  // It sits directly after Number's last line, so a reader meets it beside the modifiers that format
  // its result, and the timed line keeps the page's last row.
  const names = drawn(content).map(drawnLine => drawnLine.name);
  const lastNumber = names.indexOf(`|${listedModifiers().filter(one => one.kind === "number").at(-1)!.name}`);
  assert.equal(names[lastNumber + 1], "$calc(cost * 100)");
  assert.equal(names.at(-1), "$timed(notice, 8)");
  // The written text parses: the group shows a format the language accepts.
  const registry = registryOf(...own);
  assert.doesNotThrow(() => parseFormat(name => registry.variable(name), "$calc(cost * 100)", foregroundCheck(themeFor("truecolor"))));
});

test("FA-OV2 Calculations' example is empty with no live sample or an unknown operand", () => {
  // No live sample: the written text and the meaning draw, and the live column is empty.
  const noSample = lineNamed(modifiersPage({ ...numbered, sampledAt: undefined }), "$calc(cost * 100)");
  assert.equal(noSample.texts[1], "");
  assert.equal(noSample.texts[0], "$calc(cost * 100)");
  assert.equal(noSample.texts[2], "The session's cost in cents.");
  // A sample with no totals leaves `cost` unknown, so the binder draws nothing rather than throwing.
  const noCost = lineNamed(modifiersPage({ ...numbered, totals: undefined }), "$calc(cost * 100)");
  assert.equal(noCost.texts[1], "");
  assert.equal(noCost.texts[0], "$calc(cost * 100)");
});

// ---- The two compaction names under the Context heading (task 2.7) --------------------------------

test("A47 the two compaction names sit under Context in that heading's colour", () => {
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  assert.deepEqual(headings(content), [
    "Model", "Context", "Messages", "Tokens, this session", "Tokens, last turn", "Cost", "Workspace", "Status",
  ], "the eight headings are the eight");
  const entries = entriesOf(content);
  const at = entries.findIndex(line => line.kind === "heading" && line.text === HEADINGS.context);
  assert.notEqual(at, -1, "the Context heading draws");
  const heading = entries[at];
  // The sea colour Jefferson's own Context heading draws, which the reference fixes per heading
  // rather than hashing (`reference-variables.ts`, HEADING_COLOURS).
  assert.equal(heading?.kind === "heading" ? heading.colour : undefined, "sea",
    "the sea colour that heading draws");
  const next = entries.findIndex((line, index) => index > at && line.kind === "heading");
  const under = entries.slice(at + 1, next === -1 ? undefined : next)
    .flatMap(line => line.kind === "line" ? [line.name] : []);
  for (const name of ["$compactionLimit", "$compactions"]) {
    assert.ok(under.includes(name), `${name} sits under Context: ${JSON.stringify(under)}`);
  }
});

test("A48 each compaction name carries its heading and its one-line meaning", () => {
  const content = referenceContent(inputsOf(live, registryOf(...own)), "variables", undefined, WIDTH);
  for (const [name, meaning] of [
    ["$compactionLimit", "the context tokens above which pi compacts automatically"],
    ["$compactions", "how many compactions the current branch holds"],
  ] as const) {
    const line = named(content, name);
    assert.equal(line.texts[3], meaning, `${name}'s one-line meaning`);
  }
  for (const name of ["compactionLimit", "compactions"]) {
    assert.equal(SHIPPED.variables[name]?.group, HEADINGS.context, `$${name}'s heading`);
  }
});
