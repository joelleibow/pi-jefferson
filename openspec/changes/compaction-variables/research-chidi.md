# Research (Chidi): pi's compaction data for the `compaction-variables` change

Read-only research. No design is proposed. Codebase questions are left to Eleanor.

## Versions examined

| Label | Path | Notes |
|---|---|---|
| **1.4.0** | `/Users/joelleibow/Projects/pi-jefferson/node_modules/@earendil-works/pi-coding-agent` | The repository's dev dependency (`^1.4.0`). Jefferson's `peerDependencies` is `"*"` (`package.json:45-46`), so no lower bound is declared. |
| **1.9.1** | `/Users/joelleibow/.pi/agent/install/releases/1.9.1/node_modules/@earendil-works/pi-coding-agent` | Joel's installed pi. |
| **1.10.0** | `npm view` reports `latest = 1.10.0` (2026-12-11). I unpacked it to `/tmp/p110` (scratch). | Newer than 1.9.1. Its changelog has no compaction, settings, context-usage or model-event entry. `compaction.js`, `settings-manager.js`, `types.d.ts` (compaction, settings and model parts) and the compaction code in `agent-session.js` are identical to 1.9.1 (diffed). |

**Headline: the compaction behaviour and the extension surface for it are identical in 1.4.0, 1.9.1 and 1.10.0.** I diffed these files:

- `_checkCompaction`, `_runAutoCompaction` and `shouldCompact`
- `getContextUsage`
- the compaction event types
- `CompactionEntry`
- `SettingsManager`'s compaction methods
- `docs/compaction.md`

Differences between versions are listed under "Differences between versions".

Below, "1.4.0 / 1.9.1" means the answer holds in both. Line numbers are in the `dist/` files of the labelled version.

---

## Q1. What `pi.getSettings()` returns for compaction

### The API

- `ExtensionAPI.getSettings(): Settings`. The doc comment reads "Get a copy of the effective settings (global and project settings merged, with overrides)".
  - 1.4.0: `dist/core/extensions/types.d.ts:1286`
  - 1.9.1: `dist/core/extensions/types.d.ts:1345`
- It is wired as `getSettings: () => this.settingsManager.getSettings()` in the 1.9.1 `agent-session` (the `bindCore` call).
- `SettingsManager.getSettings()` is `return structuredClone(this.settings);`.
  - 1.4.0: `dist/core/settings-manager.js:329`
  - 1.9.1: `dist/core/settings-manager.js:342`
- Docs: `docs/extensions.md:2151` ("Return a copy of the effective settings, with global and project settings merged and overrides applied."). That is the whole entry.
- **It is a raw merged object, not a resolved one.** No default is filled, no per-model override is applied, and nothing is validated. It is a deep clone, so it is a copy on every call.

### What it holds for compaction

The type is `Settings["compaction"]`, i.e. `CompactionSettings` (`settings-schema.d.ts`, 1.4.0 line 6-14 and the same in 1.9.1):

```ts
CompactionSettingsSchema = {
  enabled?: boolean,
  reserveTokens?: integer,
  keepRecentTokens?: integer,
  modelOverrides?: Record<string /* "provider/modelId" */,
                          { reserveTokens?: integer; keepRecentTokens?: integer }>
}
```

There is no other compaction key. `modelOverrides` entries carry only `reserveTokens` and `keepRecentTokens`. `enabled` is global and not overridable per model (`docs/compaction.md`, "Per-model overrides").

Every key is optional. A user who has never touched compaction settings gets `getSettings().compaction === undefined`.

### What is merged, and from where

- `this.settings = deepMergeSettings(this.globalSettings, this.projectSettings)` (1.9.1 `settings-manager.js:220, 364, 373, 399, 488, 502`).
- `deepMergeSettings` and `deepMergeObjects` (`settings-manager.js:19-33, 93-97`) recurse into plain objects. Project values win key by key. Arrays and scalars are replaced.
- So `compaction.modelOverrides` merges per model key, and then per field within a key.
  - `docs/compaction.md` says "a global model-specific value beats a project-wide fallback; a project must override that model entry to change it."
- The sources are:
  - global `~/.pi/agent/settings.json`
  - project `<project>/.pi/settings.json`
- Project settings are read only when the project is trusted. When it is not, `projectSettings = {}` (`settings-manager.js:~360-366`, `reload()` near line 399, and `tryLoadFromStorage(..., projectTrusted)` at line 272).
- `applyOverrides(overrides)` (`settings-manager.js:402`) merges runtime overrides on top. The SDK, rather than the CLI, supplies them.
- Settings migration (`migrateSettings`, line 281) runs on load.

### pi's own resolution, which `getSettings()` does not do

`SettingsManager.getCompactionSettings(model)`. It is byte-identical in 1.4.0 (`settings-manager.js:667-673`) and 1.9.1 (`settings-manager.js:699-705`):

