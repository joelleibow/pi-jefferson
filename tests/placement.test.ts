/**
 * The one rule that decides what a placement says, its two sentences and its two completion
 * predicates: driven through real reads and the real late join, because the rule's inputs are the
 * read's facts and the registry (design D3).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { FOUNDATIONAL_OPTIONS } from "../extensions/jefferson/components/instruments/instrument.ts";
import type { Configuration, Placement } from "../extensions/jefferson/configuration.ts";
import {
  pendingSentence,
  placementOutcome,
  stillPendingExtension,
  stillUnknownName,
  unknownSentence,
  type OutcomeFacts,
} from "../extensions/jefferson/placement.ts";
import type { Registry } from "../extensions/jefferson/registration.ts";
import { readThroughSource } from "./configuration-source.ts";

/** The outcome one placement reads, from the read's own facts and the registry the read used. */
function outcomeOf(
  read: { configuration: Configuration; registry: Registry },
  index = 0,
): ReturnType<typeof placementOutcome> {
  const placement = read.configuration.placements[index];
  assert.ok(placement, `placement ${index} exists in ${JSON.stringify(read.configuration.placements.map(one => one.written))}`);
  return placementOutcome(placement, read.configuration, read.registry);
}

/** The placement one row and position names, or a failure naming what the read held instead. */
function placementAt(read: { configuration: Configuration }, row: number, position: number): Placement {
  const found = read.configuration.placements.find(one => one.row === row && one.position === position);
  assert.ok(found, `no placement at ${row}:${position}`);
  return found;
}

test("redgreen P1 pending, then refused, through a real read and the real join", () => {
  // A definition whose format names an extension that has not registered is pending and never
  // refused; when that extension registers without the variable, the join refuses it alone (D3).
  const read = readThroughSource({
    instruments: { pomodoro: { format: "$nope.x" } },
    rows: [[{ instrument: "pomodoro" }]],
  });
  assert.deepEqual(outcomeOf(read), { kind: "pending", text: '"pomodoro" names nope, which has not registered' });
  assert.deepEqual(read.reported, [], "a pending instrument reports nothing");
  read.registry.accept("nope", {}, []);
  assert.deepEqual(outcomeOf(read), {
    kind: "refused",
    text: '"pomodoro"\'s format names $nope.x, which nope does not provide',
  });
  assert.deepEqual(read.configuration.pendingNamespaces.map(one => [one.written, one.extension]),
    [["pomodoro", "nope"]], "the pending entry stays beside the refusal");
});

test("redgreen P2 unknown, then pending, then a source", () => {
  // The three moments of one name: nothing holds it before its own extension registers, the settings
  // then wait on the extension its format names, and a registration makes it a source (design D3).
  const read = readThroughSource({
    instruments: { "taiknr.x": { format: "$openrouter.cost" } },
    rows: [[{ instrument: "taiknr.x" }]],
  });
  assert.deepEqual(outcomeOf(read), { kind: "unknown", text: '"taiknr.x" is not a known instrument' });
  read.registry.accept("taiknr", {}, [{ name: "taiknr.x", defaultFormat: "$openrouter.cost", options: FOUNDATIONAL_OPTIONS }]);
  assert.deepEqual(outcomeOf(read), { kind: "pending", text: '"taiknr.x" names openrouter, which has not registered' });
  read.registry.accept("openrouter", { cost: { text: () => "$0.10" } }, []);
  assert.deepEqual(outcomeOf(read), { kind: "source", text: "taiknr provides it" });
});

test("redgreen P3 a definition reads `the file defines it`, and the line keeps the row's spelling", () => {
  const read = readThroughSource({
    instruments: { pomodoro: { format: "$contextPercent" } },
    rows: [[{ instrument: "jefferson.custom.pomodoro" }]],
  });
  assert.deepEqual(outcomeOf(read), { kind: "source", text: "the file defines it" });
  assert.equal(placementAt(read, 1, 1).written, "jefferson.custom.pomodoro", "the spelling the row used");
  assert.equal(placementAt(read, 1, 1).full, "jefferson.custom.pomodoro", "and the name it means");
});

test("redgreen P4 one name written two ways in one row is two placements, each quoting its own", () => {
  const read = readThroughSource({ rows: [[{ instrument: "brnach" }, { instrument: "jefferson.default.brnach" }]] });
  assert.deepEqual(read.configuration.placements.map(one => one.written), ["brnach", "jefferson.default.brnach"]);
  assert.deepEqual(outcomeOf(read, 0), { kind: "unknown", text: '"brnach" is not a known instrument' });
  assert.deepEqual(outcomeOf(read, 1), { kind: "unknown", text: '"jefferson.default.brnach" is not a known instrument' });
});

