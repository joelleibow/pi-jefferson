/** The model instrument: the provider and the model the session is running. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const model: InstrumentDeclaration = {
  name: "jefferson.default.model",
  defaultFormat: "$provider/$model",
  defaultLabel: "Model:",
  options: OFFERED_OPTIONS,
};
