# Orientation: turn-token-variables

Michael, 2026-12-01. This is a consult and approves nothing. Every gate still runs.

**What I read in full:** `owner-rulings.md`, `plan-context.md`, `research-chidi.md`, `research-eleanor.md`, and every archived `owner-rulings.md` (twenty files).

**What I checked in source:** the store, the feed and the token variables. I also checked the living specs (session-data-store, statusline, extension-source-layout), pi 1.4.0's agent loop, its session persistence and its session manager, pi's docs, pi-subagents, and taiknr.

**Baseline on this branch:**
- `pnpm typecheck` is clean.
- `pnpm test` passes 915 of 915.
- `openspec validate --all --strict` passes the four living specs. The change itself fails only because it has no deltas yet.

---

## 1. The decisions that bind this change

### Joel's rulings

| # | Decision | Where | What it binds here |
|---|---|---|---|
| R1 | Exactly five names: `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`. Each counts the same category as its session total. The session totals stay as they are. Joel's own words name what the new versions are: *"These are all session totals, not most recent turn."* | this change, R1 | The names; the tokens instrument and its default are unchanged; what a turn figure holds (see S1). |
| R2 | *"Turn means turn in the pi sense."* A turn is one assistant response and the tool calls it makes. | R2 | A cache warm, a compaction, a branch summary or a `/tree` move runs no turn. |
| R3 | The turn variables read the usage the model's response carries. They cover the main model only. No provider changes. | R3; plan-context | Partial usage is never read. taiknr does not change. See trap T1 for this ruling's false premise. |
| NM-R1 | *"number formatting belongs to the user … and works on the number a variable already hands Jefferson."* | archive/2026-12-01-number-modifiers, R1 | Each turn variable carries an unrounded `number`. |
| NM-R14 | The `/jefferson` tables keep `Variable` / `Shows`, with no number column. | same, R14 | The five new lines appear in set order, and nothing else in the report changes. |
| CI | Variables are one shared set, and bare names are Jefferson's. *"Data, variables holding information about the current pi session, available for display and instruments."* The shipped instruments stay. `$timed` shows a variable *"for 8 seconds after its value changes."* | archive/2026-11-29-custom-instruments and shared-variables, 2026-11-30 | Any instrument may name the turn variables. A turn's instant is stamped when its value changes. |
| EPI | *"Only the variables a format names can blank its instrument"*, and *"Variables are never coupled."* | archive/2026-11-16-extensions-provide-instruments | An unknown turn variable blanks only a format that names it. |
| 11-05 | *"pi is the source of truth."* *"Names live in one place … not hardcoded and strewn about."* | archive/2026-11-05-configurable-instruments | The names are declared once, in `tokens.ts` and `INSTANT_NAMES`. Count copies in prose are the strewn kind (T4). |
| 11-03 | *"Don't invent what we don't have to."* Also: *"The store holds only data a shipped instrument displays."* | archive/2026-11-03-session-data-store | No new subscription and no parallel scan. The second sentence is in tension with R1 and CI (see T5). |
| Words | Users read "row" and "instrument", never "cell" or "entry". | ADR 0015; 2026-11-16 | Docs and any printed text. |
| Config | Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task. Checks use a scratch agent directory. | 2026-11-06, inherited by every later change | The live check. |
| Live | Nothing is done until Joel has watched it work on the real thing. | workspace `AGENTS.md` | The archive waits for his observation. |

### Standing records

I checked where each came from. These record decisions; they do not prove them.

**session-data-store spec:**
- "Unknown is a distinguished value": no zero and no stale value stands in for unknown.
- "Freshness never exceeds the host's delivery" and "Expensive derivations are bounded…": the entry scan is keyed on the session and leaf ids, never on a turn boundary.
- "A pushed change that alters displayed data results in a repaint": a turn boundary that changes the totals requests a repaint.
- "Store data does not survive a session replacement": the store re-seeds its usage-derived data from the new session's entries.

**statusline spec:**
- "Nine of Jefferson's variables carry a number". Its table is the one home for which names carry a number (my M19).
- "The tokens instrument": `$totalTokens` is the sum of the four counts, never a provider's `totalTokens`, and it covers the whole session, not one branch.

**extension-source-layout spec:** `components/variables/` holds one datum group per file, plus *"the count formatter two of them share"* (lines 528–529).

**ADRs:** 0011 (the injected clock), 0020 (only a named variable blanks its instrument), 0023 (the shared set), 0027 (`$timed` counts from `changedAt`), 0028 (number modifiers).

**`AGENTS.md`:** a new datum enters through `data/`, and its name goes in its datum group's file. Only erasable TypeScript is allowed. CI runs on Node 22 and on Node 26.

