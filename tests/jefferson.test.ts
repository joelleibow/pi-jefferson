import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import type { SessionEntry } from "@earendil-works/pi-coding-agent";
import type { ReadingsView } from "../extensions/jefferson/data/field-value.ts";
import { stripTerminalSequences, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

import { DEFAULT_CELL_TEXT } from "../extensions/jefferson/components/instruments/instrument.ts";
import { listedModifiers } from "../extensions/jefferson/format.ts";
import { VERSION } from "../extensions/jefferson.ts";
import { FOREGROUNDS, fakeTheme, themeFor } from "./fake-theme.ts";
import {
  blankRows, harness, useTempAgentDir, writeAgentDocument, writeProjectDocument,
  type FakeSession, type Harness,
} from "./session-harness.ts";

/**
 * Tests live in `tests/`, never beside the extension.
 *
 * Pi loads the files `package.json`'s `pi.extensions` names, and nothing else: an entry is a
 * declared path, never a directory walk. A test here is loaded by `node --test`, which is why the
 * shipped tree's export surface is pinned below rather than scanned for files.
 */

/** The framing the host wraps around each child it composes: a style reset and a hyperlink reset. */
const FRAME = "\x1b[0m\x1b]8;;\x07";

/** A line with the host's framing removed, for assertions about what a reader sees. */
function visible(line: string): string {
  return line.replaceAll(FRAME, "");
}

test("registers exactly one command", () => {
  assert.deepEqual([...harness().commands.keys()], ["jefferson"]);
});

/** A rendered overlay line's visible text, with the host's framing and every escape dropped. */
function drawn(line: string): string {
  return stripTerminalSequences(visible(line));
}

/** The overlay's inner text: the frame's edge and its space on each side taken off. */
function inside(line: string): string {
  return drawn(line).slice(2, -2);
}

/** The one overlay a session opened, or a failure naming what it opened instead. */
function onlyOverlay(session: FakeSession) {
  assert.equal(session.overlays.length, 1, "the command opened one overlay");
  const overlay = session.overlays[0]!;
  assert.ok(overlay.component, "the overlay has a component to render");
  return overlay;
}

/** The line naming a variable, and the `Shows` column's text on it, read at the header's columns. */
function showsOf(lines: readonly string[], name: string): string {
  const header = lines.map(inside).find(text => text.trimStart().startsWith("name"));
  assert.ok(header !== undefined, "the column header is drawn");
  const from = header.indexOf("shows");
  const to = header.indexOf("number");
  assert.ok(from !== -1 && to > from, "the shows column is drawn");
  const line = lines.find(one => inside(one).trimStart().replace(/^✦ /, "").startsWith(`${name} `));
  assert.ok(line !== undefined, `no line named ${name} in ${JSON.stringify(lines.map(inside))}`);
  return inside(line).slice(from, to).trim();
}


/** The picture's `row 1` line with every escape code dropped, as a reader sees it. */
function rowOneOf(lines: readonly string[]): string {
  const line = lines.find(one => inside(one).trimStart().startsWith("row 1"));
  assert.ok(line !== undefined, `no \`row 1\` line in ${JSON.stringify(lines.map(inside))}`);
  const inner = inside(line).trimStart().replace(/^row 1\s*│\s*/, "");
  const cut = inner.lastIndexOf("│");
  return (cut === -1 ? inner : inner.slice(0, cut)).trim();
}

/**
 * One escape sequence's end, read by its grammar: a CSI runs to its final byte, and an OSC or APC to
 * BEL or to `ESC \`. A reader that ran every escape to its next `m` would read the host's own frame
 * (`\x1b]8;;\x07`) as swallowing the cell's text up to some later `m` (design D4).
 */
function escapeEnd(line: string, at: number): number {
  const lead = line[at + 1];
  if (lead === "[") {
    let end = at + 2;
    while (end < line.length && (line.charCodeAt(end) < 0x40 || line.charCodeAt(end) > 0x7e)) end++;
    return Math.min(end + 1, line.length);
  }
  if (lead === "]" || lead === "_") {
    for (let end = at + 2; end < line.length; end++) {
      if (line[end] === "\x07") return end + 1;
      if (line[end] === "\x1b" && line[end + 1] === "\\") return end + 2;
    }
    return line.length;
  }
  return Math.min(at + 2, line.length);
}

/** The text a line draws underlined, read on the raw line so the underline is still there to read. */
function underlinedOf(lines: readonly string[]): string {
  const line = lines.find(one => inside(one).trimStart().startsWith("row 1"));
  assert.ok(line !== undefined, `no \`row 1\` line in ${JSON.stringify(lines.map(inside))}`);
  let text = "";
  let underlined = false;
  for (let at = 0; at < line.length;) {
    if (line[at] === "\x1b") {
      const stop = escapeEnd(line, at);
      const code = line.slice(at, stop);
      if (code === "\x1b[4m") underlined = true;
      else if (code === "\x1b[24m" || code === "\x1b[0m") underlined = false;
      at = stop;
      continue;
    }
    if (underlined) text += line[at];
    at += 1;
  }
  return text;
}

/** One card field's value on the frame, or a failure naming the fields it drew. */
function cardFieldOf(lines: readonly string[], key: string): string {
  const line = lines.find(one => inside(one).trimStart().replace(/^│\s*/, "").startsWith(key));
  assert.ok(line !== undefined, `no ${key} field in ${JSON.stringify(lines.map(inside))}`);
  const inner = inside(line).trimStart().replace(/^│\s*/, "");
  const cut = inner.lastIndexOf("│");
  return (cut === -1 ? inner : inner.slice(0, cut)).trim().slice(key.length).trim();
}

test("redgreen S10 Rows' value follows a report with no key pressed", async (t) => {
  // The overlay and the footer are handed the same TUI, so a push asks for one frame and the next
  // frame's Rows draws the new value (council ruling 17; design D4, D6).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { format: "$taiknr.contextTokens" } },
    rows: [[{ instrument: "model" }]],
  });
  const pi = harness();
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 220, columns: 160 },
    afterSessionStart: (_running, events) => {
      events.emit("jefferson:registration", {
        extension: "taiknr",
        fields: { contextTokens: "number" },
        variables: {
          contextTokens: {
            text: (readings: ReadingsView) => typeof readings.contextTokens === "number" ? `${readings.contextTokens}` : undefined,
          },
        },
        instruments: [],
      });
      events.emit("jefferson:update", { extension: "taiknr", field: "contextTokens", value: 125_000 });
    },
  });
  await session.command();
  const overlay = onlyOverlay(session);
  overlay.component!.render(120);
  overlay.component!.handleInput("r");
  const before = overlay.component!.render(120);
  assert.equal(rowOneOf(before), "Model: 125000");
  const repaints = session.repaints();
  pi.events.emit("jefferson:update", { extension: "taiknr", field: "contextTokens", value: 130_000 });
  const next = overlay.component!.render(120);
  assert.equal(session.repaints(), repaints + 1, "the push asks the shared TUI for one frame");
  assert.equal(rowOneOf(next), "Model: 130000",
    "and the next frame draws the new value with no key pressed");
});

test("redgreen readiness-R2-4 a provider's throw while Rows draws is contained exactly once", async (t) => {
  // The footer's render and Rows' draw record the same sentence under the same scope and kind, so the
  // ledger delivers one notice, and the line keeps the top level's format (design D4, D7).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { format: "$taiknr.saved" } },
    rows: [[{ instrument: "model" }, { instrument: "branch" }]],
  });
  const pi = harness();
  pi.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { saved: "string" },
    variables: {
      saved: {
        text: () => ({ get then(): never { throw new Error("provider getter"); } }),
      },
    },
    instruments: [],
  });
  const session = await pi.start({ model: { provider: "anthropic", id: "claude-opus-4" }, terminal: { rows: 220, columns: 160 } });
  session.lines(80);
  await session.command();
  const overlay = onlyOverlay(session);
  overlay.component!.render(120);
  overlay.component!.handleInput("r");
  const lines = overlay.component!.render(120);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(session.notified,
    [{ message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" }]);
  // The card's format field keeps the top level's written format, and the picture draws no value.
  assert.equal(cardFieldOf(lines, "format"), "$taiknr.saved", "the top level's format");
  assert.equal(rowOneOf(lines), "", "and the drawing cell carries no value");
  // The raw line, because `inside` has already dropped the codes: nothing drew, so nothing is
  // underlined and no anchor was reported (design D4, D7).
  assert.equal(lines.some(line => line.includes("\x1b[4m")), false, "no underline, because nothing drew");
});

test("redgreen S9 the command's description names the four sections it shows", () => {
  // The description says what the overlay shows now, so it names the sections rather than one of them
  // (design D10; `michael-orientation.md` trap 17).
  assert.equal(harness().commands.get("jefferson")?.description,
    "Show variables, instruments, rows and modifiers over the transcript");
});

test("E1 the jefferson command opens the reference overlay on Jefferson's tab", async (t) => {
  useTempAgentDir(t);
  const pi = harness();
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
    sessionName: "demo",
    branch: "main",
    statuses: [["job", "running"]],
    terminal: { rows: 220, columns: 160 },
    afterSessionStart: (_running, events) => {
      events.emit("jefferson:registration", {
        extension: "taiknr",
        variables: { contextTokens: { text: () => "125000" } },
        instruments: [],
      });
    },
  });
  await session.command("");
  const overlay = onlyOverlay(session);
  // The overlay's options: one object, and the geometry it holds.
  assert.equal(overlay.options?.overlay, true);
  assert.deepEqual(overlay.options?.overlayOptions, { anchor: "center", width: "90%", minWidth: 78, margin: 1 });
  const lines = overlay.component!.render(78);
  // Jefferson's own tab: one table, four lowercase column names, and every line under its heading.
  const header = lines.find(line => inside(line).trimStart().startsWith("name"));
  assert.ok(header !== undefined, "the table's column header is drawn");
  for (const name of ["name", "shows", "number", "meaning"]) {
    assert.equal(inside(header).split(name).length - 1, 1, `${name} appears once`);
  }
  assert.ok(lines.some(line => inside(line).includes("Model")), "its first heading");
  assert.equal(showsOf(lines, "$model"), "claude-opus-4", "the live sample's text for that variable");
  assert.equal(showsOf(lines, "$thinking"), "high");
  assert.equal(showsOf(lines, "$branch"), "main");
  assert.equal(showsOf(lines, "$status"), "running");
  // No version is drawn anywhere: `VERSION` is `0.0.0-alpha` while `package.json` says `0.1.1`.
  assert.equal(lines.some(line => inside(line).includes(VERSION)), false);
  // taiknr's tab comes after Jefferson's, reached with the tab key.
  const strip = inside(lines.find(line => inside(line).includes("◆")) ?? "");
  assert.ok(strip.includes("◆ Jefferson"), "the strip marks Jefferson");
  assert.ok(strip.includes("◇ taiknr"), "and names taiknr after it");
  overlay.component!.handleInput("\t");
  const taiknr = overlay.component!.render(78);
  assert.ok(taiknr.some(line => inside(line).includes("✦ from your extension taiknr · write them as $taiknr.‹variable›")));
  assert.equal(showsOf(taiknr, "$taiknr.contextTokens"), "125000", "with the text the extension reports now");
  // Escape closes the overlay, and pi's `done` settles its promise.
  overlay.component!.handleInput("\u001b");
  assert.equal(overlay.closed(), true);
  await overlay.result;
  // Nothing of the reference reached the transcript.
  assert.deepEqual(session.notified, [], "the reference writes nothing into the transcript");
});

