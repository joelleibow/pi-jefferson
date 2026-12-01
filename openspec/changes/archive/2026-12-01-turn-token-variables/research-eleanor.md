# Research findings: turn-token-variables

Repository: `/Users/joelleibow/Projects/pi-jefferson` (existing project; scoped to Jefferson token readings and references). The brief identifies branch `turn-token-variables`, based on `main` at `f559154`, release `0.19.0`; not independently checked with git. Read-only research; this report is the only requested output.

## Binding change rulings

Read in full:

- `openspec/changes/turn-token-variables/owner-rulings.md`
- `openspec/changes/turn-token-variables/plan-context.md`

Joel's controlling decisions:

- R1: five new exact names: `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`; each represents the corresponding existing session count but only for the current turn. Existing totals remain unchanged.
- R2: “Turn means turn in the pi sense.” One assistant response and its tool calls; a user prompt may run many turns.
- R3: use usage carried by the main model's response, same usage as session totals, no provider changes; taiknr changes outgoing requests, not usage.
- Plan context names the shaping prior work: session store and its turn-boundary rule, shared variable grouping, and number fields; taiknr remains unchanged.

### Earlier relevant archived rulings and exact quotations

Reviewed archive owner-rulings documents for relevance. The earlier rulings that bear directly on store/tokens/variables/number are:

- `openspec/changes/archive/2026-11-03-session-data-store/owner-rulings.md` — store meaning: “The **store** is a local store of available session and system data, kept current behind the scenes, so an instrument's only concern is reading it.” (Vocabulary section.)
- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md` — namespaced shared-variable rule: “`$name` is Jefferson's own data; `$provider.name` is a provider's.” (Explore session.) Token-name decision: shared names are `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, and `$totalTokens` (unchanged). Also, “A clean break” permits breaking changes pre-1.0, though this feature adds names rather than renaming existing ones.
- `openspec/changes/archive/2026-12-01-number-modifiers/owner-rulings.md` — R1: “number formatting belongs to the user, through `|` modifiers in a format, and works on the number a variable already hands Jefferson.” R14: `/jefferson` tables retain `Variable` / `Shows`, with no number column.

The other archived owner-rulings filenames were enumerated under `openspec/changes/archive/`; their titles concern layout, notices, labels, themes, and instruments generally. The brief's specific subject filter identifies the three above as touching session data/tokens/variables. I did not find an earlier archived ruling specifically about `/jefferson` token table output beyond the number-modifiers ruling.

## Current implementation: totals and boundaries

### Store, usage selection, and turn-boundary key

`extensions/jefferson/data/session-data-store.ts`:

- Lines 8–9: `UsageOf` is extracted from entries of type `usage`; `UsageTotals` at 11–17 has input, output, cacheRead, cacheWrite, cost.
- Lines 21–27: `INSTANT_NAMES` lists session token instants, but there are no turn token instants/readings yet.
- Lines 89–105: `scanTotals(entries)` selects usage from (a) `type === "usage"`; (b) `type === "message"` only when role is `assistant` or `toolResult`; (c) `compaction` and `branch_summary`. Everything else is skipped. It sums the four category fields and `usage.cost.total`, not `usage.totalTokens`.
- Lines 107–117: injected readers include `readUsage`, `readEntries`, `readBranch`, clock/scheduler. `scanCache` is keyed on `(sessionId, leafId)` (lines 122–123), and the scan runs only if either changes (sample lines 171–174). Thus the existing boundary/cache key tracks the active transcript leaf, not a specific assistant turn.
- Lines 181–203 compare totals and stamp changed-at values for session totals. `turnEnded()` later samples and requests repaint if the cached totals changed (see remainder of file after line 300; ARCHITECTURE.md says this is the repaint trigger, not a turn-specific counter).
- Store API has notice pushes for compaction and branch summaries (`compactionEnded`, `branchSummarised`), distinct from session total scan.

Resulting inclusion: aborted/error responses have no special filtering in `scanTotals`; if they are persisted as qualifying assistant messages with usage, their usage counts. User messages do not count. Tool results do count. Compaction and branch-summary usage count as session totals when present. No separate evidence indicates exclusion of compaction or branch-summary from current totals; both explicitly enter scan.

### Host subscriptions and event behavior

`extensions/jefferson/data/session-data-feed.ts`:

- Lines 43–65 seed context-derived fields and readers (`getEntries`, session id, leaf id).
- Lines 68–77 always subscribe to `model_select`, `thinking_level_select`, `turn_end`, and `session_info_changed`.
- Lines 80–99 conditionally subscribe to `message_end`, `session_compact`, `session_tree` only if a placed format names `$notice`; these are for notices, not currently required for totals. `message_end` passes the event message to `messageEnded`; compaction and branch summary pass usage to notice generation.
- Lines 103–115 attach footer-only branch/status readers; branch changes push branch datum.
- Lines 122–134 release all listeners and dispose store.

`turn_end` is already the reliable event boundary used for repaint and is described by architecture as after the turn's messages are persisted (historical design evidence below). There is no `turn_start` subscription today. A total scan can occur on sample whenever the `(sessionId, leafId)` key changes, potentially before turn_end; no independent current-turn usage aggregate exists in the store. The latest assistant message's usage is derivable by inspecting entries, but that alone is not equivalent to “assistant response and its tool calls”: tool-result usage also belongs to the current turn, and the latest assistant message may represent an intermediate assistant message in a multi-tool sequence. Existing `turn_end` gives a turn boundary, but the store currently only compares whole-session totals.

### Historical turn-boundary spec

