/** The branch name: the git branch the host reports for the working directory. */
import type { InternalVariable } from "./variable.ts";

export const branchVariables: Readonly<Record<string, InternalVariable>> = {
  branch: { text: readings => readings.branch, changedAt: readings => readings.instants.branch },
};
