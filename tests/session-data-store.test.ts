import assert from "node:assert/strict";
import { test } from "node:test";

import type { CompactionSettings, MessageEndEvent, SessionEntry } from "@earendil-works/pi-coding-agent";

import type { Notice } from "../extensions/jefferson/data/notice.ts";

import { createSessionDataStore, INSTANT_NAMES } from "../extensions/jefferson/data/session-data-store.ts";
import type { Instants, Readings, SessionDataStore } from "../extensions/jefferson/data/session-data-store.ts";
import { clock } from "./clock.ts";

/** Every instant a store created at 0 holds before any of its readings changes. */
const zeroInstants: Instants = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as unknown as Instants;

const zeroTotals = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
const seed: Readings = {
  provider: "anthropic",
  model: "claude-opus-4",
  thinkingLevel: "high",
  cwd: "/Users/joelleibow/Projects/pi-jefferson",
  home: "/Users/joelleibow",
  branch: undefined,
  sessionName: undefined,
  statuses: undefined,
  contextUsage: { tokens: 86400, percent: 43.2, contextWindow: 200000 },
  totals: zeroTotals,
  latestResponseUsage: undefined,
  messageCounts: { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 },
  cacheRebilling: { cost: 0, tokens: 0, misses: 0 },
  // A session with no compaction counts zero, which is a value and not unknown.
  compactionLimit: undefined,
  compactions: 0,
  // Every reading's last-change instant starts at the store's creation, which the fake clock reads 0 at.
  instants: zeroInstants,
  // The instant the fake clock reads, so a sample taken from this seed equals it.
  sampledAt: 0,
};
const unknown: Readings = {
  provider: undefined,
  model: undefined,
  thinkingLevel: undefined,
  cwd: undefined,
  home: undefined,
  branch: undefined,
  sessionName: undefined,
  statuses: undefined,
  contextUsage: undefined,
  totals: undefined,
  latestResponseUsage: undefined,
  messageCounts: undefined,
  cacheRebilling: undefined,
  compactionLimit: undefined,
  compactions: undefined,
  instants: zeroInstants,
  sampledAt: undefined,
};

/** Counting readers fake only the host boundary, never the store. */
function newStore(
  readings: Readings,
  options: {
    now?: () => number;
    schedule?: (callback: () => void, delayMs: number) => () => void;
    cacheReadRate?: (provider: string, model: string) => number;
  } = {},
) {
  let repaints = 0;
  const calls = { usage: 0, entries: 0, branch: 0, settings: 0, derivations: 0 };
  const host = {
    contextUsage: readings.contextUsage,
    sessionId: "session-1",
    leafId: null as string | null,
    entries: [] as SessionEntry[],
    branch: [] as SessionEntry[],
    compaction: undefined as CompactionSettings | undefined,
  };
  const store: SessionDataStore = createSessionDataStore({
    seed: readings,
    requestRender: () => void repaints++,
    readUsage: () => {
      calls.usage++;
      return host;
    },
    readEntries: () => {
      calls.entries++;
      return host.entries;
    },
    readBranch: () => {
      calls.branch++;
      return host.branch;
    },
    readCompactionSettings: () => {
      calls.settings++;
      // pi's `getSettings()` hands back a fresh deep copy on every call, so the store must compare the
      // settings by value; a reader that answered the same object would let a reference comparison
      // pass here and fail on a real host (design CR-3).
      return structuredClone(host.compaction);
    },
    // CR-3's seam, and never the store under test: pi's real resolution is proved through the feed's
    // own boundary instead (2.3). This stand-in answers the window minus the reserve it is handed.
    compactionLimitOf: (compaction, _model, window) => {
      calls.derivations++;
      return compaction?.enabled === false || compaction?.reserveTokens === undefined
        ? undefined
        : window - compaction.reserveTokens;
    },
    now: options.now ?? (() => 0),
    schedule: options.schedule ?? (() => () => {}),
    cacheReadRate: options.cacheReadRate ?? (() => 0),
  });
  return { store, host, calls, repaints: () => repaints };
}

type AssistantMessage = Extract<MessageEndEvent["message"], { role: "assistant" }>;

/** An assistant message for the notice tests: 20,000 missed tokens against a 100,000-token prompt. */
function noticeMessage(options: { dropped?: number; timestamp?: number; stopReason?: AssistantMessage["stopReason"]; prompt?: number; cacheRead?: number } = {}): AssistantMessage {
  const dropped = options.dropped ?? 0;
  const prompt = options.prompt ?? 100_000;
  const cacheRead = options.cacheRead ?? 80_000;
  return {
    role: "assistant", api: "anthropic", provider: "anthropic", model: "claude-opus-4",
    content: [], stopReason: options.stopReason ?? "stop", timestamp: options.timestamp ?? 0,
    usage: { input: prompt - cacheRead, output: 0, cacheRead, cacheWrite: 0, totalTokens: 0, cost: { input: 0.1, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.1 } },
    ...(dropped === 0 ? {} : {
      diagnostics: [{
        type: "anthropic_input_transformations", timestamp: 0,
        details: { transformations: Array.from({ length: dropped }, () => ({ type: "thinking_dropped" })) },
      }],
    }),
  };
}

/** The usage a compaction or a branch summary carries. */
function usageOf(input: number, cacheRead: number, cacheWrite: number, cost: number, output = 0): Extract<SessionEntry, { type: "usage" }>["usage"] {
  return { input, output, cacheRead, cacheWrite, totalTokens: 0, cost: { input: cost, output: 0, cacheRead: 0, cacheWrite: 0, total: cost } };
}

/** A cache-warm usage entry: the previous request the miss rule measures a turn against. */
function cacheWarmEntry(): SessionEntry {
  return {
    type: "usage", id: "warm", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    kind: "cache_warm", provider: "anthropic", model: "claude-opus-4",
    usage: usageOf(100_000, 0, 0, 0),
  } as SessionEntry;
}

function previousEntry(options: { dropped?: number } = {}): SessionEntry {
  return {
    type: "message", id: "previous", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { ...noticeMessage(options.dropped === undefined ? {} : { dropped: options.dropped }), usage: { input: 100_000, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } },
  } as SessionEntry;
}

/** The store over a fake clock and schedule, with its readers counted as `newStore` counts them. */
function newNoticeStore(options: { branch?: SessionEntry[]; entries?: SessionEntry[] } = {}) {
  const timer = clock();
  let repaints = 0;
  const calls = { usage: 0, entries: 0, branch: 0 };
  const entries = options.entries ?? [];
  const branch = options.branch ?? [previousEntry()];
  const store = createSessionDataStore({
    seed,
    requestRender: () => void repaints++,
    readUsage: () => {
      calls.usage++;
      return { contextUsage: seed.contextUsage, sessionId: "session-1", leafId: null };
    },
    readEntries: () => {
      calls.entries++;
      return entries;
    },
    readBranch: () => {
      calls.branch++;
      return branch;
    },
    readCompactionSettings: () => undefined,
    compactionLimitOf: () => undefined,
    now: timer.now,
    schedule: timer.schedule,
    cacheReadRate: () => 0,
  });
  return { store, timer, calls, repaints: () => repaints };
}

test("the seeded datums, every instant and the render's instant, in order, and no notice", () => {
  const { store } = newStore(seed);
  const sample = store.sample();
  assert.deepEqual(Object.keys(sample), [
    "provider", "model", "thinkingLevel", "cwd", "home", "branch", "sessionName", "statuses", "contextUsage",
    "totals", "latestResponseUsage", "messageCounts", "cacheRebilling", "compactionLimit", "compactions",
    "instants", "sampledAt",
  ]);
  assert.equal(sample.sampledAt, 0, "the instant the store's clock read");
  assert.deepEqual(sample, seed);
});

test("an absent context usage and a null estimate read back without becoming zero", () => {
  const { store, host } = newStore(seed);
  host.contextUsage = undefined;
  assert.equal(store.sample().contextUsage, undefined);
  host.contextUsage = { tokens: null, percent: null, contextWindow: 200000 };
  assert.deepEqual(store.sample().contextUsage, { tokens: null, percent: null, contextWindow: 200000 });
});

function usage(input: number, output: number, cacheRead: number, cacheWrite: number, cost: number, totalTokens: number) {
  return { input, output, cacheRead, cacheWrite, totalTokens, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: cost } };
}

// Only fields the scan reads are relevant at this boundary (chidi §1.6, addendum 2 Q2).
const allEntries = [
  { type: "usage", usage: usage(10, 5, 2, 1, 0.125, 999) },
  { type: "message", message: { role: "assistant", usage: usage(100, 50, 20, 10, 0.25, 777) } },
  { type: "message", message: { role: "toolResult", usage: usage(7, 3, 0, 0, 0.0625, 555) } },
  { type: "compaction", usage: usage(1, 1, 1, 1, 0.03125, 444) },
] as SessionEntry[];