test("E1 a session where no extension registered names Jefferson alone", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  await session.command();
  const overlay = onlyOverlay(session);
  const lines = overlay.component!.render(78);
  const strip = lines.find(line => inside(line).includes("◆"));
  assert.ok(strip !== undefined);
  assert.equal(inside(strip).trim(), "◆ Jefferson   tab ⇥ for more", "Jefferson's is the only tab");
  assert.equal(inside(strip).includes("◇"), false, "and there is no second one");
});

test("E2 an argument asks for nothing else", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  await session.command("variables");
  const overlay = onlyOverlay(session);
  assert.deepEqual(overlay.options?.overlayOptions, { anchor: "center", width: "90%", minWidth: 78, margin: 1 },
    "the same overlay, whichever argument follows");
  assert.deepEqual(session.notified, []);
});

test("The Shows column is the variable's own text", async (t) => {
  // A format the user wrote changes no variable's text: the `Shows` column keeps the provider's own
  // words while a row renders the user's, and no column appears for the two states (the living
  // statusline requirement this change leaves standing).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      recallState: { label: "Recall:", format: "$taiknr.recallRunning", active: "on call", inactive: "round over" },
    },
    rows: [[{ instrument: "recallState" }]],
  });
  const pi = harness();
  pi.events.emit("jefferson:registration", {
    extension: "taiknr",
    fields: { recallRunning: "boolean" },
    variables: { recallRunning: { text: () => "deciding" } },
    instruments: [],
  });
  pi.events.emit("jefferson:update", { extension: "taiknr", field: "recallRunning", value: true });
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 220, columns: 160 },
  });

  await session.command();
  const overlay = onlyOverlay(session);
  // A key acts on the frame the user has seen, so render once before pressing it (design D10).
  overlay.component!.render(76);
  overlay.component!.handleInput("\t");
  const lines = overlay.component!.render(76);
  assert.equal(showsOf(lines, "$taiknr.recallRunning"), "deciding", "the provider's own word");
  assert.equal(lines.some(line => inside(line).includes("on call")), false, "the user's words change no text");
  const header = lines.find(line => inside(line).trimStart().startsWith("name"));
  assert.ok(header !== undefined, "the column header is drawn");
  assert.equal(/active|inactive/.test(inside(header)), false, "no column for the two states");
});

test("E3 an unknown value shows as nothing, and carries no placeholder", async (t) => {
  // No notice is held and no branch is carried in this session, so both lines' `Shows` are empty.
  useTempAgentDir(t);
  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 220, columns: 160 },
  });
  await session.command();
  const lines = onlyOverlay(session).component!.render(160);
  assert.equal(showsOf(lines, "$notice"), "");
  assert.equal(showsOf(lines, "$branch"), "");
});

test("E4 outside TUI mode the command reports that no footer is installed, and opens nothing", async (t) => {
  useTempAgentDir(t);
  for (const mode of ["rpc", "json", "print"]) {
    const session = await harness().start({ mode });
    await session.command();
    assert.deepEqual(session.notified,
      [{ message: "pi-jefferson — no statusline footer is installed.", type: "info" }], mode);
    assert.equal(session.overlays.length, 0, `${mode} opens no overlay`);
  }
});

test("E5 once the footer is released the command reports that no footer is installed", async (t) => {
  // The host disposes the footer when another extension sets its own, and the session's shutdown
  // releases it too: either way no Jefferson footer is installed, so no overlay opens.
  useTempAgentDir(t);
  const told = async (release: (pi: Harness, session: FakeSession) => void): Promise<FakeSession> => {
    const pi = harness();
    const session = await pi.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
    release(pi, session);
    await session.command();
    return session;
  };
  for (const [label, released] of [
    ["the host disposed the footer", await told((_pi, session) => session.footers.at(-1)?.dispose?.())],
    ["the session shut down", await told(pi => pi.dispatch({ type: "session_shutdown", reason: "quit" }))],
  ] as const) {
    assert.deepEqual(released.notified,
      [{ message: "pi-jefferson — no statusline footer is installed.", type: "info" }], label);
    assert.equal(released.overlays.length, 0, `${label}: no overlay opens`);
  }
});

test("E6 the overlay keeps every line on screen at every terminal height", async (t) => {
  // D3's table through the harness: the line count is the terminal's rows less twice the margin the
  // command passed, floored at 1, and the last line is the bottom edge.
  useTempAgentDir(t);
  const noArt = (rows: readonly string[]): boolean => rows.some(line => /[█▀▄]/.test(inside(line)));
  const cases: ReadonlyArray<[rows: number, lines: number, art: boolean]> = [
    [31, 29, true], [29, 27, true], [28, 26, false], [26, 24, false],
    [6, 4, false], [4, 2, false], [3, 1, false], [2, 1, false],
  ];
  for (const [height, count, art] of cases) {
    const session = await harness().start({
      model: { provider: "anthropic", id: "claude-opus-4" },
      terminal: { rows: height, columns: 120 },
    });
    await session.command();
    const overlay = onlyOverlay(session);
    const margin = (overlay.options?.overlayOptions?.margin as number | undefined) ?? 0;
    assert.equal(margin, 1, "the margin the command passed");
    const lines = overlay.component!.render(160);
    assert.equal(lines.length, Math.max(1, height - margin * 2), `${height} rows: ${lines.length} lines`);
    if (count !== undefined) assert.equal(lines.length, count, `${height} rows: D3's count`);
    assert.equal(noArt(lines), art, `${height} rows: ${art ? "the art is drawn" : "no art"}`);
    if (height === 31) assert.ok(drawn(lines.at(-1)!).startsWith("╰"), "the last line is the bottom edge");
    if (height === 6) {
      assert.ok(drawn(lines[0]!).startsWith("╭"), "6 rows: the top edge");
      assert.ok(inside(lines[1]!).includes("✦ "), "6 rows: the highlighted line");
      assert.ok(inside(lines[2]!).includes("j k  move"), "6 rows: the hints");
      assert.ok(drawn(lines[3]!).startsWith("╰"), "6 rows: the bottom edge");
    }
    if (height === 4) {
      assert.ok(inside(lines[0]!).includes("✦ "), "4 rows: the highlighted line, and no edge");
      assert.ok(inside(lines[1]!).includes("j k  move"), "4 rows: then the hints");
    }
    if (height === 3 || height === 2) {
      assert.ok(inside(lines[0]!).includes("✦ "), `${height} rows: the highlighted line alone`);
      assert.equal(lines.some(line => inside(line).includes("j k  move")), false, `${height} rows: no hints`);
    }
  }
  // Rows keeps a taller floor, so its band's threshold is its own: 35 terminal rows and not 34.
  for (const [height, art] of [[35, true], [34, false]] as const) {
    const rows = await harness().start({
      model: { provider: "anthropic", id: "claude-opus-4" },
      terminal: { rows: height, columns: 120 },
    });
    await rows.command();
    const overlay = onlyOverlay(rows);
    overlay.component!.render(160);
    overlay.component!.handleInput("r");
    const drawn = overlay.component!.render(160);
    assert.equal(noArt(drawn), art, `Rows at ${height} terminal rows: ${art ? "the band is drawn" : "no band"}`);
    assert.equal(drawn.length, height - 2, `${height} rows: the frame keeps its height`);
  }
  // A terminal reporting no height at all: the rows closure answers `undefined`, and nine lines.
  const none = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" }, terminal: { rows: 0, columns: 120 } });
  await none.command();
  const lines = onlyOverlay(none).component!.render(160);
  assert.equal(lines.length, 9, "nine lines, and no art on a guess");
  assert.equal(noArt(lines), false);
  assert.ok(inside(lines.at(-2)!).includes("j k  move"), "the hints are the row above the edge");
});

test("E7 a provider's report redraws the overlay with no key pressed", async (t) => {
  // Every push already asks the shared TUI for a frame, and pi composites every visible overlay on
  // every frame: the overlay and the footer are handed the same TUI (design D12; council ruling 12).
  useTempAgentDir(t);
  const pi = harness();
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 220, columns: 160 },
    afterSessionStart: (_running, events) => {
      events.emit("jefferson:registration", {
        extension: "taiknr",
        fields: { contextTokens: "number" },
        variables: { contextTokens: { text: (readings: ReadingsView) => typeof readings.contextTokens === "number" ? `${readings.contextTokens}` : undefined } },
        instruments: [],
      });
      events.emit("jefferson:update", { extension: "taiknr", field: "contextTokens", value: 125_000 });
    },
  });
  await session.command();
  const overlay = onlyOverlay(session);
  overlay.component!.render(76);
  overlay.component!.handleInput("\t");
  const before = overlay.component!.render(76);
  assert.equal(showsOf(before, "$taiknr.contextTokens"), "125000");
  const repaints = session.repaints();
  pi.events.emit("jefferson:update", { extension: "taiknr", field: "contextTokens", value: 130_000 });
  assert.equal(session.repaints(), repaints + 1, "the push asks the shared TUI for one frame");
  assert.equal(showsOf(overlay.component!.render(160), "$taiknr.contextTokens"), "130000",
    "and the next frame shows it, with no key pressed");
});

test("E8 the overlay leaves the footer's timed piece alone", async (t) => {
  // The overlay starts no timer and clears none: the footer's timed piece keeps its own, counted the
  // way the footer's own case counts it (design D12; spec "The footer's timed piece").
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { format: "$timed(model, 5)" } },
    rows: [[{ instrument: "llm" }]],
  });
  const timeouts: Array<{ handle: unknown }> = [];
  const cleared: unknown[] = [];
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  t.mock.method(globalThis, "setTimeout", (callback: () => void, delayMs?: number) => {
    const handle = realSetTimeout(callback, delayMs);
    timeouts.push({ handle });
    return handle;
  });
  t.mock.method(globalThis, "clearTimeout", (handle: Parameters<typeof realClearTimeout>[0]) => {
    cleared.push(handle);
    realClearTimeout(handle);
  });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const before = timeouts.length;
  session.lines(80);
  assert.equal(timeouts.length - before, 1, "one footer render arms one timer");
  const armed = timeouts.at(-1)!;
  await session.command();
  const overlay = onlyOverlay(session);
  const armedCount = timeouts.length;
  for (let frame = 0; frame < 5; frame++) overlay.component!.render(160);
  assert.equal(timeouts.length, armedCount, "five frames of the overlay arm no timer");
  assert.equal(cleared.includes(armed.handle), false, "and the footer's handle is never cleared");
  session.footers.at(-1)?.dispose?.();
});