```js
/** Resolve each token setting through model override, ordinary setting, then built-in default. */
getCompactionSettings(model) {
    return {
        enabled: this.getCompactionEnabled(),
        reserveTokens: this.getCompactionReserveTokens(model),
        keepRecentTokens: this.getCompactionKeepRecentTokens(model),
    };
}
getCompactionEnabled() {   // 1.9.1:664-666
    return this.settings.compaction?.enabled ?? SETTINGS_DEFAULTS.compaction.enabled;
}
getCompactionTokenSetting(field, model) {   // 1.9.1:675-691
    const compaction = this.settings.compaction;
    const ordinary = compaction?.[field];
    if (ordinary !== undefined && (typeof ordinary !== "number" || !Number.isSafeInteger(ordinary) || ordinary < 0))
        throw new Error(`Invalid compaction.${field} setting: ... Expected a non-negative safe integer.`);
    const modelKey = model ? `${model.provider}/${model.id}` : undefined;
    const entry = modelKey !== undefined ? compaction?.modelOverrides?.[modelKey] : undefined;
    if (entry !== undefined && !isMergeableObject(entry))
        throw new Error(`Invalid compaction.modelOverrides["${modelKey}"] setting: ... Expected an object.`);
    const override = entry?.[field];
    if (override !== undefined && (typeof override !== "number" || !Number.isSafeInteger(override) || override < 0))
        throw new Error(`Invalid compaction.modelOverrides["${modelKey}"].${field} setting: ...`);
    return override ?? ordinary ?? DEFAULT_COMPACTION_TOKEN_SETTINGS[field];
}
```

Rules that matter when copying them:

- The key is the exact string `` `${model.provider}/${model.id}` ``. It is case-sensitive and the id may contain slashes (`docs/compaction.md`, "Per-model overrides").
- Each of `reserveTokens` and `keepRecentTokens` falls back independently: model override, then ordinary setting, then default.
- Validation: non-negative safe integer. pi **throws** on an invalid ordinary value (even when the active model has a valid override), on a non-object override entry, and on an invalid override value.
- `enabled` is read as `settings.compaction?.enabled ?? true`. It is not validated as a boolean. pi treats a missing value as enabled.

### Defaults

`SETTINGS_DEFAULTS.compaction` in `dist/core/settings-defaults.js:8-12`, the same in both versions:

```js
compaction: { enabled: true, reserveTokens: 16384, keepRecentTokens: 20000 },
```

`DEFAULT_COMPACTION_SETTINGS` in `dist/core/compaction/compaction.js:53-57` has the same three values. It is **exported from the package root** (`dist/index.d.ts:6`, both versions), alongside `shouldCompact`, `calculateContextTokens`, `estimateTokens`, `getLastAssistantUsage` and `type CompactionSettings`. An extension can therefore import the default constants rather than hard-code 16384.

### An extension can build its own resolver, but it is not the live one

`SettingsManager` and `type SettingsManagerCreateOptions` are exported from the package root (`dist/index.d.ts:22`). `SettingsManager.create(cwd, agentDir?, { projectTrusted? })` exists in both versions (`settings-manager.d.ts:64`). The `pi-tsien-context-powerline` extension uses it this way: `SettingsManager.create(ctx.cwd, undefined, { projectTrusted: ctx.isProjectTrusted() }).getCompactionSettings(ctx.model)`. That is a second instance that reads the files itself. It is not the session's live manager, so it misses in-memory changes such as `/settings` toggles until pi writes them to disk. See Q2 and Q7.

---

## Q2. Does 1.9.1 expose the resolved settings or a settings-changed event?

**No, in 1.4.0, 1.9.1 or 1.10.0.**

- `ExtensionAPI` has `getSettings()` (raw). I found no `getCompactionSettings`, no resolved-settings accessor, and no settings listener on `ExtensionAPI` or `ExtensionContext`.
- The full set of extension event types in `types.d.ts` is identical for compaction and settings in both versions. The 1.9.1 union adds `agent_before_settle`, `agent_settled`, `session_info_changed`, `mcp_servers_change`, `ui_prompt_start`/`ui_prompt_end` and `after_provider_response`. None of them concerns settings.
- There is no `settings_change`, `settings_changed` or similar event. `grep` over `dist/core/extensions/types.d.ts` finds none. `SettingsManager` has no watcher or emitter (`grep "watch|onChange|emit"` in `settings-manager.js` finds only unrelated hits).
- The one resolved view an extension sees is **`preparation.settings`** on the `session_before_compact` event. It is typed `settings: CompactionSettings` (`compaction.d.ts:133`, 1.9.1) and is the resolved `{enabled, reserveTokens, keepRecentTokens}`. `docs/compaction.md` says: "These resolved values are used for manual compaction, all automatic threshold checks, overflow recovery, and extension-visible `preparation.settings`." It is available only when a compaction starts.
- Settings change in these ways:
  - `/settings` calls `setCompactionEnabled`, which updates `this.globalSettings` and calls `save()`. `save()` re-merges `this.settings` in memory (`settings-manager.js:485-488`).
  - `/reload` calls `settingsManager.reload()`. The 1.9.1 `reload` path emits `session_shutdown` (`reason: "reload"`) and then `session_start` (`reason: "reload"`) to the new runner.
  - There is **no event** for the `/settings` case, and none for a hand edit of `settings.json`, which pi does not watch.
- `pi.getSettings()` reads the live in-memory manager each call, so a poll after a `/settings` toggle sees the new value. The `pi-cc-extensions` footer does exactly this, caching for 30 s (see Q7).

### CHANGELOG entries between 1.4.0 and 1.9.1 (and 1.10.0)

