/** The notice instrument: pi's notice in the footer, its kind's text composed into `$notice`. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const notice: InstrumentDeclaration = {
  name: "jefferson.default.notice",
  // The timed piece is the format's whole content, so its absence hides the cell and its label, and
  // ten seconds is the time every document inherited (design D11, D18).
  defaultFormat: "$timed(notice, 10)",
  defaultLabel: "Notice:",
  options: OFFERED_OPTIONS,
};
