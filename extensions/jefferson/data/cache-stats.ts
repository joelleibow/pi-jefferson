/**
 * pi's cache-miss rule, copied: the one walk over the session's entries that yields the previous
 * request and every miss the rule counts, with its noise floor, its resets and its price. The
 * previous request never leaves this file, so both exports measure the same walk (design D1, D2).
 *
 * shortcut: copies pi 1.4.0's miss rule (`dist/core/cache-stats.js`); drift in the user's global pi
 * between pin bumps is invisible, re-check on every pin bump
 */
import type { MessageEndEvent, SessionEntry } from "@earendil-works/pi-coding-agent";

type AssistantMessage = Extract<MessageEndEvent["message"], { role: "assistant" }>;

/**
 * The dollars one cache-read token costs on that provider's model, and `0` for a model the host does
 * not know, as pi's own rule reads it (session-data-store, "A model the registry does not know").
 */
export type CacheReadRate = (provider: string, model: string) => number;

/** Every miss the rule counts, summed (`cache-stats.js:94-96`). */
export interface CacheWaste {
  readonly missedTokens: number;
  readonly missedCost: number;
  readonly missCount: number;
}

/** One message's miss (`cache-stats.js:14-41`): what it missed, what it cost, and how it read. */
export interface CacheMiss {
  readonly missedTokens: number;
  readonly missedCost: number;
  readonly idleMs: number;
  readonly modelChanged: boolean;
}

/** A per-turn miss at or below this is cache breakpoint noise (`cache-stats.js:7`, applied `:24`). */
const NOISE_FLOOR_TOKENS = 1_024;

interface PreviousRequest {
  readonly promptTokens: number;
  readonly modelKey: string;
  readonly timestamp: number;
  readonly reportedCache: boolean;
}

/**
 * The previous request a message leaves behind (`cache-stats.js:41-52`): nothing with no prompt, and
 * nothing for a message carrying no usage, where pi's own copy would throw (design D1, ruling 2).
 */
function asPreviousRequest(message: AssistantMessage, reportedCache: boolean): PreviousRequest | undefined {
  const usage = message.usage;
  if (usage === undefined) return undefined;
  const promptTokens = usage.input + usage.cacheRead + usage.cacheWrite;
  if (promptTokens <= 0) return undefined;
  return {
    promptTokens,
    modelKey: `${message.provider}/${message.model}`,
    timestamp: message.timestamp,
    reportedCache: reportedCache || usage.cacheRead + usage.cacheWrite > 0,
  };
}

/**
 * pi's miss for one assistant message (`cache-stats.js:20-40`), priced at the message's own paid rate
 * less its own cache-read rate, or its model's when it read none. A message carrying no usage counts
 * no miss and leaves the previous request as it was, where pi's own copy would throw (ruling 2).
 */
function detectMiss(
  previous: PreviousRequest | undefined,
  message: AssistantMessage,
  cacheReadRate: CacheReadRate,
): CacheMiss | undefined {
  const usage = message.usage;
  if (usage === undefined) return undefined;
  const promptTokens = usage.input + usage.cacheRead + usage.cacheWrite;
  if (previous === undefined || promptTokens <= 0 || (usage.cacheRead + usage.cacheWrite === 0 && !previous.reportedCache)) return undefined;
  const missedTokens = Math.min(previous.promptTokens, promptTokens) - usage.cacheRead;
  if (missedTokens <= NOISE_FLOOR_TOKENS) return undefined;
  const paidTokens = usage.input + usage.cacheWrite;
  const paidPerToken = paidTokens > 0 ? (usage.cost.input + usage.cost.cacheWrite) / paidTokens : 0;
  const readPerToken = usage.cacheRead > 0 ? usage.cost.cacheRead / usage.cacheRead : cacheReadRate(message.provider, message.model);
  return {
    missedTokens,
    missedCost: missedTokens * Math.max(0, paidPerToken - readPerToken),
    idleMs: Math.max(0, message.timestamp - previous.timestamp),
    modelChanged: `${message.provider}/${message.model}` !== previous.modelKey,
  };
}

/** What the one walk yields: the last request, and every miss the rule counted before it. */
interface Scan {
  readonly previous: PreviousRequest | undefined;
  readonly waste: CacheWaste;
}

/**
 * pi's one walk (`cache-stats.js:54-89`) over the entries in append order: every branch, a
 * compaction or a branch summary resetting the previous request, a `cache_warm` usage entry becoming
 * it, and every assistant message measured against it and then becoming it.
 */
function scan(entries: SessionEntry[], cacheReadRate: CacheReadRate): Scan {
  let previous: PreviousRequest | undefined;
  let missedTokens = 0;
  let missedCost = 0;
  let missCount = 0;
  for (const entry of entries) {
    if (entry.type === "compaction" || entry.type === "branch_summary") {
      // The context legitimately changed; the next turn's prompt is new content, not re-billed.
      previous = undefined;
      continue;
    }
    if (entry.type === "usage" && entry.kind === "cache_warm") {
      const usage = entry.usage;
      const promptTokens = usage.input + usage.cacheRead + usage.cacheWrite;
      if (promptTokens > 0) {
        previous = {
          promptTokens,
          modelKey: `${entry.provider}/${entry.model}`,
          timestamp: Date.parse(entry.timestamp),
          reportedCache: true,
        };
      }
    } else if (entry.type === "message" && entry.message.role === "assistant") {
      const miss = detectMiss(previous, entry.message, cacheReadRate);
      if (miss !== undefined) {
        missedTokens += miss.missedTokens;
        missedCost += miss.missedCost;
        missCount += 1;
      }
      previous = asPreviousRequest(entry.message, previous?.reportedCache ?? false) ?? previous;
    }
  }
  return { previous, waste: { missedTokens, missedCost, missCount } };
}

/** Every miss pi's rule counts in the session's entries, summed (`cache-stats.js:94-96`). */
export function computeCacheWaste(entries: SessionEntry[], cacheReadRate: CacheReadRate): CacheWaste {
  return scan(entries, cacheReadRate).waste;
}

/**
 * pi's miss for a message the entries do not hold yet (`cache-stats.js:109-111`): `message_end`
 * reaches extensions before the host persists the message.
 */
export function detectCacheMiss(
  entries: SessionEntry[],
  message: AssistantMessage,
  cacheReadRate: CacheReadRate,
): CacheMiss | undefined {
  return detectMiss(scan(entries, cacheReadRate).previous, message, cacheReadRate);
}