I read `CHANGELOG.md` sections 1.5.0, 1.5.1, 1.5.2, 1.6.0, 1.6.1, 1.7.0, 1.8.0, 1.9.0, 1.9.1 and the 1.10.0 one. I grepped the whole file for `compact`, `getContextUsage`, `getSettings`, `settings`, `model_select`, `session_compact`, `willRetry` and `tokensBefore`.

Entries after 1.4.0 that touch compaction, settings or context usage:

| Version | Entry | Relevance |
|---|---|---|
| 1.5.0 | "Fixed compaction, branch summaries, and bug-report summaries in SDK sessions passing the stored OAuth token back…" (line 484) | Auth only. |
| 1.5.0 | "Fixed `/tree` branch summaries including failed assistant replies…" (553) | Branch summaries. |
| 1.5.1 | "Fixed OpenRouter … treated the 400 as a context overflow and compacted" (429) | Overflow detection. |
| 1.6.0 | Replaced `showCacheMissNotices` with `notices.{cacheMisses,cacheWarming,compactionCosts,reasoningDrops}` (169-174) | Settings change, unrelated to thresholds. `notices.compactionCosts` controls a transcript notice. |
| 1.6.1 | "Fixed `!!` commands counting toward the context estimate…" (158) | Context estimate correctness. |
| 1.6.1 | OpenCode Go request-body limit now triggers compaction (112) | Overflow detection. |
| 1.7.0 | Fixed oversized sessions failing to load (194) | Not relevant. |
| 1.7.0 / 1.8.0 / 1.9.0 | Model additions with context windows (Azure GPT-6.2 1.05M, Codex 500K/272K, llama.cpp trained context) | Context window values change with provider data, not API. |
| 1.9.1 | "Fixed the exported session header … to count … compactions and branch summaries" (16) | Session stats, not threshold. |
| 1.10.0 | Nothing on compaction, settings or context usage. One fix: system prompt `model` section named the previous model after a switch, for extensions' `before_agent_start` / `ctx.getSystemPrompt()`. | Model-switch correctness only. |

**No entry after 1.4.0 adds or changes an extension API for compaction settings, thresholds or context usage.** `pi.getSettings()` itself is not named in the changelog (no `getSettings` hit). It is already in 1.4.0's `types.d.ts`. I could not find the version that introduced it.

Entries before 1.4.0 that define today's surface:

| Version | Entry |
|---|---|
| 0.43.0 | `model_select` hook added, with `source` and `previousModel`. |
| 0.49.0 | `ctx.compact()` and `ctx.getContextUsage()` added to extension contexts. |
| 0.63.1 | Repeated compactions recalculate `tokensBefore` from the rebuilt context. |
| 0.79.8 | Compaction results and events include estimated post-compaction token counts (RPC and `CompactionResult.estimatedTokensAfter`). |
| 0.79.10 | `reason` and `willRetry` added to `session_before_compact` and `session_compact`. |
| 0.84.3 | `session_compact_failed` added. Threshold compaction no longer skipped when providers omit streaming usage. |
| 0.84.4 | Compaction runs between tool execution and the next assistant response (`prepareNextTurn`). |
| 0.86.0 | `compaction.modelOverrides` (per-model `reserveTokens` and `keepRecentTokens`). |
| 0.87.0 | Retain-none compaction input, and `context_edit` accounting. |

So 1.4.0 already carries every one of these.

---

## Q3. The trigger

### The rule (1.4.0 / 1.9.1)

`dist/core/compaction/compaction.js:173-177`:

```js
export function shouldCompact(contextTokens, contextWindow, settings) {
    if (!settings.enabled)
        return false;
    return contextTokens > contextWindow - settings.reserveTokens;
}
```

`docs/compaction.md` ("When It Triggers"): `contextTokens > contextWindow - reserveTokens`.

- The comparison is **strict greater-than**.
- There is no percentage and no clamp.
- `reserveTokens` is never clamped to the window.

### Where it is evaluated (all use `getCompactionSettings(this.model)` and the same `shouldCompact`)

| Check | Location 1.9.1 (1.4.0) | Token count compared | Window |
|---|---|---|---|
| Post-run and pre-prompt threshold (`_checkCompaction`, "Case 3") | `agent-session.js:2538-2660`, `shouldCompact` at 2653 (1.4.0: 2391-2520, 2506). Called from `_prepareRun` at 1583 (a new prompt, catches aborted responses) and after a run at 1657. | See below. | `(messageModel ?? this.model).contextWindow ?? 0` |
| Between turns, after tool results (1.9.1 docs: "Pi checks the canonical projected context after tools finish… before starting the next assistant response") | `_compactBeforeNextAssistantResponse` and `_exceedsCompactionThreshold`, `agent-session.js:491-494`, installed via `prepareNextTurnWithContext` at 607-611. (1.4.0: line 421.) | `estimateProjectedContextTokens(projection, branch).tokens` | `model.contextWindow` |
| Overflow (`contextOverflow` or `recoverableLength`) | `_checkCompaction`, same function | Not a token comparison. It is a provider-error or length-stop test (`isContextOverflow(message, contextWindow)`, `isRecoverableLength(message, maxTokens)`). | |

### Which token count the post-run check compares

