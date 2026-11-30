/** The session name: the name the session was given. */
import type { InternalVariable } from "./variable.ts";

export const sessionVariables: Readonly<Record<string, InternalVariable>> = {
  sessionName: { text: readings => readings.sessionName, changedAt: readings => readings.instants.sessionName },
};