test("totals scan the whole getEntries array across all four host categories, never totalTokens", () => {
  const { store, host } = newStore(seed);
  host.entries = allEntries;
  assert.deepEqual(store.sample().totals, { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, cost: 0.46875 });
});

test("a branch summary counts like a compaction and unrelated messages contribute nothing", () => {
  const { store, host } = newStore(seed);
  host.entries = [
    { type: "branch_summary", usage: usage(1, 1, 1, 1, 0.03125, 444) },
    { type: "message", message: { role: "toolResult" } },
    { type: "message", message: { role: "user", usage: usage(100, 100, 100, 100, 100, 100) } },
    { type: "compaction" },
  ] as SessionEntry[];
  assert.deepEqual(store.sample().totals, { input: 1, output: 1, cacheRead: 1, cacheWrite: 1, cost: 0.03125 });
});

test("entries without usage give all five zero totals", () => {
  const { store } = newStore(seed);
  assert.deepEqual(store.sample().totals, zeroTotals);
});

// The latest response's usage: the four counts of the assistant message last in append order, on any
// branch, held until a later response replaces them (spec "The store holds the latest response's
// usage"; design D1, D2, D5).

/** The counts A1's session's first response carries, and the value a later sample must keep. */
const responseUsage = { input: 100, output: 50, cacheRead: 20, cacheWrite: 10 };

/** An assistant message entry, carrying usage when one is given and none otherwise. */
function assistantEntry(
  id: string,
  counts?: { input: number; output: number; cacheRead: number; cacheWrite: number },
): SessionEntry {
  return {
    type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: {
      role: "assistant",
      ...(counts === undefined
        ? {}
        : { usage: usage(counts.input, counts.output, counts.cacheRead, counts.cacheWrite, 0, 0) }),
    },
  } as SessionEntry;
}

/** The entry a prompt leaves behind, which moves the leaf without being a response. */
function promptEntry(id: string): SessionEntry {
  return {
    type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role: "user", content: [], timestamp: 0 },
  } as SessionEntry;
}

test("a session's first response is the latest response's usage", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
});

test("before any response the latest response's usage is unknown, never four zeros", () => {
  const { store } = newStore(seed);
  const held = store.sample().latestResponseUsage;
  assert.equal(held, undefined);
  assert.notDeepEqual(held, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
});

test("a later response replaces the counts the store holds", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
  host.entries = [...host.entries, assistantEntry("second", { input: 7, output: 3, cacheRead: 1, cacheWrite: 2 })];
  host.leafId = "turn-2";
  assert.deepEqual(store.sample().latestResponseUsage, { input: 7, output: 3, cacheRead: 1, cacheWrite: 2 });
});

test("a latest response carrying no usage reads unknown, not the earlier response's counts", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage), assistantEntry("second")];
  assert.doesNotThrow(() => store.sample());
  assert.equal(store.sample().latestResponseUsage, undefined);
});

test("a turn running between two responses keeps the earlier response's counts", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
  // The next prompt is appended and its response has not arrived, so the latest response is still
  // the one the session already holds.
  host.entries = [...host.entries, promptEntry("prompt")];
  host.leafId = "turn-2";
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
});

test("a tool result, a usage record, a compaction and a branch summary carry no latest response", () => {
  const { store, host } = newStore(seed);
  host.entries = [
    assistantEntry("first", responseUsage),
    { type: "message", message: { role: "toolResult", usage: usage(7, 3, 0, 0, 0.0625, 555) } },
    { type: "usage", usage: usage(10, 5, 2, 1, 0.125, 999) },
    { type: "compaction", usage: usage(1, 1, 1, 1, 0.03125, 444) },
    { type: "branch_summary", usage: usage(2, 2, 2, 2, 0.0625, 333) },
  ] as SessionEntry[];
  const sample = store.sample();
  assert.deepEqual(sample.latestResponseUsage, responseUsage, "the response's four counts alone");
  assert.deepEqual(sample.totals, { input: 120, output: 61, cacheRead: 25, cacheWrite: 14, cost: 0.28125 },
    "while the session totals count all five sources");
});

test("a turn that reports zeros replaces the previous response's counts", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  store.sample();
  host.entries = [...host.entries, assistantEntry("failed", { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })];
  host.leafId = "turn-2";
  assert.deepEqual(store.sample().latestResponseUsage, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
});

test("a session replacement re-seeds the latest response from the new session's entries", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
  host.sessionId = "session-2";
  host.entries = [
    assistantEntry("resumed", { input: 30, output: 20, cacheRead: 10, cacheWrite: 5 }),
    { type: "message", message: { role: "toolResult", usage: usage(1, 1, 1, 1, 0, 0) } },
    { type: "compaction", usage: usage(1, 1, 1, 1, 0, 0) },
  ] as SessionEntry[];
  assert.deepEqual(store.sample().latestResponseUsage, { input: 30, output: 20, cacheRead: 10, cacheWrite: 5 });
});

test("a branch move with nothing appended keeps the counts held", () => {
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
  host.leafId = "other-branch";
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage,
    "the latest response is the last assistant message in append order, whichever branch the leaf is on");
});

// The session's message counts: pi's rule, over the one entry scan the token totals use (spec "The
// store holds the session's message counts"; design D2, D4).

/** A message of any role, as the host's own records carry system and `!command` messages. */
function roleEntry(id: string, role: string, content: unknown = []): SessionEntry {
  return {
    type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role, content, timestamp: 0 },
  } as SessionEntry;
}

/** An assistant message carrying tool-call blocks, whatever its stop reason. */
function toolCallEntry(id: string, calls: number, stopReason: "stop" | "aborted" = "stop"): SessionEntry {
  return {
    type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { role: "assistant", stopReason, content: Array.from({ length: calls }, () => ({ type: "toolCall" })) },
  } as SessionEntry;
}

/** The five count instants, in the order the counts themselves are listed. */
function countInstants(instants: Instants): number[] {
  return [instants.totalMessages, instants.userMessages, instants.assistantMessages, instants.toolCalls, instants.toolResults];
}

test("a message whose role no count names is in the total and in no role count", () => {
  const { store, host } = newStore(seed);
  host.entries = [promptEntry("u"), assistantEntry("a"), roleEntry("t", "toolResult"), roleEntry("s", "system")];
  const counts = store.sample().messageCounts;
  assert.deepEqual(counts, { total: 4, user: 1, assistant: 1, toolCalls: 0, toolResults: 1 },
    "the total counts every message entry; the roles count only their own");
  assert.ok(counts !== undefined && counts.total > counts.user + counts.assistant + counts.toolResults,
    "so the total is larger than the three role counts added together");
});

test("a message the leaf has moved past is still counted, because the scan reads the whole file", () => {
  const { store, host } = newStore(seed);
  host.entries = [promptEntry("u1"), promptEntry("u2")];
  host.leafId = "u1";
  const counts = store.sample().messageCounts;
  assert.ok(counts !== undefined, "the store holds the session's message counts");
  assert.equal(counts.total, 2, "the scan reads every entry, not the current branch");
});

test("a custom message is in no count", () => {
  const { store, host } = newStore(seed);
  host.entries = [{ type: "custom_message", id: "c", parentId: null, timestamp: "x", content: "hi" } as unknown as SessionEntry];
  assert.deepEqual(store.sample().messageCounts, { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 });
});

test("a tool call on an aborted response is counted", () => {
  const { store, host } = newStore(seed);
  host.entries = [toolCallEntry("a", 2, "aborted")];
  const counts = store.sample().messageCounts;
  assert.ok(counts !== undefined, "the store holds the session's message counts");
  assert.equal(counts.toolCalls, 2, "the host counts them on every assistant message");
  assert.equal(counts.assistant, 1);
  assert.equal(counts.total, 1);
});

test("an assistant message whose content is not a list adds no tool call, and still counts", () => {
  const { store, host } = newStore(seed);
  host.entries = [roleEntry("a", "assistant", "not a list")];
  const counts = store.sample().messageCounts;
  assert.ok(counts !== undefined, "the store holds the session's message counts");
  assert.equal(counts.toolCalls, 0);
  assert.equal(counts.assistant, 1);
  assert.equal(counts.total, 1);
});

test("a session with nothing to count reads five zeros, not unknown", () => {
  const { store } = newStore(seed);
  assert.deepEqual(store.sample().messageCounts, { total: 0, user: 0, assistant: 0, toolCalls: 0, toolResults: 0 });
});

test("the five count names are instant names", () => {
  for (const name of ["totalMessages", "userMessages", "assistantMessages", "toolCalls", "toolResults"]) {
    assert.ok((INSTANT_NAMES as readonly string[]).includes(name), `${name} is an instant name`);
  }
});

