# Orientation: session-report-variables

Michael, 2026-12-01. This is a consult. It approves nothing, and every gate still runs.

**What I read in full:** `owner-rulings.md`, `plan-context.md`, `research-chidi.md`, `research-eleanor.md`, and all 22 archived `owner-rulings.md` files. The other three archived changes have no rulings file. I also read the turn-token change's orientation, which set the precedent here.

**What I checked in source:**
- In Jefferson: the store, the feed, the notice rule, the token, cost and context variables, `shipped.ts`, the three living specs this change touches, `ARCHITECTURE.md`, `docs/instruments.md`, and the tests that build `Readings` by hand.
- In pi: 1.4.0 (the pinned version) and 1.7.0 (the one Joel runs). I read `cache-stats.js`, `getSessionStats`, `handleSessionCommand`, message persistence, `ModelRegistry.find`, the package exports and the `user_bash` event.
- In pi-agent-core 1.4.0: the failure path.

**Baseline on this branch (HEAD = `main` = `87ca0b3`):**
- `pnpm typecheck` is clean.
- `pnpm test` passes 1011 of 1011.
- `openspec validate --all --strict` passes the four living specs. The change fails only because it has no deltas yet.

---

## 1. The decisions that bind this change

### Joel's rulings

| # | Decision | Where | What it binds here |
|---|---|---|---|
| R1 | The `/session` numbers Jefferson lacks: the message counts (Total, User, Assistant, tool calls, tool results), pi's token Input, Uncached and cached percentage, and Cache Re-billed (dollars, tokens, misses). | this change, R1 | The list. Cached, "written to cache", Output, Total and Cost Total already exist as `$cacheReadTokens`, `$cacheWriteTokens`, `$outputTokens`, `$totalTokens` and `$cost`. That holds because Jefferson's scan (`session-data-store.ts:105-131`) sums the same sources as pi's `getSessionStats` (`agent-session.js` 1.4.0 `:3445-3499`). |
| R2 | No variable for the session file, the session ID or cache warming. | R2 | Nothing for warming mode or status. Cache-warm usage entries still feed pi's miss rule as the previous request, as the notice copy does today (`notice.ts:106-116`). |
| R3 | Add the rest as variables an instrument's format can name. | R3 | Variables only: no new instrument, and no change to the defaults. That makes eleven new names. |
| 11-05 | "pi is the source of truth." "Don't invent what we don't have to." The ruling's record also says: use pi's own names. | archive/2026-11-05-configurable-instruments | The numbers are pi's, by pi's rules. The names lean on pi's words (see §4). |
| 11-10 | No English inside a value. `$blocks` is `2`, and the kind's text carries the noun. Jefferson never reads pi's settings. | archive/2026-11-11-notices-in-the-footer | The miss count is a bare number. The re-billed figures do not depend on pi's notice setting, and neither does pi's report. |
| 11-16 | "Only the variables a format names can blank its instrument." "Variables are never coupled." | archive/2026-11-16-extensions-provide-instruments; ADR 0020 | An unknown new variable blanks only a format that names it. |
| 11-30 | One shared set; bare names are Jefferson's. The shipped instruments stay. `$timed` counts from the value's last change. The `/jefferson` command lists every variable in one table per namespace. | archive/2026-11-29-shared-variables, custom-instruments | Every new name belongs to the shared set, carries `changedAt`, and appears in `/jefferson`. |
| NM-R1, R8, R14 | Variables hand out raw numbers and users format them. `percent` reads a 0–100 scale. The `/jefferson` tables keep `Variable` / `Shows` and add no number column. | archive/2026-12-01-number-modifiers | Each new number is unrounded. The percentage is 0–100. The report gains lines, and its layout does not change. |
| Turn R1, R5 | `$inputTokens` and its siblings are session totals. A turn figure counts the main model only, and the session totals keep counting tool-reported usage. | archive/2026-12-01-turn-token-variables; ADR 0031 | The derived token figures come from the session totals, so they include tool-reported usage. pi's report does the same (Chidi Q2). |
| Config | Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task. Checks use a scratch agent directory. | 2026-11-06, inherited by every later change | The live check. |
| Live | Nothing is done until Joel has watched it work on the real thing. | workspace `AGENTS.md` | The archive waits for his observation. |

