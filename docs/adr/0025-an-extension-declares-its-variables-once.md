# 25. An extension declares its variables once, at its registration

Date: 2026-11-30
Status: Accepted. Amends one sentence of [ADR 0017](0017-registration-replaces-the-no-third-party-content-rule.md), the one that says a breaking change to the published contract takes a new channel name. Every other sentence of ADR 0017 stays in force: registration is still the only way third-party code supplies content, Jefferson's own instruments still take that path, and the contract is still types only. The rulings are Joel's of 2026-11-30, in the `shared-variables` change's `owner-rulings.md` (Q1), and the decisions are that change's `design.md` (D4, D5, D9, D15). Amended in one sentence by [ADR 0027](0027-a-timed-piece-names-its-variable-in-the-format.md): a default format may name `$notice`, because any instrument may name it now; what a default format may name no longer has an exception, and two composed variables in one default format are refused (design D13's `second-composed`). The ruling is Joel's of 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D13, D20).

## Context

A provider's declaration carried its variables: `variables`, `variableForms`, `variableFg`, `composed` and a bar's reading. Each instrument held its own copy, so taiknr declared `withheld` twice, `stubbed` twice, `recalled` twice and `approx` four times, and every repeat was the same function. Nothing tied a variable's name to the extension that provided it, so a format could not write `$taiknr.saved` and no user could name a provider's datum in an instrument of their own.

The user-facing model decided in [ADR 0023](0023-variables-are-one-shared-set.md) settles what a variable is. What remains is the published contract's shape: where a provider writes its variables, and what a breaking change to that contract costs.

ADR 0017 said a breaking change takes a new channel name, so that an older Jefferson keeps working against a provider that has moved. That rule was written for a published surface whose audience was unknown. Here the audience is one provider, its author is reachable, and a second channel would leave a provider that had not moved entirely unheard: its registration would be an unknown instrument, warned about by a name the user never configured. Joel chose Jefferson's side of the move now and taiknr's later, on its own card.

## Decision

- **A registration declares its extension's variables once, at the registration level,** keyed by bare name. Each variable is the text it hands out, and, where given, its forms, its numeric reading, the colour it owns and a composed set.
- **An extension's variables are fixed by its first accepted registration this session.** A later registration that carries `variables` is refused whole with one warning naming the extension; one without them may still add instruments and fields under the existing rules. The set is dropped with everything else a provider owns at shutdown, so the next session's registration carries it again.
- **A declaration holds a name, a default format, and optionally a default label, `fills` and its options.** No member of it holds a variable.
- **A default format spells its extension's own names with its namespace** — `$taiknr.saved`, never `$saved` — and may name Jefferson's bare names other than `$notice`. A name in another extension's namespace is refused at registration, whether or not that extension has registered.
- **`jefferson:registration` keeps its name.** A key Jefferson never knew is still ignored; a declaration member this change retires — `variables`, `variableForms`, `variableFg`, `composed` and the bar's reading — is refused with one warning naming the instrument and the member, never ignored, and the retired member is judged before the default format so the cause is visible.
- **A name a format cannot spell is refused at registration, and the published types refuse it before it runs.** An extension's name, a variable's name and a form's name are each a run of letters, digits and underscores; a name outside that grammar, and `__proto__`, which that grammar spells and no map can hold, are refused. A provider that types its extension name as a literal gets a compile error; one that passes a plain string gets the runtime refusal.
- **A field is the input and a variable is the name a format writes.** One field may feed several variables, and a variable need not be a field.

## Alternatives weighed and not taken

- **A new channel name, as ADR 0017 promised.** It silences a provider that did not move instead of telling its author what to change. Joel ruled the channel stays and the retired members speak.
- **Variables on each declaration, namespaced by the extension.** It keeps the duplication the records already carried, and it gives one extension's variable as many declarations as it has instruments.
- **The same shape at the registration level while old declarations go on working.** Two shapes to keep in step, and a registration that could carry both would leave the question of which set answers a name unsettled.
- **Accepting an unspellable extension name.** A variable nothing can write is dead on arrival, and the author would learn it from a user's report rather than from their own build.

## Consequences

- A provider writes each variable once, and one variable serves every instrument it registers. taiknr's four repeated functions become four variables.
- A provider that has not moved is refused as a whole, and its instruments render as unknown names until it does. taiknr's move is a separate card; until it ships, its rows show placeholders.
- The skew is stated rather than discovered: this Jefferson refuses the old shape with a sentence naming the member, and the previous Jefferson accepts it as it always did. The extension-author guide carries the minimum release for the new shape.
- Reversing this means giving declarations their variables back and accepting both shapes, which no record here asks for and no provider needs once it has moved.
