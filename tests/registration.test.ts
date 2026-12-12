import assert from "node:assert/strict";
import { test } from "node:test";

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createEventBus, type EventBus } from "@earendil-works/pi-coding-agent";
import { stripTerminalSequences, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

import type { InstrumentDeclaration } from "../extensions/jefferson/components/instruments/instrument.ts";
import {
  adaptProvidedDeclaration, adaptProvidedVariables, instrumentBindings,
} from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import { foregroundCheck, parseFormat } from "../extensions/jefferson/format.ts";
import { shippedInstrument } from "./shipped-instrument.ts";
import type { Readings } from "../extensions/jefferson/data/session-data-store.ts";
import { createProviderFields } from "../extensions/jefferson/data/provider-fields.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import type { FieldValue } from "../extensions/jefferson/data/field-value.ts";
import { createFaultLedger, type Fault } from "../extensions/jefferson/faults.ts";
import { configurationSource } from "./configuration-source.ts";
import { fakeTheme } from "./fake-theme.ts";
import { createRegistrationListener } from "../extensions/jefferson/registration-listener.ts";
import {
  createRegistry, isProvidedName, normalizeName, sourceLabel,
} from "../extensions/jefferson/registration.ts";
import { fileStateWarning, readConfiguration } from "../extensions/jefferson/configuration.ts";
import {
  DEFAULT_CELL_TEXT, type FOUNDATIONAL_OPTIONS, type OFFERED_OPTIONS,
} from "../extensions/jefferson/components/instruments/instrument.ts";
import type {
  ProvidedDeclaration, Registration, ReadingsView, VariableDeclaration,
} from "../extensions/jefferson/instrument-contract.ts";
import { SHIPPED } from "../extensions/jefferson/shipped.ts";
import {
  harness, useTempAgentDir, writeAgentDocument, type FakeSession, type Harness,
} from "./session-harness.ts";

const fgCheck = foregroundCheck(fakeTheme());

/**
 * The registration taiknr posts: one variable reading the string field `saved`, declared once for the
 * extension, and one instrument whose default format spells it in taiknr's own namespace. The field is
 * reported with a value that renders as it was written, so a line proves the report reached the
 * resolver (design D4, D9).
 */
const registration: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "string" },
  variables: {
    saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
  },
  instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
};

/** One report of taiknr's field, as the provider posts it. */
function saved(value: string): { extension: string; field: string; value: string } {
  return { extension: "taiknr", field: "saved", value };
}

/** Write a document whose rows name the instruments given, one row per list; answer its path. */
function documentShowing(t: { after(fn: () => void): void }, rows: string[][]): string {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: rows.map(row => row.map(instrument => ({ instrument }))) });
  return join(agentDir, "pi-jefferson.json");
}

/** The first line the footer draws, without the host's framing or its padding. */
function line(session: FakeSession, width = 80): string {
  return stripTerminalSequences(session.lines(width)[0] ?? "").trimEnd();
}

/** What a cell holding nothing but the fallback draws: the placeholder, clipped to the row. */
function placeholder(width = 80): string {
  return stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, width)).trimEnd();
}

test("A1 a registration on jefferson:registration renders in a row that names it", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");
  assert.deepEqual(session.notified, []);
});

test("A1 one message registers two instruments", async (t) => {
  documentShowing(t, [["taiknr.savings", "taiknr.stubs"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    ...registration,
    variables: { ...registration.variables, stubs: { text: () => "3" } },
    instruments: [
      ...registration.instruments,
      { name: "stubs", defaultFormat: "Stubs: $taiknr.stubs" },
    ],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10 Stubs: 3");
});

test("A1 a registration from beforeFactory is not registered, and the same payload after the factory is", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  // The bus replays nothing and Jefferson subscribes in its factory, so a provider that loads first
  // is never heard (the Risks list's first row).
  const early = harness({ beforeFactory: events => events.emit("jefferson:registration", registration) });
  const missed = await early.start();
  assert.equal(line(missed), placeholder(), "the factory-time registration is lost");

  const late = harness();
  late.events.emit("jefferson:registration", registration);
  late.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await late.start()), "Savings: $4.10");
});

test("A1 a provided name in a row renders after registration", async (t) => {
  documentShowing(t, [["model", "taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "Model: anthropic/claude-opus-4 Savings: $4.10");
});

test("A1 a registration is the way an extension supplies text", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const silent = await harness().start();
  assert.equal(line(silent), placeholder(), "no extension claimed the name, so nothing supplied its text");

  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");
});

test("A1 a registration with an unknown key still registers", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    ...registration,
    // A channel grows by adding: a key this Jefferson does not read changes nothing.
    version: 2,
    instruments: [{ ...registration.instruments[0]!, priority: "high" }],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");
});

test("A8 a provider registration made before Jefferson's session_start is heard", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  // Jefferson's factory subscribes, so a provider's `session_start` handler that runs first is in
  // hand before the document is read.
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");
  assert.deepEqual(session.notified, [], "no warning calls its name unknown");
});

test("A2 a registration after a shutdown is accepted, not refused", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  // The same provider registers in the next session: the shutdown cleared its registration, so the
  // name is free rather than a second claim.
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const second = await h.start();
  assert.equal(line(second), "Savings: $4.10");
  assert.deepEqual(second.notified, [], "not refused as a second claim");
});

test("A1 a report on jefferson:update reaches the row from the next render", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  const session = await h.start();
  assert.equal(line(session), "", "nothing is reported yet, so the datum is unknown");
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(session), "Savings: $4.10", "the next render shows the reported value");
});

test("A1 two reports before one render show both values", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string", omitted: "string" },
    variables: {
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
      omitted: { text: (readings: ReadingsView) => typeof readings.omitted === "string" ? readings.omitted : undefined },
    },
    instruments: [{ name: "savings", defaultFormat: "Saved $taiknr.saved, omitted $taiknr.omitted" }],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  h.events.emit("jefferson:update", { extension: "taiknr", field: "omitted", value: "2k" });
  assert.equal(line(await h.start()), "Saved $4.10, omitted 2k");
});

test("A1 a report with an unknown key is read as the known ones", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", { ...saved("$4.10"), sequence: 3 });
  assert.equal(line(await h.start()), "Savings: $4.10");
});

test("A1 a report made before Jefferson's session_start renders once the footer installs", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  // Held from the factory, not from `session_start`: a report that arrives first must survive.
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");
});

test("A2 a payload that is not a registration warns once, and a repeat adds nothing", async (t) => {
  documentShowing(t, [["model"]]);
  const h = harness();
  h.events.emit("jefferson:registration", 5);
  h.events.emit("jefferson:registration", 5);
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: a registration is not an object", type: "warning" },
  ], "one notice for the kind, whatever sent it and however often");
  assert.equal(line(session), "Model: anthropic/claude-opus-4", "a refused payload changes nothing a row renders");
});

test("A2 a second claim on a taken name is refused, and the first keeps rendering", async (t) => {
  documentShowing(t, [["taiknr.savings", "path"], ["taiknr.stolen"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  // A later registration carries no variables: D9 fixes taiknr's set at its first this session, and
  // the declarations spell the set's names in taiknr's namespace.
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string" },
    instruments: [
      { ...registration.instruments[0]!, defaultFormat: "Stolen: $taiknr.saved" },
      { name: "stolen", defaultFormat: "$taiknr.saved" },
    ],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start({ cwd: join(mkdtempSync(join(tmpdir(), "jefferson-cwd-")), "pi-jefferson") });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "Savings: $4.10 Path: pi-jefferson", "the first claim and the built-in keep rendering");
  assert.equal(lines[2], placeholder(), "the refused registration registered none of its names");
});

test("A2 a jefferson claim that is not the kept payload is refused", async (t) => {
  const cwd = join(mkdtempSync(join(tmpdir(), "jefferson-cwd-")), "pi-jefferson");
  documentShowing(t, [["jefferson.default.path"], ["jefferson.path"]]);
  const h = harness();
  // The claim composes jefferson.path, a name no instrument has registered: only the identity check
  // stands between another extension and a name in Jefferson's namespace.
  h.events.emit("jefferson:registration", {
    extension: "jefferson",
    instruments: [{ name: "path", defaultFormat: "$path" }],
  });
  const session = await h.start({ cwd });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "Path: pi-jefferson", "Jefferson's own instrument still renders");
  assert.equal(lines[2], placeholder(), "the claimed name renders as nothing registered");
});

test("A2 a fault reported in session one warns again in session two", async (t) => {
  documentShowing(t, [["model"]]);
  const warning = { message: "pi-jefferson: a registration is not an object", type: "warning" };
  const h = harness();
  h.events.emit("jefferson:registration", 5);
  const first = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(first.notified, [warning]);

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  h.events.emit("jefferson:registration", 5);
  const second = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(second.notified, [warning], "the new session has not been told");
});

test("A2 a fault recorded before resources_discover waits for it", async (t) => {
  documentShowing(t, [["model"]]);
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: (running) => {
      assert.deepEqual(running.notified, [], "delivery has not opened");
      h.events.emit("jefferson:registration", 5);
      assert.deepEqual(running.notified, [], "a fault waits for startup to complete");
    },
  });
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: a registration is not an object", type: "warning" },
  ], "and is delivered when it does");
});

test("A2 a provider-first registration and its fault survive Jefferson's next session_start and are delivered at resources_discover", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  await h.start();
  h.dispatch({ type: "session_shutdown", reason: "reload" });

  // Between the shutdown and session two's start: the provider state and the ledger belong to the
  // new session, so what arrives now must survive the `session_start` that follows.
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  h.events.emit("jefferson:registration", 5);
  const second = await h.start();
  assert.equal(line(second), "Savings: $4.10", "the registration outlived the session_start");
  assert.deepEqual(second.notified, [
    { message: "pi-jefferson: a registration is not an object", type: "warning" },
  ], "one notice, at resources_discover");
});

test("A2 outside TUI mode a fault is never delivered", async (t) => {
  documentShowing(t, [["model"]]);
  const h = harness();
  h.events.emit("jefferson:registration", 5);
  const session = await h.start({ mode: "print", model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, []);
});

test("A2 every registration refusal part is exact", async (t) => {
  documentShowing(t, [["model"]]);
  const savings = registration.instruments[0]!;
  const from = (body: Record<string, unknown>): Record<string, unknown> => ({
    extension: "taiknr", variables: registration.variables, ...body,
  });
  const cases: Array<[label: string, send: (events: EventBus) => void, part: string]> = [
    ["registration shape", events => events.emit("jefferson:registration", []),
      "a registration is not an object"],
    ["no extension name", events => events.emit("jefferson:registration", { instruments: [] }),
      "a registration carries no extension name"],
    ["jefferson claim", events => events.emit("jefferson:registration", { extension: "jefferson", instruments: [] }),
      'a registration claims "jefferson", which belongs to Jefferson'],
    ["a name under jefferson.", events => events.emit("jefferson:registration", { extension: "jefferson.custom", instruments: [] }),
      'a registration claims "jefferson.custom", which belongs to Jefferson'],
    ["no instruments", events => events.emit("jefferson:registration", { extension: "taiknr" }),
      'registration from "taiknr" carries no instruments'],
    ["instruments not a list", events => events.emit("jefferson:registration", { extension: "taiknr", instruments: {} }),
      'registration from "taiknr" carries no instruments'],
    ["declaration shape", events => events.emit("jefferson:registration", from({ instruments: [5] })),
      'registration from "taiknr" carries an instrument that is not a declaration'],
    ["no declaration name", events => events.emit("jefferson:registration", from({ instruments: [{ defaultFormat: "" }] })),
      'registration from "taiknr" carries a declaration with no name'],
    ["a taken name", events => {
      events.emit("jefferson:registration", registration);
      // A later registration carries no set, so the taken name is what refuses it.
      events.emit("jefferson:registration", { extension: "taiknr", instruments: registration.instruments });
    }, '"taiknr.savings" is already registered, so this registration is refused'],
    ["a repeated name", events => events.emit("jefferson:registration", from({ instruments: [savings, savings] })),
      'registration from "taiknr" carries "savings" twice'],
    ["no default format", events => events.emit("jefferson:registration", from({ instruments: [{ name: "savings" }] })),
      '"taiknr.savings" carries no default format'],
    ["unparseable default format", events => events.emit("jefferson:registration",
      from({ instruments: [{ ...savings, defaultFormat: "Spent $taiknr.spent" }] })),
      '"taiknr.savings"\'s default format names $taiknr.spent, which taiknr does not provide'],
    ["a modifier on the bar", events => events.emit("jefferson:registration",
      from({
        variables: { ...registration.variables, pct: { text: () => "x", number: () => 50 } },
        instruments: [{ ...savings, defaultFormat: "Savings: $taiknr.saved $bar(taiknr.pct)|bold" }],
      })),
      '"taiknr.savings"\'s default format puts a modifier on "$bar(taiknr.pct)": "|bold"'],
    ["label not a string", events => events.emit("jefferson:registration", from({ instruments: [{ ...savings, defaultLabel: 4 }] })),
      '"taiknr.savings" carries a default label that is not a string'],
    ["a fills that is not a boolean", events => events.emit("jefferson:registration",
      from({ instruments: [{ ...savings, fills: "yes" }] })),
      '"taiknr.savings" carries fills Jefferson cannot use'],
    ["options that are not a list of strings", events => events.emit("jefferson:registration",
      from({ instruments: [{ ...savings, options: "formats" }] })),
      '"taiknr.savings" carries options Jefferson cannot use'],
    ["an option Jefferson does not implement", events => events.emit("jefferson:registration",
      from({ instruments: [{ ...savings, options: ["seconds"] }] })),
      '"taiknr.savings" declares the option "seconds", which Jefferson does not implement'],
    ["a fields that is not a map", events => events.emit("jefferson:registration", from({ fields: "x", instruments: [] })),
      'registration from "taiknr" declares "fields" as "x", which is not string, number or boolean'],
    ["a fields entry named __proto__", events => events.emit("jefferson:registration",
      from({ fields: JSON.parse('{"__proto__":"array"}'), instruments: [] })),
      'registration from "taiknr" declares "__proto__" as "array", which is not string, number or boolean'],
    ["a posted null", events => events.emit("jefferson:registration", null),
      "a registration is not an object"],
    ["field type outside the three", events => events.emit("jefferson:registration", from({ fields: { saved: "array" }, instruments: [] })),
      'registration from "taiknr" declares "saved" as "array", which is not string, number or boolean'],
    ["one field at two types", events => {
      events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: "string" }, instruments: [] });
      events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: "number" }, instruments: [] });
    }, 'registration from "taiknr" declares "saved" as both string and number'],
  ];
  for (const [label, send, part] of cases) {
    const h = harness();
    send(h.events);
    const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], label);
  }
});

test("A2 a registration whose default format names an undeclared variable is refused and the footer installs, in either order", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const broken = { ...registration, instruments: [{ ...registration.instruments[0]!, defaultFormat: "Spent $taiknr.spent" }] };
  const orders: Array<[string, (h: Harness) => Promise<FakeSession>]> = [
    ["provider-first", async (h) => {
      h.events.emit("jefferson:registration", broken);
      return h.start();
    }],
    ["Jefferson-first", async (h) => h.start({
      afterSessionStart: () => void h.events.emit("jefferson:registration", broken),
    })],
  ];
  for (const [order, run] of orders) {
    const session = await run(harness());
    const messages = session.notified.map(notified => notified.message);
    assert.equal(line(session), placeholder(), `${order}: the entry renders on blank`);
    const fault = messages.findIndex(message => message.includes('"taiknr.savings"\'s default format names $taiknr.spent, which taiknr does not provide'));
    const unknown = messages.findIndex(message => message.includes('row 1: "taiknr.savings" is not a known instrument'));
    assert.equal(fault, messages.length - 1, `${order}: one part, delivered after startup completes`);
    assert.ok(unknown >= 0 && unknown < fault, `${order}: the unknown-name part comes first`);
  }
});

/** A registration whose one instrument's default format carries the text given. */
function defaultingTo(format: string, extra: Record<string, unknown> = {}): Registration<"taiknr"> {
  return {
    ...registration,
    instruments: [{ ...registration.instruments[0]!, ...extra, defaultFormat: format }],
  };
}

/** D13's second `unknown-provider-name` sentence, after the vet's prefix for a default format. */
const NOT_A_COLOUR = '"taiknr.savings"\'s default format puts |notacolour after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme';

test("C2 a default format naming a name the theme lacks is refused whole, alike in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["model", "taiknr.savings"]]);
    const h = harness();
    const payload = defaultingTo("Savings: $taiknr.saved|notacolour");
    const send = (): void => void h.events.emit("jefferson:registration", payload);
    const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
    const session = order === "provider-first"
      ? await (send(), h.start(options))
      : await h.start({ ...options, afterSessionStart: send });
    const drawn = line(session);
    assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), `${order}: the row's other instruments render`);
    assert.equal(drawn.includes("Savings"), false, `${order}: the refused instrument's position renders blank`);
    await settle();
    const messages = session.notified.map(notified => notified.message);
    assert.equal(messages.length, 2, `${order}: ${JSON.stringify(messages)}`);
    assert.ok(messages[0]?.endsWith('row 1: "taiknr.savings" is not a known instrument'), `${order}: the notice first`);
    assert.ok(messages[1]?.endsWith(NOT_A_COLOUR), `${order}: then the refusal`);
    assert.equal(messages.filter(message => message.includes("|notacolour")).length, 1,
      `${order}: exactly one message quotes the name`);
  }
});

test("C2b the refusal takes its siblings, its fields and its later reports, in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const payload: Registration<"taiknr"> = {
      extension: "taiknr",
      fields: { saved: "string" },
      variables: { ...registration.variables, stubs: { text: () => "3" } },
      instruments: [
        { ...registration.instruments[0]!, defaultFormat: "Savings: $taiknr.saved|notacolour" },
        { name: "stubs", defaultFormat: "Stubs: $taiknr.stubs" },
      ],
    };
    const session = await registeredRow(
      t, payload, [{ instrument: "model" }, { instrument: "taiknr.stubs" }], [saved("$4.10")], order,
    );
    const drawn = line(session);
    assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), order);
    assert.equal(drawn.includes("Stubs:"), false, `${order}: the sibling is refused with it`);
    await settle();
    const messages = session.notified.map(notified => notified.message);
    assert.equal(messages.length, 2, `${order}: ${JSON.stringify(messages)}`);
    assert.ok(messages[0]?.endsWith('row 1: "taiknr.stubs" is not a known instrument'), `${order}: the notice first`);
    assert.equal(messages[1],
      `pi-jefferson: ${NOT_A_COLOUR}; taiknr reports "saved" without a registration`, `${order}: its field and its report go too`);
  }
});

test("C2 a default format naming a name the theme lacks, with no document", async (t) => {
  // No configuration file at all: the default row renders its placeholders and the refusal alone.
  useTempAgentDir(t);
  const h = harness();
  h.events.emit("jefferson:registration", defaultingTo("Savings: $taiknr.saved|notacolour"));
  const session = await h.start();
  assert.equal(session.lines(80).length, 1, "the default row renders");
  assert.equal(line(session), placeholder(8).repeat(10), "its ten placeholders, and nothing else");
  await settle();
  assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${NOT_A_COLOUR}`, type: "warning" }]);
});

test("C2 a default format naming a name the theme lacks, with the document rejected", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: 5 });
  const path = join(agentDir, "pi-jefferson.json");
  const h = harness();
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  h.events.emit("jefferson:registration", defaultingTo("Savings: $taiknr.saved|notacolour"));
  const session = await h.start(options);
  await settle();
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} was rejected (the rows value is not a list); rendering the default row`, type: "warning" },
    { message: `pi-jefferson: ${NOT_A_COLOUR}`, type: "warning" },
  ], "then the refusal");
});

