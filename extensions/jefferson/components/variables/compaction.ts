/**
 * The compaction names: the token count pi compacts automatically at, and how many compactions the
 * current branch holds. Both describe pi's compaction under the `Context` heading, so they are one
 * datum group in one file (design "The texts"; statusline, "The compaction limit is a variable").
 */
import { compactCount } from "./compact-count.ts";
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

export const compactionVariables: Readonly<Record<string, InternalVariable>> = {
  // Unknown is no text, so the instrument that names it blanks, label included, and never `?` and
  // never the window (ADR 0020; statusline, "Only a variable the format names can blank an instrument").
  compactionLimit: {
    text: ({ compactionLimit: limit }) => limit === undefined ? undefined : compactCount(limit),
    // The number a calculation reads is the whole figure: 183,616 is `184k` as text and 183,616 here.
    number: ({ compactionLimit: limit }) => limit,
    changedAt: readings => readings.instants.compactionLimit,
    group: HEADINGS.context,
    meaning: "the context tokens above which pi compacts automatically",
  },
  compactions: {
    // A whole number of digits, with no unit and no compact form, as the message counts write theirs.
    text: ({ compactions: count }) => count === undefined ? undefined : `${count}`,
    number: ({ compactions: count }) => count,
    changedAt: readings => readings.instants.compactions,
    group: HEADINGS.context,
    meaning: "how many compactions the current branch holds",
  },
};
