# 35. A placement's facts stay off the footer's row

Date: 2026-12-04
Status: Accepted. Leaves [ADR 0015](0015-cell-is-no-longer-a-word-users-see.md)'s row model unchanged and builds on [ADR 0026](0026-a-document-defines-the-instruments-its-rows-place.md). Extended by [ADR 0038](0038-rows-draws-a-stateless-footer-picture.md): the row model parameterizes on the instrument type so configuration rows carry bound instruments directly, placements carry their written alignment, a stateless footer-picture path shares the row renderer's tree to recover drawn anchors without modifying the live footer or arming timers, and Rows' four-column table retires in favour of the footer picture and detail card. The ruling is Joel's of 2026-12-03, in the `reference-instruments-and-rows` change's `owner-rulings.md` (R1), and the decisions recorded here are that change's `design.md` (D2, D3, D16).

## Context

The footer's row model (`extensions/jefferson/components/row/`) stores only what drawing a row needs: each drawn slot's bound-instrument holder and alignment, and no instrument name. Before Rows joined `/jefferson`, nothing outside configuration reading asked which spelling a row wrote, which instruments sat past a row's tenth-instrument ceiling, what custom definitions the configuration file carried, or why the footer fell back to the default row.

Rows (`r` in `/jefferson`) answers why each instrument in the footer appears where it does and where it comes from (R1): every placed instrument including those past the tenth ceiling, its written spelling, whether Jefferson ships it, the file defines it, an extension provides it, or why it renders blank (unknown, pending extension, or refused settings), plus one statement at the top naming the file's outcome and path.

Hanging that metadata onto the footer's row structures would make the footer renderer carry reference-only fields on every drawn slot and still miss file-level state, unused definitions, and instruments past the tenth ceiling.

## Decision

- **The footer's row model stays unchanged.** A row keeps only the slots the footer draws (at most ten per row), and each slot keeps only its holder and alignment.
- **Configuration reading exposes placement facts beside the rows.** The read result carries an ordered list of every placement across every row (including placements past a row's tenth, with no holder where the footer draws nothing), the map of refused instrument settings keyed by full name, the file's own instrument definitions with their written top-level formats, and the file's structured state (absent, unreadable, rejected with its reason, or accepted with whether it placed rows).
- **One structured file state replaces the read's composite warning string.** Unreadable and rejected warnings compose from that one state record, and accepted-file warnings compose from the same shared outcome rule Rows reads, so startup warnings and Rows cannot diverge on wording or resolution state.
- **Rows resolves provenance on demand from static read facts and the live registry.** Because late extension registrations change whether a placement is unknown, pending, refused, or provided after startup, placements store no mutable outcome; Rows evaluates the shared rule per frame and reads each drawn placement's current text and active format through the existing holder without arming the store's expiry timer.

## Alternatives weighed and not taken

- **Storing names and provenance on the footer's drawn slots.** Forces the row renderer and its test doubles to carry reference-only fields, drops instruments past the tenth unless undrawn slots enter the render path, and still leaves file state and unplaced definitions outside the row.
- **Maintaining a mutable outcome field on each placement at late registration.** Spreads per-name facts onto every placement instead of evaluating one shared rule over the read's refusals, pending list, definitions, and the live registry.
- **Keeping a formatted warning field alongside the structured file state.** Duplicates the rejection reason in two places instead of deriving the warning from the file state.

## Consequences

- Footer layout, rendering, and alignment stay isolated from `/jefferson`'s reference concerns, and row-rendering code and fakes require no changes.
- Startup warnings and Rows read one outcome rule and one file-state representation, so they agree before and after late registrations.
- Placements past a row's tenth appear naturally in Rows without entering the footer's ten-slot render path, and hold no instrument handle so provider code cannot run for an undrawn placement.
- Reversing this means extending the footer's row model with reference metadata and updating every consumer and test fake that constructs rows.