From `_checkCompaction` (1.9.1:2605-2653):

1. If the branch has `context_edit` entries: `estimateProjectedContextTokens(projection, branch).tokens`.
2. Else if the message `stopReason === "error"` or its direct usage is 0: `estimateContextTokens(this.agent.state.messages).tokens`. This skips if the usage source predates the latest compaction (stale-usage guard).
3. Else: `calculateContextTokens(assistantMessage.usage)`.

`calculateContextTokens(usage)` is `usage.totalTokens || usage.input + usage.output + usage.cacheRead + usage.cacheWrite` (`compaction.js:65-67`). It **includes output tokens** of that response.

Guards before the threshold (same code in both versions):

- Skipped if the message is aborted (`skipAbortedCheck`) or older than the latest compaction entry's timestamp.
- Overflow handling is skipped when the message came from a different model than the current one (`sameModel`).
- Under a virtual model selection, the physical model that produced the message supplies the window (`_modelForMessage`, 1.9.1:330-335).

### Is `ctx.getContextUsage()` the same count?

`ctx.getContextUsage()` returns `ContextUsage { tokens: number | null; contextWindow: number; percent: number | null }` (`types.d.ts:223-229` in 1.9.1, `:197-203` in 1.4.0). The implementation is `AgentSession.getContextUsage` (1.9.1 `agent-session.js:3647-3685`, 1.4.0 `:3500-3538`, identical):

- Model: `_limitsModel()`, which is `routedModel?.model ?? this.model`. For a virtual model it is the physical model of the latest successful response (1.9.1:382-384).
- Returns `undefined` when there is no model or `contextWindow <= 0`.
- If the branch has a compaction, and no assistant message with valid usage follows the latest compaction in the projection, it returns `{ tokens: null, contextWindow, percent: null }`. This holds until the next LLM response.
- Else `estimateProjectedContextTokens(projection, branch)` gives `tokens`, and `percent = tokens / contextWindow * 100`.

`estimateProjectedContextTokens` (`compaction.js:137-169`) uses the last valid assistant usage (`calculateContextTokens`) plus a `chars/4`-style estimate for trailing messages (`estimateTokens`). If a `context_edit` or compaction entry came after that usage, it falls back to a pure estimate of the projected messages.

So the answer is:

- **In the common case it is the same number.** After a normal response with no context edits, both give the last assistant's `calculateContextTokens(usage)`, and the between-turn check uses this very function. `ctx.getContextUsage().tokens` is therefore the right numerator for "context against the compaction point".
- **It can differ**, for these reasons:
  - After a compaction `getContextUsage().tokens` is `null`. The trigger code has no such state, because stale pre-compaction usage is excluded.
  - Trailing un-answered messages (a new prompt, tool results) are added as estimates. The post-run check uses the assistant's own usage only. The pre-turn check uses the estimate.
  - With context edits both fall back to a projection estimate.
  - Under a virtual model, `getContextUsage()` uses the routed physical model's window. `getCompactionSettings(this.model)` receives the virtual model, so the per-model override key is the **virtual** model's `provider/id`, while the window is the physical model's. The code is at 1.9.1:2548-2556 (`contextWindow` from `messageModel ?? this.model`) and 2670 (`getCompactionSettings(this.model)`), so in `_checkCompaction` both follow `this.model`/the message model. For a virtual selection the window used in `_checkCompaction` is the message's physical model, but the settings still come from `this.model`. I did not run a virtual-model case; this is read from code only.
- The window `getContextUsage().contextWindow` is the same one the trigger uses in the non-virtual case: `model.contextWindow`.

### Disabled, and reserve larger than the window

- **Disabled** (`compaction.enabled: false`): `_checkCompaction` returns `false` immediately (`if (!settings.enabled) return false`, 1.9.1:2540-2542), before the overflow branches. So **overflow recovery is also off**, not just the threshold. `shouldCompact` also returns false. Manual `/compact` still works (`docs/compaction.md`: 'Disable auto-compaction with `"enabled": false`. You can still compact manually').
- **Reserve ≥ window**: nothing clamps it. `contextWindow - reserveTokens` is ≤ 0, so any `contextTokens > that` is true for every non-negative count. When enabled, the threshold check passes on every check (post-run, pre-prompt, between turns). `prepareCompaction` then returns `undefined` if the latest branch entry is already a compaction (`compaction.js`, `prepareCompaction` start) or no cut point exists, so no compaction runs in that case. A `reserveTokens` equal to the window gives `0`, so `contextTokens > 0` is true. I did not find any doc text about this case; the behaviour is from code. `docs/compaction.md` gives a 1M window with reserve 400000 → "compaction above 600K tokens" as the example.
- **Window unknown or 0**: `_exceedsCompactionThreshold` returns `false` when `model.contextWindow <= 0` (1.9.1:489-490). `_checkCompaction` uses `?? 0`, which makes the threshold `0 - reserve`, so it is always exceeded. `getContextUsage()` returns `undefined`. I did not exercise that path.

---

## Q4. Events

### Extension events (names and payloads are identical in 1.4.0 and 1.9.1)

`types.d.ts` 1.9.1 lines 627-662 (1.4.0: 601-636), and `docs/extensions.md:532-575`:

