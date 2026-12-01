# Research (Chidi): pi turn, usage and session lifecycle for `turn-token-variables`

Read-only research; nothing but this report was written. Versions compared:

- **1.4.0** = `/Users/joelleibow/Projects/pi-jefferson/node_modules/@earendil-works/pi-coding-agent` (pins `pi-agent-core`/`pi-ai` 1.4.0 under `node_modules/.pnpm/@earendil-works+pi-agent-core@1.4.0…`, `…pi-ai@1.4.0…`).
- **1.7.0** = `/Users/joelleibow/.pi/agent/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent` (with sibling `pi-agent-core`, `pi-ai` 1.7.0).

Paths below are relative to each package's `dist/`. Line numbers are 1.7.0 unless stated; where 1.4.0 differs, both are given. `AL` = `pi-agent-core/dist/agent-loop.js`, `AS` = `pi-coding-agent/dist/core/agent-session.js`.

## 1. What a turn is, and the events

**Definition.** Pi's docs: "Fired for each turn (one LLM response + tool calls)" (`docs/extensions.md` "turn_start / turn_end", 1.7.0 line 716). The lifecycle diagram: `turn_start → model request → (tool calls?) → turn_end`, then another turn or `agent_end` (1.7.0 docs, Lifecycle Overview; 1.4.0 docs lines 84-87 have the same diagram).

**Emission points (pi-agent-core, identical in 1.4.0 and 1.7.0 except §6):**

- `runAgentLoop` (`AL` 55-60): `agent_start`, `turn_start`, then `message_start`/`message_end` for each initial prompt message (the user prompt), then `runLoop`.
- `runAgentLoopContinue` (`AL` 73-74): `agent_start`, `turn_start`, then `runLoop`.
- `runLoop` (`AL` 84-213). Inner loop, per iteration:
  1. From the second iteration on (`lastCompletedTurn` set): `prepareNextTurn` (this is where threshold compaction runs, see §5), then `turn_start` (`AL` 97-119).
  2. Steering/follow-up user messages and prepared messages: `message_start`/`message_end` (`AL` 121-126). These fall **inside** the new turn, after `turn_start`.
  3. `streamAssistantResponse` (`AL` 146 → 265-340) emits assistant `message_start`, `message_update`…, `message_end` exactly once.
  4. Aborted/errored: `finishTurn`, then `turn_end` (`toolResults: []`), then `agent_end`, return (`AL` 148-158).
  5. Otherwise tool calls run (`AL` 161-177; each tool result emits `message_start`/`message_end`, `AL` 673), then `finishTurn`, then `turn_end` with `message` and `toolResults` (`AL` 178-185). Then `agent_end` if `finishTurn` says end, else loop (`AL` 186-193).
  6. After the loop, `agent_end` (`AL` 212) with all `newMessages`.
- A "context-only continuation" (`AL` 190, 205-208, `explicitContinuation`) loops again and still goes through `turn_start` and `streamAssistantResponse`, so it too has one assistant message.

**Payloads at the extension layer** (`core/extensions/types.d.ts`, same in both versions for these events; `AS` 962-1010 in 1.7.0, 899-~960 in 1.4.0 do the mapping):