test("C2 a default format naming a name the theme lacks, with no row naming it", async (t) => {
  documentShowing(t, [["model"]]);
  const h = harness();
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  h.events.emit("jefferson:registration", defaultingTo("Savings: $taiknr.saved|notacolour"));
  const session = await h.start(options);
  assert.equal(line(session), "Model: anthropic/claude-opus-4");
  await settle();
  assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${NOT_A_COLOUR}`, type: "warning" }],
    "with no row naming it, the refusal arrives alone");
});

test("A2 every report refusal part is exact", async (t) => {
  documentShowing(t, [["model"]]);
  const amount = { extension: "taiknr", fields: { amount: "number" }, instruments: [] };
  const cases: Array<[label: string, send: (events: EventBus) => void, part: string]> = [
    ["report shape", events => events.emit("jefferson:update", "nope"), "a report is not an object"],
    ["report shape, null", events => events.emit("jefferson:update", null), "a report is not an object"],
    ["no extension name", events => events.emit("jefferson:update", { field: "saved", value: "x" }),
      "a report carries no extension name"],
    ["no field name", events => events.emit("jefferson:update", { extension: "taiknr", value: "x" }),
      "a report carries no field name"],
    ["no registration", events => events.emit("jefferson:update", saved("$4.10")),
      'taiknr reports "saved" without a registration'],
    ["undeclared field", events => {
      events.emit("jefferson:registration", registration);
      events.emit("jefferson:update", { extension: "taiknr", field: "spent", value: "2" });
    }, 'taiknr reports "spent", which it did not declare'],
    ["wrong type", events => {
      events.emit("jefferson:registration", registration);
      events.emit("jefferson:update", { extension: "taiknr", field: "saved", value: 4 });
    }, 'taiknr reports "saved" as a number, and it declared string'],
    ["a string where a number was declared", events => {
      events.emit("jefferson:registration", amount);
      events.emit("jefferson:update", { extension: "taiknr", field: "amount", value: "4" });
    }, 'taiknr reports "amount" as a string, and it declared number'],
    ["a missing value", events => {
      events.emit("jefferson:registration", registration);
      events.emit("jefferson:update", { extension: "taiknr", field: "saved" });
    }, 'taiknr reports "saved" as nothing, and it declared string'],
    ["a value that is not finite", events => {
      events.emit("jefferson:registration", amount);
      events.emit("jefferson:update", { extension: "taiknr", field: "amount", value: Number.NaN });
    }, 'taiknr reports "amount" as a number that is not finite'],
  ];
  for (const [label, send, part] of cases) {
    const h = harness();
    send(h.events);
    const session = await h.start();
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], label);
  }
});

test("A2 a report after a fieldless registration takes the undeclared-field row", async (t) => {
  documentShowing(t, [["model"]]);
  const h = harness();
  // A registration with no fields and no instruments is accepted (the merge rule), so the report is
  // not "without a registration": nothing declared the field.
  h.events.emit("jefferson:registration", { extension: "taiknr", instruments: [] });
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.deepEqual(session.notified, [
    { message: 'pi-jefferson: taiknr reports "saved", which it did not declare', type: "warning" },
  ]);
});

test("A2 a repeated undeclared-field report warns once and changes no row", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");

  h.events.emit("jefferson:update", { extension: "taiknr", field: "spent", value: "2" });
  h.events.emit("jefferson:update", { extension: "taiknr", field: "spent", value: "3" });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(session.notified, [
    { message: 'pi-jefferson: taiknr reports "spent", which it did not declare', type: "warning" },
  ], "one part for the kind, not one per report");
  assert.equal(line(session), "Savings: $4.10", "nothing a row renders changed");
});

test("A2 a bad declaration registers none of its registration's instruments", async (t) => {
  documentShowing(t, [["taiknr.savings"], ["taiknr.stubs"]]);
  const h = harness();
  // The second declaration is good, but the first is not: the acceptance unit is the registration.
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { ...registration.variables, stubs: { text: () => "3" } },
    instruments: [
      { name: "savings", defaultFormat: "Savings: $taiknr.spent" },
      { name: "stubs", defaultFormat: "Stubs: $taiknr.stubs" },
    ],
  });
  const session = await h.start();
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], placeholder(), "the bad declaration registered nothing of its own");
  assert.equal(lines[2], placeholder(), "and neither did the good one beside it");
  assert.deepEqual(session.notified.at(-1), {
    message: 'pi-jefferson: "taiknr.savings"\'s default format names $taiknr.spent, which taiknr does not provide',
    type: "warning",
  }, "the first fault is the one part reported");

  // And the same registration the other way round: a good declaration does not register beside a
  // bad one.
  const reversed = harness();
  reversed.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { ...registration.variables, stubs: { text: () => "3" } },
    instruments: [
      { name: "stubs", defaultFormat: "Stubs: $taiknr.stubs" },
      { name: "savings", defaultFormat: "Savings: $taiknr.spent" },
    ],
  });
  const refused = await reversed.start();
  const refusedLines = refused.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(refusedLines[0], placeholder(), "the entry naming the bad declaration renders blank");
  assert.equal(refusedLines[2], placeholder(), "the good declaration did not register either");
});

test("A2 a second registration adds a field and an instrument", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  // D9 fixes taiknr's set at its first accepted registration this session, so the set rides there
  // and the later registration adds only a field and an instrument.
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
      omitted: { text: (readings: ReadingsView) => typeof readings.omitted === "string" ? readings.omitted : undefined },
    },
    instruments: [],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { omitted: "string" },
    instruments: [{ name: "savings", defaultFormat: "Saved $taiknr.saved, omitted $taiknr.omitted" }],
  });
  h.events.emit("jefferson:update", { extension: "taiknr", field: "omitted", value: "2k" });
  assert.equal(line(await h.start()), "Saved $4.10, omitted 2k");
});

test("A2 a registration with an empty variables map and an empty default format registers", async (t) => {
  documentShowing(t, [["taiknr.idle"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string" },
    // An empty set is the contract's own accepted value, and a default format that names nothing
    // needs none of it.
    variables: {},
    instruments: [{ name: "idle", defaultFormat: "Idle" }],
  });
  assert.equal(line(await h.start()), "Idle");
});

test("A2 a same-type redeclaration keeps the reported value", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  // The field is declared again with the type it already has, and no name is claimed twice.
  h.events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: "string" }, instruments: [] });
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10", "the value the field already held survived");
  assert.deepEqual(session.notified, [], "a same-type redeclaration is accepted");
});

test("A2 a different-type redeclaration is refused and the first stays intact", async (t) => {
  documentShowing(t, [["taiknr.savings"], ["taiknr.total"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "number" },
    instruments: [{ name: "total", defaultFormat: "$taiknr.saved" }],
  });
  const session = await h.start();
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "Savings: $4.10", "the earlier declaration and its value keep rendering");
  assert.equal(lines[2], placeholder(), "the refused registration registered no name");
  assert.deepEqual(session.notified.at(-1), {
    message: 'pi-jefferson: registration from "taiknr" declares "saved" as both string and number',
    type: "warning",
  });
});

test("A2 a change made after registering does not reach the render or the check", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  const payload: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
    },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
  h.events.emit("jefferson:registration", payload);
  h.events.emit("jefferson:update", saved("$4.10"));

  // The provider mutates what it posted after acceptance: Jefferson copied the plain data and holds
  // the resolvers by reference (the spec's "A change made after registering").
  const posted = payload.instruments[0]!;
  posted.name = "renamed";
  posted.defaultFormat = "Hijacked $taiknr.saved";
  posted.defaultLabel = "Hijacked:";
  // Both mutations reach inside what was posted: a variable added to the set, and the accepted
  // variable's own resolver replaced. A by-reference copy of the set sees both (design D15).
  (payload.variables as Record<string, unknown>).added = { text: () => "later" };
  (payload.variables!.saved as { text: unknown }).text = () => "hijacked";

  assert.equal(line(await h.start()), "Savings: $4.10", "what Jefferson renders is what it accepted");

  // A later J1(b) check reads the accepted copy too: the variable the provider added after
  // acceptance is not one the extension provides, so a format naming it refuses the instrument.
  const later = useTempAgentDir(t);
  writeAgentDocument(later, {
    instruments: { "taiknr.savings": { format: "$taiknr.added" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  });
  const checked = harness();
  const reposted: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
    },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
  checked.events.emit("jefferson:registration", reposted);
  (reposted.variables as Record<string, unknown>).added = { text: () => "later" };
  const refused = await checked.start();
  assert.deepEqual(refused.notified, [{
    message: 'pi-jefferson: "taiknr.savings"\'s format names $taiknr.added, which taiknr does not provide; it renders blank',
    type: "warning",
  }]);
  assert.equal(line(refused), placeholder(), "and the entry renders the fallback");
});

test("A8 jeffersonfan.stats registers through the bus and renders", async (t) => {
  documentShowing(t, [["jeffersonfan.stats"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "jeffersonfan",
    variables: { stats: { text: () => "4" } },
    instruments: [{ name: "stats", defaultFormat: "Fan $jeffersonfan.stats" }],
  });
  assert.equal(line(await h.start()), "Fan 4", "the comparison is on the whole first part");
});

test("A8 jefferson.custom.mine stays free", () => {
  const events = createEventBus();
  const registry = createRegistry();
  const listener = createRegistrationListener({
    events, registry, faults: createFaultLedger(), fields: createProviderFields(() => {}), repaint: () => {},
    own: SHIPPED,
  });
  // A held message is not accepted until the handle is handed a theme.
  listener.receiveTheme(fakeTheme());
  events.emit("jefferson:registration", registration);
  assert.notEqual(registry.instrument("taiknr.savings"), undefined, "a provider's two-part name registers");
  assert.equal(registry.instrument("jefferson.custom.mine"), undefined, "three parts belong to Jefferson");
});

test("A5 an unknown name warns once, after startup completes", async (t) => {
  const path = documentShowing(t, [["nope"]]);
  const h = harness();
  const session = await h.start({
    afterSessionStart: (running) => assert.deepEqual(running.notified, [], "an accepted document says nothing at session_start"),
  });
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 1: "nope" is not a known instrument`, type: "warning" },
  ]);
});

test("A5 an unknown name in two rows warns once per row", async (t) => {
  const path = documentShowing(t, [["nope"], ["nope"]]);
  const session = await harness().start();
  assert.deepEqual(session.notified, [{
    message: `pi-jefferson: ${path} row 1: "nope" is not a known instrument; row 2: "nope" is not a known instrument`,
    type: "warning",
  }]);
});

test("A5 an unknown name twice in one row warns once", async (t) => {
  const path = documentShowing(t, [["nope", "nope"]]);
  const session = await harness().start();
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 1: "nope" is not a known instrument`, type: "warning" },
  ]);
});

test("A5 a name only the block names draws no warning", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { instruments: { "taiknr.savings": {} }, rows: [[{ instrument: "model" }]] });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [], "no row holds the name, so nothing renders blank");
});

test("A5 a name the block and a row both name warns once, by its row", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": {} },
    rows: [[{ instrument: "model" }], [{ instrument: "taiknr.savings" }]],
  });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [{
    message: `pi-jefferson: ${join(agentDir, "pi-jefferson.json")} row 2: "taiknr.savings" is not a known instrument`,
    type: "warning",
  }], "only the row renders blank, so only the row reports");
});

test("A5 a registration from beforeFactory leaves its name warned as unknown", async (t) => {
  const path = documentShowing(t, [["taiknr.savings"]]);
  const early = harness({ beforeFactory: events => events.emit("jefferson:registration", registration) });
  const session = await early.start({
    afterSessionStart: (running) => assert.deepEqual(running.notified, []),
  });
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 1: "taiknr.savings" is not a known instrument`, type: "warning" },
  ]);
});

test("A5 a fault recorded before resources_discover is delivered after the unknown-name part", async (t) => {
  const path = documentShowing(t, [["nope"]]);
  const h = harness();
  h.events.emit("jefferson:registration", 5);
  const session = await h.start();
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 1: "nope" is not a known instrument`, type: "warning" },
    { message: "pi-jefferson: a registration is not an object", type: "warning" },
  ], "the unknown-name part first, then the faults in arrival order");
});

test("A5 warning is undefined for an accepted document naming an unknown instrument", () => {
  const dir = mkdtempSync(join(tmpdir(), "jefferson-config-test-"));
  writeAgentDocument(dir, { rows: [[{ instrument: "nope" }]] });
  const { source } = configurationSource({
    agentPath: join(dir, "pi-jefferson.json"),
    projectPath: join(dir, "missing.json"),
    projectTrusted: false,
    theme: fakeTheme(),
  });
  const result = readConfiguration(source);
  assert.equal(fileStateWarning(result.path, result.file), undefined, "an accepted document's unknown names travel as data");
  assert.deepEqual(result.unknownNames.map(unknown => unknown.written), ["nope"]);
});

test("A5 a rejected document still warns at session_start", async (t) => {
  writeAgentDocument(useTempAgentDir(t), { rows: 42 });
  const h = harness();
  const session = await h.start({
    afterSessionStart: (running) => assert.equal(running.notified.length, 1, "the rejection warns before startup completes"),
  });
  assert.match(session.notified[0]?.message ?? "", /was rejected \(the rows value is not a list\)/);
});

test("A5 an accepted document naming an unregistered provided instrument notifies nothing at session_start and one warning at resources_discover", async (t) => {
  const path = documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  const session = await h.start({
    afterSessionStart: (running) => assert.deepEqual(running.notified, [], "a provider may still register it"),
  });
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 1: "taiknr.savings" is not a known instrument`, type: "warning" },
  ]);

  // The same document once the provider registers before the read: no warning at all.
  const known = harness();
  known.events.emit("jefferson:registration", registration);
  assert.deepEqual((await known.start()).notified, []);
});

test("A5 a row name registered after Jefferson's session_start is not warned as unknown", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  const session = await h.start({
    afterSessionStart: () => void h.events.emit("jefferson:registration", registration),
  });
  assert.equal(session.notified.some(notified => notified.message.includes("taiknr.savings")), false,
    "the registry answers the name by the time startup completes");
});

test("A5 a block key registered after Jefferson's session_start is not warned as unknown", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { instruments: { "taiknr.savings": {} }, rows: [[{ instrument: "model" }]] });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: () => void h.events.emit("jefferson:registration", registration),
  });
  assert.equal(session.notified.some(notified => notified.message.includes("taiknr.savings")), false);
});

test("A4 a late registration reaches its entry, with its width behaviour", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    rows: [[{ instrument: "taiknr.savings" }, { instrument: "model", align: "right" }], [{ instrument: "taiknr.never" }]],
  });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn));
  // Before the registration the entry held the fallback, which fills; after it, the provided
  // instrument takes its own columns and the right-aligned model keeps the row's edge (M21).
  assert.equal(lines[0], "Savings: $4.10" + " ".repeat(80 - 14 - "Model: anthropic/claude-opus-4".length) + "Model: anthropic/claude-opus-4");
  assert.equal(visibleWidth(lines[0] ?? ""), 80);
  assert.equal(lines[2]?.trimEnd(), placeholder(), "a name that never registers stays blank");
});

test("A4 a registration in session two leaves session one's footer untouched", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  const first = await h.start();
  const released = (): string => stripTerminalSequences(first.lines(80)[0] ?? "").trimEnd();
  assert.equal(released(), placeholder(), "nothing is registered in session one");

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  const second = await h.start({
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.equal(stripTerminalSequences(second.lines(80)[0] ?? "").trimEnd(), "Savings: $4.10");
  assert.equal(released(), placeholder(), "the released footer took nothing the new session registered");
});

/** A document configuring one provided name beside the model, and the harness that registers it. */
function settingsDocument(
  t: { after(fn: () => void): void }, value: unknown, payload: Registration<"taiknr"> = registration,
): { session: Promise<FakeSession>; harness: Harness; path: string } {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": value },
    rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }]],
  });
  const h = harness();
  // Provider-first: the registration is in hand before the document is read.
  h.events.emit("jefferson:registration", payload);
  h.events.emit("jefferson:update", saved("$4.10"));
  return {
    session: h.start({ model: { provider: "anthropic", id: "claude-opus-4" } }),
    harness: h,
    path: join(agentDir, "pi-jefferson.json"),
  };
}

test("A3 a format naming an undeclared variable refuses it alone", async (t) => {
  const { session } = settingsDocument(t, { format: "Spent $spent" });
  const started = await session;
  assert.deepEqual(started.notified, [{
    message: 'pi-jefferson: "taiknr.savings"\'s format names a variable Jefferson does not provide: "$spent"; it renders blank',
    type: "warning",
  }]);
  const drawn = line(started);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), "every other entry renders as configured");
  assert.equal(drawn.includes("Savings"), false, "the refused instrument's entry renders blank");
});

test("A3 a value that is not an object refuses it alone", async (t) => {
  const { session } = settingsDocument(t, 5);
  const started = await session;
  assert.deepEqual(started.notified, [{
    message: 'pi-jefferson: "taiknr.savings" is configured with a value that is not an object; it renders blank',
    type: "warning",
  }]);
  assert.ok(line(started).startsWith("Model: anthropic/claude-opus-4"));
});

/** A composed registration, so the settings rows can name a kind its declaration carries. */
const composed: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "string", working: "boolean" },
  variables: {
    state: {
      composed: {
        select: (readings: ReadingsView) => readings.working === true ? "busy" : "idle",
        values: {},
        formats: { busy: "Busy", idle: "Idle" },
      },
    },
  },
  instruments: [{ name: "savings", defaultFormat: "$taiknr.state", options: ["formats"] }],
};

test("A3 a provided composed instrument takes the user's formats", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const agentDir = useTempAgentDir(t);
    writeAgentDocument(agentDir, {
      instruments: { "taiknr.savings": { formats: { busy: "Working on $count" } } },
      rows: [[{ instrument: "taiknr.savings" }]],
    });
    const h = harness();
    // The composed value name is the provider's own, so the user's text is the only change.
    const countable: Registration<"taiknr"> = {
      ...composed,
      fields: { saved: "string", working: "boolean", count: "number" },
      variables: {
        state: {
          composed: {
            select: (readings: ReadingsView) => readings.working === true ? "busy" : "idle",
            values: {
              count: (readings: ReadingsView) => typeof readings.count === "number" ? String(readings.count) : undefined,
            },
            formats: { busy: "Busy", idle: "Idle" },
          },
        },
      },
    };
    const send = (): void => {
      h.events.emit("jefferson:registration", countable);
      h.events.emit("jefferson:update", { extension: "taiknr", field: "working", value: true });
      h.events.emit("jefferson:update", { extension: "taiknr", field: "count", value: 3 });
    };
    const session = order === "provider-first"
      ? await (send(), h.start())
      : await h.start({ afterSessionStart: send });
    assert.equal(line(session), "Working on 3", order);
    assert.deepEqual(session.notified, [], order);
  }
});

test("A3 every settings refusal part is exact", async (t) => {
  const blank = "; it renders blank";
  const cases: Array<[label: string, value: unknown, part: string, payload?: Registration<"taiknr">]> = [
    ["a value that is not an object", 5,
      `"taiknr.savings" is configured with a value that is not an object${blank}`],
    ["a format that is not a string", { format: 5 },
      `"taiknr.savings" is configured with a format that is not a string${blank}`],
    ["a label that is not a string", { label: 5 },
      `"taiknr.savings" is configured with a label that is not a string${blank}`],
    ["an option the instrument does not take", { width: 20 },
      `"taiknr.savings" is configured with "width", which the instrument does not declare${blank}`],
    ["a format naming an undeclared variable", { format: "$spent" },
      `"taiknr.savings"'s format names a variable Jefferson does not provide: "$spent"${blank}`],
    ["a name neither a modifier nor a colour", { format: "$taiknr.saved|wobble" },
      `"taiknr.savings"'s format puts |wobble after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme${blank}`],
    ["a style the theme refuses", { style: { fg: "nope" } },
      `"taiknr.savings" is configured with a style Jefferson cannot use${blank}`],
    ["formats that are not an object", { formats: 5 },
      `"taiknr.savings" is configured with formats that is not an object${blank}`, composed],
    ["a formats kind the instrument does not carry", { formats: { sleepy: "x" } },
      `"taiknr.savings"'s formats names a kind $taiknr.state does not carry: "sleepy"${blank}`, composed],
    ["a formats kind that is not a string", { formats: { busy: 5 } },
      `"taiknr.savings" is configured with a formats kind "busy" whose format is not a string${blank}`, composed],
    ["a formats kind Jefferson cannot parse", { formats: { busy: "Busy on $nope" } },
      `"taiknr.savings"'s formats.busy names a value its composed variable does not carry: "$nope"${blank}`, composed],
  ];
  for (const [label, value, part, payload] of cases) {
    const { session } = settingsDocument(t, value, payload);
    const started = await session;
    assert.deepEqual(started.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], label);
    assert.ok(line(started).startsWith("Model: anthropic/claude-opus-4"), `${label}: the rest of the row renders`);
    assert.equal(line(started).includes("Savings"), false, `${label}: the refused entry renders blank`);
  }
});

/** A document configuring one provided name, and the two orders a provider may register in. */
function configuredDocument(
  t: { after(fn: () => void): void }, value: unknown, rows = [[{ instrument: "taiknr.savings" }]],
): { path: string; providerFirst: () => Promise<FakeSession>; jeffersonFirst: () => Promise<FakeSession> } {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { instruments: { "taiknr.savings": value }, rows });
  const send = (h: Harness): void => {
    h.events.emit("jefferson:registration", registration);
    h.events.emit("jefferson:update", saved("$4.10"));
  };
  return {
    path: join(agentDir, "pi-jefferson.json"),
    providerFirst: async () => {
      const h = harness();
      send(h);
      return h.start();
    },
    jeffersonFirst: async () => {
      const h = harness();
      return h.start({ afterSessionStart: () => send(h) });
    },
  };
}

test("A3 both orders render the same configured document", async (t) => {
  const document = configuredDocument(t, { format: "Saved: $taiknr.saved", label: "T:", style: { fg: "accent" } });
  const before = await document.providerFirst();
  const after = await document.jeffersonFirst();
  assert.equal(stripTerminalSequences(after.lines(80)[0] ?? "").trimEnd(), "T: Saved: $4.10");
  assert.equal(after.lines(80)[0], before.lines(80)[0], "the same document renders the same, whichever came first");
  assert.deepEqual([...before.notified, ...after.notified], [], "a valid configuration says nothing");
});

test("A3 a Jefferson-first fault stays blank", async (t) => {
  const document = configuredDocument(t, { format: "Spent $spent" });
  const session = await document.jeffersonFirst();
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? "").trimEnd(), placeholder(),
    "the refused instrument's entry renders blank");
});

test("A3 the same document in Jefferson-first order refuses the same instrument", async (t) => {
  const document = configuredDocument(t, { format: "Spent $spent" });
  const before = await document.providerFirst();
  const after = await document.jeffersonFirst();
  assert.equal(before.notified.length, 1);
  assert.deepEqual(after.notified, before.notified, "the outcome depends on the name, not the load order");
  assert.match(after.notified[0]?.message ?? "",
    /"taiknr\.savings"'s format names a variable Jefferson does not provide: "\$spent"; it renders blank/);
});

test("A3 a non-object value for a provided name stays blank, then refuses it alone when it registers", async (t) => {
  const document = configuredDocument(t, 5, [[{ instrument: "model" }, { instrument: "taiknr.savings" }]]);
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr.savings" is configured with a value that is not an object; it renders blank',
    type: "warning",
  }]);
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), "the rest of the row renders");
  assert.equal(drawn.includes("Savings"), false, "the refused entry stays blank");
});

test("A3 a non-object value for a provided name that never registers leaves the document accepted, with no warning", async (t) => {
  configuredDocument(t, 5, [[{ instrument: "model" }]]);
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [], "no settings are checked for a name that never registered");
});

