# Research (Chidi, platform): pi's `/session` numbers, pi 1.4.0 vs 1.7.0

Paths: **A** = `/Users/joelleibow/.pi/agent/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent` (1.7.0); **B** = `/Users/joelleibow/Projects/pi-jefferson/node_modules/@earendil-works/pi-coding-agent` (1.4.0, `package.json` version verified for both). Line numbers are in `dist/…` and cited as `file:line (A / B)`. Read-only research; nothing edited except this report.

## Headline

- `dist/core/cache-stats.js` is **byte-identical** in 1.4.0 and 1.7.0 (`diff` empty). `handleSessionCommand`'s body and `getSessionStats()`'s body are also identical in both (only line numbers move). The `/session` report exists in 1.4.0 with the same Messages / Tokens / Cache Warming / Cost layout.
- Everything is computed over **the whole session file (`getEntries()`), not the current branch**.
- `computeCacheWaste` is **not exported** from the package entry point, and `getSessionStats()` is **not on the extension API**. An extension gets the raw entries (`ctx.sessionManager.getEntries()`), the same input pi uses, and `ctx.modelRegistry.find(provider, id)`, which is the same lookup pi's `models.getModel` does.

## Q1. Message counts: `getSessionStats()`

`core/agent-session.js:3560-3614` (A) / `3445-3499` (B). `handleSessionCommand` is `modes/interactive/interactive-mode.js:5800` (A) / `5560` (B); it calls `this.session.getSessionStats()` at `:5801 / :5561`.

- Input: `this.sessionManager.getEntries()` (`:3567 / :3452`). `SessionManager.getEntries()` is `this.fileEntries.filter(e => e.type !== "session")` (`core/session-manager.js:1132 / 1107`): **every entry in the session file, all branches**, header excluded. It does not use `getBranch()`.
- `totalMessages`: incremented for every entry with `entry.type === "message"` (`:3574-3576 / :3459-3461`), regardless of role. So Total includes user, assistant, toolResult, and any other role stored as a `message` entry (e.g. `bashExecution`, recorded through `sessionManager.appendMessage` in `recordBashResult`, `agent-session.js:3293-3312` A; that persistence path is inferred from the call, not run).
- `userMessages`: `message.role === "user"`.
- `toolResults`: `message.role === "toolResult"`.
- `assistantMessages`: `message.role === "assistant"` (any `stopReason`, aborted/error included).
- `toolCalls`: for each assistant message whose `content` is an array, the number of blocks with `type === "toolCall"` (`:3590-3592 / :3475-3477`).
- Not counted as messages (they are not `type: "message"` entries): `usage` entries, `compaction`, `branch_summary`, `custom`, `custom_message`, `model_change`, `thinking_level_change`, labels, session info. So Total ≠ User + Assistant + toolResults when other roles exist. In Joel's screenshot 67 = 7 + 32 + 27 + 1, so one further `message` entry (some other role) is in the Total; this is arithmetic from the screenshot, not verified in the session file.
- Usage entries do not touch the message counts (the `usage` / compaction / branch_summary branch at `:3568-3573 / :3453-3458` runs before the `continue` at `:3574 / :3459`, and only feeds token totals).

## Q2. Tokens section

Report code `interactive-mode.js:5826-5841 (A)` / `5586-5601 (B)` (identical text).

Totals come from `getSessionStats().tokens`, which sums `usageTotals` (`usage-totals.js:1-16`, A and B, same) over:
- every `usage` entry (`entry.usage`, any `kind`, e.g. `cache_warm`) (`:3568-3569`);
- every `compaction` or `branch_summary` entry that has `usage` (`:3571-3573`);
- every `toolResult` message that has `message.usage` (`:3581-3585`);
- every assistant message's `usage` (`:3593`), whatever its stop reason.

Each addition adds `input`, `output`, `cacheRead`, `cacheWrite` and `cost.total`.

