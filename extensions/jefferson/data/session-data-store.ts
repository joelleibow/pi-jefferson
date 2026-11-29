/** Session datums and usage derivations; the session data feed supplies readers, never a host handle. */
import type { ContextUsage, MessageEndEvent, SessionEntry } from "@earendil-works/pi-coding-agent";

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

/** A datum that shows until an instant: the store stamps the instant once, on arrival. */
export type Timed<T> = T & { readonly shownUntil: number };

/**
 * Every reading the store keeps a last-change instant for, in one list: the key set of
 * `Readings.instants`, and the one home of their names (design D11 point 1).
 */
export const INSTANT_NAMES = [
  "provider", "model", "thinkingLevel", "cwd", "home", "branch", "sessionName", "statuses",
  "contextTokens", "contextWindow", "contextPercent",
  "inputTokens", "outputTokens", "cacheReadTokens", "cacheWriteTokens", "cost", "notice",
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
  /** The notice a notice instrument shows, with the instant it shows until; unknown while none is held. */
  readonly notice?: Timed<Notice>;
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
  messageEnded(message: MessageEndEvent["message"], readCachePerToken: number | undefined): void;
  /** A compaction's billed usage, or nothing when it carries none. */
  compactionEnded(usage: UsageOf | undefined): void;
  /** A branch summary's billed usage, or nothing when it carries none. */
  branchSummarised(usage: UsageOf | undefined): void;
  dispose(): void;
}

/** The host footer counts these four categories over the whole session. */
function scanTotals(entries: SessionEntry[]): UsageTotals {
  const totals = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
  for (const entry of entries) {
    const usage = entry.type === "usage"
      ? entry.usage
      : entry.type === "message" && (entry.message.role === "assistant" || entry.message.role === "toolResult")
        ? entry.message.usage
        : entry.type === "compaction" || entry.type === "branch_summary"
          ? entry.usage
          : undefined;
    if (usage === undefined) continue;
    totals.input += usage.input;
    totals.output += usage.output;
    totals.cacheRead += usage.cacheRead;
    totals.cacheWrite += usage.cacheWrite;
    totals.cost += usage.cost.total;
  }
  return totals;
}

