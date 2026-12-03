# Plan context: session-report-variables

No plan document or Linear project holds this change. It is one request from Joel on 2026-12-01 (see `owner-rulings.md`). The sources below are the earlier work it sits beside.

## Earlier changes in this repository

- `openspec/changes/archive/2026-12-01-turn-token-variables/owner-rulings.md`: five `$turn…Tokens` variables beside the session token totals. Quote (R1): "`$inputTokens` 22.2k, `$outputTokens` 89.3k, `$cacheReadTokens` 30M, `$cacheWriteTokens` 1.8M, `$totalTokens` 32M. All of those could have a `turn` version though." Quote (R5), on what a turn counts: "A" (the main model's response only; the session totals keep counting usage tools report).
- `openspec/changes/archive/2026-11-29-shared-variables/`: the one shared variable set every format names (`ARCHITECTURE.md`, ADR 0023).
- `openspec/changes/archive/2026-12-01-number-modifiers/`: number modifiers a format applies to a variable's `number`.
- The notice path: `extensions/jefferson/data/notice.ts` copies pi's cache-miss rule for `$notice`; its header pins pi 1.4.0 ("shortcut: copies pi 1.4.0's rule; drift in the user's global pi between pin bumps is invisible, re-check on every pin bump").

## The pi report the numbers come from

- pi 1.7.0, the version Joel runs: `/Users/joelleibow/.pi/agent/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/interactive-mode.js`, `handleSessionCommand` (about line 5800), which reads `this.session.getSessionStats()` (`dist/core/agent-session.js`) and `computeCacheWaste` (`dist/core/cache-stats.js`).
- The repository pins pi 1.4.0 in devDependencies (`node_modules/@earendil-works/pi-coding-agent`).
- Joel's screenshot of the report (2026-12-01, one session): Messages Total 67, User 7, Assistant 32, Tools "27 calls, 27 results"; Tokens Input 1,282,049, Cached 1,194,559 (93.2%), Uncached 87,490 (87,412 written to cache), Output 10,299, Total 1,292,348; Cost Total $0.882, Cache Re-billed $0.051 (10,697 tokens, 3 misses).

## Sibling repository

- `/Users/joelleibow/Projects/taiknr` publishes its own `$taiknr.*` variables to Jefferson (`docs/configuration.md`, "taiknr keeps nineteen figures current"). Joel asked on 2026-12-01 whether they overlap these numbers.