test("redgreen P5 a refused blank under the default row is refused on every one of its ten lines", () => {
  // The file places no rows, and its settings for `blank` are refused: the default row's ten
  // placements each carry the refusal's own part (design D2, D3).
  const read = readThroughSource({ instruments: { blank: { format: "$taiknr.x" } } }, {
    before: registry => registry.accept("taiknr", {}, []),
  });
  assert.equal(read.configuration.placements.length, 10);
  const part = '"blank"\'s format names $taiknr.x, which taiknr does not provide';
  for (const [index] of read.configuration.placements.entries()) {
    assert.deepEqual(outcomeOf(read, index), { kind: "refused", text: part }, `placement ${index + 1}`);
    assert.equal(read.configuration.refusals.get("jefferson.default.blank"), part);
  }
});

test("redgreen P6 the two sentences the rule writes quote the spelling it is handed", () => {
  // The sentences are the warning's own words, quoted as `JSON.stringify` quotes them, so a name
  // holding a double quote reads as it is written (design D3).
  assert.equal(unknownSentence("po\"m"), "\"po\\\"m\" is not a known instrument");
  assert.equal(unknownSentence("model"), '"model" is not a known instrument');
  assert.equal(pendingSentence("model", "taiknr"), '"model" names taiknr, which has not registered');
  assert.equal(pendingSentence("po\"m", "nope"), "\"po\\\"m\" names nope, which has not registered");
});

test("redgreen P7 the two completion predicates read the one registry", () => {
  const read = readThroughSource({ rows: [[{ instrument: "brnach" }, { instrument: "model" }]] });
  assert.equal(stillUnknownName("jefferson.default.brnach", read.registry), true, "no declaration answers it");
  assert.equal(stillUnknownName("jefferson.default.model", read.registry), false, "a shipped instrument answers");
  assert.equal(stillPendingExtension("taiknr", read.registry), true, "an extension that has not registered");
  assert.equal(stillPendingExtension("jefferson", read.registry), false);
  read.registry.accept("taiknr", {}, []);
  assert.equal(stillPendingExtension("taiknr", read.registry), false, "and one that has");
  read.registry.clearProvided();
  assert.equal(stillPendingExtension("taiknr", read.registry), true, "a cleared provider answers nothing");
  assert.equal(stillUnknownName("taiknr.savings", read.registry), true);
  assert.equal(stillUnknownName("jefferson.default.model", read.registry), false, "Jefferson's own stay");
});

test("redgreen P8 an instrument whose extension never registers is never refused", () => {
  // Its settings cannot be judged, so the line waits rather than showing a refusal it never earned:
  // no row is lost while an extension is absent (design D3).
  const read = readThroughSource({
    instruments: { pomodoro: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "pomodoro" }]],
  });
  assert.deepEqual(outcomeOf(read), { kind: "pending", text: '"pomodoro" names taiknr, which has not registered' });
  assert.deepEqual(read.reported, [], "and nothing is reported");
  assert.deepEqual(read.configuration.refusals.size, 0, "nothing is refused");
  assert.deepEqual(read.configuration.unknownNames, [], "and the definition is never unknown either");
});

test("redgreen P9 a format naming two unregistered extensions gives both sentences in the read's order", () => {
  const read = readThroughSource({
    instruments: { model: { format: "$taiknr.saved $openrouter.cost" } },
    rows: [[{ instrument: "model" }]],
  });
  assert.deepEqual(outcomeOf(read), {
    kind: "pending",
    text: '"model" names taiknr, which has not registered; "model" names openrouter, which has not registered',
  });
  read.registry.accept("taiknr", { saved: { text: () => "$4.10" } }, []);
  assert.deepEqual(outcomeOf(read), { kind: "pending", text: '"model" names openrouter, which has not registered' });
});

test("redgreen readiness-R1-4 an instrument past its row's tenth still says whose it is", () => {
  // Not drawn is no outcome kind: the rule answers for a placement with no holder exactly as it does
  // for one the footer draws, and only the value column says the footer draws nothing (design D7).
  const eleven = Array.from({ length: 10 }, () => ({ instrument: "blank" }));
  const known = readThroughSource({ rows: [[...eleven, { instrument: "model" }]] });
  assert.equal(placementAt(known, 1, 11).holder, undefined, "the eleventh has no holder");
  assert.deepEqual(placementOutcome(placementAt(known, 1, 11), known.configuration, known.registry),
    { kind: "source", text: "Jefferson ships it" });
  const unknown = readThroughSource({ rows: [[...eleven, { instrument: "nope" }]] });
  assert.deepEqual(placementOutcome(placementAt(unknown, 1, 11), unknown.configuration, unknown.registry),
    { kind: "unknown", text: '"nope" is not a known instrument' });
});

test("redgreen placementOutcome a name both defined and provided reads as a definition", () => {
  // The branch order changes no outcome: a definition is checked first inside the last two branches,
  // because a definition's name is never a registry key (design D3).
  const read = readThroughSource({
    instruments: { pomodoro: { format: "$contextPercent" } },
    rows: [[{ instrument: "pomodoro" }]],
  });
  const facts: OutcomeFacts = read.configuration;
  assert.deepEqual(placementOutcome(placementAt(read, 1, 1), facts, read.registry),
    { kind: "source", text: "the file defines it" });
});
