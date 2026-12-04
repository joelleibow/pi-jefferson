/**
 * The reference's content builder: what one frame of the `/jefferson` overlay shows, from one
 * sample and the registry. Pure — the sample and the sets arrive as values — so every line the view
 * draws is asserted here without a terminal (design D8, D9, D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReadingsView } from "../extensions/jefferson/data/field-value.ts";
import {
  adaptProvidedVariables, containVariable,
} from "../extensions/jefferson/components/instruments/instrument-binding.ts";
import { createFaultLedger, type Fault } from "../extensions/jefferson/faults.ts";
import type { InternalVariable } from "../extensions/jefferson/components/variables/variable.ts";
import { HEADINGS } from "../extensions/jefferson/components/variables/headings.ts";
import { modelVariables } from "../extensions/jefferson/components/variables/model.ts";
import { thinkingVariables } from "../extensions/jefferson/components/variables/thinking.ts";
import { contextVariables } from "../extensions/jefferson/components/variables/context.ts";
import { messagesVariables } from "../extensions/jefferson/components/variables/messages.ts";
import { tokensVariables } from "../extensions/jefferson/components/variables/tokens.ts";
import { costVariables } from "../extensions/jefferson/components/variables/cost.ts";
import { rebillingVariables } from "../extensions/jefferson/components/variables/rebilling.ts";
import { sessionVariables } from "../extensions/jefferson/components/variables/session.ts";
import { pathVariables } from "../extensions/jefferson/components/variables/path.ts";
import { branchVariables } from "../extensions/jefferson/components/variables/branch.ts";
import { statusVariables } from "../extensions/jefferson/components/variables/status.ts";
import { noticeVariables } from "../extensions/jefferson/components/variables/notice.ts";
import { collapse, numberOf } from "../extensions/jefferson/format.ts";
import type { Readings } from "../extensions/jefferson/data/session-data-store.ts";
import type { VariableDeclaration } from "../extensions/jefferson/instrument-contract.ts";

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
  // records rather than restating the names, and the turn counts split `tokens.ts` in two.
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
  // Every heading a shipped variable carries is one of the eight, and the composed variable takes
  // one too: a heading written in a datum file would not be in the record.
  const carried = [...GROUPED.flatMap(([, record]) => Object.values(record)), ...Object.values(tokensVariables)]
    .map(variable => variable.group);
  assert.equal(carried.length, 33, "Jefferson ships 33 variables");
  for (const group of carried) assert.ok(headings.includes(group!), `the heading ${JSON.stringify(group)}`);
});

test("B2 every one of Jefferson's variables gives a one-line meaning", () => {
  // R14's meanings are drawn in the `Meaning` column, so each is one line with no control character
  // and no surrounding space: the case is the rule D9 states for a provider's text, applied here.
  const records = [...GROUPED.map(([, record]) => record), tokensVariables];
  const variables = records.flatMap(record => Object.entries(record));
  assert.equal(variables.length, 33);
  for (const [name, variable] of variables) {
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
