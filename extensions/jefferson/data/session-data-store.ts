/**
 * Session datums and usage derivations; the session data feed supplies readers, never a host handle.
 *
 * shortcut: the walk copies pi 1.4.0's `getSessionStats` and `addUsageToTotals`
 * (`dist/core/agent-session.js`, `dist/core/usage-totals.js`) and extends them with the message
 * counts; drift in the user's global pi between pin bumps is invisible, re-check on every pin bump
 */
import { isDeepStrictEqual } from "node:util";

import type {
  CompactionSettings, ContextUsage, MessageEndEvent, SessionEntry,
} from "@earendil-works/pi-coding-agent";

import { computeCacheWaste, type CacheReadRate, type CacheWaste } from "./cache-stats.ts";
import type { CompactionLimitOf } from "./compaction-limit.ts";
import { messageNotice, usageNotice, type Notice } from "./notice.ts";

/** `undefined` is unknown — never an empty string, zero, or a stale value. */
export type Reading = string | undefined;
/** The usage a compaction or branch summary carries. */
type UsageOf = Extract<SessionEntry, { type: "usage" }>["usage"];

export interface UsageTotals {
  readonly input: number;
  readonly output: number;
  readonly cacheRead: number;
  readonly cacheWrite: number;
  readonly cost: number;
}

/**
 * The four counts one response carries: the latest response's usage, without the cost a later turn
 * figure would add as a field of this type rather than a rename of it (design D3).
 */
export interface ResponseUsage {
  readonly input: number;
  readonly output: number;
  readonly cacheRead: number;
  readonly cacheWrite: number;
}

/**
 * The session's five message counts, by pi's rule: the total counts every message entry whatever
 * its role, and a tool call is a tool-call block in an assistant message (design D2).
 */
export interface MessageCounts {
  readonly total: number;
  readonly user: number;
  readonly assistant: number;
  readonly toolCalls: number;
  readonly toolResults: number;
}

/** The session's cache re-billing, as pi's report shows it: the dollars, the tokens and a count. */
export interface CacheRebilling {
  readonly cost: number;
  readonly tokens: number;
  readonly misses: number;
}

/**
 * Every reading the store keeps a last-change instant for, in one list: the key set of
 * `Readings.instants`, and the one home of their names (design D11 point 1).
 */
export const INSTANT_NAMES = [
  "provider", "model", "thinkingLevel", "cwd", "home", "branch", "sessionName", "statuses",
  "contextTokens", "contextWindow", "contextPercent",
  "totalMessages", "userMessages", "assistantMessages", "toolCalls", "toolResults",
  "inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens",
  "turnInputTokens", "turnOutputTokens", "turnCacheReadTokens", "turnCacheWriteTokens",
  "cost", "rebilledCost", "rebilledTokens", "cacheMisses",
  "compactionLimit", "compactions", "notice",
] as const;
export type InstantName = (typeof INSTANT_NAMES)[number];

/** Each reading's last-change instant, in the clock's milliseconds; every key holds a number. */
export type Instants = Readonly<Record<InstantName, number>>;

/** One render's values, shared by all its cells. */
export interface Readings {
  readonly provider: Reading;
  readonly model: Reading;
  readonly thinkingLevel: Reading;
  readonly cwd: Reading;
  readonly home: Reading;
  readonly branch: Reading;
  readonly sessionName: Reading;
  readonly statuses: ReadonlyMap<string, string> | undefined;
  readonly contextUsage: ContextUsage | undefined;
  readonly totals: UsageTotals | undefined;
  /**
   * The latest response's four counts, held until a later response replaces them; unknown before the
   * session's first response, after a latest one carrying no usage, and after disposal.
   */
  readonly latestResponseUsage: ResponseUsage | undefined;
  /**
   * The session's five message counts, from the entry scan; unknown only after disposal, because a
   * session with nothing counted reads five zeros.
   */
  readonly messageCounts: MessageCounts | undefined;
  /**
   * The session's cache re-billing, summed over every miss pi's rule counts; unknown only after
   * disposal, because a session with no miss reads three zeros.
   */
  readonly cacheRebilling: CacheRebilling | undefined;
  /**
   * The token count at which pi compacts automatically, from pi's own resolution and the window this
   * sample read; unknown with no context usage, with automatic compaction off, when pi refuses a
   * setting, and after disposal.
   */
  readonly compactionLimit: number | undefined;
  /**
   * The number of `compaction` entries the current branch holds, from the host's branch walk;
   * unknown only after disposal, because a session with no compaction reads zero.
   */
  readonly compactions: number | undefined;
  /** The notice the extension shows; unknown while none is held, and any format may read it. */
  readonly notice?: Notice;
  /** Each reading's last-change instant, so a timed piece counts from the change it shows. */
  readonly instants: Instants;
  /** The instant this sample read, once per render; unknown after disposal. */
  readonly sampledAt: number | undefined;
}