```ts
interface SessionBeforeCompactEvent {
  type: "session_before_compact";
  preparation: CompactionPreparation;   // has tokensBefore, firstKeptEntryId, settings: CompactionSettings (resolved), messagesToSummarize, ...
  branchEntries: SessionEntry[];
  customInstructions?: string;
  reason: "manual" | "threshold" | "overflow";
  willRetry: boolean;
  signal: AbortSignal;
}
// handler may return { cancel: true } or { compaction: { summary, firstKeptEntryId, tokensBefore, details?, usage? } }

interface SessionCompactEvent {
  type: "session_compact";
  compactionEntry: CompactionEntry;
  fromExtension: boolean;
  reason: "manual" | "threshold" | "overflow";
  willRetry: boolean;
}

interface SessionCompactFailedEvent {
  type: "session_compact_failed";
  reason: "manual" | "threshold" | "overflow";
  errorMessage?: string;   // present for non-abort failures
  aborted: boolean;
  willRetry: boolean;
  fromExtension: boolean;
}
```

There is no other compaction event for extensions. `compaction_start` and `compaction_end` (with `result`, `aborted`, `willRetry`, `errorMessage`) are `AgentSession` and RPC events (`agent-session.js` `_emit({type: "compaction_start" ...})`), not extension events: they are not in the `types.d.ts` event union. `docs/rpc.md` documents them for RPC clients. `compaction_end`'s `result` carries `estimatedTokensAfter`.

### When each fires (1.9.1 `compact()` at 2377, `_runAutoCompaction` at 2668; same shape in 1.4.0)

- `session_before_compact`: after `prepareCompaction` returns a preparation, before the summary is generated. Emitted only when an extension handler exists (`hasHandlers`).
  - It does **not** fire when there is nothing to compact (`prepareCompaction` returned `undefined`, including "last entry is already a compaction" and "session too small").
- `session_compact`: after `sessionManager.appendCompaction(...)` and context refresh, with the saved entry (`savedCompactionEntry`).
- `session_compact_failed`: from `_emitSessionCompactFailed` (1.9.1:733-737) in these cases:
  - manual compaction failing or cancelled (`compact()` catch block at 2491, which includes failures **before** `session_before_compact`, such as "Nothing to compact (session too small)" or "Already compacted")
  - automatic compaction failing or aborted after it started (`started` true, line 2780)
  - overflow recovery failing after one compact-and-retry (line 2604)
  - an extension returning `{ cancel: true }` (reported as `aborted: true`)
- Ordering for `/compact` and automatic compaction is also stated in `docs/extensions.md:399`: `session_before_compact`, then `session_compact` or `session_compact_failed`.
- `_runAutoCompaction` also guards `if (!preparation) return false`, so an auto trigger that finds nothing to compact fires **no** event at all.

### `CompactionEntry` (identical in 1.4.0 and 1.9.1, `session-manager.d.ts:46-59`)

```ts
interface CompactionEntry<T = unknown> extends SessionEntryBase {   // type, id, parentId, timestamp (ISO string)
  type: "compaction";
  summary: string;
  firstKeptEntryId: string;
  tokensBefore: number;
  details?: T;                 // extension-specific; default compaction stores { readFiles, modifiedFiles }
  usage?: Usage;               // LLM usage that generated the summary
  fromHook?: boolean;          // true when an extension supplied it (event calls this fromExtension)
  systemMessage?: SystemMessage; // prompt and tool state at the boundary
}
```

Written by `appendCompaction(summary, firstKeptEntryId, tokensBefore, details, fromHook, usage)` (1.9.1 `session-manager.js:921-938`; 1.4.0: 880). `timestamp` is `new Date().toISOString()`.

- **There is no `reason` on the entry.** `reason` and `willRetry` exist only on the live events. This differs from the plan-context wording ("`CompactionEntry`'s `tokensBefore`, `usage`, `reason` and `willRetry`"). A third-party extension confirms it: `pi-context-stats` README says "Compaction reasons exist only on the live `session_compact` event, not on the persisted entry", and works around it with a custom entry (`pi.appendEntry("context-stats.compaction", {id, reason})`).
- `tokensBefore` is `estimateProjectedContextTokens(projection, pathEntries).tokens` at `prepareCompaction` time (`compaction.js:630`). It is the same estimate as `getContextUsage().tokens` just before the compaction. The CHANGELOG (0.63.1) notes it is recalculated from the rebuilt context for repeated compactions.
- `estimatedTokensAfter` is on `CompactionResult` and on `compaction_end`. It is not on the entry or the `session_compact` event. `ctx.compact({ onComplete })` receives the `CompactionResult`.
- `firstKeptEntryId` is the compaction's own id for a "retain none" compaction (`firstKeptEntryId ?? id`).
- The `docs/compaction.md` "CompactionEntry Structure" omits `systemMessage` but otherwise matches.

### Can an extension tell that compaction is in progress?

