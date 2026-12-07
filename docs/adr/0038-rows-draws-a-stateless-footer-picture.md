# 38. Rows draws a stateless footer picture

Date: 2026-12-07
Status: Accepted. Extends [ADR 0035](0035-a-placements-facts-stay-off-the-footer-s-row.md) and retires the four-column Rows table that change introduced, while leaving [ADR 0035](0035-a-placements-facts-stay-off-the-footer-s-row.md)'s separation of placement facts from the footer's row model in force. The rulings are Joel's of 2026-12-05, in the `reference-look` change's `owner-rulings.md` (R1, R2 item 8), and the decisions recorded here are that change's `design.md` (D4, D7, D9).

## Context

[ADR 0035](0035-a-placements-facts-stay-off-the-footer-s-row.md) kept placement names, provenance, and file state off the footer's row model (`extensions/jefferson/components/row/`) and gave Rows a four-column table listing every placed instrument line by line with styling stripped. Joel found that table failed to convey what the footer actually looks like (`owner-rulings.md` R1) and adopted a live footer picture (`owner-rulings.md` R2 item 8): each footer row framed and labelled `row 1`…`row N`, the picked placement underlined on the band with a `✦` pointer dropping to a coloured detail card (`from`, `where`, `draws` where undrawn, and `format`), and the configuration file's five-state source statement beneath the card.

Drawing that picture inside `/jefferson` faces three constraints. First, the overlay must remain stateless with no cached tree and must never arm store expiry timers, leaving the live footer's bytes and factory contract untouched. Second, `extensions/jefferson/components/row/` may import only the base instrument contract type under [ADR 0009](0009-components-hold-the-parts-and-the-bar-stands-alone.md), never instrument binding or configuration reading. Third, the card's `where` field needs every placement's written alignment (`left`, `right`, or `center`), including placements past a row's tenth instrument that hold no cell.

## Decision

- **The four-column Rows table retires in favour of a live footer picture, per-placement detail card, and five-state source statement.** Every placement remains selectable in row and written order; placements past the tenth ceiling, squeezed to zero columns by the host allocator, or drawing empty text drop their pointer from the row label and explain why when undrawn; and on a released sample Rows asks no instrument at all so no provider function runs and no placement has an underline anchor.
- **The row renderer exports a stateless picture entry point sharing one internal tree builder with the live footer.** On each call, it builds a fresh row tree at the frame-allowed picture width for one sample using a caller-supplied cell-text reader (which reads non-expiring bound draws on a live sample), drops the tree before returning, and returns the rendered lines, visible-column text anchors for each drawn cell, and the set of non-empty cells given zero columns by the host. It leaves the live footer factory's signature and render output unchanged, and pins pi-tui's two-pass measure-then-render horizontal stack order in a `shortcut:` comment.
- **Row and cell structures under `extensions/jefferson/components/row/` parameterize on the instrument interface.** Configuration rows carry bound-instrument handles directly while defaulting the type parameter to the base instrument contract, so existing footer callers and test fixtures stay unchanged, `extensions/jefferson/components/row/` imports no binding module, and the Rows builder reads bound draws with zero casts.
- **Configuration placements record their written alignment alongside their holder.** Every placement in the read result carries `left`, `right`, or `center`, populated before the ten-cell row cap drops excess placements, so the detail card reports row and side for every placement alike.
- **The view highlights the picked picture span by walking visible graphemes directly.** Rather than re-slicing rendered footer lines with pi-tui's column slicer — which re-emits left-neighbour ANSI codes inside the span — the view walks each line's escapes and graphemes directly and opens and reopens the selection band and underline across reset, underline-off, and background-off codes, leaving an instrument's own background open across its own text until its close.

## Alternatives weighed and not taken

- **Adding picture options to the live footer factory and casting bound instruments inside the Rows builder.** Exposes picture-only hooks to footer installation and trades compile-time type safety for unchecked casts.
- **Writing a second row allocator and truncation path inside `extensions/jefferson/components/reference/`.** Duplicates width planning, joint spacing, horizontal stack allocation, and intra-cell reset-before-pad rules, risking drift between Rows and the footer.
- **Re-slicing rendered lines with pi-tui's column slicer to underline the picked placement.** Re-emits earlier cells' ANSI escapes inside the slice, corrupting the picked span's styling.
- **Caching the picture tree across overlay renders.** Breaks statelessness and risks stale draws or retained store handles.

## Consequences

- Rows shows the footer's live layout and styling byte for byte at frame-allowed width while keeping the footer unchanged, holding no cache, and arming no expiry timer.
- Recomputing the picture tree and reading active formats runs per frame while Rows is open, accepted within pi-tui's frame interval based on prototype measurements, and gated on a live sample.
- The stateless picture entry point relies on pi-tui's two-pass horizontal stack order, so pi-tui upgrades must re-check that `shortcut:` comment alongside the other copied pi rules.
- Reversing this means retiring the footer picture and removing the stateless picture entry point and placement alignment field, recorded in a superseding ADR.