test("each message count is stamped by its own change alone", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  assert.deepEqual(countInstants(store.sample().instants), [0, 0, 0, 0, 0], "the first sample stamps all five");

  timer.move(1_000);
  host.entries = [promptEntry("u1")];
  host.leafId = "u1";
  assert.deepEqual(countInstants(store.sample().instants), [1_000, 1_000, 0, 0, 0], "a user message moves two counts");

  timer.move(1_000);
  host.entries = [...host.entries, assistantEntry("a1")];
  host.leafId = "a1";
  assert.deepEqual(countInstants(store.sample().instants), [2_000, 1_000, 2_000, 0, 0],
    "the assistant message moves the assistant and total counts, and the user count keeps its instant");
});

test("one sample's message counts are the next sample's object, and a moved leaf re-derives them", () => {
  const { store, host } = newStore(seed);
  host.entries = [promptEntry("u")];
  const first = store.sample();
  assert.deepEqual(first.messageCounts, { total: 1, user: 1, assistant: 0, toolCalls: 0, toolResults: 0 });
  assert.equal(first.messageCounts, store.sample().messageCounts, "the counts are one object");
  host.entries = [];
  host.leafId = "moved";
  assert.equal(store.sample().messageCounts?.total, 0, "a moved leaf re-derives them");
});

// The branch's compaction count: the `compaction` entries the host's branch walk holds, on the same
// (sessionId, leafId) key as the entry scan (spec "The store holds the branch's compaction count";
// design "The reading", O3).

/** A `compaction` record: the scan reads no field of it but the type, and the branch counts by type. */
function compactionEntry(id: string, parentId: string | null = null): SessionEntry {
  return {
    type: "compaction", id, parentId, timestamp: "2026-11-10T00:00:00.000Z",
    summary: "", firstKeptEntryId: id, tokensBefore: 0,
  } as SessionEntry;
}

test("A8 the count is the branch's, and a compaction off the branch is not in it", () => {
  const { store, host } = newStore(seed);
  // Two on the branch, and a third on a branch the leaf has moved past.
  host.branch = [compactionEntry("a"), compactionEntry("b", "a")];
  host.entries = [...host.branch, compactionEntry("abandoned", "a")];
  host.leafId = "b";
  assert.equal(store.sample().compactions, 2, "a compaction off the branch never shaped this context");
});

test("A9 a session with no compaction counts zero, distinguishable from unknown", () => {
  const { store, host } = newStore(seed);
  host.entries = [promptEntry("u")];
  host.leafId = "u";
  assert.equal(store.sample().compactions, 0);
  assert.notEqual(store.sample().compactions, undefined);
});

test("A10 an empty session counts zero", () => {
  const { store, host } = newStore(seed);
  host.entries = [];
  host.branch = [];
  host.leafId = null;
  assert.equal(store.sample().compactions, 0, "a null leaf and no entries still count nothing");
});

test("A11 a leaf move moves the count with the branch it reports", () => {
  const { store, host } = newStore(seed);
  const first = compactionEntry("a");
  const second = compactionEntry("b", "a");
  host.entries = [first, second];
  host.branch = [first, second];
  host.leafId = "b";
  assert.equal(store.sample().compactions, 2);
  host.branch = [first];
  host.leafId = "a";
  assert.equal(store.sample().compactions, 1, "the branch the leaf moved to holds one");
  host.branch = [first, second];
  host.leafId = "b";
  assert.equal(store.sample().compactions, 2, "and moving back counts both again");
});

test("A12 an append no turn boundary announces is counted by the next render", () => {
  const { store, host } = newStore(seed);
  assert.equal(store.sample().compactions, 0);
  // pi appends the compaction and moves the leaf to it, and the render that follows samples it.
  host.branch = [compactionEntry("compact")];
  host.entries = [...host.branch];
  host.leafId = "compact";
  assert.equal(store.sample().compactions, 1, "the leaf id the host reports has moved");
});

test("a leaf move moves the count's instant only when the count changes", () => {
  // The instant belongs to the count, not to the walk: a move that leaves the count equal is no
  // change, and a move that moves it is one (living "A timed datum carries the instant its value
  // last changed"; design "The texts").
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  host.branch = [compactionEntry("a"), compactionEntry("b", "a")];
  host.leafId = "b";
  timer.move(10);
  assert.equal(store.sample().compactions, 2, "the count the branch holds");
  assert.equal(store.sample().instants.compactions, 10, "stamped at the sample that first read it");

  timer.move(10);
  host.branch = [compactionEntry("a")];
  host.leafId = "a";
  assert.equal(store.sample().compactions, 1);
  assert.equal(store.sample().instants.compactions, 20, "the move lowered the count, so the instant moved");

  timer.move(10);
  host.branch = [compactionEntry("m")];
  host.leafId = "m";
  assert.equal(store.sample().compactions, 1, "another branch holding one");
  assert.equal(store.sample().instants.compactions, 20, "an equal count is no change, so the instant stayed");

  timer.move(10);
  assert.equal(store.sample().compactions, 1, "a sample that moved nothing");
  assert.equal(store.sample().instants.compactions, 20);
});

// The compaction limit: pi's settings read on every sample, the derivation keyed, and the reading's
// instant taken from the sample whose reading first differs (spec "The store holds the compaction
// limit"; design "The reading", CR-3, C8).

test("A2 no context usage still reads pi's settings on every sample", () => {
  // The settings are read whether or not a format names the limit, and whether or not the host has a
  // window to subtract from (design "The reading"; ruling on the keyed derivation).
  const { store, host, calls } = newStore(seed);
  host.contextUsage = undefined;
  store.sample();
  assert.equal(calls.settings, 1, "pi's settings are read on every sample, whether or not a name asks");
  store.sample();
  assert.equal(calls.settings, 2);
});

test("A3 two renders with nothing moved derive the limit once and walk the branch no second time", () => {
  const { store, host, calls } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  const first = store.sample();
  const second = store.sample();
  assert.equal(first.compactionLimit, 170_000, "the window minus the reserve");
  assert.equal(second.compactionLimit, 170_000, "and the next sample reads the same number");
  assert.equal(calls.derivations, 1, "one derivation serves both samples");
  assert.equal(calls.branch, 1, "a render that moved nothing walks the branch no second time");
});

test("A4 a change derives the limit once, and the sample after it derives nothing", () => {
  const { store, host, calls } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  assert.equal(store.sample().compactionLimit, 170_000);
  host.compaction = { reserveTokens: 40_000 };
  assert.equal(store.sample().compactionLimit, 160_000, "the changed setting's limit");
  assert.equal(calls.derivations, 2, "the changed setting derives once");
  assert.equal(store.sample().compactionLimit, 160_000);
  assert.equal(calls.derivations, 2, "and the sample after it derives nothing");
});

test("a selected model alone, or a window alone, derives the limit once", () => {
  const { store, host, calls } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  assert.equal(store.sample().compactionLimit, 170_000, "the seed's window minus the reserve");
  assert.equal(calls.derivations, 1);
  store.modelSelected("anthropic", "claude-sonnet-4");
  assert.equal(store.sample().compactionLimit, 170_000, "the stand-in ignores the model");
  assert.equal(calls.derivations, 2, "a selected model alone derives once");
  store.sample();
  assert.equal(calls.derivations, 2);
  host.contextUsage = { tokens: 86_400, percent: 8.64, contextWindow: 1_000_000 };
  assert.equal(store.sample().compactionLimit, 970_000, "the new window minus the same reserve");
  assert.equal(calls.derivations, 3, "a window alone derives once");
  store.sample();
  assert.equal(calls.derivations, 3);
});

test("A5 usage that returns at an unchanged key reads unknown and then the earlier number", () => {
  const timer = clock();
  const { store, host, calls } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  host.compaction = { reserveTokens: 30_000 };
  assert.equal(store.sample().compactionLimit, 170_000, "the known limit");
  assert.equal(store.sample().instants.compactionLimit, 0);

  timer.move(10);
  host.contextUsage = undefined;
  assert.equal(store.sample().compactionLimit, undefined, "no usage is an unknown limit");
  assert.equal(store.sample().instants.compactionLimit, 10, "unknown is a value, so the instant moved");

  timer.move(10);
  host.contextUsage = seed.contextUsage;
  assert.equal(store.sample().compactionLimit, 170_000, "the earlier number comes back");
  assert.equal(store.sample().instants.compactionLimit, 20, "and the instant moved at that sample too");
  assert.equal(calls.derivations, 1, "a sample with no usage leaves the held derivation untouched");
});

test("A6 a null token count leaves the limit known", () => {
  const { store, host } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  host.contextUsage = { tokens: null, percent: null, contextWindow: 200_000 };
  assert.equal(store.sample().compactionLimit, 170_000, "the window and the reserve are both known");
});

