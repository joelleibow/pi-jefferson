# 37. The reference separates body shapes and paints roles

Date: 2026-12-07
Status: Accepted. Extends and revises [ADR 0034](0034-the-reference-is-a-list-of-sections.md) and revises [ADR 0036](0036-table-styling-belongs-to-the-builder.md); both stay Accepted. Reverses part 2's rejection of passing frame width through the reference seam. The rulings are Joel's of 2026-12-05, in the `reference-look` change's `owner-rulings.md` (R1, R2, R4), and the decisions recorded here are that change's `design.md` (D1–D3, D5, D9).

## Context

Under [ADR 0034](0034-the-reference-is-a-list-of-sections.md), every section of `/jefferson` returned flat lines inside one uniform tab shape, with table-only column headers and width rules sitting on the section record, a top-level lead line above the table, and no frame width passed through the content seam. Under [ADR 0036](0036-table-styling-belongs-to-the-builder.md), tables drew in the theme's default foreground except Modifiers' raw examples and colour names, and Rows stripped terminal sequences from every rendered instrument value.

Joel found the overlay flat, cramped under the wordmark, wrapping names instead of descriptions, and presenting Rows as an opaque table (`owner-rulings.md` R1). He adopted the cosmic star-dragon palette on dark terminals (`owner-rulings.md` R2) and chose theme text colours for readable text on light terminals while keeping the painting's frame, wordmark, pills, badges, group headings, card borders, and stars (`owner-rulings.md` R4 Q1 B).

That look breaks the earlier uniform assumptions in three ways. Rows needs a picture body fitted to the overlay's inner width rather than columns; table headings and cells need semantic roles so one palette can adapt readable text per terminal appearance without touching builders or `|inverse` examples; and Modifiers' opening statement belongs inside its table rather than in a section-level lead slot.

## Decision

- **A tab answers a tagged body union rather than flat lines.** Each section returns either a table body (carrying its own column descriptor, optional opening extension sentence, opening notes, coloured group headings, and table lines) or a picture body (carrying the footer picture, selectable placement anchors, coloured card fields, and source statement). Opening text sits inside its body rather than on a top-level lead field.
- **Table column descriptors live with table bodies, not on the section record.** Revising [ADR 0034](0034-the-reference-is-a-list-of-sections.md), the section record under `extensions/jefferson/components/reference/` keeps only section-wide metadata (key letter, pill label, pill colour, source-tab flag, and minimum body floor), while each table section's column descriptor (lowercase headers, default cell roles, wrapping row caps, and column-width rule) travels on its table body. A picture section has no columns, and an optional column field on the section record would leave an unchecked branch where a table body meets a missing column descriptor inside pi's uncaught render path.
- **The content seam passes the frame's inner width.** Reversing part 2's rejection of passing width, the view calls each builder with the inner frame width on every render so picture layouts fit inside the frame without caching or guessing width.
- **Builders emit semantic roles and group colours; the palette inside `extensions/jefferson/components/reference/` paints them per theme appearance.** Revising [ADR 0036](0036-table-styling-belongs-to-the-builder.md)'s default-foreground rule, builders assign semantic roles (defaulting from the column descriptor) and group colours, never raw colour bytes, except marking Modifiers' format-language examples raw so their styling passes through untouched and `|inverse` keeps swapping inside the selection band. Written colour names in Modifiers' `Colours` group take the bright name role rather than format-language colour, and Rows keeps rendered footer styling inside its picture while builders continue collapsing and trimming provider and configuration strings.
- **One palette maps every role and group colour for both appearances and colour modes.** The palette reads the wordmark's three stops once so no painting hex is repeated, renders inactive pills and key badges at indexed colour 235 in 256-colour mode so they stay distinct from the selection band, paints dark themes in the cosmic palette, and maps light-theme readable text, quiet rules, and selection to theme tokens while keeping decorative furniture in the painting's colours.

## Alternatives weighed and not taken

- **An optional column descriptor on the section record.** Leaves a compile-time hole between table bodies and missing columns, forcing a runtime throw or silent blank inside pi's render path.
- **Keeping builders responsible for SGR colour codes or light-theme branching.** Duplicates theme-appearance checks across builders under `extensions/jefferson/` and prevents the view from turning highlighted names pink on dark themes or theme text on light ones.
- **Keeping one indexed pill colour in every mode.** Changing dark truecolor pills changes the mock look Joel approved, whereas keeping the dark pill hex collapses pills onto the selection band under 256-colour downsampling.
- **Closing the body union behind a width-closure callback.** Captures live sample closures across renders and couples builder testing to rendered lines instead of structured body data.

## Consequences

- Adding a section still updates one entry in the section record and one builder under `extensions/jefferson/`, with table sections carrying their column plan and non-table sections carrying none.
- Dark terminals render the cosmic palette and light terminals adapt readable text in one place inside `extensions/jefferson/components/reference/`, while format-language examples stay untouched and provider or configuration strings still sanitize at each builder boundary.
- A table section without a column descriptor cannot compile, and a new section body kind forces a compile error in the view rather than falling back silently.
- Reversing this means folding picture layout back into a table or moving colour resolution out of the view's palette into builders, documented in a superseding ADR.
