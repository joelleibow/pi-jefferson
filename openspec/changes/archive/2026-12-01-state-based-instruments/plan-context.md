# Plan context: state-based-instruments

No larger plan or Linear ticket. Joel opened this change on 2026-11-30 in the worktree `/Users/joelleibow/.herdr/worktrees/pi-jefferson/state-based-instruments`, branch `state-based-instruments`, stacked on the unmerged `number-modifiers` branch at 78ce638.

## The change this one stacks on

- `openspec/changes/number-modifiers/` (in this worktree, not yet archived or merged). Its `owner-rulings.md` R4 and R13 make a Boolean "no number" and have Jefferson recognise one from the provider's field declared `"boolean"`; R15 ships `spacer`. Its `design.md` says where that Boolean recognition lives.

## Earlier changes that shaped what this touches

- `openspec/changes/archive/2026-11-29-bar-thresholds/owner-rulings.md`: thresholds pick an instrument's state from a bar's percentage.
- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md`: variables are one shared set.
- `openspec/changes/archive/2026-11-29-custom-instruments/owner-rulings.md`: user-defined instruments, `$timed`, and the `/jefferson` table layout.
- Composed formats (`formats`, the notice's kinds) are an existing way a reading picks one text among several: ADR 0012 (`docs/adr/0012-a-composed-format-is-chosen-by-a-reading.md`).

## Sibling repository

- `~/Projects/taiknr` declares `recallRunning: "boolean"` and a `recallRunning` variable whose text is `deciding` or `idle`, in `src/infra/adapters/jefferson-instruments-declaration.ts`. Joel's live configuration (`~/.pi/agent/pi-jefferson.json`) has an instrument `recallState` with format `$taiknr.recallRunning`. Ruling R2 says taiknr does not change.
