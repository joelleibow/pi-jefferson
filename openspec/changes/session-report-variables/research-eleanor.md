# Research: session-report-variables

Repository: `/Users/joelleibow/Projects/pi-jefferson` (branch per brief: `session-report-variables`, based at `87ca0b3`, release 0.21.0). Scope: Jefferson code/docs/tests/OpenSpec and read-only sibling `/Users/joelleibow/Projects/taiknr`. This is reconnaissance, not a design or implementation.

## Binding request and inputs read

Read in full:
- `.pi/marbleization/session-report-variables/brief-research-eleanor.md`
- `openspec/changes/session-report-variables/owner-rulings.md`
- `openspec/changes/session-report-variables/plan-context.md`
- `AGENTS.md`, `ARCHITECTURE.md`, `package.json`
- `extensions/jefferson/data/session-data-store.ts`, `notice.ts`, `session-data-feed.ts`
- `components/variables/context.ts`, `tokens.ts`, `cost.ts`, `compact-count.ts`, `variable.ts`; `instrument-contract.ts`
- Sibling `taiknr/src/use-cases/publish-figures.ts` and `ports.ts`.

Owner rulings R1–R3 bind: add instrument-format variables for message counts (total/user/assistant/tool calls/tool results), pi's Input, Uncached, cached percentage, and Cache Re-billed dollars/tokens/misses. Exclude session file/ID and cache warming (R2); no change to `/jefferson` report command; pi per-model cost list is not a single datum. Plan-context says no plan document or Linear project exists; the preceding work is shared variables and turn-token variables.

## Relevant architecture and flow

`extensions/jefferson.ts` is host entry; `startup.ts` installs configuration/feed/store/footer; `data/session-data-feed.ts` seeds and subscribes; `data/session-data-store.ts` owns session readings; shared variable resolvers are under `components/variables/`; `shipped.ts` composes their set and instrument declarations. `format.ts` resolves names against that shared set; `variables-report.ts` backs `/jefferson`; `instrument-contract.ts` is the public type-only contract. Tests live in `tests/`. Config/build is ESM TypeScript, Node type stripping, no build; `pnpm test`, `pnpm typecheck`, strict OpenSpec validation are documented. `package.json` exports `./instruments` at `instrument-contract.ts` and pins pi 1.4.0 in dev dependencies.

## Existing session scan and counts (question 1)

`scan(entries)` in `data/session-data-store.ts` walks the entire `SessionEntry[]` in append order. It accumulates usage from:
1. every `type === "usage"` entry;
2. message entries with role `assistant` or `toolResult` (their `message.usage`);
3. `compaction` and `branch_summary` entries (`entry.usage`).
Other message roles, including user, do not add usage. It sums `input`, `output`, `cacheRead`, `cacheWrite`, and `usage.cost.total`; it never uses `usage.totalTokens`. `latestResponseUsage` is separately overwritten by each assistant message (even one without usage, which makes it unknown); tool results and usage/compaction/branch-summary records do not set it.

This is whole-file, not current-branch accounting. `sample()` reads context/session/leaf, and only rescans entries when `(sessionId, leafId)` changes; scan output is shared in one cached object. `turn_end` samples and compares cached totals and latest assistant usage to request repaint. Appends without a dedicated event are discovered at the next render/sample. `dispose()` clears readers/cache and samples become unknown. Message counts could be accumulated during this same walk: count message entry roles, and distinguish `toolCall` from `toolResult` inside assistant message content. Current scan does not enumerate content blocks, count user messages, or calculate calls/results. Exact semantics for “total” and calls/results should follow pi's report definition, not be inferred solely from this store.

The prior orientation in archived `2026-11-05-configurable-instruments/research-chidi.md` describes pi's `/session`/footer session stats as scanning all entries and counting `usage`, assistant, toolResult, compaction and branch summary for usage totals. The current store also walks whole file. **Platform-specific exact `/session` message-count behavior needs Chidi verification**; brief assigns platform questions to Chidi. No independent pi 1.7 source inspection was performed here.

## Notice / cache-miss calculation (question 2)

`messageEnded` only handles assistant messages, and calls `messageNotice(message, readEntries(), readBranch(), readCachePerToken)`. Feed opens notice events only if a placed format can name `$notice` (or later via `openNotice`). On message_end the current message is not yet persisted, so entries provide prior requests. The feed gets fallback cache-read price from `ctx.modelRegistry.find(provider, model)?.cost.cacheRead / 1_000_000` (0 if missing).

