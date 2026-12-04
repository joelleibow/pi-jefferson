/** The branch name: the git branch the host reports for the working directory. */
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

export const branchVariables: Readonly<Record<string, InternalVariable>> = {
  branch: {
    text: readings => readings.branch,
    changedAt: readings => readings.instants.branch,
    group: HEADINGS.workspace,
    meaning: "the git branch the working directory is on",
  },
};
