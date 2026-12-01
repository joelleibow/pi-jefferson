/** The cost name: what the session has spent so far, in dollars. */
import type { InternalVariable } from "./variable.ts";

export const costVariables: Readonly<Record<string, InternalVariable>> = {
  // The number is the cost in dollars and nothing else, so a bar of it draws its percentage
  // (statusline, "One table lists the variables and which carry a number").
  cost: {
    text: ({ totals }) => totals === undefined ? undefined : `$${totals.cost.toFixed(3)}`,
    number: ({ totals }) => totals?.cost,
    changedAt: readings => readings.instants.cost,
  },
};