Displayed values:
- `promptTokens = input + cacheRead + cacheWrite` (`:5833`/`5592`). **Input** line = `promptTokens` (not the raw `input` sum).
- The Cached/Uncached sub-lines appear only if `promptTokens > 0 && (cacheRead > 0 || cacheWrite > 0)`.
- **Cached** = `cacheRead`; percentage = `(cacheRead / promptTokens * 100).toFixed(1)` + `%`.
- **Uncached** = `input + cacheWrite`; "(N written to cache)" shown only when `cacheWrite > 0`, N = `cacheWrite`.
- **Output** = `tokens.output`.
- **Total** = `tokens.total = input + output + cacheRead + cacheWrite` (`:3609 / :3494`). That is why the screenshot's Total (1,292,348) = Input 1,282,049 + Output 10,299.
- Check on the screenshot: 1,194,559 / 1,282,049 = 93.2%; Uncached 87,490 = 1,282,049 − 1,194,559.

Note: `getSessionStats()` here does include usage from tools (toolResult usage), compaction, branch summary, and `usage` entries, so it matches the "session totals" Jefferson already has; the turn-token change's R5 distinction (turn = main model only) does not apply to this report.

## Q3. `computeCacheWaste`

`core/cache-stats.js` (identical A and B). Called from `handleSessionCommand` at `:5804 / :5564` with `(this.sessionManager.getEntries(), this.session.modelRuntime)`.

`scan(entries, models)` (`:54-89`) walks entries in file order (whole file, all branches interleaved), keeping one `prev` request:
- `compaction` or `branch_summary` entry: `prev = undefined`, continue (`:59-65`). Model switches are explicitly *not* a reset (comment `:60-62`; `modelChanged` is only informational).
- `usage` entry with `kind === "cache_warm"`: if its prompt (`input+cacheRead+cacheWrite`) > 0, `prev` becomes that request with `reportedCache: true`, timestamp `Date.parse(entry.timestamp)` (`:66-76`). It is never itself evaluated as a miss. Other `usage` kinds are ignored.
- `message` entry with `role === "assistant"`: `detectMiss(prev, message, models)`; if a miss, add to totals; then `prev = asPreviousRequest(message, prev?.reportedCache ?? false) ?? prev` (`:77-86`). **No check of `stopReason`**: aborted and errored assistant messages are evaluated like any other; they only drop out if their prompt is 0 (then `asPreviousRequest` returns undefined and `prev` is kept).
- Other message roles (user, toolResult) are skipped; toolResult usage never becomes `prev`.

`detectMiss` (`:14-41`):
1. `promptTokens = input + cacheRead + cacheWrite`.
2. Returns nothing if: no `prev` (first turn, or after compaction/branch summary); `promptTokens <= 0`; or the message has zero cache read+write **and** no cache activity was ever reported earlier in the chain (`prev.reportedCache` false) (`:20`). A zero-cache turn after cache activity counts as a total miss.
3. `missedTokens = min(prev.promptTokens, promptTokens) − usage.cacheRead` (`:23`).
4. Returns nothing if `missedTokens <= 1024` (`NOISE_FLOOR_TOKENS`, `:7`, `:24`).
5. Price (`:30-37`): `paidPerToken = (cost.input + cost.cacheWrite) / (input + cacheWrite)` from **that message's own `usage.cost`** (0 if no paid tokens). `readPerToken = cost.cacheRead / cacheRead` from the same message if `cacheRead > 0`; **only when `cacheRead == 0`** does it fall back to the model registry: `models.getModel(message.provider, message.model)?.cost.cacheRead / 1_000_000` (`:32-34`), 0 if the model is unknown. `missedCost = missedTokens * max(0, paidPerToken − readPerToken)`. So cost is the difference between the paid rate (input/cache-write, incl. write premium) and the cache-read rate, on the model of the message that paid; not the previous model's price and not the cache-read price alone.
6. Also returns `idleMs = max(0, message.timestamp − prev.timestamp)` and `modelChanged` (provider/model key differs from `prev.modelKey`); neither affects counting.

Totals: `{ missedTokens, missedCost, missCount }` = sum of the above and the count of misses (`:56, :80-82`, `computeCacheWaste` `:94-96`).

