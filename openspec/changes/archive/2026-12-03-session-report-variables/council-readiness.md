{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready for design as written. The delta specs need these changes before design starts. (1) The session re-billing requirement cites a notice requirement that says the display gate MUST apply while the new text says the gate MUST NOT reach the figures. (2) The message counts' text form is deferred to a non-normative document. (3) The notice's choice between a cached scan and its own walk is open, and the cached scan can give a stale previous request. (4) The sample-time price lookup has no totality, laziness or disposal contract. (5) The `MODIFIED` repaint requirement silently drops the 'MUST NOT rely on the host repainting' clause. (6) The count of new instants, the order of names and the datum files are unsettled. The migration story is otherwise sound: every new figure is derived from the session file on each scan, nothing is persisted, and the additions are additive. Rollback and version skew still need a Migration Plan entry. Details are in the findings.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "blocking",
      "location": "specs/session-data-store/spec.md, ADDED 'The store holds the session's cache re-billing'; living spec session-data-store/spec.md:459-486 and 407-416",
      "finding": "The new requirement cites 'A cache-miss notice is the miss pi's own notice names' as the one statement of pi's rule. It then says that rule's display gate and 'the notice's stop-reason skip' MUST NOT reach the figures. The cited requirement's first sentence says the store MUST hold a notice 'for the turns pi's transcript notice would flag and for no others', and that 'pi's noise floor, its display gate ... MUST all apply'. Citing it while excluding its gate is a normative contradiction. The stop-reason skip is not in the cited requirement at all; it is only a scenario of 'A notice comes from the event that carries its kind' (:407-416) and a branch in `missNotice` at `notice.ts:144`.",
      "rationale": "Michael's T12 asked for the miss rule to have one statement that the session figure cites. This delta cites a statement that bundles the rule with the notice-only gate, so a coder or reviewer cannot tell which parts of the cited text bind the figures. Archive would leave two requirements that disagree about the gate.",
      "concrete_case": "A coder reads 'stated once in A cache-miss notice is the miss pi's own notice names'. That requirement says the display gate MUST apply. The session requirement says it MUST NOT. A test for 'A miss the notice never showed' fails against one reading of the spec and passes against the other.",
      "recommendation": "Add a `MODIFIED` delta to 'A cache-miss notice is the miss pi's own notice names'. Split it into (a) pi's miss rule: noise floor, resets at compaction and branch summary, cache-warm predecessor, price fallback for a turn that read no cache, per-message own price; and (b) the notice's own gates: display gate and the stop-reason skip. The session-figure requirement cites (a) only. Keep every living scenario of that requirement; the validation Michael ran on the statusline delta does not cover this."
    },
    {
      "id": "RDY-2",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED 'The message counts are variables' (body, last sentence); proposal.md 'Open for the council' list",
      "finding": "The normative requirement says 'The form of a count's text is left open in michael-orientation.md §5'. A requirement cannot defer its own text to a dated orientation. The text form is a public, user-visible contract (compact `1.2k` or bare `1234`) that users' configurations will depend on. The miss count is already fixed as a bare number, so the open choice also leaves the six count-like variables inconsistent. No scenario pins the text of a count of 1,000 or more: 'A message count's number' only pins `|group`, the number path.",
      "rationale": "Standard §1: public output shapes must be settled before implementation. Left open, the coder picks `compactCount` or an integer, and the choice decides which datum files import `compact-count.ts`. That in turn decides whether the `extension-source-layout` sentence 'the count formatter two of them share' goes false (T9).",
      "concrete_case": "The session holds 1,234 messages and the format is `$totalMessages`. A compact count renders `1.2k` and a bare integer renders `1234`. Nothing in the delta fails either implementation.",
      "recommendation": "Settle it in the spec before design. I recommend bare integers for the five message counts and `$cacheMisses`, because pi prints them whole and `|group` already gives pi's separators. That keeps `compactCount` to `tokens.ts` and the figure it already serves, and keeps the layout spec true. Put `$rebilledTokens` in `tokens.ts` and `$rebilledCost` in `cost.ts`, so no third file imports `compactCount` and no layout delta is needed. Add one scenario pinning the text of a count of 1,234. Delete the pointer to `michael-orientation.md`. If the owner prefers compact counts, state that instead and write the layout delta now."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "proposal.md 'Open for the council'; michael-orientation.md §5; extensions/jefferson/data/notice.ts:98-122; data/session-data-store.ts:133-190 (scanCache)",
      "finding": "The proposal leaves open whether the notice reads its previous request from the store's cached scan or walks the entries itself on `message_end`. The cached scan is keyed `(sessionId, leafId)` and refreshed only by `sample()` at render or `turnEnded()`. `previousRequest` today walks `readEntries()` fresh at `message_end`.",
      "rationale": "A `usage` `cache_warm` entry, compaction or branch summary appended since the last render moves the real predecessor. The cached scan's `prev` is then stale until the next sample, and the notice would misfire or miss. The spec promises the notice behaviour does not change.",
      "concrete_case": "A cache-warm usage entry is appended, then the next assistant message ends before any render. The cached scan's `prev` is the earlier assistant message. The notice measures the miss against the wrong request, so the 'A cache-warm entry before the turn' scenario fails.",
      "recommendation": "Decide it now. The notice calls the one shared scan function directly on `readEntries()` at `message_end`, exactly as today, and does not read the store's cache. Only the two functions share, not a cache. Record it as a design decision. Add a task with a test where a cache-warm entry or compaction is appended and the notice is evaluated before any `sample()`."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "data/session-data-feed.ts:80-97 (cacheReadRate inside openNotice); specs/session-data-store/spec.md 'A past miss's own price'; 'Store data does not survive a session replacement'; package.json:45-46 (peer `*`)",
      "finding": "The price lookup moves from a `message_end` handler that exists only while `$notice` is placed to a reader called inside `sample()` on every scan. The spec gives it no contract. It needs three: it is called only when a price is needed (a miss over the noise floor on a message with `cacheRead == 0`); it never throws; and it is dropped at disposal. `peerDependencies` is `*` and dev is `^1.4.0`, so `ctx.modelRegistry` on an older or newer host is not guaranteed.",
      "rationale": "The store spec says a read 'MUST NOT ... throw' and 'MUST NOT touch a context captured from an earlier session'. A render-path call into `ctx.modelRegistry.find` raises both risks for every user, not only `$notice` users. The delta's only price scenario covers a known model. Unknown models, a throwing registry and post-dispose reads have no scenario.",
      "concrete_case": "A message from a custom provider read nothing from cache, and `find` returns `undefined` or throws on a host that lacks `modelRegistry`. `sample()` throws during render and blanks the footer. Or, after `dispose()`, a leaked rate reader still holds the old session's `ctx`.",
      "recommendation": "Add scenarios and tasks. Unknown model gives rate 0, as pi does. A reader that throws is treated as 0 and `sample()` still returns. After `dispose()` the reader is not invoked. A session with no qualifying miss never invokes the reader (fake it with a call counter; this is an external side-effect boundary, so faking is allowed). In the design, the reader is created in the feed from `ctx.modelRegistry`, passed to `createSessionDataStore`, and nulled in `dispose()` beside `readEntries`."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, MODIFIED 'A pushed change that alters displayed data results in a repaint' vs living spec :207-210",
      "finding": "The MODIFIED body drops the living clause 'and MUST NOT rely on the host repainting for its own reasons'. The living body also states 'When the change alters no datum the store holds, no repaint is requested', which the delta keeps only as a scenario. Likewise 'Expensive derivations...' rewords 'the store's named invalidations' to 'its named invalidations' and 'the session and leaf ids the host reports' to 'the session and leaf ids', with no change to the meaning.",
      "rationale": "A MODIFIED requirement replaces the living text. Dropping a MUST NOT clause is an unrecorded normative change, and nothing in the proposal asks for it. The rewordings are noise that makes the real change harder to review.",
      "concrete_case": "After archive, the spec no longer forbids a design in which `turnEnded` skips its own repaint and trusts the host to repaint. The 'second failed prompt' scenario's repaint could then be satisfied by the host.",
      "recommendation": "Restore the clause verbatim in the MODIFIED body, and keep the living wording for the parts this change does not alter. Change only the scan-output list: 'every datum the entry scan yields'."
    },
    {
      "id": "RDY-6",
      "severity": "major",
      "location": "data/session-data-store.ts:36-42 (INSTANT_NAMES); tests/configuration.test.ts:2242-2290; specs/statusline/spec.md 'A derived figure's instant'; michael-orientation.md S10",
      "finding": "The instants are unsettled. S10 says 'each new store datum gets its own entry in INSTANT_NAMES', but the delta does not say how many. The store gains eight datums, and the three re-billing figures change together, so it is unclear whether they share one instant. `$cachedPercent`'s `changedAt` is not stated. It depends on `cacheRead`, `input` and `cacheWrite`, and it goes unknown to known at the first response. Only `$promptTokens` and `$uncachedTokens` have a scenario. `configuration.test.ts` assigns each instant `(index+1)*1000` by position in `INSTANT_NAMES`, and the expected table is hard-coded by index.",
      "rationale": "A coder cannot choose the number or position of instants without making a design decision. Inserting names mid-list shifts `cost` and `notice`, and the test's hard-coded values go false.",
      "concrete_case": "Names are inserted before `cost`, so `cost` expects 20_000 but now sits at a later index. The test fails in an unrelated place. And `$timed(rebilledCost, 10)` has no spec on whether it fires when only the miss count changes.",
      "recommendation": "Specify one instant per store datum (eight, listed by name) and append them after `notice` so existing indexes do not shift; or specify one `rebilled` instant plus one per count. In either case say that `$cachedPercent` counts from the latest of `inputTokens`, `cacheReadTokens` and `cacheWriteTokens`. Add a scenario for `$cachedPercent` and one for a store-datum figure. Change the test to compare against the variables' own keys, per T9."
    },
    {
      "id": "RDY-7",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, ADDED 'The store holds the session's message counts', scenario 'No subscription for the counts'",
      "finding": "'No subscription for them is released, because the store took none' cannot fail meaningfully. Asserting that nothing was released passes whether or not code adds a subscription somewhere else. A deleted behaviour would not fail it.",
      "rationale": "Standard §3 requires a test that fails when the behaviour is removed.",
      "concrete_case": "A coder adds `pi.on('message_end', ...)` to update counts. 'No release for counts' still passes, because the new subscription is released with the others.",
      "recommendation": "Reword it as observable state: with only count and re-billing variables placed, the feed's subscriptions are exactly `model_select`, `thinking_level_select`, `turn_end` and `session_info_changed`, and no `message_end`, `session_compact` or `session_tree`. Assert the faked `pi.on` call list in the feed test."
    },
    {
      "id": "RDY-8",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md and specs/statusline/spec.md (scenarios); proposal.md Impact; tests/variables-report.test.ts:35-65; tests/session-data-store.test.ts:154",
      "finding": "Boundary and test-surface gaps. (a) Message counts: no scenario for assistant `content` that is not an array or is missing (0 tool calls), for a `custom` or other `message` role, or for the miss rule across branches in file order. (b) Re-billing: no scenario for a message with `cacheRead > 0` priced by its own `usage.cost`, or for a zero-prompt message that never becomes the previous request. (c) `$cachedPercent` with no cache activity but a prompt above 0 shows `0.0%`, which S9 settles but no scenario pins. (d) The disposal scenario covers only the counts; the other six store-derived or arithmetic figures have none. (e) `tests/variables-report.test.ts` asserts the whole `/jefferson` text, so it needs its expected table and fixture extended with the eleven names in their chosen order; the proposal says only that `/jefferson` 'gains eleven lines'. (f) `session-data-store.test.ts:154` pins the disposed sample's key set. (g) The call-site count is off: `createSessionDataStore(` has 7 call sites (the feed plus 6 across 4 test files: `session-data-store.test.ts` ×3, `footer-setup.test.ts`, `instrument.test.ts`, `row-renderer.test.ts`), not 'six'.",
      "rationale": "Each is a boundary that task authors must otherwise guess. A task list that follows the miscount will skip one site and fail typecheck.",
      "concrete_case": "A tool call count crashes on `content: \"text\"` if the coder forgets `Array.isArray`. The variables-report test fails with a diff of the whole table because the fixture lacks the new fields.",
      "recommendation": "Add scenarios (a)-(d), pin the report text in the tasks, list the call sites by file and line, and name the key-set assertion in the test task list."
    },
    {
      "id": "RDY-9",
      "severity": "minor",
      "location": "proposal.md 'What Changes' (Not in this change; BREAKING: none) and 'Open for the council'; data/notice.ts header; AGENTS.md",
      "finding": "Migration and rollback are unstated. Nothing in the change migrates: every new figure is derived from the session file on each scan, nothing is persisted, and the new `Readings` fields are additive. But rollback is not described. A user whose configuration names `$promptTokens` or `$cacheMisses` and downgrades to 0.21.0 gets an unknown-name warning and the default row for that instrument. Also, Jefferson pins pi 1.4.0 while Joel runs 1.7.0 and the peer range is `*`. The `shortcut:` pin comment must move with the relocated scan, or a bump-time re-check will miss it.",
      "rationale": "The standard puts post-merge and revert behaviour in `design.md`'s Migration Plan. A reader of the proposal cannot tell that revert is safe.",
      "concrete_case": "Mid-flight revert: Joel's own `~/.pi/agent/pi-jefferson.json` is never edited by a task, so only users who adopted the names see the warning; a revert leaves sessions intact because the stores are re-derived.",
      "recommendation": "The design's Migration Plan states: no data migration; revert is safe because nothing is persisted; names added in this release are refused as unknown on an older version, so users revert their format. State that the `shortcut:` pin comment moves with the scan, and note that `AGENTS.md`'s 'data/notice.ts copies pi's rule' line follows (docs pass)."
    },
    {
      "id": "RDY-10",
      "severity": "minor",
      "location": "proposal.md Impact (tests, notice); data/notice.ts; data/session-data-store.ts scan; specs/statusline/spec.md invariants",
      "finding": "The refactor and the invariant checks have no stated proof. (a) Moving pi's `scan` out of `notice.ts` changes working code under the notice. Tasks need characterization tests for the notice (miss gate, stop-reason skip, cache-warm predecessor, reset, model-switch and idle variants) that pass before the move and after it. (b) The 25-numbered / 8-unnumbered split is checked only by `tests/registration.test.ts` lists at :3121-3135. Standard §3 requires showing how the check catches an error. (c) The turn-end repaint compares the whole scan result by value, but a test pins identity for totals and latest response (`session-data-store.test.ts:327`); the new datums need the same reference reuse. (d) The live check on the real pi is Joel's and must be marked his, not ticked by the coder.",
      "rationale": "Standard §3 and §4: each scenario names its proving test, and the last group reruns every proof after later tasks change the code.",
      "concrete_case": "A coder moves the scan, a notice test no longer covers the stop-reason skip, and the aborted message now produces a notice. Or a new variable is added without `number` and the registration lists, updated by hand, are edited to match.",
      "recommendation": "The tasks carry: characterization tests first for the notice; a red registration test (add a name with no `number` and show failure) before wiring; reference-identity assertions for the new datums; a final group that reruns every scenario's test after any formatting pass; and a Joel-owned live check."
    }
  ],
  "assumptions": [
    {
      "assumption": "Eight test files build `Readings` by hand (session-data-store.test, fixtures/machine-locale, configuration.test, row-renderer.test, format.test, hidden-edges, instrument.test, variables-report.test), as T10 says.",
      "status": "verified"
    },
    {
      "assumption": "`createSessionDataStore(` has 7 call sites (the feed and 6 in tests), not 6.",
      "status": "verified"
    },
    {
      "assumption": "`tests/variables-report.test.ts` asserts the whole `/jefferson` text, so the report test changes even though the command's code does not.",
      "status": "verified"
    },
    {
      "assumption": "The notice's price lookup exists today only inside `openNotice` in the feed.",
      "status": "verified"
    },
    {
      "assumption": "The living 'A cache-miss notice is the miss pi's own notice names' requirement says the display gate MUST apply, and it does not mention the stop-reason skip.",
      "status": "verified"
    },
    {
      "assumption": "Nothing is persisted by this change, so there is no data migration.",
      "status": "verified"
    },
    {
      "assumption": "pi 1.4.0 and 1.7.0 are identical for `cache-stats.js`, `getSessionStats` and the report body (Chidi Q6, Michael orientation).",
      "status": "unverified"
    },
    {
      "assumption": "`ctx.modelRegistry.find` is on every pi version the `*` peer range admits.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "What is the text of the five message counts: a bare integer or a compact count?",
      "options": [
        "Bare integer for the five message counts and `$cacheMisses`, with `$rebilledTokens` in `tokens.ts` and `$rebilledCost` in `cost.ts`, so `compactCount` keeps its two users and the layout spec stays true",
        "Compact count for the five message counts, which adds a third importer of `compactCount` and needs a `MODIFIED` delta to `extension-source-layout`"
      ],
      "recommended_option": "Bare integer for the five message counts and `$cacheMisses`, as pi prints them. Michael leans compact in orientation §5, so the conductor or Michael decides.",
      "why": "The text shows in users' footers and their formats come to depend on it. It also decides whether the layout spec's 'the count formatter two of them share' goes false. It is not a Joel question unless the conductor wants it to be."
    }
  ],
  "not_checked": [
    "design.md and tasks.md do not exist yet, so task-to-scenario traceability, file boundaries and ordering are not assessed. The scenario/proof mapping must be rechecked at Stage 5.",
    "I did not run pi, and I did not open Joel's session file. Whether pi repaints after a `!command` or a user prompt before `turn_end` is unchecked.",
    "I did not run `openspec validate`. I took Michael's report that the statusline delta validates and archives, and I did not verify the session-data-store delta by validation.",
    "Whether existing tests already cover the notice's gate, stop-reason skip and cache-warm cases (RDY-10a) is unchecked.",
    "I did not read the `extension-source-layout` spec's file list (:335) to confirm which statements go false for each datum-file placement.",
    "I did not verify that no document or provider named any of the eleven new names before, though a name that was unknown before and valid now cannot break an existing configuration."
  ]
}