test("redgreen look-rows-timed Rows open over a showing timed piece arms no timer, and the footer's piece still hides on time", async (t) => {
  // Rows draws the footer through a reader that expires nothing, so five frames of it arm no timer,
  // the footer's own armed handle is never cleared, and the footer's piece still hides on time
  // (design D4, D7; spec "Rows open over a showing timed piece").
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { format: "$timed(model, 1)" } },
    rows: [[{ instrument: "llm" }]],
  });
  const timeouts: Array<{ handle: unknown }> = [];
  const cleared: unknown[] = [];
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  t.mock.method(globalThis, "setTimeout", (callback: () => void, delayMs?: number) => {
    const handle = realSetTimeout(callback, delayMs);
    timeouts.push({ handle });
    return handle;
  });
  t.mock.method(globalThis, "clearTimeout", (handle: Parameters<typeof realClearTimeout>[0]) => {
    cleared.push(handle);
    realClearTimeout(handle);
  });
  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 60, columns: 120 },
  });
  session.lines(120);
  const armed = timeouts.at(-1);
  assert.ok(armed !== undefined, "the footer armed its piece");
  await session.command();
  const overlay = onlyOverlay(session);
  overlay.component!.render(120);
  overlay.component!.handleInput("r");
  const armedCount = timeouts.length;
  for (let frame = 0; frame < 5; frame++) overlay.component!.render(120);
  assert.equal(timeouts.length, armedCount, "five frames of Rows arm no timer");
  assert.equal(cleared.includes(armed.handle), false, "and the footer's handle is never cleared");
  // The footer's piece still hides once its own seconds have passed.
  await new Promise(resolve => realSetTimeout(resolve, 1_200));
  assert.equal(stripTerminalSequences(session.lines(120)[0] ?? "").includes("claude-opus-4"), false,
    "the footer's piece hides on time");
  session.footers.at(-1)?.dispose?.();
});

test("redgreen look-picture-span the underlined span is exactly the picked instrument's own text", async (t) => {
  // The band and the underline land on the picked placement's own columns, which takes reading the
  // picture line's codes by their grammar and its text by grapheme: the host frames every cell in
  // `\x1b[0m\x1b]8;;\x07`, and a wide glyph takes two columns (design D4).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      first: { format: "alpha", label: "" },
      wide: { format: "\u{1F469}\u200D\u{1F4BB}", label: "" },
      second: { format: "gamma", label: "" },
    },
    rows: [[{ instrument: "first" }, { instrument: "wide" }, { instrument: "second" }]],
  });
  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 60, columns: 120 },
  });
  await session.command();
  const overlay = onlyOverlay(session);
  overlay.component!.render(120);
  overlay.component!.handleInput("r");
  const first = overlay.component!.render(120);
  assert.ok(first.map(inside).some(line => line.trimStart().startsWith("row 1")), "the picture's first row draws");
  assert.equal(underlinedOf(first), "alpha", "the first placement is underlined while it is picked");
  // The picture is laid out at the frame's own inner width, which only the session's content closure
  // carries from the view to the builder: its top edge ends two columns short of that width (D3, D7).
  const edge = first.map(inside).find(line => line.trimStart().startsWith("╭"));
  assert.ok(edge !== undefined, "the picture's top edge draws");
  assert.equal(visibleWidth(edge.trimEnd()), 120 - 4 - 2, "and spans the frame's inner width less its right inset");
  overlay.component!.handleInput("j");
  overlay.component!.handleInput("j");
  const third = overlay.component!.render(120);
  assert.equal(underlinedOf(third), "gamma", "and the third after two j, past a wide glyph");
});

test("E9 a rejected custom is reported once as a warning, and pi keeps running", async (t) => {
  useTempAgentDir(t);
  for (const [reason, message] of [
    [new Error("boom"), "pi-jefferson: the reference could not open: boom"],
    ["no overlay here", "pi-jefferson: the reference could not open."],
  ] as const) {
    const session = await harness().start({
      model: { provider: "anthropic", id: "claude-opus-4" },
      overlayRejects: { reason },
    });
    await session.command();
    assert.deepEqual(session.notified, [{ message, type: "warning" }]);
    assert.equal(session.overlays.length, 0, "and no overlay is recorded");
  }
});

test("E10 the command does not await the overlay's promise", async (t) => {
  // An idle `/jefferson` runs inside pi's input loop, and pi leaves an overlay's promise pending
  // when it removes the overlay: an awaited one would queue input forever (design D11).
  useTempAgentDir(t);
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  await session.command();
  assert.equal(session.overlays[0]?.closed(), false);
  await session.command();
  assert.equal(session.overlays.length, 2, "a second run opens a second overlay");
  assert.equal(session.overlays[1]?.closed(), false);
  assert.equal(session.overlays[0]?.closed(), false, "while the first is still open");
});

test("E12 with no live sample the overlay keeps drawing, and every value is unknown", async (t) => {
  // The footer is released, so the store reads no instant: the frame still draws, nothing throws,
  // and no value from before the release is shown (design D8; spec "No live sample").
  useTempAgentDir(t);
  const pi = harness();
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    terminal: { rows: 220, columns: 160 },
    afterSessionStart: (_running, events) => {
      events.emit("jefferson:registration", {
        extension: "taiknr",
        fields: { contextTokens: "number" },
        variables: { contextTokens: { text: () => "125000" } },
        instruments: [],
      });
      events.emit("jefferson:update", { extension: "taiknr", field: "contextTokens", value: 125_000 });
    },
  });
  await session.command();
  const overlay = onlyOverlay(session);
  assert.equal(showsOf(overlay.component!.render(160), "$model"), "claude-opus-4", "a live sample first");
  session.footers.at(-1)?.dispose?.();
  const after = overlay.component!.render(160);
  assert.ok(drawn(after[0]!).startsWith("╭"), "the first line is still the top edge");
  const text = after.map(inside).join("\n");
  assert.equal(text.includes("125000"), false, "no value from before the release");
  assert.equal(text.includes("claude-opus-4"), false);
  assert.deepEqual(session.notified, [], "and nothing is reported");
});

test("a session_shutdown runs the release, so the session's subscriptions are taken", async (t) => {
  const pi = harness();
  const session = await pi.start();
  const events = session.subscriptions.map((subscription) => subscription.event);
  for (const subscription of session.subscriptions) assert.equal(subscription.calls, 0, `${subscription.event} is held`);
  pi.dispatch({ type: "session_shutdown", reason: "reload" });
  for (const subscription of session.subscriptions) assert.equal(subscription.calls, 1, `${subscription.event} is released`);
  assert.ok(events.length > 0, "the session subscribed to its events");
  t.diagnostic(events.join(", "));
});

test("the session_start handler installs the footer in TUI mode", async (t) => {
  // No document at all: the default row, one row of one line and nothing above it.
  useTempAgentDir(t);
  const session = await harness().start();
  assert.equal(session.footers.length, 1);
  assert.deepEqual(session.notified, []);
  const lines = session.lines(80);
  assert.equal(lines.length, 1, "the default row renders as one line");
  assert.equal(visibleWidth(lines[0] ?? ""), 80);
});

test("the session_start handler does not install a footer outside TUI mode", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start({ mode: "print" });
  assert.equal(session.footers.length, 0);
});

test("the footer is re-installed on every session_start", async (t) => {
  useTempAgentDir(t);
  const h = harness();
  const first = await h.start({ reason: "startup" });
  const second = await h.start({ reason: "reload" });
  assert.equal(first.footers.length, 1);
  assert.equal(second.footers.length, 1);
});

test("a trusted project's document wins end to end", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {});
  const cwd = mkdtempSync(join(tmpdir(), "jefferson-cwd-"));
  writeProjectDocument(cwd, { rows: blankRows(2) });

  const session = await harness().start({ cwd, trusted: true });
  assert.equal(session.footers.length, 1);
  const lines = session.lines(80);
  assert.equal(lines.length, 3, "the project's two rows render, with an empty line between them");
  assert.equal(lines[1], "", "the gap line is a bare empty line");
});

test("a rowGap read from the document reaches the footer startUp installs", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: blankRows(2), rowGap: 2 });

  const session = await harness().start();
  const lines = session.lines(80);
  assert.equal(lines.length, 4, "two rows and two empty lines between them");
  assert.deepEqual([lines[1], lines[2]], ["", ""], "the gap lines are bare empty lines");
  assert.equal(visibleWidth(lines[0] ?? ""), 80);
  assert.equal(visibleWidth(lines[3] ?? ""), 80);
});

test("a rejected configuration warns and still installs the default row", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { cells: [{ instrument: "blank" }], rows: [{}] });

  const session = await harness().start();
  assert.equal(session.notified.length, 1);
  assert.equal(session.notified[0]?.type, "warning");
  const lines = session.lines(80);
  assert.equal(lines.length, 1, "the default row renders as one line");
  // One row of 10 cells at 80 columns: 8 columns each of the truncated placeholder.
  // Ten 8-column cells of the placeholder; the host's framing between cells is covered by
  // tests/row-renderer.test.ts, so this asserts what a reader sees.
  const cellText = truncateToWidth(DEFAULT_CELL_TEXT, 8).replace(/\x1b\[[0-9;]*m/g, "");
  assert.equal(visible(lines[0] ?? "").replace(/\x1b\[[0-9;]*m/g, ""), cellText.repeat(10));
  assert.equal(visibleWidth(lines[0] ?? ""), 80);
});

test("a rows list of entry lists renders one line per row, with the gap between them", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }], [{ instrument: "thinking" }]] });

  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" }, thinkingLevel: "high" });
  const lines = session.lines(80);
  assert.equal(lines.length, 3, "the two rows and one empty line between them");
  assert.equal(lines[1], "", "the gap line is a bare empty line");
  assert.equal(stripTerminalSequences(lines[0] ?? ""), "Model: anthropic/claude-opus-4".padEnd(80));
  assert.equal(stripTerminalSequences(lines[2] ?? ""), "Thinking: High".padEnd(80));
  assert.deepEqual(session.notified, [], "the document is accepted without a word");
});

test("a 0.12.0 document is rejected end to end, in one toast that shows the rows form", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { cells: [{ instrument: "model" }] });

  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [{
    message: `pi-jefferson: ${join(agentDir, "pi-jefferson.json")} was rejected (a row at the top level is retired; declare rows as {"rows": [[{"instrument": "model"}]]} and drop any top-level id or distribution); rendering the default row`,
    type: "warning",
  }]);
  assert.equal(session.lines(80).length, 1, "the default row renders as one line");
});

