import assert from "node:assert/strict";
import { homedir } from "node:os";
import { test } from "node:test";

import type {
  ContextUsage, ExtensionAPI, ExtensionContext, MessageEndEvent, SessionEntry,
} from "@earendil-works/pi-coding-agent";

import { feedSessionData, type FooterDatumSource } from "../extensions/jefferson/data/session-data-feed.ts";
import { foregroundCheck } from "../extensions/jefferson/format.ts";
import { fakeTheme } from "./fake-theme.ts";

const fgCheck = foregroundCheck(fakeTheme());

/**
 * What a case may replace between two samples: pi's merged settings, and the usage the host reports.
 * One object serves both fakes, so a case moves the window and the settings the way pi does.
 */
interface FeedHeld {
  settings: ReturnType<ExtensionAPI["getSettings"]>;
  usage: ContextUsage | undefined;
}

/** The host's `pi.on` register and its settings read: what a test fires, and the releases it ran. */
function fakePi(held: FeedHeld) {
  const handlers = new Map<string, (event: unknown) => void>();
  const released: string[] = [];
  const reads = { settings: 0 };
  const pi = {
    on: (event: string, handler: (event: unknown) => void) => {
      handlers.set(event, handler);
      return () => void released.push(event);
    },
    // pi hands back a fresh clone of its merged settings, never the object a case holds.
    getSettings: (): ReturnType<ExtensionAPI["getSettings"]> => {
      reads.settings += 1;
      return structuredClone(held.settings);
    },
  };
  return {
    pi: pi as unknown as ExtensionAPI,
    fire: (event: string, payload?: unknown) => handlers.get(event)?.(payload),
    released,
    reads,
    subscribed: () => [...handlers.keys()],
  };
}

type AssistantMessage = Extract<MessageEndEvent["message"], { role: "assistant" }>;

/** An assistant message for the notice events: 20,000 missed tokens against a 100,000-token prompt. */
function noticeMessage(options: { dropped?: number; stopReason?: AssistantMessage["stopReason"]; input?: number; cacheRead?: number } = {}): AssistantMessage {
  const dropped = options.dropped ?? 0;
  const input = options.input ?? 20_000;
  const cacheRead = options.cacheRead ?? 80_000;
  return {
    role: "assistant", api: "anthropic", provider: "anthropic", model: "claude-opus-4",
    content: [], stopReason: options.stopReason ?? "stop", timestamp: 0,
    usage: { input, output: 0, cacheRead, cacheWrite: 0, totalTokens: 0, cost: { input: 0.1, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.1 } },
    ...(dropped === 0 ? {} : {
      diagnostics: [{
        type: "anthropic_input_transformations", timestamp: 0,
        details: { transformations: Array.from({ length: dropped }, () => ({ type: "thinking_dropped" })) },
      }],
    }),
  };
}

/** The previous request's entry: a 100,000-token prompt whose 80,000 cache reads reported caching. */
function previousEntry(): SessionEntry {
  return {
    type: "message", id: "previous", parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: { ...noticeMessage(), usage: { input: 20_000, output: 0, cacheRead: 80_000, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } } },
  } as SessionEntry;
}

/** The host's session context, faked at the boundary; nothing here is the code under test. */
function fakeContext(
  options: { sessionName?: string; entries?: SessionEntry[]; branch?: SessionEntry[]; cacheRead?: number } = {},
  held: FeedHeld,
) {
  const ctx = {
    cwd: "/Users/joelleibow/Projects/pi-jefferson",
    model: { provider: "anthropic", id: "claude-opus-4" },
    thinkingLevel: "high",
    getContextUsage: () => held.usage,
    modelRegistry: {
      find: () => options.cacheRead === undefined ? undefined : { cost: { cacheRead: options.cacheRead } },
    },
    sessionManager: {
      getSessionName: () => options.sessionName,
      getSessionId: () => "session-1",
      getLeafId: () => null,
      getEntries: () => options.entries ?? [],
      getBranch: () => options.branch ?? [],
    },
  };
  return ctx as unknown as ExtensionContext;
}