test("A7 release reads the settings and the branch no more", () => {
  const { store, host, calls } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  assert.equal(store.sample().compactionLimit, 170_000, "the limit before the release");
  const settings = calls.settings;
  const branch = calls.branch;
  store.dispose();
  const sample = store.sample();
  assert.equal(sample.compactionLimit, undefined, "the limit reads unknown after the release");
  assert.equal(sample.compactions, undefined, "and so does the count");
  assert.equal(calls.settings, settings, "pi's settings are not read");
  assert.equal(calls.branch, branch, "and the branch is not walked");
});

test("A15 a compaction setting changes with no append, and the limit follows it", () => {
  const { store, host } = newStore(seed);
  host.compaction = { reserveTokens: 30_000 };
  assert.equal(store.sample().compactionLimit, 170_000);
  host.compaction = { reserveTokens: 30_000, enabled: false };
  assert.equal(store.sample().compactionLimit, undefined, "the toggle turns the limit unknown");
  host.compaction = { reserveTokens: 30_000, enabled: true };
  assert.equal(store.sample().compactionLimit, 170_000, "and back on brings it back");
});

test("A13 compactionLimit and compactions are instant names", () => {
  for (const name of ["compactionLimit", "compactions"]) {
    assert.ok((INSTANT_NAMES as readonly string[]).includes(name), `${name} is an instant name`);
  }
});

test("A14 each new datum takes its instant from the sample whose reading first differs", () => {
  // One rule for both new readings: a change to the reading stamps its instant, and a derivation that
  // yields the same number is no change (design "The reading"; C8).
  const timer = clock();
  const { store, host, calls } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  host.compaction = { reserveTokens: 30_000 };
  const first = store.sample();
  assert.equal(first.instants.compactions, 0, "the count is stamped at the store's creation");
  assert.equal(first.instants.compactionLimit, 0, "and so is the limit");
  assert.equal(first.compactionLimit, 170_000);

  timer.move(10);
  host.compaction = { reserveTokens: 30_000, keepRecentTokens: 20_000 };
  const second = store.sample();
  assert.equal(second.compactionLimit, 170_000, "a derivation that yields the same number is no change");
  assert.equal(calls.derivations, 2, "the key moved, so the limit was derived again");
  assert.equal(second.instants.compactionLimit, 0, "the reading did not move, so its instant stayed");
  assert.equal(second.instants.compactions, 0);

  timer.move(10);
  host.contextUsage = undefined;
  const third = store.sample();
  assert.equal(third.compactionLimit, undefined, "no usage is an unknown limit");
  assert.equal(third.instants.compactionLimit, 20, "the instant moved with it");
  assert.equal(third.instants.compactions, 0, "and the count did not move");

  timer.move(10);
  host.contextUsage = seed.contextUsage;
  const fourth = store.sample();
  assert.equal(fourth.compactionLimit, 170_000);
  assert.equal(calls.derivations, 2, "the held derivation answered the returning usage");
  assert.equal(fourth.instants.compactionLimit, 30);
  assert.equal(fourth.instants.compactions, 0);
});

// The session's cache re-billing: every miss pi's rule counts, summed (spec "The store holds the
// session's cache re-billing" and "A cache miss is the miss pi's own rule names"; design D2–D4).

/** An assistant message carrying the counts and the per-category costs a worked price needs. */
function pricedMessage(options: {
  input?: number; cacheRead?: number; cacheWrite?: number;
  costs?: readonly [number, number, number];
  model?: string; stopReason?: AssistantMessage["stopReason"]; timestamp?: number; noUsage?: boolean;
} = {}): AssistantMessage {
  const [inputCost, cacheReadCost, cacheWriteCost] = options.costs ?? [0, 0, 0];
  return {
    role: "assistant", api: "anthropic", provider: "anthropic", model: options.model ?? "claude-opus-4",
    content: [], stopReason: options.stopReason ?? "stop", timestamp: options.timestamp ?? 0,
    ...(options.noUsage === true ? {} : {
      usage: {
        input: options.input ?? 0, output: 0, cacheRead: options.cacheRead ?? 0, cacheWrite: options.cacheWrite ?? 0,
        totalTokens: 0,
        cost: {
          input: inputCost, output: 0, cacheRead: cacheReadCost, cacheWrite: cacheWriteCost,
          total: inputCost + cacheReadCost + cacheWriteCost,
        },
      },
    }),
  } as AssistantMessage;
}

/** The entry the host persists a message as. */
function entryOf(id: string, message: AssistantMessage): SessionEntry {
  return { type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z", message } as SessionEntry;
}

/** The worked example's pair: a 50,000-token request, then a turn that reads 30,000 from cache. */
const PARTLY_CACHED_COSTS = [0.006, 0.009, 0.0675] as const;
function partlyCachedTurn(message: AssistantMessage): SessionEntry[] {
  return [entryOf("previous", pricedMessage({ input: 50_000, timestamp: 0 })), entryOf("turn", message)];
}

test("a partly cached turn misses 20,000 tokens, priced at its paid rate less its cache-read rate", () => {
  // $0.006 input, $0.009 cache-read and $0.0675 cache-write: $3, $0.30 and $3.75 per million, which
  // pi 1.4.0's own rule prices at exactly $0.0675, so no tolerance is needed here.
  const turn = pricedMessage({ input: 2_000, cacheRead: 30_000, cacheWrite: 18_000, costs: PARTLY_CACHED_COSTS, timestamp: 1_000 });
  const { store, host } = newStore(seed);
  host.entries = partlyCachedTurn(turn);
  const rebilling = store.sample().cacheRebilling;
  assert.ok(rebilling !== undefined, "the store holds the session's cache re-billing");
  assert.equal(rebilling.tokens, 20_000, "the tokens the turn missed");
  assert.equal(rebilling.misses, 1);
  assert.equal(rebilling.cost, 0.0675, "20,000 tokens at its paid rate less its cache-read rate");
});

test("a past miss that read no cache is priced by its own model's rate, not the model selected now", () => {
  // The reader answers a different rate per model, so a constant reader cannot prove this. The
  // store's selected model is the seed's opus; the miss is the haiku turn's, so only its rate prices it.
  const rates: Record<string, number> = { "anthropic/claude-opus-4": 0.0000015, "anthropic/claude-haiku": 0.0000001 };
  const { store, host } = newStore(seed, { cacheReadRate: (provider, model) => rates[`${provider}/${model}`] ?? 0 });
  host.entries = [
    entryOf("previous", pricedMessage({ input: 20_000, cacheRead: 30_000, model: "claude-opus-4", timestamp: 0 })),
    entryOf("turn", pricedMessage({ input: 50_000, model: "claude-haiku", costs: [0.1, 0, 0], timestamp: 1_000 })),
  ];
  const rebilling = store.sample().cacheRebilling;
  assert.ok(rebilling !== undefined, "the store holds the session's cache re-billing");
  assert.equal(rebilling.tokens, 50_000);
  assert.ok(Math.abs(rebilling.cost - 0.095) < 1e-9,
    `50,000 × ($2/M − $0.1/M) at the haiku rate, not the opus one, got ${rebilling.cost}`);
});

test("a miss under the display gate is in the figures, and the store holds no notice for it", () => {
  // 5,000 missed tokens clears the noise floor of 1,024 and not the display gate of 20,000 or $0.10.
  const previous = entryOf("previous", pricedMessage({ input: 1_000, cacheRead: 4_000, timestamp: 0 }));
  const turn = pricedMessage({ input: 5_000, costs: [0.005, 0, 0], timestamp: 1_000 });
  const { store, host } = newStore(seed);
  host.entries = [previous];
  store.messageEnded(turn);
  assert.equal(store.sample().notice, undefined, "the store holds no notice for it");
  host.entries = [previous, entryOf("turn", turn)];
  host.leafId = "turn";
  const rebilling = store.sample().cacheRebilling;
  assert.ok(rebilling !== undefined, "the store holds the session's cache re-billing");
  assert.equal(rebilling.tokens, 5_000, "and the figures count it");
  assert.equal(rebilling.misses, 1);
});

test("a miss on an aborted response is in the figures", () => {
  const turn = pricedMessage({
    input: 2_000, cacheRead: 30_000, cacheWrite: 18_000, costs: PARTLY_CACHED_COSTS, stopReason: "aborted", timestamp: 1_000,
  });
  const { store, host } = newStore(seed);
  host.entries = partlyCachedTurn(turn);
  const rebilling = store.sample().cacheRebilling;
  assert.ok(rebilling !== undefined, "the store holds the session's cache re-billing");
  assert.equal(rebilling.misses, 1, "the rule counts it; only the notice skips the response");
  assert.equal(rebilling.tokens, 20_000);
});

test("a session with no miss reads three zeros, and one sample's re-billing is the next sample's", () => {
  const { store, host } = newStore(seed);
  host.entries = [promptEntry("u")];
  const first = store.sample();
  assert.deepEqual(first.cacheRebilling, { cost: 0, tokens: 0, misses: 0 });
  assert.equal(first.cacheRebilling, store.sample().cacheRebilling, "the re-billing is one object");
});

test("a price that changes with no append keeps the rate the last scan read until the leaf moves", () => {
  let rate = 0.0000001;
  const { store, host } = newStore(seed, { cacheReadRate: () => rate });
  host.entries = [
    entryOf("previous", pricedMessage({ input: 20_000, cacheRead: 30_000, timestamp: 0 })),
    entryOf("turn", pricedMessage({ input: 50_000, costs: [0.1, 0, 0], timestamp: 1_000 })),
  ];
  const first = store.sample().cacheRebilling;
  assert.ok(first !== undefined, "the store holds the session's cache re-billing");
  assert.ok(Math.abs(first.cost - 0.095) < 1e-9, `50,000 × ($2/M − $0.1/M), got ${first.cost}`);
  rate = 0.0000005;
  assert.equal(store.sample().cacheRebilling?.cost, first.cost, "the registry moved and nothing was appended");
  host.leafId = "appended";
  assert.ok(Math.abs((store.sample().cacheRebilling?.cost ?? Number.NaN) - 0.075) < 1e-9,
    "an append moves the leaf and the scan");
});

test("an assistant message carrying no usage counts no miss, and the turn keeps the previous request", () => {
  const turn = pricedMessage({ input: 2_000, cacheRead: 30_000, cacheWrite: 18_000, costs: PARTLY_CACHED_COSTS, timestamp: 2_000 });
  const { store, host } = newStore(seed);
  host.entries = [
    entryOf("previous", pricedMessage({ input: 50_000, timestamp: 0 })),
    entryOf("usage-less", pricedMessage({ noUsage: true, timestamp: 1_000 })),
    entryOf("turn", turn),
  ];
  const sample = store.sample();
  const rebilling = sample.cacheRebilling;
  assert.ok(rebilling !== undefined, "the store holds the session's cache re-billing");
  assert.equal(rebilling.misses, 1, "the turn is measured against the request before the usage-less message");
  assert.equal(rebilling.tokens, 20_000);
  assert.equal(rebilling.cost, 0.0675, "at the same costs as a turn with no usage-less message before it");
  assert.equal(sample.messageCounts?.assistant, 3, "and the usage-less message is still counted");
});

test("the three re-billing names are instant names", () => {
  for (const name of ["rebilledCost", "rebilledTokens", "cacheMisses"]) {
    assert.ok((INSTANT_NAMES as readonly string[]).includes(name), `${name} is an instant name`);
  }
});

test("a miss priced at $0 moves the token and miss instants and leaves the dollars'", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  store.sample();
  timer.move(1_000);
  host.entries = [promptEntry("u1")];
  host.leafId = "turn-1";
  assert.equal(store.sample().instants.totalMessages, 1_000, "the count changed at the sample that saw it");

  timer.move(1_000);
  const turn = pricedMessage({ input: 2_000, cacheRead: 30_000, cacheWrite: 18_000, costs: [0, 0, 0], timestamp: 1_000 });
  host.entries = partlyCachedTurn(turn);
  host.leafId = "turn-2";
  const after = store.sample();
  assert.equal(after.cacheRebilling?.tokens, 20_000);
  assert.equal(after.instants.rebilledTokens, 2_000, "the tokens changed at the sample that saw it");
  assert.equal(after.instants.cacheMisses, 2_000, "and so did the count");
  assert.equal(after.instants.rebilledCost, 0, "the dollars did not move, so their instant did not");
});