---

## 2. What the change must not touch or foreclose

- **The session totals.** Leave alone the scan's sources (`session-data-store.ts:75-93`), the `$totalTokens` sum, the tokens instrument's `$totalTokens` default and its `Tokens:` label (R1).
- **The notice path.** It stays dormant unless a placed format names `$notice` (`session-data-feed.ts:79-97`; store spec "The notice's subscriptions exist only while…"). The turn reading must not ride that subscription or open it.
- **The pi pin.** `data/notice.ts` and its `shortcut:` pin to pi 1.4.0 stay untouched.
- **The provider contract.** `instrument-contract.ts`, `exports["./instruments"]` and its CI pin do not change. A provider's names are namespaced (`variable.ts:57-59`), so five new bare names collide with nothing.
- **`/jefferson`'s layout** (NM-R14).
- **taiknr** (R3; plan-context).
- **`number-format.ts`'s pinned ICU strings.** The turn variables reuse `compactCount` for their text and hand out the raw count as their number.
- **Room for a later per-turn figure,** such as a turn cost. Whatever shape the store gives the turn reading must not need undoing to add one. But nothing is added now without a reader (T7).

---

## 3. The traps (measured)

**T1. R3's "as the session totals do" is false. This is the root of Joel's one question.**
- `scanTotals` counts:
  - assistant messages;
  - tool-result usage;
  - `usage` entries (pi's cache warm writes these through `appendUsage("cache_warm", …)`, `cache-warmer.js:249`);
  - compaction and branch-summary usage.
- pi's own docs (`docs/message-types.md:177`) say a tool result's usage *"reports nested model work performed by the tool and contributes to full-session statistics, but it is not part of the main model-call usage."*
- pi-subagents writes its children's summed usage onto its tool result (`pi-subagents/src/runs/foreground/subagent-executor.js:2869-2884`). A background fleet's usage lands on the later wait tool's result (`src/runs/background/subagent-wait.js:278-281`).
- So in Joel's sessions the session totals already include subagent tokens, and "main model only" leaves them out of a turn.

**T2. "The current turn" against "the most recent turn".**
- R1's decided text says "for the current turn only". Joel's words say "most recent turn". They differ exactly between a turn's start and its response, when no final usage exists (Chidi §4).
- pi persists a message only at `message_end`, after the extensions are dispatched (`agent-session.js` 1.4.0, lines 751–768). So the entries never hold a partial.
- The design must define the datum as **the latest response's usage, held until the next response replaces it**. Otherwise:
  - a reviewer will read the store's "MUST NOT substitute a stale value for unknown" against it; or
  - a designer will blank the figure for every turn that is still running. One prompt runs many turns, so the instrument would flicker.
- Use "latest response" or "most recent turn" in the artifacts, never "current turn".

**T3. The turn-boundary repaint compares only the five totals** (`session-data-store.ts:292-301`).
- pi's failure path makes an assistant message with all-zero usage: `EMPTY_USAGE` and `handleRunFailure` in `pi-agent-core/dist/agent.js:10-17` and `368-384`, which I read in 1.4.0.
- That message leaves the totals unchanged but moves the turn figure from the previous counts to 0. No repaint is requested, which breaks "A pushed change that alters displayed data results in a repaint".
- The comparison must cover the turn reading. That requirement's body names only "the token and cost totals", so it needs a MODIFIED delta.

**T4. A requirement whose title is a count.**
- `### Requirement: Nine of Jefferson's variables carry a number` (statusline spec:2906) is cited by name at :2871 and :3528, and in the comment at `components/variables/cost.ts:6`.
- Five numbered names make the title false.
- Its own body makes the table the one home for which names carry a number, so the count in the title is a second copy of that fact.
- This needs a RENAMED (FROM/TO) to a title with no count, a MODIFIED that adds the five rows, and a MODIFIED of each requirement that cites it. There is a precedent for renaming and then modifying in the archived session-data-store change's statusline delta, lines 3–8.

Other live counts this change makes false:
- `shipped.ts:32` ("seventeen names").
- `tests/registration.test.ts:3044-3063` ("the seventeen names…", "the nine names that carry a number").
- `tests/configuration.test.ts:2236-2247` (`named.length, 17`; each instant comes from its index in `INSTANT_NAMES`, so inserting names mid-list shifts `cost` and `notice`).
- The title of the test at `tests/session-data-store.test.ts:369` ("ten datums").
- `docs/instruments.md:32,54,56`, `docs/formats.md:24,35`, `docs/extension-authors.md:212`.

Leave these alone:
- ADR 0023:20 and ADR 0024:35, which are dated records.
- `instruments.md:58` and `formats.md:49`, which count renames, not the set.

**T5. The store spec's first requirement.**
- It says *"the store holds no datum that none of them uses"* (lines 11–16), which traces to the 11-03 ruling.
- Today every store reading is read by some shipped default format. Measured with `rg defaultFormat`: `totals` is read by `$totalTokens`, and context usage by `$contextPercent/$contextWindow`.
- The turn reading would be the first that no default names.
- R1 (variables only) and CI (any instrument may display any variable) are newer than 11-03. So this needs a MODIFIED delta that counts over Jefferson's shared variables. Do not add an instrument to satisfy the old wording.

**T6. Which list of entries.**
- `getEntries()` returns file (append) order across every branch (`session-manager.js:1107-1109`).
- `getBranch()` returns root-to-leaf on the current branch (`:1062-1072`).
- The totals walk `getEntries()`. "The last assistant on the branch" would change the figure on a `/tree` move with no turn run.

**T7. Don't reuse `UsageTotals` for the turn reading.** It carries `cost`, and R1 asks for no turn cost, so that field would have no reader. Keep the four counts only.

**T8. Never read `usage.totalTokens`.** Providers fill it differently (Chidi §2: Google, OpenAI Responses and Bedrock each differ). `$turnTotalTokens` is the sum of the four counts, as `$totalTokens` is (`tokens.ts:26-28`).

**T9. Don't take the turn reading from the `message_end` event.**
- Its subscription exists only when a format names `$notice`.
- A `message_end` handler may replace the message, and the entries hold the replacement. Reading the entries gives "the same usage the session totals read" (R3) by construction.
- A resumed session fires no event to seed from, but the store spec requires re-seeding from its entries.

**T10. Test fixtures that build `Readings` by hand.**
- They are in: `session-data-store.test.ts:16,32`, `configuration.test.ts:35,787`, `row-renderer.test.ts:43`, `variables-report.test.ts:14`, `fixtures/machine-locale.ts:17`, `hidden-edges.ts`, `format.test.ts`, `instrument.test.ts`.
- A new required field breaks all of them at typecheck. The tasks must list every one.
- Whether the field is required or optional is the design's call. The domain must justify it, not the number of fixtures it touches.

**T11. Where the variables live.**
- A new datum-group file for the turn variables would make false the `compact-count.ts` header and the layout spec's *"the count formatter two of them share"*.
- Kept in `components/variables/tokens.ts`, `shipped.ts:33` "ten datum files" stays true.

**T12. Prose this change makes false.**
- The header of `components/variables/tokens.ts` ("the session's four token totals, and their sum").
- `ARCHITECTURE.md:39` ("`turn_end` compares the five totals").
- The variables table in `docs/instruments.md`.
- The tokens instrument's own header stays true.

**T13. pi 1.4.0 against 1.7.0.** Nothing on this path differs (Chidi §6). The change reads only the four counts on persisted assistant messages.

---

## 4. The question only Joel can answer

### Whether a turn's token figures include what its subagents spend

Some tools run models of their own, and in Joel's sessions the everyday case is a subagent fleet. pi records those tokens on the tool's result, separate from the main model's response. The session totals already count them.

His rulings point two ways:
- **Toward including them:** R1, "each counting the same thing its session total counts", and R2, "one assistant response and the tool calls it makes".
- **Toward leaving them out:** R3, "the turn variables read the usage the model's response carries … They cover the main model only".

R3 adds "as the session totals do", which isn't so. The session totals count subagents' tokens, pi's cache warms, and compaction and branch-summary calls.

The numbers in the steps below are only examples.

**Option A: the main model's response only.** This is my pick.
1. You place a tokens row that reads `$totalTokens · $turnTotalTokens`.
2. You ask Janet for a council, and that turn starts seven subagents.
3. The session total rises by about 3M, while the turn figure shows the main model's 60k.
4. The turn figure looks as if it missed most of what the turn cost.

**Option B: the response plus what its tool calls report.**
1. Same row.
2. A turn starts subagents.
3. While they run, the turn figure shows 60k. As each subagent's result arrives, it rises, ending near 3M.
4. You want to see how big the main model's request was, which is what taiknr trims, and you can't: the subagents' input is mixed in, so taiknr's "held back this turn" no longer pairs with the turn's input.
5. A background fleet's tokens land on the later turn that waits for it, not the turn that started it.

**Why A:**
- It follows R3's operative words and pi's own line between main-model usage and a tool's nested usage.
- The figure is fixed once the response arrives (R3's "once the model has responded") instead of rising while tools run.
- It pairs with taiknr's per-turn figure.

**Either way:**
- Cache warms, compactions and branch summaries stay out, because they are no turn (R2).
- The design states the difference from the session totals in one place.

**What changes in the design:**
- With A, the turn reading is the latest response's usage alone.
- With B, it is the latest response plus the usage on the tool results after it, up to the next response. The figure grows as tool results are written, and the turn-end repaint covers the last of them.

**Rests on:** `owner-rulings.md` R1, R2, R3; pi `docs/message-types.md:177`; Jefferson's totals scan, `session-data-store.ts:75-93`; pi-subagents `subagent-executor.js:2869-2884` and `subagent-wait.js:278-281`.

---

## 5. What is settled and what stays open

### Settled (none of these goes to Joel)

**S1. What the datum is.**
- It is the latest response's usage, held until the next response replaces it.
- It is unknown before a session's first response and after `/new`.
- After `/resume`, `/fork` and `/reload`, it is re-seeded from the session's entries.
- Sources: R1 (Joel's "most recent turn"); R3; the store spec's re-seeding rule; taiknr's sibling figure, which holds the previous request (`taiknr/src/use-cases/publish-figures.ts:54`).
- Consequence: in a fresh session, a format that names a turn variable renders nothing, label included, until the first response. This follows ADR 0020 and EPI, and matches `$sessionName` in an unnamed session. `$totalTokens` reads 0 there because an empty sum is known; a turn that has not happened is not 0.

**S2. Which response.** The last assistant message in append order across the whole session (T6). Usage entries, compactions, branch summaries, custom, user and bash messages are skipped. Tool results depend on Joel's answer in section 4. Sources: R2 and R1, the same walk as the totals.

**S3. An aborted or errored response is a turn.** Its usage replaces the figure: partial counts, or zeros from pi's failure path.
- pi emits `turn_end` with the outcome `aborted` or `error` (Chidi §1).
- The totals count that response, because `scanTotals` does not filter on stop reason.
- Sources: R2 and R1.

**S4. Text, number and instants.**
- The text is `compactCount` of the count, and the number is the raw integer.
- `$turnTotalTokens` is the sum of the four counts.
- Each count has its own instant, and `$turnTotalTokens` takes the latest of the four.
- A new turn with the same count keeps its instant, because it is compared by value.
- Sources: R1 parity with `tokens.ts`; NM-R1; CI's "after its value changes"; the store scenario "A pulled value read again unchanged".

**S5. Freshness and trigger.**
- The reading comes from the existing entry scan, under the same `(sessionId, leafId)` key, and is dropped with it.
- The repaint is guaranteed at `turn_end`, with the comparison widened as T3 requires.
- No new subscription and no `turn_start`.
- Sources: the store spec's derivation and freshness requirements; 11-03's "Don't invent".

**S6. No new instrument.** The tokens default is unchanged (R1). The store spec requirement is modified per T5.

**S7. Where the variables live.** In `components/variables/tokens.ts` (T11; `AGENTS.md`).

**S8. No provider, contract or taiknr change** (R3; plan-context).

**S9. The number table's title loses its count** (T4: one fact, one place).

**S10. Spec homes.** One home for the datum's meaning, which the statusline cites rather than restates.
- In session-data-store:
  - ADDED: the latest response's usage.
  - MODIFIED: "The store holds the data its instruments display" and the turn-boundary repaint.
- In statusline:
  - RENAMED and MODIFIED: the number table.
  - MODIFIED: the two requirements that cite it.
  - ADDED: one requirement for the five variables, citing the store requirement for which usage they count.

### Open for the council and the design

- The name and shape of the store reading: four counts, named for the domain.
- Whether it is folded into the existing scan or derived a second time under the same cache. Either way it needs one key, and one drop on disposal and on a session change.
- The wording of the renamed number-table requirement.
- Whether an ADR records what a turn figure means. This is documentation and does not block.
- Everything Joel's answer in section 4 changes.

### Prototype

None is needed. The mechanism reads entries, and the store tests already fake them through the real store (`tests/session-data-store.test.ts:48-60`, `host.entries`). So every settled behaviour can be pinned in a unit test against the real store, and no part of the design has to be built to answer a question.

---

## What this pass did not check

- I did not run pi live. Whether the host repaints the footer during a long tool call, so that a figure updates before `turn_end`, is unchecked. The guaranteed repaint is `turn_end`, which is what the totals rely on today.
- I did not check whether pi 1.7.0 dispatches the extension `turn_end` on its failure path. The pull at the next render covers it either way.
- I did not audit how every provider fills usage (Chidi's caution). The change reads only the four counts.