test("the branch, session and status cells render their labels at their alignments end to end", async (t) => {
  const agentDir = useTempAgentDir(t);
  // Content sizing gives spare columns only to a row's absorber, so each entry is its own row's
  // only cell and takes the whole row: that is the spare room each alignment needs to show.
  writeAgentDocument(agentDir, {
    rowGap: 0,
    rows: [
      [{ instrument: "branch", align: "left" }],
      [{ instrument: "session", align: "center" }],
      [{ instrument: "status", align: "right" }],
    ],
  });

  // The host's footer data as the factory receives it: the branch, the name, and the statuses.
  const session = await harness().start({
    branch: "main",
    sessionName: "docs",
    statuses: [["b", "idle"], ["a", "3 tasks"]],
  });

  const lines = session.lines(80);
  assert.equal(lines.length, 3, "one line per row, and no empty line between them");
  for (const line of lines) assert.equal(visibleWidth(line), 80);
  const [left = "", centred = "", right = ""] = lines.map(stripTerminalSequences);
  // The left cell is flush with the row's edge, the centred one splits its pad across both sides,
  // and the right one ends at the row's right edge.
  assert.equal(left.indexOf("Branch: main"), 0, "the left cell is flush with the row's left edge");
  assert.equal(centred.indexOf("Session: docs"), 33, "the centred cell splits 67 columns of pad, 33 to the left");
  assert.equal(
    right.indexOf("Status: 3 tasks idle") + "Status: 3 tasks idle".length,
    80,
    "the right cell ends at the row's right edge",
  );
});

test("a right-aligned cell ends at its cell's right edge end to end", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking", align: "right" }]] });

  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });

  const line = session.lines(80)[0] ?? "";
  assert.equal(visibleWidth(line), 80);
  // Two frames of ten characters precede the text in the raw line, so the index is taken on
  // stripTerminalSequences(line): 66 in the stripped text, never the framing-shifted 86 raw.
  assert.equal(stripTerminalSequences(line).indexOf("Thinking: High"), 66);
});

test("every shipped file's exported keys are pinned, and registration is the only contribution surface", async () => {
  // One row per shipped source file that holds an export: the file, and its exact runtime keys.
  const pinned: Array<[string, string[]]> = [
    ["../extensions/jefferson.ts", ["VERSION", "default"]],
    ["../extensions/jefferson/components/row/row-renderer.ts", ["createFooter", "renderFooterPicture"]],
    [
      "../extensions/jefferson/configuration.ts",
      ["DEFAULT_CELLS", "MAX_CELLS", "UNREADABLE", "acceptedWarning", "configurationPaths", "fileStateWarning",
        "readConfiguration"],
    ],
    ["../extensions/jefferson/components/row/row.ts", ["ALIGNMENTS", "DISTRIBUTIONS"]],
    ["../extensions/jefferson/components/row/width-plan.ts", ["planRow"]],
    [
      "../extensions/jefferson/components/instruments/instrument-binding.ts",
      [
        "adaptProvidedDeclaration", "adaptProvidedVariables", "containProvided", "containVariable", "describeValue",
        "instrumentBindings",
      ],
    ],
    ["../extensions/jefferson/data/cache-stats.ts", ["computeCacheWaste", "detectCacheMiss"]],
    ["../extensions/jefferson/data/compaction-limit.ts", ["compactionLimitOf"]],
    ["../extensions/jefferson/data/field-value.ts", []],
    ["../extensions/jefferson/data/notice.ts",
      ["CACHE_TTL_MS", "formatTokens", "messageNotice", "missNotice", "thinkingNotice", "usageNotice"]],
    ["../extensions/jefferson/data/provider-fields.ts", ["createProviderFields"]],
    ["../extensions/jefferson/number-format.ts", ["formatNumber"]],
    ["../extensions/jefferson/data/session-data-feed.ts", ["feedSessionData"]],
    ["../extensions/jefferson/data/session-data-store.ts", ["INSTANT_NAMES", "createSessionDataStore"]],
    ["../extensions/jefferson/format.ts",
      ["calculatedNumber", "collapse", "composeSelected", "foregroundCheck", "inspectFormats", "listedModifiers", "numberOf",
        "parseFormat", "parsePlain", "plainText", "providerNameFault", "resolveFormat", "resolvePlain",
        "stateFormats", "validateStyle"]],
    ["../extensions/jefferson/faults.ts", ["createFaultLedger"]],
    ["../extensions/jefferson/instrument-contract.ts", []],
    ["../extensions/jefferson/registration.ts",
      ["createRegistry", "isProvidedName", "normalizeName", "sourceLabel", "writtenName"]],
    ["../extensions/jefferson/registration-listener.ts", ["createRegistrationListener"]],
    ["../extensions/jefferson/placement.ts",
      ["pendingSentence", "placementOutcome", "stillPendingExtension", "stillUnknownName", "unknownSentence"]],
    ["../extensions/jefferson/footer-setup.ts", ["installFooter"]],
    ["../extensions/jefferson/startup.ts", ["startUp"]],
    ["../extensions/jefferson/components/instruments/instrument.ts",
      ["DEFAULT_CELL_TEXT", "FOUNDATIONAL_OPTIONS", "OFFERED_OPTIONS"]],
    ["../extensions/jefferson/components/variables/variable.ts", ["OWN_EXTENSION", "splitVariableKey", "variableKey"]],
    ["../extensions/jefferson/components/variables/headings.ts", ["HEADINGS"]],
    ["../extensions/jefferson/components/reference/reference-lines.ts", []],
    ["../extensions/jefferson/components/reference/palette.ts",
      ["GROUP_COLOURS", "PALETTE", "colourFor", "createPalette"]],
    ["../extensions/jefferson/components/reference/reference-view.ts", ["createReferenceView"]],
    ["../extensions/jefferson/components/reference/reference-sections.ts",
      [
        "CARD_FIELD_ROW_CAP", "DRAWS_NOTHING", "GAP", "HEADER_INSET", "INSTRUMENTS_COLUMNS",
        "MEANING_ROW_CAP", "MODIFIERS_COLUMNS", "MODIFIER_BAR_WIDTH", "NOT_DRAWN", "REASON_ROW_CAP",
        "ROWS_BODY_FLOOR", "SECTIONS", "SENTENCE_ROW_CAP", "TABLE_BODY_FLOOR", "VARIABLES_COLUMNS",
        "pictureWidthOf", "writeNumber",
      ]],
    ["../extensions/jefferson/components/reference/wordmark.ts", ["WORDMARK_COLUMNS", "WORDMARK_ROWS", "WORDMARK_STOPS"]],
    ["../extensions/jefferson/reference-content.ts", ["referenceContent"]],
    ["../extensions/jefferson/reference-variables.ts", ["variablesTab"]],
    ["../extensions/jefferson/reference-instruments.ts", ["instrumentsTab"]],
    ["../extensions/jefferson/reference-rows.ts", ["rowsPage"]],
    ["../extensions/jefferson/reference-modifiers.ts", ["modifiersPage"]],
    ["../extensions/jefferson/components/variables/compact-count.ts", ["compactCount"]],
    ["../extensions/jefferson/components/variables/messages.ts", ["messagesVariables"]],
    ["../extensions/jefferson/components/variables/rebilling.ts", ["rebillingVariables"]],
    ["../extensions/jefferson/components/variables/number-text.ts", ["dollarsText", "percentText"]],
    ["../extensions/jefferson/components/variables/model.ts", ["modelVariables"]],
    ["../extensions/jefferson/components/variables/thinking.ts", ["thinkingVariables"]],
    ["../extensions/jefferson/components/variables/context.ts", ["contextVariables"]],
    ["../extensions/jefferson/components/variables/compaction.ts", ["compactionVariables"]],
    ["../extensions/jefferson/components/variables/tokens.ts", ["tokensVariables"]],
    ["../extensions/jefferson/components/variables/cost.ts", ["costVariables"]],
    ["../extensions/jefferson/components/variables/session.ts", ["sessionVariables"]],
    ["../extensions/jefferson/components/variables/path.ts", ["homeRelative", "pathVariables"]],
    ["../extensions/jefferson/components/variables/branch.ts", ["branchVariables"]],
    ["../extensions/jefferson/components/variables/status.ts", ["statusVariables"]],
    ["../extensions/jefferson/components/variables/notice.ts", ["noticeVariables"]],
    ["../extensions/jefferson/components/instruments/blank.ts", ["blank"]],
    ["../extensions/jefferson/components/instruments/spacer.ts", ["spacer"]],
    ["../extensions/jefferson/components/instruments/model.ts", ["model"]],
    ["../extensions/jefferson/components/instruments/thinking.ts", ["thinking"]],
    ["../extensions/jefferson/components/instruments/path.ts", ["path"]],
    ["../extensions/jefferson/components/instruments/context.ts", ["context"]],
    ["../extensions/jefferson/components/instruments/tokens.ts", ["tokens"]],
    ["../extensions/jefferson/components/instruments/cost.ts", ["cost"]],
    ["../extensions/jefferson/components/instruments/branch.ts", ["branch"]],
    ["../extensions/jefferson/components/instruments/session.ts", ["session"]],
    ["../extensions/jefferson/components/instruments/status.ts", ["status"]],
    ["../extensions/jefferson/components/instruments/notice.ts", ["notice"]],
    ["../extensions/jefferson/shipped.ts", ["FALLBACK", "SHIPPED"]],
    ["../extensions/jefferson/components/visuals/bar.ts", ["drawBar", "percentDrawn"]],
    ["../extensions/jefferson/components/visuals/timed.ts", ["expiresAt", "timed"]],
    ["../extensions/jefferson/thresholds.ts", ["DEFAULT_THRESHOLDS", "layerThreshold", "readThresholds", "stateAt"]],
  ];
  const pinnedModules = new Map<string, Record<string, unknown>>();
  for (const [path, expected] of pinned) {
    const module = await import(path);
    pinnedModules.set(path, module);
    assert.deepEqual(Object.keys(module).sort(), expected, path);
  }

  // Every shipped source file joins the pin, and the only way to supply a row's text is a
  // registration through the published contract (the retired 2026-11-03 rule's successor).
  const covered = pinned.map(([path]) => path).sort();
  const shippedFiles = readdirSync(join(import.meta.dirname, "..", "extensions"), { recursive: true })
    .map(String)
    .filter((name) => name.endsWith(".ts"))
    .map((name) => `../extensions/${name}`)
    .sort();
  assert.deepEqual(shippedFiles.filter((path) => !covered.includes(path)), [], "a shipped file the pin does not cover");
});

test("the contract and field-value strip to nothing", () => {
  // A provider imports the contract with `import type`, so the published entry must erase to
  // nothing: a runtime statement here would force it to carry this package as a full dependency
  // (design 1; Joel's types-only ruling). The comments alone are what survives stripping.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  for (const path of [join(root, "instrument-contract.ts"), join(root, "data", "field-value.ts")]) {
    assert.equal(stripTypeScriptTypes(readFileSync(path, "utf8")).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "").trim(), "", path);
  }
});

/** Every import specifier a source file writes: `from "…"`, `import("…")` and bare `import "…"`. */
function importSpecifiers(source: string): string[] {
  return [...source.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)"([^"]+)"/g)].map(match => match[1]!);
}

