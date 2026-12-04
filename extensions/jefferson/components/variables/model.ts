/** The model names: the provider and the model the session is running. */
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

export const modelVariables: Readonly<Record<string, InternalVariable>> = {
  provider: {
    text: readings => readings.provider,
    changedAt: readings => readings.instants.provider,
    group: HEADINGS.model,
    meaning: "the provider the session is running",
  },
  model: {
    text: readings => readings.model,
    changedAt: readings => readings.instants.model,
    group: HEADINGS.model,
    meaning: "the model the session is running",
  },
};