test("A3 a rejected document's names are never checked when they register", async (t) => {
  const agentDir = useTempAgentDir(t);
  // The row naming the provided instrument normalizes before the second row refuses the document.
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": { format: "Spent $spent" } },
    rows: [[{ instrument: "taiknr.savings" }], []],
  });
  const h = harness();
  const session = await h.start({
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.match(session.notified[0]?.message ?? "", /was rejected \(row 2: is empty; a row lists the instruments it renders\)/);
  assert.equal(session.notified.some(notified => notified.message.includes("is configured with")), false,
    "a rejected read registered no watch");
});

/** A registration whose one instrument's one resolver is the function given. */
function faultyRegistration(resolver: (readings: ReadingsView) => unknown): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: resolver as unknown as (readings: ReadingsView) => string | undefined } },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
}

/**
 * A session whose row places the model beside one provided entry, with the registration made in the
 * order given. The provider's resolver is the function given, and the fault arrives at a render.
 */
async function providedRow(
  t: { after(fn: () => void): void },
  resolver: (readings: ReadingsView) => unknown,
  order: "provider-first" | "Jefferson-first" = "provider-first",
): Promise<FakeSession> {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }]] });
  const h = harness();
  const send = (): void => {
    h.events.emit("jefferson:registration", faultyRegistration(resolver));
    h.events.emit("jefferson:update", saved("$4.10"));
  };
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  if (order === "provider-first") {
    send();
    return h.start(options);
  }
  return h.start({ ...options, afterSessionStart: send });
}

/** Let the ledger's microtask deliver what a render recorded. */
async function settle(): Promise<void> {
  await new Promise(resolve => setImmediate(resolve));
}

test("A6 a variable the active format does not name never blanks the instrument", async (t) => {
  const agentDir = useTempAgentDir(t);
  // The block's format names $saved alone; `stubs` is never reported.
  writeAgentDocument(agentDir, {
    rows: [[{ instrument: "taiknr.savings" }]],
    instruments: { "taiknr.savings": { format: "$taiknr.saved", label: "Saved:" } },
  });
  const withStubs: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string", stubs: "number" },
    variables: {
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
      stubs: { text: (readings: ReadingsView) => typeof readings.stubs === "number" ? String(readings.stubs) : undefined },
    },
    instruments: [{ name: "savings", defaultFormat: "$taiknr.saved in $taiknr.stubs stubs" }],
  };
  const h = harness();
  h.events.emit("jefferson:registration", withStubs);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Saved: $4.10", "a declared variable the format leaves out has no bearing");
  assert.deepEqual(session.notified, []);
});

/** A session whose one row is given, with taiknr registered in the order given and the reports sent. */
async function registeredRow(
  t: { after(fn: () => void): void },
  payload: Registration<"taiknr">,
  row: Array<Record<string, unknown>>,
  reports: ReadonlyArray<{ extension: string; field: string; value: string | number | boolean }> = [],
  order: "provider-first" | "Jefferson-first" = "provider-first",
): Promise<FakeSession> {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [row] });
  const h = harness();
  const send = (): void => {
    h.events.emit("jefferson:registration", payload);
    for (const report of reports) h.events.emit("jefferson:update", report);
  };
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  if (order === "provider-first") {
    send();
    return h.start(options);
  }
  return h.start({ ...options, afterSessionStart: send });
}

/** The row's first line with its terminal sequences intact, for a test about styling. */
function rawLine(session: FakeSession, width = 80): string {
  return session.lines(width)[0] ?? "";
}

test("A6 a provider's key that names an Object member reads as its own key", async (t) => {
  // A provider's key is its own: a name that happens to be an `Object.prototype` member is not a
  // lookup into the prototype, and an unknown key is no fault at all.
  const inheritedSelect = await registeredRow(t, {
    extension: "taiknr",
    fields: { working: "boolean" },
    variables: {
      state: { composed: { select: () => "constructor", values: {}, formats: { busy: "Busy" } } },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.state" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.equal(line(inheritedSelect), "Model: anthropic/claude-opus-4");
  await settle();
  assert.deepEqual(inheritedSelect.notified, []);

  const inheritedVariable = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      constructor: { text: () => "c" },
      saved: { text: () => "s", foreground: () => "accent" },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.constructor $taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.equal(line(inheritedVariable), "Model: anthropic/claude-opus-4 c s");
  await settle();
  assert.deepEqual(inheritedVariable.notified, []);

  // A form named through an inherited key is no form, so the format is refused at registration.
  const inheritedForm = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      constructor: { text: () => "c" },
      saved: { text: () => "s", forms: { short: () => "s" } },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.constructor|name $taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  await settle();
  assert.equal(
    inheritedForm.notified.some(notified => notified.message.includes(
      '"taiknr.usage"\'s default format puts |name after $taiknr.constructor, which is no form taiknr declares for it, no modifier and no colour of the theme')),
    true,
    `an inherited key is no form: ${JSON.stringify(inheritedForm.notified)}`,
  );
});

test("A2 a composed select swapped after registering does not reach the render", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "taiknr.usage" }]] });
  const payload: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { working: "boolean" },
    variables: {
      state: { composed: { select: () => "busy", values: {}, formats: { busy: "Busy", idle: "Idle" } } },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.state" }],
  };
  const h = harness();
  h.events.emit("jefferson:registration", payload);
  // The provider changes its own object after posting: what Jefferson renders is what it accepted.
  (payload.variables!.state as { composed: { select: () => string } }).composed.select = () => "idle";
  const session = await h.start();
  assert.equal(line(session), "Busy");
});

test("A6 a composed set the format does not name is never composed, so its functions never run", async (t) => {
  let calls = 0;
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      state: {
        composed: {
          select: () => { calls++; throw new Error("provider"); },
          values: { saved: () => { calls++; throw new Error("provider"); } },
          formats: { busy: "Working on $saved" },
        },
      },
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: "4.12" }]);
  assert.equal(line(session), "Model: anthropic/claude-opus-4 4.12");
  await settle();
  assert.equal(calls, 0, "a variable the format leaves out is never resolved, so its set's functions never run");
  assert.deepEqual(session.notified, []);
});

test("A6 a composed instrument whose format does not name its composed variable renders while select has no answer", async (t) => {
  // A composed set's silence is its own reading's business: a format that does not name the composed
  // variable cannot be blanked by it (owner-rulings.md, 2026-11-16, "Variables are never coupled").
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string", working: "boolean" },
    variables: {
      state: {
        composed: {
          select: (readings: ReadingsView) => readings.working === true ? "busy" : undefined,
          values: { saved: () => "s" },
          formats: { busy: "Working on $saved" },
        },
      },
      saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: "4.12" }]);
  assert.ok(line(session).endsWith("4.12"), line(session));
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a provided bar draws $bar from its own fields", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "number" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "number" ? `${readings.saved}%` : undefined,
        number: (readings: ReadingsView) => typeof readings.saved === "number" ? readings.saved : undefined,
      },
    },
    instruments: [{ name: "usage", defaultFormat: "Used: $taiknr.saved $bar(taiknr.saved)" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: 50 }]);
  const drawn = line(session);
  assert.match(drawn, /Used: 50% █+░+$/, drawn);
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a provided bar that is unknown blanks the instrument", async (t) => {
  // The bar's text is the variable's, and a format that names it is blanked by an unknown one exactly
  // as a format naming any other unknown variable is (design D7; M1). `saved` is named only through
  // the bar, and an unreported field makes it unknown.
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "number" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "number" ? `${readings.saved}%` : undefined,
        number: (readings: ReadingsView) => typeof readings.saved === "number" ? readings.saved : undefined,
      },
    },
    instruments: [{ name: "usage", defaultFormat: "Used: $bar(taiknr.saved)" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.equal(line(session), "Model: anthropic/claude-opus-4", "an unknown $bar blanks the instrument");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a provided form renders through its resolver", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "number" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "number" ? String(readings.saved) : undefined,
        forms: {
          percent: (readings: ReadingsView) => typeof readings.saved === "number" ? `${readings.saved}%` : undefined,
        },
      },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved|percent" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: 42 }]);
  assert.ok(line(session).endsWith("42%"), line(session));
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a provided colour styles its variable", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        foreground: (value: string) => value === "busy" ? "accent" : undefined,
      },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: "busy" }]);
  assert.ok(rawLine(session).includes(fakeTheme().style("busy", { fg: "accent" })), rawLine(session));
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 fills takes the row's spare columns", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined } },
    instruments: [{ name: "usage", fills: true, defaultFormat: "$taiknr.saved" }],
  }, [{ instrument: "taiknr.usage" }, { instrument: "model" }], [{ extension: "taiknr", field: "saved", value: "$4.10" }]);
  const drawn = line(session);
  assert.ok(drawn.startsWith("$4.10"), drawn);
  assert.ok(drawn.indexOf("Model:") >= 50, `the fill took the row's spare columns: ${drawn}`);
  assert.equal(visibleWidth(drawn), 80);
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a provided composed format renders the selected text", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string", working: "boolean" },
    variables: {
      state: {
        composed: {
          select: (readings: ReadingsView) => readings.working === true ? "busy" : "idle",
          values: { saved: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
          formats: { busy: "Working on $saved", idle: "Idle" },
        },
      },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.state" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [
    { extension: "taiknr", field: "working", value: true },
    { extension: "taiknr", field: "saved", value: "3" },
  ]);
  assert.ok(line(session).endsWith("Working on 3"), line(session));
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A2 a registration whose members are a class's getters and methods registers, in both orders", async (t) => {
  /** One instrument whose declaration is a prototype member, read by property access. */
  class Posted {
    extension = "taiknr";
    fields = { saved: "string" };
    /** A getter, so the set is rebuilt per read and lives on the prototype. */
    get variables(): Record<string, VariableDeclaration> {
      return {
        saved: {
          text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
          number: () => 50,
        },
      };
    }
    get instruments(): ProvidedDeclaration[] {
      return [{ name: "savings", defaultFormat: "Savings: $taiknr.saved $bar(taiknr.saved)" }];
    }
  }
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["taiknr.savings"]]);
    const h = harness();
    const send = (): void => {
      h.events.emit("jefferson:registration", new Posted());
      h.events.emit("jefferson:update", saved("$4.10"));
    };
    const session = order === "provider-first"
      ? await (send(), h.start())
      : await h.start({ afterSessionStart: send });
    assert.ok(line(session).startsWith("Savings: $4.10 █"), `${order}: ${line(session)}`);
    await settle();
    assert.deepEqual(session.notified, [], order);
  }
});

test("C5 a held registration is judged as it was posted, provider-first", async (t) => {
  documentShowing(t, [["model", "taiknr.savings"]]);
  const payload: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        foreground: () => "accent",
      },
    },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
  const h = harness();
  h.events.emit("jefferson:registration", payload);
  h.events.emit("jefferson:update", saved("$4.10"));
  // The provider changes what it posted before the session starts: the copy, not the object, is
  // what Jefferson checks and renders (the spec's "A held message is judged as it was posted").
  (payload.variables!.saved as { foreground: unknown }).foreground = 5;
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "Model: anthropic/claude-opus-4 Savings: $4.10");
  await settle();
  assert.deepEqual(session.notified, [], "the value it was posted with still answers");
});

test("C7 a held report is judged as it was posted, in both load orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["model", "taiknr.savings"]]);
    const h = harness();
    const first = { extension: "taiknr", field: "saved", value: 42 as string | number };
    const send = (): void => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", first);
      first.value = "$4.10";
      h.events.emit("jefferson:update", first);
    };
    const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
    const session = order === "provider-first"
      ? await (send(), h.start(options))
      : await h.start({ ...options, afterSessionStart: send });
    assert.equal(line(session), "Model: anthropic/claude-opus-4 Savings: $4.10", order);
    await settle();
    assert.deepEqual(session.notified, [{
      message: 'pi-jefferson: taiknr reports "saved" as a number, and it declared string',
      type: "warning",
    }], order);
  }
});

test("C1 a provided default format naming a colour registers and renders it, in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const payload: Registration<"taiknr"> = {
      ...registration,
      instruments: [{ ...registration.instruments[0]!, defaultFormat: "Savings: $taiknr.saved|accent" }],
    };
    // No `instruments` entry: the row places it, so the bind re-parses the default format with the
    // same check the registration vet ran.
    const session = await registeredRow(t, payload, [{ instrument: "taiknr.savings" }], [saved("$4.10")], order);
    assert.equal(line(session), "Savings: $4.10", order);
    assert.ok(rawLine(session).includes(fakeTheme().style("$4.10", { fg: "accent" })), order);
    await settle();
    assert.deepEqual(session.notified, [], order);
  }
});

test("C1 a getter that emits during another message's copy is vetted ahead of it, in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["model"]]);
    const h = harness();
    const send = (): void => {
      h.events.emit("jefferson:registration", {
        get extension() {
          h.events.emit("jefferson:registration", { extension: "acme" });
          return "taiknr";
        },
        instruments: 5,
      });
    };
    const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
    const session = order === "provider-first"
      ? await (send(), h.start(options))
      : await h.start({ ...options, afterSessionStart: send });
    await settle();
    assert.deepEqual(session.notified, [{
      message: 'pi-jefferson: registration from "acme" carries no instruments; registration from "taiknr" carries no instruments',
      type: "warning",
    }], order);
  }
});

test("C6 a payload that throws while vetting is contained, in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["model", "acme.x"]]);
    const errors = t.mock.method(console, "error");
    const h = harness();
    const send = (): void => {
      // The field type is a BigInt, which the refuse-its-type text cannot stringify.
      h.events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: 1n }, instruments: [] });
      h.events.emit("jefferson:registration", {
        extension: "acme",
        fields: { x: "string" },
        variables: { x: { text: () => "ok" } },
        instruments: [{ name: "x", defaultFormat: "Acme $acme.x" }],
      });
    };
    const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
    const session = order === "provider-first"
      ? await (send(), h.start(options))
      : await h.start({ ...options, afterSessionStart: send });
    assert.equal(line(session), "Model: anthropic/claude-opus-4 Acme ok", `${order}: the footer installed`);
    await settle();
    assert.deepEqual(session.notified, [], `${order}: nothing is accepted, recorded or warned for it`);
    const logged = errors.mock.calls.map(call => call.arguments);
    assert.equal(logged.length, 1, `${order}: one line`);
    assert.equal(logged[0]?.[0], "Event handler error (jefferson:registration):", order);
    assert.ok(logged[0]?.[1] instanceof Error, `${order}: the error object is passed, not stringified`);
  }
});

test("C1 a message posted during the drain is vetted at once, in both orders", async (t) => {
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    documentShowing(t, [["model"]]);
    const errors = t.mock.method(console, "error");
    const h = harness();
    const send = (): void => {
      h.events.emit("jefferson:registration", {
        extension: "taiknr",
        fields: {
          saved: {
            toJSON() {
              h.events.emit("jefferson:registration", { extension: "acme" });
              return "array";
            },
          },
        },
        instruments: [],
      });
    };
    const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
    const session = order === "provider-first"
      ? await (send(), h.start(options))
      : await h.start({ ...options, afterSessionStart: send });
    await settle();
    assert.deepEqual(session.notified, [{
      message: 'pi-jefferson: registration from "acme" carries no instruments; registration from "taiknr" declares "saved" as "array", which is not string, number or boolean',
      type: "warning",
    }], order);
    assert.deepEqual(errors.mock.calls.map(call => call.arguments), [], order);
  }
});

test("A6 every provided member fault part is exact", async (t) => {
  // Each row's variable faults once, and the entry degrades the way D7 says: a number that is no
  // number draws 0 and keeps the text, and everything else that is unknown blanks it (design D7, D13).
  const cases: Array<[
    label: string,
    variables: Readonly<Record<string, VariableDeclaration>>,
    instruments: readonly unknown[],
    reports: ReadonlyArray<{ extension: string; field: string; value: string | number | boolean }>,
    drawn: RegExp,
    part: string,
  ]> = [
    ["a bar that throws", { saved: { text: () => "x", number: () => { throw new Error("provider"); } } },
      [{ name: "usage", defaultFormat: "$taiknr.saved $bar(taiknr.saved)" }], [],
      /Model: anthropic\/claude-opus-4 ?x ░+$/, "taiknr's variable saved's number threw"],
    ["a bar that returns text", { saved: { text: () => "x", number: () => "50" as unknown as number } },
      [{ name: "usage", defaultFormat: "$taiknr.saved $bar(taiknr.saved)" }], [],
      /Model: anthropic\/claude-opus-4 ?x ░+$/,
      "taiknr's variable saved's number returned a string, where a finite number or null is declared"],
    ["a bar that returns NaN", { saved: { text: () => "x", number: () => Number.NaN } },
      [{ name: "usage", defaultFormat: "$taiknr.saved $bar(taiknr.saved)" }], [],
      /Model: anthropic\/claude-opus-4 ?x ░+$/,
      "taiknr's variable saved's number returned a number, where a finite number or null is declared"],
    ["a bar that returns a promise", { saved: { text: () => "x", number: () => Promise.resolve(50) as unknown as number } },
      [{ name: "usage", defaultFormat: "$taiknr.saved $bar(taiknr.saved)" }], [],
      /Model: anthropic\/claude-opus-4 ?x ░+$/, "taiknr's variable saved's number returned a promise"],
    ["a bar that returns a boolean", { saved: { text: () => "x", number: () => true as unknown as number } },
      [{ name: "usage", defaultFormat: "$taiknr.saved $bar(taiknr.saved)" }], [],
      /Model: anthropic\/claude-opus-4 ?x ░+$/,
      "taiknr's variable saved's number returned a boolean, where a finite number or null is declared"],
    ["a form that returns a number", {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        forms: { short: () => 42 as unknown as string },
      },
    }, [{ name: "usage", defaultFormat: "$taiknr.saved|short" }],
      [{ extension: "taiknr", field: "saved", value: "x" }],
      /Model: anthropic\/claude-opus-4$/,
      "taiknr's variable saved's form short returned a number, where text is declared"],
    ["a select that throws", {
      state: {
        composed: {
          select: () => { throw new Error("provider"); },
          values: { saved: () => "x" },
          formats: { busy: "Busy" },
        },
      },
    }, [{ name: "usage", defaultFormat: "$taiknr.state" }], [],
      /Model: anthropic\/claude-opus-4$/, "taiknr's variable state's select threw"],
  ];
  for (const [label, variables, instruments, reports, drawn, part] of cases) {
    const session = await registeredRow(
      t,
      { extension: "taiknr", fields: { saved: "string" }, variables, instruments } as unknown as Registration<"taiknr">,
      [{ instrument: "model" }, { instrument: "taiknr.usage" }],
      reports,
    );
    assert.match(line(session), drawn, label);
    await settle();
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], label);
  }
});

test("A6 a provided composed value or colour that faults is contained, and its promise observed", async (t) => {
  const composedValue = (value: () => unknown): readonly unknown[] => [{
    name: "usage",
    defaultFormat: "$taiknr.state",
  }];
  const composedValueVariables = (value: () => unknown): Readonly<Record<string, VariableDeclaration>> => ({
    state: {
      composed: {
        select: () => "busy",
        values: { saved: value as unknown as (readings: ReadingsView) => string | undefined },
        formats: { busy: "Working on $saved" },
      },
    },
  });
  const colour = (fg: () => unknown): readonly unknown[] => [{
    name: "usage",
    defaultFormat: "$taiknr.saved",
  }];
  const colourVariables = (fg: () => unknown): Readonly<Record<string, VariableDeclaration>> => ({
    saved: { text: () => "busy", foreground: fg as unknown as (value: string) => string | undefined },
  });
  const cases: Array<[string, Readonly<Record<string, VariableDeclaration>>, readonly unknown[], string, string]> = [
    ["a composed value that throws", composedValueVariables(() => { throw new Error("provider"); }),
      composedValue(() => { throw new Error("provider"); }),
      "Model: anthropic/claude-opus-4 Working on", "taiknr's variable state's value saved threw"],
    ["a composed value that returns a number", composedValueVariables(() => 42), composedValue(() => 42),
      "Model: anthropic/claude-opus-4 Working on",
      "taiknr's variable state's value saved returned a number, where text is declared"],
    ["a composed value that returns a rejected promise",
      composedValueVariables(() => Promise.reject(new Error("provider"))),
      composedValue(() => Promise.reject(new Error("provider"))),
      "Model: anthropic/claude-opus-4 Working on", "taiknr's variable state's value saved returned a promise"],
    ["a colour that throws", colourVariables(() => { throw new Error("provider"); }),
      colour(() => { throw new Error("provider"); }),
      "Model: anthropic/claude-opus-4 busy", "taiknr's variable saved's foreground threw"],
    ["a colour that returns a number", colourVariables(() => 5), colour(() => 5),
      "Model: anthropic/claude-opus-4 busy",
      "taiknr's variable saved's foreground returned a number, where a theme colour is declared"],
    ["a colour that returns a rejected promise", colourVariables(() => Promise.reject(new Error("provider"))),
      colour(() => Promise.reject(new Error("provider"))),
      "Model: anthropic/claude-opus-4 busy", "taiknr's variable saved's foreground returned a promise"],
  ];
  for (const [label, variables, instruments, drawn, part] of cases) {
    const session = await registeredRow(
      t,
      { extension: "taiknr", fields: { saved: "string" }, variables, instruments } as unknown as Registration<"taiknr">,
      [{ instrument: "model" }, { instrument: "taiknr.usage" }],
    );
    assert.equal(line(session), drawn, label);
    await settle();
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], label);
  }
});

test("A colour function the format covers is never asked, so its throw warns nothing", async (t) => {
  const { session } = settingsDocument(t, { format: "$taiknr.saved|accent" }, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        foreground: () => { throw new Error("provider"); },
      },
    },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  });
  const started = await session;
  // The document's format replaces the default one, and the fixture has no default label.
  assert.equal(line(started), "Model: anthropic/claude-opus-4 $4.10");
  assert.ok(rawLine(started).includes(fakeTheme().style("$4.10", { fg: "accent" })), rawLine(started));
  await settle();
  assert.deepEqual(started.notified, [], "a colour the user's format replaced is never asked, so it cannot fault");
});