- There is **no extension event for "compaction started"** other than `session_before_compact`, and no ctx or `pi` accessor for it.
- `ctx.isIdle()` is `this.isIdle`, which is `!_isAgentRunActive && !isCompacting` (1.9.1:`isIdle` getter near 1330; `isCompacting` at 1317-1321 covers manual compaction, auto compaction and branch summary). It cannot distinguish compaction from an active agent run or from a branch summary.
- An extension can track it: set a flag in `session_before_compact` and clear it in `session_compact` or `session_compact_failed`. Gaps in that approach:
  - Cases where no `session_before_compact` fires (nothing to compact) are also cases where no compaction runs, so the flag stays correct.
  - A manual compaction that fails before `session_before_compact` produces only `session_compact_failed`, so clearing a flag that was never set must be tolerated.
  - Another extension's handler may cancel or replace the summary after yours runs, so "before" is not a guarantee that a compaction will happen. A pairing with `session_compact` or `session_compact_failed` closes it.
  - `session_before_compact` is delivered in handler order, and the event carries `signal` for aborts.

---

## Q5. Reading past compactions on the current branch

- `ctx.sessionManager` is `ReadonlySessionManager` (`session-manager.d.ts:178`): `getCwd, getSessionDir, getSessionId, getSessionFile, getLeafId, getLeafEntry, getEntry, getLabel, getBranch, buildContextEntries, buildSessionProjection, getHeader, getEntries, getTree, getSessionName`. Identical for compaction purposes in 1.4.0 and 1.9.1.
- **`getBranch(fromId?)`** (`session-manager.js:1103-1113`, 1.9.1) walks from the leaf (or `fromId`) up to the root through `parentId` and returns the entries in root-to-leaf order, all entry types. This is the current branch. `docs/extensions.md` ("State Management") uses `ctx.sessionManager.getBranch()` for reconstructing state.
  - Filtering `entry.type === "compaction"` gives every compaction on the active branch, oldest first.
  - `getEntries()` returns all entries in the session, across branches. Do not use it for branch-local counts.
- **`getLatestCompactionEntry(entries)`** is exported from the package root (`dist/index.d.ts:21`) and is `session-manager.js:107-114`: the last `compaction` entry in the array, or `null`.
- Each entry carries (see Q4): `id`, `parentId`, `timestamp` (ISO string), `summary`, `firstKeptEntryId`, `tokensBefore`, `details?`, `usage?`, `fromHook?`, `systemMessage?`.
- A compaction's size is `tokensBefore`. Its cost is `usage?.cost?.total`, which `pi-cc-extensions` sums for `compaction` entries. The `Usage` type has `input`, `output`, `cacheRead`, `cacheWrite`, `totalTokens`, `cost`.
- Not stored on the entry: reason (manual, threshold, overflow), `willRetry`, and tokens after.
- Branching: after `/tree` or `/fork`, `getBranch()` follows the new leaf, so counts change with navigation. 1.8.x/0.86-era changelog notes "Fixed session forks losing their compaction boundary" (changelog line 1287).
- A caution for a count: `buildContextEntries` / `buildSessionProjection` project only the latest compaction plus kept entries. They are not a history of all compactions, so use `getBranch()` for that.

---

## Q6. Model changes

- **Active model**: `ctx.model` (`types.d.ts:253`, `Model<any> | undefined`) and `ctx.modelRegistry`. `docs/extensions.md:1216-1218`: "`ctx.model` is the active model". A `Model` has `provider`, `id`, `contextWindow`, `maxTokens`, `api`, among others. This gives `provider/id` for the override key.
- **Context window**: `ctx.model.contextWindow`, or `ctx.getContextUsage()?.contextWindow`. They differ only under a virtual model selection, where `getContextUsage` reports the routed physical model's window (see Q3). `getContextUsage()` is `undefined` when there is no model or `contextWindow <= 0`.
- **Change event**: `model_select` (`ModelSelectEvent`, 1.9.1 `types.d.ts:914-919`; 1.4.0: 885):
  ```ts
  { type: "model_select"; model: Model<any>; previousModel: Model<any> | undefined; source: "set" | "cycle" | "restore" }
  ```
  - Fired by `/model`, model cycling and `pi.setModel()` (`docs/extensions.md:933-935`, and the event table at 402).
  - **`docs/extensions.md:935` says a session restore does not fire it**, and says to read `ctx.model` in `session_start` to initialise model-dependent state. The `ModelSelectSource` type includes `"restore"`, but I found no code path that emits it (`grep '"restore"'` in `dist/core` finds none), and the doc's own example comment lists only `"set" | "cycle"`. Treat `"restore"` as declared but not emitted.
  - It fires from `_emitModelSelect`, and only when the model differs (`modelsAreEqual(previous, next)` is skipped).
  - It fires after `thinking_level_select` when the level also changes.
  - It does not fire when a provider refresh replaces the model object with the same id (`_refreshCurrentModelFromRegistry` swaps `agent.state.model` silently). A `contextWindow` change from a registry refresh is therefore invisible to `model_select`.
- Also relevant:
  - `session_start` (new session, resume, fork, reload) is where `ctx.model` should be read on restore.
  - The 1.10.0 fix means `ctx.getSystemPrompt()` and `systemPromptOptions` show the right model after a switch. It has no bearing on `ctx.model`.
  - Pi persists model changes as `model_change` session entries (`sessionManager.appendModelChange`), readable through `getBranch()`.
- `pi-tsien-context-powerline` refreshes its threshold bar on `session_start`, `context`, `message_end`, `agent_settled`, `session_compact`, `model_select` and `thinking_level_select`. That is a working example of the set of events that cover token, window, settings-via-reload and model changes.

