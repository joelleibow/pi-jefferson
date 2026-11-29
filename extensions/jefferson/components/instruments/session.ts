/** The session instrument: the name the session was given. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const session: InstrumentDeclaration = {
  name: "jefferson.default.session",
  defaultFormat: "$sessionName",
  defaultLabel: "Session:",
  options: OFFERED_OPTIONS,
};
