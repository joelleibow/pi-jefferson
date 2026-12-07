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
 *
 * Exported once so a second reader spells a path the same way: the reference's Rows page draws the
 * file it read with this rule rather than copying it (design D13).
 */
export function homeRelative(path: string, home: string | undefined): string {
  if (home === undefined) return path;
  const inside = relative(resolve(home), resolve(path));
  const underHome = inside === "" || (inside !== ".." && !inside.startsWith(`..${sep}`) && !isAbsolute(inside));
  if (!underHome) return path;
  return inside === "" ? "~" : `~${sep}${inside}`;
}

/** The `relative` form: the working directory, spelled under home when it is under home. */
const relativeToHome = (readings: Readings): string | undefined => {
  const cwd = readings.cwd;
  return cwd === undefined ? undefined : homeRelative(cwd, readings.home);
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
