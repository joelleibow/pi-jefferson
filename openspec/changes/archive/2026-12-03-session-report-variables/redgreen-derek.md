# Red/green spike: session-report-variables

Every check the design and the three deltas imply was proved red at `87ca0b3` and green with the
smallest change the design specifies — 38 checks, 34 red at the base and 4 already green (pins) — and
the existing suite stays at 1011 of 1011 with no assertion bent; one scenario's arithmetic does not
reproduce and is the one thing in this report that needs a decision (Gaps 1).

## How the spike ran

- **Base:** `87ca0b3` (`main`, 0.21.0) plus this change's documents, which are untracked. The project's
  own checkout was never edited: `git status --porcelain` before and after shows only
  `?? openspec/changes/session-report-variables/`, no staged paths, and `git log -1` is still `87ca0b3`.
- **Two full copies under `mktemp -d`**, each made with `rsync -a --exclude node_modules --exclude .git`
  and each installed inside itself with `pnpm install` (the shared content-addressable store, never a
  link to another checkout):
  - `/tmp/srv-base.TU7dNt` — the base tree, used only to record the reds.
  - `/tmp/srv-spike.NrOUEk` — the tree the change was built in.
- **The checks** are one file, `tests/spike-session-report.test.ts` (606 lines, 38 `test()` calls). It is
  written against the *design's* seams — `Readings`, `createSessionDataStore`, the feed, the shipped
  set, `variablesReport`, the real format/binding path, the real session harness — so no check imports
  a module the change creates, except F1 and F2, which exist to prove those two files exist. Every
  check is labelled (`A1`, `B3`, …) so `tasks.md` can cite it. The file is saved for the tasks writer at
  `.pi/marbleization/session-report-variables/redgreen-checks-derek.test.ts` (kept out of git).
- **Commands, in the order they ran:**
  - base copy: `pnpm install` → `pnpm typecheck` (clean) → `pnpm test` (**1011 of 1011**) →
    `node --test tests/spike-session-report.test.ts` (**34 fail, 4 pass**).
  - spike copy: the change, then `pnpm typecheck` (clean) → `node --test tests/spike-session-report.test.ts`
    (**38 of 38**) → `pnpm test` (**1049 of 1049**, the 1011 plus the 38) → the spike file moved aside and
    `pnpm test` again (**1011 of 1011**, the suite the change leaves behind) → `openspec validate
    session-report-variables --strict` (**valid**).
- **No model call** was spent. Every expectation is quoted from the design or a scenario, never from
  output, except where a check's expected value is arithmetic the scenario states (B1, B2, B3, C4) —
  and B1's arithmetic is Gaps 1.
- **Both copies are removed**, and the project's checkout is the only tree left. Nothing here is
  committed, staged or pushed.

## The checks

Red = the failure at the base, quoted from its assertion or the throw it raised. "Green" is the same
check passing on the implemented tree.

### A. The store's message counts (session-data-store, "The store holds the session's message counts")

| # | Proves | At the base | Green |
|---|---|---|---|
| A1 | A message whose role no count names: the total counts it and no role count does, so total > the three role counts | `AssertionError: the total counts every message entry; the roles count only their own` (`actual: undefined`) | ✔ |
| A2 | A message the leaf has moved past is still counted, because the scan reads the whole file | `AssertionError: the store holds the session's message counts` | ✔ |
| A3 | A `custom_message` entry is in no count | `AssertionError: Expected values to be strictly deep-equal` (`actual: undefined`) | ✔ |
| A4 | A tool call on an `aborted` response is counted | `AssertionError: the store holds the session's message counts` | ✔ |
| A5 | An assistant message whose content is not a list adds no tool call, and still counts | same | ✔ |
| A6 | A session with nothing to count reads five zeros, not unknown | `AssertionError: Expected values to be strictly deep-equal` | ✔ |
| A7 | A real document naming `$totalMessages $cacheMisses` is accepted, renders `0 0`, and the session takes exactly the four subscriptions with no `message_end` | `AssertionError: the document is accepted, so its formats really name the new variables` (the default row rendered) | ✔ |

### B. The miss rule (session-data-store, "A cache miss is the miss pi's own rule names")