export function createSessionDataStore(options: {
  seed: Pick<Readings, "provider" | "model" | "thinkingLevel" | "cwd" | "home" | "sessionName">;
  requestRender: () => void;
  readUsage: () => { contextUsage: ContextUsage | undefined; sessionId: string; leafId: string | null };
  readEntries: () => SessionEntry[];
  readBranch: () => SessionEntry[];
  now: () => number;
  schedule: (callback: () => void, delayMs: number) => () => void;
  /** The visible time a notice takes from its arrival, or `undefined` when no row places a notice cell. */
  noticeSeconds?: number;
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
  let scanCache: { sessionId: string; leafId: string | null; totals: UsageTotals } | undefined;
  let readBranch: (() => SessionEntry[]) | undefined = options.readBranch;
  let now: (() => number) | undefined = options.now;
  let schedule: ((callback: () => void, delayMs: number) => () => void) | undefined = options.schedule;
  const noticeSeconds = options.noticeSeconds;
  // One notice at a time: the slot, carrying the instant its arrival stamped, and the pending
  // repaint's cancel. The instant lives on the datum, so the store has one home for it.
  let notice: Timed<Notice> | undefined;
  let cancelExpiry: (() => void) | undefined;

  // Each reading's last-change instant, stamped as D11 point 1 states: a pushed value when it
  // differs, a pulled one at the first sample that reads a changed value, and every instant at the
  // store's creation, because a value seeded then is that reading's first change.
  const createdAt = options.now();
  const instants = Object.fromEntries(INSTANT_NAMES.map(name => [name, createdAt])) as Record<InstantName, number>;
  /** The copy a pulled reading is compared against: the store's own, never a host object. */
  let pulled: {
    context: { tokens: number | null; percent: number | null; window: number } | undefined;
    totals: UsageTotals | undefined;
    statuses: ReadonlyArray<readonly [string, string]> | undefined;
  } = { context: undefined, totals: undefined, statuses: undefined };

  // The one pending repaint: the earliest instant a render collected, and the callback it armed.
  // Collection belongs to the render in progress and the commit to its end (design D11 point 3).
  let collected: number | undefined;
  let cancelRendered: (() => void) | undefined;

  const cancelNotice = (): void => {
    cancelExpiry?.();
    cancelExpiry = undefined;
  };

  // A timer may not extend or shorten a notice: an early fire re-arms for the time left and
  // requests nothing, and a fire at or past the instant requests the one repaint. The store never
  // hides the datum, so the callback changes nothing it holds.
  const armExpiry = (at: number): void => {
    if (schedule === undefined || now === undefined) return;
    cancelExpiry = schedule(() => {
      if (now === undefined) return;
      if (now() < at) {
        armExpiry(at);
        return;
      }
      // The handle has fired, so nothing is pending: the slot means a timer still to come, and a
      // later cancel must call nothing that has already run.
      cancelExpiry = undefined;
      requestRender?.();
    }, Math.max(0, at - now()));
  };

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
    if (noticeSeconds === undefined || now === undefined || schedule === undefined) return;
    cancelNotice();
    // The one home of the instant: stamped on arrival, from the document's seconds.
    const shownUntil = now() + noticeSeconds * 1_000;
    notice = { ...next, shownUntil };
    instants.notice = now();
    armExpiry(shownUntil);
    // The arrival asks for its own repaint, as every push does: the living store spec has the store
    // request it and forbids leaning on the host repainting for its own reasons. The instant's is a
    // second, separate request.
    requestRender?.();
  };

  return {
    sample() {
      if (readUsage === undefined || readEntries === undefined) {
        const released = Object.fromEntries(INSTANT_NAMES.map(name => [name, 0])) as Record<InstantName, number>;
        return {
          provider: undefined, model: undefined, thinkingLevel: undefined, cwd: undefined, home: undefined,
          branch: undefined, sessionName: undefined, statuses: undefined, contextUsage: undefined, totals: undefined,
          instants: released,
          sampledAt: undefined,
        };
      }
      // One instant per render, so two timed cells in one sample agree on when they are.
      const sampledAt = now?.() ?? createdAt;
      const { contextUsage, sessionId, leafId } = readUsage();
      if (scanCache?.sessionId !== sessionId || scanCache?.leafId !== leafId) {
        scanCache = { sessionId, leafId, totals: scanTotals(readEntries()) };
      }
      const statuses = readStatuses?.();
      // A pulled reading is compared by value against the store's own copy, never against the host's
      // object, and the first sample that reads a changed value stamps it (design D11 point 1).
      const context = contextUsage === undefined ? undefined : {
        tokens: contextUsage.tokens, percent: contextUsage.percent, window: contextUsage.contextWindow,
      };
      if (context !== undefined) {
        const previous = pulled.context;
        if (previous === undefined || previous.tokens !== context.tokens) instants.contextTokens = sampledAt;
        if (previous === undefined || previous.window !== context.window) instants.contextWindow = sampledAt;
        if (previous === undefined || previous.percent !== context.percent) instants.contextPercent = sampledAt;
        pulled.context = context;
      }
      const totals = scanCache.totals;
      const previousTotals = pulled.totals;
      if (previousTotals === undefined || previousTotals.input !== totals.input) instants.inputTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.output !== totals.output) instants.outputTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cacheRead !== totals.cacheRead) instants.cacheReadTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cacheWrite !== totals.cacheWrite) instants.cacheWriteTokens = sampledAt;
      if (previousTotals === undefined || previousTotals.cost !== totals.cost) instants.cost = sampledAt;
      pulled.totals = totals;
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
        contextUsage, totals,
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
    messageEnded(message, readCachePerToken) {
      if (requestRender === undefined || readEntries === undefined || readBranch === undefined) return;
      if (message.role !== "assistant") return;
      const next = messageNotice(message, readEntries(), readBranch(), readCachePerToken);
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
      const previous = scanCache?.totals;
      const current = this.sample().totals;
      if (previous !== undefined && current !== undefined && (
        previous.input !== current.input || previous.output !== current.output ||
        previous.cacheRead !== current.cacheRead || previous.cacheWrite !== current.cacheWrite ||
        previous.cost !== current.cost
      )) requestRender();
    },
    dispose() {
      // These callbacks capture the old session; the host disposes us before invalidating it.
      cancelNotice();
      cancelRendered?.();
      cancelRendered = undefined;
      collected = undefined;
      requestRender = undefined;
      readUsage = undefined;
      readEntries = undefined;
      readBranch = undefined;
      now = undefined;
      schedule = undefined;
      readStatuses = undefined;
      scanCache = undefined;
      notice = undefined;
    },
  };
}