**Conductor scope calls (the conductor's to make, as precedent shows):**
- pi's per-model cost breakdown is out. It is a list, not one value, and Janet's R1 list never named it.
- The `/jefferson` command does not change. An overlay for it is a later change.

### Standing records

I checked where each came from.

**session-data-store spec:**
- `:9-16`: a datum enters the store when a variable shows it or derives from it. The turn change rewrote this to count over variables, so the 11-03 "shipped instrument" wording no longer binds.
- "Unknown is a distinguished value."
- "Expensive derivations are bounded…": the entry scan is keyed on `(sessionId, leafId)`.
- "Store data does not survive a session replacement."
- "A pushed change… results in a repaint" (`:207-238`).
- The cache-miss notice requirements (`:459-506`).

**statusline spec:**
- The tokens instrument (`:417-451`): whole session, compact counts.
- The cost instrument (`:453-474`).
- "One table lists the variables and which carry a number" (`:2906`). The table is the one home of that fact.
- "A command lists every variable" (`:3501`).

**extension-source-layout spec:** `components/variables/` holds the variable model, one datum group per file, and "the count formatter two of them share" (`:335`, `:528-529`).

**`AGENTS.md`:**
- A new datum enters through `data/`, and its name goes in its datum group's file.
- `data/notice.ts` carries the pi 1.4.0 `shortcut:` pin.
- Only erasable TypeScript is allowed.
- CI runs on Node 22 and on Node 26.

---

## 2. What the change must not touch or foreclose

- **The session totals.**
  - Leave their sources and `$totalTokens` alone.
  - **What `$inputTokens` means does not change:** it stays the input category on its own. Joel's own row pairs `$turnInputTokens` with the session figures.
- **The turn variables and ADR 0031.** The new token figures are session-only.
- **The notice path's behaviour.**
  - Its subscriptions open only when a placed format names `$notice` (`session-data-feed.ts:79-97`).
  - It skips aborted and errored responses (`notice.ts:144`).
  - It keeps its display gate (`:147`) and its one notice slot.
  - Its code may share pi's rule (§3 T1). What it shows must not change.
- **The pi pin.** 1.4.0 and its `shortcut:` comment stay, and they move with the rule if the rule moves. Nothing this change reads differs in 1.7.0: `cache-stats.js` is byte-identical (I ran `diff`), and `getSessionStats` and the report body are identical apart from line numbers.
- **The provider contract.** `instrument-contract.ts`, `exports["./instruments"]` and its CI pin stay. Provider names are namespaced, so the new bare names collide with nothing.
- **taiknr.** It publishes none of these numbers (Eleanor Q7; R3's check).
- **`number-format.ts`'s pinned ICU strings.** The new default texts use `compactCount` and `toFixed`, not `Intl`.
- **The later `/session` overlay change.** The new store data should be the data that overlay reads, not a second model it would have to undo. Nothing is added for it now, because nothing would read it.

---

## 3. The traps (measured)

**T1. Two copies of pi's miss rule.**
- pi's notice and pi's session total run one `scan` (`cache-stats.js:54-111`). `detectCacheMiss` is `detectMiss(scan(entries).prev, …)` (`:109-111`), and `computeCacheWaste` is `scan(...).totals` (`:94-96`).
- Jefferson's `previousRequest` (`notice.ts:98-122`) is that `scan` with the totals removed.
- A second walk that copies the resets, the cache-warm predecessor and the noise floor again would give the rule two homes.
- The remedy is one copy of pi's `scan` that yields both the previous request and the totals, used by the notice and by the session figure.

**T2. The notice's gates must not leak into the total.**
- pi's total has no stop-reason check (`cache-stats.js:77-86`) and no display gate.
- The notice skips aborted and errored responses (`notice.ts:144`) and anything under 20,000 tokens or $0.10 (`:147`).
- Building the total out of `missNotice` gives the wrong count.
- Consequence for users: `$cacheMisses` can be larger than the number of notices they saw. pi's report and pi's transcript differ the same way (Chidi Q4).

**T3. The price lookup only exists while `$notice` is placed.**
- The feed builds `cacheReadRate` inside `openNotice` (`session-data-feed.ts:84-92`). It is the only cache-read-rate lookup Jefferson has.
- The session figure needs the rate on every scan, whatever is placed, and for **each past message's own** provider and model (`cache-stats.js:32-34`). Today's lookup gives one number for the message just ended.
- The lookup must become one reader the store takes at creation, used by both the notice and the scan. The `/ 1_000_000` conversion lives there and nowhere else.
- That reader is a read, not a subscription, so the notice's dormancy still holds.
- `ModelRegistry.find` runs `runtime.getModel`, which is a synchronous array `find` (pi-ai 1.4.0 `models.js:121-123`).

**T4. The `turn_end` repaint compares fields one by one.**
- `turnEnded` compares the five totals and the latest response's usage, and nothing else (`session-data-store.ts:344-363`).
- On pi's failure path an assistant message carries zero usage (`EMPTY_USAGE`, pi-agent-core 1.4.0 `agent.js:10`, `:368-375`). After a failed prompt, the user and assistant counts move while the totals and the latest response stay the same, so no repaint is requested. The store spec says the store must request one.
- This is the same class as the turn change's T3. Fix it once: compare the whole scan result by value, so a future field cannot be left out.

**T5. Total is not the sum of the roles.**
- `getSessionStats` counts every entry of type `message`, whatever its role (`agent-session.js` 1.4.0 `:3459-3461`).
- pi also persists `system` messages (`:762-767`) and `bashExecution` messages (`:3202`, `:3230`) as `message` entries.
- Custom messages go to `custom_message` entries (`:760`) and are not counted.
- Joel's screenshot shows this: 67 ≠ 7 + 32 + 27.
- Tool calls are the `toolCall` blocks in an assistant message's `content` array, counted only when `content` is an array, and counted on aborted and errored responses too.

**T6. A `!command` changes Total with no event after it.**
- `user_bash` fires before the command runs (`extensions/types.d.ts:897-906`), and the result is appended afterwards.
- The scan finds it at the next render, as it finds a cache-warm `usage` entry today (store spec, "An append no turn boundary announces").
- The design must not promise more than that.

**T7. The cached percentage with nothing sent is `NaN%`.** I measured `(0/0*100).toFixed(1)+"%"` and it gives `NaN%`. §5 S8 settles what it reads instead.

**T8. `$inputTokens` is not pi's Input.**
- In Joel's screenshot, pi's Input is 1,282,049. Jefferson's `input` count is 78, because Uncached 87,490 minus the 87,412 written to cache leaves 78.
- `docs/instruments.md:41` describes `$inputTokens` as "The tokens sent". Beside pi's Input that reads as the same thing. The docs must word the two apart.
- This is documentation only, so it is minor, but it is certain.

**T9. Live counts this change makes false.**
- `shipped.ts:31-33`: "twenty-two names", and "ten datum files" if new files are added. This is a code comment, so it is fixed in the change. Prefer removing the count to updating it.
- `docs/instruments.md:32,61,63` ("twenty-two", "Fourteen… the other eight") and `docs/extension-authors.md:212` ("Fourteen"). The table in `docs/instruments.md` is the home of that fact; the remedy is to remove each count, not update it.
- `tests/configuration.test.ts:2244` ("twenty-one instants") and `:2258` (`named.length, 22`).
  - Each expected instant comes from its index in `INSTANT_NAMES` (`:2245`), so inserting names in the middle of the list shifts `cost` and `notice`.
  - The completeness check should compare against the set's own keys, not a number.
- If a third datum file uses `compactCount`, two statements go false: `compact-count.ts:1` ("two datum groups share") and the layout spec's "the count formatter two of them share" (`:528-529`). The same holds for any second shared formatter file under `:335`.

**T10. Fixtures and call sites a type change breaks.**
- Eight files build `Readings` by hand: `configuration.test.ts`, `fixtures/machine-locale.ts`, `format.test.ts`, `hidden-edges.ts`, `instrument.test.ts`, `row-renderer.test.ts`, `session-data-store.test.ts` and `variables-report.test.ts`.
- `createSessionDataStore` has 6 call sites: the feed and five tests.
- `messageEnded(` has 15 references, which matters if its rate parameter goes away (T3).
- The tasks must list every one.

**T11. Spec text that lists the scan's outputs.** Each list below is incomplete once message counts and re-billing exist:
- session-data-store, "A pushed change…" (`:209`): "the token and cost totals or the latest response's usage".
- "Expensive derivations…", scenario "Two renders over one session's entries" (`:159-163`).
- "Store data does not survive…": "the usage-derived datums" (`:195-197`). Message counts are not derived from usage.

Name the scan's output once, as "every datum the entry scan yields", so the next datum does not reopen these three.

**T12. One statement of the miss rule in the specs.** "A cache-miss notice is the miss pi's own notice names" (`:459`) states the noise floor, the resets and the price fallback alongside the notice's display gate. A requirement for the session total must cite one statement of the rule, not restate it.

**T13. One dollar format.**
- `$cost` writes `$${toFixed(3)}` (`cost.ts:8`), and pi's Re-billed line uses the same form (`interactive-mode.js` 1.4.0 `:5624`). So the re-billed dollars and `$cost` share one text rule, which needs one home.
- The same applies to a percentage: one decimal and `%` (`context.ts:19`; pi `:5596`).

---

## 4. The question only Joel can answer

### What the eleven new variables are called, and whether pi's "Input" gets a new name or takes over `$inputTokens`

Users type these names in their configuration file, and renaming one later breaks that file. Joel named the turn variables himself and approved the shared-variable table, and no ruling names these eleven. Here is the full set I would pick, with each name's reason:

| pi's report line | Name | Why |
|---|---|---|
| Messages: Total | `$totalMessages` | pi's own name. It pairs with `$totalTokens`. |
| User | `$userMessages` | pi's own name |
| Assistant | `$assistantMessages` | pi's own name |
| Tools: N calls | `$toolCalls` | pi's own name |
| Tools: N results | `$toolResults` | pi's own name |
| Tokens: Input | `$promptTokens` | pi's own name for that line. `$inputTokens` already means the narrower count. |
| Uncached | `$uncachedTokens` | pi's label |
| Cached (93.2%) | `$cachedPercent` | pi's label, and it pairs with `$contextPercent` |
| Cache Re-billed: dollars | `$rebilledCost` | "Re-billed" is the word in pi's report and in Jefferson's own miss notice. It pairs with `$cost`. |
| Cache Re-billed: tokens | `$rebilledTokens` | It pairs with the other `…Tokens` names. |
| Cache Re-billed: misses | `$cacheMisses` | The bare count. The word "misses" goes in your format. |

The one real choice inside this is pi's **Input**.

**Option A: pi's Input gets a new name, `$promptTokens`, and `$inputTokens` keeps its meaning.** This is my pick.
1. You read pi's report and see Input 1,282,049.
2. You write `Input: $inputTokens` in a format.
3. The footer shows `Input: 78`, because `$inputTokens` counts only what was neither read from cache nor written to it.
4. You check the variables table and find `$promptTokens`.

**Option B: pi's Input takes the name `$inputTokens`, and today's count gets a new name.**
1. A configuration file writes `$inputTokens` today.
2. After the upgrade it loads with no warning, because the name still exists.
3. It now shows a number thousands of times larger under the same name, and nothing said so.
4. Your own row's `$turnInputTokens` still means the narrow count, so the turn figure and the session figure no longer pair.

**Why A:** a rename that leaves the old name valid with a new meaning is never refused, so the change is silent. A new name costs one docs lookup.

**What changes in the design:**
- The names, everywhere.
- With B, a rename of `$inputTokens` and its own upgrade note.

**Rests on:**
- this change's R1 and R3;
- the shared-variables table of 2026-11-30 (`$input` became `$inputTokens`);
- turn-token R1 (Joel's `$inputTokens` example);
- the 2026-11-05 record "use pi and pi-tui's own names";
- pi `interactive-mode.js` 1.4.0 `:5592` (`promptTokens`, printed as "Input");
- Joel's live row, which names `$turnInputTokens`.

---

## 5. What is settled and what stays open

### Settled (none of these goes to Joel)

**S1. Whose numbers they are.** pi's `/session` numbers, by pi's rules, over the whole session file in append order across every branch, with `getEntries()` and not `getBranch()`.
- Sources: R1, R3, 11-05, Chidi Q1–Q3, and the tokens requirement's "whole session, not one branch".
- `/tree` does not lower the counts. `/resume` re-seeds them from the file, as the totals do.

**S2. What is new.** Eleven names (R1, R3). No turn versions, no per-model list and no warming figure: nothing asked for them, and nothing would read them.

**S3. Three derived token figures.** Prompt (`input + cacheRead + cacheWrite`), uncached (`input + cacheWrite`) and the cached percentage (`cacheRead / prompt × 100`). Source: pi `:5592-5598`.
- They are computed in the tokens datum file from the existing `totals`, as `$totalTokens` is (`tokens.ts:35-43`).
- They add no store datum.

**S4. Message counts and the re-billed figures are store data.** They come from the one entry scan under the existing `(sessionId, leafId)` key. That is the store spec's derivation requirement and `AGENTS.md` step 3, and it follows the turn change's one-walk precedent. No new subscription.

**S5. One copy of pi's `scan` serves both the notice and the total** (T1). The notice keeps its gates and the total has none (T2). Everything stays in `data/`.

**S6. One cache-read rate reader, priced per message's own model** (T3).

**S7. Text and number.**
- Every number is raw and unrounded (NM-R1).
- The re-billed tokens and the derived token counts are compact counts (the tokens requirement's parity).
- The re-billed dollars use `$cost`'s text (T13).
- The percentage reads one decimal and `%`, and its number sits on the 0–100 scale (NM-R8). So `$bar(cachedPercent)` draws the hit rate.
- The miss count is a bare number (11-10).
- All eleven carry a number, so they join the "yes, unrounded" row of the one number table.

**S8. Known zero versus unknown.**
- A sum or a count reads `0` in a session with nothing to count. That is the precedent of `Tokens: 0` and `Cost: $0.000` (statusline `:441-444`, `:468-470`).
- The cached percentage is unknown while the prompt total is 0, because a ratio with nothing under it has no value (T7; "Unknown is a distinguished value"). The turn variables before the first response are the precedent.
- Consequence for users: a format that names it renders nothing, label included, until the first response (ADR 0020).
- After disposal, everything reads unknown.

**S9. pi's report gates are presentation, not values.**
- pi hides the Cached and Uncached lines without cache activity (`:5594`), hides the Re-billed line at zero (`:5619`), and drops the dollar part under $0.0001 (`:5623`).
- A variable has no "hidden" state. So with no cache activity the figures read `0.0%` and the uncached count. With no misses they read `$0.000`, `0` and `0`.
- A user who wants the figure only when it moves writes `$timed(rebilledCost, 10)`.

**S10. Instants.**
- Each new store datum gets its own entry in `INSTANT_NAMES`, and each new variable hands out `changedAt`. The configuration test checks this for every variable.
- A derived figure counts from the latest of its inputs, as `$totalTokens` does (`tokens.ts:39-42`).

**S11. Repaint.**
- The `turn_end` comparison covers the whole scan result (T4).
- A user message or a `!command` append is picked up at the next render and gets no guaranteed repaint (T6).

**S12. Nothing else moves.**
- No new instrument. The tokens and cost defaults are unchanged (R3; store spec `:11`).
- No provider, contract, taiknr or pin change.
- `/jefferson` gains eleven lines. Its layout and its code stay as they are (NM-R14; conductor scope).

**S13. Where the specs record it.**
- **session-data-store:**
  - ADDED: the message counts.
  - ADDED: the session's re-billing, citing one statement of pi's miss rule (T12).
  - MODIFIED: the repaint requirement, the derivation scenario and the replacement re-seed (T11).
- **statusline:**
  - ADDED: the variables, citing the store requirements.
  - MODIFIED: the number table.
- **extension-source-layout:** MODIFIED only if the "two of them share" sentence or the `:335` file list changes (T9).

### Open for the council and the design

- Everything Joel's answer in §4 changes.
- The store's reading shapes and names. Group them by domain concept, never by data type (`AGENTS.md`), and fold message counts into neither `UsageTotals` nor `ResponseUsage`.
- Where pi's `scan` copy lives:
  - in `notice.ts`, or in a `data/` file named for pi's `cache-stats`;
  - wherever it lands, the `shortcut:` pin goes with it, and `AGENTS.md`'s "`data/notice.ts` copies pi's rule" follows. That last edit is documentation only.
- Whether the notice reads its previous request from the store's cached scan or walks the entries itself on `message_end`.
- The text of the message counts and the miss count: a compact count (my lean, since it is Jefferson's footer convention and `|group` gives pi's form) or a bare integer. Also the home of each shared text formatter (T9, T13).
- Which datum-group files the new names live in, keeping one group per file.
- Whether the scan's header pins its copy of `getSessionStats`, which covers both the totals and the counts.
- The order of the new names in the shared set. That order is also the `/jefferson` order.
- Whether an ADR records "Jefferson's session figures are pi's report's, gates aside". That is documentation and does not block.

### Prototype

None is needed. Every settled behaviour can be pinned against the real store with faked entries (`tests/session-data-store.test.ts:48-78`, `host.entries`) and a faked rate reader, so nothing has to be built to answer a question.

---

## What this pass did not check

- I did not run pi live. Whether the host repaints the footer after a `!command` or a user prompt, before `turn_end`, is unchecked.
- I did not check whether pi 1.7.0 dispatches the extension `turn_end` event on its failure path. The pull at the next render covers it either way.
- I did not check how a registry refresh (an edit to `models.json`) changes a past miss's price. The scan is keyed on the leaf, so a refreshed price takes effect at the next append. pi recomputes its report each time `/session` runs. This affects only a miss on a message that read nothing from cache.
- I did not open the session file behind Joel's screenshot. The 67th message's role is inferred from source (T5), not read.
- One pre-existing problem, also true on `main`: `README.md:11` and `docs/configuration.md:330` say "the current release renames nine variables", which was no longer true after 0.21.0. That is documentation only, for the docs pass.