/** The feed built over the fakes, its home read supplied as the composition root supplies it. */
function feed(options: {
  sessionName?: string; readHome?: () => string; namesNotice?: boolean;
  entries?: SessionEntry[]; branch?: SessionEntry[]; cacheRead?: number;
  settings?: ReturnType<ExtensionAPI["getSettings"]>;
  usage?: ContextUsage;
} = {}) {
  const held: FeedHeld = { settings: options.settings ?? {}, usage: options.usage };
  const host = fakePi(held);
  const repaints = { count: 0 };
  const readHome = options.readHome ?? (() => "/Users/joelleibow");
  const fed = feedSessionData(
    host.pi, fakeContext(options, held), () => void (repaints.count += 1), readHome,
    () => 0, () => () => {}, options.namesNotice ?? false,
  );
  return {
    ...fed, fire: host.fire, released: host.released, subscribed: host.subscribed,
    repaints: () => repaints.count, held, reads: host.reads,
  };
}

test("the home directory is the one the host process reports, and none is unknown", (t) => {
  const previous = process.env.HOME;
  t.after(() => {
    if (previous === undefined) delete process.env.HOME;
    else process.env.HOME = previous;
  });

  process.env.HOME = "/Users/joelleibow";
  assert.equal(feed({ readHome: homedir }).store.sample().home, "/Users/joelleibow");
  assert.equal(homedir(), "/Users/joelleibow", "the process pi runs in reports this home");

  process.env.HOME = "";
  const session = feed({ readHome: homedir });
  assert.equal(session.store.sample().home, undefined, "an empty home is unknown");
  assert.notEqual(session.store.sample().home, "", "never an empty string");
  assert.equal(session.store.sample().model, "claude-opus-4", "the session still starts");
});

test("a reader that reports an empty home leaves the store's home unknown", () => {
  const { store } = feed({ readHome: () => "" });
  assert.equal(store.sample().home, undefined);
  assert.notEqual(store.sample().home, "", "unknown is not an empty string");
});

test("a reader that throws leaves home unknown and the session still starts", () => {
  const { store } = feed({
    readHome: () => {
      throw new Error("no password database");
    },
  });
  assert.equal(store.sample().home, undefined);
  assert.equal(store.sample().model, "claude-opus-4", "a failed home lookup does not stop the install");
});

/** The footer's own data, faked at the boundary: a branch a test can move and statuses it can set. */
function fakeFooterData(options: { branch?: string | null; statuses?: Array<[string, string]> } = {}) {
  let branch = options.branch ?? null;
  const statuses = new Map<string, string>(options.statuses ?? []);
  const held: Array<() => void> = [];
  const everTaken: Array<() => void> = [];
  const counts = { reads: 0, statusReads: 0, subscriptions: 0, releases: 0 };
  const source: FooterDatumSource = {
    getGitBranch: () => {
      counts.reads += 1;
      return branch;
    },
    onBranchChange: (listener) => {
      counts.subscriptions += 1;
      held.push(listener);
      everTaken.push(listener);
      return () => {
        counts.releases += 1;
        const at = held.indexOf(listener);
        if (at >= 0) held.splice(at, 1);
      };
    },
    getExtensionStatuses: () => {
      counts.statusReads += 1;
      return statuses;
    },
  };
  return {
    source,
    counts,
    statuses,
    subscriptionsHeld: () => held.length,
    /** Every listener ever taken, as a host that ignores its own unsubscribe would fire them. */
    fireAfterRelease: () => {
      for (const listener of everTaken) listener();
    },
    /** A branch the host now reports, announced to the listeners still subscribed. */
    change(next: string | null) {
      branch = next;
      for (const listener of [...held]) listener();
    },
  };
}

