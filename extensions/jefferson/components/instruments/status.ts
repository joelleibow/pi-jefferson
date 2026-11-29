/** The status instrument: the statuses other extensions set, as pi's own footer shows them. */
import { OFFERED_OPTIONS, type InstrumentDeclaration } from "./instrument.ts";

export const status: InstrumentDeclaration = {
  name: "jefferson.default.status",
  defaultFormat: "$status",
  defaultLabel: "Status:",
  options: OFFERED_OPTIONS,
};
