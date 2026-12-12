# Plan context: compaction-variables

No plan document or Linear project holds this change. It is the second of two pieces Joel asked for together: `format-arithmetic` (`$calc(...)`, archived on this branch before this change starts) and this one. Both ship in one release from PR #34 (R6).

## The exploration this change carries forward

The brain card "Explore compaction variables" (pi-jefferson board, 2026-12-10) holds the exploration. Its findings were checked against pi 1.8.0 on 2026-12-10. Joel has since updated pi to 1.9.1 (`~/.pi/agent/install/releases/1.9.1/`), and the repository's dev dependency is `@earendil-works/pi-coding-agent` `^1.4.0` (installed 1.4.0), so every fact below needs re-checking against 1.9.1 and against the oldest version Jefferson supports.

- Automatic compaction starts when context tokens exceed the context window minus `compaction.reserveTokens` (pi's `docs/compaction.md`).
- `pi.getSettings()` returns a copy of the merged global and project settings. It holds `compaction.enabled`, `compaction.reserveTokens` (default 16384), `compaction.keepRecentTokens` (default 20000) and `compaction.modelOverrides` keyed by `provider/modelId`. The copy is raw: no default is filled and no per-model override is resolved.
- pi's own resolution, `SettingsManager.getCompactionSettings(model)` in `dist/core/settings-manager.js` (model override, then the setting, then the built-in default), was not on the extension API in 1.8.0, so Jefferson would copy that rule under a `shortcut:` comment, as it already copies four of pi's rules (repository `AGENTS.md`, "pi's rules, copied"). **Corrected, the copying half of this premise is stale:** the resolver is not on `pi` or `ctx`, but `SettingsManager` is a root export of the package and pi's loader resolves that package to the running pi, so Jefferson reaches the resolver by name instead of copying it (`michael-orientation.md` T3, T15; `research-chidi.md` Q1; council.md, Michael's ruling 6). The one rule this change copies is the trigger arithmetic, a disabled compaction has no limit and otherwise the window minus the reserve, under one `shortcut:` comment pinned to pi 1.4.0 (orientation S6, S10).
- Events: `session_before_compact` (starting, with `reason` manual, threshold or overflow), `session_compact` (finished, with the `CompactionEntry`'s `tokensBefore`, `usage`, `reason` and `willRetry`) and `session_compact_failed` (failed or aborted, with `errorMessage`). **Corrected, the field list is stale:** a `CompactionEntry` carries no `reason` and no `willRetry`; both exist only on the live events, so no variable can read a compaction's reason off the branch, and this change publishes no reason and no `willRetry` (`michael-orientation.md` T15; `research-chidi.md` Q4; the entry's own fields are `summary`, `firstKeptEntryId`, `tokensBefore`, `details`, `usage`, `fromHook` and `systemMessage`).
- Each compaction leaves a `compaction` entry on the branch with its timestamp and `tokensBefore`, so a count of compactions and the last one's size and time can be walked from the branch.
- pi 1.8.0 fired no event when settings change mid-session (for example through `/settings`), so a settings-derived reading refreshes only on events Jefferson already hears.
- At the base, Jefferson uses compaction only twice: a compaction's billed usage for the notice instrument's compaction kind, and the compaction entry as a reset point in the cache-stats walk (`data/cache-stats.ts`).

## Why a percentage is not enough on its own

A threshold's `activeAt` reads the bar's own number. A bar of `contextPercent` divides by the whole window, so with a 1,000,000-token window and a 600,000-token reserve, compaction starts with the bar near 40%, and thresholds at 70 and 90 never fire. With `format-arithmetic`, a user writes `$bar(contextTokens / compactionLimit * 100)` once Jefferson publishes the limit (R5).

## Earlier changes in this repository

- `openspec/changes/archive/*-format-arithmetic/` (archived on this branch): `$calc(...)`, calculated bars, and its `owner-rulings.md` R1–R9.
- `openspec/changes/archive/2026-12-03-session-report-variables/`: the last change that published new Jefferson variables from pi data; its design shows how a datum group, its readings, its instants and its `/jefferson` reference entries are added.
- `openspec/changes/archive/2026-11-29-shared-variables/` and `2026-12-01-number-modifiers/`: the shared variable set and the `number` a variable declares.