- `agent_start`: `{ type }` (`types.d.ts` 744). Resets `_turnIndex = 0` (`AS` 963).
- `turn_start`: `{ type, turnIndex, timestamp }` (`types.d.ts` 822-826; emitted `AS` 969-976). No usage.
- `message_end`: `{ type, message: AgentMessage }` (`types.d.ts` 848). Fires for user, assistant, toolResult and custom messages; filter on `message.role === "assistant"` (`docs/extensions.md` 756). Handlers may return `{ message }` to replace the finalised message (same role); `AS` 997-1012 replaces it in place. So a later `message_end` handler, and persistence, see the replaced usage (the docs' own example rewrites `usage.cost.total`).
- `turn_end`: `{ type, turnIndex, message, toolResults, messageEntryId, toolResultEntryIds, outcome, entries, continue, context }` (`types.d.ts` 828-835 plus `BoundaryState`). It is an actionable boundary dispatched through `emitBoundary` (`AS` 550-580), and is dispatched from `agent.finishTurn` (`AS` 582-592, 1.7.0), i.e. **before** agent-core emits its own `turn_end`; `_turnIndex++` happens after (`AS` 977-981). The docs say it "runs after the assistant and tool-result messages have been persisted" (`docs/extensions.md` 746). `outcome` is `"completed" | "aborted" | "error"` derived from `message.stopReason` (`AS` 547-548).
- `agent_end`: `{ type, messages }` (`types.d.ts` 748). Docs: not a final-idle signal; retry, recovery, compaction retry or queued messages can start another run, so use `agent_settled` for "settled" (`docs/extensions.md` 336, 665).

**Order within one turn (as extensions see it):**
`turn_start` → (user/steering `message_start`/`message_end`, first turn only for the prompt) → assistant `message_start` → `message_update`* → assistant `message_end` → per tool `tool_execution_start`/`…_end` and toolResult `message_start`/`message_end` → `turn_end`. Session persistence of each message happens in `AS` 801-834 **after** extension dispatch at `message_end` (`AS` 799-816), so inside an extension `message_end` handler the message is not yet in `sessionManager.getEntries()`; by `turn_end` it is.

**Exactly one assistant message per turn?** Yes by construction in agent-core: each loop iteration makes one `streamAssistantResponse` call and one `turn_end` (`AL` 146, 185). `turn_end.message` is typed `AgentMessage`, and extensions should check `role === "assistant"`. Exceptions to note:

- Failure path outside the loop. `Agent.handleRunFailure` (`pi-agent-core/dist/agent.js` 366-384; identical in both versions) synthesises an assistant message with `usage: EMPTY_USAGE` (all zeros, `agent.js` 10-17), `stopReason: "aborted"|"error"`, and emits `message_start`, `message_end`, `turn_end`, `agent_end` without a preceding `turn_start`. A consumer that resets on `turn_start` therefore must tolerate a `turn_end`/`message_end` with no matching `turn_start`.
- `turn_end` handler gate: `AS` 550-559 only dispatches to extension `turn_end` handlers when the persisted entry id for the assistant message resolves; otherwise it calls `emitError` ("could not resolve the persisted assistant entry ID") and returns, and no handler runs.
- Nothing in the loop emits a second assistant message within one `turn_start`/`turn_end` pair, even for `stopReason: "length"` (tool calls are failed, not retried, `AL` 165-170). Retries after errors are new runs (`agent_start` again; `_turnIndex` resets to 0).

## 2. Where usage lives and when it is final

**Location.** `AssistantMessage.usage: Usage` (`pi-ai/dist/types.d.ts` 1.7.0 line 408; 1.4.0 line 381). On `message_end` the extension gets the finalised message; `turn_end.message` is the same object (`_replaceMessageInPlace` keeps them in sync, `AS` 946-960).

**Fields** (`Usage`, 1.7.0 `types.d.ts` 299-332; 1.4.0 285-306): `input`, `output`, `cacheRead`, `cacheWrite`, optional `cacheWrite1h` (subset of `cacheWrite`, Anthropic only), optional `reasoning` (subset of `output`), `totalTokens`, `cost { input, output, cacheRead, cacheWrite, total }`. 1.7.0 adds optional `imageOutput` (subset of `output`) and `cost.totalFromProvider?`.

**Streaming vs final.**
- `message_start` carries the provider's initial partial; `message_update` carries `{...partialMessage}` snapshots (`AL` 292, 306-310). The partial's `usage` starts at zeros (e.g. `anthropic-messages.js` 479, `openai-completions.js` 93) and fills in as the stream progresses (Anthropic: set from `message_start` event usage, `anthropic-messages.js` 601-610, then updated from `message_delta`, 760-775, with the explicit comment "ensures we have input token counts even if the stream is aborted early"). So partial usage is **not** final.
- The final message comes from `response.result()` on `done`/`error` (`AL` 314-326) and is emitted as `message_end`. That is the first point the usage is final, and the same object is persisted (`AS` 801-806) and read by footer and `/session` (§3).
- Each provider fills usage differently; `totalTokens` is provider-dependent (below).

**Aborted / errored responses.**
- Provider stream catch sets `stopReason = signal.aborted ? "aborted" : "error"` and pushes the in-progress `output` (`anthropic-messages.js` 810-813). The usage is whatever had accumulated, so it may be non-zero (Anthropic early input counts) or zero (nothing arrived).
- If the error is thrown out of the whole loop rather than the stream, `handleRunFailure` uses `EMPTY_USAGE` (zeros).
- Aborted/errored turns are still persisted as assistant message entries and so still count in pi's footer totals (footer loop adds every assistant entry's usage regardless of `stopReason`, `components/footer.js` 103-104). By contrast, `getContextUsage` skips aborted/error assistants (`AS` 3514-3517). The turn's `turn_end` carries `toolResults: []` and `outcome` "aborted"/"error" (`AL` 148-158).

