/** The cost instrument: what the session has spent so far. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const cost: InstrumentDeclaration = {
  name: "jefferson.default.cost",
  defaultFormat: "$cost",
  defaultLabel: "Cost:",
  options: OFFERED_OPTIONS,
};
