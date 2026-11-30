/** The path instrument: the working directory's own name, and the whole directory in three forms. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const path: InstrumentDeclaration = {
  name: "jefferson.default.path",
  defaultFormat: "$path",
  defaultLabel: "Path:",
  options: OFFERED_OPTIONS,
};
