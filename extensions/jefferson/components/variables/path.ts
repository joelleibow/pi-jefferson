/** The path name: the working directory's own name, and the whole directory in three forms. */
import { basename, isAbsolute, relative, resolve, sep } from "node:path";

import type { Readings } from "../../data/session-data-store.ts";
import { HEADINGS } from "./headings.ts";
import type { InternalVariable } from "./variable.ts";

/**
 * pi's own rule for the directory, copied: `~` for home itself and `~/sub` below it, the path as
 * the host gave it anywhere else. `path.relative` resolves its own arguments and answers `..` for
 * a sibling, which is what makes a trailing separator on home and a shared prefix come out right;
 * the explicit resolves copy pi's shape and are not the reason.
 */
const relativeToHome = (readings: Readings): string | undefined => {
  const cwd = readings.cwd;
  if (cwd === undefined) return undefined;
  const home = readings.home;
  if (home === undefined) return cwd;
  const inside = relative(resolve(home), resolve(cwd));
  const underHome = inside === "" || (inside !== ".." && !inside.startsWith(`..${sep}`) && !isAbsolute(inside));
  if (!underHome) return cwd;
  return inside === "" ? "~" : `~${sep}${inside}`;
};

/** The bare form: the directory's own name, which is what a `$path` with no form renders. */
const base = (readings: Readings): string | undefined => readings.cwd === undefined ? undefined : basename(readings.cwd);

export const pathVariables: Readonly<Record<string, InternalVariable>> = {
  // The base form is the text itself, so a bare `$path` and `$path|base` read one resolver.
  path: {
    text: base,
    forms: { base, absolute: readings => readings.cwd, relative: relativeToHome },
    // The directory's own name changes when either directory does, so the piece counts from the
    // later of the two (design D11 point 1).
    changedAt: readings => Math.max(readings.instants.cwd, readings.instants.home),
    group: HEADINGS.workspace,
    meaning: "the working directory's own name",
  },
};