test("A60 a visual, the threshold reader, the number formatter and the shared number texts import nothing of this package", () => {
  // The bar is a visual another file mixes in, the reader is the innermost rule in the change, the
  // number formatter is the leaf the format language calls, and the shared number texts are the
  // leaves more than one datum group shows: each must depend on the platform alone, so none can
  // reach a row, a host or a settings path (ADR 0009; design DEC-1, DEC-3, D7; the number-modifiers
  // design, "Dependencies run one way"). The check reads the files rather than their exports,
  // because a relative import is what would couple them.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const visuals = join(root, "components", "visuals");
  const files = [
    ...readdirSync(visuals).filter(name => name.endsWith(".ts")).map(name => join(visuals, name)),
    join(root, "thresholds.ts"),
    join(root, "number-format.ts"),
    join(root, "components", "variables", "number-text.ts"),
  ];
  assert.ok(files.length > 4, "the visuals, the reader, the number formatter and the shared texts are the files read");
  for (const path of files) {
    for (const specifier of importSpecifiers(readFileSync(path, "utf8"))) {
      assert.equal(specifier.startsWith("."), false, `${path} imports ${specifier}`);
    }
  }
});

test("an untrusted project's document is ignored end to end", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {});
  const cwd = mkdtempSync(join(tmpdir(), "jefferson-cwd-"));
  writeProjectDocument(cwd, { rows: blankRows(2) });

  const session = await harness().start({ cwd, trusted: false });
  assert.equal(session.footers.length, 1);
  assert.equal(session.lines(80).length, 1, "the agent document's one row renders as one line");
});

for (const reason of ["startup", "new", "resume", "fork", "reload"]) {
  test(`a ${reason} session renders the model and thinking level it was seeded with`, async (t) => {
    const agentDir = useTempAgentDir(t);
    writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });

    // The host reports no selection when it restores, so nothing here is dispatched.
    const session = await harness().start({
      reason,
      model: { provider: "anthropic", id: "claude-opus-4" },
      thinkingLevel: "high",
    });

    const [line] = session.lines(80);
    assert.ok(visible(line ?? "").startsWith("Model: anthropic/claude-opus-4"), "the model cell renders the seed");
    assert.ok(stripTerminalSequences(line ?? "").includes("Thinking: High"), "the thinking cell renders the seed");
    assert.deepEqual(session.notified, []);
  });
}

test("a session placing a notice cell takes the three notice subscriptions, and the message_end shows it", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "notice" }]] });
  const pi = harness();
  const session = await pi.start();
  assert.deepEqual(session.subscriptions.map((subscription) => subscription.event), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ]);
  const previous = { type: "message", id: "previous", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role: "assistant", api: "anthropic", provider: "anthropic", model: "claude-opus-4",
      content: [], stopReason: "stop", timestamp: 0,
      usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } } } as SessionEntry;
  session.host.entries = [previous];
  pi.dispatch({ type: "message_end", message: { role: "assistant", api: "anthropic", provider: "anthropic",
    model: "claude-opus-4", content: [], stopReason: "stop", timestamp: 0,
    usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
      cost: { input: 0.1, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.1 } } } });
  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Notice: Cache miss: 20k tokens re-billed (~$0.10)"),
    "the notice reaches the footer's cell");
  // The expiry's real timer would hold the process; the shutdown's release clears it.
  pi.dispatch({ type: "session_shutdown", reason: "test" });
});

test("a document naming only the counts and the re-billing takes no message_end subscription", async (t) => {
  // The counts and the re-billing come from the scan a render already runs, so a document naming
  // only them opens no notice path and takes no message_end (design D10; ruling 15).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { counts: { label: "", format: "$totalMessages $cacheMisses" } },
    rows: [[{ instrument: "counts" }]],
  });
  const session = await harness().start();
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? "").trim(), "0 0",
    "the document is accepted, so its formats really name the new variables");
  assert.deepEqual(session.subscriptions.map((subscription) => subscription.event),
    ["model_select", "thinking_level_select", "turn_end", "session_info_changed"],
    "the counts and the re-billing take no subscription of their own");
});

/** A `compaction` record, as pi persists one: only its type and its place on the branch matter here. */
function compactionRecord(id: string, parentId: string | null): SessionEntry {
  return {
    type: "compaction", id, parentId, timestamp: "2026-11-10T00:00:00.000Z",
    summary: "", firstKeptEntryId: id, tokensBefore: 0,
  } as unknown as SessionEntry;
}

test("A50 the count is the branch's, not the session's", async (t) => {
  // The harness's branch seam end to end: three records in the session, two of them on the branch the
  // leaf sits on, so an implementation counting `getEntries()` fails here (C1).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { compacted: { label: "", format: "$compactions" } },
    rows: [[{ instrument: "compacted" }]],
  });
  const [a, b, c] = [compactionRecord("a", null), compactionRecord("b", "a"), compactionRecord("c", "a")];
  const session = await harness().start({ entries: [a!, b!, c!], branchEntries: [a!, b!] });
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? "").trim(), "2",
    "the branch holds two where the session holds three");
});

test("A52 a refused compaction setting notifies nothing and blanks only the limit", async (t) => {
  // pi refuses the setting itself, at its own next compaction check, so Jefferson adds no warning and
  // the limit is simply unknown beside a window that still renders (RDY-10; ruling 13).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      limit: { label: "Limit:", format: "$compactionLimit" },
      window: { label: "Window:", format: "$contextWindow" },
    },
    rows: [[{ instrument: "limit" }, { instrument: "window" }]],
  });
  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    contextUsage: { tokens: 1_000, percent: 0.5, contextWindow: 200_000 },
    settings: { compaction: { reserveTokens: -1 } },
  });
  assert.deepEqual(session.notified, [], "pi reports its own error; Jefferson adds none");
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? "").trim(), "Window: 200k",
    "the limit's instrument blanked, label included, and its neighbour still renders");
});

test("A52 control, a document fault notifies", async (t) => {
  // The control that shows A52's empty `notified` can fail: the same arrangement, with a format naming
  // a variable this change does not publish, records one entry in the same list.
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { reserve: { label: "Reserve:", format: "$compactionReserve" } },
    rows: [[{ instrument: "reserve" }]],
  });
  const session = await harness().start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    contextUsage: { tokens: 1_000, percent: 0.5, contextWindow: 200_000 },
    settings: { compaction: { reserveTokens: -1 } },
  });
  session.lines(80);
  assert.equal(session.notified.length, 1, "the same arrangement records a document fault");
});

test("A51 the count takes no subscription", async (t) => {
  // The count comes from the branch read a render already runs, so a document naming only it opens no
  // notice path and takes no `session_compact` (spec "No subscription for the count"; ruling 14).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { compacted: { label: "", format: "$compactions" } },
    rows: [[{ instrument: "compacted" }]],
  });
  const session = await harness().start();
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? "").trim(), "0",
    "the document is accepted, and a session with no compaction counts zero");
  assert.deepEqual(session.subscriptions.map(subscription => subscription.event),
    ["model_select", "thinking_level_select", "turn_end", "session_info_changed"],
    "the count takes no subscription of its own");
});

test("A custom instrument names the notice", async (t) => {
  // A document's own instrument naming `$notice` opens the same three subscriptions the shipped
  // instrument does, and the notice reaches its row (design D10; readiness RDY-15).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "llm" }]],
  });
  const pi = harness();
  const session = await pi.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.subscriptions.map((subscription) => subscription.event), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ]);
  const previous = { type: "message", id: "previous", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role: "assistant", api: "anthropic", provider: "anthropic", model: "claude-opus-4",
      content: [], stopReason: "stop", timestamp: 0,
      usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } } } as SessionEntry;
  session.host.entries = [previous];
  pi.dispatch({ type: "message_end", message: { role: "assistant", api: "anthropic", provider: "anthropic",
    model: "claude-opus-4", content: [], stopReason: "stop", timestamp: 0,
    usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
      cost: { input: 0.1, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.1 } } } });
  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Cache miss: 20k tokens re-billed (~$0.10)"),
    "the notice reaches the custom instrument's cell");
  pi.dispatch({ type: "session_shutdown", reason: "test" });
});

test("A threshold's own format names the notice", async (t) => {
  // A top-level format that names no notice still opens the path when one of its thresholds does.
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      context: {
        format: "$contextPercent $bar(contextPercent)",
        thresholds: [{ activeAt: 70, format: "$timed(notice, 8) $bar(contextPercent)" }],
      },
    },
    rows: [[{ instrument: "context" }]],
  });
  const pi = harness();
  const session = await pi.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.subscriptions.map((subscription) => subscription.event), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ], "the placed instrument's formats can name the notice, so the feed subscribes");
  pi.dispatch({ type: "session_shutdown", reason: "test" });
});

test("a provided instrument that registers after the session starts opens the notice path, and its row shows the notice", async (t) => {
  // The read could not see the format a not-yet-registered instrument will post, so the bind is
  // what opens the notice path (design D10; readiness RDY4-8).
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { "taiknr.savings": { format: "$timed(notice, 8)" } },
    rows: [[{ instrument: "taiknr.savings" }]],
  });
  const pi = harness();
  const session = await pi.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    afterSessionStart: (_running, events) => {
      events.emit("jefferson:registration", {
        extension: "taiknr",
        variables: { saved: { text: () => "saved" } },
        instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }],
      });
    },
  });
  const previous = { type: "message", id: "previous", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role: "assistant", api: "anthropic", provider: "anthropic", model: "claude-opus-4",
      content: [], stopReason: "stop", timestamp: 0,
      usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } } } as SessionEntry;
  session.host.entries = [previous];
  pi.dispatch({ type: "message_end", message: { role: "assistant", api: "anthropic", provider: "anthropic",
    model: "claude-opus-4", content: [], stopReason: "stop", timestamp: 0,
    usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0,
      cost: { input: 0.1, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.1 } } } });
  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Cache miss: 20k tokens re-billed (~$0.10)"),
    "the notice reaches the instrument that registered late");
  pi.dispatch({ type: "session_shutdown", reason: "test" });
});

test("a session's timed piece arms one timer from its render and clears it at shutdown", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { llm: { format: "$timed(model, 5)" } },
    rows: [[{ instrument: "llm" }]],
  });

  // The composition root's scheduler is the host's `setTimeout`, so the count of calls is what a
  // render armed and what the shutdown released (design D11 point 3).
  const timeouts: Array<{ handle: unknown; delay: number }> = [];
  const cleared: unknown[] = [];
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  t.mock.method(globalThis, "setTimeout", (callback: () => void, delayMs?: number) => {
    const handle = realSetTimeout(callback, delayMs);
    timeouts.push({ handle, delay: delayMs ?? 0 });
    return handle;
  });
  t.mock.method(globalThis, "clearTimeout", (handle: Parameters<typeof realClearTimeout>[0]) => {
    cleared.push(handle);
    realClearTimeout(handle);
  });

  const pi = harness();
  const session = await pi.start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  const before = timeouts.length;
  session.lines(80);
  assert.equal(timeouts.length - before, 1, "one render arms exactly one timer");
  const armed = timeouts[timeouts.length - 1]!;
  assert.ok(armed.delay > 0 && armed.delay <= 5_000, `a delay within the piece's five seconds: ${armed.delay}`);

  pi.dispatch({ type: "session_shutdown", reason: "test" });
  assert.ok(cleared.includes(armed.handle), "the handle that call returned is cleared at shutdown");
});