test("two samples under one session and leaf scan once and share the totals and the latest response's usage", () => {
  const { store, host, calls } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  const first = store.sample();
  const second = store.sample();
  assert.equal(calls.entries, 1, "one read of the host's entries serves both samples");
  assert.deepEqual(first.latestResponseUsage, responseUsage);
  assert.equal(first.totals, second.totals, "the totals are one object");
  assert.equal(first.latestResponseUsage, second.latestResponseUsage, "and so is the latest response's usage");
});

for (const key of ["leafId", "sessionId"] as const) {
  test(`a moved ${key} scans again without a turn boundary`, () => {
    const { store, host, calls } = newStore(seed);
    store.sample();
    host[key] = "moved";
    host.entries = allEntries;
    assert.deepEqual(store.sample().totals, { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, cost: 0.46875 });
    assert.equal(calls.entries, 2);
  });
}

test("a null leaf is a cache key and moving away then back is two moves", () => {
  const { store, host, calls } = newStore(seed);
  store.sample();
  store.sample();
  assert.equal(calls.entries, 1);
  host.leafId = "next";
  store.sample();
  host.leafId = null;
  store.sample();
  assert.equal(calls.entries, 3);
  store.dispose();
  store.sample();
  assert.equal(calls.entries, 3);
});

test("context usage is read on every sample even when the scan key does not move", () => {
  const { store, host, calls } = newStore(seed);
  assert.deepEqual(store.sample().contextUsage, seed.contextUsage);
  host.contextUsage = { tokens: 86400, percent: 21.6, contextWindow: 400000 };
  assert.deepEqual(store.sample().contextUsage, host.contextUsage);
  host.contextUsage = { tokens: null, percent: null, contextWindow: 400000 };
  assert.equal(store.sample().contextUsage?.percent, null);
  host.contextUsage = undefined;
  assert.equal(store.sample().contextUsage, undefined);
  assert.equal(calls.usage, 4);
  assert.equal(calls.entries, 1);
});

test("a turn boundary repaints once only when scanned totals change and the next sample reuses the scan", () => {
  const { store, host, calls, repaints } = newStore(seed);
  store.sample();
  host.entries = allEntries;
  host.leafId = "turn-1";
  store.turnEnded();
  assert.equal(repaints(), 1);
  assert.deepEqual(store.sample().totals, { input: 118, output: 59, cacheRead: 23, cacheWrite: 12, cost: 0.46875 });
  assert.equal(calls.entries, 2);
  host.leafId = "turn-2";
  store.turnEnded();
  store.turnEnded();
  assert.equal(repaints(), 1, "an unchanged total never repaints, even at a new leaf");
  assert.equal(calls.entries, 3);
});

test("a turn boundary changing only cacheWrite still repaints", () => {
  const { store, host, repaints } = newStore(seed);
  store.sample();
  host.entries = [{ type: "usage", usage: usage(0, 0, 0, 1, 0, 999) }] as SessionEntry[];
  host.leafId = "cache-write";
  store.turnEnded();
  assert.equal(repaints(), 1);
  assert.equal(store.sample().totals?.cacheWrite, 1);
});

test("a turn boundary that alters only the latest response's usage repaints", () => {
  const { store, host, repaints } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  assert.deepEqual(store.sample().latestResponseUsage, responseUsage);
  // An all-zero response adds nothing to the totals, so only the response the store holds moves.
  host.entries = [...host.entries, assistantEntry("failed", { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })];
  host.leafId = "turn-2";
  store.turnEnded();
  assert.equal(repaints(), 1, "the response moved though the totals did not");
});