test("A6 a provided colour the theme does not have falls back to the cell's style", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        foreground: () => "nope",
      },
    },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "saved", value: "7" }]);
  assert.ok(line(session).endsWith("7"), "no colour is not an unknown datum");
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: taiknr\'s variable saved\'s foreground named "nope", which the theme does not have',
    type: "warning",
  }]);
});

test("A6 a provided bar below zero draws an unfilled track", async (t) => {
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: () => "x", number: () => -5 } },
    instruments: [{ name: "usage", defaultFormat: "Used: $bar(taiknr.saved)" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.match(line(session), /Used: ░+$/, line(session));
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A6 a resolver that throws costs only its own entry", async (t) => {
  const session = await providedRow(t, () => { throw new Error("provider threw"); });
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), "the rest of the row renders");
  assert.equal(drawn.includes("Savings"), false, "the entry renders nothing, label included");
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: taiknr's variable saved threw", type: "warning" },
  ]);
});

test("A6 a resolver that returns a number loses only its own text", async (t) => {
  const session = await providedRow(t, () => 42);
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"));
  assert.equal(drawn.includes("42"), false, "only that entry loses its text");
  await settle();
  assert.deepEqual(session.notified, [{
    message: "pi-jefferson: taiknr's variable saved returned a number, where text is declared",
    type: "warning",
  }]);
});

test("A6 a resolver that returns a rejected promise costs only its own entry", async (t) => {
  const session = await providedRow(t, () => Promise.reject(new Error("provider rejected")));
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"));
  await settle();
  assert.deepEqual(session.notified, [{
    message: "pi-jefferson: taiknr's variable saved returned a promise",
    type: "warning",
  }], "the rejection is observed, so the process keeps running");
});

test("A6 a resolver that returns undefined reports no fault", async (t) => {
  const session = await providedRow(t, () => undefined);
  assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"));
  await settle();
  assert.deepEqual(session.notified, [], "`undefined` is the declaration's own unknown value");
});

test("A6 a variable that resolves to nothing renders nothing, with no fault", async (t) => {
  // Nothing was reported for the field, so the resolver sees unknown and the entry renders nothing.
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }]] });
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  const unreported = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const drawn = line(unreported);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"));
  assert.equal(drawn.includes("Savings"), false, "the entry renders nothing, label included");
  await settle();
  assert.deepEqual(unreported.notified, [], "and no fault is reported");
});

test("A6 a resolver that throws on every render warns once", async (t) => {
  const session = await providedRow(t, () => { throw new Error("provider threw"); });
  line(session);
  // A notify raised inside a render schedules another render, and that one another: the fault waits
  // for the ledger's flush instead (design 7; the spec's "None MUST be raised inside a render").
  assert.deepEqual(session.notified, [], "nothing is raised inside the render");
  await settle();
  assert.equal(session.notified.length, 1, "one part after the first render's flush");
  for (let frame = 0; frame < 5; frame++) line(session);
  await settle();
  assert.equal(session.notified.length, 1, "and still one after sixty frames' worth of renders");
});

test("A6 a thenable whose then getter throws is contained, provider-first", async (t) => {
  const session = await providedRow(t, () => ({ get then(): never { throw new Error("provider getter"); } }));
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), "the rest of the row renders");
  assert.equal(drawn.includes("Savings"), false);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" },
  ], "the outer boundary records its own row, once");
});

test("A6 a thenable whose then getter throws is contained, Jefferson-first", async (t) => {
  const session = await providedRow(
    t, () => ({ get then(): never { throw new Error("provider getter"); } }), "Jefferson-first",
  );
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), "the rest of the row renders");
  assert.equal(drawn.includes("Savings"), false);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" },
  ]);
});

test("A6 every resolver fault part is exact", async (t) => {
  const cases: Array<[label: string, resolver: (readings: ReadingsView) => unknown, part: string | undefined]> = [
    ["a throw", () => { throw new Error("provider threw"); }, "taiknr's variable saved threw"],
    ["a number", () => 42, "taiknr's variable saved returned a number, where text is declared"],
    ["a boolean", () => true, "taiknr's variable saved returned a boolean, where text is declared"],
    ["a bigint", () => 42n, "taiknr's variable saved returned a bigint, where text is declared"],
    ["a symbol", () => Symbol("saved"), "taiknr's variable saved returned a symbol, where text is declared"],
    ["a function", () => () => "text", "taiknr's variable saved returned a function, where text is declared"],
    ["an object", () => ({ saved: "$4.10" }), "taiknr's variable saved returned an object, where text is declared"],
    ["an array", () => ["$4.10"], "taiknr's variable saved returned an object, where text is declared"],
    ["null", () => null, "taiknr's variable saved returned null, where text is declared"],
    ["a promise", () => Promise.resolve("$4.10"), "taiknr's variable saved returned a promise"],
    ["undefined", () => undefined, undefined],
  ];
  for (const [label, resolver, part] of cases) {
    const session = await providedRow(t, resolver);
    line(session);
    await settle();
    assert.deepEqual(session.notified, part === undefined ? [] : [{
      message: `pi-jefferson: ${part}`,
      type: "warning",
    }], label);
  }
});

test("A7 an accepted registration requests one repaint", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  await h.start({
    afterSessionStart: (running) => {
      const before = running.repaints();
      h.events.emit("jefferson:registration", registration);
      assert.equal(running.repaints(), before + 1, "one repaint for the accepted registration");
      // A fields-only registration is accepted too, so it takes its one repaint.
      h.events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: "string" }, instruments: [] });
      assert.equal(running.repaints(), before + 2);
    },
  });
});

test("A7 a changed report requests one repaint", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  await h.start({
    afterSessionStart: (running) => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
      const before = running.repaints();
      h.events.emit("jefferson:update", saved("$9.99"));
      assert.equal(running.repaints(), before + 1, "a changed value asks for the render that shows it");
    },
  });
});

test("A7 a same-value report requests none", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  await h.start({
    afterSessionStart: (running) => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
      const before = running.repaints();
      h.events.emit("jefferson:update", saved("$4.10"));
      assert.equal(running.repaints(), before, "reporting what is already held costs no render");
    },
  });
});

test("A7 a refused registration requests no repaint", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  await h.start({
    afterSessionStart: (running) => {
      const before = running.repaints();
      h.events.emit("jefferson:registration", 5);
      assert.equal(running.repaints(), before, "nothing a row renders changed");
    },
  });
});

test("A7 a field reads unknown before any report", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  const session = await h.start();
  assert.equal(line(session), "", "an unreported field is unknown, not an empty string");
});

test("A7 nothing a provider reported survives a session replacement", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  // The provider registers again in the new session, and reports nothing.
  h.events.emit("jefferson:registration", registration);
  assert.equal(line(await h.start()), "", "only the new session's reports are read");
});

test("A9 a boolean field reads false as reported, and unknown before the report", async (t) => {
  documentShowing(t, [["taiknr.working"]]);
  const work: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { working: "boolean" },
    variables: {
      state: {
        text: (readings: ReadingsView) => readings.working === false ? "idle"
          : readings.working === true ? "busy" : undefined,
      },
    },
    instruments: [{ name: "working", defaultFormat: "Working: $taiknr.state" }],
  };
  const h = harness();
  h.events.emit("jefferson:registration", work);
  const session = await h.start();
  assert.equal(line(session), "", "unknown before the report");
  h.events.emit("jefferson:update", { extension: "taiknr", field: "working", value: false });
  assert.equal(line(session), "Working: idle", "false is a value, distinct from unknown");
});

test("A9 a report that is not finite takes its row", async (t) => {
  documentShowing(t, [["model"]]);
  const amount: Registration<"taiknr"> = { extension: "taiknr", fields: { amount: "number" }, instruments: [] };
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    const h = harness();
    h.events.emit("jefferson:registration", amount);
    h.events.emit("jefferson:update", { extension: "taiknr", field: "amount", value });
    const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
    assert.deepEqual(session.notified, [
      { message: 'pi-jefferson: taiknr reports "amount" as a number that is not finite', type: "warning" },
    ], String(value));
  }
  // A number where a string was declared takes the wrong-type row instead.
  const wrong = harness();
  wrong.events.emit("jefferson:registration", registration);
  wrong.events.emit("jefferson:update", { extension: "taiknr", field: "saved", value: 4 });
  const session = await wrong.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [
    { message: 'pi-jefferson: taiknr reports "saved" as a number, and it declared string', type: "warning" },
  ]);
});

test("A8 isProvidedName treats jeffersonfan.stats as provided", () => {
  assert.equal(isProvidedName("jeffersonfan.stats"), true, "the comparison is on the whole first part");
  assert.equal(isProvidedName("taiknr.savings"), true);
  assert.equal(isProvidedName("jefferson.default.path"), false);
  assert.equal(isProvidedName("jefferson.custom.mine"), false, "three parts belong to Jefferson");
  assert.equal(isProvidedName("a.b.c"), true, "any name outside jefferson. is a provider's, whatever its parts");
});

test("A8 normalizeName leaves a written full name and a three-part name alone", () => {
  assert.equal(normalizeName("path"), "jefferson.default.path");
  assert.equal(normalizeName("taiknr.savings"), "taiknr.savings");
  assert.equal(normalizeName("jefferson.default.path"), "jefferson.default.path");
  assert.equal(normalizeName("a.b.c"), "a.b.c");
});

test("A8 an inherited or unimplemented name is undefined twice", () => {
  const declaration: InstrumentDeclaration = { name: "taiknr.savings", defaultFormat: "Savings", options: [] };
  const registry = createRegistry();
  registry.accept("taiknr", undefined, [declaration]);
  assert.equal(registry.instrument("taiknr.savings"), declaration, "the accepted name answers");
  for (const name of ["git", "nope", "toString", "constructor", "hasOwnProperty", "__proto__"]) {
    assert.equal(registry.instrument(name), undefined, name);
    assert.equal(registry.instrument(name), undefined, name);
  }
});

test("A8 Jefferson's own payload registers every shipped name, with no session", () => {
  const events = createEventBus();
  const registry = createRegistry();
  createRegistrationListener({
    events, registry, faults: createFaultLedger(), fields: createProviderFields(() => {}), repaint: () => {},
    own: SHIPPED,
  });
  for (const declaration of SHIPPED.instruments) {
    assert.equal(registry.instrument(declaration.name), declaration, declaration.name);
  }
});

/** The one settings part a block-only provided name takes, whichever came first. */
const BLOCK_ONLY_PART = 'pi-jefferson: "taiknr.savings"\'s format names a variable Jefferson does not provide: "$nope"; it renders blank';

test("A8 a provider's name may be anything outside jefferson.", async (t) => {
  // An instrument's name may carry a second dot: the extension composes `<extension>.` and the
  // declaration's own name follows whole, so `taiknr.savings.total` is one registered name.
  documentShowing(t, [["taiknr.savings.total"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    ...registration,
    instruments: [{ ...registration.instruments[0]!, name: "savings.total" }],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10", "the composed name is taiknr.savings.total");
  assert.deepEqual(session.notified, []);
});

test("A2 a registration under jefferson. is refused, whatever follows the prefix", async (t) => {
  const path = documentShowing(t, [["model"], ["jefferson.custom.mine"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "jefferson.custom",
    instruments: [{ ...registration.instruments[0]!, name: "mine" }],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [
    { message: `pi-jefferson: ${path} row 2: "jefferson.custom.mine" is not a known instrument`, type: "warning" },
    { message: 'pi-jefferson: a registration claims "jefferson.custom", which belongs to Jefferson', type: "warning" },
  ]);
});

test("A3 an instruments-block entry whose instrument never registers draws no warning", async (t) => {
  const agentDir = useTempAgentDir(t);
  // Silent, whatever the entry holds and whoever the name belongs to: its settings are checked only
  // when the instrument registers (owner-rulings.md, 2026-11-16).
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": 5, "a.b.c": { format: "$x" }, "jefferson.custom.mine": [] },
    rows: [[{ instrument: "model" }]],
  });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, []);
  assert.equal(line(session), "Model: anthropic/claude-opus-4", "the document is accepted");
});

test("A3 a block-only provided name is checked provider-first", async (t) => {
  // No row places the name: only the instruments block configures it, so the check must come from
  // the watch the block's raw value takes.
  const document = configuredDocument(t, { format: "$nope" }, [[{ instrument: "model" }]]);
  const session = await document.providerFirst();
  assert.deepEqual(session.notified, [{ message: BLOCK_ONLY_PART, type: "warning" }]);
});

test("A3 a block-only provided name is checked Jefferson-first", async (t) => {
  const document = configuredDocument(t, { format: "$nope" }, [[{ instrument: "model" }]]);
  const session = await document.jeffersonFirst();
  assert.deepEqual(session.notified, [{ message: BLOCK_ONLY_PART, type: "warning" }],
    "the outcome depends on the name, never on the load order");
});

test("A3 a rejected document reports no settings fault, provider-first", async (t) => {
  const agentDir = useTempAgentDir(t);
  // Row two is refused after the block's provided name was checked, so the settings fault the check
  // found belongs to a document that never installed.
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": { format: "Spent $spent" } },
    rows: [[{ instrument: "taiknr.savings" }], [{ instrument: "model", align: "rgiht" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(session.notified.length, 1, "one notice, and it is the rejection");
  assert.match(session.notified[0]?.message ?? "", /was rejected/);
  assert.equal(session.notified.some(notified => notified.message.includes("is configured with")), false,
    "a document that never installed says nothing about its settings");
});

test("A8 no bus handler of Jefferson's raises an error, from the factory through a report", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  // pi's bus catches whatever a handler throws and prints it, so a handler that reads a binding
  // before it is initialized still runs and the suite still passes: nothing else would notice.
  const errors = t.mock.method(console, "error");
  const h = harness();
  const session = await h.start({
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.equal(line(session), "Savings: $4.10");
  assert.deepEqual(errors.mock.calls.map(call => call.arguments), [], "no bus handler raised");
});

test("A1 two providers' fields of one name are separate", () => {
  const fields = createProviderFields(() => {});
  fields.declare("taiknr", { saved: "string" });
  fields.declare("other", { saved: "number" });
  fields.report("taiknr", "saved", "$4.10");
  fields.report("other", "saved", 12);
  assert.equal(fields.view("taiknr").saved, "$4.10");
  assert.equal(fields.view("other").saved, 12);
});

test("A1 the view holds only that provider's declared fields", () => {
  const fields = createProviderFields(() => {});
  fields.declare("taiknr", { saved: "string" });
  fields.declare("other", { saved: "number", working: "boolean" });
  fields.report("other", "saved", 3);
  assert.deepEqual(Object.keys(fields.view("other")).sort(), ["saved", "working"]);
  assert.equal(fields.view("other").working, undefined, "declared and not yet reported");
  assert.equal(fields.view("taiknr").working, undefined, "another provider's field");
  assert.deepEqual(Object.keys(fields.view("taiknr")), ["saved"]);
});

test("A1 an undeclared key reads undefined", () => {
  const fields = createProviderFields(() => {});
  fields.declare("taiknr", { saved: "string" });
  assert.equal(fields.view("taiknr").spent, undefined);
  assert.equal(fields.view("taiknr").saved, undefined, "declared and unreported is unknown too");
});

test("A1 checkFields answers outside and conflict", () => {
  const fields = createProviderFields(() => {});
  fields.declare("taiknr", { saved: "string" });
  assert.equal(fields.checkFields("taiknr", undefined), undefined, "fields are optional");
  assert.equal(fields.checkFields("taiknr", { saved: "string", omitted: "number" }), undefined);
  assert.deepEqual(fields.checkFields("taiknr", { saved: "string", spent: "array" }),
    { type: "outside", field: "spent", given: "array" });
  assert.deepEqual(fields.checkFields("taiknr", { spent: 4 }), { type: "outside", field: "spent", given: 4 });
  assert.deepEqual(fields.checkFields("taiknr", { saved: "number" }),
    { type: "conflict", field: "saved", declared: "string", given: "number" });
});

test("A1 checkReport answers undeclared, wrong-type and not-finite", () => {
  const fields = createProviderFields(() => {});
  fields.declare("taiknr", { saved: "string", working: "boolean", amount: "number" });
  assert.deepEqual(fields.checkReport("taiknr", "spent", "x"), { type: "undeclared" });
  assert.deepEqual(fields.checkReport("taiknr", "saved", 5), { type: "wrong-type", declared: "string", given: 5 });
  assert.deepEqual(fields.checkReport("taiknr", "working", undefined),
    { type: "wrong-type", declared: "boolean", given: undefined });
  assert.deepEqual(fields.checkReport("taiknr", "amount", Number.NaN), { type: "not-finite" });
  assert.deepEqual(fields.checkReport("taiknr", "amount", Number.POSITIVE_INFINITY), { type: "not-finite" });
  assert.equal(fields.checkReport("taiknr", "amount", 3), undefined);
  assert.equal(fields.checkReport("taiknr", "working", false), undefined, "false is a value, not unknown");
  assert.equal(fields.checkReport("taiknr", "saved", ""), undefined, "an empty string is a value");
});

test("A1 a provider variable reads its view", () => {
  // The adapter answers the provider's own view: each call asks it again, and nothing is cached.
  const reads: ReadingsView[] = [];
  const adapted = adaptProvidedVariables("taiknr", {
    saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
  }, () => {
    const view = { saved: `$${reads.length + 1}` };
    reads.push(view);
    return view;
  }, () => {}, () => undefined);
  const readings = {} as Readings;
  assert.equal(adapted.saved?.text?.(readings), "$1");
  assert.equal(adapted.saved?.text?.(readings), "$2", "each call asks the provider's view again");
});

test("F2 a flag a provider gives no number", async (t) => {
  // A flag a provider gives no number: the adapter recognises the flag without a number, because a
  // provider may drop one and every provider's flag is covered (design D3). The document then
  // renders the two states from the field store.
  const adapted = adaptProvidedVariables(
    "ext",
    { working: { text: () => "busy" } },
    () => ({ working: true }),
    () => {},
    field => field === "working" ? "boolean" : undefined,
  );
  assert.equal(adapted.working!.isBoolean?.(), true, "a boolean field makes the variable a flag with no number");

  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { label: "", format: "$ext.working", active: "busy", inactive: "at rest" } },
    rows: [[{ instrument: "llm" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "ext",
    fields: { working: "boolean" },
    variables: { working: { text: (readings: ReadingsView) => readings.working === true ? "working" : "resting" } },
    instruments: [],
  });
  h.events.emit("jefferson:update", { extension: "ext", field: "working", value: true });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "busy");
  h.events.emit("jefferson:update", { extension: "ext", field: "working", value: false });
  assert.equal(line(session), "at rest");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("F7 the adapter answers the field's latest report, and nothing before it", () => {
  // D3's second member: `booleanValue` is the latest value the provider reported, or nothing. A
  // number field's variable answers nothing, and a composed variable carries neither member.
  const values: Record<string, FieldValue | undefined> = {};
  const adapted = adaptProvidedVariables(
    "taiknr",
    {
      recallRunning: { text: () => "deciding" },
      pct: { text: () => "60%", number: () => 60 },
      state: { composed: { select: () => "busy", values: {}, formats: { busy: "Working" } } },
    },
    () => values,
    () => {},
    field => field === "recallRunning" ? "boolean" : undefined,
  );
  assert.equal(adapted.recallRunning!.booleanValue?.(), undefined, "nothing before the first report");
  values.recallRunning = true;
  assert.equal(adapted.recallRunning!.booleanValue?.(), true);
  values.recallRunning = false;
  assert.equal(adapted.recallRunning!.booleanValue?.(), false);
  assert.equal(adapted.pct!.booleanValue?.(), undefined, "a variable that is no flag has no report");
  values.pct = 60;
  assert.equal(adapted.pct!.booleanValue?.(), undefined, "a number field is no boolean value");
  assert.equal(adapted.state!.isBoolean, undefined, "a composed variable is no flag");
  assert.equal(adapted.state!.booleanValue, undefined, "and carries no reported value either");
});

test("A1 a provided colour answers the names the theme carries and refuses the names it lacks", () => {
  // The guard pair: the binding's probe and the format's are one rule, so the names a colour may be
  // are the theme's own, asked of the theme the render is handed (design D3, D13).
  const faults: Fault[] = [];
  const adapt = (token: string): InternalVariable => adaptProvidedVariables("taiknr", {
    saved: { text: () => "$4.10", foreground: () => token },
  }, () => ({}), fault => faults.push(fault), () => undefined).saved!;

  const carried = adapt("invented");
  assert.equal(carried.foreground?.("$4.10", fakeTheme({ invented: "\x1b[35m" })), "invented");
  assert.deepEqual(faults, [], "a name the theme carries draws no fault");

  const lacking = adapt("bashMode");
  assert.equal(lacking.foreground?.("$4.10", fakeTheme()), undefined, "no colour is not an unknown datum");
  assert.deepEqual(faults, [{
    scope: "variable:taiknr.saved",
    kind: "bad-colour",
    part: 'taiknr\'s variable saved\'s foreground named "bashMode", which the theme does not have',
  }]);
});

test("A1 a default label that is not a string is refused", () => {
  const declaration = { ...registration.instruments[0]!, defaultLabel: 4 } as unknown as ProvidedDeclaration;
  assert.deepEqual(adaptProvidedDeclaration("taiknr.savings", declaration), { refused: "label-not-string" });
});

test("A57 a throw that escapes while the state is chosen costs one entry", async (t) => {
  // The adapter's guard covers the provider's call and not the value it returned, so reading a
  // `then` getter throws past it. The state choice is inside the wrapper, so the throw costs that
  // entry and one fault, and the row renders (design DEC-9; instrument-registration, "A state is
  // chosen inside a provided instrument's boundary").
  const escape = { get then(): never { throw new Error("provider"); } };
  const session = await registeredRow(t, {
    extension: "taiknr",
    variables: { saved: { text: () => "x", number: () => escape as unknown as number } },
    instruments: [{ name: "usage", defaultFormat: "$bar(taiknr.saved)" }],
  }, [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  const drawn = line(session);
  assert.ok(drawn.startsWith("Model: anthropic/claude-opus-4"), drawn);
  assert.equal(drawn.includes("█"), false, "the entry renders nothing in the top-level geometry");
  await settle();
  assert.deepEqual(session.notified, [{
    message: "pi-jefferson: an instrument naming taiknr's variables failed to render",
    type: "warning",
  }]);
});

/**
 * The keys a provider may opt in to, as Jefferson offers them and as the contract types them: one set.
 * `tsconfig.json` includes every test source and CI runs `pnpm typecheck`, so widening either list
 * alone fails here, at the moment one list changes (design D9).
 */
type Offered = Exclude<(typeof OFFERED_OPTIONS)[number], (typeof FOUNDATIONAL_OPTIONS)[number]>;
type Declared = NonNullable<ProvidedDeclaration["options"]>[number];
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const tied: Same<Offered, Declared> = true;
void tied;

/** A bar-carrying registration, opting into exactly the options given. */
function usageProvider(
  options: ReadonlyArray<Declared> = [],
  bar: (readings: ReadingsView) => number | null | undefined = () => 50,
): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        number: bar,
      },
    },
    instruments: [{
      name: "usage",
      defaultFormat: "$taiknr.saved $bar(taiknr.saved)",
      ...(options.length === 0 ? {} : { options }),
    }],
  };
}

/** A document configuring the bar-carrying `taiknr.usage`, and the two orders a provider may post in. */
function usageDocument(
  t: { after(fn: () => void): void }, settings: unknown, payload: Registration<"taiknr">,
  reports: ReadonlyArray<{ extension: string; field: string; value: string | number | boolean }> = [saved("$4.10")],
): { providerFirst: () => Promise<FakeSession>; jeffersonFirst: () => Promise<FakeSession> } {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.usage": settings },
    rows: [[{ instrument: "model" }, { instrument: "taiknr.usage" }]],
  });
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  const send = (h: Harness): void => {
    h.events.emit("jefferson:registration", payload);
    for (const report of reports) h.events.emit("jefferson:update", report);
  };
  return {
    providerFirst: async () => { const h = harness(); send(h); return h.start(options); },
    jeffersonFirst: async () => { const h = harness(); return h.start({ ...options, afterSessionStart: () => send(h) }); },
  };
}

/** One provided name read straight through the configuration reader: what it reported, kinds included. */
function providedReported(
  t: { after(fn: () => void): void }, payload: Registration<"taiknr">, settings: unknown,
): Fault[] {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { instruments: { "taiknr.usage": settings }, rows: [[{ instrument: "taiknr.usage" }]] });
  const { source, registry, reported } = configurationSource({
    agentPath: join(agentDir, "pi-jefferson.json"), projectPath: join(agentDir, "missing.json"),
    projectTrusted: false, theme: fakeTheme(),
  });
  const adapted = adaptProvidedDeclaration(
    "taiknr.usage", payload.instruments[0] as unknown as ProvidedDeclaration,
  );
  assert.ok(!("refused" in adapted), "the declaration is accepted");
  registry.accept("taiknr", adaptProvidedVariables(
    "taiknr", payload.variables ?? {}, () => ({}) as ReadingsView, () => {}, () => undefined,
  ), [adapted]);
  readConfiguration(source);
  return reported;
}

test("A37 a provided instrument's threshold fill colours its bar from that percentage", async (t) => {
  const theme = fakeTheme();
  const settings = { label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 50, fill: { fg: "error" } }] };
  const above = await usageDocument(t, settings, usageProvider(["thresholds", "fill"], () => 60)).providerFirst();
  assert.ok(line(above).includes("$4.10"), line(above));
  assert.ok(rawLine(above).includes(theme.getFgAnsi("error")), "from 50 the threshold's fill colours the bar");
  const below = await usageDocument(t, settings, usageProvider(["thresholds", "fill"], () => 40)).providerFirst();
  assert.equal(rawLine(below).includes(theme.getFgAnsi("error")), false, "below 50 nothing colours the fill");
  await settle();
  assert.deepEqual([...above.notified, ...below.notified], []);
});