test("no footer data means the branch and the statuses read unknown", () => {
  const { store } = feed();
  const sample = store.sample();
  assert.equal(sample.branch, undefined);
  assert.equal(sample.statuses, undefined);
});

test("the attach seeds the branch before the first render, and no sample asks the host again", () => {
  const { store, attachFooterData } = feed();
  const footer = fakeFooterData({ branch: "main" });
  attachFooterData(footer.source);

  assert.equal(store.sample().branch, "main", "the branch is held before the first render");
  assert.equal(footer.counts.reads, 1, "one read at the attach");
  store.sample();
  store.sample();
  assert.equal(footer.counts.reads, 1, "no sample asks the host for the branch");
  assert.equal(footer.counts.subscriptions, 1);
});

test("a branch change is pushed and repaints once, and the held branch repaints nothing", () => {
  const { store, attachFooterData, repaints } = feed();
  const footer = fakeFooterData({ branch: "main" });
  attachFooterData(footer.source);
  const seeded = repaints();

  footer.change("feature/x");
  assert.equal(store.sample().branch, "feature/x");
  assert.equal(repaints(), seeded + 1);
  footer.change("feature/x");
  assert.equal(repaints(), seeded + 1, "a change to the branch already held repaints nothing");
});

test("a null branch is unknown, and an empty string is a datum the store keeps", () => {
  const { store, attachFooterData } = feed();
  attachFooterData(fakeFooterData({ branch: null }).source);
  assert.equal(store.sample().branch, undefined);
  assert.notEqual(store.sample().branch, "", "unknown is not an empty string");
  store.branchChanged("");
  assert.equal(store.sample().branch, "", "an empty string the host reported is kept as it is");
});

test("an attach after the release takes no subscription and seeds nothing", () => {
  const { store, attachFooterData, release } = feed();
  release();
  const footer = fakeFooterData({ branch: "main" });
  attachFooterData(footer.source);
  assert.equal(footer.counts.subscriptions, 0);
  assert.equal(footer.subscriptionsHeld(), 0);
  assert.equal(footer.counts.reads, 0, "nothing was seeded");
  assert.equal(store.sample().branch, undefined);
});

test("a second attach releases the first's subscription, and only the second's runs", () => {
  const { store, attachFooterData } = feed();
  const first = fakeFooterData({ branch: "main" });
  const second = fakeFooterData({ branch: "feature/x" });
  attachFooterData(first.source);
  attachFooterData(second.source);

  assert.equal(first.counts.releases, 1, "the first build's subscription is released");
  assert.equal(first.subscriptionsHeld(), 0);
  assert.equal(second.subscriptionsHeld(), 1);
  assert.equal(store.sample().branch, "feature/x");

  first.change("stale");
  assert.equal(store.sample().branch, "feature/x", "the released build's branch reaches nothing");
  second.change("newer");
  assert.equal(store.sample().branch, "newer");
});

test("a branch listener fired after the release touches no store code and requests no repaint", () => {
  const { attachFooterData, release, repaints } = feed();
  const footer = fakeFooterData({ branch: "main" });
  attachFooterData(footer.source);
  release();

  const repaintsAtRelease = repaints();
  const readsAtRelease = footer.counts.reads;
  footer.fireAfterRelease();
  assert.equal(repaints(), repaintsAtRelease, "no repaint");
  assert.equal(footer.counts.reads, readsAtRelease, "the store was not asked to read the branch");
});

test("the release takes the branch subscription and the name subscription with the rest", () => {
  const { attachFooterData, release, released } = feed();
  const footer = fakeFooterData({ branch: "main" });
  attachFooterData(footer.source);
  release();
  assert.equal(footer.counts.releases, 1);
  assert.deepEqual(released, [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
  ]);
});