test("a turn boundary after a second failed prompt repaints, because the message counts moved", () => {
  // A failed prompt's response reports all-zero usage, so the totals are what the store last read;
  // the user and assistant counts differ, which is what this repaint is for (design D5).
  const failed = (id: string): SessionEntry => assistantEntry(id, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  const { store, host, repaints } = newStore(seed);
  host.entries = [promptEntry("u1"), failed("a1")];
  store.sample();
  host.entries = [...host.entries, promptEntry("u2"), failed("a2")];
  host.leafId = "turn-2";
  store.turnEnded();
  assert.equal(store.sample().totals?.input, 0, "the totals are what the store last read");
  assert.equal(repaints(), 1, "the user and assistant counts moved, so the store asks for a repaint");
});

test("a turn boundary bringing the session's first response repaints, unknown to a value being a change", () => {
  const { store, host, repaints } = newStore(seed);
  assert.equal(store.sample().latestResponseUsage, undefined, "no response yet");
  host.entries = [assistantEntry("failed", { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 })];
  host.leafId = "turn-1";
  store.turnEnded();
  assert.equal(repaints(), 1);
  assert.deepEqual(store.sample().latestResponseUsage, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
});

test("a turn boundary that alters no held datum repaints nothing", () => {
  const { store, host, repaints } = newStore(seed);
  host.entries = [assistantEntry("first", responseUsage)];
  store.sample();
  host.leafId = "turn-2";
  store.turnEnded();
  assert.equal(repaints(), 0, "a new leaf with nothing appended is not a change");
});

test("a turn boundary before the first render fills the cache without repainting", () => {
  const { store, host, calls, repaints } = newStore(seed);
  host.entries = allEntries;
  store.turnEnded();
  assert.equal(repaints(), 0);
  assert.equal(store.sample().totals?.input, 118);
  assert.equal(calls.entries, 1);
});

test("a disposed turn boundary calls neither reader and requests no repaint", () => {
  const { store, calls, repaints } = newStore(seed);
  store.dispose();
  store.turnEnded();
  assert.deepEqual(calls, { usage: 0, entries: 0, branch: 0, settings: 0, derivations: 0 });
  assert.equal(repaints(), 0);
});

test("a datum seeded undefined reads undefined, not an empty string and not zero", () => {
  const { store } = newStore(unknown);
  const sample = store.sample();
  assert.equal(sample.provider, undefined);
  assert.equal(sample.model, undefined);
  assert.equal(sample.thinkingLevel, undefined);
  assert.equal(sample.cwd, undefined);
  assert.notEqual(sample.provider, "");
  assert.notEqual(sample.model, 0);
});

test("a datum seeded with an empty string reads it, distinguishable from unknown", () => {
  const { store } = newStore({ ...seed, model: "", thinkingLevel: undefined });
  const sample = store.sample();
  assert.equal(sample.model, "");
  assert.equal(sample.thinkingLevel, undefined);
  assert.notEqual(sample.model, sample.thinkingLevel);
});

test("a model selection replaces the held provider and model", () => {
  const { store } = newStore(seed);
  store.modelSelected("openai", "gpt-5");
  const sample = store.sample();
  assert.equal(sample.provider, "openai");
  assert.equal(sample.model, "gpt-5");
  assert.equal(sample.thinkingLevel, "high", "the level is not the model's to change");
});

test("a thinking-level selection replaces the held level", () => {
  const { store } = newStore(seed);
  store.thinkingLevelSelected("low");
  const sample = store.sample();
  assert.equal(sample.thinkingLevel, "low");
  assert.equal(sample.provider, "anthropic", "the model is not the level's to change");
  assert.equal(sample.model, "claude-opus-4");
});

test("a restore-style push carrying the seeded values changes nothing", () => {
  const { store } = newStore(seed);
  store.modelSelected("anthropic", "claude-opus-4");
  store.thinkingLevelSelected("high");
  assert.deepEqual(store.sample(), seed);
});

test("a sample handed out earlier keeps its values after a later push", () => {
  const { store } = newStore(seed);
  const before = store.sample();
  store.modelSelected("openai", "gpt-5");
  assert.deepEqual(before, seed, "the earlier sample is a value, not a live view");
  assert.equal(store.sample().model, "gpt-5");
});

test("a model selection that changes a datum requests exactly one repaint", () => {
  const { store, repaints } = newStore(seed);
  store.modelSelected("openai", "gpt-5");
  assert.equal(repaints(), 1, "one repaint, though two datums changed");
  store.modelSelected("openai", "gpt-5.1");
  assert.equal(repaints(), 2, "a changed model alone also repaints once");
});

test("a thinking-level selection that changes the level requests exactly one repaint", () => {
  const { store, repaints } = newStore(seed);
  store.thinkingLevelSelected("low");
  assert.equal(repaints(), 1);
});

test("a push carrying the values the store already holds requests no repaint", () => {
  const { store, repaints } = newStore(seed);
  store.modelSelected("anthropic", "claude-opus-4");
  store.thinkingLevelSelected("high");
  assert.equal(repaints(), 0);
});

test("disposal is idempotent", () => {
  const { store } = newStore(seed);
  store.dispose();
  assert.doesNotThrow(() => store.dispose(), "a second dispose does nothing");
});

test("a disposed store reads every datum unknown without calling throwing readers", () => {
  const calls = { usage: 0, entries: 0 };
  const store = createSessionDataStore({
    seed,
    requestRender: () => {},
    readUsage: () => {
      calls.usage++;
      throw new Error("stale context");
    },
    readEntries: () => {
      calls.entries++;
      throw new Error("stale entries");
    },
    readBranch: () => [],
    readCompactionSettings: () => undefined,
    compactionLimitOf: () => undefined,
    now: () => 0,
    schedule: () => () => {},
    cacheReadRate: () => 0,
  });
  store.dispose();
  assert.deepEqual(store.sample(), unknown);
  assert.deepEqual(calls, { usage: 0, entries: 0 });
});

test("a sample handed out before disposal keeps its values", () => {
  const { store } = newStore(seed);
  const before = store.sample();
  store.dispose();
  assert.deepEqual(before, seed);
  assert.deepEqual(store.sample(), unknown);
});

test("a push after disposal requests no repaint", () => {
  const { store, repaints } = newStore(seed);
  store.dispose();
  store.modelSelected("openai", "gpt-5");
  store.thinkingLevelSelected("low");
  assert.equal(repaints(), 0);
});

test("a disposed store and its all-unknown replacement both read without throwing", () => {
  const first = newStore(seed);
  first.store.dispose();
  const second = newStore(unknown);
  assert.doesNotThrow(() => first.store.sample());
  assert.doesNotThrow(() => second.store.sample());
  assert.equal(second.store.sample().model, undefined);
});

test("the branch is held as reported, and the host's null reads unknown rather than an empty string", () => {
  const { store } = newStore(seed);
  store.branchChanged("main");
  assert.equal(store.sample().branch, "main");
  store.branchChanged("detached");
  assert.equal(store.sample().branch, "detached", "detached is the text the host reports");
  store.branchChanged(null);
  assert.equal(store.sample().branch, undefined);
  assert.notEqual(store.sample().branch, "");
});

test("a branch change repaints once, and a report of the branch already held repaints nothing", () => {
  const { store, repaints } = newStore(seed);
  store.branchChanged("main");
  assert.equal(repaints(), 1, "a first report replaces unknown and repaints");
  store.branchChanged("main");
  assert.equal(repaints(), 1, "the held branch repaints nothing");
  store.branchChanged("feature/x");
  assert.equal(repaints(), 2);
  assert.equal(store.sample().branch, "feature/x");
});

test("the session's name is seeded, replaced by a push, and cleared to unknown", () => {
  const { store, repaints } = newStore({ ...seed, sessionName: "refactor footer" });
  assert.equal(store.sample().sessionName, "refactor footer");
  store.sessionNamed("docs");
  assert.equal(store.sample().sessionName, "docs");
  assert.equal(repaints(), 1);
  store.sessionNamed(undefined);
  assert.equal(store.sample().sessionName, undefined, "a cleared name is unknown, not stale");
  assert.equal(repaints(), 2, "clearing the name is a change and repaints");
  store.sessionNamed(undefined);
  assert.equal(repaints(), 2, "a push that changes nothing repaints nothing");
});

test("statuses are read once per sample, held raw, and an empty map reads unknown", () => {
  const { store } = newStore(seed);
  let reads = 0;
  const statuses = new Map([["b", "idle"], ["a", "3 tasks"]]);
  store.readStatusesFrom(() => {
    reads++;
    return statuses;
  });
  const sample = store.sample();
  assert.equal(reads, 1, "one sample asks the host once");
  assert.equal(sample.statuses, statuses, "the host's map is held raw, not composed here");
  assert.deepEqual([...sample.statuses!.keys()], ["b", "a"], "the store does not order them");
  store.readStatusesFrom(() => new Map());
  assert.equal(store.sample().statuses, undefined, "an empty set is unknown");
});

test("a branch push, a name push and a status reader after disposal leave the store untouched", () => {
  const { store, repaints } = newStore(seed);
  let reads = 0;
  store.readStatusesFrom(() => { reads++; return new Map([["a", "x"]]); });
  store.dispose();
  store.branchChanged("main");
  store.sessionNamed("docs");
  assert.equal(repaints(), 0);
  assert.equal(store.sample().branch, undefined);
  assert.equal(store.sample().sessionName, undefined);
  assert.equal(store.sample().statuses, undefined);
  assert.equal(reads, 0, "a disposed store reads no statuses");
});

test("a completed assistant message's notice is the store's notice datum", () => {
  const { store, repaints } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  const sample = store.sample();
  const notice: Notice | undefined = sample.notice;
  assert.deepEqual(notice, { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } });
  assert.equal(sample.instants.notice, 0, "the instant it arrived at");
  assert.equal(repaints(), 1, "the arrival requests one repaint, as every push does");
});

test("a user message, a non-message event and an aborted or errored message take no notice", () => {
  const { store } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded({ role: "user", content: [], timestamp: 0 } as MessageEndEvent["message"]);
  assert.equal(store.sample().notice, undefined, "a user message");
  for (const stopReason of ["aborted", "error"] as const) {
    store.messageEnded(noticeMessage({ stopReason }));
    assert.equal(store.sample().notice, undefined, stopReason);
  }
});

test("a compaction and a branch summary each hold their usage as a notice", () => {
  const { store } = newNoticeStore();
  store.compactionEnded(usageOf(100, 200, 300, 0.38, 400));
  assert.deepEqual(store.sample().notice, { kind: "compaction", values: { tokens: "1.0k", cost: " (~$0.38)" } });
  store.branchSummarised(usageOf(100, 200, 300, 0.38, 400));
  assert.deepEqual(store.sample().notice, { kind: "branchSummary", values: { tokens: "1.0k", cost: " (~$0.38)" } });
});

test("a compaction or a branch summary carrying no usage takes no notice", () => {
  const { store } = newNoticeStore();
  store.compactionEnded(undefined);
  assert.equal(store.sample().notice, undefined);
  store.branchSummarised(undefined);
  assert.equal(store.sample().notice, undefined);
});

test("a notice's instant requests exactly one repaint, and the store keeps the notice", () => {
  // The store holds the notice and never hides it; a render's commit is what arms its repaint
  // (design D11 points 1 and 3).
  const { store, timer, calls, repaints } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  assert.equal(repaints(), 1, "the arrival requests the first repaint");
  const held = { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } };
  assert.deepEqual(store.sample().notice, held);
  assert.equal(timer.pending(), 0, "and arms nothing of its own");

  store.expireAt(10_000);
  store.rendered();
  assert.deepEqual(timer.arms, [10_000], "the render's commit arms the piece's instant");
  const before = { ...calls };
  timer.advance(10_000);
  assert.equal(repaints(), 2, "the instant requests the second repaint");
  assert.deepEqual(calls, before, "and the fire asks the host nothing");
  const after = store.sample();
  assert.deepEqual(after.notice, held, "the store never hides the notice");
  assert.equal(after.instants.notice, 0, "with the instant it arrived at");
  assert.equal(timer.pending(), 0, "and the handle is spent");
});