---

## Q7. Prior art

Names are as published. I did not install or run any of these.

### pi extensions

| Project | What it shows and how | Names it uses | Source |
|---|---|---|---|
| **pi-cc-extensions** (footer) | Context chip with a mode `footerContextLimit`: `"window"`, `"compaction"` or `"both"`. Computes `compactionLimitTokens(contextWindow, settings, model)` = `contextWindow − reserve`, with the reserve resolved as model override, then `compaction.reserveTokens`, then 16,384. Returns `undefined` when disabled, when the window is unknown, or when the limit ≤ 0 (so a reserve ≥ window falls back to the window). Reads `pi.getSettings()` (it notes "Pi's getSettings deep-copies them") and caches the limit per `provider/id@window` for 30 s (`COMPACTION_LIMIT_REFRESH_MS`) to pick up settings edits. Its comment says it "Mirrors Pi's SettingsManager.getCompactionSettings and shouldCompact, which extensions cannot call". | `compactionLimit`, `compactionLimitTokens`, `footerContextLimit`, `limitLabel`, "compaction point" | `cdn.jsdelivr.net/npm/pi-cc-extensions@1.0.25/extensions/feature/shell/footer.ts` |
| **pi-tsien-context-powerline** 0.1.0 | Status bar with a threshold tick and `used→threshold/total` text (`usedText→threshold/total`, or `used/total auto-off`). Uses `SettingsManager.create(ctx.cwd, undefined, { projectTrusted }).getCompactionSettings(ctx.model)`, then a shared resolver. Refreshes on `session_start`, `context`, `message_end`, `agent_settled`, `session_compact`, `model_select`, `thinking_level_select`. | `context-threshold` (status key), `triggerTokens`, `auto-off` | `cdn.jsdelivr.net/npm/pi-tsien-context-powerline@0.1.0/src/index.ts` |
| **jaedync/pi-extras** (`status-plus`) | README: the figure shows `33k / 100k`, where 100k is the compaction point, so "100% means Pi compacts now, and the figure can go past 100%". With compaction off, or a reserve as large as the window, it uses the whole window. Amber above 70%, red above 90%. | "Status Plus", compaction-relative context | `github.com/jaedync/pi-extras` |
| **pi-context-stats** | `📦N次压缩` (compaction count, hidden until the first); `/ctxstats` lists compaction history (time, `tokensBefore`, reason, cost of the compaction call). Alerts on context ≥ 85% and on `session_before_compact` (`reason · tokens · willRetry`). Persists the reason in a custom entry because the entry lacks it. | "compactions", "tokens before", "reason", `contextPercent` | `github.com/xinghe-labs/pi-context-stats` |
| **max-context** 1.0.3 | Own buffer (10% of a limit, bounded 512–16,384 tokens) against a user-chosen limit, using `ctx.getContextUsage().tokens`. | `getBuffer`, `MIN_BUFFER_TOKENS`, `MAX_BUFFER_TOKENS` | `cdn.jsdelivr.net/npm/max-context@1.0.3/extensions/index.ts` |
| **pi-auto-compact** (betterlmy) | Triggers compaction itself at a percentage threshold (default 75%). Not a display of pi's own threshold. | threshold | `github.com/betterlmy/pi-auto-compact` |
| **pi-context-footer** (msvart) | npm description: "context bar, drift warning and auto-compact countdown". Page returned HTTP 403, so I could not read the detail. | "auto-compact countdown" | `npmjs.com/package/pi-context-footer` |
| **can1357/oh-my-pi PR #9282** (closed, stale) | A different harness (oh-my-pi), "opt-in status-line context scale based on the active compaction threshold while preserving the model context window as the default". | "compaction-relative context usage" | `github.com/can1357/oh-my-pi/pull/9282` |

### Claude Code statusline tools (not pi)

