# 27. A timed piece names its variable in the format, and only that piece hides

Date: 2026-11-30
Status: Accepted. Supersedes [ADR 0013](0013-a-visual-shows-and-hides-a-datum-on-the-clock.md): the visual is still a pure part that decides, and it is now applied by the format language to a piece of a format rather than by the binding to a whole declaration, so `InstrumentDeclaration.shownUntil` and the duration in an instrument's settings are gone. Narrows [ADR 0011](0011-the-store-keeps-time-on-an-injected-clock.md): the store holds each reading's last-change instant and arms one repaint, and it converts no seconds, holds no deadline and drops no datum. Narrows one consequence of [ADR 0006](0006-a-label-gets-one-gap-and-outer-whitespace-is-not-text.md) and one rule of [ADR 0020](0020-only-a-variable-the-format-names-can-blank-an-instrument.md). Lifts the one-release clause of [ADR 0023](0023-variables-are-one-shared-set.md), so any instrument may name `$notice`. The rulings are Joel's of 2026-11-10 and 2026-11-30, in the `custom-instruments` change's `owner-rulings.md`, and the decisions are that change's `design.md` (D3, D10, D11, D13, D17).

## Context

[ADR 0013](0013-a-visual-shows-and-hides-a-datum-on-the-clock.md) put the visible time on the declaration: `InstrumentDeclaration.shownUntil` supplied the instant, the instrument's settings supplied the seconds, and the binding applied the visual to the text the format resolved. That shape tied one datum's visibility to the instrument that declared it. The store converted the seconds once, at arrival, and only the `notice` instrument could honour a notice's time — which is why [ADR 0023](0023-variables-are-one-shared-set.md) refused `$notice` in any other instrument for one release.

Joel's card asked to compose instruments from any data, so a user building `llm` could not show a notice at all, and a second datum wanting a visible time would have meant a second declaration member and a second duration.

Joel's 2026-11-30 rulings replaced the shape: *"another visual that has the ability to show and hide itself based on a configured number of seconds. That visual can be used for $notice or anything else the user wants to use it for. It should act just like `$bar(percentConsumed)`. `$showAndHide(8)`."* Asked whether the whole instrument hides or only that piece, he chose *"#2"*: the rest of the format and the label stay. Asked whether the visual should be called `$showAndHide`, he answered *"Then use whatever name exists, so long as it's comprehendable"*, and the visual that exists is `timed`.

## Decision

- **The format language spells it `$timed(name, seconds)`.** One variable name and one whole number of seconds, written `$timed(notice, 8)`: seconds from 1 to 60, with no leading zero, one comma and one space. Nothing else goes between the parentheses.
- **A variable carries the instant its value last changed.** Every variable Jefferson provides hands one out on the reading it shows, and a value that changes restarts the count. That is what the piece counts from, and it is why the visual needs no timer of its own and reads no clock.
- **The visual is a pure part, as ADR 0013 decided.** `components/visuals/timed.ts` holds `expiresAt(changedAt, seconds)`, the one computation of the hide instant, and `timed(text, changedAt, seconds, sampledAt)`, which hands the text back before that instant and nothing at or after it, or when either instant is missing.
- **No declaration carries a visible time.** The `notice` instrument's `seconds` option and `InstrumentDeclaration.shownUntil` are retired, and an instrument that wants a visible time writes it in its format.
- **Only that piece hides, whether its time ran out or its variable is unknown.** The rest of the format and the label render as usual. The whitespace a hidden piece leaves at the start or the end of the format's content does not render, and a format whose content holds nothing that is not a timed piece that hid renders nothing, label and gap included.
- **A variable named only inside `$timed(...)` never blanks its instrument.** ADR 0020's rule narrows to the names a format writes outside a timed piece: an unknown one, or one with no instant, renders nothing in that piece's place and leaves the rest.
- **A chain after `)` is read as one written after the variable the piece names** — a form it declares, then Jefferson's names, then a foreground colour of the theme, the order [ADR 0021](0021-a-foreground-colour-of-the-theme-is-a-modifier.md) states.
- **The expiry reaches the store as a pending repaint.** A render collects the instant each showing piece hides at, and the store commits the earliest when that render ends; a render that collected nothing cancels the pending repaint. The store holds no deadline and hides no datum.
- **`$notice` is one name among the shared set.** ADR 0023's one-release refusal lifts: any instrument may name `$notice`, and the `notice` instrument's default format becomes `$timed(notice, 10)`.
- **A timed piece over an extension's variable is refused today,** because a provider's variable carries no last change to count from. Whether a provider may supply one is the 2026-11-16 follow-up, and this record neither builds it nor closes it.

## Alternatives weighed and not taken

- **`shownUntil` on the declaration, and the seconds in the instrument's settings** — ADR 0013's shape. One datum's visibility belongs to the instrument that declared it, so a second instrument showing the same datum cannot honour its time. That is exactly what refused `$notice` elsewhere.
- **A store-side timer that arms at a datum's change plus its seconds.** The data home would take configuration-derived numbers; it would need the mapping from a variable's name to the reading its instant comes from; every late bind would have to hand it the seconds again; and it would arm repaints for pieces no state in force draws.
- **A timer per piece.** It multiplies what the store holds for a behaviour nobody asked for, and rendering is already the one thing that knows which pieces show.
- **The `$showAndHide` name.** Joel: use the name that exists. `$timed` reads as the visual it is, and the ruling's own words say the shape matters and the spelling does not.

## Consequences

- A footer can show one datum for a time in any instrument it likes: `$timed(notice, 8)` beside `$model`, `$timed(path, 5)` after a directory change, two instruments hiding the same datum in one render.
- A format that names `$notice` without a timed piece shows the notice until a newer one replaces it, and text written beside a timed piece stays and shows before any notice arrives. Both are accepted: only a timed piece has a time.
- A document that sets `"seconds"` on `notice` is refused for an option the declaration does not have, so the upgrade is one edit per file and [Notices](../notices.md#how-long-it-shows) carries the replacement spelling.
- Splitting the rule left two homes on purpose: the store holds instants and commits a repaint, the visual compares, and the format language is the only place that decides which pieces show.
- Reversing this puts the visible time back on a declaration, and every shared datum becomes showable for a time by one instrument again.
