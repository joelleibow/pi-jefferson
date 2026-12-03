/**
 * The cache re-billing's names: pi's single Cache Re-billed line, as the dollars, the tokens and the
 * count its report shows, each over the one store datum the miss rule sums (statusline, "The cache
 * re-billing is variables"; design D4, D9).
 */
import { compactCount } from "./compact-count.ts";
import { dollarsText } from "./number-text.ts";
import type { InternalVariable } from "./variable.ts";

export const rebillingVariables: Readonly<Record<string, InternalVariable>> = {
  rebilledCost: {
    text: ({ cacheRebilling: rebilling }) => rebilling === undefined ? undefined : dollarsText(rebilling.cost),
    number: ({ cacheRebilling: rebilling }) => rebilling?.cost,
    changedAt: readings => readings.instants.rebilledCost,
  },
  rebilledTokens: {
    text: ({ cacheRebilling: rebilling }) => rebilling === undefined ? undefined : compactCount(rebilling.tokens),
    number: ({ cacheRebilling: rebilling }) => rebilling?.tokens,
    changedAt: readings => readings.instants.rebilledTokens,
  },
  cacheMisses: {
    text: ({ cacheRebilling: rebilling }) => rebilling === undefined ? undefined : `${rebilling.misses}`,
    number: ({ cacheRebilling: rebilling }) => rebilling?.misses,
    changedAt: readings => readings.instants.cacheMisses,
  },
};
