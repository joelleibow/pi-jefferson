# 23. Variables are one shared set, and an instrument holds none

Date: 2026-11-30
Status: Accepted. Supersedes the placement of [ADR 0010](0010-a-variable-declares-the-forms-it-accepts.md) and [ADR 0012](0012-a-composed-format-is-chosen-by-a-reading.md) in part: a form still belongs to one variable, a composed set is still chosen by a reading, and the two variable sets are still not interchangeable, but both now hang off the variable rather than the instrument. Supersedes one example of [ADR 0020](0020-only-a-variable-the-format-names-can-blank-an-instrument.md): a format that leaves out the composed variable no longer renders when the same instrument writes `formats`, so that example holds only in a threshold's state. The amendment to [ADR 0021](0021-a-foreground-colour-of-the-theme-is-a-modifier.md) that this record makes is stated there. The rulings are Joel's of 2026-11-30, in the `shared-variables` change's `owner-rulings.md`, and the decisions they took are that change's `design.md` (D1, D2, D3, D9, D18, D20). Superseded in part by [ADR 0027](0027-a-timed-piece-names-its-variable-in-the-format.md): the one-release clause is lifted — `$notice` is named by any instrument now, because a timed visual can be applied to any variable — so the decision bullet that gives `$notice` to the `notice` instrument alone, and the condition on which it waits, are done. Every other decision in this record stands. The ruling is Joel's of 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decision is that change's `design.md` (D11, D20). One count is removed from a Decision bullet below, because it aged: whether a name carries a number is its own requirement's to state, for the reason [ADR 0032](0032-a-variables-own-requirement-holds-its-number.md) records.

## Context

Each of the seventeen names a format could write belonged to one instrument's declaration. `$level` was the thinking instrument's, `$tokens` the context instrument's, `$saved` a provider instrument's, and a format could name only the names its own instrument carried. The session's data was already one store; it was the names that were everywhere local.

Joel's card asked for custom instruments, and his answer named the obstacle: *"the next valuable feature is to allow variable usage across instruments so folks can build custom instruments."* He set the model in three rulings — data, rows and instruments as separate things Jefferson provides; variables namespaced by who provides them; everything after a name (`|dim`, `|capitalize`) unchanged from what users already write.

The alternative shapes each failed on their own terms. Keeping variables on declarations and letting a format reach another instrument's was refused because it leaves the inspection rule — an instrument carries no variables — passing for the wrong reason while a declaration still holds them. Putting the set where the data lives was refused because a variable is a name a format writes, with forms and a theme colour, which is display rather than measurement, and because the data home must not read configuration. A single file at the root of the extension was refused because the format language may import only the types of the component directories, so a type there would be unreachable from the one file that needs it.

## Decision

- **One set, shared by every instrument.** Jefferson's own variables and each extension's are one namespace tree, passed to the format language as a lookup rather than read from a declaration. Any instrument Jefferson ships or a provider registers may name any variable.
- **A name carries at most one namespace, and who provides it decides the spelling.** A bare `$model` is Jefferson's; `$taiknr.tokensWithheld` is that extension's. There is no `pi` namespace, because Jefferson's own data is `jefferson`'s and a bare name is its only spelling. A second dot is a second level and is refused.
- **Everything a datum carries belongs to the variable.** Its text, its named forms, the foreground colour it owns, the number a bar may draw, and a composed set where it has one. A declaration holds a name, a default format, an optional default label, whether it fills, and the options it offers — and no variable.
- **The shared set is source per datum group, under `extensions/jefferson/components/variables/`,** one file for each group of names, and the set is assembled where Jefferson's registration payload is assembled. `blank` has no variables and so has no file there.
- **A name that carries a number carries it unrounded,** and that is what a bar draws. A known variable that is no number draws an empty track rather than a fault.
- **The names are renamed once, with no alias.** `$level` becomes `$thinking`; `$tokens`, `$window` and `$percent` become `$contextTokens`, `$contextWindow` and `$contextPercent`; the four token categories gain a `Tokens` suffix; `$name` becomes `$sessionName`. The other eight keep their spelling. A notice kind's own values stay local to its kinds' texts, and are not shared names.
- **A composed variable is shown by the instrument that owns the showing.** For one release `$notice` is named by the `notice` instrument alone, because the notice's visible time is wired to it; a second instrument naming it is refused rather than left silently unknown. The refusal lifts when a timed visual can be applied to any variable.

## Alternatives weighed and not taken

- **A declaration that keeps its variables and lets a format reach the shared set as well.** Two homes for one name, and a source-inspection rule that no longer means what it says.
- **A static import of Jefferson's set into the format language.** It would give shipped instruments a path a provider's instrument cannot take, and the shipped ones are built as a custom one is.
- **Aliases for the nine retired names.** Joel: *"No one is using this and we're pre 1.0.0. Breaking changes allowed."* An alias table would be a second list of names to keep in step with the first.
- **A `pi` namespace above Jefferson's own.** It buys depth nobody asked for: there is one provider of session data, and its name is Jefferson.

## Consequences

- A user writes one format that mixes any datums the session has, and a provider adds names without touching an instrument.
- Nine spellings stop working at once, and with them every document that writes one. Nothing collects the old names into one message, so a document is refused at its first stale name, one restart at a time. The upgrade table in the user documentation is the only place the old spellings survive.
- An instrument that shows a datum no longer documents it. The user documentation lists the shared names once, and an instrument's page lists only its defaults and options.
- A variable's fault is now one variable's, not one instrument's: a provider's throw is reported once for that variable however many instruments name it.
- Reversing this means putting a variable back on each declaration and deleting the nine renames' successors, which is the shape this record exists to prevent from returning quietly.
