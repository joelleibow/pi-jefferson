# 20. Only a variable the format names can blank an instrument

Date: 2026-11-16
Status: Accepted. Retires the statusline rule that an unknown declared datum blanks the cell whatever the format is, and it overrules council ruling M18. One sentence of its Decision is amended by [ADR 0022](0022-a-threshold-applies-at-its-own-percentage.md): blanking is judged against the format of the state in force, so `$bar` blanks the instrument when that format names it and a threshold's format that drops the bar renders, the state having been chosen first. The rule that only a variable the format names can blank an instrument stays in force. The ruling is Joel's of 2026-11-25, recorded in `openspec/changes/archive/2026-11-29-bar-thresholds/owner-rulings.md`, and the decision is that change's `design.md` (DEC-10, DEC-15). Two parts are superseded. [ADR 0023](0023-variables-are-one-shared-set.md) narrows the `"!"` example: an instrument whose top-level format drops the composed variable while that same instrument writes `formats` no longer renders, so the example holds in a threshold's state. [ADR 0024](0024-bar-draws-the-variable-it-names.md) supersedes the two absent values this record gives `$bar`: a bar names the variable it draws, that variable's text decides whether the instrument blanks, and a number that is no number draws the empty track. Both rulings are Joel's of 2026-11-30, in the `shared-variables` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D7, D18, D20). A third part is narrowed by [ADR 0027](0027-a-timed-piece-names-its-variable-in-the-format.md): a variable a format names only inside `$timed(...)` never blanks the instrument, so the rule "a named variable that is unknown blanks the instrument" holds for the names a format writes outside a timed piece. The ruling is Joel's of 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decision is that change's `design.md` (D11).

## Context

An instrument blanked whenever any variable it declares resolved `undefined`, including variables the user's format does not name. `resolveFormat` resolved every declared variable, and this behaviour predates this change.

For example, taiknr declares `$saved` and `$stubs`, the user's format is `"$saved"`, and `stubs` has not been reported yet: the whole instrument showed nothing. A provider's unrelated field silenced an instrument that shows something else.

Joel read that and said: *"That's a bug. Not every variable provided has to be consumed. It doesn't matter if it's in format or not. If the extension provides it the it's the extensions responsibility to provide updates. Whether someone is using it or not should have no bearing on the rendering of instruments that use other provided variables."*

## Decision

- **Only the variables a format names can blank its instrument.** A declared variable the format does not use is not resolved for that render and has no effect. This applies to Jefferson's own instruments and to provided ones alike.
- **A named variable that is unknown blanks the instrument**, label included, `$bar` among them. A format that names no variable is never blanked, so it shows its label and its literal text.
- **`$bar` keeps its two absent values.** It returns `undefined` for an unknown datum, which blanks a `$bar`-only `context` cell with no usage; it returns `null` for a known usage with no estimate, which draws the dim track and keeps `?/<window>`.
- **A composed variable follows the same rule.** When there is nothing to compose, it blanks its instrument only when the format names it. A notice format that leaves out `$notice`, such as `"!"`, still renders while a silenced kind is live, and the 2026-11-11 silencing holds for every format that names `$notice`. Joel ruled it: *"No. We shouldn't be coupling variables together like that in any way. If your neigbor doesn't have a car that's doesn't mean you can't drive."*

## Alternatives weighed and not taken

- **Keeping the every-variable rule and asking providers to declare only what they show.** It pushes a rendering rule onto the author, and Joel named the behaviour a bug.
- **Blanking `$bar` on `null`.** The living context requirement says a null estimate draws its whole track unfilled in `dim` and keeps `?/<window>`, and the host's own footer does the same.

## Consequences

- A format that names no variable shows its label and its literals, whatever the instrument's other data do.
- A provider may declare a field it reports rarely without silencing an instrument that never shows it.
- The per-instrument requirements that restated unconditional blanking are edited to name the variables their formats name, so the rule lives in one requirement.
