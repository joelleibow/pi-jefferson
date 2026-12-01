# 30. A reported Boolean picks a format

Date: 2026-11-30
Status: Accepted. Amends nothing. It reads [ADR 0020](0020-only-a-variable-the-format-names-can-blank-an-instrument.md), as [ADR 0022](0022-a-threshold-applies-at-its-own-percentage.md) amended it, rather than changing it. The rulings are Joel's of 2026-11-30, in the `state-based-instruments` change's `owner-rulings.md` (R1–R4), and the decisions are that change's `design.md` (D1–D10).

## Context

An extension has declared a field's type since `number-modifiers` ([ADR 0028](0028-a-format-formats-a-number.md)): a variable named for a field its extension declared `boolean` is a Boolean, and no provider changes to say so. taiknr declares `recallRunning` that way, and words it `deciding` while recall runs and `idle` while it does not.

Those words are the provider's, and a user who wanted that flag in a footer could show no other. Joel asked the question that fixes it — *"Can what is displayed be changed and the state just tells us which to display?"* — and then ruled the shape: a user writes `active` and `inactive` formats, and *"the most recent value provided"* decides which displays.

Three properties of this language bounded the answer. A format is the whole text an instrument renders, not a value inside another text. An instrument's text is already chosen per sample by a threshold, and blanking is judged against the format in force. And a user's words must survive a provider that never changes, which rules out any design where the provider names the two texts.

## Decision

- **An instrument's settings take `active` and `inactive` beside `format`, each a format in the language's sense.** A state's colour, its bar, its timed piece, its modifiers and its trimming are that format's own, so nothing about a state is a second kind of setting. Either key alone is enough, and a definition still writes a `format` ([ADR 0026](0026-a-document-defines-the-instruments-its-rows-place.md)).
- **The latest value a provider reported picks which renders.** A true report renders `active`, a false one `inactive`, and the pick reads that report and never the variable's text or number. A provider therefore needs no change, a flag a provider gives no number works, and a provider whose text resolver would throw still picks correctly.
- **No report is not false.** Until the provider reports a value, and while a state has no key for the value it was given, the instrument renders `format`. A number the flag's variable carries never stands in for a report, and nothing ages a report out: the most recent value stays in force.
- **The picked format is the instrument's whole text.** No part of `format` renders beside it; the label, its gap and the instrument's style cover it as they cover `format`. Text a user wants in both states is written in both.
- **Each state carries its own three formats.** The top level and every honoured threshold bind `format`, `active` and `inactive`, and a key a threshold leaves out comes from the top level, as every other setting does.
- **An instrument answers to one flag.** The flag is the first variable its formats name, in the order it walks them, whose extension declares a boolean field of that name. A key written where no name is a flag is refused, and so is a key beside a second flag; a document that writes neither key is untouched, whatever it names.
- **A provided instrument takes the two keys by its declaration's opt-in.** They are offered keys like `thresholds`, `fill` and `formats`, so a provided instrument whose declaration does not offer them is refused that instrument alone.

## Alternatives weighed and not taken

- **Replacing the flag's word inside `format`.** The provider's word is not in the user's text to replace, and a second text inside one format is a construct this language does not have.
- **A third format for "not yet known".** The prior art splits, and Joel's ruling gives two keys. Because "no report renders `format`" is one rule in one place, a later change can add a third text without undoing this one.
- **Reading "no report" as false.** It would make the inactive text a claim about a state nobody observed, and it would let a number standing in for a report pick a text.
- **A settings object per state, or a per-state label and style.** Each would need a second kind of setting beside `format`, and a state's colour is already a format's own ([ADR 0021](0021-a-foreground-colour-of-the-theme-is-a-modifier.md)).
- **A key that names the flag.** The instrument's formats already name it, and the first flag they name is the one the check accepts, so a name beside it would be a second place to disagree.
- **Choosing a state format once for a whole document.** `/jefferson` keeps showing each variable's own text, so a document-wide answer would put the table's words and the rows' words in disagreement, and the settings belong to an instrument's name.
- **Re-deciding the flag at every render.** One decision at the check, handed to the render, is what makes the flag the check accepted the flag the pick reads. A later registration that makes a second name a flag therefore changes nothing, and the edge it leaves is stated in the change's design.

## Consequences

- A user rewords any provider's Boolean without a provider change: taiknr's `deciding` and `idle` become the user's `on call` and `at rest`.
- A document that writes neither key renders byte for byte as it did before, so nothing existing changes, and `/jefferson`'s `Shows` column keeps the provider's words beside a row that shows the user's.
- A flag's text is a whole format, so a user who wants the provider's other data shown alongside it writes that data into `active` rather than relying on `format`.
- An instrument that fills keeps the fill of the format in force, which the pick now decides; where the picked format draws no bar, the instrument stops filling while it applies.
- A provider must declare the field `boolean` for any of this to reach its variables, and an extension that offers the two keys needs a release that implements them: an earlier Jefferson refuses the whole registration for an option it does not implement.
- A document naming two boolean variables and writing a key is refused, which is a new refusal for a document that loaded before the keys existed; writing neither key keeps it loading.
- Reversing this means retiring two settings keys and one rule about which format in force decides, with the record that replaces this one saying why.
