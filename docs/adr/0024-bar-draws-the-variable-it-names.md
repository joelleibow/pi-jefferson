# 24. $bar(name) draws the variable it names, and one function decides its number

Date: 2026-11-30
Status: Accepted. Supersedes the sentence in [ADR 0022](0022-a-threshold-applies-at-its-own-percentage.md) that names the bar's source of reading, and the two absent values [ADR 0020](0020-only-a-variable-the-format-names-can-blank-an-instrument.md) gives `$bar`. Both records stay Accepted: a threshold still applies at its own percentage, the defaults are still the owner's, and only a variable the format names still blanks an instrument. The rulings are Joel's of 2026-11-30, in the `shared-variables` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D6, D7, D13, D16). The count of shared names in the Consequences below is removed, because it aged: each name's own requirement states whether it carries a number, for the reason [ADR 0032](0032-a-variables-own-requirement-holds-its-number.md) records. Three of its decisions are amended by [ADR 0039](0039-a-format-calculates.md): `$bar(` takes a calculation of one or more operands rather than exactly one variable name, an instrument's one bar is compared by the calculation's token spellings rather than by a variable name, and a provider's numeric reading that throws is no number, so the bar draws 0 and the instrument keeps its text and label.

## Context

`$bar` was a declaration member drawn from it: a declaration carried `bar`, a bare `$bar` in a format parsed only when the declaration carried one, and the threshold state read the same member. Three readers of one fact, and a bar belonged to whichever instrument its declaration said.

Two places clamped a reading on their own, and they disagreed. Below zero, the state choice picked the top level while the drawing drew nothing; above 100, the two agreed only because both clamped. A bar could therefore colour itself for one number and draw another.

Joel named the replacement himself: *"How awful would it be if I said that `$bar` gets changed to `$bar(percentConsumed)` so that anyone can make a bar show any amount of 'fullness' of whatever they desire?"* Then the rules around it: the number is a percentage, a value that is not a number is 0, a variable that is never a number draws an empty bar rather than refusing, out of range clamps, and thresholds compare against the number the bar draws.

## Decision

- **`$bar(` takes exactly one variable name and then `)`.** Nothing else goes inside — no whitespace, no comma, no second name — and a bare `$bar` is refused. What the bar draws is the name it writes, so a bar is no longer a declaration's to give.
- **The number comes from the variable, never from its text.** A variable may carry a numeric reading beside its text; that reading is what a bar draws, so a percentage written as `43.2%` is never parsed back into a number.
- **One function turns a reading into the number both the state and the drawing read.** A value that is no finite number is 0, below 0 is 0, above 100 is 100. The drawing receives that number and never `NaN`, so the state a threshold chooses and the track a threshold colours cannot disagree.
- **A known variable that is no number draws the whole track unfilled, in `dim`, and the instrument keeps its text.** No rejection, no warning: `$bar(model)` is an empty bar. A variable whose text is unknown still blanks the instrument, label included, as any unknown name does.
- **Thresholds attach to a bar, not to an instrument.** Any instrument whose formats draw one takes `thresholds` and `fill`, and they watch the number that bar draws. Writing either where no format in force draws a bar refuses the document, or refuses an extension's instrument alone.
- **An instrument has at most one bar variable,** counted across its top-level format and every threshold's own. The choice is made from all of them when the instrument binds, never from the state in force, so the state cannot choose its own judge.
- **A provider's numeric reading answers four ways.** A finite number is itself. A returned `null` or `undefined` draws 0 and records nothing. A returned value that is no finite number, or a promise, draws 0, keeps the text, and records one fault. A throw leaves the bar unknown: the instrument blanks only when the format of the state in force draws that bar.

## Alternatives weighed and not taken

- **Keeping the clamp inside the drawing.** Two readers of one reading is what let them disagree; one home is the whole point of the change, so the normaliser sits beside the drawing and the binding calls it once per sample.
- **A declaration member naming the bar's variable.** That is a declaration carrying a name again, and the name a format writes is where a user can see it and a provider can change it.
- **Parsing the number out of a variable's text.** A text is already formatted for display, so `43.2%` and `$0.42` would each need a rule of their own, and a provider's wording would decide a percentage.
- **Refusing `$bar(name)` for a variable with no number.** Joel ruled the other way — *"That's an empty bar"* — because it lets one format reuse a name for a bar without asking the provider for a second one.
- **Thresholds staying `context`'s alone, or gated behind a provider opt-in.** Joel: *"2 is 1."* The opt-in governs which options a provider's declaration offers, not whether a bar can have a state.

## Consequences

- Any datum can drive a bar, and a row can colour itself from a cost or a count as readily as from a percentage.
- A name that carries a number writes it in its own group's source, and a datum gains a bar everywhere at once.
- Two habits stop working: a bare `$bar`, written by hand or by a provider, and `thresholds` on an instrument whose formats draw no bar. Both are refused with a sentence that names what to write instead.
- An extension's author declares a numeric reading where the number is known, and a bar of a named variable that carries none is an empty track rather than a registration fault.
- Reversing this means giving a declaration its bar back and retiring the argument, with a record that says why a bar's name belongs to the instrument again.