| # | Proves | At the base | Green |
|---|---|---|---|
| B1 | The worked example: a 50,000-token request, a turn reading 30,000 from cache, sending 2,000 and writing 18,000, misses 20,000 tokens priced at its paid rate less its cache-read rate | `AssertionError: the store holds the session's cache re-billing` | ✔ (see Gaps 1) |
| B2 | A past miss that read no cache is priced by *its own* model's rate — the reader answers opus $1.5/M and haiku $0.1/M, the store's selected model is opus, the miss is the haiku turn's | same | ✔ |
| B3 | The feed's reader: an unknown model reads `0` (the miss priced at its paid rate, $0.15), and a known model's per-million price is divided once ($0.30/M → $0.135) | same | ✔ |
| B4 | An assistant message carrying no usage counts no miss, leaves the previous request as it was, does not throw, and is still counted | same | ✔ |
| B5 | *(pin)* The notice measures the ended message against the entries as they stand, not against what the last render read | **green at the base** | ✔ |
| B6 | A usage-less entry before the ended one: the notice path does not throw and measures the request before it | `TypeError: Cannot read properties of undefined (reading 'input')` — pi's own unguarded read, which is the departure the design makes | ✔ |

### C. The re-billing (session-data-store, "The store holds the session's cache re-billing")

| # | Proves | At the base | Green |
|---|---|---|---|
| C1 | A miss that clears the noise floor (1,024) but not the display gate (20,000 / $0.10) is in the figures, and the store holds no notice for it | `AssertionError: the store holds the session's cache re-billing` | ✔ |
| C2 | A miss on an aborted response is in the figures | same | ✔ |
| C3 | A session with no miss reads `{ cost: 0, tokens: 0, misses: 0 }` | `AssertionError: Expected values to be strictly deep-equal` | ✔ |
| C4 | A price that changes with no append keeps the rate the last scan read until the leaf moves ($0.095, then $0.075 after the leaf moves) | `AssertionError: the store holds the session's cache re-billing` | ✔ |

### D. Readings, instants, repaint, disposal (design D4, D5; session-data-store's freshness and repaint requirements)

| # | Proves | At the base | Green |
|---|---|---|---|
| D1 | The two groups are required readings, one sample's objects are shared by the next, and a moved leaf re-derives them | `AssertionError: Expected values to be strictly deep-equal` (`actual: undefined`) | ✔ |
| D2 | `INSTANT_NAMES` gains the eight names, one per new store figure | `AssertionError: totalMessages is an instant name` | ✔ |
| D3 | A miss priced at $0 moves the token and miss instants and leaves the dollars' | `AssertionError: the count changed at the sample that saw it` | ✔ |
| D4 | A turn boundary after a second failed prompt repaints, because the user and assistant counts moved while the totals did not | `AssertionError: the user and assistant counts moved, so the store asks for a repaint` (`actual: 0`) | ✔ |
| D5 | *(pin)* A disposed store reads every datum unknown and asks no reader | **green at the base** | ✔ |
| D6 | *(pin)* Two renders over one session's entries call `readEntries()` once, and a moved leaf calls it again | **green at the base** | ✔ |

### E. The variables (statusline, the three ADDED requirements; `/jefferson`)

Every E check fails at the base with `Error: format names a variable Jefferson does not provide:
"$…"`, except E7, E10, E11 and E12, whose assertion is quoted.

| # | Proves | Green |
|---|---|---|
| E1 | The five counts write a whole number (`12345`), a format carries the noun (`Msgs: 12345`), and `\|group` gives `12,345` | ✔ |
| E2 | A session with nothing counted renders `0`, not unknown | ✔ |
| E3 | `$promptTokens` renders `1.3M` and hands out `1282049`; `$inputTokens` still renders `78` | ✔ |
| E4 | `$cachedPercent` renders `93.2%` with the unrounded number, `\|round` gives `93` (the 0–100 scale), and `$bar(cachedPercent)` fills 9 of 10 columns | ✔ |
| E5 | Before the first response the percentage is unknown, so the row renders nothing, and `$promptTokens $uncachedTokens` renders `0 0` | ✔ |
| E6 | No cache activity with a prompt above 0 renders `0.0%` | ✔ |
| E7 | A derived figure counts from the latest instant of the totals it reads: cache-read moving leaves `$uncachedTokens`' instant | ✔ |
| E8 | `$rebilledCost $rebilledTokens $cacheMisses` renders `$0.000 0 0` and `$0.051 10.7k 3`; `\|decimal` on 0.0512 renders `0.05` | ✔ |
| E9 | A figure pi's report would hide reads `$0.000` | ✔ |
| E10 | `/jefferson` lists the eleven in pi's report order, the counts before `$inputTokens` and the re-billing after `$cost` | ✔ |
| E11 | The three token figures sit immediately after `turnTotalTokens`, so the group's existing rows keep their places | ✔ |
| E12 | All eleven carry a `number`, a `changedAt` and a text | ✔ |