test("the session's name is seeded at the start and pushed by the event the host announces", () => {
  const { store, fire, repaints } = feed({ sessionName: "refactor footer" });
  assert.equal(store.sample().sessionName, "refactor footer");

  fire("session_info_changed", { type: "session_info_changed", name: "docs" });
  assert.equal(store.sample().sessionName, "docs");
  assert.equal(repaints(), 1);
  fire("session_info_changed", { type: "session_info_changed", name: undefined });
  assert.equal(store.sample().sessionName, undefined, "a cleared name is unknown, never the old one");
  assert.equal(repaints(), 2, "clearing the name is a change");
});

test("statuses are read on every sample and an empty set reads unknown", () => {
  const { store, attachFooterData } = feed();
  const footer = fakeFooterData({ statuses: [["b", "idle"], ["a", "3 tasks"]] });
  attachFooterData(footer.source);

  assert.equal(store.sample().statuses, footer.statuses, "the host's map, held raw");
  assert.equal(store.sample().statuses?.size, 2, "and read again for the next sample");
  footer.statuses.clear();
  assert.equal(store.sample().statuses, undefined, "statuses cleared by the host read unknown");
});

test("two status cells in one render ask the host once and read the same text", async () => {
  const { store, attachFooterData } = feed();
  const footer = fakeFooterData({ statuses: [["a", "3 tasks"]] });
  attachFooterData(footer.source);

  const { instrumentBindings } = await import("../extensions/jefferson/components/instruments/instrument-binding.ts");
  const { createFooter } = await import("../extensions/jefferson/components/row/row-renderer.ts");
  const { lookupWith } = await import("./lookup.ts");
  const { shippedInstrument } = await import("./shipped-instrument.ts");
  const { stripTerminalSequences } = await import("@earendil-works/pi-tui");
  const { fakeTheme } = await import("./fake-theme.ts");

  const declaration = shippedInstrument("status");
  assert.ok(declaration);
  const cell = instrumentBindings(fgCheck, lookupWith(), () => {})(declaration);
  const created = createFooter(
    [{
      distribution: "equal",
      cells: [{ holder: { current: cell }, align: "left" }, { holder: { current: cell }, align: "left" }],
    }],
    () => store.sample(),
    fakeTheme(),
    0,
  );

  const before = footer.counts.statusReads;
  const line = created.render(80)[0] ?? "";
  assert.equal(footer.counts.statusReads - before, 1, "one render asks the host once");
  assert.deepEqual(stripTerminalSequences(line).match(/Status: 3 tasks/g), ["Status: 3 tasks", "Status: 3 tasks"]);
});

test("no notice cell placed takes no notice subscription", () => {
  const { subscribed, released } = feed();
  assert.deepEqual(subscribed(), ["model_select", "thinking_level_select", "turn_end", "session_info_changed"]);
  for (const event of ["message_end", "session_compact", "session_tree"]) {
    assert.equal(subscribed().includes(event), false, `${event} is not subscribed`);
  }
  released;
});

test("a notice cell placed takes the three notice subscriptions and releases them with the rest", () => {
  const { subscribed, release, released, openNotice } = feed({ namesNotice: true });
  openNotice();
  assert.deepEqual(subscribed(), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ]);
  release();
  assert.deepEqual(released, [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ]);
});

test("openNotice opens the notice subscriptions once, and they release with the rest", () => {
  const { openNotice, subscribed, release, released } = feed();
  assert.deepEqual(subscribed(), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
  ], "a feed opened with no placed format naming the notice");

  openNotice();
  openNotice();
  assert.deepEqual(subscribed(), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ], "seven, though the call was made twice");
  // A second subscription to one event never shows in the handlers map, so idempotence is proved by
  // the release: each of the seven is unsubscribed exactly once.
  release();
  assert.deepEqual(released, [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
    "message_end", "session_compact", "session_tree",
  ]);
});

test("openNotice after the release subscribes nothing", () => {
  const { openNotice, subscribed, release } = feed();
  release();
  openNotice();
  assert.deepEqual(subscribed(), [
    "model_select", "thinking_level_select", "turn_end", "session_info_changed",
  ], "a released feed opens nothing");
});

