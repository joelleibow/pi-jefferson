# Plan context: turn-token-variables

No larger plan or Linear ticket: Joel opened this change in conversation on 2026-12-01, right after `number-modifiers` shipped as 0.19.0 (PR #29).

## Earlier changes that shaped this

- `openspec/changes/archive/2026-11-03-session-data-store/owner-rulings.md` built the store the session totals read, and its turn-boundary rule.
- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md` made variables one shared set, one file per datum group under `components/variables/`.
- `openspec/changes/archive/2026-12-01-number-modifiers/owner-rulings.md` added number modifiers that format a variable's `number`, so the turn variables should carry one.

## Sibling repository

- `~/Projects/taiknr` trims requests before they go out and never writes usage (R3). It already shows a per-turn figure, `tokensHeldBackTurn`, under the same meaning of turn (R2). taiknr does not change. R5: a turn counts the main model's response only.
