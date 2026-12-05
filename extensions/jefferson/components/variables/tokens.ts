/**
 * The token names: the session's four token totals and their sum, then the latest response's four
 * counts and their sum, which counts the turn's one response and never what its tools spend, then
 * pi's Input, its cached percentage and its Uncached count over the session's totals (statusline,
 * "The tokens instrument" and "The report's Input, Uncached and cached figures are variables").
 */
import type { ResponseUsage, UsageTotals } from "../../data/session-data-store.ts";
import { compactCount } from "./compact-count.ts";
import { HEADINGS } from "./headings.ts";
import { percentText } from "./number-text.ts";
import type { InternalVariable } from "./variable.ts";

/** The four counts added, never a provider's own total, which providers fill differently (design D4). */
function sumOfCounts(counts: ResponseUsage): number {
  return counts.input + counts.output + counts.cacheRead + counts.cacheWrite;
}

/** pi's Input: every token the prompt was, cached or not, so Jefferson's input count stays its own. */
function promptTokensOf(totals: UsageTotals): number {
  return totals.input + totals.cacheRead + totals.cacheWrite;
}

/** pi's Uncached: the input sent and the cache written, which no cache read supplied. */
function uncachedTokensOf(totals: UsageTotals): number {
  return totals.input + totals.cacheWrite;
}

/** The cached percentage on the 0–100 scale, and unknown while nothing filled the prompt. */
function cachedPercentOf(totals: UsageTotals): number | undefined {
  const prompt = promptTokensOf(totals);
  return prompt === 0 ? undefined : (totals.cacheRead / prompt) * 100;
}

export const tokensVariables: Readonly<Record<string, InternalVariable>> = {
  inputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.input),
    number: ({ totals }) => totals?.input,
    changedAt: readings => readings.instants.inputTokens,
    group: HEADINGS.tokensThisSession,
    meaning: "input tokens sent this session",
  },
  outputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.output),
    number: ({ totals }) => totals?.output,
    changedAt: readings => readings.instants.outputTokens,
    group: HEADINGS.tokensThisSession,
    meaning: "output tokens written this session",
  },
  cacheReadTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheRead),
    number: ({ totals }) => totals?.cacheRead,
    changedAt: readings => readings.instants.cacheReadTokens,
    group: HEADINGS.tokensThisSession,
    meaning: "input read from the prompt cache this session",
  },
  cacheWriteTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheWrite),
    number: ({ totals }) => totals?.cacheWrite,
    changedAt: readings => readings.instants.cacheWriteTokens,
    group: HEADINGS.tokensThisSession,
    meaning: "input written to the prompt cache this session",
  },
  totalTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(sumOfCounts(totals)),
    number: ({ totals }) => totals === undefined ? undefined : sumOfCounts(totals),
    // The sum changes when any of its four counts does, so the piece counts from the latest.
    changedAt: readings => Math.max(
      readings.instants.inputTokens, readings.instants.outputTokens,
      readings.instants.cacheReadTokens, readings.instants.cacheWriteTokens,
    ),
    group: HEADINGS.tokensThisSession,
    meaning: "the session's four token counts added",
  },
  turnInputTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.input),
    number: ({ latestResponseUsage }) => latestResponseUsage?.input,
    changedAt: readings => readings.instants.turnInputTokens,
    group: HEADINGS.tokensLastTurn,
    meaning: "input tokens in the latest response",
  },
  turnOutputTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.output),
    number: ({ latestResponseUsage }) => latestResponseUsage?.output,
    changedAt: readings => readings.instants.turnOutputTokens,
    group: HEADINGS.tokensLastTurn,
    meaning: "output tokens in the latest response",
  },
  turnCacheReadTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.cacheRead),
    number: ({ latestResponseUsage }) => latestResponseUsage?.cacheRead,
    changedAt: readings => readings.instants.turnCacheReadTokens,
    group: HEADINGS.tokensLastTurn,
    meaning: "cache reads in the latest response",
  },
  turnCacheWriteTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.cacheWrite),
    number: ({ latestResponseUsage }) => latestResponseUsage?.cacheWrite,
    changedAt: readings => readings.instants.turnCacheWriteTokens,
    group: HEADINGS.tokensLastTurn,
    meaning: "cache writes in the latest response",
  },
  turnTotalTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined
      ? undefined
      : compactCount(sumOfCounts(latestResponseUsage)),
    number: ({ latestResponseUsage }) => latestResponseUsage === undefined
      ? undefined
      : sumOfCounts(latestResponseUsage),
    // The sum changes when any of its four counts does, so the piece counts from the latest.
    changedAt: readings => Math.max(
      readings.instants.turnInputTokens, readings.instants.turnOutputTokens,
      readings.instants.turnCacheReadTokens, readings.instants.turnCacheWriteTokens,
    ),
    group: HEADINGS.tokensLastTurn,
    meaning: "the latest response's four counts added",
  },
  // A figure counts from the latest change among the totals its formula reads, as `$totalTokens` does.
  promptTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(promptTokensOf(totals)),
    number: ({ totals }) => totals === undefined ? undefined : promptTokensOf(totals),
    changedAt: readings => Math.max(
      readings.instants.inputTokens, readings.instants.cacheReadTokens, readings.instants.cacheWriteTokens,
    ),
    group: HEADINGS.tokensThisSession,
    meaning: "every input token, cached or not",
  },
  cachedPercent: {
    // A ratio with nothing under it is unknown, so a format naming only this one blanks its row.
    text: ({ totals }) => {
      const percent = totals === undefined ? undefined : cachedPercentOf(totals);
      return percent === undefined ? undefined : percentText(percent);
    },
    number: ({ totals }) => totals === undefined ? undefined : cachedPercentOf(totals),
    changedAt: readings => Math.max(
      readings.instants.inputTokens, readings.instants.cacheReadTokens, readings.instants.cacheWriteTokens,
    ),
    group: HEADINGS.tokensThisSession,
    meaning: "the share of the prompt that came from cache",
  },
  uncachedTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(uncachedTokensOf(totals)),
    number: ({ totals }) => totals === undefined ? undefined : uncachedTokensOf(totals),
    changedAt: readings => Math.max(readings.instants.inputTokens, readings.instants.cacheWriteTokens),
    group: HEADINGS.tokensThisSession,
    meaning: "input and cache writes, which no cache read supplied",
  },
};