test("message_end carries a miss to the store's notice", () => {
  const { store, fire } = feed({ namesNotice: true, entries: [previousEntry()], branch: [previousEntry()] });
  fire("message_end", { type: "message_end", message: noticeMessage() });
  assert.deepEqual(store.sample().notice, { kind: "miss", values: { tokens: "20k", cost: " (~$0.10)" } });
});

test("message_end prices a turn that read no cache with the model's cache-read fallback", () => {
  const { store, fire } = feed({ namesNotice: true, entries: [previousEntry()], branch: [previousEntry()], cacheRead: 2 });
  fire("message_end", { type: "message_end", message: noticeMessage({ cacheRead: 0 }) });
  assert.deepEqual(store.sample().notice, { kind: "miss", values: { tokens: "20k", cost: " (~$0.06)" } });
});

test("message_end carries no notice for a user message or a stopped message", () => {
  const { store, fire } = feed({ namesNotice: true, entries: [previousEntry()], branch: [previousEntry()] });
  fire("message_end", { type: "message_end", message: { role: "user", content: [], timestamp: 0 } });
  assert.equal(store.sample().notice, undefined);
  for (const stopReason of ["aborted", "error"] as const) {
    fire("message_end", { type: "message_end", message: noticeMessage({ stopReason }) });
    assert.equal(store.sample().notice, undefined, stopReason);
  }
});

test("session_compact and session_tree carry their usage to the store's notice", () => {
  const { store, fire } = feed({ namesNotice: true });
  const usage = { input: 100, output: 400, cacheRead: 200, cacheWrite: 300, totalTokens: 0, cost: { input: 0.38, output: 0, cacheRead: 0, cacheWrite: 0, total: 0.38 } };
  fire("session_compact", { type: "session_compact", compactionEntry: { usage } });
  assert.deepEqual(store.sample().notice, { kind: "compaction", values: { tokens: "1.0k", cost: " (~$0.38)" } });
  fire("session_tree", { type: "session_tree", summaryEntry: { usage } });
  assert.deepEqual(store.sample().notice, { kind: "branchSummary", values: { tokens: "1.0k", cost: " (~$0.38)" } });
  fire("session_tree", { type: "session_tree", summaryEntry: undefined });
  assert.equal(store.sample().notice?.kind, "branchSummary", "a tree event carrying no summary leaves the held notice");
});

test("a message_end after the release takes no notice and requests no repaint", () => {
  const { store, fire, release, repaints } = feed({ namesNotice: true, entries: [previousEntry()], branch: [previousEntry()] });
  release();
  const before = repaints();
  fire("message_end", { type: "message_end", message: noticeMessage() });
  assert.equal(store.sample().notice, undefined);
  assert.equal(repaints(), before);
});

// The store's re-billing, priced by the one reader the feed builds: the unknown-model fallback and
// the one division by a million live only here, so this file owns the scenario "A model the registry
// does not know" (design D3; session-data-store spec, "A past miss's own price").

/** An assistant message entry carrying the counts and the input cost a worked price needs. */
function pricedEntry(id: string, options: { input: number; cacheRead?: number; inputCost?: number; timestamp?: number }): SessionEntry {
  const cacheRead = options.cacheRead ?? 0;
  const inputCost = options.inputCost ?? 0;
  return {
    type: "message", id, parentId: null, timestamp: "2026-11-10T00:00:00.000Z",
    message: {
      ...noticeMessage({ input: options.input, cacheRead }),
      timestamp: options.timestamp ?? 0,
      usage: {
        input: options.input, output: 0, cacheRead, cacheWrite: 0, totalTokens: 0,
        cost: { input: inputCost, output: 0, cacheRead: 0, cacheWrite: 0, total: inputCost },
      },
    },
  } as SessionEntry;
}

