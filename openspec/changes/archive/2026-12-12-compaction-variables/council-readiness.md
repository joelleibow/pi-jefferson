{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The change is additive and has no persisted state, so rollback is a plain revert of PR #34. One spec scenario asserts the wrong outcome and must be fixed before design: `enabled: \"no\"` is truthy, so pi treats it as enabled and the limit is known, not unknown. Four design gaps remain: which resolver call is used (a stray invalid `keepRecentTokens` or the selected model's bad override throws), version skew under the `*` peer range, the text and divide-by-zero behaviour of a zero or negative limit, and `$timed(compactions, n)` flashing at first sample. Three scenarios cannot be proved by an automated test as written: hand-edited settings, the copied-rule source grep, and \"no warning\". Each needs a named observable, or must be marked as Joel's or a reviewer's to observe.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "blocking",
      "location": "specs/session-data-store/spec.md, Requirement \"The reserve is the one pi resolves\", Scenario \"A value pi accepts\"; proposal.md bullet 3 (\"pi's own truthiness test\")",
      "finding": "The scenario says `compaction.enabled` of `\"no\"` makes the limit read unknown. pi tests `if (!settings.enabled) return false` (`compaction.js` shouldCompact; `agent-session.js` _checkCompaction), and the string `\"no\"` is truthy, so pi treats compaction as ON and the limit is KNOWN (window minus reserve).",
      "rationale": "A coder implementing pi's truthiness faithfully fails this test, and one who makes the test pass diverges from pi. The example also fails to discriminate `!enabled` from `=== false`. Both treat `\"no\"` as enabled. They differ only for falsy non-booleans such as `0` and `\"\"`. Michael's T5 states the intent correctly, but the spec's example contradicts it.",
      "concrete_case": "Settings `{compaction:{enabled:\"no\"}}`, model window 200000, default reserve 16384. pi compacts above 183616, so the limit must read 183616. Settings `{compaction:{enabled:0}}` (or `\"\"`) is the case that reads unknown. `{enabled:null}` resolves to true through `?? true`.",
      "recommendation": "Rewrite the scenario as two: `enabled: \"no\"` leaves the limit known at window minus reserve, and `enabled: 0` (or `\"\"`) reads unknown. State that the test is on truthiness after pi's `?? true` default. Add `enabled: null` or absent as a boundary that reads known."
    },
    {
      "id": "RDY-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, Scenario \"Settings pi refuses\"; michael-orientation.md S6 (resolver choice)",
      "finding": "Which pi call resolves the reserve is undecided, and the scenario's inputs do not match how pi's resolver actually throws. `getCompactionSettings(model)` also resolves `keepRecentTokens`, so an invalid `keepRecentTokens` makes the limit unknown even though the limit never uses it. Likewise a `modelOverrides` entry throws only when its key is the SELECTED model's `provider/id`. An invalid entry for another model does not throw. An invalid ordinary reserve throws even when the selected model has a valid override.",
      "rationale": "The coder must choose between `getCompactionSettings` (one call, also yields `enabled`, matches pi's own check and its error) and `getCompactionReserveTokens` plus a separate `getCompactionEnabled` (isolates the limit from keep-recent). That is a design decision, and the two choices give different readings for the same settings file.",
      "concrete_case": "`{compaction:{keepRecentTokens:\"x\"}}`: one choice reads the limit unknown, the other reads window minus 16384. `{compaction:{modelOverrides:{\"openai/other\":\"bad\"}}}` with the selected model `anthropic/x` must read KNOWN. The spec says only \"a `modelOverrides` entry is not an object\", which reads as unknown for any model.",
      "recommendation": "Decide in the design: use `getCompactionSettings(model)`, because it is pi's own call and a refused setting is pi's to report. Then rewrite the scenario with the exact refusals: invalid ordinary `reserveTokens`, invalid `keepRecentTokens`, and a non-object or invalid entry for the selected model's key. Add the converse scenario that an invalid entry for a non-selected model reads known."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "proposal.md bullet \"pi's resolution is reached, not copied\"; package.json peerDependencies `*` (devDependency ^1.4.0); specs/session-data-store/spec.md (no scenario)",
      "finding": "Version skew is unaddressed. Jefferson's peer range is `*`, but `pi.getSettings()`, `SettingsManager.inMemory` and `getCompactionSettings(model)` are verified only in 1.4.0 and 1.9.1 (and 1.10.0). Per the changelog, per-model overrides arrived in 0.86.0. A pi that lacks `inMemory`, `getSettings` or the `model` argument makes the read throw or, worse, silently ignore the override and return a wrong reserve.",
      "rationale": "The spec says \"A read MUST NOT throw\" but has no scenario for a host whose `getSettings` or `SettingsManager.inMemory` is missing. It also has no scenario for a stale-context throw (Michael's T6). `data/` files today import only types from the pi package. A runtime import of `SettingsManager` in `data/` loads the pi package in every data test and puts a host value into a host-agnostic store. A missing named export under the loader's jiti is `undefined`, so the failure appears only at call time.",
      "concrete_case": "An older pi where `pi.getSettings` is not a function: `pi.getSettings()` throws TypeError inside the sample. Or a stale `pi` after `/reload` where `assertActive` throws. The spec has no scenario for either, so nothing proves the limit reads unknown and the footer survives.",
      "recommendation": "Design must: (1) wrap the whole settings read (getSettings, SettingsManager access, inMemory, resolver) in one catch that yields unknown; (2) keep the resolver call in the feed and pass the store an injected reader, so `data/` imports no runtime pi value and the store's tests need no pi package; (3) add scenarios for a host with no `getSettings` / no `SettingsManager` and for a throwing reader; (4) state the lowest verified pi (1.4.0). See owner question on the peer floor."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "specs/statusline/spec.md, Requirement \"The compaction limit is a variable\"; proposal.md bullet 2 and Left open O2",
      "finding": "The text of a zero or negative limit is not pinned. `compactCount(-400000)` returns \"-400000\" and `compactCount(0)` returns \"0\", and nothing in the spec decides whether `$compactionLimit` keeps that. The \"reserve past the window\" scenario proves only the `$calc` result (-25), not the limit's own text. A reserve equal to the window gives a limit of 0. Then `contextTokens / compactionLimit` is Infinity, which the evaluator reads as no value (`format.ts` around line 906), so the piece or instrument blanks. No scenario states that outcome.",
      "rationale": "O2 is explicitly left to the design, but the zero-decision rule requires the answer to be settled and proved before Implement. The spec's phrase \"as `$contextWindow` writes one\" is silent on negatives. The `-` the shared formatter writes is a user-visible choice, and Michael asked for it to be \"pinned in a scenario\".",
      "concrete_case": "Global reserve 600000 with a 200000-token model: limit −400000, `$compactionLimit` renders \"-400000\" under the current formatter, against \"400k\" for the positive case. A reserve of 200000 on a 200000 window gives limit 0, and `$bar(contextTokens / compactionLimit * 100)` hits a zero divisor at render.",
      "recommendation": "Design picks one: teach `compactCount` negatives (`-400k`) or have the limit write its own text. Add scenarios for the limit's text at a negative value and at zero. Add one for `$calc(contextTokens / compactionLimit * 100)` and `$bar(...)` when the limit is 0, stating the observed blank. Test them against the real formatter."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, Scenarios \"A settings file edited by hand\" and \"A compaction setting changes with no append\"",
      "finding": "Two freshness scenarios assert pi's own behaviour that no automated Jefferson test can prove, and the first is worded inconsistently. \"A settings file edited by hand\" says the store keeps the settings its last sample read. The store holds no settings. It calls `pi.getSettings()` each sample, and pi's in-memory manager stays unchanged until `/reload`. A fakePi cannot show \"pi watches no settings file\", so any test would be tautological. The \"/settings\" scenario's pi half (the in-memory merge is synchronous) is likewise pi's.",
      "rationale": "Standard §3 requires every scenario to name a task and a test, or be marked as Joel's to observe. What Jefferson owns is only that it re-reads settings on each sample and caches nothing between samples. The test must assert that observable; the rest belongs to the live check.",
      "concrete_case": "A test where fakePi's `getSettings` returns `{compaction:{enabled:false}}` on one sample and `{}` on the next must show the limit going unknown then known with no append. That proves the per-sample read. Nothing automated proves that a hand edit stays invisible until `/reload`.",
      "recommendation": "Reword the scenarios to the Jefferson-owned observable (\"every sample calls the settings reader; no value is held between samples\"). Mark the pi-side halves (hand edit invisible until `/reload`, `/settings` visible at the next render) as `Joel observes`, per the O5 live check."
    },
    {
      "id": "RDY-6",
      "severity": "major",
      "location": "proposal.md bullet 5 (`$timed(compactions, 8)` \"shows after each compaction\"); specs/statusline/spec.md Scenario \"A count timed\"; session-data-store.ts instants stamping",
      "finding": "The proposal overclaims how `$timed(compactions, n)` behaves. The store stamps an instant at the first sample (`previous === undefined`) and at every change of the value. So `$timed(compactions, 8)` also shows the count for 8 seconds at the first render of every session (including a resume that holds old compactions, or zero), and after every `/tree` move that changes the count. The scenario covers only a compaction landing.",
      "rationale": "A user reading \"shows after each compaction\" will not expect a flash at startup or on `/tree`. The behaviour follows the existing stamping rule (`$timed(totalMessages, 8)` does the same), but this change's spec must pin it or a test written to \"shows after a compaction\" will leave the first-sample case undecided. The spec also gives the limit no `changedAt` statement. Whether `compactionLimit` carries an instant (it must, since variables are uniform) is a design detail to settle.",
      "concrete_case": "Session resumed with 2 compactions: the first render's count instant equals the first sample time, so `$timed(compactions, 8)` renders `2` for 8 seconds without any compaction happening.",
      "recommendation": "Add scenarios for the first sample and for a `/tree` change, or soften the proposal's wording to \"shows when the count changes, and at the first render\". State the limit's `changedAt` rule (stamped like the context datums, unknown being a value) in the spec."
    },
    {
      "id": "RDY-7",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, Requirement \"The one copied rule names its source\", Scenario \"The copy names what it copies\"; proposal.md bullet 8",
      "finding": "The scenario is a source-text search. No existing test greps for `shortcut:` (searching `tests/` finds none), so the scenario has no test. A grep-based test would be an existence check, which the standard disfavours. It also fixes `AGENTS.md`'s \"five hits\" line, which this change moves to six hits (the four pi-rule copies, the `configuration.ts` note, and the new copy). Neither is a behavioural proof.",
      "rationale": "Standard §3: every scenario names a test, or is marked as an observer's. A reviewer-checked comment convention does not need a Gherkin scenario.",
      "concrete_case": "A coder asked to write the failing test for this scenario has to invent a source-grep test and its path.",
      "recommendation": "Demote to a requirement sentence checked by review. Mark it \"reviewer observes\" in `tasks.md`. Keep the AGENTS.md count update as the Doug docs task, not a test."
    },
    {
      "id": "RDY-8",
      "severity": "minor",
      "location": "proposal.md Impact, Tests bullet (\"`fakePi` has no `getSettings` and needs no fake\"); tests/session-data-feed.test.ts:14-28",
      "finding": "The sentence is misleading. The real resolver needs no fake, but fakePi must gain a `getSettings` returning raw settings for every feed test that proves a settings scenario (an external-boundary seam, which is legitimate). Every existing feed test whose fakePi lacks `getSettings` will hit the new catch and silently read an unknown limit, which can mask a bug in the reader.",
      "rationale": "Standard §3: fake only external side-effect boundaries, and show how a check catches a mistake. A reader wrapped in a catch-all turns a wrong seam into a green test.",
      "concrete_case": "A test of \"No warning for a refused setting\" that passes because fakePi has no `getSettings` (TypeError caught) rather than because pi refused the value.",
      "recommendation": "State that fakePi gains `getSettings` (default `{}`) and that the settings tests use real pi values. Require one test that fails if the catch swallows a TypeError from a missing `getSettings` where pi should have supplied it (red/green proof of the catch's reach)."
    },
    {
      "id": "RDY-9",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, Requirements \"The store holds the compaction limit\" and \"The store holds the branch's compaction count\" (clause \"unknown after release\")",
      "finding": "The \"unknown after release\" clause has no scenario for either datum. The post-compaction boundary is also unnamed: `getContextUsage()` returns `{tokens:null, contextWindow, percent:null}` after a compaction, so the limit stays KNOWN while `contextTokens` is `?`. That is the case Joel's own live check meets right after `/compact`.",
      "rationale": "Standard §3 requires each boundary case named (empty, missing, malformed, zero, uninitialized) or stated `none`. The spec names the refused-setting and no-usage cases but not release, empty session (leaf null), a reserve equal to the window (limit 0), or the post-compaction state.",
      "concrete_case": "After `store.dispose()`, `sample()` returns released readings: `compactionLimit` and `compactions` must read unknown with no throw, and `pi.getSettings()` must not be called on the stale pi. After `/compact`, a row `$compactionLimit` still renders `400k` while `$bar(contextTokens / compactionLimit * 100)` blanks.",
      "recommendation": "Add scenarios for release (both datums, no host call), for an empty session (leaf null gives 0), for the limit at exactly 0, and for the post-compaction state (limit known, tokens null)."
    },
    {
      "id": "RDY-10",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, Scenario \"No warning for a refused setting\"",
      "finding": "The scenario asserts an absence (\"no warning names the setting\") without naming the observable that proves it.",
      "rationale": "Standard §3: observable assertions. Without a named boundary, the test is an unfalsifiable \"nothing happened\".",
      "concrete_case": "A test that passes whatever the code does, because it never inspects `ctx.ui.notify` or the logger.",
      "recommendation": "Name the observable: no call to the fake `ui.notify` and no `console.warn` / `process.stderr` write while a refused setting is sampled. Pair it with a control case in which a deliberate warning is observed, so the assertion can fail."
    },
    {
      "id": "RDY-11",
      "severity": "minor",
      "location": "proposal.md \"BREAKING: none\" and Impact; absent rollback statement",
      "finding": "Rollback and downgrade are not stated. The change adds no persisted state, no settings write and no entry type, so reverting PR #34 is a clean rollback. The release also carries `$calc`, so a revert drops both. A user whose document already names `$compactionLimit` and who then runs the earlier Jefferson gets the unknown-name rule.",
      "rationale": "The design's Migration Plan must cover rollback and mid-flight deploy. The documented behaviour of an unknown name is that the instrument blanks (ADR 0020), but I did not verify the downgrade path (a refused document renders the default row and warns).",
      "concrete_case": "A pi-jefferson.json with `$bar(contextTokens / compactionLimit * 100)` run on a Jefferson without these names renders the instrument blank, not an error. A format written `$calc(...)` on a Jefferson without `format-arithmetic` may refuse the document and show the default row.",
      "recommendation": "Add one Migration Plan paragraph in the design: additive, no state, revert PR #34 to roll back, downgrade blanks instruments naming the new names (verify the `$calc` half), no `tasks.md` post-merge actions."
    }
  ],
  "assumptions": [
    {
      "assumption": "pi 1.4.0 and 1.9.1 both expose `SettingsManager.inMemory` and `getCompactionSettings(model)` in their `d.ts`, and `ExtensionAPI.getSettings` in 1.4.0.",
      "status": "verified"
    },
    {
      "assumption": "`inMemory` migrates and clones the settings, then loads through `fromStorage`, with no file I/O. The resolver validity checks throw as Chidi measured them.",
      "status": "verified"
    },
    {
      "assumption": "The store already has `readBranch` (used by notices), the scan is keyed on `(sessionId, leafId)`, and the first sample stamps every instant.",
      "status": "verified"
    },
    {
      "assumption": "`data/` files import only types from the pi package today. Only `startup.ts` and `configuration.ts` import runtime values.",
      "status": "verified"
    },
    {
      "assumption": "A runtime value `pi.getSettings` / `SettingsManager.inMemory` behaves the same in every pi from 0.86.0 to 1.4.0 and in future pi.",
      "status": "unverified"
    },
    {
      "assumption": "Unknown named variables blank an instrument rather than refusing a document, including on a Jefferson that predates these names.",
      "status": "unverified"
    },
    {
      "assumption": "`format.ts` renders no value when `$calc` divides by a zero runtime operand (Infinity read as no value).",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "What is the lowest pi version this change supports for the compaction limit, given `peerDependencies` is `*`?",
      "options": [
        "Feature-detect and read unknown below 1.4.0, with no package.json change",
        "Raise the peer floor to ^1.4.0 in package.json",
        "Verify older versions (0.86.0 to 1.3.x) and document the floor as the earliest with per-model overrides"
      ],
      "recommended_option": "Feature-detect and read unknown below 1.4.0, with no package.json change",
      "why": "The resolver, `getSettings` and the `model` argument are verified only from 1.4.0. A feature-detecting catch keeps the footer working on older pi at no cost, and a peer-floor change would be a release-facing decision that Joel's rulings do not cover. This is Michael's design call and needs no owner ruling unless he wants a floor."
    }
  ],
  "not_checked": [
    "tasks.md and design.md, which do not exist yet. File Boundary, Check Inventory labels (`RG:`), task ordering and Joel-observed task marking are Stage 5 concerns.",
    "Whether the `format-arithmetic` archive is committed (T1). I had no shell and did not inspect git state.",
    "Any pi version below 1.4.0, and pi 1.10.0 beyond Chidi's diffs.",
    "A virtual-model selection (Michael's T10 is source-read only).",
    "The downgrade path for a document that names `$compactionLimit` or `$calc` on an earlier Jefferson.",
    "Running the existing tests, and the exact `Readings` literal sites (about ten test files)."
  ]
}