**`totalTokens` is not guaranteed to equal the four-way sum.** Providers set it differently:
- Anthropic: computed as input+output+cacheRead+cacheWrite (`anthropic-messages.js` 607-609, 771-773).
- OpenAI Completions: same sum (`openai-completions.js` 1149).
- Google (`google-generative-ai.js` 179, `google-vertex.js` 181): `usageMetadata.totalTokenCount || 0`, the provider's own number.
- OpenAI Responses: `response.usage.total_tokens || 0` (`openai-responses-shared.js` 530). Bedrock: `event.usage.totalTokens || input+output` (`bedrock-converse-stream.js` 583), which excludes cache tokens.
- Several providers initialise to 0 and some, e.g. `mistral-conversations.js`, compute conditionally.
- `pi-ai/dist/utils/estimate.js` line 5 itself falls back: `usage.totalTokens || input+output+cacheRead+cacheWrite`.

## 3. How pi's footer and `/session` compute their totals

Both walk **all** session entries (`sessionManager.getEntries()`, every branch of the tree, not only the current branch, and including pre-compaction history), summing with `addUsageToTotals` (`core/usage-totals.js` 11-17: adds `input`, `output`, `cacheRead`, `cacheWrite`, `cost.total`; it does **not** use `usage.totalTokens`). Same code in 1.4.0 and 1.7.0 (footer lines 81-130 diff-identical; `usage-totals.js` only gains `imageOutput`/`totalFromProvider` in 1.7.0 `combineUsage`).

**Footer** (`modes/interactive/components/footer.js` 81-130, render 131-161): sums, per entry:
1. `entry.type === "usage"` → `entry.usage` (e.g. `cache_warm` entries written by `core/cache-warmer.js` 188, which also exist in 1.4.0),
2. `message` with role `assistant` → `message.usage` (any stopReason),
3. `message` with role `toolResult` that has `usage` → that usage (nested `ctx.executeTool()` usage, `AS` 777-787 in 1.7.0),
4. `branch_summary` / `compaction` entries with `usage`.
Display: `↑input`, `↓output`, `R cacheRead`, `W cacheWrite` (each only if non-zero), cache-hit rate from the **latest** assistant entry, cost, context %. Cached by (session, leafId, entryCount, limitsModel) so it recomputes only when an entry is appended (footer.js 76-95).

**`/session`** (`interactive-mode.js` `handleSessionCommand`: 1.4.0 line 5561; 1.7.0 line 5801; text identical) uses `AgentSession.getSessionStats()` (`AS` 3445 in 1.4.0, 3560 in 1.7.0), which sums the same four sources. `tokens.total = input + output + cacheRead + cacheWrite` (`AS` 3494 in 1.4.0; 3609 in 1.7.0). The `/session` screen labels differently from the footer: its "Input:" is `input + cacheRead + cacheWrite` (full prompt volume), "Output:" is `output`, "Total:" is `stats.tokens.total` (`interactive-mode.js` 5593-5617 / 1.7.0 5801+32-41). So `/session`'s "Input" ≠ the footer's `↑`.

**Answer to "is `totalTokens` input+output+cacheRead+cacheWrite?"** Pi's own aggregates (`/session` `tokens.total`) compute it as that four-way sum; they ignore `usage.totalTokens`. Jefferson's existing `$totalTokens` does the same sum (`extensions/jefferson/components/variables/tokens.ts` 26-28), and its session totals loop mirrors pi's four sources (`extensions/jefferson/data/session-data-store.ts` 76-90: `usage` entries, assistant messages, toolResult usage, compaction/branch-summary usage). A turn-level total that reads `message.usage.totalTokens` would be provider-dependent and could disagree with the footer-style sum (Google, OpenAI Responses, Bedrock).

**Relation to R3 ("main model only").** Pi's and Jefferson's session totals are not main-model-only: they include `usage` entries (cache-warm side calls), nested tool usage on toolResult messages, and compaction/branch-summary usage. Usage on `message_end`/`turn_end` for the assistant is main-model only, but a per-turn figure that must "count the same thing its session total counts" has no per-turn analogue for entries that are not part of that turn's assistant message (a toolResult's nested usage belongs to the turn's tool calls; `usage` entries (cache warm) and compaction usage belong to no turn). Flagged for the designer; I did not decide it.

