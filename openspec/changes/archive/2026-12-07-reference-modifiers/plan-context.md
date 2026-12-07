# Plan context: reference-modifiers

Part 3 of three stacked changes (owner-rulings R4). No plan document or Linear project holds it.

## Parts 1 and 2, built on this branch's base

- Part 1, `openspec/changes/reference-overlay/`: the overlay, Variables, the frame and wordmark, the keys. Built and validated (branch `reference-overlay`, 3a0cc31). Not archived.
- Part 2, `openspec/changes/reference-instruments-and-rows/`: sections as data (one `SECTIONS` record, one builder per section, one seam), the menu bar, Instruments and Rows. Built and validated (branch `reference-instruments-and-rows`, 667a41f). Not archived. Its `michael-orientation.md` §2 ("Part 3, `m` for Modifiers") names what part 3 needs; its ADR 0034 records the sections-as-data shape this change extends.

Archive order 1, 2, 3 after Joel's live check. This change's deltas MODIFY requirements that live in parts 1 and 2's unarchived deltas, following part 1's `michael-council-rulings.md` ruling 17 (state the present shape; MODIFIED blocks carry the latest text with every scenario).

## Code

The overlay: `extensions/jefferson/reference-content.ts` (seam), `reference-variables.ts`, `reference-instruments.ts`, `reference-rows.ts` (builders), `components/reference/` (view, sections, lines). Modifiers and visuals live in `extensions/jefferson/format.ts` (part 1's orientation: `MODIFIERS` is private, `format.ts:70`) and `components/visuals/`.

## Brain note

`🤖 Knowledge/projects/pi-jefferson-notes/report-commands-as-overlays.md` in Joel's vault.