### F. The code's shape (design D1, D7; layout delta)

| # | Proves | At the base | Green |
|---|---|---|---|
| F1 | `data/cache-stats.ts` exports exactly `computeCacheWaste` and `detectCacheMiss` | `ERR_MODULE_NOT_FOUND` — the file the design names does not exist yet | ✔ |
| F2 | `number-text.ts` exports the two shared texts, `dollarsText(0.0512) === "$0.051"` and `percentText(43.2) === "43.2%"` | `ERR_MODULE_NOT_FOUND` | ✔ |
| F3 | *(pin)* `data/notice.ts` keeps its six exports, so its export-pin row and `tests/notice.test.ts`'s import line do not change | **green at the base** | ✔ |

## Each check was shown catching its mistake

A check that exists to catch a mistake was broken on purpose, watched, and restored (each mutation run
against the implemented tree, then the file restored from a copy and the suite re-run):

| Mutation | Caught by |
|---|---|
| the usage-less guard removed from `asPreviousRequest` and `detectMiss` | B4 and B6, both `TypeError: Cannot read properties of undefined (reading 'input')` |
| the feed's `?? 0` dropped (`find(...)!`) | B3, `TypeError: Cannot read properties of undefined (reading 'cost')` |
| the feed's `/ 1_000_000` dropped, or divided by `1_000` | B3, `AssertionError: … divided once … got 0` |
| the turn-end comparator put back to the old field-by-field over totals and the latest response | D4, `AssertionError: the user and assistant counts moved, so the store asks for a repaint` |
| the tool-call count without `Array.isArray` | A5, `TypeError: content.filter is not a function` |
| the total counting only `user`, `assistant` and `toolResult` | A1, `AssertionError: the total counts every message entry …` |
| `$cachedPercent`'s zero-prompt guard removed | E5, `AssertionError` (the row rendered `NaN%` instead of nothing) |
| a message count written with `compactCount` | E1, `AssertionError` (`12.3k` where the scenario says `12345`) |
| the re-billing built from `missNotice` (the display gate and the stop-reason skip) | B1, C1 and C2 |
| the miss priced at the previous request's model instead of the message's own | B2, `AssertionError: … at the haiku rate, not the opus one, got 0.025` |
| the dollars' instant stamped from the tokens' change | D3, `AssertionError: the dollars did not move, so their instant did not` |

## The suite the change leaves behind

`pnpm test` with the spike file removed: **1011 of 1011**, the same count the base reports, so no test
was added to or removed from the existing suite, and `pnpm typecheck` is clean. `tests/notice.test.ts`
keeps every expected value, comparison and observed behaviour: its only change is that each
`missNotice`/`messageNotice` call passes a constant reader (`() => 0`, and `() => 0.000002` in the
cache-read fallback case) where it passed the number. That is Goal 5's pin, and it holds.

Every other edit to an existing test is one the design or a binding ruling names: the `Readings`
fixtures gain the two required groups (the type check named all eleven literals in eight files), the
seven `createSessionDataStore` sites pass `cacheReadRate: () => 0`, the twelve `messageEnded` calls drop
their rate argument, `tests/configuration.test.ts` takes each instant by name and its completeness from
the shared set's own keys, `tests/registration.test.ts`'s two lists gain the eleven,
`tests/variables-report.test.ts` gains the eleven rows, `tests/jefferson.test.ts`'s export pin gains the
four new files, and three strings in `tests/session-data-store.test.ts` plus two in
`tests/format.test.ts` were reworded because they had gone false.

## Questions

None asked. Nothing in the contract left a public name, an error shape or a dependency for me to
decide, and the one defect I found (Gaps 1) is a spec's arithmetic, which is a Gaps item and not mine
to settle.

## Your calls

1. **The two shared texts' export names**: `dollarsText` and `percentText`. The design names the file
   and the two rules, not the symbols. F2 pins them, so `tasks.md` should carry them.
