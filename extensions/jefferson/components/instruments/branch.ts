/** The branch instrument: the git branch the host reports for the working directory. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const branch: InstrumentDeclaration = {
  name: "jefferson.default.branch",
  defaultFormat: "$branch",
  defaultLabel: "Branch:",
  options: OFFERED_OPTIONS,
};
