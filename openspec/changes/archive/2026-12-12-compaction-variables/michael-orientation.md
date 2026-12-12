# Michael's orientation: `compaction-variables`

This is a consult. It approves nothing, and every later gate still runs. I wrote it after reading the four change artifacts in full, the archived `format-arithmetic` rulings R1–R9, and all 28 archived `owner-rulings.md` files. I checked the load-bearing claims against source and against pi 1.4.0 (the dev dependency) and pi 1.9.1 (Joel's installed pi).

**Baseline in the project checkout:** `pnpm test` gives 1317 pass and 0 fail. `openspec validate --all --strict` passes all five living specs. The only failure is this change, which has no deltas yet.

---

## 1. The decisions that bind this change

| # | Decision | Where it was made | What it means here |
|---|---|---|---|
| B1 | Offer the compaction data pi gives an extension, as Jefferson variables | this change, R1 | The scope is Jefferson variables. "Compaction numbers" is Joel's own term (R6). |
| B2 | A user can measure context against the point where automatic compaction starts, wherever they now use the window | R2 | The ruling says "a user can". It grants an ability and changes no default. |
| B3 | Jefferson only, and taiknr does not change | R3 | No provider-contract change. `exports["./instruments"]` is untouched. |
| B4 | Every user is the audience | R4; format-arithmetic R4 | Nothing is shaped around Joel's own `pi-jefferson.json` or `settings.json`. |
| B5 | Publish numbers, not a pre-calculated compaction percentage. The user writes `$calc(contextTokens / compactionLimit * 100)` | R5 | The name `compactionLimit` comes from the ruling's own example. |
| B6 | Branch `format-arithmetic`, after its archive. Rides PR #34. One release, with no merge and no release until Joel says | R6; format-arithmetic R9 | See trap T1. |
| B7 | Four operators and no parentheses | format-arithmetic R3, ADR 0039 | A difference cannot be a divisor, so the limit must be published as one number (T2). My earlier `format-arithmetic` orientation said this in advance (its `michael-orientation.md`:91). |
| B8 | pi is the source of truth. Nothing reads the terminal or shells out | 2026-11-05 (`configurable-instruments`) | The settings come from pi. |
| B9 | "We never read theme files if pi provides us that access already" | 2026-11-24 (`theme-colors-as-modifiers`) | Read the settings through `pi.getSettings()`. Never use `SettingsManager.create`, which reads the files from disk. |
| B10 | "Footer on, pi setting off", recorded as "Jefferson never reads or writes pi's settings" | 2026-11-10 (`notices-in-the-footer`); `docs/notices.md`:22 | Joel's own words chose the notice switch. The broad sentence is the scribe's. His 2026-12-10 words ("Those might just be from settings, maybe?" and "use the compaction limit") revise the read half for compaction. The write half stands. |
| B11 | Only the variables a format names can blank its instrument, and variables are never coupled | 2026-11-16 rulings; ADR 0020 | This governs what the limit's unknown does (S2, T8). |
| B12 | Providers provide numbers and users format them. A Boolean is not a number | `number-modifiers` R1, R4 | Each new name hands out a raw number. Whether compaction is on is not a number. |
| B13 | Eight variable groups, and each group's painting colour | `reference-overlay` R6, `reference-look` R2 item 4 | The new names join an existing heading (S4). |
| B14 | Jefferson's meanings are drafted from what exists ("Run with what you have") | `reference-overlay` R14 | The design writes the one-line meanings. Joel is not asked. |
| B15 | New data arrive as variables, and the shipped instruments stay as they are | `custom-instruments` 2026-11-30; precedent in `turn-token-variables` and `session-report-variables` (its `design.md`:44, :67) | No new instrument and no changed default. |
| B16 | Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task | 2026-11-06 | The live check uses a scratch project. |
| B17 | Joel's live observation comes before the archive, and the merge waits for his go | 2026-11-08; workspace `AGENTS.md` | The live check is a gate (O5). |
| B18 | Review loops stop at the first clean round, capped at 10 | `reference-instruments-and-rows` R7 | Process. |
| B19 | Documentation never blocks a feature | Joel's standing ruling | Every finding in T13 is minor. |
| B20 | The living store contract | `session-data-store` spec: "A read is synchronous and total" (:40), "Unknown is a distinguished value" (:62), "Freshness never exceeds the host's delivery" (:83), "Expensive derivations are bounded…" (:128), "The store holds the data its instruments display" (:9) | No throw, no repaint from a read, one derivation per render, and a freshness statement for every datum. The store holds no datum that no variable uses. |
| B21 | Each copied pi rule carries a `shortcut:` comment pinned to the pi version it was checked against. The four copies pin 1.4.0 | `AGENTS.md` "pi's rules, copied" | A new copy pins 1.4.0 as well (S10). |
| B22 | A variable's own requirement holds its name and its number | ADR 0032; the statusline spec's "The message counts are variables" (:5027) is the shape | Spec placement (O4). |

## 2. What the change must not touch or foreclose

- **Untouched.**
  - The provider contract and `exports["./instruments"]`.
  - taiknr.
  - Every shipped instrument and default, including `context`'s `$contextPercent/$contextWindow`.
  - `$contextPercent` and `$cachedPercent`.
  - The `$calc` grammar.
  - `number-format.ts`'s pinned ICU strings.
  - The eight headings and their colours.
  - The Calculations group's live example, `$calc(cost * 100)` (`reference-modifiers.ts`:86).
  - The pin on the four existing copied rules.
- **No new host subscription.** `session_compact` stays notice-only and dormant (`session-data-feed.ts`:94-98). Every reading below is pulled.
- **Never write pi's settings.**
- **Do not foreclose** a later Jefferson-owned flag for "automatic compaction on" or "compacting now". The limit's text must never carry an English word such as `off`, which would also break the 2026-11-10 "no English inside a value" ruling.

## 3. The traps

**T1. The `format-arithmetic` archive is not committed.**
- `git status` shows `D openspec/changes/format-arithmetic/*` beside an untracked `openspec/changes/archive/2026-12-11-format-arithmetic/` and modified `openspec/specs/*`.
- R6 builds this change "after that change is archived there".
- The archive must be committed on its own before this change's first commit. Otherwise this change's commits carry the archive.

**T2. The limit must be one published number. Measured.**
- `parseFormat` refuses `$calc(contextTokens / (contextWindow - 16384) * 100)` with "writes parentheses inside a calculation" (`format.ts`:307).
- It accepts `$calc(contextTokens / contextWindow - 16384 * 100)`, which computes the wrong thing.
- `$calc(contextTokens / compactionLimit * 100)` is refused today only because the name does not exist.

**T3. The brain card's premise that pi's resolution must be copied is false.**
- `pi.getSettings()` is raw (`settings-manager.js`:342, `structuredClone`), and neither `pi` nor `ctx` exposes the resolver. But pi's own resolver is on the package's public export: `SettingsManager` with `static inMemory` and a public `getCompactionSettings(model?: Pick<Model,"provider"|"id">)` (`dist/index.d.ts`:22; `settings-manager.d.ts`:70, :134 in both 1.4.0 and 1.9.1).
- pi's extension loader aliases `@earendil-works/pi-coding-agent` to the running pi's own entry (`loader.js`:65-74). Jefferson already imports a runtime value from that package (`copyToClipboard`, `startup.ts`:7).
- **Measured in a scratch script against both versions:** `SettingsManager.inMemory(live.getSettings()).getCompactionSettings(m)` equals the live manager's answer for four model keys on Joel's merged settings:
  - `anthropic/claude-opus-5-5` gives reserve 600000.
  - An unknown model gives 16384.
  - `undefined` gives 16384.
- **Cost:** 20 µs per call, of which `getSettings` is 5 µs.
- The resolution body is byte-identical between 1.4.0 and 1.9.1 (`diff`). pi does not export the cache-miss or usage-totals rules (checked `index.d.ts`), which is why those four copies were forced. This one is not forced.

**T4. pi's resolver throws on an invalid setting. Measured.**
- It throws for `reserveTokens` of -1, `"x"` or 1.5, and for a non-object override entry.
- The store contract forbids a read that throws (B20). Catch the throw, and the reading is unknown.

**T5. `enabled` comes back raw. Measured.**
- `{"enabled":"no"}` resolves to `enabled: "no"`.
- pi tests it by truthiness (`if (!settings.enabled)`, `compaction.js`:173-177; `agent-session.js`:2539-2541 in 1.9.1). A design that tests `=== false` diverges from pi.

**T6. `pi.getSettings()` throws on a stale extension context.**
- See `assertActive`, `loader.js`:117-152 and :354-356.
- The read must be a reader the store drops at release, as `readUsage` is (`session-data-store.ts`:457-470). It must never be a captured call outside the store's readers.

**T7. `compactCount` mis-writes negatives. Measured.**
- `compactCount(-400000)` returns `"-400000"`, against `"400k"` for the positive value (`compact-count.ts`:8).
- When the reserve is at least the window, the limit is at or below 0. This happens in practice: a global 600k reserve with a switch to a 200k model gives −400k, and pi then compacts at every check.

**T8. An operand with no value blanks the whole instrument.**
- Both `$calc` (`format.ts`:953) and `$bar(...)` (`format.ts`:1050) do this. The living scenario "A named bar with no usage" (statusline spec, around :1986) pins it.
- With S2, an instrument that names `compactionLimit` disappears, label included, while automatic compaction is off.

**T9. After a compaction, pi reports no context-token estimate until the next response.**
- `contextTokens` has no number until then (`context.ts`:11; Chidi Q3).
- So `$calc(contextTokens / compactionLimit * 100)` shows `?` and a bar draws 0. That is existing behaviour, and the docs should say so beside the R2 example.

**T10. Two models in pi's trigger.**
- pi keys the settings on the selected model, `this.model`, which is `ctx.model` (`agent-session.js`:2539, and :491-493 between turns).
- It takes the window from the physical model that answered (`agent-session.js`:2551-2552). That is the window `getContextUsage()` reports (Chidi Q3).
- I did not run a virtual-model case. I read it from source only.

**T11. A ninth variable heading needs a painting colour.** `HEADING_COLOURS` is keyed by `keyof typeof HEADINGS`, and the compiler refuses a heading without a colour (`reference-variables.ts`:29-46). The colours are Joel's approved mock.

**T12. Jefferson's own variables cannot be flags.** `isBoolean` and `booleanValue` take no readings, and "Jefferson's own variables never carry it" (`variable.ts`:31-44). A variable for "automatic compaction is on" would be new mechanism across ADR 0030, the settings check and the reference.

**T13. Documentation this change makes false.** Each item is minor under B19.
- `docs/notices.md`:22, "Jefferson never reads or writes pi's settings".
- `AGENTS.md`:53 and :55, the live counts "Four files… five hits… all four", if S6's one copy lands.
- `docs/notices.md`:24 still names `showCacheMissNotices`, which pi 1.6.1 replaced with `notices.*` (Chidi's changelog table). This drift predates the change, but it sits in the paragraph being edited.

**T14. Test seams.**
- `fakePi` has no `getSettings` (`tests/session-data-feed.test.ts`:14-28).
- `Readings` literals appear in about 10 test files (`rg cacheRebilling`).
- `tests/jefferson.test.ts`:794-862 pins every shipped file and its exports.
- `tests/reference-content.test.ts`:95-101 lists the datum files by heading.
- The real pi 1.4.0 resolver runs under `node --test` from the dev dependency, so no test needs to fake it.

**T15. The premises in `plan-context.md` need correcting.**
- A `CompactionEntry` has no `reason` and no `willRetry`; they exist only on the live events (Chidi Q4). No variable can read the reason from the branch.
- T3 corrects "copy the resolver".

**T16. The `/settings` toggle in a live check.**
- It writes Joel's global `settings.json` (`setCompactionEnabled` → `save()`, `settings-manager.js`:667-673 and :487-497).
- A trusted project's `compaction.enabled` would win the merge and mask the toggle.

## 4. Questions only Joel can answer

**None.** I checked every candidate against this change's R1–R6, `format-arithmetic` R1–R9, the other 27 archived `owner-rulings.md` files and the standing rulings in `plan-context.md`. Each candidate is settled below by a ruling, a precedent I approved, or a measurement:

- which variables to publish, and their names (S1)
- what shows while automatic compaction is off (S2)
- defaults and instruments (S5)
- how pi's rule is reached (S6)
- refresh (S7)
- release (B6)

The settled call Joel will notice first is S2: while automatic compaction is off, an instrument that names the compaction limit disappears. O5 puts that step in his live check, so he sees it without being asked.

## 5. Settled, and open

### Settled

**S1. Publish two names, `$compactionLimit` and `$compactions`.**
- **`compactionLimit`:** R2 needs it, and T2 shows the user cannot build it.
- **`compactions`:** it cannot be derived from anything published. Two independent statusline tools show it (ccstatusline's "Compaction Counter" and pi-context-stats). `$timed(compactions, n)` then flashes after each compaction, so a last-compaction time needs no name.
- **Not published, each for a stated reason:**
  - The reserve: `$calc(contextWindow - compactionLimit)` gives it while compaction is on, and it has no effect while compaction is off.
  - Keep-recent: no statusline use appears in the research. The store spec also forbids holding a datum no variable uses.
  - "Enabled", "compacting now" and the reason: none is a number (B12), and a flag is T12. The reason is also an English word inside a value.
  - The last compaction's `tokensBefore`: for a threshold compaction it sits just above the limit, and no statusline in the research shows it.
  - Compaction cost: already inside `$cost` and the notice's compaction kind.
- The names follow the shared-set conventions: `compactionLimit` matches `contextWindow`, a token count with no "Tokens" suffix; `compactions` matches the plural count nouns `toolCalls` and `cacheMisses`.

**S2. What `compactionLimit` reads.**
- **Its number** is pi's trigger point: the window `getContextUsage()` reports, minus the reserve pi resolves. It is not clamped, so a reserve at or above the window gives 0 or a negative, which is the arithmetic by which pi compacts at every check (T7).
- **Its text** is a compact count, as `$contextWindow` writes one.
- **It is unknown in four cases:**
  - pi reports no context usage
  - automatic compaction is off (pi's truthiness, T5)
  - pi's resolver refuses the settings (T4)
  - the store has been released
- **Why off reads unknown and not `?`:** Jefferson writes `?` only where pi's own footer prints `?` (`configurable-instruments` `design.md`:198-201). pi's footer prints nothing about a limit and only drops `(auto)` (`footer.js`:172). A derived figure with no value is unknown, as `$cachedPercent` is for a zero prompt total (`session-report-variables` `design.md`:361). Falling back to the window would be a silent guess.
- **The consequence is T8**, and the docs say how to keep a reading visible: place a window-based instrument beside the compaction one.

**S3. What `$compactions` reads.**
- It is the number of `compaction` entries on the current branch, from `getBranch()`. The session-wide `getEntries()` is not used.
- A compaction on an abandoned branch never shaped the context that `contextTokens` and `getContextUsage()` measure (Chidi Q3, Q5). Tokens and cost stay session-wide because they are spend; this count is about context.
- It is a whole number. With no compaction it reads `0`, and it is unknown only after release. This is the shape of the message counts.
- It moves with every leaf move, including `/tree`.

**S4. Both names go under the existing `Context` heading,** from their own datum file. No ninth heading is added (T11, B13).

**S5. No shipped instrument changes, and no default changes** (B2, B15).

**S6. How pi's rule is reached.**
- **Resolution** (override, then setting, then default, with pi's validation) runs through pi's own `SettingsManager.inMemory(pi.getSettings()).getCompactionSettings(model)`. It is not copied (T3, B9).
- **The trigger arithmetic is the one copy:** the truthiness gate and `window − reserve`, from `shouldCompact` at `compaction.js`:173-177. It carries one `shortcut:` comment pinned to 1.4.0.

**S7. How a reading refreshes.**
- **The limit** is pulled once per render sample, from the same `getContextUsage()` read the context names use, plus pi's live settings. It adds no subscription and requests no repaint (B20).
- **Freshness, to be written into the store spec:**
  - A `/settings` toggle shows at the next render. The in-memory merge happens synchronously (`settings-manager.js`:487-488). My scratch script called `setCompactionEnabled(false)` and the next resolve read `enabled: false`.
  - A model switch shows through `model_select`'s existing repaint.
  - A hand edit of `settings.json` shows after `/reload`, as it does for pi itself.
- **The count** joins the entry scan's datums, so it shares the `(sessionId, leafId)` key and `turnEnded`'s deep compare (`session-data-store.ts`:295-303, :444-455).
- Each name's `changedAt` is stamped at the first sample that reads a change.

**S8. Invalid settings read as unknown, with no Jefferson warning.** pi owns its settings and reports its own error at its next compaction check. Jefferson never writes them (B10).

**S9. Which model and which window.** The override key is the selected model pi passes (`ctx.model`). The window is `getContextUsage().contextWindow`. This matches pi's `_checkCompaction` (T10).

**S10. The pin is 1.4.0.** The rule and the resolver are identical in 1.4.0, 1.9.1 and 1.10.0 (Chidi's diffs, and my `diff` of 1.4.0 against 1.9.1).

**S11. Documentation.** The sentence in `docs/notices.md` narrows to "never writes" (B10). An ADR records that Jefferson reads pi's compaction settings through pi's own resolver, and why. Both are minor (B19).

**S12. Delivery.** The `format-arithmetic` archive is committed first (T1). The change then rides PR #34, with no merge, no release and no release label. Joel's live check comes before the archive.

### Open for the council and the design

**O1. Where the code lives.**
- The resolver call and the copied arithmetic could go in one new `data/` file or in the feed. The design also chooses the reading's shape in `Readings`.
- Constraints: the store contract (B20); `data/` imports no file outside itself; no throw (T4, T6).

**O2. How a negative limit is written** (T7). Either the shared `compactCount` learns negatives (no current caller passes one), or the limit formats its own text. Pin it in a scenario.

**O3. Where the branch walk sits.** `getBranch()` is a second host read beside the scan's `getEntries()`. The store's comment "one read serves both walks" (`session-data-store.ts`:296) must stay true or be restated.

**O4. Spec placement.**
- In the statusline spec, one requirement for the two names, in the shape of "The message counts are variables". Measure each paragraph under 500 characters.
- In `session-data-store`, requirements for the settings reading's freshness and for the branch count.
- Change the "Unknown is a distinguished value" scenarios only if the design needs to.

**O5. Live-check steps for `tasks.md`.** Run them in a scratch trusted project whose `.pi/settings.json` sets a model override and leaves `compaction.enabled` out (T16). Its `.pi/pi-jefferson.json` places `$bar(contextTokens / compactionLimit * 100)`, `$compactionLimit` and `$compactions`.
- Switch to a model with an override and to one without.
- Toggle automatic compaction off in `/settings`, see S2's blank, then toggle it back on. The toggle writes Joel's global file.
- Run `/compact`, and watch `$compactions` rise and `contextTokens` read `?`.
- Use `/tree` to move to a branch with fewer compactions.
- Open `/jefferson` and check the Context group.

**No prototype is needed.** Scratch probes and source already settle every runtime question:
- that pi's resolver is reachable and matches the live manager
- what it costs per call
- that a toggle is visible on the next read
- the throws
- the parse refusal

Only the virtual-model case (T10) is unrun. Its behaviour follows from the same two sources pi reads, and the live check does not need it.

### What this orientation did not cover

- I ran nothing inside a live pi session.
- The claim that a render follows a `/settings` close comes from reading source, and O5 checks it.
- I did not exercise the prior-art projects; they come from Chidi's report.
- My scratch scripts lived under `mktemp -d` and are removed.