export interface SessionDataStore {
  sample(): Readings;
  modelSelected(provider: string, model: string): void;
  thinkingLevelSelected(level: string): void;
  branchChanged(branch: string | null): void;
  sessionNamed(name: string | undefined): void;
  readStatusesFrom(read: () => ReadonlyMap<string, string>): void;
  turnEnded(): void;
  /** Keep this hide instant for the render under way; the earliest collected decides the repaint. */
  expireAt(instant: number): void;
  /** One footer render ended: commit what it collected, arming one repaint or cancelling the last. */
  rendered(): void;
  /** A completed message: its cache miss and its dropped thinking, the miss winning a collision. */
  messageEnded(message: MessageEndEvent["message"]): void;
  /** A compaction's billed usage, or nothing when it carries none. */
  compactionEnded(usage: UsageOf | undefined): void;
  /** A branch summary's billed usage, or nothing when it carries none. */
  branchSummarised(usage: UsageOf | undefined): void;
  dispose(): void;
}

/** What the store's own walk over the host's persisted records yields. */
interface Walk {
  readonly totals: UsageTotals;
  readonly latestResponseUsage: ResponseUsage | undefined;
  readonly messageCounts: MessageCounts;
}

/**
 * The datums the scan yields, from the store's walk and pi's rule over the entries read, and from
 * the host's branch read beside them.
 */
interface Scan extends Walk {
  readonly cacheRebilling: CacheRebilling;
  readonly compactions: number;
}

/**
 * pi's waste becomes the store's re-billing here, at the store's boundary: `missedCost`, `missedTokens`
 * and `missCount` under the names a format reads (design D2, D4).
 */
function rebillingOf(waste: CacheWaste): CacheRebilling {
  return { cost: waste.missedCost, tokens: waste.missedTokens, misses: waste.missCount };
}

/**
 * The one walk over the session's records. It yields the host footer's totals over every entry that
 * carries usage, the four counts of the assistant message last in append order on any branch — the
 * latest response, which no tool result, `usage` record, compaction or branch summary supplies — and
 * the session's five message counts. A latest response carrying no usage reads unknown rather than
 * keeping an earlier one's counts (design D1, D2, D5).
 */
function scan(entries: SessionEntry[]): Walk {
  const totals = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
  let latestResponseUsage: ResponseUsage | undefined;
  let total = 0, user = 0, assistant = 0, toolCalls = 0, toolResults = 0;
  for (const entry of entries) {
    // pi's `getSessionStats` counts entries of type `message` alone, by role, and a tool call only
    // in an assistant message's list of blocks (`agent-session.js:3459-3477`).
    if (entry.type === "message") {
      total += 1;
      const role = entry.message.role;
      if (role === "user") user += 1;
      if (role === "toolResult") toolResults += 1;
      if (role === "assistant") {
        assistant += 1;
        const content: unknown = entry.message.content;
        if (Array.isArray(content)) toolCalls += content.filter((block: { type?: unknown }) => block.type === "toolCall").length;
      }
    }
    const usage = entry.type === "usage"
      ? entry.usage
      : entry.type === "message" && (entry.message.role === "assistant" || entry.message.role === "toolResult")
        ? entry.message.usage
        : entry.type === "compaction" || entry.type === "branch_summary"
          ? entry.usage
          : undefined;
    // The last assistant message in append order is the response the session holds latest, so each
    // one replaces the counts before it, and one carrying no usage replaces them with unknown.
    if (entry.type === "message" && entry.message.role === "assistant") {
      latestResponseUsage = usage === undefined ? undefined : {
        input: usage.input, output: usage.output, cacheRead: usage.cacheRead, cacheWrite: usage.cacheWrite,
      };
    }
    if (usage === undefined) continue;
    totals.input += usage.input;
    totals.output += usage.output;
    totals.cacheRead += usage.cacheRead;
    totals.cacheWrite += usage.cacheWrite;
    totals.cost += usage.cost.total;
  }
  return { totals, latestResponseUsage, messageCounts: { total, user, assistant, toolCalls, toolResults } };
}