test("a read past the instant keeps the notice and its instant, and asks for nothing", () => {
  const { store, timer, repaints } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  store.expireAt(10_000);
  store.rendered();
  timer.move(10_000);
  const sample = store.sample();
  assert.deepEqual(sample.notice, { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } },
    "the store still holds the notice past its time");
  assert.equal(sample.instants.notice, 0, "with the instant it arrived at");
  assert.equal(repaints(), 1, "the arrival asked once and a read asks nothing of the store");
  assert.equal(timer.pending(), 1, "the armed repaint is still pending");
});

test("a newer notice replaces the shown one and takes its whole visible time from its own arrival", () => {
  const { store, timer, repaints } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  store.expireAt(10_000);
  store.rendered();

  timer.move(8_000);
  store.compactionEnded(usageOf(100, 200, 300, 0.38));
  const replaced = store.sample();
  assert.equal(replaced.notice?.kind, "compaction", "the newer replaces the shown");
  assert.equal(replaced.instants.notice, 8_000, "stamped from its own arrival");
  assert.equal(timer.pending(), 1, "the first piece's repaint is still the one armed");

  store.expireAt(18_000);
  store.rendered();
  assert.deepEqual(timer.cancels, [10_000], "the first instant's callback was cancelled at the commit");
  assert.deepEqual(timer.arms, [10_000, 10_000], "and the second piece's instant is armed");
  assert.equal(timer.pending(), 1);
  const before = repaints();
  timer.advance(9_999);
  assert.equal(repaints(), before, "one second short of its full time");
  timer.advance(1);
  assert.equal(repaints(), before + 1, "then its own instant asks for one repaint");
  assert.equal(store.sample().instants.notice, 8_000, "and the notice stays held with its own instant");
});

test("one message carrying a thinking drop and a miss keeps the miss", () => {
  const { store } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage({ dropped: 2 }));
  assert.equal(store.sample().notice?.kind, "miss");
  assert.equal(store.sample().notice?.values.blocks, undefined, "the thinking notice is lost");
});

test("the thinking delta reads the branch, not the entries: a sibling's higher count stays silent", () => {
  const sibling = previousEntry({ dropped: 2 });
  const current = previousEntry();
  // The turn reads no cache, so the entries yield no miss and the thinking step decides; the
  // sibling dropped two blocks and the branch's previous message dropped none.
  const turn = noticeMessage({ dropped: 1, cacheRead: 0 });
  const { store } = newNoticeStore({ entries: [sibling], branch: [current] });
  store.messageEnded(turn);
  assert.deepEqual(store.sample().notice, { kind: "thinkingOne", values: { blocks: "1" } });
});

test("a usage-less entry before the ended message: the notice measures the request before it", () => {
  // A session file can hold an assistant message with no usage. pi's own copy of the miss rule
  // reads `usage.input` there with no guard and throws; the one shared copy counts no miss for it,
  // leaves the previous request as it was, and measures the ended message against that request.
  const entries = [previousEntry(), assistantEntry("usage-less")];
  const { store } = newNoticeStore({ entries });
  const ended = noticeMessage();
  assert.doesNotThrow(() => store.messageEnded(ended), "the notice's walk does not throw on a message with no usage");
  const notice = store.sample().notice;
  assert.equal(notice?.kind, "miss", "the notice measured the request before the usage-less message");
  assert.equal(notice?.values.tokens, "20k");
});

test("the cache-warm entry is the previous request the miss rule measures", () => {
  const { store } = newNoticeStore({ entries: [cacheWarmEntry()] });
  store.messageEnded(noticeMessage());
  assert.equal(store.sample().notice?.kind, "miss", "the warm measures the turn though no warm notice shows");
});

test("a previous request taken as the message ends: the notice reads the entries, not the last render's", () => {
  // The last render read a request the turn does not miss against. A cache-warm entry lands with no
  // render before the message ends, and the leaf is held, so the cached scan's key still matches.
  const { store, host } = newStore(seed);
  host.entries = [assistantEntry("previous", { input: 50_000, output: 0, cacheRead: 0, cacheWrite: 0 })];
  store.sample();
  host.entries = [...host.entries, cacheWarmEntry()];
  store.messageEnded(noticeMessage());
  assert.equal(store.sample().notice?.kind, "miss", "the warm entry the last render never read is the previous request");
});

test("disposal clears the pending repaint, and a message after it takes no notice and repaints nothing", () => {
  const { store, timer, repaints } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  store.expireAt(10_000);
  store.rendered();
  assert.equal(timer.pending(), 1);
  assert.equal(repaints(), 1, "the arrival requests one repaint");

  store.dispose();
  assert.equal(timer.pending(), 0, "the handle is cancelled");
  timer.advance(10_000);
  assert.equal(repaints(), 1, "no expiry repaints after disposal");
  assert.equal(store.sample().notice, undefined);

  store.expireAt(20_000);
  store.rendered();
  assert.equal(timer.pending(), 0, "a disposed store arms nothing");
  store.messageEnded(noticeMessage());
  assert.equal(repaints(), 1, "a message after disposal takes no notice and repaints nothing");
});

// Group 1: one last-change instant per reading (design D11 point 1, spec "A timed datum carries the
// instant its value last changed").

test("S10a A status changed in place", () => {
  const statuses = new Map([["job", "running"]]);
  const timer = clock();
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  store.readStatusesFrom(() => statuses);
  assert.equal(store.sample().instants.statuses, 0, "the first value read is stamped at the sample that read it");

  statuses.set("job", "done");
  timer.move(60_000);
  assert.equal(store.sample().instants.statuses, 60_000, "the change is seen at the first sample that reads it");

  timer.move(1_000);
  assert.equal(store.sample().instants.statuses, 60_000, "a value read again unchanged keeps its instant");
});

test("S10b One number of a reading changes", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  assert.equal(store.sample().instants.contextTokens, 0);
  assert.equal(store.sample().instants.contextWindow, 0);

  timer.move(5_000);
  host.contextUsage = { tokens: 200, percent: 43.2, contextWindow: 200_000 };
  const changed = store.sample();
  assert.equal(changed.instants.contextTokens, 5_000, "the token count changed");
  assert.equal(changed.instants.contextWindow, 0, "the window did not");
});

test("A pulled value that goes unknown and returns stamps each change", () => {
  // An unknown value is a value: the instant is when the store first held its current one, so a
  // count that goes unknown and comes back unchanged counts from its return (design D11 point 1).
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  timer.move(1_000);
  assert.equal(store.sample().instants.contextTokens, 1_000, "the first known count");
  timer.move(1_000);
  host.contextUsage = undefined;
  const unknown = store.sample().instants;
  assert.deepEqual([unknown.contextTokens, unknown.contextWindow, unknown.contextPercent], [2_000, 2_000, 2_000],
    "known to unknown is a change");
  timer.move(1_000);
  host.contextUsage = seed.contextUsage;
  const back = store.sample().instants;
  assert.deepEqual([back.contextTokens, back.contextWindow, back.contextPercent], [3_000, 3_000, 3_000],
    "unknown to the same numbers is a change");
});