`notice.ts` builds previous request from prior assistant messages/cache-warm usage, resets predecessor at compaction/branch-summary, and keeps prompt tokens (`input + cacheRead + cacheWrite`), model key, timestamp, whether cache reported. For each response it computes missed tokens as `min(previous prompt, current prompt) - current cacheRead`; ignores <=1,024 noise; missed cost uses paid-per-token (`input + cacheWrite` cost) minus cache-read per-token (response rate when cacheRead > 0, otherwise model-registry fallback), clamped at zero. Aborted/error responses are excluded. Display gate is >=20,000 tokens OR >=$0.10. Kind also marks model switch or idle >=5 minutes. `messageNotice` prefers miss to dropped-thinking notice.

A cumulative datum over every response cannot simply sum rendered notices: notice values omit sub-noise misses and responses that fail display gate, and abort/error responses; a session total should presumably count cache waste even where no notice is displayed. Model-switch and idle alter notice kind, not cache-waste arithmetic. The predecessor reset at compaction/branch summary is intentional because context changed. Notice is event/push-driven and gated by `$notice`; session-wide values must instead be derived from all relevant responses in the session scan (including historical persisted responses), with a defensible cache pricing rule. The current notice's model fallback only supplies cache-read price when the response itself has no cache-read tokens; no session aggregate currently retains cache-miss details. Exact pi 1.7 parity remains unverified here.

## Adding a datum: existing integration seams (question 3)

A stored reading belongs in `Readings` and session seed/push/scan; add its last-change name to `INSTANT_NAMES`/`Instants` and maintain it when its source changes. `InternalVariable` supports `text`, optional `number`, `changedAt`, foreground, and (where relevant) composed set. Existing per-datum files include `context.ts`, `tokens.ts`, `cost.ts`; `shipped.ts` composes them. Each resolver returns optional text, numeric value for bars/number modifiers, and `changedAt` for timed visuals. Format formatting is downstream; `number-format.ts` owns count/number modifier rendering.

Other integration points identified by repository architecture/instructions: `/jefferson` variable enumeration (`variables-report.ts`); public contract `instrument-contract.ts` is type-only and extension-facing; documentation in README and `docs/`; tests pin variable set, readings shape, rendering and cell alignment. `AGENTS.md` explicitly requires a width-0 versus width-200 test across shipped instruments (`tests/instrument.test.ts`) because cells size from width-0 text. Tests live only under `tests/`. The authoritative shared set means no variable belongs on an instrument declaration. This report did not read every variable file, report implementation, doc page, or test file, so exact exhaustive edit/test locations remain to verify during implementation.

## Percent and compact counts (question 4)

`$contextPercent` text is unknown if context usage is absent; known-null percent displays `?`; otherwise one decimal plus `%` (`43.2%`). Its `number` is raw `usage.percent`, so a bar/number modifier does not parse display text; `changedAt` is `instants.contextPercent`. The resolver provides no special form. `compactCount` prints raw below 1,000; one decimal `k` below 100,000; rounded integer `k` below 1,000,000; one decimal `M` below 10,000,000; rounded `M` above. This differs from pi's notice `formatTokens` thresholds (do not conflate them).

## Lifecycle state expectations (question 5)

Architecture states store seed at `session_start`, entries scan on first sample/key move, and unknown is represented by `undefined`, never a fabricated zero. `/new` and `/resume` replace session context and produce new seed/store; `/tree` moves leaf and prompts scan of the whole file, not just active branch. Compaction/branch summary append usage-bearing entries and their usage is included in totals; `$notice` may separately receive a transient notice. Exact before-first-response, after each command, and compaction rendered outputs for *each existing variable* were not exhaustively run or tested in this reconnaissance. The known convention is all usage-derived totals are unknown until sampled, while scan totals become numeric zero when an empty session is scanned; thus text may be `0` after the first scan, unlike newest-response turn variables which remain unknown until an assistant usage exists. New variables should follow those distinctions, but lifecycle assertions need source/test confirmation.

## Naming / `$inputTokens` (question 6)

Current token names in `components/variables/tokens.ts`: `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens`; turn names `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`. Cost is `$cost`. Existing `$inputTokens` means cumulative session **input category only**, alongside cache-read/cache-write categories; it is not pi `/session` “Input” (input + cache read + cache write). This distinction is stated in archived `2026-11-29-shared-variables/owner-rulings.md` name table and `2026-12-01-turn-token-variables/owner-rulings.md` (session totals and turn versions), and in corresponding archived specs/docs; current plan-context additionally cites the turn ruling. Naming must avoid implying existing `$inputTokens` already has pi's broader meaning.

