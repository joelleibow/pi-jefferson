/** The session name: the name the session was given. */
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

export const sessionVariables: Readonly<Record<string, InternalVariable>> = {
  sessionName: {
    text: readings => readings.sessionName,
    changedAt: readings => readings.instants.sessionName,
    group: HEADINGS.workspace,
    meaning: "the name the session was given",
  },
};