test("S10c a model selection stamps the model's instant, and a repeat keeps it", () => {
  const timer = clock();
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  store.sample();
  timer.move(100);
  store.modelSelected("openai", "gpt-x");
  assert.equal(store.sample().instants.model, 100, "the selection stamps the model");

  timer.move(200);
  store.modelSelected("openai", "gpt-x");
  assert.equal(store.sample().instants.model, 100, "an unchanged value keeps its instant");
});

test("S10d The instant passes", () => {
  const { store, timer } = newNoticeStore({ entries: [previousEntry()] });
  store.messageEnded(noticeMessage());
  timer.move(60_000);
  const readings = store.sample();
  assert.notEqual(readings.notice, undefined, "the store never hides the notice");
  assert.equal(readings.instants.notice, 0, "the instant it arrived at");
  assert.equal(readings.sampledAt, 60_000, "the sample's own instant");
});

test("A pulled value first read after creation stamps its first known reading", () => {
  const timer = clock();
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  timer.move(3_000);
  assert.equal(store.sample().instants.contextTokens, 3_000, "the first sample that reads a known value stamps it");
  assert.equal(store.sample().instants.provider, 0, "a pushed value seeded at creation is stamped then");

  timer.move(1_000);
  assert.equal(store.sample().instants.contextTokens, 3_000, "a value read again unchanged keeps its instant");
});

test("a reading present at creation is stamped at creation", () => {
  const timer = clock();
  timer.move(2_000);
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  assert.equal(store.sample().instants.model, 2_000, "the seed is the value's first change");
  assert.equal(store.sample().instants.provider, 2_000);
});

test("a push of the value the store already holds keeps its instant", () => {
  const timer = clock();
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  store.sample();
  timer.move(500);
  store.modelSelected("anthropic", "claude-opus-4");
  store.thinkingLevelSelected("high");
  const sample = store.sample();
  assert.equal(sample.instants.model, 0, "the model did not change");
  assert.equal(sample.instants.thinkingLevel, 0, "the level did not change");
});

test("a reading the host never supplies keeps its creation instant", () => {
  const timer = clock();
  timer.move(7_000);
  const { store } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  const sample = store.sample();
  assert.equal(sample.instants.statuses, 7_000, "no status reader was ever set, so the creation instant stands");
  assert.equal(sample.instants.branch, 7_000, "no branch was ever reported");
});

/** The four turn counts' instants, in the order the session totals' own four are stamped. */
function turnInstants(instants: Instants): number[] {
  return [instants.turnInputTokens, instants.turnOutputTokens, instants.turnCacheReadTokens, instants.turnCacheWriteTokens];
}

test("each turn count is stamped by its own change alone", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  host.entries = [assistantEntry("first", { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 })];
  assert.deepEqual(turnInstants(store.sample().instants), [0, 0, 0, 0], "the first response stamps all four");

  timer.move(1_000);
  host.entries = [...host.entries, assistantEntry("second", { input: 20, output: 5, cacheRead: 0, cacheWrite: 0 })];
  host.leafId = "turn-2";
  const second = store.sample().instants;
  assert.equal(second.turnInputTokens, 1_000, "the input changed");
  assert.equal(second.turnOutputTokens, 0, "the output did not, so it keeps its instant");

  timer.move(1_000);
  const third = store.sample().instants;
  assert.equal(third.turnInputTokens, 1_000, "an unchanged sample keeps the input's instant");
  assert.equal(third.turnOutputTokens, 0, "and the output's");

  timer.move(1_000);
  host.entries = [...host.entries, assistantEntry("fourth", { input: 20, output: 5, cacheRead: 3, cacheWrite: 0 })];
  host.leafId = "turn-4";
  assert.deepEqual(turnInstants(store.sample().instants), [1_000, 0, 3_000, 0], "the cache-read changed alone");

  timer.move(1_000);
  host.entries = [...host.entries, assistantEntry("fifth", { input: 20, output: 5, cacheRead: 3, cacheWrite: 4 })];
  host.leafId = "turn-5";
  assert.deepEqual(turnInstants(store.sample().instants), [1_000, 0, 3_000, 4_000], "and then the cache-write alone");
});

test("each session total is stamped by its own change alone", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  const totalInstants = (instants: Instants): number[] =>
    [instants.inputTokens, instants.outputTokens, instants.cacheReadTokens, instants.cacheWriteTokens, instants.cost];
  assert.deepEqual(totalInstants(store.sample().instants), [0, 0, 0, 0, 0], "the first sample stamps all five");
  const steps = [
    [usage(1, 0, 0, 0, 0, 0), [1_000, 0, 0, 0, 0]],
    [usage(0, 1, 0, 0, 0, 0), [1_000, 2_000, 0, 0, 0]],
    [usage(0, 0, 1, 0, 0, 0), [1_000, 2_000, 3_000, 0, 0]],
    [usage(0, 0, 0, 1, 0, 0), [1_000, 2_000, 3_000, 4_000, 0]],
    [usage(0, 0, 0, 0, 0.5, 0), [1_000, 2_000, 3_000, 4_000, 5_000]],
  ] as const;
  steps.forEach(([appended, expected], index) => {
    timer.move(1_000);
    host.entries = [...host.entries, { type: "usage", usage: appended } as SessionEntry];
    host.leafId = `turn-${index + 1}`;
    assert.deepEqual(totalInstants(store.sample().instants), expected, `step ${index + 1} moves one total alone`);
  });
});

test("a change to or from unknown stamps all four turn counts", () => {
  const timer = clock();
  const { store, host } = newStore(seed, { now: timer.now, schedule: timer.schedule });
  timer.move(1_000);
  assert.deepEqual(turnInstants(store.sample().instants), [0, 0, 0, 0],
    "a session whose first sample reads unknown keeps its creation instant");

  timer.move(1_000);
  host.entries = [assistantEntry("first", { input: 10, output: 5, cacheRead: 2, cacheWrite: 1 })];
  host.leafId = "turn-1";
  assert.deepEqual(turnInstants(store.sample().instants), [2_000, 2_000, 2_000, 2_000],
    "unknown to a value is a change for every count");

  timer.move(2_000);
  host.entries = [...host.entries, assistantEntry("second")];
  host.leafId = "turn-2";
  assert.deepEqual(turnInstants(store.sample().instants), [4_000, 4_000, 4_000, 4_000],
    "and so is a value going back to unknown");
});

// The one pending repaint: `expireAt` collects, `rendered` commits (design D11 point 3, spec "The
// store requests one repaint at a timed datum's instant").

test("S11a One repaint at the instant", () => {
  const { store, timer, repaints } = newNoticeStore();
  store.expireAt(5_000);
  store.rendered();
  assert.deepEqual(timer.arms, [5_000], "one callback, armed at the instant collected");

  timer.advance(5_000);
  assert.equal(repaints(), 1, "exactly one repaint at the instant");
  assert.equal(timer.pending(), 0, "and the handle is spent");
});

test("S11b No timed datum, no timer", () => {
  const { store, timer } = newNoticeStore();
  store.expireAt(5_000);
  store.rendered();
  assert.equal(timer.pending(), 1);
  store.rendered();
  assert.equal(timer.pending(), 0, "nothing is showing, so nothing is pending");
});

test("S11c An early fire", () => {
  const { store, timer, repaints } = newNoticeStore();
  store.expireAt(5_000);
  store.rendered();
  timer.move(2_000);
  timer.fire();
  assert.equal(repaints(), 0, "no repaint early");
  assert.deepEqual(timer.arms, [5_000, 3_000], "one callback re-armed for the time left");
  assert.equal(timer.pending(), 1);
});

test("S11d the earliest of several collected instants decides the one callback", () => {
  const { store, timer } = newNoticeStore();
  store.expireAt(9_000);
  store.expireAt(5_000);
  store.rendered();
  assert.deepEqual(timer.arms, [5_000], "the earliest instant is the one armed");
  assert.equal(timer.pending(), 1);
});

test("A sample outside a render keeps the pending repaint", () => {
  const { store, timer, repaints } = newNoticeStore();
  store.expireAt(5_000);
  store.rendered();
  store.turnEnded();
  assert.equal(timer.pending(), 1, "a sample commits nothing");
  timer.advance(5_000);
  assert.equal(repaints(), 1, "exactly one repaint was requested");
});

test("a release with a collection pending leaves nothing armed", () => {
  const { store, timer } = newNoticeStore();
  store.expireAt(5_000);
  store.dispose();
  assert.equal(timer.pending(), 0);
  store.expireAt(9_000);
  store.rendered();
  assert.equal(timer.pending(), 0, "a disposed store arms nothing");
});

test("an instant already past is armed at delay 0 and its fire requests one repaint", () => {
  const { store, timer, repaints } = newNoticeStore();
  store.expireAt(0);
  store.rendered();
  assert.deepEqual(timer.arms, [0]);
  timer.advance(0);
  assert.equal(repaints(), 1);
});