test("A38 a provider that names thresholds alone applies a label and no default colour", async (t) => {
  const theme = fakeTheme();
  const session = await usageDocument(t, { label: "S:", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 50, label: "hot" }] },
    usageProvider(["thresholds"], () => 75)).providerFirst();
  assert.ok(line(session).includes("hot $4.10"), line(session));
  assert.equal(rawLine(session).includes(theme.getFgAnsi("warning")), false,
    "a configured list replaces the defaults whole, whether or not the provider names fill");
  // A bar below zero draws as 0, which is below a threshold at 50: the top level renders and its own
  // label stands (design D7; A18's outcome).
  const negative = await usageDocument(t,
    { label: "S:", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 50, label: "hot" }] },
    usageProvider(["thresholds"], () => -1)).providerFirst();
  assert.match(line(negative), /S: \$4\.10 ░+$/, line(negative));
  assert.equal(line(negative).includes("hot"), false, "a negative reading draws as 0, below the threshold at 50");
});

test("A39 a provider that names fill alone takes it below the defaults", async (t) => {
  const theme = fakeTheme();
  const settings = { label: "", format: "$taiknr.saved $bar(taiknr.saved)", fill: { fg: "accent" } };
  const below = await usageDocument(t, settings, usageProvider(["fill"], () => 50)).providerFirst();
  assert.ok(rawLine(below).includes(theme.getFgAnsi("accent")), "below 70 the top-level fill colours the bar");
  const at75 = await usageDocument(t, settings, usageProvider(["fill"], () => 75)).providerFirst();
  assert.ok(rawLine(at75).includes(theme.getFgAnsi("warning")), "the defaults colour it from 70");
});

test("A41 a fault under a provided name refuses only that instrument, in every kind", async (t) => {
  const cases: Array<[unknown, string]> = [
    [{ thresholds: [{ activeAt: 70.5 }] },
      '"taiknr.usage", thresholds 1: has an activeAt that is not a whole number at or above 0; it renders blank'],
    [{ thresholds: {} },
      '"taiknr.usage" is configured with thresholds that is not a list; it renders blank'],
    [{ thresholds: [70] }, '"taiknr.usage", thresholds 1: is not an object; it renders blank'],
    [{ thresholds: [{ activeAt: 70 }, { activeAt: 70 }] },
      '"taiknr.usage", thresholds 2: repeats the threshold at 70; it renders blank'],
    [{ thresholds: [{ activeAt: 110 }, { activeAt: 110 }] },
      '"taiknr.usage", thresholds 2: repeats the threshold at 110; it renders blank'],
  ];
  for (const [settings, part] of cases) {
    const session = await usageDocument(t, settings, usageProvider(["thresholds", "fill"])).providerFirst();
    assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), `${part}: the sibling renders`);
    await settle();
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], part);
  }
});

test("A41 a malformed threshold's kind is the reader's own, through the provided path", (t) => {
  for (const [settings, kind] of [
    [{ thresholds: {} }, "settings-thresholds"],
    [{ thresholds: [70] }, "settings-threshold"],
    [{ thresholds: [{ activeAt: 70.5 }] }, "settings-threshold-active-at"],
    [{ thresholds: [{ activeAt: 70 }, { activeAt: 70 }] }, "settings-threshold-duplicate"],
  ] as const) {
    const reported = providedReported(t, usageProvider(["thresholds", "fill"]), settings);
    assert.equal(reported.length, 1, JSON.stringify(settings));
    assert.equal(reported[0]?.kind, kind);
  }
});

test("A42 five thresholds warn once for the session, in either order", async (t) => {
  const settings = { label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [10, 20, 30, 40, 50].map(activeAt => ({ activeAt })) };
  const payload = usageProvider(["thresholds", "fill"], () => 60);
  const document = usageDocument(t, settings, payload);
  const provider = await document.providerFirst();
  provider.lines(80);
  provider.lines(80);
  await settle();
  const expected = [{
    message: 'pi-jefferson: "taiknr.usage" defines 5 thresholds, more than the maximum of 4; those beyond the 4 lowest are ignored',
    type: "warning",
  }];
  assert.deepEqual(provider.notified, expected, "one sentence, once, for repeated renders");
  const jefferson = await document.jeffersonFirst();
  jefferson.lines(80);
  await settle();
  assert.deepEqual(jefferson.notified, expected, "the same sentence whichever side of the read the registration lands");
});

test("A45 a bar is never read where no state can change what renders, and the defaults reach one that is", async (t) => {
  const theme = fakeTheme();
  // A pin: a declaration with no opt-in, a format naming no `$bar`, and a bar that would throw.
  const silent = await usageDocument(t, { label: "S:", format: "$taiknr.saved" },
    usageProvider([], () => { throw new Error("provider"); })).providerFirst();
  assert.ok(line(silent).endsWith("S: $4.10"), line(silent));
  await settle();
  assert.deepEqual(silent.notified, [], "the bar is never read");
  // The defaults are the list in force for a provider that wrote none.
  const defaulted = await usageDocument(t, { label: "S:", format: "$taiknr.saved $bar(taiknr.saved)" },
    usageProvider(["thresholds"], () => 70)).providerFirst();
  assert.ok(rawLine(defaulted).includes(theme.getFgAnsi("warning")), "at exactly 70 the defaults colour the fill");
});

test("A46 a threshold takes only the keys its declaration lists, and a refused key names itself", async (t) => {
  const inThreshold = await usageDocument(t, { label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 50, fill: { fg: "accent" } }] },
    usageProvider(["thresholds"])).providerFirst();
  await settle();
  assert.equal(inThreshold.notified.length, 1, "one warning for the only refused instrument");
  const refusal = inThreshold.notified[0]?.message ?? "";
  assert.ok(refusal.includes("thresholds 1:"), refusal);
  assert.ok(refusal.includes('"fill"'), refusal);
  // A pin: a provider that names neither option has its written `fill` refused alone.
  const neither = await usageDocument(t, { label: "", format: "$taiknr.saved $bar(taiknr.saved)", fill: { fg: "accent" } },
    usageProvider([])).providerFirst();
  await settle();
  assert.deepEqual(neither.notified, [{
    message: 'pi-jefferson: "taiknr.usage" is configured with "fill", which the instrument does not declare; it renders blank',
    type: "warning",
  }]);
});

test("A47 a threshold the reader drops is still checked, and its refusal silences the count", async (t) => {
  const thresholds: Array<Record<string, unknown>> = [10, 20, 30, 40].map(activeAt => ({ activeAt }));
  thresholds.push({ activeAt: 101, fill: { fg: "nope" } });
  const settings = { label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds };
  const payload = usageProvider(["thresholds", "fill"]);
  const document = usageDocument(t, settings, payload);
  for (const order of ["providerFirst", "jeffersonFirst"] as const) {
    const session = await document[order]();
    assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), `${order}: the sibling renders`);
    await settle();
    assert.deepEqual(session.notified, [{
      message: 'pi-jefferson: "taiknr.usage", thresholds 5: is configured with a fill Jefferson cannot use; it renders blank',
      type: "warning",
    }], order);
  }
  const reported = providedReported(t, payload, settings);
  assert.deepEqual(reported.map(fault => fault.kind), ["settings-fill"], "the refusal alone, no count");
});

test("A53 a provided bar nobody opted in for still gets the defaults", async (t) => {
  const theme = fakeTheme();
  const payload = usageProvider([], () => 70);
  const session = await usageDocument(t, {}, payload, [saved("$4.10")]).providerFirst();
  assert.ok(rawLine(session).includes(theme.getFgAnsi("warning")), "at exactly 70 the defaults colour the fill");
  const below = await usageDocument(t, {}, usageProvider([], () => 69), [saved("$4.10")]).providerFirst();
  assert.equal(rawLine(below).includes(theme.getFgAnsi("warning")), false, "at 69 they do not");
});

test("A54 a threshold's format that does not parse refuses only its instrument", async (t) => {
  const settings = { label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 50, format: "$nope" }] };
  const session = await usageDocument(t, settings, usageProvider(["thresholds"]), [saved("$4.10")]).providerFirst();
  assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), "the sibling renders");
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr.usage", thresholds 1: format names a variable Jefferson does not provide: "$nope"; it renders blank',
    type: "warning",
  }]);
  const reported = providedReported(t, usageProvider(["thresholds"]), settings);
  assert.deepEqual(reported.map(fault => fault.kind), ["settings-parse"]);
});

test("A59 a threshold's format decides whether a provided instrument fills", async (t) => {
  // The top level draws the bar, so the list is one the document may write; at 60 the state in force
  // is the threshold's, whose own format names no bar, so that state does not fill.
  const settings = {
    format: "$taiknr.saved $bar(taiknr.saved)",
    thresholds: [{ activeAt: 50, label: "hot", format: "$taiknr.saved" }],
  };
  const session = await usageDocument(t, settings, usageProvider(["thresholds"], () => 60)).providerFirst();
  assert.ok(line(session).endsWith("hot $4.10"), line(session));
  assert.equal(stripTerminalSequences(rawLine(session)).includes("█"), false, "the state's format names no bar");
  assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), "the sibling renders");
});

/** A registration whose one instrument carries no bar at all. */
function barlessProvider(options: readonly string[]): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined } },
    instruments: [{
      name: "usage",
      defaultFormat: "$taiknr.saved",
      ...(options.length === 0 ? {} : { options: options as ReadonlyArray<"thresholds" | "fill"> }),
    }],
  };
}

test("A40 a registration naming an option without a bar is accepted", async (t) => {
  // The keys follow the parse, never a declaration member: an instrument that draws no bar is still
  // accepted naming `thresholds` and `fill`, and the document is what would refuse them (design D8).
  for (const options of [["thresholds"], ["fill"]]) {
    documentShowing(t, [["taiknr.usage"]]);
    const h = harness();
    h.events.emit("jefferson:registration", barlessProvider(options));
    h.events.emit("jefferson:update", saved("$4.10"));
    const session = await h.start();
    assert.equal(line(session), "$4.10", `${options}: the instrument's text renders`);
    await settle();
    assert.deepEqual(session.notified, [], JSON.stringify(options));
  }
});

test("A40 the first offending option decides, and each refusal names it", async (t) => {
  const cases: Array<[string[], string]> = [
    [["seconds", "thresholds"], '"taiknr.usage" declares the option "seconds", which Jefferson does not implement'],
    [["thresholds", "seconds"], '"taiknr.usage" declares the option "seconds", which Jefferson does not implement'],
  ];
  for (const [options, part] of cases) {
    documentShowing(t, [["taiknr.usage"]]);
    const h = harness();
    h.events.emit("jefferson:registration", barlessProvider(options));
    const session = await h.start();
    assert.equal(line(session), placeholder(), `${part}: the row renders the placeholder`);
    await settle();
    assert.ok(session.notified.some(notified => notified.message === `pi-jefferson: ${part}`), JSON.stringify(options));
  }
});

test("A46 a provided declaration without a bar refuses a thresholds list, beside a sibling", async (t) => {
  const session = await usageDocument(t, { thresholds: [] }, barlessProvider([])).providerFirst();
  assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), "the sibling renders");
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr.usage" is configured with "thresholds", which the instrument does not declare; it renders blank',
    type: "warning",
  }]);
});

test("A43 one reading a sample, through a provided instrument placed twice in a row and once in another", async (t) => {
  let reads = 0;
  const payload = usageProvider(["thresholds"], () => (++reads === 1 ? 69 : 71));
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    rows: [
      [{ instrument: "taiknr.usage" }, { instrument: "taiknr.usage" }],
      [{ instrument: "taiknr.usage" }],
    ],
    instruments: {
      "taiknr.usage": {
        label: "", format: "$taiknr.saved $bar(taiknr.saved)", thresholds: [{ activeAt: 70, label: "hot" }],
      },
    },
  });
  const h = harness();
  h.events.emit("jefferson:registration", payload);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  const drawn = session.lines(80);
  assert.equal(drawn.length, 3, "two rows and the empty line between them");
  assert.equal(drawn.some(one => one.includes("hot")), false, "no placement shows the first reading's state");
  assert.equal(reads, 1, "the bar is read once per sample");
  session.lines(80);
  assert.equal(reads, 2, "the next render reads again");
});

test("A44 a state chosen inside a provided instrument's boundary keeps the top level's geometry", async (t) => {
  const cases: Array<[string, string, (drawn: string) => boolean, string]> = [
    ["$taiknr.saved", "$taiknr.saved $bar(taiknr.saved)", drawn => drawn.startsWith("Model: anthropic/claude-opus-4"),
      "no placement takes the spare columns when the state adds the bar"],
    ["$taiknr.saved $bar(taiknr.saved)", "$taiknr.saved", drawn => drawn.endsWith("Model: anthropic/claude-opus-4"),
      "every placement still takes them when the state drops it"],
  ];
  for (const [format, stateFormat, holds, label] of cases) {
    const escape = { get then(): never { throw new Error("provider"); } };
    let reads = 0;
    const payload = usageProvider(["thresholds"], () => { reads++; return escape as unknown as number; });
    const agentDir = useTempAgentDir(t);
    writeAgentDocument(agentDir, {
      rows: [[{ instrument: "taiknr.usage" }, { instrument: "taiknr.usage" }, { instrument: "model" }], [{ instrument: "taiknr.usage" }]],
      instruments: { "taiknr.usage": { label: "", format, thresholds: [{ activeAt: 50, format: stateFormat }] } },
    });
    const h = harness();
    h.events.emit("jefferson:registration", payload);
    h.events.emit("jefferson:update", saved("$4.10"));
    const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
    const [first = ""] = session.lines(80);
    assert.ok(holds(stripTerminalSequences(first)), `${label}: ${stripTerminalSequences(first)}`);
    assert.equal(reads, 1, `${label}: one reading for the sample`);
    assert.equal(stripTerminalSequences(first).includes("$4.10"), false, `${label}: every placement renders nothing`);
    await settle();
    assert.deepEqual(session.notified, [{
      message: "pi-jefferson: an instrument naming taiknr's variables failed to render",
      type: "warning",
    }], label);
  }
});