| Project | Names and behaviour |
|---|---|
| **ccstatusline** (`docs/USAGE.md`) | Widgets: **Context Length**, **Context Window**, **Context %** (used or remaining), **Context % (usable)** ("the budget available before auto-compaction"), **Context Bar**, **Compaction Counter** (count of compactions found by scanning transcript markers; options: trigger split `(2 auto, 1 manual)`, tokens reclaimed, hide at zero). "Usable" is 80% of the window by default. It honours `CLAUDE_CODE_AUTO_COMPACT_WINDOW` and `autoCompactWindow` (100k-1M, capped at the window), `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` (1-100, can only lower), and `DISABLE_AUTO_COMPACT` / `autoCompactEnabled: false` (falls back to the full window). The docs caveat: "this is only an estimate. The exact live compaction threshold is not in the status payload." Open PRs/issues (#319, #389, #390) debate replacing the 0.8 ratio with `effectiveWindow − bufferTokens`. |
| **lukaskraic/claude-status-line** | "measures usage against `context_window_size - autocompact_buffer`". |
| **sminamot/claude-statusline** | Table of autocompact thresholds per window (167,000 for 200k; 967,000 for 1M), `CLAUDE_STATUSLINE_CONTEXT_LIMIT_PCT` override. |
| **glauberlima/claude-code-statusline** (PR #63), **emcd/agents-common** | Re-normalise the percentage "against the autocompact buffer". |

Pattern across them: nearly all convert to a **percentage against the compaction point**. Names recur: "usable", "compaction limit" / "limit", "threshold", "compaction counter", "tokens before". I found no project that exposes the raw limit and reserve as separate numbers for the user to combine, which is what R5 asks for. Absence of evidence in a search is not proof, so treat that as a lead rather than a finding.

---

## Differences from the assumptions in `plan-context.md`

1. **"`pi.getSettings()` … was not on the extension API in 1.8.0"** (about the resolver): confirmed for the resolver. `getSettings()` is on the API in 1.4.0 and 1.9.1, raw. `SettingsManager.getCompactionSettings` is not callable from an extension through the API, though the `SettingsManager` class is exported from the package root and can be constructed by an extension (see Q1).
2. **`CompactionEntry` holds `reason` and `willRetry`: wrong.** The entry holds `summary`, `firstKeptEntryId`, `tokensBefore`, `details`, `usage`, `fromHook`, `systemMessage` (plus `id`, `parentId`, `timestamp`). `reason` and `willRetry` are on the `session_compact` event only. The plan's list ("`tokensBefore`, `usage`, `reason` and `willRetry`") should be read as entry fields plus event fields.
3. **Trigger rule** ("context tokens exceed the context window minus `compaction.reserveTokens`"): confirmed, with strict `>`. Overflow is a second, independent path, and **disabling compaction also disables overflow recovery**.
4. **"A settings-derived reading refreshes only on events Jefferson already hears"**: confirmed for 1.9.1 and 1.10.0. No settings event exists. `pi.getSettings()` is live, so re-reading it on each refresh sees a `/settings` toggle without an event.
5. **"1.8.0 fired no event when settings change"**: still true in 1.9.1 and 1.10.0.
6. **Per-model overrides** are in 1.4.0 (introduced 0.86.0), so the oldest supported version needs no fallback for them. Jefferson's peer range is `*`. I did not examine versions before 1.4.0 beyond the changelog.
7. The plan-context's default reserve (16384) and keep-recent (20000) match both versions.

## Gaps and things I could not verify

- **Virtual-model selections** (`isVirtualModel`, `routedModel`): the code reads as if the window follows the physical model while the override key follows `this.model`, but I did not run it. This matters only if a virtual model has a `compaction.modelOverrides` entry.
- **When `pi.getSettings()` was introduced:** not named in the CHANGELOG. It is present in 1.4.0. I did not look at earlier releases.
- **Pre-1.4.0 behaviour** of `modelOverrides` or `getSettings`: changelog only (0.86.0 for overrides).
- **Behaviour with `reserveTokens ≥ contextWindow`** is read from code and not exercised, and no pi doc covers it.
- **`pi-context-footer`** (msvart) and the body of **jaedync `status-plus.ts`** were not read in detail (HTTP 403; large file).
- **The prior-art search is not exhaustive.** It used web search plus fetches of the pages above, not an npm registry crawl.
- I did not test any behaviour at runtime. Everything is from installed source, shipped docs and the CHANGELOG, except Q7, which is from the pages cited.

## Sources

Local (pi installs):

- `…/1.9.1/…/dist/core/compaction/compaction.js` (lines 53-57, 65-67, 110-177, 630)
- `…/1.9.1/…/dist/core/settings-manager.js` (lines 12-33, 93-97, 220, 272, 342, 360-402, 485-505, 664-705)
- `…/1.9.1/…/dist/core/settings-defaults.js` (lines 8-12)
- `…/1.9.1/…/dist/core/agent-session.js` (lines 330-335, 382-384, 489-494, 607-611, 733-737, 1317-1321, 1583, 1657, 2377-2495, 2538-2660, 2668-2790, 3647-3685)
- `…/1.9.1/…/dist/core/extensions/types.d.ts` (lines 223-229, 253, 274, 627-662, 914-919, 1345)
- `…/1.9.1/…/dist/core/session-manager.js` (lines 107-114, 921-938, 1103-1113) and `.d.ts` (lines 17-22, 46-59, 178)
- `…/1.9.1/…/docs/compaction.md`, `docs/extensions.md` (lines 399-402, 532-575, 933-960, 1216-1218, 1277-1290, 2151-2153), `docs/settings.md` (lines 81-85)
- `…/1.9.1/…/CHANGELOG.md`
- The same files in the 1.4.0 repository dependency (line numbers cited above), and the 1.10.0 tarball from `npm pack` (changelog and diffs only)

Web:

- `cdn.jsdelivr.net/npm/pi-cc-extensions@1.0.25/extensions/feature/shell/footer.ts`
- `cdn.jsdelivr.net/npm/pi-tsien-context-powerline@0.1.0/src/index.ts`
- `github.com/jaedync/pi-extras`
- `github.com/xinghe-labs/pi-context-stats`
- `github.com/sirmalloc/ccstatusline/blob/main/docs/USAGE.md` (and PRs #319, #390, issue #389)
- `github.com/lukaskraic/claude-status-line`, `github.com/sminamot/claude-statusline`
- `github.com/can1357/oh-my-pi/pull/9282`
- `cdn.jsdelivr.net/npm/max-context@1.0.3/extensions/index.ts`
