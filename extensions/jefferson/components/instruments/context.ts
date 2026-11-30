/** The context instrument: the window's usage, its size, and a bar of the percentage. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const context: InstrumentDeclaration = {
  name: "jefferson.default.context",
  defaultFormat: "$contextPercent/$contextWindow",
  defaultLabel: "Context:",
  options: OFFERED_OPTIONS,
};
