/** The tokens instrument: the session's four token totals, and their sum. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const tokens: InstrumentDeclaration = {
  name: "jefferson.default.tokens",
  defaultFormat: "$totalTokens",
  defaultLabel: "Tokens:",
  options: OFFERED_OPTIONS,
};