test("A52 a faulting bar counts as 0, so a state at 0 renders where its format allows", async (t) => {
  const settings = {
    label: "", format: "$taiknr.saved $bar(taiknr.saved)",
    thresholds: [
      { activeAt: 0, format: "$taiknr.saved" },
      { activeAt: 50, format: "$taiknr.saved $bar(taiknr.saved)" },
    ],
  };
  for (const [bar, part] of [
    [() => "50", "taiknr's variable saved's number returned a string, where a finite number or null is declared"],
    [() => { throw new Error("provider"); }, "taiknr's variable saved's number threw"],
  ] as const) {
    const session = await usageDocument(t, settings, usageProvider(["thresholds"], bar as () => number)).providerFirst();
    assert.ok(line(session).endsWith("$4.10"), `${part}: ${line(session)}`);
    assert.ok(line(session).startsWith("Model: anthropic/claude-opus-4"), "the sibling renders");
    await settle();
    assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${part}`, type: "warning" }], part);
  }
});

// ---- The registration's retired members (task 2.4) -----------------------------------------------

/** The five members a declaration carried before this change, in the order a refusal names them. */
const RETIRED_MEMBERS = ["variables", "variableForms", "variableFg", "composed", "bar"] as const;

test("A retired member", async () => {
  // One member per case, and the sentence names the member and the instrument and no format: the
  // cause is the declaration's shape, not the format it wrote (design D15).
  for (const member of RETIRED_MEMBERS) {
    const events = createEventBus();
    const registry = createRegistry();
    const ledger = createFaultLedger();
    const seen: string[] = [];
    ledger.open(message => seen.push(message));
    createRegistrationListener({
      events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
    }).receiveTheme(fakeTheme());
    events.emit("jefferson:registration", {
      extension: "taiknr",
      variables: registration.variables,
      instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved", [member]: {} }],
    });
    await settle();
    assert.equal(registry.instrument("taiknr.savings"), undefined, `${member}: nothing registered`);
    assert.deepEqual(seen, [
      `pi-jefferson: "taiknr.savings" carries ${member}, which a declaration no longer has`,
    ], `${member}: one warning, naming the member`);
  }
  // Two retired members at once: the first in the list decides, so the sentence is stable.
  const events = createEventBus();
  const registry = createRegistry();
  const ledger = createFaultLedger();
  const seen: string[] = [];
  ledger.open(message => seen.push(message));
  createRegistrationListener({
    events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
  }).receiveTheme(fakeTheme());
  events.emit("jefferson:registration", {
    extension: "taiknr",
    instruments: [{ name: "savings", defaultFormat: "Savings", bar: () => 1, composed: {} }],
  });
  await settle();
  assert.deepEqual(seen, ['pi-jefferson: "taiknr.savings" carries composed, which a declaration no longer has'],
    "the first retired member the list names decides");
});

test("A retired member in a later registration", async (t) => {
  // taiknr's first registration is accepted, so its instrument keeps rendering; the second carries
  // `bar` and is refused whole (design D15).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");

  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    instruments: [{ name: "later", defaultFormat: "$taiknr.saved", bar: () => 5 }],
  });
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr.later" carries bar, which a declaration no longer has',
    type: "warning",
  }]);
  assert.equal(line(session), "Savings: $4.10", "the first instrument still renders");
});

test("S9b A declaration that carries variables", async (t) => {
  // Taiknr's own shape before its move: a declaration carrying its variables and spelling its own
  // name bare. The sentence names the member and no format, because the member is the cause.
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { savings: "string" },
    instruments: [{
      name: "savings",
      variables: { savings: (readings: ReadingsView) => String(readings.savings ?? "") },
      defaultFormat: "$savings",
    }],
  });
  const session = await h.start();
  await settle();
  // The row's own warning comes first, and the refusal after it.
  assert.deepEqual(session.notified.at(-1), {
    message: 'pi-jefferson: "taiknr.savings" carries variables, which a declaration no longer has',
    type: "warning",
  });
  assert.equal(line(session), placeholder(), "the refused registration registered nothing");
});

test("A registration in the old shape", async (t) => {
  // Two declarations, the second also carrying `bar`: one warning, naming the first declaration and
  // `variables`, and naming no format (design D15).
  documentShowing(t, [["taiknr.savings"], ["taiknr.other"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { contextInTurn: "number" },
    instruments: [
      {
        name: "savings",
        variables: { contextInTurn: (readings: ReadingsView) => String(readings.contextInTurn ?? "") },
        defaultFormat: "$contextInTurn $bar",
      },
      {
        name: "other",
        variables: { contextInTurn: () => "1" },
        defaultFormat: "$contextInTurn",
        bar: () => 50,
      },
    ],
  });
  const session = await h.start();
  await settle();
  const warnings = session.notified.filter(notified => notified.message.includes("carries"));
  assert.deepEqual(warnings, [{
    message: 'pi-jefferson: "taiknr.savings" carries variables, which a declaration no longer has',
    type: "warning",
  }], "one warning, for the first declaration's first retired member");
  assert.equal(session.notified.some(notified => notified.message.includes("default format")), false,
    "the sentence names no format");
});

test("a provider's shownUntil is ignored and its registration accepted", async (t) => {
  // `shownUntil` was never a member of the published contract, so it is a key Jefferson never knew:
  // ignored, and the registration accepted (design D15; M15).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    ...registration,
    instruments: [{ ...registration.instruments[0]!, shownUntil: () => 0 }],
  });
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("formats without a composed variable", async (t) => {
  // A registration-level set leaves every declaration without a `composed` member, so `formats` is
  // an option like any other: accepted, and the instrument renders its own variable (design D8).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "$taiknr.saved", options: ["formats"] }],
  });
  const session = await h.start();
  assert.equal(line(session), "$4.10");
  await settle();
  assert.deepEqual(session.notified, []);
});

// ---- The registry's one set per extension (task 2.6) ---------------------------------------------

test("S9e the registry keeps one set per extension and answers every name through it", () => {
  const registry = createRegistry();
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  registry.accept("taiknr", undefined, []);
  const answer = registry.variable("taiknr.saved");
  assert.equal(answer.kind, "known", "the first set answers after a later registration carrying none");
  assert.equal(answer.kind === "known" ? answer.variable.text?.({} as Readings) : undefined, "$4.10");
  assert.deepEqual(registry.variable("taiknr.nope"), { kind: "unknown" }, "an absent name in a registered namespace");
  assert.deepEqual(registry.variable("other.saved"), { kind: "pending", namespace: "other" }, "an unregistered namespace");
});

test("the registry answers own keys only, and a bare name is Jefferson's alone", () => {
  // Every step asks for an own key, so a name that happens to be an `Object.prototype` member is no
  // name at all, and `jefferson.model` is no spelling of Jefferson's own (design D9).
  const registry = createRegistry();
  registry.accept("jefferson", { model: { text: () => "m" } }, []);
  registry.accept("taiknr", { saved: { text: () => "s" } }, []);
  for (const name of ["constructor", "toString", "taiknr.constructor", "taiknr.__proto__"]) {
    assert.deepEqual(registry.variable(name), { kind: "unknown" }, name);
  }
  assert.deepEqual(registry.variable("constructor.x"), { kind: "pending", namespace: "constructor" });
  assert.deepEqual(registry.variable("jefferson.model"), { kind: "unknown" }, "a bare name is the only spelling of Jefferson's own");
  assert.equal(registry.variable("model").kind, "known");
});

test("accept commits the mark, the set and the declarations before any watch runs", () => {
  // A watch reads the namespace and the instrument it was held for: both must already be in place,
  // or a held instrument would check a format whose variables do not exist yet (design D9).
  const registry = createRegistry();
  const seen: string[] = [];
  registry.watchExtension("taiknr", () => { seen.push(`extension:${registry.variable("taiknr.saved").kind}`); });
  registry.watch("taiknr.savings", declaration => { seen.push(`name:${declaration.name}`); });
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [
    { name: "taiknr.savings", defaultFormat: "$taiknr.saved", options: [] },
  ]);
  assert.deepEqual(seen, ["name:taiknr.savings", "extension:known"]);
});

test("clearProvided drops each provider's set with its mark and keeps Jefferson's", () => {
  const registry = createRegistry();
  registry.accept("jefferson", { model: { text: () => "m" } }, []);
  registry.accept("taiknr", { saved: { text: () => "s" } }, []);
  registry.clearProvided();
  assert.equal(registry.hasRegistration("taiknr"), false);
  assert.deepEqual(registry.variable("taiknr.saved"), { kind: "pending", namespace: "taiknr" },
    "the set went with the mark, so a new session's registration carries its own again");
  assert.equal(registry.variable("model").kind, "known", "Jefferson's set survives every shutdown");
  assert.equal(registry.hasRegistration("jefferson"), true);
});

test("the registry lists every set it holds, in the order the extensions registered", () => {
  // The one read `/jefferson` prints from: one table per namespace, and the order a reader expects is
  // the order the extensions registered (design D21).
  const registry = createRegistry();
  registry.accept("jefferson", { model: { text: () => "m" } }, []);
  registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  registry.accept("other", undefined, []);
  assert.deepEqual(registry.variableSets().map(set => set.extension), ["jefferson", "taiknr", "other"]);
  assert.deepEqual(Object.keys(registry.variableSets()[1]?.variables ?? {}), ["saved"]);
  assert.deepEqual(registry.variableSets()[2]?.variables, {}, "a registration carrying no variables fixes an empty set");
  registry.clearProvided();
  assert.deepEqual(registry.variableSets().map(set => set.extension), ["jefferson"], "a provider's set goes with its mark");
});

// ---- The listener's tolerance and the arrival's copy (task 2.7) ----------------------------------

test("S9d A change made after registering", async (t) => {
  // Two halves, both about the copy made at arrival: the provider mutates what it posted, and the
  // set the registry holds is the one it posted, unchanged (design D15; the spec's "A held message
  // is judged as it was posted").
  documentShowing(t, [["model", "taiknr.savings"]]);
  const payload: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
        foreground: () => "accent",
      },
    },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
  const h = harness();
  h.events.emit("jefferson:registration", payload);
  h.events.emit("jefferson:update", saved("$4.10"));
  // The mutation reaches into the variable the registration posted, where a by-reference copy of the
  // variable would see it and record a `wrong-type` fault the accepted copy never reports.
  (payload.variables!.saved as { foreground: unknown }).foreground = 5;
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "Model: anthropic/claude-opus-4 Savings: $4.10");
  await settle();
  assert.deepEqual(session.notified, [], "the value it was posted with still answers");

  // The listener wired directly, held until a theme arrives: a variable added after the post is not
  // one Jefferson holds.
  const events = createEventBus();
  const registry = createRegistry();
  const listener = createRegistrationListener({
    events, registry, faults: createFaultLedger(), fields: createProviderFields(() => {}), repaint: () => {},
    own: SHIPPED,
  });
  const posted: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  };
  events.emit("jefferson:registration", posted);
  (posted.variables as Record<string, unknown>).extra = { text: () => "x" };
  listener.receiveTheme(fakeTheme());
  assert.deepEqual(registry.variable("taiknr.extra"), { kind: "unknown" }, "the addition never reached the set");
  assert.equal(registry.variable("taiknr.saved").kind, "known");
});

test("S9c A second registration that carries variables", async (t) => {
  // An extension's variables come once, with its first accepted registration this session (design D9).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start();
  assert.equal(line(session), "Savings: $4.10");

  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { saved: { text: () => "late" } },
    instruments: [{ name: "later", defaultFormat: "$taiknr.saved" }],
  });
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: "taiknr"\'s variables come only with its first registration this session',
    type: "warning",
  }]);
  assert.equal(line(session), "Savings: $4.10", "and the held set still answers");
});

test("Variables after a first registration without them", async (t) => {
  // A first registration without a set fixes an empty one, so a later one carrying variables is
  // refused: the set an extension declares is the set it declared first (design D9).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", { extension: "taiknr", fields: { saved: "string" }, instruments: [] });
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "Savings: $taiknr.saved" }],
  });
  const session = await h.start();
  await settle();
  // The row names an instrument the refused registration never supplied, so it warns that too.
  assert.deepEqual(session.notified.at(-1), {
    message: 'pi-jefferson: "taiknr"\'s variables come only with its first registration this session',
    type: "warning",
  });
  assert.equal(line(session), placeholder(), "the refused registration registered nothing");
});

test("Variables in a new session", async (t) => {
  // A shutdown drops every provider's set with its mark, so the next session's registration carries
  // its variables again and is accepted (design D9).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$4.10"));
  assert.equal(line(await h.start()), "Savings: $4.10");

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  h.events.emit("jefferson:registration", registration);
  h.events.emit("jefferson:update", saved("$9.99"));
  const second = await h.start();
  assert.equal(line(second), "Savings: $9.99", "the new session's set is the one it posted");
  await settle();
  assert.deepEqual(second.notified, []);
});

// ---- Jefferson's payload (task 2.8) ---------------------------------------------------------------

test("A8 startup posts Jefferson's payload, the shared set beside the declarations", async (t) => {
  useTempAgentDir(t);
  const posted: Array<{ extension: string; variables: Record<string, InternalVariable>; instruments: readonly InstrumentDeclaration[] }> = [];
  const h = harness({
    beforeFactory: events => void events.on("jefferson:registration", (payload: unknown) => {
      posted.push(payload as (typeof posted)[number]);
    }),
  });
  await h.start();
  assert.equal(posted.length, 1, "exactly one post, made by the factory");
  const [payload] = posted;
  assert.equal(payload?.extension, "jefferson");
  const names = [
    "model", "provider", "thinking",
    "contextTokens", "contextWindow", "contextPercent", "compactionLimit", "compactions",
    "totalMessages", "userMessages", "assistantMessages", "toolCalls", "toolResults",
    "inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens", "totalTokens",
    "turnInputTokens", "turnOutputTokens", "turnCacheReadTokens", "turnCacheWriteTokens", "turnTotalTokens",
    "promptTokens", "cachedPercent", "uncachedTokens",
    "cost", "rebilledCost", "rebilledTokens", "cacheMisses",
    "sessionName", "path", "branch", "status", "notice",
  ];
  assert.deepEqual(Object.keys(payload!.variables).sort(), [...names].sort(),
    "every name a statusline requirement gives the shared set");
  assert.deepEqual(payload!.instruments.map(declaration => declaration.name), SHIPPED.instruments.map(one => one.name));
  const numbered = [
    "contextTokens", "contextWindow", "contextPercent", "compactionLimit", "compactions",
    "totalMessages", "userMessages", "assistantMessages", "toolCalls", "toolResults",
    "inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens", "totalTokens",
    "turnInputTokens", "turnOutputTokens", "turnCacheReadTokens", "turnCacheWriteTokens", "turnTotalTokens",
    "promptTokens", "cachedPercent", "uncachedTokens",
    "cost", "rebilledCost", "rebilledTokens", "cacheMisses",
  ];
  assert.deepEqual(
    Object.keys(payload!.variables).filter(name => typeof payload!.variables[name]?.number === "function").sort(),
    [...numbered].sort(),
    "the names whose own requirement gives them a number, and no others",
  );
});

// ---- The binding's seam and the provider's fault (task 2.9) ---------------------------------------

test("S9a A format naming a registered variable", async (t) => {
  // The declaration's default format spells its own variable in its namespace, and the registration
  // carries that variable once: the row renders the text the variable hands out (design D4, D9).
  const session = await registeredRow(t, registration, [{ instrument: "taiknr.savings" }], [saved("$4.10")]);
  assert.equal(line(session), "Savings: $4.10");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A numeric reading that returns null", async (t) => {
  // A returned `null` and a returned `undefined` are one answer: there is no number, so the bar draws
  // 0 and the text stays, and neither records a fault. Only a throw, or a variable with no `number`
  // member beside a text the store does not hold, is unknown (design D7).
  const payload = (number: () => number | null | undefined): Registration<"taiknr"> => ({
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: () => "x", number } },
    instruments: [{ name: "usage", defaultFormat: "Used: $taiknr.saved $bar(taiknr.saved)" }],
  });
  const drawn = await registeredRow(t, payload(() => null), [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.match(line(drawn), /Used: x ░+$/, line(drawn));
  await settle();
  assert.deepEqual(drawn.notified, []);

  const alsoNull = await registeredRow(t, payload(() => undefined), [{ instrument: "model" }, { instrument: "taiknr.usage" }]);
  assert.match(line(alsoNull), /Used: x ░+$/, "a returned undefined is no number too");
  await settle();
  assert.deepEqual(alsoNull.notified, []);
});

test("Two instruments and one throwing variable", async (t) => {
  // One variable, two instruments, one fault: the ledger holds exactly one entry, because the fault
  // belongs to the variable and not to what names it (design D13).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      thinking: { label: "", format: "$thinking $taiknr.saved" },
      model: { label: "", format: "$taiknr.saved" },
    },
    rows: [[{ instrument: "thinking" }], [{ instrument: "model" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { saved: { text: () => { throw new Error("provider threw"); } } },
    instruments: [{ name: "spare", defaultFormat: "Spare" }],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "", "both instruments render nothing");
  assert.equal(line(session, 80).includes("claude-opus-4"), false);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: taiknr's variable saved threw", type: "warning" },
  ], "one entry, not one per instrument");
});

test("Two instruments and one throwing select", async (t) => {
  // A composed variable's `select` belongs to the variable too, and the sentence names it (design D13).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      thinking: { label: "", format: "$thinking $taiknr.state" },
      model: { label: "", format: "$taiknr.state" },
    },
    rows: [[{ instrument: "thinking" }], [{ instrument: "model" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: {
      state: {
        composed: {
          select: () => { throw new Error("provider threw"); },
          values: { secs: () => "12" },
          formats: { busy: "Busy $secs" },
        },
      },
    },
    instruments: [{ name: "spare", defaultFormat: "Spare" }],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "", "both instruments render nothing");
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: taiknr's variable state's select threw", type: "warning" },
  ], "one entry, not one per instrument");
});

test("A provided bar, form, colour and composed format", async (t) => {
  // A registration's set carries every member a variable may have, and each reaches the fields the
  // binding hands out: the number a bar draws, a named form, a colour, and a composed set's text.
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }], [{ instrument: "taiknr.status" }]] });
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: {
      saved: { text: () => "$4.10", forms: { short: () => "$4" }, foreground: () => "accent" },
      pct: { text: () => "50%", number: () => 50 },
      state: { composed: { select: () => "busy", values: { secs: () => "12" }, formats: { busy: "Busy $secs" } } },
    },
    instruments: [
      { name: "savings", defaultFormat: "$taiknr.saved|short $bar(taiknr.pct)" },
      { name: "status", defaultFormat: "$taiknr.state" },
    ],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const drawn = stripTerminalSequences(line(session));
  assert.match(drawn, /Model: anthropic\/claude-opus-4\$4 █+░*$/, drawn);
  assert.ok(rawLine(session).includes(fakeTheme().style("$4", { fg: "accent" })), "the colour the variable declares");
  assert.equal(stripTerminalSequences(session.lines(80)[2] ?? "").trimEnd(), "Busy 12", "the composed set's kind text");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A default format that writes its own variable bare", async (t) => {
  // A default format names its extension's variables in its namespace: a bare `$saved` is Jefferson's,
  // and Jefferson provides no such variable, so the registration is refused (design D12, D13).
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", {
    ...registration,
    instruments: [{ name: "savings", defaultFormat: "Savings: $saved" }],
  });
  const session = await h.start();
  // The refusal's own warning, beside the startup warning that names the row nothing registered for.
  assert.deepEqual(session.notified.map(notified => notified.message).filter(message => message.includes("default format")), [
    'pi-jefferson: "taiknr.savings"\'s default format names a variable Jefferson does not provide: "$saved"',
  ]);
  assert.equal(line(session), placeholder(), "and the row renders the fallback");
});

test("A default format that is not a format", async (t) => {
  // Two shapes the vet refuses before the registration lands: a name the extension does not provide,
  // and a modifier with nothing before it. Each carries the parser's own sentence (design D12, D13).
  const unsupplied = harness();
  documentShowing(t, [["taiknr.savings"]]);
  unsupplied.events.emit("jefferson:registration", {
    ...registration,
    instruments: [{ name: "savings", defaultFormat: "Spent $taiknr.spent" }],
  });
  const first = await unsupplied.start();
  assert.deepEqual(first.notified.map(notified => notified.message).filter(message => message.includes("default format")), [
    'pi-jefferson: "taiknr.savings"\'s default format names $taiknr.spent, which taiknr does not provide',
  ]);

  const unparseable = harness();
  unparseable.events.emit("jefferson:registration", {
    ...registration,
    instruments: [{ name: "savings", defaultFormat: "|dim $taiknr.saved" }],
  });
  const second = await unparseable.start();
  assert.deepEqual(second.notified.map(notified => notified.message).filter(message => message.includes("default format")), [
    'pi-jefferson: "taiknr.savings"\'s default format has a modifier with nothing before it: "|dim"',
  ]);
});

test("A field's value is not a variable's text", async (t) => {
  // A field is a report, not a variable: only a variable turns one into text, and it decides for
  // itself what the value means (design D4).
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { deciding: "boolean" },
    variables: {
      state: {
        text: (readings: ReadingsView) => readings.deciding === true ? "deciding 3" : readings.deciding === false ? "idle" : undefined,
      },
    },
    instruments: [{ name: "usage", defaultFormat: "State: $taiknr.state" }],
  }, [{ instrument: "taiknr.usage" }], [{ extension: "taiknr", field: "deciding", value: true }]);
  assert.equal(line(session), "State: deciding 3");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("One field, two variables", async (t) => {
  // One report, two variables reading it, two instruments each rendering its own text: a variable is
  // a name over the readings, never a second copy of a datum (design D2, D4).
  const session = await registeredRow(t, {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      first: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? `first ${readings.saved}` : undefined },
      second: { text: (readings: ReadingsView) => typeof readings.saved === "string" ? `second ${readings.saved}` : undefined },
    },
    instruments: [
      { name: "one", defaultFormat: "$taiknr.first" },
      { name: "two", defaultFormat: "$taiknr.second" },
    ],
  }, [{ instrument: "taiknr.one" }, { instrument: "taiknr.two" }], [saved("$4.10")]);
  assert.equal(line(session), "first $4.10 second $4.10");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("A provided declaration's members", async (t) => {
  // A declaration's own members are adapted as they are written: a label, `fills`, and the options it
  // opts into. The label renders in front of the value, and the fill takes the row's spare columns.
  const declaration: ProvidedDeclaration = {
    name: "status", defaultFormat: "$taiknr.state", defaultLabel: "Saved:", fills: true, options: ["formats"],
  };
  const adapted = adaptProvidedDeclaration("taiknr.status", declaration);
  assert.ok(!("refused" in adapted), "the declaration is accepted");
  assert.equal(adapted.defaultLabel, "Saved:");
  assert.equal(adapted.fills, true);
  assert.deepEqual(adapted.options, ["format", "style", "label", "formats"]);

  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "taiknr.status" }]] });
  const { source, registry } = configurationSource({
    agentPath: join(agentDir, "pi-jefferson.json"), projectPath: join(agentDir, "missing.json"),
    projectTrusted: false, theme: fakeTheme(),
  });
  registry.accept("taiknr", adaptProvidedVariables("taiknr", {
    state: { composed: { select: () => "busy", values: { secs: () => "12" }, formats: { busy: "Busy $secs" } } },
  }, () => ({}) as ReadingsView, () => {}, () => undefined), [adapted]);
  const configuration = readConfiguration(source);
  const cell = configuration.rows[0]!.cells[1]!;
  assert.equal(cell.holder.current.fills({} as Readings), true, "it takes the row's spare columns");
  assert.equal(stripTerminalSequences(cell.holder.current.render({} as Readings, 40, fakeTheme())), "Saved: Busy 12");
});

// ---- The vet's order and its checks (task 4.3) ----------------------------------------------------

/** The notices one payload's vetting raises, through a listener wired to its own registry. */
async function noticesOf(payload: unknown): Promise<{ notices: string[]; registry: ReturnType<typeof createRegistry> }> {
  const events = createEventBus();
  const registry = createRegistry();
  const ledger = createFaultLedger();
  const notices: string[] = [];
  ledger.open(message => notices.push(message));
  createRegistrationListener({
    events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
  }).receiveTheme(fakeTheme());
  events.emit("jefferson:registration", payload);
  await settle();
  return { notices, registry };
}

test("An extension name a format cannot spell", async () => {
  for (const extension of ["Taiknr Pro", "taiknr-pro"]) {
    const { notices, registry } = await noticesOf({
      extension, instruments: [{ name: "savings", defaultFormat: "Savings" }],
    });
    assert.deepEqual(notices, [`pi-jefferson: ${JSON.stringify(extension)} cannot be written as a namespace`], extension);
    assert.equal(registry.hasRegistration(extension), false, extension);
  }
});

test("A variable name a format cannot spell", async () => {
  for (const name of ["tokens.withheld", "tokens-withheld"]) {
    const { notices, registry } = await noticesOf({
      extension: "taiknr",
      variables: { [name]: { text: () => "3" } },
      instruments: [],
    });
    assert.deepEqual(notices, [`pi-jefferson: taiknr's variable ${name} cannot be written in a format`], name);
    assert.equal(registry.hasRegistration("taiknr"), false);
  }
});

test("A form name a format cannot spell", async () => {
  for (const form of ["tokens.withheld", "short-form"]) {
    const { notices } = await noticesOf({
      extension: "taiknr",
      variables: { tokens: { text: () => "3", forms: { [form]: () => "3" } } },
      instruments: [],
    });
    assert.deepEqual(notices, [`pi-jefferson: taiknr's form ${form} cannot be written in a format`], form);
  }
});