## 4. "The current turn" between turns

- `turn_start` carries no usage; the assistant `message_start` carries a zero-usage partial (§2). So from `turn_start` until the assistant `message_end` there is no final usage for the new turn. Streaming `message_update` snapshots carry partial usage that may be partly filled (Anthropic) or zero.
- After the assistant `message_end`, final usage exists, while tool calls then run (tool_execution_*, toolResult messages) and `turn_end` has not yet fired. This is the "tool calls running" moment: usage is known and final, the turn is still open. Toolresult messages can carry their own `usage` from nested calls (1.7.0 `AS` 777-787); that appears on toolResult `message_end`/persisted entries, not on the assistant message.
- Next turn: `turn_end` (turn N), then (possibly) `prepareNextTurn` incl. threshold compaction (can take long, no turn open), then `turn_start` (turn N+1), then user/steering messages, then request. Between `turn_end` and the next `turn_start` and after the final `turn_end`/`agent_end`, the last turn's final usage is still what was reported; nothing in pi clears it.
- **Pi's own UI shows no per-turn figure.** The footer shows only session totals (plus the latest assistant's cache-hit rate), refreshed when an entry is appended (footer.js 76-95), i.e. after the assistant `message_end` is persisted (`AS` 801-806). During streaming and tool calls, footer totals include the finished assistant message but not the partial one. Context % uses the last non-aborted/non-error assistant usage after the latest compaction, and shows `?` after compaction until the next response (`AS` 3507-3520; footer.js 116-118, 136). `/session` shows only session totals. I found no display of a latest-turn token count in `assistant-message.js` (no `usage` reference) or in the footer.
- Before the first turn of a session (startup, `/new`, `/resume`, `/fork`), no usage exists for a "current turn".

## 5. Lifecycle events that should reset a turn figure

Docs: `docs/extensions.md` 1.7.0 lines 370-410 (lifecycle tables); behaviour verified in code.

| Action | Events (in order) | Notes |
|---|---|---|
| `/new`, `/resume` | `session_before_switch` (cancellable; `reason: "new"|"resume"`, `targetSessionFile`) → `session.abort()` then `session_shutdown` (`reason: "new"|"resume"`, `targetSessionFile`) → extensions reloaded/rebound → `session_start` (`reason: "new"|"resume"`, `previousSessionFile`). `agent-session-runtime.js` 1.7.0 121-134 (`teardownCurrent`), 160, 184; 1.4.0 `…` 141, 165. | If a response is running, `teardownCurrent` first aborts and "settles" it so the aborted turn persists to the **old** session (`agent-session-runtime.js` 121-123), so the old extension instance sees an aborted `message_end`/`turn_end`/`agent_end` before `session_shutdown`. A new extension instance means in-memory state is rebuilt; module-level state may or may not survive depending on how Jiti loads. |
| `/fork`, `/clone` | `session_before_fork` (cancellable; `entryId`, `position`) → `session_shutdown` (`reason: "fork"`) → `session_start` (`reason: "fork"`, `previousSessionFile`). `agent-session-runtime.js` 1.7.0 230, 248, 265; 1.4.0 211, 229, 246. | Same replacement path as above. |
| `/tree` navigation | `session_before_tree` (cancellable; `preparation`, `signal`) → `session_tree` (`newLeafId`, `oldLeafId`, `summaryEntry?`, `fromExtension?`). `AS` 1.7.0 3517-3524; 1.4.0 3406-3412. | Same runtime/extension instance; **no** `session_shutdown`/`session_start`. May append a `branch_summary` entry with usage. Entry set is unchanged (totals count all branches), but "the current turn" after navigation is no longer the last turn on the visible branch. |
| Compaction (manual `/compact`, threshold, overflow) | `session_before_compact` (`reason: "manual"|"threshold"|"overflow"`, `willRetry`, cancellable) → `session_compact` (`compactionEntry`, `fromExtension`, `reason`, `willRetry`) or `session_compact_failed`. `AS` 1.7.0 2358-2410 (manual), 2648-2699 (auto); 1.4.0 2253-2305, 2543-2594. | Threshold compaction runs inside `prepareNextTurn` (`AS` 540-545, "Threshold compaction runs before a naturally required next turn", docs 370), i.e. between `turn_end` and the next `turn_start`; for overflow, the failed turn ends `error`, then compaction, then a retry which is a **new run** (`agent_start`, `_turnIndex` 0). Compaction entries may carry `usage` that counts in session totals but belongs to no turn. Manual `/compact` happens while idle, with no turn events. |
| Reload (`/reload`, `ctx.reload()`) | `session_shutdown` (`reason: "reload"`) → resources reload → `session_start` (`reason: "reload"`) then `resources_discover` (`reason: "reload"`). `AS` 1.7.0 3113, 3137, 3139; 1.4.0 3001, 3028, 3030. | Same session, new extension runtime. Docs: code after `await ctx.reload()` still belongs to the old runtime and must not reuse session-bound state (`docs/extensions.md` lifecycle section). |
| Startup | `session_start` (`reason: "startup"`) (`AS` 2786). | |
| Model switch | `model_select`; does not change turns. | Not a session lifecycle event, but the next turn's usage is for the new model. |
| New agent run | `agent_start` resets `_turnIndex` to 0 (`AS` 963). | Retries and queued follow-ups start new runs; `turnIndex` is per run, not per session, so it is not a unique key. |