test("a miss that read no cache is priced at its paid rate for an unknown model, and one division for a known one", () => {
  // A 50,000-token prompt whose turn reads no cache at all: pi's rule takes it as a total miss and
  // prices it at the turn's paid rate less its model's cache-read rate.
  const entries = [
    pricedEntry("previous", { input: 20_000, cacheRead: 30_000, timestamp: 0 }),
    pricedEntry("turn", { input: 50_000, inputCost: 0.15, timestamp: 1_000 }),
  ];

  const unknown = feed({ entries }).store.sample().cacheRebilling;
  assert.ok(unknown !== undefined, "the store holds the session's cache re-billing");
  assert.equal(unknown.tokens, 50_000);
  assert.equal(unknown.misses, 1);
  assert.ok(Math.abs(unknown.cost - 0.15) < 1e-9, `an unknown model reads 0, so the miss is priced at its paid rate, got ${unknown.cost}`);

  const known = feed({ entries, cacheRead: 0.3 }).store.sample().cacheRebilling;
  assert.ok(known !== undefined, "the store holds the session's cache re-billing");
  assert.ok(Math.abs(known.cost - 0.135) < 1e-9,
    `$0.30 per million is divided once, so 50,000 × ($3/M − $0.3/M), got ${known.cost}`);
});

// The compaction limit end to end: pi's real `SettingsManager` and `getCompactionSettings` behind the
// faked `pi.getSettings()` boundary, the feed's reader and the store (spec "The reserve is the one pi
// resolves"; design "The reading", C4, C6). The store's own keyed derivation is the store's file's.

/** pi's own default reserve, which a setting naming no reserve leaves: 200k minus it is 183,616. */
const PI_DEFAULT_LIMIT = 183_616;

/** A 200,000-token window, as every resolution case arranges it unless it says otherwise. */
function window(tokens = 1_000, contextWindow = 200_000): ContextUsage {
  return { tokens, percent: (tokens / contextWindow) * 100, contextWindow };
}

/** The limit one arrangement resolves, through pi's real resolution and the feed's own reader. */
function limitOf(settings: ReturnType<ExtensionAPI["getSettings"]>, usage: ContextUsage = window()): number | undefined {
  return feed({ settings, usage }).store.sample().compactionLimit;
}

test("A16 the reserve in force is the model's override, then the ordinary setting, then pi's default", () => {
  assert.equal(
    limitOf({ compaction: { reserveTokens: 30_000, modelOverrides: { "anthropic/claude-opus-4": { reserveTokens: 50_000 } } } }),
    150_000, "the selected model's own override",
  );
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000 } }), 170_000,
    "a model naming only the ordinary setting");
  assert.equal(limitOf({}), PI_DEFAULT_LIMIT, "a model naming neither, so pi's own default reserve");
});

test("A17 a reserve at the window or past it is known and unclamped", () => {
  assert.equal(limitOf({ compaction: { reserveTokens: 400_000 } }), -200_000,
    "pi clamps no reserve, and neither does Jefferson");
});

test("A18 a reserve equal to the window reads zero", () => {
  assert.equal(limitOf({ compaction: { reserveTokens: 200_000 } }), 0);
});

test("A19 automatic compaction off reads unknown, and on reads the reserve's limit", () => {
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000, enabled: false } }), undefined);
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000, enabled: true } }), 170_000,
    "the same settings with the trigger on read known");
});

test("A20 a setting pi refuses reads unknown without throwing, and an accepted one beside it reads known", () => {
  const refused: unknown[] = [
    { compaction: { reserveTokens: -1 } },
    { compaction: { reserveTokens: "x" } },
    { compaction: { reserveTokens: 1.5 } },
    { compaction: { reserveTokens: 30_000, keepRecentTokens: 1.5 } },
    { compaction: { reserveTokens: 30_000, modelOverrides: { "anthropic/claude-opus-4": "x" } } },
    { compaction: { reserveTokens: 30_000, modelOverrides: { "anthropic/claude-opus-4": { reserveTokens: -1 } } } },
  ];
  for (const settings of refused) {
    assert.doesNotThrow(() => limitOf(settings as ReturnType<ExtensionAPI["getSettings"]>), JSON.stringify(settings));
    assert.equal(limitOf(settings as ReturnType<ExtensionAPI["getSettings"]>), undefined, JSON.stringify(settings));
  }
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000 } }), 170_000, "the accepted setting beside them");
});

