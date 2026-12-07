# 36. Table styling belongs to the builder

Date: 2026-12-04
Status: Accepted. Narrows the default-foreground rule settled when `/jefferson` became an overlay (documented in `openspec/changes/reference-overlay/design.md` D10; see [ADR 0033](0033-the-text-report-retires.md) and [ADR 0034](0034-the-reference-is-a-list-of-sections.md)) and leaves the plain-text strip for Rows intact (see [ADR 0035](0035-a-placements-facts-stay-off-the-footer-s-row.md)). Revised by [ADR 0037](0037-the-reference-separates-body-shapes-and-paints-roles.md): view-painted semantic palette roles replace default-foreground rendering across table cells, `Colours` names take the bright name role rather than format styling while Modifiers' examples keep raw format styling, and Rows keeps rendered footer styling inside its picture instead of stripping escapes from instrument draws. The ruling is Joel's of 2026-12-03 in the `reference-modifiers` change's `owner-rulings.md` (R1), and the decision recorded here is that change's `design.md` (D2, D10).

## Context

When `/jefferson` opened as an overlay over the transcript, every table line drew in the theme's default foreground except the highlight marker and selection, the tab strip, the hints, and the copy confirmation. Rows then stripped terminal escape sequences and collapsed control bytes from rendered instrument values so styling from a footer instrument could neither break the selection highlight nor send raw bytes to the terminal.

Modifiers (`m`) changes what a table needs to draw. Its examples apply format modifiers directly through the format language — text attributes (`bold`, `dim`, `italic`, `underline`, `inverse`, `strikethrough`), the running theme's foreground colours, and a live bar — and each colour line draws its own written name in that colour. A user inspecting Modifiers needs to see those effects, including on the highlighted row.

The view under `extensions/jefferson/components/reference/` already passes ANSI styling inside column text, emits a full reset before padding after styled text, and reopens the selection foreground and background after every reset inside a highlighted row. Meanwhile, the format language's attribute modifiers and foreground colours emit only attribute-closing or foreground-reset sequences, never background or full-reset codes, so the selection background holds across styled spans.

Putting a styling flag on the section record or branching on the open section inside the view would reintroduce per-section drawing code after [ADR 0034](0034-the-reference-is-a-list-of-sections.md) made sections data.

## Decision

- **Table styling belongs to each section's builder, not to a view flag or per-section branch.** The view under `extensions/jefferson/components/reference/` carries no styling switch and draws every section through one row path, resetting after styled spans before padding and reopening the selection style after every reset on the highlighted row.
- **The blanket default-foreground rule narrows for sections whose own requirement calls for styled output.** Modifiers emits the format language's styled text in its example column and on each colour line's written name, while keeping line identities, clipboard copy texts, and confirmation texts plain.
- **Every other section keeps sanitizing its strings in its own builder.** Rows still strips terminal sequences and collapses control characters from rendered instrument values, and Variables, Instruments, and Rows still collapse and trim provider and configuration strings before handing lines to the view.
- **A highlighted `|inverse` line keeps reverse video instead of suppressing it.** Because attribute and colour spans emit no background or full-reset code, `|inverse` swaps the selection's foreground and background inside its own span while the selection background stays continuous across the row's marker, pads, and neighbouring columns.

## Alternatives weighed and not taken

- **Adding a styling flag to the section record or a per-section branch in the view.** Forces the view to inspect which section is open and breaks [ADR 0034](0034-the-reference-is-a-list-of-sections.md)'s boundary between section data, view drawing, and builders under `extensions/jefferson/`.
- **Suppressing or hand-reapplying `|inverse` on the highlighted row.** Re-applies a modifier by hand outside the format language and hides what `|inverse` looks like inside a selected span.
- **Stripping terminal sequences inside the view with an opt-out per section.** Moves trust decisions about provider and configuration strings from the builders that read those sources into the view component, which cannot tell untrusted inputs apart from format-language output.
- **Leaving the narrowed rule only in the change's design document.** Change designs archive with the change, leaving no durable record in `docs/adr/` for why Rows strips styling while Modifiers preserves it with no switch in the view.

## Consequences

- Adding a section still touches no view styling logic and keeps the view free of per-section flags.
- Any builder that emits styled text must emit only attribute or foreground SGR sequences (no background or full-reset codes that would break the selection highlight) and must keep line identities, copy strings, and confirmation texts plain.
- Sections that display provider or configuration strings still depend on their builders under `extensions/jefferson/` to strip or collapse terminal escapes before lines reach the view.
- Reversing this means introducing a styling flag on the section record or stripping terminal sequences inside the view component.