export function createSessionDataStore(options: {
  seed: Pick<Readings, "provider" | "model" | "thinkingLevel" | "cwd" | "home" | "sessionName">;
  requestRender: () => void;
  readUsage: () => { contextUsage: ContextUsage | undefined; sessionId: string; leafId: string | null };
  readEntries: () => SessionEntry[];
  readBranch: () => SessionEntry[];
  /** pi's live `compaction` settings; read on every sample, and never held as a datum. */
  readCompactionSettings: () => CompactionSettings | undefined;
  /** pi's own resolution and the trigger arithmetic, injected as `cacheReadRate` is (CR-3). */
  compactionLimitOf: CompactionLimitOf;
  now: () => number;
  schedule: (callback: () => void, delayMs: number) => () => void;
  cacheReadRate: CacheReadRate;
}): SessionDataStore {
  let provider = options.seed.provider;
  let model = options.seed.model;
  let thinkingLevel = options.seed.thinkingLevel;
  let branch: Reading;
  let sessionName = options.seed.sessionName;
  const cwd = options.seed.cwd;
  const home = options.seed.home;
  let requestRender: (() => void) | undefined = options.requestRender;
  let readUsage: typeof options.readUsage | undefined = options.readUsage;
  let readEntries: typeof options.readEntries | undefined = options.readEntries;
  let readStatuses: (() => ReadonlyMap<string, string>) | undefined;
  // The scan's datums, held apart from the (sessionId, leafId) key they were read under: the key is
  // a cache key, never a datum a reader sees, so the turn-end comparison compares only datums.
  let scanCache: { readonly sessionId: string; readonly leafId: string | null; readonly datums: Scan } | undefined;
  let readBranch: (() => SessionEntry[]) | undefined = options.readBranch;
  let readCompactionSettings: (() => CompactionSettings | undefined) | undefined = options.readCompactionSettings;
  let compactionLimitOf: CompactionLimitOf | undefined = options.compactionLimitOf;
  // The last derivation and the key it was made under, never a datum a reader sees: the reading is
  // what an instant is compared against, so a key that moves and yields the same number is no change.
  let derivation: {
    readonly compaction: string | undefined;
    readonly provider: Reading;
    readonly model: Reading;
    readonly window: number;
    readonly limit: number | undefined;
  } | undefined;
  let cacheReadRate: CacheReadRate | undefined = options.cacheReadRate;
  let now: (() => number) | undefined = options.now;
  let schedule: ((callback: () => void, delayMs: number) => () => void) | undefined = options.schedule;
  // One notice at a time: the slot, whose last change the instants carry. The store never hides it,
  // and it arms nothing of its own: a render's commit is the one place a repaint is armed.
  let notice: Notice | undefined;

  // Each reading's last-change instant, stamped as D11 point 1 states: a pushed value when it
  // differs, a pulled one at the first sample that reads a changed value, and every instant at the
  // store's creation, because a value seeded then is that reading's first change.
  const createdAt = options.now();
  const instants = Object.fromEntries(INSTANT_NAMES.map(name => [name, createdAt])) as Record<InstantName, number>;
  /** The copy a pulled reading is compared against: the store's own, never a host object. */
  let pulled: {
    context: { tokens: number | null; percent: number | null; window: number } | undefined;
    totals: UsageTotals | undefined;
    responseUsage: ResponseUsage | undefined;
    counts: MessageCounts | undefined;
    rebilling: CacheRebilling | undefined;
    compactionLimit: number | undefined;
    compactions: number | undefined;
    statuses: ReadonlyArray<readonly [string, string]> | undefined;
  } = {
    context: undefined, totals: undefined, responseUsage: undefined,
    counts: undefined, rebilling: undefined, compactionLimit: undefined, compactions: undefined,
    statuses: undefined,
  };

  // The one pending repaint: the earliest instant a render collected, and the callback it armed.
  // Collection belongs to the render in progress and the commit to its end (design D11 point 3).
  let collected: number | undefined;
  let cancelRendered: (() => void) | undefined;

  /** The one arm a committed repaint uses: early, it re-arms; at or after the instant, it repaints. */
  const armRendered = (at: number): void => {
    if (schedule === undefined || now === undefined) return;
    cancelRendered = schedule(() => {
      if (now === undefined || schedule === undefined) return;
      if (now() < at) {
        armRendered(at);
        return;
      }
      cancelRendered = undefined;
      requestRender?.();
    }, Math.max(0, at - now()));
  };

  const showNotice = (next: Notice): void => {
    if (now === undefined) return;
    notice = next;
    // The one home of the notice's last change: stamped on every arrival, an identical text
    // included, and the timed piece counts from it (design D11 point 1).
    instants.notice = now();
    // The arrival asks for its own repaint, as every push does: the living store spec has the store
    // request it and forbids leaning on the host repainting for its own reasons.
    requestRender?.();
  };

  return {
    sample() {
      if (readUsage === undefined || readEntries === undefined || readBranch === undefined
        || readCompactionSettings === undefined || compactionLimitOf === undefined
        || cacheReadRate === undefined) {
        const released = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Record<InstantName, number>;
        return {
          provider: undefined, model: undefined, thinkingLevel: undefined, cwd: undefined, home: undefined,
          branch: undefined, sessionName: undefined, statuses: undefined, contextUsage: undefined, totals: undefined,
          latestResponseUsage: undefined, messageCounts: undefined, cacheRebilling: undefined,
          compactionLimit: undefined, compactions: undefined,
          instants: released,
          sampledAt: undefined,
        };
      }
      // One instant per render, so two timed cells in one sample agree on when they are.
      const sampledAt = now?.() ?? createdAt;
      const { contextUsage, sessionId, leafId } = readUsage();
      if (scanCache?.sessionId !== sessionId || scanCache?.leafId !== leafId) {
        // One read of the host's entries serves both walks: the store's own, and pi's miss rule's. The
        // branch read beside it is the host's other walk, and it runs on this same key.
        const entries = readEntries();
        const branchEntries = readBranch();
        scanCache = {
          sessionId,
          leafId,
          datums: {
            ...scan(entries),
            cacheRebilling: rebillingOf(computeCacheWaste(entries, cacheReadRate)),
            compactions: branchEntries.filter(entry => entry.type === "compaction").length,
          },
        };
      }
      const statuses = readStatuses?.();
      // A pulled reading is compared by value against the store's own copy, never against the host's
      // object, and the first sample that reads a changed value stamps it (design D11 point 1).
      const context = contextUsage === undefined ? undefined : {
        tokens: contextUsage.tokens, percent: contextUsage.percent, window: contextUsage.contextWindow,
      };
      // Unknown is a value too, so a usage that goes unknown, or comes back from it, is a change.
      const previousContext = pulled.context;
      const contextChanged = (key: "tokens" | "window" | "percent"): boolean =>
        previousContext === undefined || context === undefined
          ? previousContext !== context
          : previousContext[key] !== context[key];
      if (contextChanged("tokens")) instants.contextTokens = sampledAt;
      if (contextChanged("window")) instants.contextWindow = sampledAt;
      if (contextChanged("percent")) instants.contextPercent = sampledAt;
      pulled.context = context;
      // pi's settings are read on every sample, and the limit is derived only when its key moves: the
      // compaction settings by value, the selected model, and the window this sample read (CR-3). A
      // sample with no usage leaves the held derivation and its key untouched, so unknown is a value
      // of the reading and a later sample at the same key reads the held limit without deriving.
      const compaction = readCompactionSettings();
      let compactionLimit: number | undefined;
      if (contextUsage !== undefined) {
        const window = contextUsage.contextWindow;
        const held = derivation;
        const key = compaction === undefined ? undefined : JSON.stringify(compaction);
        const current = held === undefined || held.compaction !== key || held.provider !== provider
          || held.model !== model || held.window !== window
          ? {
            compaction: key,
            provider,
            model,
            window,
            limit: compactionLimitOf(
              compaction,
              provider === undefined || model === undefined ? undefined : { provider, id: model },
              window,
            ),
          }
          : held;
        derivation = current;
        compactionLimit = current.limit;
      }
      if (pulled.compactionLimit !== compactionLimit) instants.compactionLimit = sampledAt;
      pulled.compactionLimit = compactionLimit;
      const { totals, latestResponseUsage, messageCounts, cacheRebilling, compactions } = scanCache.datums;
      const previousTotals = pulled.totals;
      if (previousTotals === undefined || previousTotals.input !== totals.input) instants.inputTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.output !== totals.output) instants.outputTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cacheRead !== totals.cacheRead) instants.cacheReadTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cacheWrite !== totals.cacheWrite) instants.cacheWriteTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cost !== totals.cost) instants.cost = sampledAt;
      pulled.totals = totals;
      // A count is stamped the way a total is: the first sample stamps all five, and then each one
      // by its own change alone (design D4; living "One number of a reading changes").
      const previousCounts = pulled.counts;
      if (previousCounts === undefined || previousCounts.total !== messageCounts.total) instants.totalMessages = sampledAt;
      if (previousCounts === undefined || previousCounts.user !== messageCounts.user) instants.userMessages = sampledAt;
      if (previousCounts === undefined || previousCounts.assistant !== messageCounts.assistant) instants.assistantMessages = sampledAt;
      if (previousCounts === undefined || previousCounts.toolCalls !== messageCounts.toolCalls) instants.toolCalls = sampledAt;
      if (previousCounts === undefined || previousCounts.toolResults !== messageCounts.toolResults) instants.toolResults = sampledAt;
      pulled.counts = messageCounts;
      // The re-billing's three figures are stamped the same way, so a miss priced at $0 moves the
      // tokens' and the misses' instants and leaves the dollars' (design D4; ruling 11).
      const previousRebilling = pulled.rebilling;
      if (previousRebilling === undefined || previousRebilling.cost !== cacheRebilling.cost) instants.rebilledCost = sampledAt;
      if (previousRebilling === undefined || previousRebilling.tokens !== cacheRebilling.tokens) instants.rebilledTokens = sampledAt;
      if (previousRebilling === undefined || previousRebilling.misses !== cacheRebilling.misses) instants.cacheMisses = sampledAt;
      pulled.rebilling = cacheRebilling;
      // The count is one reading of its own: a leaf move that leaves it equal is no change.
      if (pulled.compactions !== compactions) instants.compactions = sampledAt;
      pulled.compactions = compactions;
      // Each turn count is stamped by its own change alone, so the three that stay keep their
      // instants; unknown differs from every value, so a change to or from it stamps all four.
      const previousResponse = pulled.responseUsage;
      const responseChanged = (key: keyof ResponseUsage): boolean =>
        previousResponse === undefined || latestResponseUsage === undefined
          ? previousResponse !== latestResponseUsage
          : previousResponse[key] !== latestResponseUsage[key];
      if (responseChanged("input")) instants.turnInputTokens = sampledAt;
      if (responseChanged("output")) instants.turnOutputTokens = sampledAt;
      if (responseChanged("cacheRead")) instants.turnCacheReadTokens = sampledAt;
      if (responseChanged("cacheWrite")) instants.turnCacheWriteTokens = sampledAt;
      pulled.responseUsage = latestResponseUsage;
      // The statuses are one reading: the pairs in key order, copied out of the host's live map.
      const pairs: ReadonlyArray<readonly [string, string]> | undefined = statuses === undefined || statuses.size === 0
        ? undefined
        : [...statuses.entries()].sort(([left], [right]) => left.localeCompare(right));
      const previousStatuses = pulled.statuses;
      const samePairs = previousStatuses === undefined ? pairs === undefined : pairs !== undefined
        && previousStatuses.length === pairs.length
        && previousStatuses.every((pair, index) => pair[0] === pairs[index]![0] && pair[1] === pairs[index]![1]);
      if (!samePairs) instants.statuses = sampledAt;
      pulled.statuses = pairs;
      return {
        provider, model, thinkingLevel, cwd, home, branch, sessionName,
        // The host's map is held raw; a map with nothing in it means no extension set a status.
        statuses: statuses === undefined || statuses.size === 0 ? undefined : statuses,
        contextUsage, totals, latestResponseUsage, messageCounts, cacheRebilling, compactionLimit, compactions,
        instants: { ...instants },
        sampledAt,
        ...(notice === undefined ? {} : { notice }),
      };
    },
    expireAt(instant) {
      if (now === undefined) return;
      collected = collected === undefined ? instant : Math.min(collected, instant);
    },
    rendered() {
      if (now === undefined) return;
      const earliest = collected;
      collected = undefined;
      cancelRendered?.();
      cancelRendered = undefined;
      if (earliest === undefined) return;
      armRendered(earliest);
    },
    modelSelected(nextProvider, nextModel) {
      if (requestRender === undefined) return;
      const providerChanged = nextProvider !== provider;
      const modelChanged = nextModel !== model;
      const stamp = now?.() ?? createdAt;
      if (providerChanged) instants.provider = stamp;
      if (modelChanged) instants.model = stamp;
      provider = nextProvider;
      model = nextModel;
      if (providerChanged || modelChanged) requestRender();
    },
    thinkingLevelSelected(level) {
      if (requestRender === undefined) return;
      const changed = level !== thinkingLevel;
      if (changed) instants.thinkingLevel = now?.() ?? createdAt;
      thinkingLevel = level;
      if (changed) requestRender();
    },
    branchChanged(next) {
      if (requestRender === undefined) return;
      // The host reports no branch as `null`; the store's unknown is `undefined`, never `""`.
      const value = next ?? undefined;
      const changed = value !== branch;
      if (changed) instants.branch = now?.() ?? createdAt;
      branch = value;
      if (changed) requestRender();
    },
    sessionNamed(name) {
      if (requestRender === undefined) return;
      const changed = name !== sessionName;
      if (changed) instants.sessionName = now?.() ?? createdAt;
      sessionName = name;
      if (changed) requestRender();
    },
    readStatusesFrom(read) {
      readStatuses = read;
    },
    messageEnded(message) {
      if (requestRender === undefined || readEntries === undefined || readBranch === undefined) return;
      // A dropped reader is disposal: nothing measures a notice after it.
      if (cacheReadRate === undefined) return;
      if (message.role !== "assistant") return;
      const next = messageNotice(message, readEntries(), readBranch(), cacheReadRate);
      if (next !== undefined) showNotice(next);
    },
    compactionEnded(usage) {
      if (requestRender === undefined) return;
      const next = usageNotice("compaction", usage);
      if (next !== undefined) showNotice(next);
    },
    branchSummarised(usage) {
      if (requestRender === undefined) return;
      const next = usageNotice("branchSummary", usage);
      if (next !== undefined) showNotice(next);
    },
    turnEnded() {
      if (requestRender === undefined) return;
      // The datums the last scan yielded, captured before the sample: a datum read through the
      // holder would answer `undefined` both for "never sampled" and for a held unknown (design D6).
      const previous = scanCache?.datums;
      this.sample();
      const current = scanCache?.datums;
      if (previous === undefined || current === undefined) return;
      // Every datum the scan yields, compared by value, so a datum added later is compared with no
      // edit here and a collection is never compared by reference (design D5).
      if (!isDeepStrictEqual(previous, current)) requestRender();
    },
    dispose() {
      // These callbacks capture the old session; the host disposes us before invalidating it.
      cancelRendered?.();
      cancelRendered = undefined;
      collected = undefined;
      requestRender = undefined;
      readUsage = undefined;
      readEntries = undefined;
      readBranch = undefined;
      readCompactionSettings = undefined;
      compactionLimitOf = undefined;
      derivation = undefined;
      cacheReadRate = undefined;
      now = undefined;
      schedule = undefined;
      readStatuses = undefined;
      scanCache = undefined;
      notice = undefined;
    },
  };
}
