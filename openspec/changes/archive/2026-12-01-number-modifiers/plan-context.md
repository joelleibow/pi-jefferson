# Plan context: number-modifiers

No larger plan or Linear ticket: Joel opened this change from an Explore conversation on 2026-11-29. It extends the format language that earlier changes in this repository built.

## Earlier changes that shaped the format language

- `openspec/changes/archive/2026-11-06-variable-modifiers/owner-rulings.md` introduced `|` modifiers on variables.
- `openspec/changes/archive/2026-11-25-theme-colors-as-modifiers/owner-rulings.md` let a `|` name a theme foreground colour, and set the lookup order for a name after `|`.
- `openspec/changes/archive/2026-11-29-bar-thresholds/owner-rulings.md` added thresholds over a variable's number.
- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md` made variables one shared set and gave `$bar(name)` its number.
- `openspec/changes/archive/2026-11-29-custom-instruments/owner-rulings.md` added user-defined instruments and `$timed(name, seconds)`.

## Sibling repository

- `~/Projects/taiknr` provides variables to Jefferson through `src/infra/adapters/jefferson-instruments-declaration.ts`. Joel's examples name its variables `$taiknr.contextTokens`, `$taiknr.rewriteDollars` and `$taiknr.recallRunning`. Ruling R8 says no provider changes for `percent`; whether taiknr changes for R4 is an open question for Joel.
