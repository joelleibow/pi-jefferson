# Tasks

Every bracketed label, such as `[A1]`, `[B3]` or `[F2]`, names the test in
`.pi/marbleization/session-report-variables/redgreen-checks-derek.test.ts` whose title begins with that
label. That file holds each check's fixture and assertions. `redgreen-derek.md` records where each went
red at `87ca0b3`, where it went green, and which mutation it catches. Each check lands in the existing
test file its task names, written through that file's own helpers. Where a task states a check
differently from the spike, the task governs:

- B1's, B4's and C2's costs follow the spec's "A partly cached turn" pairing as 3.1 states it, not the
  spike's `:202`, `:269` and `:340`, which swap the input and cache-read costs (`redgreen-resolve.md`,
  redgreen-1);
- B5 and B6 call `messageEnded` in the form 1.2 states until 3.1;
- D1 is split between 2.1 and 3.1;
- E5 renders `$cachedPercent` with a label, as 4.4 states;
- E12 asserts each number as 4.5 states.

Each scenario of the three deltas names, below, the task and the check that prove it.

The plan is written to `implementation-readiness-standard.md`. A rule, constant, formula or text a
delta states is cited here by its requirement and never restated: pi's miss rule, its constants and
the message-counting rule live in `specs/session-data-store/spec.md`, and each variable's formula,
text and number in `specs/statusline/spec.md`. A task names what it builds and where, citing the
decision in `design.md` that settles it; a decision's mechanism and reasons stay there. A task's
fixtures, expected figures and boundary cases are its own. No test file is added: Derek's 38 checks
land in the existing files named with their tasks, and no source file is deleted.

