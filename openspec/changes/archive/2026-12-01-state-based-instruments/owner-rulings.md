# Owner rulings: state-based-instruments

Joel's words, quoted and dated. These bind and are newer than any other artifact.

## R1. The state picks what displays; the user writes what displays

2026-11-30. Joel, about taiknr's recall flag, whose words `deciding` and `idle` come from taiknr today: "Can what is displayed be changed and the state just tells us which to display?"

Then, opening this change: "If the value from a provider is a boolean representation of a state, allow a user to set `active` and `inactive` formats that are displayed based on the most recent value provided." And: "We're in our own worktree now and I'd like to go ahead with adding this ability."

Decided: for any provider value that represents a Boolean state, a user may write an `active` format and an `inactive` format. The most recent value the provider gave decides which one displays: `active` for true, `inactive` for false. This applies to every such value from every provider, not only taiknr's recall flag. The names `active` and `inactive` are Joel's.

## R2. No provider has to change (carried forward)

2026-11-29, in the `number-modifiers` change (its `owner-rulings.md` R13): "i don't want any change necessary on providers." And R4 there: "That's not a number. It's a Boolean."

Decided: this change needs no change in taiknr or any other provider. Jefferson already recognises a Boolean by the provider's own field declaration (`number-modifiers` R13), and this change builds on that.

## R3. `active` and `inactive` are whole formats (reading of R1, stated to Joel)

2026-11-30. Michael's orientation (§4) asked whether a written `active` or `inactive` replaces only the flag's word inside `format` (A) or the instrument's whole text (B). R1 settles it: Joel asked for "`active` and `inactive` formats", and in Jefferson a format is the text an instrument renders (`docs/instruments.md`). Janet read R1 as B, stated that reading to Joel, and proceeded.

Decided: `active` and `inactive` are format strings that render instead of `format` while the flag is true or false. `format` renders while the flag has no value. This answers Michael's §4; his §5 points 1–13 stand as settled.

## R4. The task plan is approved at the review's round cap

2026-11-30. Stage 5 reached its five-round cap with one clean round where the gate wants two in a row. All 41 findings were fixed, round 5 found four minor wording items (fixed), and the change validates. Janet recommended approving and moving to the build, where Michael's implementation review checks the code against the plan. Joel: "Yeah. It's ready to approve and move forward."

Decided: the plan is approved and the build starts.