`session_start.reason` is `"startup" | "reload" | "new" | "resume" | "fork"` (`types.d.ts` 575-581). `session_shutdown.reason` is `"quit" | "reload" | "new" | "resume" | "fork"` (637-642). Neither fires for `/tree` or compaction.

## 6. Differences between 1.4.0 and 1.7.0 relevant here

- **Event set, order and payloads for turn/message/agent/session events: no differences.** `core/extensions/types.d.ts` diffs show only UI/keybinding/markdown-transformer/`after_provider_response` description changes (`types.d.ts` 1.7.0 line 731 vs 706); `TurnStartEvent`, `TurnEndEvent`, `MessageEndEvent`, `AgentStartEvent`, `AgentEndEvent`, `SessionStartEvent`, `SessionShutdownEvent`, `SessionTreeEvent`, `SessionCompactEvent` are identical. `pi-agent-core/dist/agent.js` is byte-identical.
- `pi-agent-core/dist/agent-loop.js` differs only in tool-abort handling: 1.4.0 `break`s out of the tool loop after an abort (lines 408-410, 435-437, 455-457) and checks abort in `prepareToolCall` (525-531); 1.7.0 checks abort first and returns an "Operation aborted" error result for every call (1.7.0 479-487), "so no call is left without one (#9986)". Effect on this change: with 1.4.0, an aborted turn may have fewer toolResult messages than tool calls; assistant usage is unaffected.
- `pi-ai` `Usage` gains `imageOutput?` (subset of `output`) and `cost.totalFromProvider?` in 1.7.0. The four counts and `totalTokens` are unchanged. `combineUsage` handles `imageOutput` (`usage-totals.js`). The four summed fields are unchanged.
- `/session` and footer code unchanged in substance (line numbers shift: `getSessionStats` 3445 → 3560; `handleSessionCommand` 5561 → 5801).
- `agent-session-runtime.js`: only diagnostics-reporting and path-comparison edits; `session_start` / `session_shutdown` reasons and ordering unchanged.
- Jefferson's `package.json` has `@earendil-works/pi-coding-agent: ^1.4.0` (dev) and `"*"` (peer, line 46), so 1.7.0 and 1.4.0 behaviour are both in scope; installed dev copy is 1.4.0.

## Gaps and cautions

- I did not run pi; everything is from reading `dist/` and docs. I did not verify live that a model-visible `message_end` replacement changes persisted usage beyond reading `AS` 997-1012 and the docs' example.
- `totalTokens` on live responses varies per provider; I verified the provider code for Anthropic, OpenAI Completions/Responses, Google/Vertex, Bedrock, Mistral but did not enumerate every provider (e.g. Codex, Azure, Kimi, OpenRouter, faux).
- I did not trace Jiti module-cache behaviour across `/new`/`/resume`/`/fork`/`/reload`, so whether module-scope state in an extension survives is unconfirmed; docs say to rebuild state in `session_start`.
- `turn_end` handlers are skipped if the assistant entry id cannot be resolved (`AS` 550-559); `message_end` is the other place the final usage is observable.
- Whether R3's "main model only" should include nested tool usage or side-call `usage` entries in the turn figure is not answered by pi; see §3.