Does it equal the report's figures? Yes: `Cache Re-billed` shows `missedCost` (3 decimals), `missedTokens.toLocaleString()` and `missCount` ("1 miss" / "N misses") (`interactive-mode.js:5860-5866 (A)` / `5619-5626 (B)`). Display rules that matter: the whole Cost section appears only if `stats.cost > 0 || missedTokens > 0`; the Cache Re-billed line appears only if `missedTokens > 0`; the dollar part is omitted when `missedCost < 0.0001` (then only "tokens, misses" shows). Screenshot: $0.051, 10,697 tokens, 3 misses.

Public export: **no**. `dist/index.js` has no `cache-stats` (or any "cache") export in either version; `package.json` `exports` allows only `.` and `./rpc-entry` (both versions), so `…/dist/core/cache-stats.js` cannot be imported by package specifier. Present in 1.4.0: yes, same file, same exports (`CACHE_TTL_MS`, `computeCacheWaste`, `collectCacheMisses`, `detectCacheMiss`).

## Q4. `computeCacheWaste` vs the per-response notice rule

Both use the same function: `maybeShowCacheMissNotice` calls `detectCacheMiss(this.sessionManager.getEntries(), message, this.session.modelRuntime)` (`interactive-mode.js:3584 (A)` / `3362 (B)`), which is `detectMiss(scan(entries).prev, message)` (`cache-stats.js:109-111`). So the **detection** (what is a miss, noise floor 1024, reset rules, pricing) is identical. Differences are only in gating around it:

| | Report (`computeCacheWaste`) | Transcript notice |
|---|---|---|
| Noise floor | `> 1024` tokens | same (shared `detectMiss`) |
| Display gate | none; every counted miss adds | `addCacheMissNotice` returns unless `missedTokens >= 20_000 \|\| missedCost >= 0.1` (`:3589 (A)` / `3367 (B)`) |
| Aborted/error | counted if prompt > 0 | not shown: the call sits in the `else` of the `stopReason === "aborted" \|\| "error"` branch (`:3054-3074 (A)` / `2846-2866 (B)`); but a rebuild (`renderSessionItems`, `collectCacheMisses`, `:3409 / :3197`) is not gated by stop reason, so a resumed transcript can show one |
| Settings switch | none | A: `settingsManager.getNotices().cacheMisses` (`:3581`, and `:3408`); B: `getShowCacheMissNotices()` (`:3359`, `:3196`). 1.7.0 migrates the old `showCacheMissNotices` key into `notices.cacheMisses` (`settings-manager.js:292-304`) |

Consequence: the report's miss count is at least the number of notices shown; small misses (above 1,024 tokens, but under 20,000 tokens and $0.10) are in the report and never in the transcript.

Jefferson's `extensions/jefferson/data/notice.ts` copies `detectMiss`/`previousRequest` faithfully (its `detectMiss` matches `cache-stats.js:14-41` line for line, with the registry fallback passed in as `readCachePerToken`), **but** `missNotice` (`notice.ts`, "if (message.stopReason === "aborted" || ...) return undefined") skips aborted/error messages, and it computes only the *latest* message's miss (`previousRequest(entries)` runs to the end of the entries, then evaluates one message). It has no accumulator over the whole session. Its comment pins "pi 1.4.0"; `cache-stats.js` is unchanged in 1.7.0, so the copy is not stale for this rule (the 1.7.0 difference is the settings key, which Jefferson does not read).

## Q5. Availability through the extension API

