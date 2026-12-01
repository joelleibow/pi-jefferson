# 29. Jefferson ships a spacer

Date: 2026-11-30
Status: Accepted. Amends [ADR 0007](0007-a-cell-takes-the-width-its-content-needs.md): its decline of a spacer instrument is reversed, and `blank` is no longer the only instrument that fills. The ruling is Joel's of 2026-11-30 (R15 in the `number-modifiers` change's `owner-rulings.md`), which revises his decline of 2026-11-04 in the `cells-as-objects` change's `owner-rulings.md`.

## Context

A user who wanted empty space between two instruments had one tool: `blank`, which fills its row's spare columns. But `blank` renders a lorem ipsum placeholder, so a user had to redefine it with an empty format to get a gap. Redefining `blank` that way also hides what `blank` is for: an instrument name Jefferson cannot find, or an instrument it refuses, renders as `blank`, and the placeholder text is how that mistake shows on screen.

On 2026-11-04 Joel declined a `spacer` instrument. The reason was the share pool the rows had then, where a spacer would only have re-divided the same columns. Rows have taken the width their content needs since ADR 0007, so a spacer now does what nothing else does: it takes the spare columns and draws nothing.

## Decision

Jefferson ships `spacer`, registered as `jefferson.default.spacer`. It has no default label and an empty default format, it fills at every reading, and it reads no datum. `blank` keeps its placeholder text and stays the instrument an unknown or refused name renders.

## Consequences

- A gap between two instruments is one `spacer` in the row, with nothing to configure.
- A configuration file that redefines `blank` with an empty format still works, and loses nothing: an unknown name in it renders empty instead of the placeholder, as it did before.
- An older Jefferson refuses `spacer` as an instrument it does not have. It ships in 0.19.0.