2. **`CacheWaste` and `CacheMiss` are types; `scan` and `detectMiss` stay private**, as D2 requires, so
   `Object.keys(cache-stats.ts)` is exactly the two functions (F1).
3. **The store's `Scan` holds `{ sessionId, leafId, datums }`**, with `datums` the compared value, which
   is how D5's "apart from the key they were read under" is expressed without naming a datum in
   `turnEnded`.
4. **`rebillingOf(waste)`** is the one place pi's `CacheWaste` becomes the store's `CacheRebilling`, at
   the store's boundary, as settled finding 9 asks.
5. **The store treats a dropped reader as disposal** on the notice path (`cacheReadRate === undefined`
   returns before reading), the same way `readEntries` and `readBranch` already do.
6. **`messages.ts` and `rebilling.ts` import no file of `data/`**: the readings arrive typed through
   `InternalVariable`, so the design's "the types of `data/`" is an allowed import they did not need.
   `rebilling.ts` imports `compactCount.ts` and `number-text.ts` from its own directory.
7. **The feed's reader is a closure over `ctx`**, so `ctx.modelRegistry` is touched only when a scan
   prices a cache-less miss, and never at creation.

## Docs for Bambadjan

- **`AGENTS.md:44`** — "`data/notice.ts` copies pi's rule" is false: the miss rule, its noise floor and
  its price are `data/cache-stats.ts`'s, and three files now carry a `shortcut:` line
  (`data/cache-stats.ts` for the rule, `data/notice.ts` for the TTL, the display gate, the cost suffix,
  the variants, the usage notice, the dropped-thinking delta and the footer token text,
  `data/session-data-store.ts` for its walk's copy of `getSessionStats` and `addUsageToTotals`).
- **`ARCHITECTURE.md`** — wherever it names the notice as the holder of pi's rule, or lists the store's
  datums, it is now incomplete: the store holds `messageCounts` and `cacheRebilling` beside `totals`
  and `latestResponseUsage`, and the rule lives in `data/cache-stats.ts`.
- **`docs/instruments.md:32`, `:61`, `:63`**, **`docs/extension-authors.md:212`**, **`docs/formats.md:24`**,
  **`:35`** — the live counts ("twenty-two", "Fourteen… the other eight") are false. The remedy is the
  one the migration plan already sets: remove the count, do not update it. `docs/instruments.md` also
  needs the eleven names, and `$inputTokens` and `$promptTokens` worded apart (`:41`).
- **`ADR 0023:20`** ("Nine of the seventeen") and **`ADR 0024:35`** ("Nine of the shared names") — both
  already stale, and more so now; remove the counts.
- **`README.md:11`** and **`docs/configuration.md:330`** — "the current release renames nine variables",
  already false before this change (the orientation's record), on the docs pass.
- **A new ADR** for the retired one-list rule, as D11 sets out.

## Not verified

- **No model call**, as the brief requires, so nothing here is a live observation. What Joel's live
  check will see — `/session` beside the footer, the notice drawing exactly when pi's transcript line
  draws, the aborted reply counted in the figures and silent in the transcript — is unrun by me.
- **Node 22.** CI runs `pnpm test` on Node 22 and 26. This spike ran only on `v26.13.1`, the leg the
  copy's shell has, so the 1011 and the 1049 are Node 26's. Nothing I added depends on a locale, an ICU
  build or a `toFixed` string the two would write differently (`number-format.ts`'s pinned strings are
  the case that catches that, and they are untouched), but Node 22's leg is unrun here.
- **`openspec archive`.** The delta validates strict, but I did not archive it into a scratch `openspec/`
  the way the design's layout and ruling measurements did, so the post-archive spec text is unchecked
  here.
- **pi 1.7.0.** Every rule check ran against the pinned 1.4.0 in `node_modules`. The design's and
  Chidi's finding that `cache-stats.js`, `getSessionStats` and the report body are identical in 1.7.0
  is taken from the research, not re-measured.
- **The scan's cost.** D3's verdict (one synchronous array `find` per counted miss) is not measured
  here; I only confirmed the reader is consulted nowhere else.
- **A session file holding a usage-less message with no cost object at all** — the guard covers a
  missing `usage`, not a malformed `cost` inside one. pi's own copy reads `usage.cost.input` with no
  guard either, and the design's ruling 2 scopes the departure to the missing usage.

## Gaps

1. **The worked example's numbers do not reproduce under pi's own rule — a spec scenario and the design
   that cites it.** `specs/session-data-store/spec.md`, "A partly cached turn": WHEN "the turn reads
   30,000 from cache, sends 2,000 as input and writes 18,000 to cache, costing $0.009, $0.006 and
   $0.0675" THEN "it misses 20,000 tokens, priced at its own paid rate less its own cache-read rate:
   $0.0675". Run through pi 1.4.0's own `computeCacheWaste` in the spike copy's `node_modules`, with a
   registry that knows no model:
   - costs `[0.009, 0.006, 0.0675]` (input, cache-read, cache-write) → `{"missedTokens":20000,"missedCost":0.0725,"missCount":1}`;
   - costs `[0.009, 0.006, 0.0625]` → `{"missedTokens":20000,"missedCost":0.06749999999999999,"missCount":1}`.

   So the THEN's `$0.0675` is right and the WHEN's third cost should read `$0.0625`, or the WHEN is
   right and the THEN should read `$0.0725`. Michael's evidence in `michael-council-rulings.md` records
   the `0.0675` result, so the fixture he ran almost certainly had `$0.0625` and the scenario carried
   the result into the third cost. My check B1 uses `$0.0625` and asserts `$0.0675` within `1e-9`; the
   tasks writer must not copy the WHEN's `$0.0675` into a test's fixture, because a test built from the
   scenario as written asserts a number the rule does not produce. Two consequences worth carrying:
   the one-number fix belongs to whoever owns the spec (not to me), and the float means any test of
   this figure must compare with a tolerance — `0.06749999999999999 !== 0.0675`.
2. **`tests/configuration.test.ts` needs one edit the design does not name.** Taking each expected
   instant by name (which the design requires) was not enough: two loops that probe "the latest of its
   four counts" used the literals `21_000`–`24_000` as "later than everything", and once
   `INSTANT_NAMES` grew from 21 names to 29 those literals no longer beat every instant, so
   `turnTotalTokens` answered `24_000` where the loop expected `21_000`. The remedy I used is one
   `LATEST = Math.max(...Object.values(instants)) + 1_000` derived from the instants object, so the
   probe cannot go stale again. `tasks.md` should carry that, and the same trap sits in the `path`
   loop's `30_000`/`40_000`/`50_000`, which passes today only because no instant reaches 30,000.
3. **The count of hand-built `Readings` literals is eleven, in eight files, and only one of the two
   `tests/fixtures/` entries is a fixture.** `michael-orientation.md` T10 and the design say "eight
   files … among them `tests/format.test.ts` and the two fixtures under `tests/fixtures/`". The eight
   files are right; the literals are eleven (`tests/configuration.test.ts` has two, `tests/instrument.test.ts`
   two, `tests/session-data-store.test.ts` two, and one each in `tests/format.test.ts`,
   `tests/hidden-edges.ts`, `tests/row-renderer.test.ts`, `tests/variables-report.test.ts`,
   `tests/fixtures/machine-locale.ts`), and `tests/fixtures/` holds one fixture plus a
   `sample-provider/` directory. Harmless — the required members make the type check name every site —
   but a task that lists "the two fixtures" will look for one that does not exist.
4. **The design's "Test files this change touches" gives `tests/session-data-feed.test.ts` a new case;
   nothing in the file needed an edit.** Its `message_end` handler test and its cache-read-fallback test
   pass unchanged once the handler takes the message alone, which is a stronger result than the design
   predicted. The new case it asks for (the unknown-model branch, which is B3) still has to be written
   there, because the fallback and the division live only in the feed's reader and B3 is the only check
   that reaches them.
5. **`data/notice.ts`'s `shortcut:` line is now one line covering seven copied rules.** D1 lists what it
   keeps copying (the TTL from `cache-stats.js:5`, the display gate, the cost suffix, the variants, the
   usage notice, the dropped-thinking delta and the footer token text), and a single `shortcut:` line
   naming all seven is what I wrote. A pin bump has to walk that list; nothing enforces it, exactly as
   `AGENTS.md` already says of the notice's copy today. Not a defect, but the line is now longer than
   the convention's examples and the tasks writer should keep it in one place rather than splitting it.