test("A member Jefferson cannot use", async () => {
  // A variable's members are functions, and a declaration's default format is a string: the first
  // fault refuses the registration whole (design D4, D13). The two message keys are strings, and a
  // wrong-typed one refuses the registration as every other member does (R8; design D9).
  const members: Array<[label: string, variable: unknown, part: string]> = [
    ["a text that is a string", { text: "x" }, "taiknr's variable saved carries text Jefferson cannot use"],
    ["a number that is a string", { text: () => "x", number: "50" },
      "taiknr's variable saved carries number Jefferson cannot use"],
    ["a foreground that is a number", { text: () => "x", foreground: 5 },
      "taiknr's variable saved carries foreground Jefferson cannot use"],
    ["forms that is not a map of functions", { text: () => "x", forms: { short: 5 } },
      "taiknr's variable saved carries forms Jefferson cannot use"],
    ["a group that is a number", { text: () => "x", group: 42 },
      "taiknr's variable saved carries group Jefferson cannot use"],
    ["a group that is null", { text: () => "x", group: null },
      "taiknr's variable saved carries group Jefferson cannot use"],
    ["a meaning that is a number", { text: () => "x", meaning: 42 },
      "taiknr's variable saved carries meaning Jefferson cannot use"],
  ];
  for (const [label, variable, part] of members) {
    const { notices, registry } = await noticesOf({
      extension: "taiknr",
      variables: { saved: variable },
      instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }],
    });
    assert.deepEqual(notices, [`pi-jefferson: ${part}`], label);
    assert.equal(registry.hasRegistration("taiknr"), false, `${label}: the registration is refused whole`);
    assert.equal(registry.instrument("taiknr.savings"), undefined, `${label}: so its instrument never registers`);
  }
  // A declaration whose default format is not a string keeps the sentence it has always had.
  const { notices } = await noticesOf({
    extension: "taiknr",
    variables: { saved: { text: () => "x" } },
    instruments: [{ name: "savings", defaultFormat: 5 }],
  });
  assert.deepEqual(notices, ['pi-jefferson: "taiknr.savings" carries no default format']);
});

test("A variable with both text and composed", async () => {
  const exclusive = "taiknr's variable state must carry exactly one of text and composed, and a composed variable carries no forms or number";
  const { notices } = await noticesOf({
    extension: "taiknr",
    variables: {
      state: {
        text: () => "x",
        composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } },
      },
    },
    instruments: [],
  });
  assert.deepEqual(notices, [`pi-jefferson: ${exclusive}`]);
  // And neither half at all takes the same sentence.
  const empty = await noticesOf({ extension: "taiknr", variables: { state: {} }, instruments: [] });
  assert.deepEqual(empty.notices, [`pi-jefferson: ${exclusive}`]);
});

test("A composed variable with forms or a number", async () => {
  const exclusive = "taiknr's variable state must carry exactly one of text and composed, and a composed variable carries no forms or number";
  for (const extra of [{ forms: { short: () => "x" } }, { number: () => 50 }]) {
    const { notices } = await noticesOf({
      extension: "taiknr",
      variables: {
        state: { composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } }, ...extra },
      },
      instruments: [],
    });
    assert.deepEqual(notices, [`pi-jefferson: ${exclusive}`], JSON.stringify(Object.keys(extra)));
  }
});

test("A composed kind text that does not parse", async () => {
  const { notices } = await noticesOf({
    extension: "taiknr",
    variables: {
      state: { composed: { select: () => "busy", values: { secs: () => "1" }, formats: { busy: "$nosecs left" } } },
    },
    instruments: [],
  });
  assert.deepEqual(notices, ["pi-jefferson: taiknr's variable state carries a kind text \"busy\" Jefferson cannot parse"]);
});

test("A default format naming another extension's variable with a pipe name after it", async () => {
  // The form check judges a name only in the namespaces this read is asked about, and only one the
  // registry knows: so `$other.x|short` is the foreign-namespace refusal and never a form's, whether
  // `other` is pending or registered (providerNameFault's one home).
  const declaration = {
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "$other.x|short" }],
  };
  const { notices } = await noticesOf(declaration);
  assert.deepEqual(notices,
    ["pi-jefferson: \"taiknr.savings\"'s default format names $other.x; a default format names only taiknr's variables and Jefferson's"]);

  // The registered half: `other` is known and declares no `short` form, and the namespace still
  // decides, because a form is judged for a name the read itself asks about.
  const events = createEventBus();
  const registry = createRegistry();
  registry.accept("other", { x: { text: () => "x" } }, []);
  const ledger = createFaultLedger();
  const seen: string[] = [];
  ledger.open(message => seen.push(message));
  createRegistrationListener({
    events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
  }).receiveTheme(fakeTheme());
  events.emit("jefferson:registration", declaration);
  await settle();
  assert.deepEqual(seen, notices, "a registered third party that declares no such form changes nothing");
});

test("A default format naming another extension's variable", async () => {
  // Whether or not `other` has registered: a default format names its own extension's variables and
  // Jefferson's, and no third party's (design D5).
  const payload = {
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "$other.x" }],
  };
  const { notices } = await noticesOf(payload);
  assert.deepEqual(notices,
    ["pi-jefferson: \"taiknr.savings\"'s default format names $other.x; a default format names only taiknr's variables and Jefferson's"]);

  const events = createEventBus();
  const registry = createRegistry();
  registry.accept("other", { x: { text: () => "x" } }, []);
  const ledger = createFaultLedger();
  const seen: string[] = [];
  ledger.open(message => seen.push(message));
  createRegistrationListener({
    events, registry, faults: ledger, fields: createProviderFields(() => {}), repaint: () => {}, own: SHIPPED,
  }).receiveTheme(fakeTheme());
  events.emit("jefferson:registration", payload);
  await settle();
  assert.deepEqual(seen, notices, "a registered third party changes nothing");
});

test("An option outside the accepted set", async () => {
  const { notices } = await noticesOf({
    extension: "taiknr",
    instruments: [{ name: "savings", defaultFormat: "Savings", options: ["seconds"] }],
  });
  assert.deepEqual(notices, ['pi-jefferson: "taiknr.savings" declares the option "seconds", which Jefferson does not implement']);
});

test("a variables that is present and is not a map", async () => {
  const { notices } = await noticesOf({ extension: "taiknr", variables: "x", instruments: [] });
  assert.deepEqual(notices, ['pi-jefferson: registration from "taiknr" carries variables Jefferson cannot use']);
});

test("a variables entry named __proto__", async () => {
  // A copy that assigns entries loses the key and the registration would be accepted; the copy
  // defines them, so the vet sees it and refuses the name (design D15).
  const variables = Object.defineProperty({ saved: { text: () => "s" } }, "__proto__", {
    value: { text: () => "x" }, enumerable: true,
  });
  const { notices, registry } = await noticesOf({ extension: "taiknr", variables, instruments: [] });
  assert.deepEqual(notices, ["pi-jefferson: taiknr's variable __proto__ cannot be written in a format"]);
  assert.equal(registry.hasRegistration("taiknr"), false);
});

test("the vet's order decides which fault a message with two is refused for", async () => {
  // The extension's spelling is judged in the envelope, before any declaration is read.
  const envelope = await noticesOf({
    extension: "Taiknr Pro",
    instruments: [{ name: "savings", defaultFormat: "$taiknr.savings", bar: () => 5 }],
  });
  assert.deepEqual(envelope.notices, ['pi-jefferson: "Taiknr Pro" cannot be written as a namespace']);

  // A variable's fault comes before any declaration's.
  const variable = await noticesOf({
    extension: "taiknr",
    variables: { saved: { text: "x" } },
    instruments: [{ name: "savings", defaultFormat: "Savings: $spent" }],
  });
  assert.deepEqual(variable.notices, ["pi-jefferson: taiknr's variable saved carries text Jefferson cannot use"]);

  // Two faults in one declaration: the adapter's checks come before the default format's parse.
  const declaration = await noticesOf({
    extension: "taiknr",
    variables: { saved: { text: () => "x" } },
    instruments: [{ name: "savings", defaultFormat: "Spent $taiknr.spent", defaultLabel: 4 }],
  });
  assert.deepEqual(declaration.notices, ['pi-jefferson: "taiknr.savings" carries a default label that is not a string']);
});

// ---- The outer boundary's scope (task 4.4) --------------------------------------------------------

/** A shipped instrument configured to name taiknr's variable, and the registration it reads. */
function shippedNaming(names: Readonly<Record<string, unknown>>): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: { saved: { text: () => ({ get then(): never { throw new Error("provider"); } }) as unknown as string } },
    instruments: [{ name: "usage", defaultFormat: "$taiknr.saved" }],
  };
}

test("Another instrument naming a provider's variable", async (t) => {
  // The boundary follows the variable, never the name that registered the instrument: a shipped
  // instrument naming taiknr's variable is wrapped too (design D12; M30).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { label: "", format: "$model $taiknr.saved" } },
    rows: [[{ instrument: "model" }], [{ instrument: "path" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { saved: { text: () => { throw new Error("provider threw"); } } },
    instruments: [],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "", "the model renders nothing");
  assert.ok(lines[2]?.startsWith("Path: "), `the row beside it renders: ${lines[2]}`);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: taiknr's variable saved threw", type: "warning" },
  ], "the variable's own sentence, and pi keeps running");
});

test("A then getter that throws in a shipped instrument", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { thinking: { format: "$thinking $taiknr.saved" } },
    rows: [[{ instrument: "thinking" }], [{ instrument: "path" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", shippedNaming({}));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" }, thinkingLevel: "high" });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "", "the thinking cell renders nothing");
  assert.ok(lines[2]?.startsWith("Path: "), `every other row renders: ${lines[2]}`);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" },
  ], "one fault, naming the extension");
});

test("A then getter that throws in a custom instrument", async (t) => {
  // A document's own definition is contained on the same terms a shipped instrument is: the
  // boundary follows the variable the format names (design D12, D14; M31).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "llm" }], [{ instrument: "path" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", shippedNaming({}));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "", "the definition renders nothing");
  assert.ok(lines[2]?.startsWith("Path: "), `every other row renders: ${lines[2]}`);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" },
  ], "one fault, naming the extension, and pi keeps running");
});

test("Two instruments and one escaping variable", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      thinking: { format: "$thinking $taiknr.saved" },
      model: { label: "", format: "$taiknr.saved" },
    },
    rows: [[{ instrument: "thinking" }, { instrument: "model" }], [{ instrument: "path" }]],
  });
  const h = harness();
  h.events.emit("jefferson:registration", shippedNaming({}));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" }, thinkingLevel: "high" });
  const lines = session.lines(80).map(drawn => stripTerminalSequences(drawn).trimEnd());
  assert.equal(lines[0], "", "both instruments render nothing");
  assert.ok(lines[2]?.startsWith("Path: "), `every other row renders: ${lines[2]}`);
  await settle();
  assert.deepEqual(session.notified, [
    { message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" },
  ], "one warning for the session, whatever number of instruments it costs");
});

// ---- The join's cases through a session (tasks 4.1 and 4.5) ---------------------------------------

/** A document configuring `model` with the format given, so the provider's name is what it waits on. */
function modelNaming(t: { after(fn: () => void): void }, format: string): string {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { label: "", format } },
    rows: [[{ instrument: "model" }], [{ instrument: "path" }]],
  });
  return join(agentDir, "pi-jefferson.json");
}

test("The extension registers later", async (t) => {
  // A held instrument's check runs when its namespace arrives, and one repaint shows the result with
  // no restart (design D12).
  modelNaming(t, "$taiknr.saved");
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: (running) => {
      const before = running.repaints();
      h.events.emit("jefferson:registration", registration);
      assert.equal(running.repaints(), before + 1, "one repaint for the registration that joined it");
    },
  });
  assert.equal(line(session), "", "joined, and unknown until a report arrives");
});

test("Still unregistered at startup", async (t) => {
  // The startup warning names the instrument and the namespace, and the instrument still recovers.
  const path = modelNaming(t, "$taiknr.saved");
  const h = harness();
  const first = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(first.notified, [{
    message: `pi-jefferson: ${path} "model" names taiknr, which has not registered`,
    type: "warning",
  }], "one part, naming the instrument and the namespace");

  // And a registration from a handler that runs after the read binds the held instrument, so the
  // startup warning has nothing to name.
  const late = harness();
  const second = await late.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: () => {
      late.events.emit("jefferson:registration", registration);
      late.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.equal(line(second), "$4.10", "the held instrument bound and renders");
  assert.equal(second.notified.some(notified => notified.message.includes("has not registered")), false,
    "the registry answers the namespace by the time startup completes");
});

test("The extension's registration is refused", async (t) => {
  // The refusal's own warning and the namespace's arrive together, and the instrument stays blank.
  const path = modelNaming(t, "$taiknr.saved");
  const h = harness();
  h.events.emit("jefferson:registration", {
    extension: "taiknr",
    instruments: [{ name: "savings", defaultFormat: "Savings", variables: {} }],
  });
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), placeholder(), "the instrument stays blank");
  const messages = session.notified.map(notified => notified.message);
  assert.ok(messages.includes(`pi-jefferson: ${path} "model" names taiknr, which has not registered`),
    JSON.stringify(messages));
  assert.ok(messages.some(message => message.includes('"taiknr.savings" carries variables, which a declaration no longer has')),
    JSON.stringify(messages));
});

test("A registration in session two leaves a footer held on its namespace untouched", async (t) => {
  modelNaming(t, "$taiknr.saved");
  const h = harness();
  const first = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const released = (): string => stripTerminalSequences(first.lines(80)[0] ?? "").trimEnd();
  assert.equal(released(), placeholder(), "nothing is registered in session one");

  h.dispatch({ type: "session_shutdown", reason: "reload" });
  const second = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: () => {
      h.events.emit("jefferson:registration", registration);
      h.events.emit("jefferson:update", saved("$4.10"));
    },
  });
  assert.equal(stripTerminalSequences(second.lines(80)[0] ?? "").trimEnd(), "$4.10");
  assert.equal(released(), placeholder(), "the released footer took nothing the new session registered");
});

// ---- Two composed variables in a provider's default format (design D13) ---------------------------

test("A provider's default format naming the notice", async () => {
  // `$notice` is a shared name, so a provider's default format may name it and land unrefused.
  const { notices, registry } = await noticesOf({
    extension: "taiknr",
    variables: { saved: { text: () => "$4.10" } },
    instruments: [{ name: "savings", defaultFormat: "$taiknr.saved $notice" }],
  });
  assert.deepEqual(notices, []);
  assert.notEqual(registry.instrument("taiknr.savings"), undefined, "the registration landed");
});

test("A provider's default format naming the notice beside its composed variable", async () => {
  // One `formats` map can address one composed set, so the format's two composed variables —
  // `$taiknr.state` and `$notice` — are one too many, and the refusal names the second.
  const { notices, registry } = await noticesOf({
    extension: "taiknr",
    variables: {
      state: {
        composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } },
      },
    },
    instruments: [{ name: "status", defaultFormat: "$taiknr.state $notice" }],
  });
  assert.deepEqual(notices,
    ["pi-jefferson: \"taiknr.status\"'s default format names two composed variables: $notice"]);
  assert.equal(registry.instrument("taiknr.status"), undefined, "the registration never landed");
});

test("A provider's default format naming two of its own composed variables", async () => {
  // The refusal is the inspector's, so it holds whatever the two composed variables are, and it
  // names the second however many an extension declares.
  const { notices, registry } = await noticesOf({
    extension: "taiknr",
    variables: {
      state: { composed: { select: () => "busy", values: {}, formats: { busy: "Busy" } } },
      mode: { composed: { select: () => "on", values: {}, formats: { on: "On" } } },
    },
    instruments: [{ name: "status", defaultFormat: "$taiknr.state $taiknr.mode" }],
  });
  assert.deepEqual(notices,
    ["pi-jefferson: \"taiknr.status\"'s default format names two composed variables: $taiknr.mode"]);
  assert.equal(registry.instrument("taiknr.status"), undefined, "the registration never landed");
});

test("D3 a provider's default format with a chain that cannot apply is refused as unparseable-default-format", async (t) => {
  documentShowing(t, [["taiknr.savings"]]);
  const h = harness();
  h.events.emit("jefferson:registration", defaultingTo("Savings: $taiknr.saved|percent|currency"));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  await settle();
  const messages = session.notified.map(notified => notified.message);
  assert.equal(messages.length, 2, JSON.stringify(messages));
  assert.ok(messages[0]?.endsWith('row 1: "taiknr.savings" is not a known instrument'),
    "a refused registration registers none of its names, so the notice comes first");
  assert.ok(messages[1]?.endsWith(
    '"taiknr.savings"\'s default format cannot apply |percent and |currency: a chain takes at most one style',
  ), String(messages[1]));
  assert.equal(messages.filter(message => message.includes("|currency")).length, 1,
    "exactly one message carries the refusal");
  assert.equal(line(session).includes("Savings"), false, "only that instrument is refused");
});

// ---- Which values are Booleans (design D4; the instrument-registration delta's one requirement) ----

/**
 * The listener, the one field store and its ledger, as A8 builds them: the Boolean answer is proved
 * live through the real registration path rather than injected (design D4).
 */
function liveProvider(): { events: EventBus; faults: ReturnType<typeof createFaultLedger>; render: (format: string) => string } {
  const events = createEventBus();
  const registry = createRegistry();
  const fields = createProviderFields(() => {});
  const faults = createFaultLedger();
  const listener = createRegistrationListener({
    events, registry, faults, fields, repaint: () => {}, own: SHIPPED,
  });
  // A held message is not accepted until the handle is handed a theme.
  listener.receiveTheme(fakeTheme());
  const check = foregroundCheck(fakeTheme());
  const declaration = shippedInstrument("model");
  assert.ok(declaration, "the model instrument is a shipped one");
  return {
    events,
    faults,
    // One render of Jefferson's own instrument, configured with the format given, in en-US so the
    // strings are the same on any host (2.5's fifth argument).
    render: (format: string): string => {
      const parsed = parseFormat(name => registry.variable(name), format, check);
      const bound = instrumentBindings(check, name => registry.variable(name), () => {}, new Map([
        [declaration.name, { parsed, style: {}, label: "" }],
      ]), "en-US")(declaration);
      return bound.render({} as Readings, 80, fakeTheme());
    },
  };
}

test("D1 a variable named for a boolean field counts as a Boolean, and no other name does", () => {
  const session = liveProvider();
  session.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { recallRunning: "boolean", pendingArchive: "number" },
    variables: {
      recallRunning: { text: () => "deciding", number: () => 1 },
      pendingArchive: { text: () => "archived", number: () => 1200 },
      note: { text: () => "$4.10", number: () => 1200 },
    },
    instruments: [],
  });
  assert.equal(session.render("$taiknr.recallRunning|round"), "deciding",
    "the flag's text renders and its 1 is never formatted");
  assert.equal(session.render("$taiknr.pendingArchive|group"), "1,200",
    "a declared number is no Boolean");
  assert.equal(session.render("$taiknr.note|group"), "1,200",
    "a variable that is no field of its extension is no Boolean either");

  // A flag whose numeric reading throws: the reading never runs, so no fault is recorded.
  const throwing = liveProvider();
  throwing.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { recallRunning: "boolean" },
    variables: { recallRunning: { text: () => "deciding", number: () => { throw new Error("no number"); } } },
    instruments: [],
  });
  assert.equal(throwing.render("$taiknr.recallRunning|round"), "deciding", "an unread number cannot fault");
  const told: string[] = [];
  throwing.faults.open(message => told.push(message));
  assert.deepEqual(told, [], "the Boolean answers from the field store, and no provider code runs");
});

test("D2 a boolean field a later registration declares applies from the next render", () => {
  const session = liveProvider();
  session.events.emit("jefferson:registration", {
    extension: "taiknr",
    variables: { archiving: { text: () => "archiving", number: () => 1200 } },
    instruments: [],
  });
  assert.equal(session.render("$taiknr.archiving|group"), "1,200", "no field is declared yet, so the number shows");
  session.events.emit("jefferson:registration", { extension: "taiknr", fields: { archiving: "boolean" }, instruments: [] });
  assert.equal(session.render("$taiknr.archiving|group"), "archiving",
    "the answer follows the fields the extension holds when the instrument renders");
});

