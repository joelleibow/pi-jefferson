/** The model names: the provider and the model the session is running. */
import type { InternalVariable } from "./variable.ts";

export const modelVariables: Readonly<Record<string, InternalVariable>> = {
  provider: { text: readings => readings.provider },
  model: { text: readings => readings.model },
};