## Prior archived owner rulings relevant to this change

Exact paths and quoted bearing evidence:
- `openspec/changes/archive/2026-11-03-session-data-store/owner-rulings.md`: store is local session/system data, kept current for instruments; pi is source of truth. (Read-search hit; exact relevant passage should be re-read before quoting more deeply.)
- `openspec/changes/archive/2026-11-05-configurable-instruments/owner-rulings.md`: session usage comes from pi; its baseline variables and `totalTokens` semantics originate in this work. Relevant quote in related proposal: “the sum of those four, because pi's own `addUsageToTotals` accumulates exactly them and never reads `usage.totalTokens`.”
- `openspec/changes/archive/2026-11-11-notices-in-the-footer/owner-rulings.md`: cache-miss notice is copied from pi; cache warm has no usable completion event and was intentionally left out; configurable notice values are distinct from session variables. The current exact rule is pinned to pi 1.4.0 in `notice.ts`.
- `openspec/changes/archive/2026-11-29-shared-variables/owner-rulings.md`: shared variables are namespaced; named current groups include context `$tokens/$window/$percent` renamed to `$contextTokens/$contextWindow/$contextPercent`, token categories renamed to `$inputTokens/$outputTokens/$cacheReadTokens/$cacheWriteTokens`, plus `$totalTokens` and `$cost`. Notice kind-local `$tokens`, `$cost`, `$idle`, `$blocks` are separate.
- `openspec/changes/archive/2026-12-01-turn-token-variables/owner-rulings.md`: R1 quotes `$inputTokens` 22.2k etc. and asks for turn versions; R5 decides “A” (main model response only) and says session totals keep counting usage tools report. This explicitly distinguishes session category variables from a turn response.
- `openspec/changes/archive/2026-11-15-reshape-the-configuration/owner-rulings.md` and `2026-11-10-instruments-for-every-datum/owner-rulings.md` are potentially adjacent source/layout rulings, but not directly about the requested arithmetic. Other archive search hits for variables/cache are incidental and should not be treated as binding precedent without reading their ruling.

Note: required instruction asked every archived owner-rulings file touching session store/tokens/cost/notice/variables and exact quotes. The archive-wide search surfaced a large set; only the clearly material rulings above are listed and some supporting passages were located in associated research/proposals rather than fully read from the ruling files. Exhaustive archive-by-archive quotation is a remaining research gap, not evidence of no further rulings.

## taiknr (question 7)

Read `taiknr/src/use-cases/publish-figures.ts` and `ports.ts`. `FigureSet` has context tokens/percent, held-back tokens, archive/count/lifetime figures, dollars and call counts. `FigureReadings` includes context, `piTotal` tokens and cost dollars. No FigureSet field counts messages, calculates pi `/session` Input (input + cache read + cache write), or detects/re-bills cache misses. It does consume pi total cost/context, but does not publish the requested new figures.

## Structure map and entry points

Directories: `.pi/marbleization/`, `docs/`, `docs/adr/`, `extensions/jefferson/{data,components/{variables,instruments,row,visuals}}`, `openspec/changes/{session-report-variables,archive}`, `tests/`.
Relevant paths include `extensions/jefferson.ts`, `startup.ts`, `data/session-data-{feed,store}.ts`, `data/notice.ts`, `components/variables/*.ts`, `shipped.ts`, `variables-report.ts`, `format.ts`, `number-format.ts`, `instrument-contract.ts`, README/docs, tests, and archive rulings listed above.

## Unknowns / questions

1. Chidi should verify exact pi 1.7 `/session` counting semantics (especially total message count and tool-call/result definitions) and cache-rebill implementation; this is explicitly delegated platform research.
2. Determine a stable session-wide cache-miss aggregate definition and pricing basis, particularly missing model rates, prompt changes, cache warm records, tool-reported usage, branch/compaction transitions, and whether cost should follow pi's detection formula or billed usage.
3. Confirm all required archived owner-rulings files and exact quotes by reading each matching ruling; this report's archive coverage is not exhaustive.
4. Read remaining variable composition/report/docs/tests to enumerate exact coverage points and lifecycle outputs; no tests or commands were run.
