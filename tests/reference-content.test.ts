/**
 * The reference's content builder: what one frame of the `/jefferson` overlay shows, from one
 * sample and the registry. Pure — the sample and the sets arrive as values — so every line the view
 * draws is asserted here without a terminal (design D8, D9, D13).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReadingsView } from "../extensions/jefferson/data/field-value.ts";
import { adaptProvidedVariables } from "../extensions/jefferson/components/instruments/instrument-binding.ts";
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
