/**
 * The reference's content builder: what one frame of the `/jefferson` overlay shows, from one
 * sample and the registry. Pure — the sample and the sets arrive as values — so every line the view
 * draws is asserted here without a terminal (design D8, D9, D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReadingsView } from "../extensions/jefferson/data/field-value.ts";
import { adaptProvidedVariables } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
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
import { collapse } from "../extensions/jefferson/format.ts";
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
