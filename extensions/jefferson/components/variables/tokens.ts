/**
 * The token names: the session's four token totals and their sum, then the latest response's four
 * counts and their sum, which counts the turn's one response and never what its tools spend.
 */
import type { ResponseUsage } from "../../data/session-data-store.ts";
import { compactCount } from "./compact-count.ts";
import type { InternalVariable } from "./variable.ts";

/** The four counts added, never a provider's own total, which providers fill differently (design D4). */
function sumOfCounts(counts: ResponseUsage): number {
  return counts.input + counts.output + counts.cacheRead + counts.cacheWrite;
}

export const tokensVariables: Readonly<Record<string, InternalVariable>> = {
  inputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.input),
    number: ({ totals }) => totals?.input,
    changedAt: readings => readings.instants.inputTokens,
  },
  outputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.output),
    number: ({ totals }) => totals?.output,
    changedAt: readings => readings.instants.outputTokens,
  },
  cacheReadTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheRead),
    number: ({ totals }) => totals?.cacheRead,
    changedAt: readings => readings.instants.cacheReadTokens,
  },
  cacheWriteTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheWrite),
    number: ({ totals }) => totals?.cacheWrite,
    changedAt: readings => readings.instants.cacheWriteTokens,
  },
  totalTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(sumOfCounts(totals)),
    number: ({ totals }) => totals === undefined ? undefined : sumOfCounts(totals),
    // The sum changes when any of its four counts does, so the piece counts from the latest.
    changedAt: readings => Math.max(
      readings.instants.inputTokens, readings.instants.outputTokens,
      readings.instants.cacheReadTokens, readings.instants.cacheWriteTokens,
    ),
  },
  turnInputTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.input),
    number: ({ latestResponseUsage }) => latestResponseUsage?.input,
    changedAt: readings => readings.instants.turnInputTokens,
  },
  turnOutputTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.output),
    number: ({ latestResponseUsage }) => latestResponseUsage?.output,
    changedAt: readings => readings.instants.turnOutputTokens,
  },
  turnCacheReadTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.cacheRead),
    number: ({ latestResponseUsage }) => latestResponseUsage?.cacheRead,
    changedAt: readings => readings.instants.turnCacheReadTokens,
  },
  turnCacheWriteTokens: {
    text: ({ latestResponseUsage }) => latestResponseUsage === undefined ? undefined : compactCount(latestResponseUsage.cacheWrite),
    number: ({ latestResponseUsage }) => latestResponseUsage?.cacheWrite,
    changedAt: readings => readings.instants.turnCacheWriteTokens,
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
  },
};