Nothing here touches what the change must not move (`design.md`, Context, "What the change must not
move"). No task adds a subscription, a log line or a failure path — every read stays synchronous and
total — and no task edits Joel's own `~/.pi/agent/pi-jefferson.json`.
Markdown documentation is no task: `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `docs/` and the ADR this
change retires a rule into are Bambadjan's docs pass, after the implementation gate, and the archive
follows Joel's live check rather than preceding it (design, Migration Plan).

## File Boundary

| Path | Change | What changes and why |
|---|---|---|
| `extensions/jefferson/data/cache-stats.ts` | Create | pi's cache-miss rule in its one home (D1, D2): the private walk, the previous request, the noise floor, the resets, the price, the usage-less guard, the `CacheReadRate` type, and the two exports `computeCacheWaste` and `detectCacheMiss` under pi's own names, with its own pi 1.4.0 `shortcut:` line |
| `extensions/jefferson/components/variables/messages.ts` | Create | the five message-count names in one datum group, reading `Readings.messageCounts` (D4, D9); exports `messagesVariables` |
| `extensions/jefferson/components/variables/rebilling.ts` | Create | the three re-billed names in one datum group, reading `Readings.cacheRebilling`, because they are one concept and not one data type (ruling 13; D9); exports `rebillingVariables` |
| `extensions/jefferson/components/variables/number-text.ts` | Create | the two texts more than one datum group writes: the dollars text and the one-decimal-and-`%` text (D7) |
| `extensions/jefferson/data/notice.ts` | Modify | imports `detectCacheMiss`, loses the rule's copy, takes a `CacheReadRate` in `missNotice` and `messageNotice`, keeps its six exports and what D1 keeps in it, the stop-reason skip among it; its `shortcut:` line reworded, still one line |
| `extensions/jefferson/data/session-data-store.ts` | Modify | `Readings` gains required `messageCounts` and `cacheRebilling`; the walk counts messages; the cached derivation calls `computeCacheWaste`; the cache-read rate reader is taken at creation and dropped in `dispose()`; `messageEnded(message)` loses its rate parameter; the turn-end comparison covers every datum the scan yields; eight `INSTANT_NAMES` entries; a `shortcut:` line for its walk's copy of pi's `getSessionStats` and `addUsageToTotals` (2.1; D2–D5) |
| `extensions/jefferson/data/session-data-feed.ts` | Modify | builds the one cache-read rate reader, the `/ 1_000_000` division and nothing else done in it, hands it to `createSessionDataStore`, and its `message_end` handler passes the message alone (D3) |
| `extensions/jefferson/components/variables/tokens.ts` | Modify | gains `$promptTokens`, `$cachedPercent` and `$uncachedTokens`, computed from `totals` as `$totalTokens` is, the percentage's text from `number-text.ts` (D4, D7, D9) |
| `extensions/jefferson/components/variables/cost.ts` | Modify | behaviour unchanged; its dollars text moves to `number-text.ts` and is called from here (D7); its comment at `:6` names "The cost instrument" |
| `extensions/jefferson/components/variables/context.ts` | Modify | behaviour unchanged; a known percentage's text moves to `number-text.ts`, and its `?` for a null estimate stays here (D7) |
| `extensions/jefferson/components/variables/compact-count.ts` | Modify | the header's "two datum groups share" becomes uncounted wording, because the re-billed tokens make a third importer |
| `extensions/jefferson/shipped.ts` | Modify | composes the `messages` group immediately before `tokens` and the `rebilling` group immediately after `cost`; the comment that counts the names and datum files loses the count rather than gaining one (D9; T9) |
| `tests/jefferson.test.ts` | Modify | the export-surface pin gains `data/cache-stats.ts`, `messages.ts`, `rebilling.ts` and `number-text.ts` with their keys (`computeCacheWaste`, `detectCacheMiss`; `messagesVariables`; `rebillingVariables`; `dollarsText`, `percentText`); A60 reads `number-text.ts`; the subscription case for the counts' requirement proves the counts take none (ruling 15) |
| `tests/session-data-store.test.ts` | Modify | the counts' scenarios A1–A6 (A7 is `tests/jefferson.test.ts`'s, 4.6), the rule's B1, B2 and B4 (B3 is `tests/session-data-feed.test.ts`'s, 3.2), the re-billing's four, the notice-path case, the identity and instant assertions, the key-order test name, three `createSessionDataStore` call sites, `newStore`'s taking an optional reader, every `messageEnded` call, the key-order list at `:152-155` gaining the two groups, and the eleven `Readings` literals two of which are here |
| `tests/session-data-feed.test.ts` | Modify | one new case owns the rule's "A model the registry does not know", because the `?? 0` and the division live only in the feed's reader (ruling 10) |
| `tests/notice.test.ts` | Modify | each `missNotice`/`messageNotice` call passes a constant reader of the rate it passes today; no expected value, comparison or observation changes (Goal 5) |
| `tests/format.test.ts` | Modify | the eleven variables' text, number, unknown and instant assertions, using the file's own `rendered(...)` helper and `Readings` fixtures; two strings the renamed requirement makes false; the two shared texts' direct assertions; one `Readings` literal |
| `tests/configuration.test.ts` | Modify | each expected instant taken by name from the `instants` object, completeness from the shared set's own keys, one `LATEST` derived from the object in place of the `21_000`–`24_000` literals, the eleven new names in its `named` list at their instants, and one loop per derived token figure over the totals it reads; two `Readings` literals |
| `tests/registration.test.ts` | Modify | the `names` and `numbered` lists gain the eleven, all eleven in `numbered`, and its two messages at `:3129` and `:3140` reworded |
| `tests/variables-report.test.ts` | Modify | the eleven new rows of the `/jefferson` table in the composed order; one `Readings` literal |
| `tests/instrument.test.ts` | Modify | the `createSessionDataStore` call site passes a constant reader; the `unknown` literal at `:48` and one more `Readings` literal gain the two required groups |
| `tests/row-renderer.test.ts` | Modify | the `createSessionDataStore` call site passes a constant reader; one `Readings` literal |
| `tests/footer-setup.test.ts` | Modify | the `createSessionDataStore` call site passes a constant reader |
| `tests/hidden-edges.ts` | Modify | one hand-built `Readings` literal gains the two required groups |
| `tests/fixtures/machine-locale.ts` | Modify | one hand-built `Readings` literal gains the two required groups |

## 1. pi's cache-miss rule gets its own home, and the notice reads it

- [x] 1.1 Create `extensions/jefferson/data/cache-stats.ts` with pi's rule in it: `computeCacheWaste`
      and `detectCacheMiss`, pi's names, so a pin bump compares the copy with pi's file name for name;
      the one walk and pi's per-message detection private to the file, so the previous request never
      leaves it; `CacheReadRate`, `CacheWaste` and `CacheMiss` as types; its constants named as
      "A cache miss is the miss pi's own rule names" requires; the usage-less guard in the two private
      steps that read a message's usage, so neither export can throw on it; and one `shortcut:` line
      naming pi 1.4.0 and the miss rule (D1, D2). Failing test first: the export-surface pin row in
      `tests/jefferson.test.ts` names
      `data/cache-stats.ts` with exactly `computeCacheWaste` and `detectCacheMiss`, red at `87ca0b3`
      because the file does not exist — [F1] `ERR_MODULE_NOT_FOUND` — and green when those two are the
      file's only runtime exports (`Object.keys` is the two functions). No boundary cases here: the
      rule's behaviour is proved by 1.2, 3.1 and 3.2.
- [x] 1.2 The notice reads pi's rule instead of carrying its own copy. `extensions/jefferson/data/notice.ts`
      imports `detectCacheMiss`; `missNotice(entries, message, cacheReadRate)` and
      `messageNotice(message, entries, branch, cacheReadRate)` take a `CacheReadRate`. Until 3.1,
      `extensions/jefferson/data/session-data-store.ts` keeps `messageEnded(message, readCachePerToken)`,
      and its one call to `messageNotice` passes `() => readCachePerToken ?? 0`: a constant reader of the
      rate the feed computed for that message, so the notice prices exactly as before. That call is the
      store's only change in this group, and 3.1 replaces it with the held reader. [B5] and [B6] call
      `messageEnded(message, 0)`, the two-argument form every existing call uses. What D1 keeps in the
      notice stays here, the stop-reason skip at `notice.ts:144` among it: it does not move into
      `detectCacheMiss`, because pi's `detectMiss` has none and [C2] in 3.1 counts an aborted
      response's miss; its six exports do not change, so its export-pin row and `tests/notice.test.ts`'s
      import line hold — [F3], green at `87ca0b3` and a pin. Its `shortcut:` line stays one line and
      names what D1 lists for it. Failing test first, in `tests/session-data-store.test.ts`: a
      usage-less assistant message in the session, sitting before
      the ended message in what the notice's walk reads at `message_end` — `messageEnded` does not throw,
      and the notice measures the ended message against the request before it — [B6], red at
      `87ca0b3` with `TypeError: Cannot read properties of undefined (reading 'input')`, pi's own
      unguarded read, and green with 1.1's guard. Boundary cases: a missing `usage`, not a malformed
      `cost` inside one (`redgreen-derek.md`, "Not verified"). `tests/notice.test.ts` keeps every
      expected value: each `missNotice`/`messageNotice` call passes a constant reader of the rate it
      passes today (`() => 0`, and `() => 0.000002` in the cache-read fallback case at `:113-121`), and
      nothing else changes. The scenarios of "A cache-miss notice is the miss pi's own notice names" —
      a miss under the display gate, a cache-warm entry before the turn, a turn with no miss to count,
      a compaction between two turns — stay green with no assertion edited, and so does the earlier
      reading of "A previous request taken as the message ends" — [B5], green at `87ca0b3` and a pin.
- [x] 1.3 Run `pnpm typecheck` and `pnpm test`: `tsc --noEmit` is clean and the suite is green, with no
      assertion in `tests/notice.test.ts` bent (Goal 5).

## 2. The store holds the session's message counts

- [x] 2.1 `extensions/jefferson/data/session-data-store.ts`: `Readings` gains
      `messageCounts: MessageCounts | undefined`, required as `totals` is, with `MessageCounts`
      (`total`, `user`, `assistant`, `toolCalls`, `toolResults`) exported beside `UsageTotals`. The
      released sample returns it undefined, as it does `totals`. The session walk counts messages
      by session-data-store "The store holds the session's message counts" and its scenarios, on the
      one `readEntries()` the derivation already takes (D2); five `INSTANT_NAMES` entries —
      `totalMessages`, `userMessages`, `assistantMessages`, `toolCalls`,
      `toolResults` — immediately before `inputTokens`, each stamped only when its own figure changes
      (D4, D9). The store's header gains one `shortcut:` line naming pi 1.4.0's `getSessionStats` and
      `addUsageToTotals`, the functions whose rules its walk copies and now extends with the counts. It
      is one line, as 1.2 keeps the notice's (D1).
      Failing tests first, in `tests/session-data-store.test.ts`, proving "The store holds the
      session's message counts": [A1] a role none of the three names counts toward the total and no role
      count, so the total is larger than the three added together; [A2] a message the leaf has moved
      past is still counted; [A3] a custom message is in no count; [A4] tool calls on an
      `aborted` response are counted; [A5] an assistant message whose content is not a list adds no tool
      call, does not throw, and still counts; [A6] a session with nothing to count reads five zeros, not
      unknown. All six are red at `87ca0b3` (A1, A3 and A6 with the quoted assertions; A2, A4 and A5
      with `the store holds the session's message counts`) and green after. [D2]'s five count names:
      `INSTANT_NAMES` holds `totalMessages`, `userMessages`, `assistantMessages`, `toolCalls` and
      `toolResults`, red at `87ca0b3` with `totalMessages is an instant name`. And the per-figure
      stamping those instants promise: through `newStore` with the store's clock advanced between
      samples, a user message and then an assistant message leave `instants.userMessages` at the first
      sample's instant while `assistantMessages` and `totalMessages` move to the second's. A count's
      instant moves only when its own count does (living "One number of a reading changes"), and the
      mutation that stamps every count on any count's change fails it. [D1]'s counts half: in a session
      holding one user message, two samples hand out one `messageCounts` object, deep-equal to that
      session's counts, and a moved leaf re-derives it, red at `87ca0b3` with a deep-equal whose actual
      is `undefined`. Boundary cases: A1, A2, A3, A5 and A6 as listed. Then the fixtures the required
      member breaks: the eleven hand-built
      `Readings` literals in eight files gain `messageCounts` — two each in `tests/configuration.test.ts`,
      `tests/instrument.test.ts` and `tests/session-data-store.test.ts`, and one each in
      `tests/format.test.ts`, `tests/hidden-edges.ts`, `tests/row-renderer.test.ts`,
      `tests/variables-report.test.ts` and `tests/fixtures/machine-locale.ts`, with
      `tests/instrument.test.ts`'s `unknown` literal at `:48` among them — and
      `tests/session-data-store.test.ts:149`'s test name becomes "the seeded datums, every instant and
      the render's instant, in order, and no notice". `sample()` returns `messageCounts` immediately
      after `latestResponseUsage`, so the key-order list at `tests/session-data-store.test.ts:152-155`
      gains `"messageCounts"` in that place. Verification: `pnpm typecheck` names any literal left out.
- [x] 2.2 `tests/configuration.test.ts` takes every expected instant by name from the `instants` object
      it builds, and completeness from the shared set's own keys instead of a literal count (ruling 11),
      and the comment at `:2244` loses its count: the instants are distinct. Failing test first: run
      `pnpm test` after 2.1 and this file's instant assertions fail — Derek's Gap 2, where the two loops
      probing "the latest of its four counts" used the literals `21_000` to `24_000` as later than every
      instant, and `INSTANT_NAMES` growing past them made
      `turnTotalTokens` answer `24_000`. The remedy is one `LATEST = Math.max(...Object.values(instants))
      + 1_000` derived from the object so the probe cannot go stale again. The `path` loop's
      `30_000`/`40_000`/`50_000` stay as they are: `$path` reads only `cwd` and `home`, at 4,000 and
      5,000, and nothing is inserted before them (`redgreen-resolve.md`, redgreen-2). Boundary cases:
      none beyond the stale probe.
- [x] 2.3 Run `pnpm typecheck` and `pnpm test`: clean and green at the end of this group.
      Ticked late by the conductor's ruling: the suite stayed red in `tests/instrument.test.ts` "every
      datum the store holds is one a variable uses" from 2.1 until 4.3 and 4.5 gave every datum a
      reader, so this task's green is the one 4.5's group reached.

## 3. The store holds the session's cache re-billing, priced through one cache-read rate reader

- [x] 3.1 `extensions/jefferson/data/session-data-store.ts`: `Readings` gains
      `cacheRebilling: CacheRebilling | undefined`, required as `totals` is, with `CacheRebilling`
      (`cost`, `tokens`, `misses`) exported beside it. The released sample returns it undefined. The
      cached derivation calls `computeCacheWaste` inside the same derivation keyed on
      `(sessionId, leafId)` and holds its result through `rebillingOf(waste)` at the store's boundary,
      which is the one place pi's `CacheWaste` becomes the store's `cacheRebilling`;
      `createSessionDataStore` takes the required option `cacheReadRate` beside `readEntries` and
      `dispose()` drops it; `SessionDataStore.messageEnded(message)` loses its rate parameter, the store
      handing its held reader to `messageNotice` and returning before reading anything after disposal.
      Then the fixtures: the six construction sites pass a reader. `newStore`
      (`tests/session-data-store.test.ts:62`) takes an optional `cacheReadRate` in its options, beside
      `now` and `schedule`, defaulting to `() => 0`; that is how [B2] hands it a per-model reader and
      [C4] one it changes between samples. `newNoticeStore` (`:128`), the disposed-store case (`:523`),
      `tests/footer-setup.test.ts:29`, `tests/instrument.test.ts:422` and
      `tests/row-renderer.test.ts:547` pass `() => 0`. `sample()` returns `cacheRebilling` immediately
      after `messageCounts`, and the key-order list at `:152-155` gains `"cacheRebilling"` there. Every
      `messageEnded` call in `tests/session-data-store.test.ts` drops its rate argument, B5's and B6's
      among them, and 1.2's interim reader at the store's `messageNotice` call gives way to the held
      one. The eleven `Readings` literals 2.1 names gain `cacheRebilling`, and the two strings the
      reshape makes false are reworded: `tests/session-data-store.test.ts:521` becomes
      "a disposed store reads every datum unknown without calling throwing readers" and `:324` becomes
      "one read of the host's entries serves both samples". Failing tests first, proving "A cache miss is
      the miss pi's own rule names" and "The store holds the session's cache re-billing": [B1] the worked
      example of "A partly cached turn", built from the scenario's own pairing, each cost on the count
      it prices: the previous request's prompt 50,000 tokens, and the turn reading 30,000 tokens from
      cache for $0.009, sending 2,000 as input for $0.006 and writing 18,000 to cache for $0.0675. It
      misses 20,000 tokens at exactly `0.0675`, compared with `assert.equal` and no tolerance (pi
      1.4.0's rule gives `0.0675` for that pairing; `redgreen-resolve.md`, redgreen-1); [B2] a
      past miss priced by its own model's rate, the reader answering $1.5/M for opus and $0.1/M for
      haiku, the store's selected model opus and the miss the haiku turn's; [B4] an assistant message
      carrying no usage counts no miss, leaves the previous request as it was, does not throw, and is
      still counted, its turn taking the same costs as B1; [C1] a miss that clears the noise floor of
      1,024 but not the display gate of 20,000 tokens or $0.10 is in the figures, and the store holds no
      notice for it; [C2] a miss on an aborted response is in the figures, its turn taking the same costs
      as B1; [C3] a session with no miss reads `{ cost: 0, tokens: 0, misses: 0 }`;
      [C4] a price that changes with no append keeps $0.095 until the leaf moves and $0.075 after.
      [D1]'s re-billing half rides in C3's test: in C3's session, two samples hand out one
      `cacheRebilling` object, asserted after C3's deep-equal because an identity of two `undefined`s
      would pass before this task. B2's and C4's dollars are compared within `1e-9`, as the spike
      compares them, because their per-token rate is not exact in binary however it is written. C4's
      "keeps the rate the last scan read" assertion stays exact, because it compares the held figure
      with itself. B1 alone is compared exactly (redgreen-1). All are red at `87ca0b3` with `the store
      holds the session's cache re-billing`, C3 with a deep-equal, and green after. Boundary cases: B4's
      missing usage, C1's floor between the two constants, C3's zeros. Until 3.2 the feed hands the
      store no reader, so `pnpm typecheck` is red and a test that builds the store through the feed
      (`tests/session-data-feed.test.ts`, and the session harness
      `tests/jefferson.test.ts` drives) is not expected green; 3.5 proves both.
- [x] 3.2 `extensions/jefferson/data/session-data-feed.ts` builds the one reader D3 states. It hands
      the reader to `createSessionDataStore`, uses the same one on the notice path in place of
      `openNotice`'s per-message lambda, and its `message_end` handler becomes
      `store.messageEnded(event.message)`.
      Failing test first, in `tests/session-data-feed.test.ts`: the feed's own fake context carries a
      registry that knows no model and a persisted assistant message whose miss read no cache —
      the miss is priced at its paid rate, $0.15 — and a known model's $0.30/M cache-read price is
      divided once, $0.135, both dollars compared within `1e-9`, as in 3.1 — [B3], red at `87ca0b3`
      with `the store holds the session's cache re-billing`, and the only check that reaches the
      fallback and the division, both of which live here. Boundary cases: B3's two, an unknown model
      and a known one; the mutation table shows the
      `?? 0` dropped (`TypeError … reading 'cost'`) and the division missing or wrong (`… divided once …
      got 0`) each caught by B3 alone.
- [x] 3.3 The last three of the eight instants, one per new store figure: `rebilledCost`, `rebilledTokens` and
      `cacheMisses` join `INSTANT_NAMES` immediately after `cost`, each named for the one variable that
      reads it and stamped per figure, so a miss priced at $0 moves the tokens' and the misses' instants
      and leaves the dollars' (D4, ruling 11). Failing tests first: [D2]'s three re-billing names join
      the five 2.1 proved, red until this task with `rebilledCost is an instant name`; and [D3], red at
      `87ca0b3` with `the count changed at the sample that saw it`, which the mutation "the dollars'
      instant stamped from the tokens' change" also catches. Boundary cases: a $0-priced miss, and a
      figure that does not move at all.
- [x] 3.4 The datums held apart from the key they were read under, and compared by value: the store
      holds the scan's datums as one value in `{ sessionId, leafId, datums }`, and the turn-end
      comparison is `node:util`'s `isDeepStrictEqual` over `datums` before the sample and after it, so a
      datum the scan gains is compared with no edit here and the previous request and key never enter
      it (D5). Failing test first: [D4] a turn boundary after a second failed prompt requests a repaint
      because the user and assistant counts moved while the totals did not, red at `87ca0b3` with `the
      user and assistant counts moved, so the store asks for a repaint` (`actual: 0`) and caught again by
      the mutation that restores the field-by-field comparison. [D1] (2.1, 3.1) and the existing identity
      test at `tests/session-data-store.test.ts:319-328` are pins across the restructure: green before it
      and after it. [D5] a disposed store reads every datum unknown and asks no reader, and [D6] two
      renders over one session's entries call `readEntries()` once and a moved leaf calls it again. Both
      are green at `87ca0b3`, pins for disposal and for one read per derivation, and neither calls
      `turnEnded()`. Three existing tests, run unedited, catch a comparator that compares the datums, or
      one collection among them, by reference, or that puts the key inside the compared value:

      - `tests/session-data-store.test.ts:369`: a second boundary at a new leaf with unchanged totals;
      - `:416`: a new leaf with nothing appended;
      - `tests/jefferson.test.ts:808`: a dispatched turn boundary through the session harness.

      Boundary cases: a collection compared by reference, the key
      inside the compared value, and a boundary that changes nothing held. The requirements the change
      otherwise leaves alone — "Freshness never exceeds the host's delivery" with its scenario "A
      usage-derived datum at sample time", "Expensive derivations are bounded and invalidated by name"
      with "Two renders over one session's entries", "Store data does not survive a session replacement"
      and "A pushed change that alters displayed data results in a repaint" with its other scenarios —
      stay green with no assertion edited, and the new datums come with the same derivation.
- [x] 3.5 Run `pnpm typecheck` and `pnpm test`: clean and green at the end of this group.
      Ticked late by the conductor's ruling, for the same reason as 2.3: the datum-has-a-reader test
      stayed red until 4.3 and 4.5 composed the variables that read `messageCounts` and
      `cacheRebilling`.

## 4. The shared texts, the two datum-group files, and the eleven names

- [x] 4.1 Create `extensions/jefferson/components/variables/number-text.ts` with `dollarsText` and
      `percentText`, importing no file of this package; `cost.ts` calls the first for its dollars text
      and `context.ts` calls the second for a known percentage, keeping its `?` for a null estimate; both
      keep their behaviour, and the export-surface pin row gains `number-text.ts` with those two keys
      (D7). `cost.ts:6`'s comment names statusline "The cost instrument" in place of the retired table,
      worded as `michael-ruling-variable-table.md`'s "Edits outside the delta" gives it. Failing test
      first, in `tests/format.test.ts`: `dollarsText(0.0512) === "$0.051"` and
      `percentText(43.2) === "43.2%"` — [F2], red at `87ca0b3` with `ERR_MODULE_NOT_FOUND` — and the
      existing `Cost: $0.123` assertions (`tests/configuration.test.ts:759`,
      `tests/instrument.test.ts:444`), `$contextPercent`'s `43.2%` (`tests/instrument.test.ts:243`) and
      `tests/format.test.ts:1193-1196`'s `$cost|decimal` and `$contextPercent|round` cases stay green
      with their expected values unchanged, proving "The cost instrument" and "A percentage the variable
      already writes as text". `tests/jefferson.test.ts`'s A60 test, which reads the files that must
      import nothing of this package, gains `components/variables/number-text.ts` in its file list, and
      its name and comment name the shared number texts beside the number formatter. An import of
      `./compact-count.ts` added to `number-text.ts` fails A60, and only A60, because the variable-file
      import test allows `./`. Boundary cases: none beyond F2's two texts; the null estimate's `?` stays
      in `context.ts` and is not the shared rule.
- [x] 4.2 The shared set's lists and the report, written before the variables are wired, which is what
      ruling 19(b) asks for. `tests/registration.test.ts`'s `names` and `numbered` lists gain the
      eleven as the bare keys those lists hold (`totalMessages`, `userMessages`, `assistantMessages`,
      `toolCalls`, `toolResults`, `promptTokens`, `uncachedTokens`, `cachedPercent`, `rebilledCost`,
      `rebilledTokens`, `cacheMisses`), all eleven in `numbered`, and the two assertion messages the
      eleven make false, `tests/registration.test.ts:3129` and `:3140`, are reworded as
      `michael-ruling-variable-table.md`'s "Edits outside the delta" gives them;
      `tests/variables-report.test.ts` gains the eleven rows in the composed order. Both are red at
      `87ca0b3` — the report through [E10] and [E11], E10 pinning pi's report order with the counts
      before `$inputTokens` and the re-billing after `$cost`, E11 pinning the three token figures
      immediately after `turnTotalTokens`, and the registration test's A8 on its `names` deep-equal,
      the posted payload lacking the eleven keys (measured: `AssertionError` with the message at
      `:3129`), not on the unknown-name refusal the E checks meet — and they stay red until 4.3 to 4.5
      land the composition. The group's end task is what proves them green. Boundary cases: each of
      the eleven's place in the report, and all eleven carrying a number ([E12], 4.5).
- [x] 4.3 The message counts become variables. Failing tests first, in `tests/format.test.ts`, written
      through that file's own `rendered(...)` helper at `:61` and its hand-built `Readings`, after the
      precedent at `:1007`: [E1] each count writes a whole number (`12345`), a format carries the noun
      (`Msgs: 12345`) and `|group` gives `12,345`, proving "A count past a thousand", "The noun outside
      the value" and "A message count's number"; [E2] a session with nothing counted renders `0`, proving
      "A session with nothing counted". Both are red at `87ca0b3` with `format names a variable Jefferson
      does not provide: "$totalMessages"`, and the mutation that writes a count through `compactCount`
      (`12.3k` where the scenario says `12345`) is caught by E1. Then create
      `extensions/jefferson/components/variables/messages.ts`, one datum group reading
      `Readings.messageCounts`, its five names in D9's order, each as statusline "The message counts
      are variables" states; compose it in `extensions/jefferson/shipped.ts` immediately
      before `tokens`, and let that file's comment lose its count of the names and datum files rather
      than gain a new one (D9; T9). `messages.ts` exports one runtime key, `messagesVariables`, the
      `<file name>Variables` name every datum-group file exports (`tests/jefferson.test.ts:346-355`). Its
      export-surface pin row is `["../extensions/jefferson/components/variables/messages.ts",
      ["messagesVariables"]]`, and `shipped.ts` composes `...messagesVariables`. In the same task,
      the `named` list in `tests/configuration.test.ts`'s "each of Jefferson's variables counts from the
      instant of the reading it shows" gains the five counts, each expected at its own instant by name
      (`instants.totalMessages` and so on). 2.2 takes that test's completeness from the shared set's
      keys, so composing `messages.ts` fails it until they are named. In the same task, reword the two
      `tests/format.test.ts` strings the renamed requirement makes false, changing no expected value:
      the assertion message at `:1004` becomes "the sum carries the number it shows", and
      the comment at `:1009-1010` names statusline "The tokens instrument" and "Five turn versions of the
      token totals" instead of the retired table. Boundary cases: E1's past a thousand, E2's nothing
      counted.
- [x] 4.4 `extensions/jefferson/components/variables/tokens.ts` gains `$promptTokens`, `$cachedPercent`
      and `$uncachedTokens` as statusline "The report's Input, Uncached and cached figures are
      variables" defines them, each computed from `totals` as `$totalTokens` is and adding no store
      datum (D4), `$cachedPercent`'s text from `number-text.ts` (D7), and all three placed in D9's
      order. Failing tests first, in `tests/format.test.ts`: [E3]
      `$promptTokens` renders `1.3M` and hands out 1282049 while `$inputTokens` still renders `78`,
      proving "pi's Input beside Jefferson's input count"; [E4] `$cachedPercent` renders `93.2%` with the
      unrounded number, `|round` gives `93` and `$bar(cachedPercent)` fills 9 of 10 columns, proving "The
      percentage and its number" and "A bar of the hit rate"; [E5] before the first response
      `$cachedPercent`, rendered with a non-empty label (`label: "Tokens:"`, after the precedent at
      `tests/format.test.ts:995-996`), renders `""`, label included, and `$promptTokens
      $uncachedTokens` with `label: ""` renders `0 0`, proving "Before the first response" and "A fresh
      session"; [E6] no cache activity with a prompt above 0 renders `0.0%`, proving "No cache activity";
      [E7] a change to the cache-read total
      leaves `$uncachedTokens`' instant and moves the other two, proving "A derived figure's instant"
      against the `instants` and `sampledAt` precedent at `:1025`. In the same test, `named` gains
      `$promptTokens` and `$cachedPercent` at the latest of `inputTokens`, `cacheReadTokens` and
      `cacheWriteTokens`, and `$uncachedTokens` at the latest of `inputTokens` and `cacheWriteTokens`.
      Beside the existing `totalTokens` and `turnTotalTokens` loops, one loop per figure moves each total
      it reads past `LATEST`, one at a time, and asserts the figure answers it. Moving `cacheReadTokens`
      leaves `$uncachedTokens` at its own latest. A figure that drops one of its totals from its latest,
      or `$uncachedTokens` reading cache-read, fails that test. E7 stays the scenario's proof. Red at
      `87ca0b3` with `format names a variable Jefferson does not provide`, the mutation removing the
      zero-prompt guard caught by E5 (`NaN%` where the row renders nothing) and a `$cachedPercent` whose
      text is `""` rather than unknown at a zero prompt total, caught by E5's label (`Tokens: ` where the
      row renders nothing). Boundary cases: E5's zero prompt total, E6's zero cache-read total, E7's
      unchanged input and cache-write totals.
- [x] 4.5 The re-billing figures become variables. Create
      `extensions/jefferson/components/variables/rebilling.ts`, one datum group reading
      `Readings.cacheRebilling`: its three names in D9's order, each as statusline "The cache
      re-billing is variables" states, the dollars through `dollarsText` (D7); compose it in `shipped.ts`
      immediately after `cost`, and change `compact-count.ts`'s header from "two datum groups share" to
      uncounted wording, because this is its third importer. `rebilling.ts` exports one runtime key,
      `rebillingVariables`. Its pin row is `["../extensions/jefferson/components/variables/rebilling.ts",
      ["rebillingVariables"]]`, and `shipped.ts` composes `...rebillingVariables`. `named` gains the three
      re-billed names, each at its own instant by name.
      Failing tests first, in `tests/format.test.ts`: [E8] `$rebilledCost
      $rebilledTokens $cacheMisses` renders `$0.000 0 0` in a session with no miss and `$0.051 10.7k 3`
      with three, and `|decimal` on 0.0512 renders `0.05` — proving "A session with no miss", the text
      half of "A miss the notice never showed" and "A dollar figure formatted by a number modifier";
      [E9] a figure pi's report would hide renders `$0.000`, proving "A figure pi's report would hide";
      [E12] all eleven carry a `changedAt` and a text, and each one's `number` equals its own figure in
      a reading whose figures are all distinct: the five counts, the three token figures over distinct
      totals, and the three re-billed figures. So a number that reads a sibling's field fails it. Red at
      `87ca0b3` with `format names a variable Jefferson does not provide`, and no number modifier is
      added to `$rebilledCost`, which already writes pi's three decimals (settled finding 6). Boundary
      cases: E8's zeros, a value below $0.0001, and a modifier applied to the number rather than the
      text.
- [x] 4.6 `tests/jefferson.test.ts` gains the case proving "No subscription for the counts": [A7] a
      real document whose only placed formats name message counts and re-billing figures is accepted,
      renders `0 0`, and the session takes exactly the four subscriptions with no `message_end` — red at
      `87ca0b3` with `the document is accepted, so its formats really name the new variables`. Boundary
      case: the exact subscription list.
- [x] 4.7 Run `pnpm typecheck` and `pnpm test`: clean and green at the end of this group.

## 5. The finished change, proved

- [x] 5.1 Run `pnpm typecheck` and `pnpm test` on the finished tree: `tsc --noEmit` is clean and the
      suite is green. Goal 5 holds where it binds. Across the rule's move, `tests/notice.test.ts` and the
      notice's tests in `tests/session-data-store.test.ts` keep every expected value, comparison and
      observed behaviour. Every other edit to an existing test is the one its task names (1.2, 2.1, 2.2,
      3.1, 4.1–4.5), and no other existing assertion changes. This reruns every proof a later group could
      have broken: the notice's characterization and pi's rule's four scenarios (1.2, 3.1, 3.2), the
      counts' seven (2.1, 4.3, 4.6), the re-billing's four (3.1), the store's freshness, invalidation,
      replacement and repaint requirements (3.4), the
      two shared texts and the eleven variables (4.1, 4.4, 4.5), the shared set's lists and the report
      (4.2), and the layout delta. Its "A grouping directory this change adds has a stated rule"
      scenarios are proved by the existing "every instrument, row and variable file imports only what its
      home allows" test, which reads every file under `components/variables/`, the three new ones
      included. Every new file's exported keys are proved by the export-surface pin ([F1], [F2] and the
      rows 4.3 and 4.5 add). `number-text.ts`'s narrower rule, that it imports no file of this package,
      is proved by A60 (4.1). The suite runs on both legs CI runs,
      Node 22 and Node 26; nothing this change adds depends on a locale, an ICU build or a `toFixed`
      string the two would write differently.