test("J8 a composed variable a state names renders its composed text", async (t) => {
  // `Working on 3`, because a state's format composes the composed variable it names: each of a
  // state's three formats is bound as an instrument is, with its own composed choice.
  const { session } = await documentSession(t, {
    instruments: { model: { label: "", format: "$taiknr.working", active: "$taiknr.state" } },
    rows: [[{ instrument: "model" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { saved: "string", working: "boolean" },
      variables: {
        working: { text: (readings: ReadingsView) => readings.working === true ? "working" : "idle" },
        state: {
          composed: {
            select: (readings: ReadingsView) => readings.working === true ? "busy" : "idle",
            values: { saved: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
            formats: { busy: "Working on $saved", idle: "Idle" },
          },
        },
      },
      instruments: [],
    });
    events.emit("jefferson:update", { extension: "taiknr", field: "working", value: true });
    events.emit("jefferson:update", { extension: "taiknr", field: "saved", value: "3" });
  });
  assert.equal(line(session), "Working on 3");
  await settle();
  assert.deepEqual(session.notified, []);
});

test("a bar only a threshold draws keeps the top level's fallback when choosing the state throws", async (t) => {
  // `topLevelFills` stays the top level's `format`'s, and its one reader is this fallback: no text
  // is picked when the state choice throws, so nothing the flag picks can depend on it (design D7).
  const escape = { get then(): never { throw new Error("provider"); } };
  const { session } = await documentSession(t, {
    instruments: {
      model: {
        label: "", format: "$taiknr.saved",
        thresholds: [{ activeAt: 0, format: "$taiknr.saved $bar(taiknr.saved)" }],
      },
    },
    rows: [[{ instrument: "model" }, { instrument: "cost" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { saved: "string" },
      variables: { saved: { text: () => "$4.10", number: () => escape as unknown as number } },
      instruments: [],
    });
    events.emit("jefferson:update", { extension: "taiknr", field: "saved", value: "$4.10" });
  });
  assert.equal(line(session), "Cost: $0.000");
});

// ---- State-based instruments: the join sees the registration's own field declarations (D8) -------

/** One session from a document, with what `send` posts made before the read or from after it. */
async function documentSession(
  t: { after(fn: () => void): void },
  document: unknown,
  send: (events: EventBus) => void,
  order: "provider-first" | "Jefferson-first" = "provider-first",
): Promise<{ session: FakeSession; h: Harness }> {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, document);
  const h = harness();
  const options = { model: { provider: "anthropic", id: "claude-opus-4" } };
  if (order === "provider-first") {
    send(h.events);
    return { session: await h.start(options), h };
  }
  return { session: await h.start({ ...options, afterSessionStart: () => send(h.events) }), h };
}

/** Every line the footer drew, without the host's framing. */
function lines(session: FakeSession, width = 80): string[] {
  return session.lines(width).map(one => stripTerminalSequences(one).trimEnd());
}

/** taiknr's registration as a provider posts it: the recall field, its variable, and no instrument. */
function recallRegistration(): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { recallRunning: "boolean" },
    variables: {
      recallRunning: { text: (readings: ReadingsView) => readings.recallRunning === true ? "deciding" : "idle" },
    },
    instruments: [],
  };
}

/** One report of taiknr's field, as the provider posts it. */
function recallReport(value: boolean): { extension: string; field: string; value: boolean } {
  return { extension: "taiknr", field: "recallRunning", value };
}

/** The document O1 and O2 share: the user's own words, so a row proves which text rendered. */
const userWords = {
  instruments: {
    recallState: { label: "Recall:", format: "$taiknr.recallRunning", active: "on call", inactive: "round over" },
  },
  rows: [[{ instrument: "recallState" }]],
};

test("O1 the provider's first registration arrives after the read", async (t) => {
  // The document loads and, from the first report, the row renders the text `active` writes. This
  // is the check D8's swap fixes: the join sees the fields the registration just declared.
  const { session } = await documentSession(t, userWords, events => {
    events.emit("jefferson:registration", recallRegistration());
    events.emit("jefferson:update", recallReport(true));
  }, "Jefferson-first");
  assert.deepEqual(lines(session), ["Recall: on call"]);
  await settle();
  assert.deepEqual(session.notified, []);
});

test("O2 the provider's first registration arrives before the read", async (t) => {
  // The control, which passes in either statement order because `session_start` drains the held
  // registration before the read.
  const { session } = await documentSession(t, userWords, events => {
    events.emit("jefferson:registration", recallRegistration());
    events.emit("jefferson:update", recallReport(true));
  });
  assert.deepEqual(lines(session), ["Recall: on call"]);
  await settle();
  assert.deepEqual(session.notified, []);
});

test("O3 a boolean field a later registration declares", async (t) => {
  // Refused alone at the join, because the check judges the declarations in hand and runs once.
  const { session } = await documentSession(t, {
    rowGap: 0,
    instruments: { recall: { label: "", format: "$taiknr.working", active: "busy" } },
    rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr", variables: { working: { text: () => "working" } }, instruments: [],
    });
    events.emit("jefferson:registration", {
      extension: "taiknr", fields: { working: "boolean" }, instruments: [],
    });
  }, "Jefferson-first");
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.equal(session.notified.length, 1, JSON.stringify(session.notified));
  assert.ok(session.notified[0]!.message.includes('"recall"'), session.notified[0]!.message);
  assert.ok(session.notified[0]!.message.includes("active"), session.notified[0]!.message);
});

test("O4 a second flag a later registration declares", async (t) => {
  // The instrument stays accepted, no warning names it, and `busy` renders exactly while `working`'s
  // latest report is true, whatever `connected` reports: the check judged the declarations in hand.
  const first: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { working: "boolean" },
    variables: {
      connected: { text: (readings: ReadingsView) => readings.connected === true ? "connected-on" : "connected-off" },
      working: { text: (readings: ReadingsView) => readings.working === true ? "working-on" : "working-off" },
    },
    instruments: [],
  };
  const { session, h } = await documentSession(t, {
    instruments: { llm: { label: "", format: "$taiknr.connected $taiknr.working", active: "busy" } },
    rows: [[{ instrument: "llm" }]],
  }, events => {
    events.emit("jefferson:registration", first);
    events.emit("jefferson:update", { extension: "taiknr", field: "working", value: true });
  });
  h.events.emit("jefferson:registration", { extension: "taiknr", fields: { connected: "boolean" }, instruments: [] });
  h.events.emit("jefferson:update", { extension: "taiknr", field: "connected", value: true });
  assert.deepEqual(lines(session), ["busy"], "busy renders while working's latest report is true, whatever connected reports");
  await settle();
  assert.deepEqual(session.notified, []);
  h.events.emit("jefferson:update", { extension: "taiknr", field: "working", value: false });
  assert.deepEqual(lines(session), ["connected-on working-off"],
    "the format renders once working's latest report is false");
});

test("O5 a provider that never registers is held and warns once", async (t) => {
  // The instrument is held, its rows render blank, and one warning names it and the namespace.
  const { session } = await documentSession(t, {
    instruments: { recall: { label: "", format: "$model", active: "$taiknr.recallRunning" } },
    rows: [[{ instrument: "recall" }]],
  }, () => {});
  assert.deepEqual(lines(session), [placeholder()]);
  await settle();
  assert.equal(session.notified.length, 1, JSON.stringify(session.notified));
  assert.ok(session.notified[0]!.message.includes('"recall"'), session.notified[0]!.message);
  assert.ok(session.notified[0]!.message.includes("taiknr"), session.notified[0]!.message);
  assert.ok(session.notified[0]!.message.includes("has not registered"), session.notified[0]!.message);
});

test("F4 a number field is no flag, in either load order", async (t) => {
  // Only that instrument is refused, its rows render blank, one warning names it and `active`, and
  // the rest of the document renders.
  const document = {
    rowGap: 0,
    instruments: { recall: { label: "", format: "$taiknr.pendingArchive", active: "working" } },
    rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
  };
  const registration: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { pendingArchive: "number" },
    variables: { pendingArchive: { text: () => "archived", number: () => 1200 } },
    instruments: [],
  };
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const { session } = await documentSession(t, document,
      events => { events.emit("jefferson:registration", registration); }, order);
    assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"], order);
    await settle();
    assert.equal(session.notified.length, 1, `${order}: ${JSON.stringify(session.notified)}`);
    assert.ok(session.notified[0]!.message.includes('"recall"'), session.notified[0]!.message);
    assert.ok(session.notified[0]!.message.includes("active"), session.notified[0]!.message);
  }
});

test("F6 a field another name reads", async (t) => {
  // The field's name is the flag, not the variable's: a variable called `state` reading the boolean
  // field `recallRunning` is no flag, so the document refuses that instrument alone.
  const adapted = adaptProvidedVariables(
    "taiknr",
    { state: { text: () => "working" }, recallRunning: { text: () => "deciding" } },
    () => ({ recallRunning: true }),
    () => {},
    field => field === "recallRunning" ? "boolean" : undefined,
  );
  assert.equal(adapted.state!.isBoolean?.(), false, "a variable whose own name is no field is no flag");
  assert.equal(adapted.recallRunning!.isBoolean?.(), true, "the variable named for the field is the flag");

  const { session } = await documentSession(t, {
    rowGap: 0,
    instruments: { recall: { label: "", format: "$taiknr.state", active: "working" } },
    rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { recallRunning: "boolean" },
      variables: {
        state: { text: () => "working" },
        recallRunning: { text: (readings: ReadingsView) => readings.recallRunning === true ? "deciding" : "idle" },
      },
      instruments: [],
    });
  });
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.equal(session.notified.length, 1, JSON.stringify(session.notified));
  assert.ok(session.notified[0]!.message.includes('"recall"'), session.notified[0]!.message);
  assert.ok(session.notified[0]!.message.includes("active"), session.notified[0]!.message);
});

test("G5 a definition held for a provider's registration, in either load order", async (t) => {
  // Both runs refuse `recall` alone, its rows render blank, one warning names it and `active`, and
  // the rest of the document renders.
  const document = {
    rowGap: 0,
    instruments: { recall: { label: "", format: "$taiknr.pendingArchive", active: "working" } },
    rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
  };
  const registration: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { pendingArchive: "number" },
    variables: { pendingArchive: { text: () => "archived", number: () => 1200 } },
    instruments: [],
  };
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const { session } = await documentSession(t, document,
      events => { events.emit("jefferson:registration", registration); }, order);
    assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"], order);
    await settle();
    assert.equal(session.notified.length, 1, `${order}: ${JSON.stringify(session.notified)}`);
    assert.ok(session.notified[0]!.message.includes('"recall"'), session.notified[0]!.message);
    assert.ok(session.notified[0]!.message.includes("active"), session.notified[0]!.message);
  }
});

test("M1 a declaration that opts in renders the format the flag picks", async (t) => {
  // Neither of the user's two formats is a word the provider writes, so the row can only render
  // them by the pick, and the second report moves it to the other one.
  const { session, h } = await documentSession(t, {
    instruments: { "taiknr.usage": { label: "Recall:", active: "on call", inactive: "round over" } },
    rows: [[{ instrument: "taiknr.usage" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { recallRunning: "boolean" },
      variables: { recallRunning: { text: (readings: ReadingsView) => readings.recallRunning === true ? "deciding" : "idle" } },
      instruments: [{ name: "usage", defaultFormat: "$taiknr.recallRunning", options: ["active", "inactive"] }],
    });
    events.emit("jefferson:update", recallReport(true));
  });
  assert.deepEqual(lines(session), ["Recall: on call"]);
  h.events.emit("jefferson:update", recallReport(false));
  assert.deepEqual(lines(session), ["Recall: round over"]);
  await settle();
  assert.deepEqual(session.notified, []);
});

test("M2 pin: a declaration that does not opt in is refused alone", async (t) => {
  // Only that instrument is refused, one warning names it and `active`: the offered-key check
  // preserves its behaviour (design D5 step 3).
  const { session } = await documentSession(t, {
    rowGap: 0,
    instruments: { "taiknr.usage": { label: "", active: "deciding" } },
    rows: [[{ instrument: "taiknr.usage" }], [{ instrument: "model" }]],
  }, events => {
    events.emit("jefferson:registration", {
      extension: "taiknr",
      fields: { recallRunning: "boolean" },
      variables: { recallRunning: { text: (readings: ReadingsView) => readings.recallRunning === true ? "deciding" : "idle" } },
      instruments: [{ name: "usage", defaultFormat: "$taiknr.recallRunning" }],
    });
  });
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.equal(session.notified.length, 1, JSON.stringify(session.notified));
  assert.ok(session.notified[0]!.message.includes('"taiknr.usage"'), session.notified[0]!.message);
  assert.ok(session.notified[0]!.message.includes("active"), session.notified[0]!.message);
});

/** The document H1's two runs share: one flag in `format`, another in `active`. */
const twoFlags = {
  rowGap: 0,
  instruments: { recall: { label: "", format: "$taiknr.recallRunning", active: "$taiknr.archiving" } },
  rows: [[{ instrument: "recall" }], [{ instrument: "model" }]],
};

/** taiknr's registration with both fields declared boolean, and a variable of each name. */
function twoFlagsRegistration(): Registration<"taiknr"> {
  return {
    extension: "taiknr",
    fields: { recallRunning: "boolean", archiving: "boolean" },
    variables: {
      recallRunning: { text: (readings: ReadingsView) => readings.recallRunning === true ? "deciding" : "idle" },
      archiving: { text: (readings: ReadingsView) => readings.archiving === true ? "archiving" : "resting" },
    },
    instruments: [],
  };
}

for (const order of ["provider-first", "Jefferson-first"] as const) {
  const when = order === "provider-first" ? "registration before the read" : "registration after the read";
  test(`H1 two flags in one instrument, ${when}`, async (t) => {
    // Refused alone, and one warning names the second flag: the one-flag limit is the same check in
    // either load order.
    const { session } = await documentSession(t, twoFlags,
      events => { events.emit("jefferson:registration", twoFlagsRegistration()); }, order);
    assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
    await settle();
    assert.deepEqual(session.notified, [{
      message: 'pi-jefferson: instrument "recall" names two flags: $taiknr.archiving', type: "warning",
    }]);
  });
}

test("J7 a second composed variable across the two states is refused alone, after the read", async (t) => {
  // `$notice` and the composed `$taiknr.state`: refused alone, and one warning names the second.
  const registration: Registration<"taiknr"> = {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      state: {
        composed: {
          select: () => "busy",
          values: { saved: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined },
          formats: { busy: "Working on $saved" },
        },
      },
    },
    instruments: [],
  };
  const { session } = await documentSession(t, {
    rowGap: 0,
    instruments: { llm: { label: "", format: "$notice", active: "$taiknr.state" } },
    rows: [[{ instrument: "llm" }], [{ instrument: "model" }]],
  }, events => { events.emit("jefferson:registration", registration); }, "Jefferson-first");
  assert.deepEqual(lines(session), [placeholder(), "Model: anthropic/claude-opus-4"]);
  await settle();
  assert.deepEqual(session.notified, [{
    message: 'pi-jefferson: instrument "llm" names two composed variables: $taiknr.state', type: "warning",
  }]);
});

// ---- The registry's listing, name rule and label (design D14, D15) -------------------------------

/** One declaration for these cases: a name and a format, with the options every test declaration takes. */
function declared(name: string, defaultFormat = "$model"): InstrumentDeclaration {
  return { name, defaultFormat, options: [] };
}

test("redgreen B3 instrumentExtension answers the extension that registered a declaration", () => {
  // One store, two reads: the declaration `instrument()` answers and the extension that brought it,
  // so the outcome rule and the listing cannot disagree about a name (design D14).
  const registry = createRegistry();
  registry.accept("jefferson", { model: { text: () => "m" } }, [declared("jefferson.default.model")]);
  registry.accept("taiknr", { saved: { text: () => "s" } }, [declared("taiknr.savings", "$taiknr.saved")]);
  assert.equal(registry.instrumentExtension("taiknr.savings"), "taiknr");
  assert.equal(registry.instrumentExtension("jefferson.default.model"), "jefferson");
  assert.equal(registry.instrumentExtension("taiknr.unknown"), undefined, "an unknown name answers nothing");
  registry.clearProvided();
  assert.equal(registry.instrumentExtension("taiknr.savings"), undefined, "a cleared provider's name goes with its entry");
  assert.equal(registry.instrumentExtension("jefferson.default.model"), "jefferson", "and Jefferson's own stay");
});

test("redgreen B1 instrumentSets answers Jefferson's set first, each extension's after it, in one order", () => {
  // The listing a row's spelling comes from: one set per extension that registered a declaration, no
  // set for one that registered none, and every spelling the reverse of the name it means (D14).
  const registry = createRegistry();
  registry.accept("jefferson", SHIPPED.variables, SHIPPED.instruments);
  registry.accept("taiknr", { saved: { text: () => "s" } }, [declared("taiknr.savings", "$taiknr.saved")]);
  registry.accept("quiet", {}, []);
  registry.accept("varsonly", { x: { text: () => "x" } }, []);
  const sets = registry.instrumentSets();
  assert.deepEqual(sets.map(set => set.extension), ["jefferson", "taiknr"], "no set for an extension with no declaration");
  assert.equal(sets[0]?.instruments.length, SHIPPED.instruments.length);
  for (const set of sets) {
    for (const one of set.instruments) {
      assert.equal(normalizeName(one.spelling), one.declaration.name, `${one.spelling} means ${one.declaration.name}`);
    }
  }
  // A bare shipped name and a provided dotted name both round-trip through `normalizeName`.
  assert.equal(sets[0]?.instruments[0]?.spelling, "blank", "a shipped instrument is listed by its bare name");
  assert.equal(sets[1]?.instruments[0]?.spelling, "taiknr.savings", "a provided one by its own name");
});

test("redgreen B2 the listing's order is each extension's first registration, not its first instrument", () => {
  // `variableSets()` and the listing tell "registration order" one way: an extension that registers
  // variables alone, a second that registers an instrument, then the first again (design D14).
  const registry = createRegistry();
  registry.accept("jefferson", SHIPPED.variables, SHIPPED.instruments);
  registry.accept("first", { saved: { text: () => "s" } }, []);
  registry.accept("second", {}, [declared("second.one")]);
  registry.accept("first", { saved: { text: () => "s" } }, [declared("first.one")]);
  assert.deepEqual(registry.instrumentSets().map(set => set.extension), ["jefferson", "first", "second"]);
  assert.deepEqual(registry.instrumentSets()[1]?.instruments.map(one => one.spelling), ["first.one"],
    "the late declaration joins its extension's own set");
});

test("redgreen B4 sourceLabel answers Jefferson for Jefferson's own extension, and the name otherwise", () => {
  // One home for the tab label both the Variables and the Instruments builder call (design D15).
  assert.equal(sourceLabel("jefferson"), "Jefferson");
  assert.equal(sourceLabel("taiknr"), "taiknr");
});

// ---- A provider's default format writes a calculation -------------------------------------------

/** taiknr's registration as the calculation cases read it: `saved` reading the text `12` and 12. */
const counted: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "string" },
  variables: {
    saved: {
      text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
      number: (readings: ReadingsView) => typeof readings.saved === "string" ? Number(readings.saved) : undefined,
    },
  },
  instruments: [{ name: "savings", defaultFormat: "$taiknr.saved $calc(1 + 1)" }],
};

test("FA-R1 a provider's default format writes a calculation, in either registration order", async (t) => {
  // A default naming a calculation registers rather than reaching `splitVariableKey(undefined)`, and
  // the calculation reads its operand from the extension's own numbers (instrument-registration, "A
  // default format naming a calculation").
  for (const order of ["provider-first", "Jefferson-first"] as const) {
    const literals = await registeredRow(t, counted, [{ instrument: "taiknr.savings" }],
      [{ extension: "taiknr", field: "saved", value: "12" }], order);
    assert.equal(line(literals), "12 2", order);
    assert.deepEqual(literals.notified, [], order);

    const operands = await registeredRow(t, { ...counted,
      instruments: [{ name: "savings", defaultFormat: "$taiknr.saved $calc(taiknr.saved * 2)" }],
    }, [{ instrument: "taiknr.savings" }], [{ extension: "taiknr", field: "saved", value: "12" }], order);
    assert.equal(line(operands), "12 24", order);
    assert.deepEqual(operands.notified, [], order);
  }
});

test("FA-R2 a default naming another namespace's operand is refused as a foreign namespace", async () => {
  // The foreign-namespace check reads the parse's one names list, which holds every operand, so a
  // calculation in a default format is refused exactly as `$other.x` in text is.
  const { notices } = await noticesOf({ ...counted,
    instruments: [{ name: "savings", defaultFormat: "$calc(other.x + 1)" }],
  });
  assert.deepEqual(notices,
    ["pi-jefferson: \"taiknr.savings\"'s default format names $other.x; a default format names only taiknr's variables and Jefferson's"]);
});

/** taiknr with one variable whose numeric reading throws, and the text it still hands out. */
const throwing = (format: string): Registration<"taiknr"> => ({
  ...counted,
  instruments: [{ name: "savings", defaultFormat: format }],
  variables: {
    saved: {
      text: (readings: ReadingsView) => typeof readings.saved === "string" ? readings.saved : undefined,
      number: () => { throw new Error("provider"); },
    },
  },
});

test("FA-R3 a numeric reading that throws draws 0 and keeps the text and label", async (t) => {
  const session = await registeredRow(t, throwing("$taiknr.saved $bar(taiknr.saved / 2)"),
    [{ instrument: "model" }, { instrument: "taiknr.savings" }],
    [{ extension: "taiknr", field: "saved", value: "12" }]);
  assert.match(line(session), /^Model: anthropic\/claude-opus-4 ?12 ░+$/, "the track draws empty and the text stays");
  await settle();
  assert.deepEqual(session.notified.map(entry => entry.message),
    ["pi-jefferson: taiknr's variable saved's number threw"], "one fault, recorded once");
});

test("FA-R3 a throwing reading under a calculation renders its text and ?", async (t) => {
  const session = await registeredRow(t, throwing("$taiknr.saved $calc(taiknr.saved * 2)"),
    [{ instrument: "model" }, { instrument: "taiknr.savings" }],
    [{ extension: "taiknr", field: "saved", value: "12" }]);
  assert.equal(line(session), "Model: anthropic/claude-opus-4 12 ?");
  await settle();
  assert.deepEqual(session.notified.map(entry => entry.message),
    ["pi-jefferson: taiknr's variable saved's number threw"]);
});

test("FA-R3 an operand's namespace contains a provider value whose then getter throws", async (t) => {
  // Containment follows the namespaces the formats name, an operand's included: the throw reaches
  // the outer boundary, that instrument renders nothing for the sample, and pi keeps running.
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    rows: [[{ instrument: "model" }, { instrument: "taiknr.savings" }]],
    instruments: { "taiknr.savings": { format: "$calc(taiknr.saved + 1)", label: "" } },
  });
  const h = harness();
  h.events.emit("jefferson:registration", faultyRegistration(() => ({ get then(): never { throw new Error("provider getter"); } })));
  h.events.emit("jefferson:update", saved("$4.10"));
  const session = await h.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.equal(line(session), "Model: anthropic/claude-opus-4", "the instrument renders nothing for that sample");
  await settle();
  assert.deepEqual(session.notified,
    [{ message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" }]);
});