test("A21 an entry that names another model leaves the limit known", () => {
  for (const entry of ["x", { reserveTokens: -1 }]) {
    const settings = { compaction: { reserveTokens: 30_000, modelOverrides: { "anthropic/claude-sonnet-4": entry } } };
    assert.equal(limitOf(settings as unknown as ReturnType<ExtensionAPI["getSettings"]>), 170_000,
      "pi validates only the selected model's key");
  }
});

test("A22 a truthy enabled that is no boolean stays on", () => {
  // pi resolves `enabled` with `?? true` and tests the result by truthiness, so `"no"` is on.
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000, enabled: "no" } } as unknown as ReturnType<ExtensionAPI["getSettings"]>),
    170_000, 'the "no" is truthy after pi\'s ?? true default, so the limit is known');
});

test("A23 a falsy enabled reads unknown, and a truthy value reads on", () => {
  for (const enabled of [0, ""]) {
    assert.equal(limitOf({ compaction: { reserveTokens: 30_000, enabled } } as unknown as ReturnType<ExtensionAPI["getSettings"]>),
      undefined, JSON.stringify(enabled));
  }
  assert.equal(limitOf({ compaction: { reserveTokens: 30_000, enabled: 1 } } as unknown as ReturnType<ExtensionAPI["getSettings"]>),
    170_000, "and a truthy value reads on");
});

test("A24 a null or absent enabled reads on", () => {
  for (const settings of [
    { compaction: { reserveTokens: 30_000, enabled: null } },
    { compaction: { reserveTokens: 30_000 } },
  ]) {
    assert.equal(limitOf(settings as unknown as ReturnType<ExtensionAPI["getSettings"]>), 170_000,
      "pi's ?? true default resolves it to on");
  }
});

test("A25 a model selection moves the override and the window together", () => {
  const session = feed({
    settings: { compaction: { reserveTokens: 30_000, modelOverrides: { "anthropic/claude-opus-4": { reserveTokens: 50_000 } } } },
    usage: window(1_000, 200_000),
  });
  assert.equal(session.store.sample().compactionLimit, 150_000, "model A's override against A's window");
  session.fire("model_select", { type: "model_select", model: { provider: "anthropic", id: "claude-sonnet-4" } });
  session.held.usage = window(1_000, 1_000_000);
  assert.equal(session.store.sample().compactionLimit, 970_000,
    "the ordinary reserve against the new window, because B has no override");
});

test("A26 the feed hands the store a settings read that runs once per sample", () => {
  const session = feed({ settings: { compaction: { reserveTokens: 30_000 } }, usage: window() });
  const first = session.store.sample().compactionLimit;
  const second = session.store.sample().compactionLimit;
  assert.equal(first, 170_000);
  assert.equal(second, 170_000);
  assert.equal(session.reads.settings, 2, "one `getSettings()` call per sample");
});

test("a compaction or modelOverrides that is not an object reads pi's defaults", () => {
  // Every shape measured constructs and resolves on pi's own resolution, so a document's typo reads
  // pi's defaults rather than throwing out of a sample (design "The reading").
  assert.equal(limitOf({ compaction: "x" } as unknown as ReturnType<ExtensionAPI["getSettings"]>),
    PI_DEFAULT_LIMIT, "a compaction that is not an object reads pi's default");
  assert.equal(
    limitOf({ compaction: { reserveTokens: 30_000, modelOverrides: "x" } } as unknown as ReturnType<ExtensionAPI["getSettings"]>),
    170_000, "and a modelOverrides that is not an object leaves the ordinary reserve in force",
  );
});