The prior session-store design records the choice of `turn_end` as repaint trigger rather than source of totals, while entry scans are keyed/bounded. See `openspec/changes/archive/2026-11-05-configurable-instruments/design.md` lines 77–78 (turn_end timing), 560–604 (scan key/event table), and 621 (alternative event discussion). Existing canonical/current source is the more recent `data/session-data-store.ts`, with `session-data-store` tests.

## Variable representation and unknowns

`extensions/jefferson/components/variables/tokens.ts`:

- Existing five variables use `compactCount` for text, expose numeric counts via `number`, and use `changedAt` from store instants.
- `totalTokens` is computed as the sum of the four categories (not host `usage.totalTokens`); its changedAt is the maximum of the four relevant instants.
- `compactCount` is imported from `compact-count.ts`; number modifiers use `number`, per `docs/adr/0028-a-format-formats-a-number.md`.

`Readings.totals` is `UsageTotals | undefined`; undefined signals unknown (store header and `Reading` type). `Readings.instants` is a complete record keyed by `INSTANT_NAMES`. Unknown token text is `undefined` until totals resolve; `/jefferson` converts unknown text to empty display string (variables-report.ts `shown`). Initial store instants are stamped at store creation. After disposal samples are all unknown (store lines 155 onward; architecture). `/new`, `/resume`, branch switch `/tree`, and compaction outcomes need lifecycle-specific confirmation: likely a new feed/store on session replacement, totals scan keyed by session/leaf changes, but existing store code does not define distinct “turn reading” behavior for these transitions. Compaction/branch summary are included in session scan, and may alter history/leaf behavior; their exact effects on new turn values are unresolved.

## Required implementation/reference locations surfaced

- Store data model/derivation: `extensions/jefferson/data/session-data-store.ts` (Readings/UsageTotals/Instants, seed/push/sample/scan and disposal).
- Host feed/events: `extensions/jefferson/data/session-data-feed.ts`.
- Token definitions: `extensions/jefferson/components/variables/tokens.ts`.
- Shared variable set and shipped payload: locate `extensions/jefferson/components/variables/variable.ts`, `extensions/jefferson/shipped.ts`; package entry is `extensions/jefferson.ts`.
- `/jefferson` tables: `extensions/jefferson/variables-report.ts`; it enumerates variable sets and displays current text, not numeric values.
- Docs: `docs/instruments.md` lists tokens instrument and token variables (lines 15, 42–46); `docs/configuration.md` uses `$totalTokens` (line 103); `ARCHITECTURE.md` describes store and tokens; `docs/extension-authors.md` discusses turn_end event (line 68).
- Relevant tests: `tests/session-data-store.test.ts` (totals; line 178+), `tests/variables-report.test.ts` (report shape), `tests/notice.test.ts`, `tests/instrument.test.ts` (width-zero/width-200 regression across shipped instruments), and likely shipped/shared-set assertions in `tests/variables.test.ts` / `tests/registration.test.ts` (verify filenames before changes).
- Contract: `extensions/jefferson/instrument-contract.ts` publishes types for provider instruments; shared variable additions are internal Jefferson variable definitions, but inspect declarations/tests for set invariants.
- No source edits made. The brief's “width-0 vs width-200” points to `tests/instrument.test.ts`; AGENTS.md requires text-independent width unless filling.

## taiknr comparison

Read `/Users/joelleibow/Projects/taiknr/src/use-cases/publish-figures.ts`. `composeFigures` sets `tokensHeldBackTurn` to `state.previousRequest?.heldBack ?? turnHeldBack(views, [])` (lines 25–27 and 51–55). Its own doc comment says the previous request's held-back figure is used when a group is observed; otherwise it sums carried items with no recall. This is taiknr's derived per-turn held-back metric, not pi usage. It aligns the “turn” concept to current request/turn state, but does not establish Jefferson's usage inclusion semantics. Turn handlers and `domain/held-back.ts` are not fully inspected here; no claim made about their precise lifecycle beyond this use-case.

## Token variable inventory search

Current direct listings found:

- `docs/instruments.md` token instrument/variable table.
- `docs/configuration.md` example format `$totalTokens|group`.
- `openspec/changes/archive/2026-11-09-default-labels/specs/statusline/spec.md` token variable requirements and sum behavior.
- Archived `openspec/changes/archive/2026-11-05-configurable-instruments/proposal.md` and `design.md` describe total scan and token set.
- `tests/session-data-store.test.ts` pins category inclusion and never reading `totalTokens`; source `tokens.ts` defines names.

Search was broad but not an exhaustive audit of every archived spec/ADR. No ADR found that enumerates all token names; ADR 0028 covers number formatting of `$totalTokens`. `openspec/specs/statusline/spec.md` and active change specs should be checked by implementer when updating the variable inventory.

## Unknowns / residual risks

1. Define precise accumulation/reset mechanics for current-turn usage, especially how to distinguish the current turn's assistant/toolResult entries after a leaf changes and before/after `turn_end`.
2. Establish host persistence semantics for failed/aborted turns, compaction and branch summaries. Current session totals count qualifying persisted entries, but the requested turn-only boundary may differ.
3. Confirm semantics after `/new`, `/resume`, `/tree` branch switch, and compaction, including whether the current-turn variable becomes unknown, zero, or retains last completed turn until the next model response. Rulings say “current turn only” and “read once model has responded”; they do not spell transition display behavior.
4. The task asks about events at turn start and end; current Jefferson subscribes only to `turn_end`, not turn start. Platform event guarantees need Chidi, per brief.
5. Confirm exhaustive set of all tests/docs/ADRs with token-variable listings before implementation; grep results include legacy names such as `$input` in historical docs, which must not be confused with current shared names.
