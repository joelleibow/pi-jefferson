# 34. The reference is a list of sections

Date: 2026-12-04
Status: Accepted. Extends the overlay introduced in [ADR 0033](0033-the-text-report-retires.md). Extended and revised by [ADR 0037](0037-the-reference-separates-body-shapes-and-paints-roles.md): sections return a table or picture body rather than flat lines, table column records move off the section record onto table bodies, the seam receives the frame width, and builders emit semantic roles painted by the view. The rulings are Joel's of 2026-12-03, in the `reference-instruments-and-rows` change's `owner-rulings.md` (R1–R3, R6), and the decisions recorded here are that change's `design.md` (D1, D16).

## Context

The overlay first shipped with one view — Variables — wired straight through the view component and its single content builder (`extensions/jefferson/` and `extensions/jefferson/components/reference/`).

Joel then split `/jefferson` into sections chosen by letter keys (`v` for variables, `i` for instruments, `r` for rows), with a menu bar in the header and `tab` cycling sources inside sections that have them (R3), and stacked a third change behind this one to add another section on the same pattern (R6).

Wiring each section directly into the view and into one branching content builder forces every new section to edit drawing code, key hints, column headers, header rendering, and source routing in several places at once. Keeping the menu bar, key handling, width planning, and builders aligned then depends on memory rather than structure.

## Decision

- **Sections are data.** A single section record inside `extensions/jefferson/components/reference/` describes every section: its letter key, its menu-bar label, whether it carries source tabs, its column headers, and its own column-width rule.
- **One builder per section sits directly under `extensions/jefferson/`, behind one seam.** Because builders read the format language, the registry, and the configuration read — none of which `extensions/jefferson/components/reference/` may import under [ADR 0009](0009-components-hold-the-parts-and-the-bar-stands-alone.md) — each section gets its own builder directly under `extensions/jefferson/`, and one seam maps every section key to its builder.
- **The view draws from the open section's record with no per-section branches.** The view builds the menu bar, handles section switching and per-section tab and highlight memory, picks between source tabs and a section's lead line, chooses the key hints from whether the section has sources, and lays out headers and lines from the section's record alone.
- **Each section owns its own width rule.** Rather than a shared column-descriptor engine, each section record supplies its own width function over the available columns and widest first-column text, because the sections allocate spare width in incompatible orders: Variables gives its number column a fixed width before its value and meaning; Instruments caps its label column and gives the remainder to format; Rows grows its middle reason column before its value and format columns.
- **The type checker keeps the record and the seam in step.** Both the section record and the builder map require an entry for every key in the section union, so adding a section without both fails compilation.

## Alternatives weighed and not taken

- **Hard-coding each section in the view and seam.** Extending the original Variables wiring with conditional branches for Instruments and Rows would leave the next section to untangle duplicated menu-bar, key-dispatch, and layout paths.
- **One declarative width engine over per-column descriptors.** The three sections' spare-width priorities invert across columns (a column that drops first can still fill before another that drops after it), so a single descriptor rule could not express them without section-specific flags.
- **A separate view component per section, or a subdirectory under `extensions/jefferson/components/reference/`.** Separate views duplicate framing, wordmark rendering, scrolling, highlight memory, and clipboard state; a new subdirectory splits a small directory and relaxes the layout rules for no new responsibility.
- **One content builder holding all three sections.** Variables reads the shared variable set and live readings, Instruments reads registered declarations and file definitions with no sample, and Rows reads placements, outcomes, and bound instrument draws — three independent reasons to change.

## Consequences

- Adding a section means adding a key to the section union, one entry to the section record, one builder under `extensions/jefferson/`, and one entry in the seam, without touching view drawing or key dispatch.
- The menu bar, section letters, key hints, column headers, and builder dispatch cannot drift out of sync at compile time.
- Every section shares one frame, wordmark, menu bar, scroll window, highlight memory, and copy confirmation while keeping full control over how its columns shrink on narrow terminals.
- Reversing this means moving layout and routing logic back into per-section branches or separate view components, which grows harder with each added section.
