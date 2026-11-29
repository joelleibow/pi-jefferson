/** The token names: the session's four token totals, and their sum. */
import { compactCount } from "./compact-count.ts";
import type { InternalVariable } from "./variable.ts";

export const tokensVariables: Readonly<Record<string, InternalVariable>> = {
  inputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.input),
    number: ({ totals }) => totals?.input,
  },
  outputTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.output),
    number: ({ totals }) => totals?.output,
  },
  cacheReadTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheRead),
    number: ({ totals }) => totals?.cacheRead,
  },
  cacheWriteTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.cacheWrite),
    number: ({ totals }) => totals?.cacheWrite,
  },
  totalTokens: {
    text: ({ totals }) => totals === undefined ? undefined : compactCount(totals.input + totals.output + totals.cacheRead + totals.cacheWrite),
    number: ({ totals }) => totals === undefined ? undefined : totals.input + totals.output + totals.cacheRead + totals.cacheWrite,
  },
};
