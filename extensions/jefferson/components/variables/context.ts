/** The context names: the window's usage, its size, and the percentage a bar may draw. */
import { compactCount } from "./compact-count.ts";
import { HEADINGS } from "./headings.ts";
import { percentText } from "./number-text.ts";
import type { InternalVariable } from "./variable.ts";

export const contextVariables: Readonly<Record<string, InternalVariable>> = {
  // No usage at all is unknown, so a format that names only a bar of one of these renders nothing;
  // a null estimate is a known usage with nothing to fill, so its number is `null` (design D7).
  contextTokens: {
    text: ({ contextUsage: usage }) => usage === undefined ? undefined : usage.tokens === null ? "?" : compactCount(usage.tokens),
    number: ({ contextUsage: usage }) => usage?.tokens,
    changedAt: readings => readings.instants.contextTokens,
    group: HEADINGS.context,
    meaning: "how many tokens the context window holds now",
  },
  contextWindow: {
    text: ({ contextUsage: usage }) => usage === undefined ? undefined : compactCount(usage.contextWindow),
    number: ({ contextUsage: usage }) => usage?.contextWindow,
    changedAt: readings => readings.instants.contextWindow,
    group: HEADINGS.context,
    meaning: "how many tokens the context window holds in all",
  },
  contextPercent: {
    // A null estimate is a known usage with nothing to fill, so it writes `?`; that is this
    // group's rule, not the shared percentage text's (design D7).
    text: ({ contextUsage: usage }) => usage === undefined ? undefined : usage.percent === null ? "?" : percentText(usage.percent),
    number: ({ contextUsage: usage }) => usage?.percent,
    changedAt: readings => readings.instants.contextPercent,
    group: HEADINGS.context,
    meaning: "the share of the context window used",
  },
};