- [x] 5.2 Joel's live observation — his, and the writer and the coder never tick it; the conductor ticks
      it with his own words once he has watched it. Setup: `design.md`, Migration Plan, "The order, on
      the change's branch before the merge", step 2 — a trusted project under `mktemp -d` with a
      `.pi/pi-jefferson.json` whose instruments' formats name all eleven, one row placing the shipped
      `notice` instrument, one format naming `$contextTokens`, `.pi/settings.json` turning pi's
      transcript cache-miss line on for the run alone, `|group` on the three token figures, and `pi -a`
      started there. What he watches: (a) each figure matches its line in `/session`'s Messages, Tokens
      and Cost sections, read back to back — the Cache Re-billed line is non-zero and the three
      re-billed figures read its dollars, tokens and misses, and the aborted reply is counted in both,
      with the zeros the requirements state wherever pi hides a line; (b) `/jefferson` lists the eleven
      in the order D9 fixes, and a row naming `$cachedPercent` before the first response is blank; (c) at
      each model-switch turn the footer shows Jefferson's cache-miss notice in its model-switch kind,
      with the token count pi's transcript line shows, exactly when that line draws — and for the
      aborted reply neither pi's transcript nor the footer shows a notice.
      Ticked 2026-12-03 on Joel's word. In `/tmp/srv-live.bZI5` on Claude Opus 5.5, he watched the
      footer and wrote "tests beautifully!!!". The footer matched the session file: 9 messages, 1 user,
      4 assistant, 3 tool calls and 3 results; Input 97,765, cached 71,291 (72.9%), uncached 26,474
      (26,464 written); cost $0.160. No miss happened in that run, so the re-billed figures read
      `$0.000`, 0 and 0, and steps (a)'s re-billing, (c) and the aborted reply were not watched live.
      Told so, Joel ruled: "No. You can tick that box. Pipes are clean".