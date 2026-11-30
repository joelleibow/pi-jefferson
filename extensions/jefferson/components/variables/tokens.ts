/** The token names: the session's four token totals, and their sum. */
import { compactCount } from "./compact-count.ts";
import type { InternalVariable } from "./variable.ts";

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
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.input + totals.output + totals.cacheRead + totals.cacheWrite),
    number: ({ totals }) => totals === undefined ? undefined : totals.input + totals.output + totals.cacheRead + totals.cacheWrite,
    // The sum changes when any of its four counts does, so the piece counts from the latest.
    changedAt: readings => Math.max(
      readings.instants.inputTokens, readings.instants.outputTokens,
      readings.instants.cacheReadTokens, readings.instants.cacheWriteTokens,
    ),
  },
};