test("in TUI mode a session takes exactly the four subscriptions it names", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start();
  assert.deepEqual(
    session.subscriptions.map((subscription) => subscription.event),
    ["model_select", "thinking_level_select", "turn_end", "session_info_changed"],
    "the two selections, the named turn boundary and the session's name, with no other subscription",
  );
});

test("outside TUI mode a session takes no subscription", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start({ mode: "print" });
  assert.deepEqual(session.subscriptions, []);
});

test("a model selection push changes the line and requests one repaint", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });

  h.dispatch({ type: "model_select", model: { provider: "openai", id: "gpt-5" } });

  assert.ok(visible(session.lines(80)[0] ?? "").startsWith("Model: openai/gpt-5"));
  assert.equal(session.repaints(), 1);
});

test("a thinking-level push changes the line and requests one repaint", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });

  h.dispatch({ type: "thinking_level_select", level: "low" });

  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Thinking: Low"));
  assert.equal(session.repaints(), 1);
});

test("the thinking cell follows the host through the label path", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "thinking" }]] });
  const h = harness();
  const session = await h.start({ reason: "startup", thinkingLevel: "high" });
  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Thinking: High"));
  h.dispatch({ type: "thinking_level_select", level: "low" });
  assert.ok(stripTerminalSequences(session.lines(80)[0] ?? "").includes("Thinking: Low"));
  assert.equal(session.repaints(), 1);
  h.dispatch({ type: "thinking_level_select", level: "low" });
  assert.equal(session.repaints(), 1, "a repeated level requests no extra repaint");

  const restored = await harness().start({ reason: "resume", thinkingLevel: "xhigh" });
  assert.ok(stripTerminalSequences(restored.lines(80)[0] ?? "").includes("Thinking: Xhigh"), "a restored session shows the level it was seeded with");
});

test("a push carrying the values the store already holds requests no repaint", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });

  h.dispatch({ type: "model_select", model: { provider: "anthropic", id: "claude-opus-4" } });
  h.dispatch({ type: "thinking_level_select", level: "high" });

  assert.equal(session.repaints(), 0);
  assert.ok(visible(session.lines(80)[0] ?? "").startsWith("Model: anthropic/claude-opus-4"));
});

test("a second session_start releases the first install before installing its own", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });
  const h = harness();

  const first = await h.start({
    reason: "startup",
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });
  const second = await h.start({
    reason: "new",
    model: { provider: "openai", id: "gpt-5" },
    thinkingLevel: "low",
  });

  assert.deepEqual(
    first.subscriptions.map((subscription) => subscription.calls),
    [1, 1, 1, 1],
    "each of the first install's four unsubscribes fired exactly once",
  );
  assert.deepEqual(h.log, [
    "setFooter#1",
    "unsubscribe:model_select",
    "unsubscribe:thinking_level_select",
    "unsubscribe:turn_end",
    "unsubscribe:session_info_changed",
    "setFooter#2",
  ]);

  const [line] = second.lines(80);
  assert.ok(visible(line ?? "").startsWith("Model: openai/gpt-5"), "the second footer renders the second context");
  assert.ok(stripTerminalSequences(line ?? "").includes("Thinking: Low"), "never the first install's values");

  h.dispatch({ type: "model_select", model: { provider: "google", id: "gemini-3" } });
  assert.equal(second.repaints(), 1, "the repaint lands on the second tui");
  assert.equal(first.repaints(), 0, "and never on the first");
});

test("disposing a footer then replacing the session releases the first install once", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "model" }, { instrument: "thinking" }]] });
  const h = harness();

  const first = await h.start({
    reason: "startup",
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
  });
  first.footers[0]?.dispose?.();

  h.dispatch({ type: "model_select", model: { provider: "openai", id: "gpt-5" } });
  assert.equal(first.repaints(), 0, "a disposed footer requests no repaint");

  const second = await h.start({
    reason: "new",
    model: { provider: "google", id: "gemini-3" },
    thinkingLevel: "low",
  });

  assert.deepEqual(
    first.subscriptions.map((subscription) => subscription.calls),
    [1, 1, 1, 1],
    "each unsubscribe fired exactly once in total, across both callers",
  );
  assert.deepEqual(h.log, [
    "setFooter#1",
    "unsubscribe:model_select",
    "unsubscribe:thinking_level_select",
    "unsubscribe:turn_end",
    "unsubscribe:session_info_changed",
    "setFooter#2",
  ]);

  h.dispatch({ type: "model_select", model: { provider: "openai", id: "gpt-5.1" } });
  assert.equal(first.repaints(), 0, "the first tui is never asked again");
  assert.equal(second.repaints(), 1);

  assert.equal(
    visible(first.footers[0]?.render(80)[0] ?? ""),
    " ".repeat(80),
    "the disposed footer resolves empty cells rather than the old values",
  );
});

test("configured formats, styles and a width-taking bar render end to end", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { label: "", format: "🧠: $model from $provider", style: { fg: "accent" } }, context: { label: "", format: "$contextPercent $bar(contextPercent)", style: { fg: "accent" } } },
    rows: [[{ instrument: "model" }, { instrument: "context" }]],
  });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" }, contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 } });
  const line = session.lines(80)[0] ?? "";
  // The rule's arithmetic, not the output: the model cell takes its text's columns, the `$bar`
  // cell takes the rest of the row, and the bar splits its cell's columns by the percent.
  const model = "🧠: claude-opus-4 from anthropic";
  const bar = 80 - visibleWidth(model) - visibleWidth("43.2% ");
  const filled = Math.floor((43.2 / 100) * bar);
  assert.equal(stripTerminalSequences(line), model + "43.2% " + "█".repeat(filled) + "░".repeat(bar - filled));
  assert.equal(visibleWidth(line), 80);
  assert.ok(line.includes(fakeTheme().getFgAnsi("accent")));
  assert.deepEqual(session.notified, []);
});

test("a rejected style warns with its exact envelope and installs the default footer", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { instruments: { model: { style: { fg: "nope" } } }, rows: [[{ instrument: "model" }]] });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" } });
  assert.deepEqual(session.notified, [{ message: `pi-jefferson: ${join(agentDir, "pi-jefferson.json")} was rejected (instrument "model" has a style whose fg is neither a foreground-slot theme token nor a color pi's parser accepts: "nope"); rendering the default row`, type: "warning" }]);
  const lines = session.lines(80);
  assert.equal(lines.length, 1, "the default row renders as one line");
  assert.equal(stripTerminalSequences(lines[0] ?? ""), stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, 8)).repeat(10));
});

test("a turn boundary after disposal repaints nothing and calls no captured reader", async (t) => {
  useTempAgentDir(t);
  const h = harness();
  const session = await h.start();
  session.footers[0]?.dispose?.();
  const before = { ...session.reads };
  h.dispatch({ type: "turn_end" });
  assert.equal(session.repaints(), 0);
  assert.deepEqual(session.reads, before);
});

function usageEntry(input: number, cost: number): SessionEntry {
  return { type: "usage", usage: { input, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 999, cost: { total: cost } } } as SessionEntry;
}

test("a dispatched turn boundary repaints only changed totals and its scan is reused by the footer", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "tokens" }, { instrument: "cost" }]] });
  const h = harness();
  const session = await h.start();
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? ""), "Tokens: 0 Cost: $0.000".padEnd(80));
  session.host.entries.push(usageEntry(212, 0.125));
  session.host.leafId = "turn-1";
  h.dispatch({ type: "turn_end" });
  assert.equal(session.repaints(), 1);
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? ""), "Tokens: 212 Cost: $0.125".padEnd(80));
  assert.equal(session.reads.entries, 2, "the render reuses the boundary's scan");
  session.host.entries.push(usageEntry(0, 0));
  session.host.leafId = "turn-2";
  h.dispatch({ type: "turn_end" });
  h.dispatch({ type: "turn_end" });
  assert.equal(session.repaints(), 1, "unchanged totals never repaint, including at a moved leaf");
  assert.equal(session.reads.entries, 3);
});

test("an unchanged turn boundary before the first render leaves the install-time cache filled without repainting", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "tokens" }]] });
  const h = harness();
  const session = await h.start();
  h.dispatch({ type: "turn_end" });
  assert.equal(session.repaints(), 0);
  assert.equal(session.reads.entries, 1, "createFooter's initial sample filled the cache");
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? ""), "Tokens: 0".padEnd(80));
  assert.equal(session.reads.entries, 1);
});

for (const reason of ["new", "resume", "fork", "reload"]) {
  test(`a ${reason} replacement drops the old cwd, model, totals and captured readers`, async (t) => {
    const agentDir = useTempAgentDir(t);
    writeAgentDocument(agentDir, {
      instruments: {
        path: { label: "" }, model: { label: "", format: "$model" },
        tokens: { label: "" }, cost: { label: "" }, thinking: { format: "$thinking", label: "" },
      },
      rows: [Array.from({ length: 10 }, (_, index) => ({ instrument: ["path", "model", "tokens", "cost", "thinking"][index % 5] }))],
    });
    const root = mkdtempSync(join(tmpdir(), "jefferson-replacement-"));
    const oldCwd = join(root, "old"), newCwd = join(root, "new");
    mkdirSync(oldCwd); mkdirSync(newCwd);
    const h = harness();
    const first = await h.start({ cwd: oldCwd, model: { provider: "old-provider", id: "old-id" }, thinkingLevel: "high", entries: [usageEntry(17, 0.125)] });
    assert.equal(stripTerminalSequences(first.lines(80)[0] ?? ""), "old old-id 17 $0.125 high old old-id 17 $0.125 high".padEnd(80));
    const oldReads = { ...first.reads };
    const second = await h.start({ reason, cwd: newCwd, model: { provider: "new-provider", id: "new-id" }, thinkingLevel: "low", entries: [usageEntry(212, 0.25)] });
    assert.equal(stripTerminalSequences(second.lines(80)[0] ?? ""), "new new-id 212 $0.250 low new new-id 212 $0.250 low".padEnd(80));
    assert.equal(stripTerminalSequences(first.footers[0]?.render(80)[0] ?? ""), " ".repeat(80));
    assert.deepEqual(first.reads, oldReads, "nothing reads the old context again after release");
    assert.equal(second.reads.entries, 1, "the new install owns a new scan");
  });
}

test("a session without context usage renders its context cell empty", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, { rows: [[{ instrument: "context" }]] });
  const session = await harness().start();
  assert.equal(stripTerminalSequences(session.lines(80)[0] ?? ""), " ".repeat(80));
  assert.deepEqual(session.notified, []);
});

