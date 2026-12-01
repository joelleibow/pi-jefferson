{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Council verdict on codebase fit: the proposal's account of the existing system is accurate — every path, symbol and line range it and the orientation cite exists on disk and behaves as described, and no cited current state is contradicted. Proceed to design, but first fix four things: the statusline delta's number-table requirement loses the clause that says what its column is the one home of (CB-1); the store's `Readings`/`INSTANT_NAMES` growth is in neither the Impact list nor any delta even though the timed scenario requires four new instants (CB-2); two code comments that this change makes false — `cost.ts:6` and `shipped.ts:32-33` — sit in no file boundary (CB-3); and the test consequences of the `Readings` shape change reach beyond the fixture list (CB-4). Nothing is blocking at this stage.",
  "findings": [
    {
      "id": "CB-1",
      "severity": "major",
      "location": "openspec/changes/turn-token-variables/specs/statusline/spec.md:44-46 (against openspec/specs/statusline/spec.md:2906-2908)",
      "finding": "The MODIFIED block for the number table replaces the living body \"The table's number column MUST be the one home for which names carry a number.\" with \"The number column MUST be the one home.\" The clause naming what the column is the one home of is dropped, and the requirement is left as a MUST with no object.",
      "rationale": "openspec's MODIFIED form is to copy the entire existing block and edit only the intended part; the intended edit here is the title (RENAMED) plus five names. A dangling MUST is a spec defect that archives with the change, and it breaks the zero-decision rule: an implementer writing the test cannot tell what the requirement asserts, and a reviewer diffing delta against living spec sees a silent narrowing beyond the rename.",
      "concrete_case": "A coder writing the proof for \"One table lists the variables and which carry a number\" reads the delta body, sees no statement about which names carry a number, and either asserts nothing or invents the rule; the archived spec then holds a requirement whose only content is a heading.",
      "recommendation": "Restore the copied clause and change only the title reference, e.g. \"The table's number column MUST be the one home for which names carry a number.\" — keeping `michael-council-rulings.md` M19 as its source."
    },
    {
      "id": "CB-2",
      "severity": "major",
      "location": "openspec/changes/turn-token-variables/proposal.md \"Impact\" (code bullet); openspec/changes/turn-token-variables/specs/statusline/spec.md:37-40",
      "finding": "Neither the proposal's Impact list nor either delta names the two store declarations the turn variables actually need: `Readings` (`extensions/jefferson/data/session-data-store.ts:34-51`) gaining the turn reading, and `INSTANT_NAMES` (`:23-27`) gaining the four turn instants that the statusline delta's \"A turn total timed\" scenario and `$timed`'s `changedAt` requirement (`extensions/jefferson/format.ts:648-657`) both depend on.",
      "rationale": "The store's `instants` record is typed by `INSTANT_NAMES` and every instant is stamped in `sample()`; `$turnTotalTokens` taking \"the latest change among the four counts it adds\" is only expressible if four turn names join that list. Without it the delta's scenario has no implementable form. The Impact's \"the store's usage scan and its repaint comparison\" understates the store change to two functions.",
      "concrete_case": "Design and tasks written from the Impact alone produce the scan and the widened `turnEnded()` comparison, then fail the \"A turn total timed\" scenario because `readings.instants.turnOutputTokens` does not exist and `$turnTotalTokens.changedAt` has nothing to take the maximum of.",
      "recommendation": "Name `Readings` and `INSTANT_NAMES` in the Impact (and in the design's file boundary) as modified, and state in the design where the four turn names sit in the list — the orientation's T4 already notes that `tests/configuration.test.ts:2234-2274` hardcodes each variable's expected instant against its index in `INSTANT_NAMES`, so any insertion shifts `cost` and `notice`."
    },
    {
      "id": "CB-3",
      "severity": "major",
      "location": "openspec/changes/turn-token-variables/proposal.md \"Impact\" (prose bullet, citing michael-orientation T12); extensions/jefferson/components/variables/cost.ts:6; extensions/jefferson/shipped.ts:32-33",
      "finding": "Two code comments become false and appear in no delta, no Impact line and no proposed file boundary: `cost.ts:6` cites the requirement title by name (\"statusline, \\\"Nine of Jefferson's variables carry a number\\\"\"), which the RENAMED block retires; `shipped.ts:32-33` says \"The seventeen names … assembled from the ten datum files\", and `shipped.ts` is not otherwise edited by this change.",
      "rationale": "The proposal's \"prose this change makes false\" list is copied from T12, and T12 omits both — while T4 in the same document names them as citations/counts the change falsifies. Two lists in one orientation disagree and the proposal inherited the incomplete one, so the eventual tasks.md will not touch either file and the repo keeps two dangling references after the change lands. The standard requires every file in scope marked.",
      "concrete_case": "After archive, `cost.ts:6` points at a requirement title `openspec/specs/statusline/spec.md` no longer holds, and a reader of `shipped.ts` is told the shared set carries seventeen names when `Object.keys(SHIPPED.variables)` returns twenty-two.",
      "recommendation": "Add both files to the change's file boundary as `Modify` (restate the `cost.ts` comment against the new title; change \"seventeen\" to the new count and confirm \"ten datum files\" still holds if the names stay in `tokens.ts`), and widen the proposal's prose bullet to match T4 rather than T12."
    },
    {
      "id": "CB-4",
      "severity": "major",
      "location": "tests/session-data-store.test.ts:147-155; tests/instrument.test.ts:33-57; proposal.md \"Impact\" (\"the test fixtures that pin the set's names and counts move with them\")",
      "finding": "The `Readings` shape change reaches two test invariants that the orientation's fixture list (T10) and the proposal's Impact do not name: the ordered `Object.keys(sample)` assertion in \"the ten seeded datums, every instant and the render's instant, in order\" (`:149-152`), and `unreadable()`, the datum guard built from `Object.keys(unknown)` (`instrument.test.ts:49-57`), which covers a new datum only if the field is required (so the `unknown` literal must list it) or is manually added.",
      "rationale": "T10 lists fixture literals (`session-data-store.test.ts:16,32`, `configuration.test.ts:35,787`, `row-renderer.test.ts:43`, `variables-report.test.ts:14`, `fixtures/machine-locale.ts:17`, `hidden-edges.ts`, `format.test.ts`, `instrument.test.ts`) but the ordered key list is a different kind of breakage: it passes typecheck and fails at runtime, and it also means a deep-equal `assert.deepEqual(sample, seed)` (`:154`) must carry the new field. The guard matters because the design's open choice between a required and an optional field (like the existing `Readings.notice?: Notice`) decides whether an instrument that wrongly reads the turn datum fails loudly or silently reads `undefined`.",
      "concrete_case": "The design makes the field optional to avoid churning ten fixtures; the store returns it only when held, as it does for `notice`; `unreadable()` never learns the key; a shipped instrument that starts reading the turn reading passes the \"any datum this declaration does not display must remain unread\" test, so the guard silently stops guarding the change's own datum.",
      "recommendation": "Record in the design that the turn reading is a required `Readings` field (or, if optional, that `instrument.test.ts`'s `unknown` literal gains it and the `:147` key list gains it in the position the sample writes it), and list both tests in the change's boundary."
    },
    {
      "id": "CB-5",
      "severity": "minor",
      "location": "extensions/jefferson/variables-report.ts:56-62, 76-84; tests/variables-report.test.ts:33-55; proposal.md \"Impact\" (\"`/jefferson`: the five turn lines appear in set order\")",
      "finding": "The `/jefferson` report's source needs no change — `lines()` iterates `Object.entries(set.variables)` — so \"set order\" is nothing more than the declaration order in `components/variables/tokens.ts` as spread by `shipped.ts`. What does change is the report's pinned output: `tests/variables-report.test.ts:34-54` asserts the whole Jefferson table as one string.",
      "rationale": "The Impact reads as if the report code moves with the change, which sends a coder looking for an edit in `variables-report.ts`; conversely it does not say the only edit is the expected text of `:34-54`, which fails the moment the five names exist. \"Set order\" is also not a term any spec defines.",
      "concrete_case": "Turn names declared in a separate block at the top of `tokensVariables` (before `inputTokens`) put the five `/jefferson` lines above `$inputTokens`, contradicting NM-R14's \"in set order\" reading of the session totals, and the test at `:34-54` fails with a diff rather than a clear boundary.",
      "recommendation": "Say in the Impact that the report's text changes while `variables-report.ts` does not, that the order is declaration order within `tokens.ts`, and name `tests/variables-report.test.ts:34-54` as `Modify`."
    },
    {
      "id": "CB-6",
      "severity": "minor",
      "location": "extensions/jefferson/data/session-data-store.ts:292-301, 176-201",
      "finding": "The widened repaint comparison has an aliasing trap to copy around: `turnEnded()` captures `const previous = scanCache?.totals` before `this.sample()`, because `sample()` reassigns `scanCache` and mutates `pulled.totals`. A turn reading held only in the `pulled` copy would be compared against itself after `sample()` and the new scenario would never repaint.",
      "rationale": "T3 states the comparison must widen but not the shape that makes it work. The existing code's `previous`-then-sample order is load-bearing; a design that stores the turn reading in `pulled` (the pulled-value comparison copy, which exists for instant stamping) and reads it inside the same `turnEnded()` call gets a permanently equal comparison — a silent no-op that also disarms the all-zero-response fix.",
      "concrete_case": "An aborted turn appends an assistant message with all-zero usage: totals unchanged, turn reading goes from the previous counts to four zeros. If the comparison reads the post-sample `pulled` copy, `previous === current`, no repaint is requested, and the instrument shows the previous turn's figure until something else renders — exactly the defect T3 identified.",
      "recommendation": "State in the design that the previous turn reading is captured from the scan cache (or from `pulled`) before `this.sample()` runs, the way the totals are, and prove it with the \"all-zero usage\" case rather than only the totals-changed case."
    },
    {
      "id": "CB-7",
      "severity": "minor",
      "location": "proposal.md \"Live check\"; extensions/jefferson/faults.ts; extensions/jefferson/data/session-data-store.ts:53-72",
      "finding": "The change adds a derived datum with no fault, warning or log surface: a wrong turn figure is silent, and the only production triage route is `/jefferson`'s Shows column (`variables-report.ts:47-53`) read beside the row itself. The proposal hands the live check to Joel without saying what he is meant to observe that distinguishes the settled semantics.",
      "rationale": "The standard's boundary-logging rule (entry/decision/outcome fields, explicit error behaviour) does not bite here — the change adds no entry point, use case or adapter, and the store's read path is total and never throws, so there is nothing to log. But this is the first store datum that is *designed* to disagree with the session totals (R5), so \"the figure looks wrong\" is the expected failure mode and must be distinguishable from \"the figure is wrong\".",
      "concrete_case": "A turn that starts a subagent fleet: the row shows `$totalTokens` up about 3M and `$turnTotalTokens` near 60k. Nothing warns; the user reads the pair as a bug, when R5 makes exactly that gap correct. `/jefferson` shows the same two texts beside each other and no more.",
      "recommendation": "Record in the design/tasks the exact live check in R5's terms (one row reading `$totalTokens · $turnTotalTokens`; the turn figure stays near the main model's count across a subagent turn while the session total jumps), and state that `/jefferson` is the triage route — it will list the five names with their current text and needs no change to do so."
    },
    {
      "id": "CB-8",
      "severity": "minor",
      "location": "openspec/changes/turn-token-variables/specs/session-data-store/spec.md:58-67",
      "finding": "The MODIFIED requirement's first scenario keeps the title \"The datums the shipped instruments display\" while its body now counts over \"every datum a shared variable names\". Scenario names are the identifiers tasks.md maps to tests under the standard.",
      "rationale": "The rule being changed is exactly the one T5 identified (the store now holds a datum no shipped default names), and the scenario that proves it still reads as if only shipped instruments matter. A task table built from scenario names will scope the proof to the shipped instruments' defaults, which is the reading the change exists to replace.",
      "concrete_case": "A coder maps \"The datums the shipped instruments display\" to an existing inspection test over `SHIPPED.instruments` defaults, proves nothing about the turn reading (no default format names a turn variable), and the modified requirement ships unproven.",
      "recommendation": "Rename the scenario to match its body (e.g. \"The datums the shared variables name\"), or add a scenario whose WHEN is `SHIPPED.variables` and whose THEN is that the store holds each datum one of them names and no datum none does."
    },
    {
      "id": "CB-9",
      "severity": "minor",
      "location": "openspec/changes/turn-token-variables/specs/session-data-store/spec.md:43-49 (against :5-7)",
      "finding": "The requirement says the store holds \"the assistant message last in append order, on whichever branch it sits\", but the \"A session replacement\" scenario's WHEN narrows it to a session \"whose entries end in an assistant message\".",
      "rationale": "The rule's distinguishing property (T6: append order across all branches, not the last entry, not the branch's tail) is the boundary case a test writer is most likely to get wrong. The scenario that would cover it — a resumed session whose last entries are a tool result or a compaction — is not written; \"A tool result carrying usage\" covers it inside a live turn only.",
      "concrete_case": "A session resumed after a compaction: entries end in the compaction entry, the last assistant message is earlier. A test written from the replacement scenario's wording supplies a trailing assistant message and the implementation passes while reading the wrong entry would also pass.",
      "recommendation": "Widen the scenario's WHEN to \"whose entries hold an assistant message that is not the last entry\" (or add that case), so the append-order rule is proved where it can fail."
    }
  ],
  "assumptions": [
    {
      "assumption": "Every existing path, symbol and line range cited across proposal.md, both deltas, michael-orientation.md, research-chidi.md, research-eleanor.md and plan-context.md exists on disk as cited: `scanTotals` at `session-data-store.ts:75-93`, `turnEnded()` at `:292-301`, `INSTANT_NAMES` at `:23-27`, `UsageTotals` at `:11-17`, `$totalTokens` sum at `tokens.ts:26-28`, the notice gate at `session-data-feed.ts:79-97`, `variableKey` at `variable.ts:57`, the cost comment at `cost.ts:6`, the `shipped.ts` counts, `ARCHITECTURE.md:39`'s \"turn_end compares the five totals\", the layout spec's \"count formatter two of them share\" at `:528-529`, and every test and docs line cited.",
      "status": "verified"
    },
    {
      "assumption": "The five turn names can join `components/variables/tokens.ts` without making a pinned fact false: `compact-count.ts`'s header (\"two datum groups\") and extension-source-layout's \"the count formatter two of them share\" both stay true, and `shipped.ts`'s \"ten datum files\" stays true.",
      "status": "verified"
    },
    {
      "assumption": "No feed change is needed: `turn_end` is already subscribed unconditionally (`session-data-feed.ts:72`) and `tests/session-data-feed.test.ts:324` pins exactly four subscriptions; the turn reading comes from `readEntries()` under the existing `(sessionId, leafId)` key.",
      "status": "verified"
    },
    {
      "assumption": "The tokens instrument's default format and label stay `$totalTokens` / `Tokens:` (`components/instruments/tokens.ts`), so R1's \"no change to the tokens instrument's default\" is satisfiable without touching that file.",
      "status": "verified"
    },
    {
      "assumption": "The delta shape is legal openspec: a `## RENAMED Requirements` FROM/TO pair whose new title is then used by a following MODIFIED header has a successful precedent in this repo at `openspec/changes/archive/2026-11-03-session-data-store/specs/statusline/spec.md:3-10`; and every MODIFIED block in this change retains each living scenario name, which `--strict` requires.",
      "status": "verified"
    },
    {
      "assumption": "RENAMED + MODIFIED + ADDED apply cleanly under `openspec validate --all --strict` for this change specifically.",
      "status": "unverified"
    },
    {
      "assumption": "The design will make the turn reading a required `Readings` field; if it is optional like `Readings.notice`, the fixture breakage differs and the `unreadable()` guard needs the field added by hand (CB-4).",
      "status": "unverified"
    },
    {
      "assumption": "pi 1.7.0 (as well as the pinned 1.4.0 dev copy) dispatches the extension-layer `turn_end` on the failure path that appends the all-zero assistant message, so the widened comparison can be observed in production and not only in a unit test with faked entries.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "No shell tool in this session: I could not run `pnpm test`, `pnpm typecheck` or `openspec validate --all --strict`, so the pass/fail state of the change's deltas and the final test counts are unverified.",
    "I did not read pi's `node_modules` sources; Chidi's claims about turn boundaries, persistence timing and failure paths are taken as given, including the open question of whether `turn_end` reaches an extension handler on the failure path.",
    "I did not audit the docs prose beyond the counts the orientation names (`docs/instruments.md:32,54,56`, `docs/formats.md:24,38`, `docs/extension-authors.md:212`), and did not review the docs pass's scope.",
    "I did not trace every hand-built `Readings` site in `tests/` exhaustively; CB-4 reports two invariants T10 does not list, not a complete inventory.",
    "I did not evaluate the R5 semantics (main model only) on its merits; that is settled by owner-rulings R5 and checked here only for whether the code can express it."
  ]
}