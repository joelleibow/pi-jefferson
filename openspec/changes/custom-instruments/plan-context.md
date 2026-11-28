# Plan context

There is no larger plan document or Linear ticket. The work is one card on the brain's pi-jefferson board: "Let users compose custom instruments from variables and visualizations" (2026-11-07).

## Base

This branch starts from `bar-thresholds` (PR #26, approved, awaiting Joel's live check and merge), not from `main`, because it changes the same code (bars, instrument options, bindings). PR #26 merges first; this branch then rebases onto `main`.

## Earlier changes this builds on

- `openspec/changes/bar-thresholds/` (PR #26): thresholds and `fill` on an instrument with a bar; a threshold compares against the bar's reading.
- `openspec/changes/archive/2026-11-25-theme-colors-as-modifiers/`: theme colours as format modifiers (ADR 0021).
- `openspec/changes/archive/2026-11-16-extensions-provide-instruments/`: providers register instruments and fields; *"Anything a Jefferson instrument can do should be open to extension authors to do, as well."*
- ADR 0010 (variable forms), ADR 0012 (a composed format chosen by a reading), ADR 0015 (users read "row" and "instrument").

## Neighbouring card

- "Show pi's spinner while a provider reports work" (`$working|spinner`).