test("Joel's top row puts the working directory at the left and two instruments together at the right", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: {
      path: { label: "📁" },
      model: { label: "🧠", format: "$model via $provider" },
      thinking: { label: "🤔" },
    },
    rows: [[
      { instrument: "path" },
      { instrument: "model", align: "right" },
      { instrument: "thinking", align: "right" },
    ]],
  });
  const root = mkdtempSync(join(tmpdir(), "jefferson-top-row-"));
  const cwd = join(root, "pi-jefferson");
  mkdirSync(cwd);
  const session = await harness().start({
    cwd,
    model: { provider: "Anthropic", id: "claude-opus-5-5" },
    thinkingLevel: "max",
  });

  // The three texts, by their columns: a label is its glyph, its one gap and its content.
  const pathText = "📁 pi-jefferson";
  const modelText = "🧠 claude-opus-5-5 via Anthropic";
  const thinkingText = "🤔 Max";
  assert.deepEqual([pathText, modelText, thinkingText].map(visibleWidth), [15, 32, 6]);

  // C = 53 and one joint: the path cell absorbs every column but the joint and the two texts.
  for (const [width, slack] of [[100, 46], [132, 78], [80, 26]] as const) {
    const line = session.lines(width)[0] ?? "";
    const text = stripTerminalSequences(line);
    assert.equal(visibleWidth(line), width, `one line of ${width} columns`);
    assert.equal(text, pathText + " ".repeat(slack) + modelText + " " + thinkingText, `at ${width}`);
    assert.ok(text.endsWith(thinkingText), "the thinking text ends at the row's last column");
    assert.equal(text.indexOf(modelText), 15 + slack, "the model text starts where the slack ends");
  }

  // At the margin: path abuts model with no room between them, and the joint still holds.
  assert.equal(
    stripTerminalSequences(session.lines(54)[0] ?? ""),
    pathText + modelText + " " + thinkingText,
    "the path text abuts the model text, and the joint before thinking stays",
  );
  assert.equal(
    stripTerminalSequences(session.lines(53)[0] ?? ""),
    pathText + modelText + thinkingText,
    "one column less and every joint is gone",
  );
});

test("Joel's second row keeps its thirds, with a real bar", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { context: { label: "", format: "$contextPercent $bar(contextPercent)" } },
    rows: [[{ instrument: "blank" }, { instrument: "blank" }, { instrument: "context", align: "right" }]],
  });
  const session = await harness().start({ contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 } });

  // Three fill cells at 100: 34, 33 and 33, the first taking the remainder. The bar of the third
  // is its own cell's columns less the rest of its format, split by the percent.
  const third = 33;
  const track = third - visibleWidth("43.2% ");
  const filled = Math.floor((43.2 / 100) * track);
  const clipped = (width: number): string => stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, width));
  const line = session.lines(100)[0] ?? "";
  assert.equal(visibleWidth(line), 100);
  assert.equal(
    stripTerminalSequences(line),
    clipped(34) + clipped(33) + "43.2% " + "█".repeat(filled) + "░".repeat(track - filled),
  );
});

test("a spacer pushes the next instrument to the row's edge with empty columns", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { model: { label: "" }, thinking: { label: "" } },
    rows: [[{ instrument: "model" }, { instrument: "spacer" }, { instrument: "thinking" }]],
  });
  const session = await harness().start({ model: { provider: "anthropic", id: "claude-opus-4" }, thinkingLevel: "high" });

  // Both texts are left-aligned, so only the spacer's fill puts thinking at the row's last column:
  // without it the spare columns would go to thinking, the last left-aligned instrument with text.
  const [modelText, thinkingText] = ["anthropic/claude-opus-4", "High"];
  const line = session.lines(80)[0] ?? "";
  assert.equal(visibleWidth(line), 80);
  assert.equal(
    stripTerminalSequences(line),
    modelText + " ".repeat(80 - visibleWidth(modelText) - visibleWidth(thinkingText)) + thinkingText,
  );
});

test("a bar takes only what its own cell leaves, and draws nothing with no room", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    instruments: { path: { label: "" }, context: { label: "", format: "$contextPercent $bar(contextPercent)" } },
    rows: [[{ instrument: "path" }, { instrument: "context" }]],
  });
  const root = mkdtempSync(join(tmpdir(), "jefferson-bar-"));
  const cwd = join(root, "pi-jefferson");
  mkdirSync(cwd);
  const session = await harness().start({ cwd, contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 } });

  // The path cell takes its text's twelve columns; the bar's cell takes the other 68, and the bar
  // itself the 62 the rest of its format leaves.
  const track = 80 - visibleWidth("pi-jefferson") - visibleWidth("43.2% ");
  const filled = Math.floor((43.2 / 100) * track);
  const line = session.lines(80)[0] ?? "";
  assert.equal(visibleWidth(line), 80);
  assert.equal(stripTerminalSequences(line), "pi-jefferson" + "43.2% " + "█".repeat(filled) + "░".repeat(track - filled));

  // A path text wider than the row leaves the bar's cell nothing, and the bar draws nothing.
  const wide = join(root, "p".repeat(100));
  mkdirSync(wide);
  const squeezed = await harness().start({ cwd: wide, contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 } });
  const squeezedLine = squeezed.lines(80)[0] ?? "";
  assert.equal(visibleWidth(squeezedLine), 80, "one line of the row's width");
  assert.ok(!stripTerminalSequences(squeezedLine).includes("█"), "no filled block");
  assert.ok(!stripTerminalSequences(squeezedLine).includes("░"), "no empty track");
});

test("the default row of ten blank cells is unchanged", async (t) => {
  useTempAgentDir(t);
  const session = await harness().start();
  // At 80 the existing assertion in "a rejected configuration warns and still installs the default
  // row" holds; here the width with a remainder of two.
  const line = session.lines(132)[0] ?? "";
  assert.equal(visibleWidth(line), 132);
  const clipped = (width: number): string => stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, width));
  assert.equal(
    stripTerminalSequences(line),
    clipped(14).repeat(2) + clipped(13).repeat(8),
    "two cells of 14 columns and eight of 13",
  );
});

test("a right-aligned last cell at a width that does not divide evenly ends at the window's edge", async (t) => {
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    rows: [[
      ...Array.from({ length: 9 }, () => ({ instrument: "blank" })),
      { instrument: "blank", align: "right" },
    ]],
  });

  const session = await harness().start();
  const line = session.lines(132)[0] ?? "";
  assert.equal(visibleWidth(line), 132);
  const cells = line.split(FRAME).slice(1, -1);
  assert.equal(cells.length, 10, "ten cells");
  assert.equal(visibleWidth(cells.at(-1) ?? ""), 13, "the last cell occupies 13 columns");
  assert.ok(
    stripTerminalSequences(line).endsWith(stripTerminalSequences(truncateToWidth(DEFAULT_CELL_TEXT, 13))),
    "its text ends at its own cell's right edge, which is the window's",
  );
});

// ---- The ruled homes, and the names each one publishes (task 2.1) ---------------------------------

/** Every `.ts` file under a directory, at any depth. */
function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : entry.name.endsWith(".ts") ? [path] : [];
  });
}

/** One file's relative specifiers, resolved against the directory it lives in. */
function localImports(path: string): string[] {
  return importSpecifiers(readFileSync(path, "utf8")).filter(specifier => specifier.startsWith("."));
}

