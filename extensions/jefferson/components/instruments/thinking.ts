/** The thinking instrument: the level, in the colour its variable owns. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const thinking: InstrumentDeclaration = {
  name: "jefferson.default.thinking",
  defaultFormat: "$thinking|capitalize",
  defaultLabel: "Thinking:",
  options: OFFERED_OPTIONS,
};