Documented/typed extension surface (A `docs/extensions.md:1205-1210`; `ReadonlySessionManager` in `core/session-manager.d.ts:178`, identical in B):
- `ctx.sessionManager` is `ReadonlySessionManager` = `getCwd, getSessionDir, getSessionId, getSessionFile, getLeafId, getLeafEntry, getEntry, getLabel, getBranch, buildContextEntries, buildSessionProjection, getHeader, getEntries, getTree, getSessionName`. **`getEntries()` is available** (whole file, same as pi uses), plus `getBranch()`.
- The type docs for `ExtensionContext` say token stats are computed from `ctx.sessionManager.getEntries()` (`core/extensions/types.d.ts:125 (A)` / `109 (B)`): pi itself points extensions at entries rather than at `getSessionStats()`.
- `getSessionStats()` lives on `AgentSession` and `cacheWarmingStatus` too; neither is in `ReadonlySessionManager`, `docs/extensions.md` or `extensions/types.d.ts` (grep for `getSessionStats` / `computeCacheWaste` in the docs and extension typings: no hits in either version).
- `computeCacheWaste` / `detectCacheMiss` / `collectCacheMisses`: not exported (Q3).
- The price lookup is available: `ctx.modelRegistry` (`ModelRegistry`, `types.d.ts:250 (A)` / `225 (B)`) has `find(provider, modelId)`, implemented as `this.runtime.getModel(provider, modelId)` (A `core/model-registry.js:24-26`); this is the same call pi's `models.getModel` makes. In B the `find` signature is the same (`model-registry.d.ts:29`). `modelRuntime` itself is not on the extension context.
- Entry shapes an extension can read: `SessionEntry` union incl. `UsageEntry` `{type:"usage", kind, provider, model, usage}` (`session-manager.d.ts:36-45`, `:128`); `usage` entries documented in `docs/session-format.md:115-121`; `SessionEntry` is a public type (already used by `notice.ts`).
- Events: the numbers are not delivered by any event; `message_end` fires before persistence (comment in `maybeShowCacheMissNotice`, `:3583 / :3361`) so entries don't yet contain the finished message.

So Q5 answer: no pre-computed number is available; raw inputs for all of them are (`getEntries()`, `modelRegistry.find`). Any variable needs its own scan over `getEntries()`, reproducing the rules above (this is a fact about the API, not a design recommendation).

## Q6. 1.4.0 vs 1.7.0 differences that matter

Identical for this change: `cache-stats.js`; the body of `handleSessionCommand` (the Messages/Tokens/Cost text and gates); `getSessionStats()`; `addUsageToTotals`; `ReadonlySessionManager` members; `SessionManager.getEntries()`; `ModelRegistry.find`; `UsageEntry`/entry union for the cases used here.

Differences found:
1. **Notice setting**: 1.4.0 `settingsManager.getShowCacheMissNotices()` (`settings-manager.js:737`, B); 1.7.0 `getNotices().cacheMisses` with migration of the old key (`:1151`, `:292-304`, A). Affects only whether the transcript notice shows, not the report.
2. **Usage type**: `usage-totals.js` `combineUsage` in 1.7.0 also carries `imageOutput` and `cost.totalFromProvider` (diff of the two files). `addUsageToTotals` (the function `getSessionStats` uses) is unchanged, so totals are unaffected; image output tokens are not part of Input/Output/Total in either version.
3. 1.7.0 `interactive-mode.js` and `agent-session.js` shift line numbers (about +240 and +115 lines); `interactive-mode.js` differs by ~946 diff lines overall, none in the sections cited above beyond the settings key.
4. Package entry points: unchanged (`exports` `.` and `./rpc-entry` in both); cache-stats still unexported in both.

## Gaps and cautions

- The extra non-user/assistant/toolResult `message` entry in Total (screenshot 67 vs 7+32+27=66) is arithmetic from the screenshot; the session file was not opened. Likely a `bashExecution`, but not confirmed.
- Whole-file vs branch: the report counts every branch in the file. After a `/tree` navigation or fork-in-place, the report's counts and Cache Re-billed include entries off the current branch. An extension reading `getBranch()` would not match; `getEntries()` would. `scan` also walks branches interleaved in file order, so `prev` can come from a different branch, which pi accepts.
- Rebuilt/resumed sessions: the report is recomputed from the file each time, so it is stable across resume. Cache misses themselves are never persisted (comment `interactive-mode.js:3406 (A)` / `3194 (B)`).
- Timestamps: assistant messages use `message.timestamp` (ms epoch, set by pi-ai); `cache_warm` uses `Date.parse(entry.timestamp)`. Only used for `idleMs`, which does not affect the report numbers.
- Not examined: `cacheWarmingStatus` content (ruled out by R2), `getUsageCostBreakdown` per-model lines, and the docs for pi-ai `Usage` beyond fields used. The `taiknr` sibling repository was not in this brief's scope.
- No Context7 / web lookup was used: the question is about installed code, so the installed `dist/` and `docs/` are the authoritative sources.