test("every instrument, row and variable file imports only what its home allows", () => {
  // One rule per home: an instrument's file names `instrument.ts` and the types of `data/`; a row
  // file names its own directory, `data/`'s types and `instrument.ts`; and a file under
  // `components/variables/` names its own directory, `data/`'s types, the contract's types and host
  // packages (extension-source-layout, "Imports between the homes run one way", "A grouping directory
  // this change adds has a stated rule").
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const instruments = join(root, "components", "instruments");
  const rows = join(root, "components", "row");
  const variables = join(root, "components", "variables");
  const instrumentFiles = readdirSync(instruments)
    .filter(name => name.endsWith(".ts") && name !== "instrument.ts" && name !== "instrument-binding.ts")
    .map(name => join(instruments, name));
  assert.ok(instrumentFiles.length >= 11, `the instrument files are read: ${instrumentFiles.length}`);
  const variableFiles = sourceFiles(variables);
  assert.ok(variableFiles.length >= 11, `the variable files are read: ${variableFiles.length}`);
  const rowFiles = sourceFiles(rows);

  for (const path of instrumentFiles) {
    for (const specifier of localImports(path)) {
      const allowed = specifier === "./instrument.ts"
        || (specifier.endsWith("data/") || specifier.includes("../../data/") && specifier.includes("type"));
      assert.ok(allowed || /^\.\.\/\.\.\/data\//.test(specifier), `${path} imports ${specifier}`);
      assert.equal(specifier.includes("shipped"), false, `${path} imports ${specifier}`);
      assert.equal(specifier.includes("format.ts"), false, `${path} imports ${specifier}`);
      assert.equal(specifier.includes("components/row/"), false, `${path} imports ${specifier}`);
      assert.equal(specifier.includes("compact-count"), false, `${path} imports ${specifier}`);
    }
  }
  for (const path of rowFiles) {
    for (const specifier of localImports(path)) {
      assert.equal(specifier.includes("format.ts"), false, `${path} imports ${specifier}`);
      assert.equal(specifier.includes("shipped"), false, `${path} imports ${specifier}`);
      assert.equal(specifier.includes("components/instruments/"), false, `${path} imports ${specifier}`);
    }
  }
  for (const path of variableFiles) {
    for (const specifier of localImports(path)) {
      const ok = specifier.startsWith("./")
        || /^\.\.\/\.\.\/data\//.test(specifier)
        || specifier === "../../instrument-contract.ts"
        || specifier === "../../data/session-data-store.ts";
      assert.ok(ok, `${path} imports ${specifier}: a variable file names its own directory, data/, the contract or a host package`);
    }
  }
});

test("L1 the reference's drawing imports only its own directory, and the grouping directories are the ruled five", () => {
  // The overlay's drawing is one home's own work: its files name their own directory, a type of
  // `data/`, the contract's types or a host package, and nothing of Jefferson's outside it. The
  // content builder sits beside them rather than inside, because it reads `format.ts` and the
  // registry, which a grouping directory may not (ADR 0009; design "Module & File Placement").
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const reference = join(root, "components", "reference");
  const files = sourceFiles(reference);
  assert.ok(files.length >= 1, `the reference's files are read: ${files.length}`);
  for (const path of files) {
    for (const specifier of localImports(path)) {
      const ok = specifier.startsWith("./")
        || /^\.\.\/\.\.\/data\//.test(specifier)
        || specifier === "../../instrument-contract.ts";
      assert.ok(ok, `${path} imports ${specifier}`);
    }
  }
  // The grouping directories are the five the layout spec rules, and no sixth groups one part's
  // files; `visuals` belongs to the format language, never to the load root.
  const grouping = readdirSync(join(root, "components"), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  assert.deepEqual(grouping, ["instruments", "reference", "row", "variables", "visuals"]);
  assert.equal(existsSync(join(root, "visuals")), false, "no visuals directory at the load root");
  assert.equal(existsSync(join(root, "reference-content.ts")), true, "the builder sits under extensions/jefferson/");
});

test("only shipped.ts imports an instrument's file", () => {
  // The set is composed in one place, so a second importer would be a second table of what Jefferson
  // ships. The check resolves every relative specifier against the file it is written in.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const instruments = join(root, "components", "instruments");
  const instrumentFiles = readdirSync(instruments)
    .filter(name => name.endsWith(".ts") && name !== "instrument.ts" && name !== "instrument-binding.ts")
    .map(name => join(instruments, name));
  const importers = new Set<string>();
  for (const path of sourceFiles(root)) {
    for (const specifier of localImports(path)) {
      const resolved = join(path, "..", specifier);
      if (instrumentFiles.includes(resolved)) importers.add(path.slice(root.length + 1));
    }
  }
  assert.deepEqual([...importers].sort(), ["shipped.ts"]);
  assert.ok(instrumentFiles.length >= 11, "the instrument files are read");
});

test("each shipped default format and default label is spelled once, under components/instruments/", async () => {
  // A default format or label is the instrument's own words, so it lives in the one file that
  // declares the instrument and nowhere else. An empty format has no words to spell, so `spacer`'s
  // `""` is outside the check: every file that tests for an empty string writes the same literal.
  const { SHIPPED } = await import("../extensions/jefferson/shipped.ts");
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const files = sourceFiles(root).filter(path => path !== join(root, "shipped.ts"));
  assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
  for (const declaration of SHIPPED.instruments) {
    for (const spelling of [declaration.defaultFormat, declaration.defaultLabel]) {
      if (spelling === undefined || spelling === "") continue;
      const quoted = [JSON.stringify(spelling), `'${spelling}'`];
      const holding = files.filter(path => quoted.some(literal => readFileSync(path, "utf8").includes(literal)));
      assert.equal(holding.length, 1, `${declaration.name}: ${spelling} is spelled in ${holding.join(", ") || "no file"}`);
      assert.ok(holding[0]!.includes(`${join("components", "instruments")}`), `${declaration.name}: ${holding[0]}`);
    }
  }
});

test("every modifier name is spelled once, in format.ts's table", () => {
  // The modifier table is the one home of the names, and its string mutations are its own.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const files = sourceFiles(root);
  assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
  for (const name of ["bold", "dim", "italic", "underline", "inverse", "strikethrough", "capitalize", "upper", "lower"]) {
    const quoted = [`"${name}"`, `'${name}'`];
    const holding = files.filter(path => quoted.some(literal => readFileSync(path, "utf8").includes(literal)));
    assert.deepEqual(holding.map(path => path.slice(root.length + 1)), ["format.ts"], name);
  }
});

test("every number modifier is one entry of format.ts's table, and no other file holds one", () => {
  // The eleven names are also Intl option and slot values number-format.ts must spell, so the check
  // is keyed to the table entry, not to the bare name.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const files = sourceFiles(root);
  assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
  for (const name of ["group", "compact", "long", "currency", "percent", "bytes", "duration", "round", "decimal", "sign", "accounting"]) {
    const entry = `["${name}", {`;
    const holding = files.flatMap(path => {
      const count = readFileSync(path, "utf8").split(entry).length - 1;
      return count === 0 ? [] : [`${path.slice(root.length + 1)} x${count}`];
    });
    assert.deepEqual(holding, ["format.ts x1"], name);
  }
});

test("every string mutation a modifier performs is a call into the declared dependency", () => {
  // The three string modifiers name a binding `format.ts` imports, and no file of the package calls
  // a case-changing method of its own: the dependency stays the one place they come from.
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const format = readFileSync(join(root, "format.ts"), "utf8");
  for (const [name, binding] of [["capitalize", "upperFirst"], ["upper", "toUpper"], ["lower", "toLower"]] as const) {
    assert.match(format, new RegExp(`\\["${name}", \\{ mutate: ${binding}, meaning: "[^"]+" \\}\\]`), name);
    assert.ok(new RegExp(`import ${binding} from`).test(format), `${binding} is imported`);
  }
  const files = sourceFiles(root);
  assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
  for (const path of files) {
    const source = readFileSync(path, "utf8");
    for (const method of ["toUpperCase", "toLowerCase", "toLocaleUpperCase", "toLocaleLowerCase"]) {
      assert.equal(source.includes(method), false, `${path} calls ${method}`);
    }
  }
});

test("the declared runtime dependency is the one the string mutations come from", () => {
  // `package.json` names exactly the packages the mutations are imported from, so a new import
  // cannot arrive without the dependency that publishes it.
  const root = join(import.meta.dirname, "..");
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { dependencies?: Record<string, string> };
  const format = readFileSync(join(root, "extensions", "jefferson", "format.ts"), "utf8");
  const specifiers = ["toLower.js", "toUpper.js", "upperFirst.js"].map(name => {
    const match = new RegExp(`import \\w+ from "([^"]*${name.replace(".", "\\.")})"`).exec(format);
    assert.ok(match, `${name} is imported`);
    return match[1]!;
  });
  const packages = [...new Set(specifiers.map(specifier =>
    specifier.startsWith("lodash-es") ? "lodash-es" : specifier.split("/")[0]!))].sort();
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}).sort(), packages);
});

test("redgreen M20 writeNumber has one home, and it is the reference's own table module", () => {
  // Variables' `Number` column and Modifiers' statement row write a number the same way, so the rule
  // lives in the one module both may import and nowhere else: a second copy would drift from it
  // silently, and `components/reference/` cannot import a builder to reach the first (design D5).
  const root = join(import.meta.dirname, "..", "extensions", "jefferson");
  const files = sourceFiles(root);
  assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
  const holding = files
    .filter(path => /\bfunction writeNumber\b/.test(readFileSync(path, "utf8")))
    .map(path => path.slice(root.length + 1));
  assert.deepEqual(holding, [join("components", "reference", "reference-sections.ts")]);
});

test("redgreen M7 the Modifiers builder spells no modifier name of its own", () => {
  // The table in `format.ts` is the one home of the names, so the builder groups what it is handed:
  // a name written here would be a second list that a modifier added to the table would not reach
  // (design D3; spec "One home for modifier names").
  const builder = join(import.meta.dirname, "..", "extensions", "jefferson", "reference-modifiers.ts");
  assert.ok(existsSync(builder), "the Modifiers builder is a shipped file");
  const source = readFileSync(builder, "utf8");
  for (const one of listedModifiers()) {
    for (const quoted of [`"${one.name}"`, `'${one.name}'`]) {
      assert.equal(source.includes(quoted), false, `${one.name} is quoted in the builder`);
    }
  }
});

test("redgreen M15 the Modifiers builder holds no list of pi's colour names and reads no theme file", () => {
  // `Colours` is the running theme's own answer, so the builder names no token of it and opens no
  // file: a name written here would be a list that a pi release could make wrong (design D7; spec
  // "Modifiers holds no list of pi's colour names").
  const builder = join(import.meta.dirname, "..", "extensions", "jefferson", "reference-modifiers.ts");
  assert.ok(existsSync(builder), "the Modifiers builder is a shipped file");
  const source = readFileSync(builder, "utf8");
  assert.equal(/from "(node:)?fs(\/promises)?"/.test(source), false,
    "the builder imports no file reader, so it reads no theme file");
  for (const name of Object.keys(FOREGROUNDS)) {
    for (const quoted of [`"${name}"`, `'${name}'`]) {
      assert.equal(source.includes(quoted), false, `${name} is quoted in the builder`);
    }
  }
});

/** One column's text on the line a written text starts, read at the header's own label columns. */
function cellUnder(lines: readonly string[], written: string, label: string, next?: string): string {
  const header = lines.map(inside).find(text => text.trimStart().startsWith("write"));
  assert.ok(header !== undefined, "the column header is drawn");
  const from = header.indexOf(label);
  assert.notEqual(from, -1, `the ${label} column is drawn`);
  const to = next === undefined ? undefined : header.indexOf(next);
  const line = lines.find(one => inside(one).trimStart().replace(/^✦ /, "").startsWith(`${written} `));
  assert.ok(line !== undefined, `no line named ${written} in ${JSON.stringify(lines.map(inside))}`);
  return inside(line).slice(from, to).trim();
}

test("redgreen M22 /jefferson draws Modifiers from the file's own locale, and follows the session live", async (t) => {
  // The whole path: the file's `locale` reaches the number examples through the read that installed
  // the footer, and a host change redraws the bar and the model examples with no key pressed
  // (design D4, D6, D7; spec "A configured locale override").
  const agentDir = useTempAgentDir(t);
  writeAgentDocument(agentDir, {
    locale: "de-DE",
    instruments: { tokens: { format: "$totalTokens|group", label: "" } },
    rows: [[{ instrument: "tokens" }]],
  });
  const h = harness();
  const session = await h.start({
    model: { provider: "anthropic", id: "claude-opus-4" },
    contextUsage: { tokens: 140_000, contextWindow: 200_000, percent: 70 },
    entries: [usageEntry(125_000, 0)],
    terminal: { rows: 220, columns: 120 },
  });
  // The footer's own `$totalTokens|group` in this file's locale: the oracle, so no ICU string is pinned.
  const placed = stripTerminalSequences(session.lines(120)[0] ?? "").trim();
  await session.command("");
  const overlay = onlyOverlay(session);
  overlay.component!.render(120);
  overlay.component!.handleInput("m");
  let lines = overlay.component!.render(120);
  const written = lines.map(inside);
  const headingOrder = ["String", "Text attributes", "Number", "Calculations", "Colours", "Visuals"]
    .map(heading => written.findIndex(text => text.trimStart().startsWith(`✦ ${heading} `)));
  assert.deepEqual(headingOrder.filter(at => at !== -1).length, 6, "every heading is drawn");
  assert.deepEqual([...headingOrder].sort((a, b) => a - b), headingOrder, "in the design's order");
  assert.ok(written.some(text => text.includes("✦ examples on $totalTokens")), "the note names the variables");
  assert.equal(cellUnder(lines, "|group", "looks like", "meaning"), placed,
    "the grouped number is the footer's own, in the file's locale");
  assert.ok(written.some(text => text.includes("|accent")), "a theme colour is listed");
  assert.equal(written.filter(text => text.trimStart().replace(/^✦ /, "").startsWith("|dim ")).length, 1,
    "`dim` is written once, under Text attributes");
  assert.equal(written.some(text => text.includes("|selectedBg")), false, "and no background token is listed");
  const bar = lines.find(one => inside(one).includes("$bar(contextPercent)"));
  assert.ok(bar !== undefined, "the bar line is drawn");
  assert.ok(bar.includes(themeFor("truecolor").getFgAnsi("warning")), "filled in the 70% state's warning colour");
  assert.equal(cellUnder(lines, "$timed(notice, 8)", "looks like", "meaning"), "shows 8s, then hides");
  // The host changes under the open overlay: the next frame draws the new state with no key pressed.
  session.host.contextUsage = { tokens: 180_000, contextWindow: 200_000, percent: 90 };
  h.dispatch({ type: "model_select", model: { provider: "anthropic", id: "claude-sonnet-4" } });
  lines = overlay.component!.render(120);
  const nextBar = lines.find(one => inside(one).includes("$bar(contextPercent)"));
  assert.ok(nextBar !== undefined);
  assert.ok(nextBar.includes(themeFor("truecolor").getFgAnsi("error")), "the bar follows the new percentage");
  assert.equal(cellUnder(lines, "|upper", "looks like", "meaning"), "CLAUDE-SONNET-4",
    "and the model examples follow the new model");
  assert.deepEqual(session.notified, [], "and nothing was warned about");
});
