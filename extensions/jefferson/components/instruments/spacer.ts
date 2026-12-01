/** The spacer instrument: no text, in a cell that takes the columns its row leaves. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const spacer: InstrumentDeclaration = {
  name: "jefferson.default.spacer",
  defaultFormat: "",
  fills: true,
  options: OFFERED_OPTIONS,
};
