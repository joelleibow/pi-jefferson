# 26. A document defines the instruments its rows place

Date: 2026-11-30
Status: Accepted. Supersedes the clause of [ADR 0019](0019-a-block-entry-is-checked-once-its-instrument-registers.md) that a block key in Jefferson's namespace is silent and unchecked whatever it holds: a bare key that is no shipped instrument's name now defines one and is checked as the document is read, so that reading holds only for a key with a dot that defines nothing. The ruling is Joel's of 2026-11-07 and 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D13, D14, D17).

## Context

Joel's card asked for it: *"the ability to create custom instruments from all variables and visualizations like $bar would be an added benefit"*, with an instrument named `llm` whose format is `$model via|dim $provider 🤔 $thinking|capitalize`. Once [ADR 0023](0023-variables-are-one-shared-set.md) made the variables one shared set, the format language could already write that line; what was missing was a way for a document to name an instrument Jefferson does not ship.

Two readings stood in the way. A name in the `instruments` block that no instrument answered was a typo, and [ADR 0019](0019-a-block-entry-is-checked-once-its-instrument-registers.md) made it silent and unchecked. And the registry is session state: `registration.ts`'s `clearProvided` keeps every `jefferson.` name across a session, so a definition that entered it would answer the next read that never defined it.

## Decision

- **A bare `instruments` key that is no shipped instrument's name defines one.** Its value must write a `format`, and that format is the declaration's default format.
- **Its full name is `jefferson.custom.<name>`,** and a row may place either spelling. `"llm"` and `"jefferson.custom.llm"` are one instrument: either placement renders it, and configuring both keys in the block rejects the document as two spellings of one instrument already do.
- **A definition lives in the read and is gone with it.** The read builds the document's definitions before anything resolves, both paths consult them before the registry, and nothing of them reaches the registry. A name the next document does not define is unknown to it.
- **A definition carries no default label,** takes the options a shipped declaration takes, and offers `thresholds`, `fill` and `formats` exactly when its parsed formats support them — the rule [ADR 0023](0023-variables-are-one-shared-set.md) and the parsed-formats key policy already state for any instrument.
- **A document's own instrument takes the same two channels a shipped one does.** A value that is not an object, a `format` that is not a string, and no `format` at all reject the document; a fault that needs a provider's registration refuses the definition alone, under its full name, and its rows render `blank`.
- **A name a document defines today may ship later, and the shipped instrument wins.** The key then configures the shipped instrument, which brings its own defaults, its default label among them. No scenario can test a name that does not exist yet, so this is recorded rather than refused.

## Alternatives weighed and not taken

- **A definition in the registry.** `clearProvided` keeps a `jefferson.` name across a session, so a definition that entered it would outlive the document that wrote it and answer the next read. The read-scoped map is what makes "gone with the file" true.
- **A top-level `definitions` key beside `instruments`.** Two places to write one instrument, and a user's second instrument would sit apart from the block that configures it.
- **Requiring the full `jefferson.custom.<name>` spelling everywhere.** The bare name is how a user already writes `model`, and a rule that a document's own instruments are the ones that must be spelled in full is a rule about nothing the user can see.
- **A declaration file shipped beside the configuration file.** A second place to look for one footer's configuration, and nothing in the request asks for definitions shared between projects.

## Consequences

- One document composes the footer's instruments from any data the session has, and Jefferson's shipped set is no longer the limit of what a row can place.
- A bare key that used to be silent is now a definition, so a misspelt instrument name in the block rejects the document with `instrument "<name>" writes no format, and Jefferson ships no instrument by that name` instead of drawing nothing.
- A definition's fault that depends on a registration is reported against `jefferson.custom.<name>`, while its rows and its warning keep the spelling the document wrote.
- Reversing this means returning those keys to silence, which is the reading [ADR 0019](0019-a-block-entry-is-checked-once-its-instrument-registers.md) recorded and this record exists to prevent from returning quietly.
