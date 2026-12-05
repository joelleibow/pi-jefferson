/** The cost name: what the session has spent so far, in dollars. */
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";
import { dollarsText } from "./number-text.ts";

export const costVariables: Readonly<Record<string, InternalVariable>> = {
  // The number is the cost in dollars and nothing else, so a bar of it draws its percentage
  // (statusline, "The cost instrument").
  cost: {
    text: ({ totals }) => totals === undefined ? undefined : dollarsText(totals.cost),
    number: ({ totals }) => totals?.cost,
    changedAt: readings => readings.instants.cost,
    group: HEADINGS.cost,
    meaning: "what the session has spent so far, in dollars",
  },
};
