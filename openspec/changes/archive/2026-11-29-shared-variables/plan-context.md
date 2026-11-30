# Plan context

There is no larger plan document or Linear ticket. The work is one card on the brain's pi-jefferson board: "Let users compose custom instruments from variables and visualizations" (2026-11-07).

This is **part 1 of two**. `custom-instruments` was split on 2026-11-30 by Michael's ruling
`.pi/marbleization/custom-instruments/split-plan.md`, which is the authority for what each part holds.
This part holds everything the shared set and the new provider contract force; `custom-instruments`
keeps document-defined instruments, `$timed(name, seconds)` and the notice's move to it, and
**assumes this part**.

## Base

This branch starts from `bar-thresholds` (PR #26, approved, awaiting Joel's live check and merge), not from `main`, because it changes the same code (bars, instrument options, bindings). PR #26 merges first; this branch then rebases onto `main`.

## Order

1. **`shared-variables` (this change)** runs its full cycle: rebase onto `main` after #26 archives, re-diff
   every MODIFIED block against the archived #26 text, readiness review, build, validate, Joel's live
   check, merge, docs pass, archive. It merges first.
2. **`custom-instruments` (part 2)** follows it: it rebases onto `main` after this part has archived, and
   its citations are re-derived on this part's merged code.

Joel's own `~/.pi/agent/pi-jefferson.json` needs two of its three edits at this part's live check:
`thinking`'s `$level` becomes `$thinking`, and `context`'s `[$bar] · $tokens/$window` becomes
`[$bar(contextPercent)] · $contextTokens/$contextWindow`, its four thresholds kept. `notice` keeps
`"seconds": 8` until part 2, and the three taiknr rows show placeholders (Q1(b)).

## Earlier changes this builds on

- `openspec/changes/bar-thresholds/` (PR #26): thresholds and `fill` on an instrument with a bar; a threshold compares against the bar's reading.
- `openspec/changes/archive/2026-11-25-theme-colors-as-modifiers/`: theme colours as format modifiers (ADR 0021).
- `openspec/changes/archive/2026-11-16-extensions-provide-instruments/`: providers register instruments and fields; *"Anything a Jefferson instrument can do should be open to extension authors to do, as well."*
- ADR 0010 (variable forms), ADR 0012 (a composed format chosen by a reading), ADR 0015 (users read "row" and "instrument").

## Neighbouring card

- "Show pi's spinner while a provider reports work" (`$working|spinner`).
