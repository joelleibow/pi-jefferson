{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The change migrates safely. It is additive with no data, schema or config-key change. Pi 1.4.0 and 1.7.0 behave the same on this path. The only rollback effect is that a downgraded Jefferson rejects any user format that names a turn variable and renders the default row. Do not hand this to design as is, because the delta specs leave five behaviours unpinned. The tasks that follow will have no named test for them, or the coder will have to invent the boundary. Pin these first: (1) the cache-warm `usage` entry and the branch summary as exclusions, (2) the unknown-to-zeros repaint, (3) no new host subscription, (4) freshness and derivation bounds for the new datum, (5) a missing or malformed usage on the latest assistant message. The minor items can be settled in design.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, ADDED 'The store holds the latest response's usage', scenario 'A tool result carrying usage'",
      "finding": "The requirement says the store MUST NOT add usage from a tool result, a `usage` entry, a compaction or a branch summary. The only exclusion scenario covers a tool result and a compaction. A `usage` entry and a branch summary have no scenario.",
      "rationale": "pi writes cache-warm `usage` entries after a response (`cache-warmer.js` `appendUsage('cache_warm', …)`, per Michael T1). That makes it the commonest real trap: an implementation that takes the last usage-bearing entry, or the last non-user entry, passes every listed scenario and shows the warm's tokens as the turn. Every scenario in the delta must be provable by a named test, and no test is forced for these two exclusions.",
      "concrete_case": "Entries: assistant(in 4000, out 1200, …), then `usage` entry cache_warm (in 0, out 0, cacheRead 90000, cacheWrite 0), then branch_summary with usage. An implementation using 'last entry carrying usage' returns the warm's counts, and no listed scenario fails.",
      "recommendation": "Extend that scenario, or add two: after the assistant message a `cache_warm` `usage` entry and a branch-summary entry with usage are appended, and the store still holds the assistant message's four counts."
    },
    {
      "id": "RDY-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, MODIFIED 'A pushed change that alters displayed data results in a repaint', scenario 'A turn boundary alters only the latest response's usage'",
      "finding": "The scenario covers only the transition from the previous response's non-zero counts to zeros. It does not cover unknown to four zeros: the first response of a session that fails with `EMPTY_USAGE` (zeros), where the totals stay at zero and the turn reading goes from unknown to zeros.",
      "rationale": "The existing `turnEnded()` compares `scanCache?.totals` with the fresh sample, and its guard `previous !== undefined` skips the comparison when nothing was cached. The widened comparison needs a stated rule for 'unknown to known'. Without it, a format naming a turn variable stays blank after an errored first turn, which is the failure the scenario exists to prevent. The coder would have to choose whether unknown to zeros counts as a change.",
      "concrete_case": "New session, a row naming `$turnTotalTokens` renders nothing. The first prompt fails in `handleRunFailure`: an assistant message with all-zero usage is appended and `turn_end` fires. The totals are 0 before and after. Whether a repaint is requested depends on how unknown-to-zeros is compared, and the spec is silent.",
      "recommendation": "Add a scenario: turn boundary, the store read the latest response's usage as unknown, the appended response reports zeros, and a repaint is requested. State that unknown to known counts as a change, as 'Unknown is a value too' does for the context usage."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "specs/session-data-store/spec.md (no scenario) and proposal.md 'Deliberately not done: no new host subscription'",
      "finding": "Nothing in the delta enforces michael-orientation T9 and S5: the turn reading comes from the entry scan, with no new subscription and no ride on the `message_end` subscription that only exists when a format names `$notice`. The proposal states it as prose only.",
      "rationale": "All the delta's scenarios (latest-by-append-order, resume re-seeding, zeros, branch move) can be satisfied by a `message_end` or `turn_start` handler plus a seed from the entries. That choice contradicts the existing requirement that the notice's subscriptions exist only while a placed format names `$notice`. It also misses a `message_end` handler's replaced usage, which pi persists. A task cannot name a failing test for a rule no scenario states.",
      "concrete_case": "The only placed format is `$turnTotalTokens` and no format names `$notice`. A design that adds a `message_end` listener to capture usage passes every scenario here, yet the feed now takes a subscription that 'The notice's subscriptions exist only while…' forbids.",
      "recommendation": "Add a scenario to the new store requirement: a placed format names a turn variable, none names `$notice`, and the feed subscribes to no event beyond the always-on four, because the turn reading comes from the entry scan the totals already use. State that the figures are the usage persisted on the appended entry, so a `message_end` replacement is what the store holds."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "specs/session-data-store/spec.md: the 'Freshness never exceeds the host's delivery', 'Expensive derivations are bounded…' and 'Store data does not survive a session replacement' requirements are not modified",
      "finding": "The delta adds a datum without saying how current it is, which the existing requirement demands ('For every datum it holds, the store MUST state how current that value is'). It also does not extend the scan-once scenario or the session-replacement scenarios to the turn reading. The only replacement scenario is 'whose entries end in an assistant message'.",
      "rationale": "Three questions are left to the coder: is it derived in the same scan under the same `(sessionId, leafId)` key, is it read per sample, and is it dropped on disposal and on replacement. A second scan or second cache key would pass every scenario and break 'derived at most once per render'. Nothing pins that a replacement to an empty session reads unknown rather than the old session's response.",
      "concrete_case": "The session had a response (turn total 28,000), then `/new` starts a session with no entries. No scenario fails if the store shows 28,000 or a stale zero. 'Before any response' covers only a session that never had one.",
      "recommendation": "Modify 'Freshness never exceeds…' to name the latest response's usage beside the totals ('read once per sample, from the entries the same scan reads'). Extend 'Two renders over one session's entries' so one scan yields both readings. Add a replacement scenario: the previous session held a response, the new session has none, and the store reads the latest response's usage as unknown. Add one for disposal: a disposed store reads it unknown. `tests/session-data-store.test.ts:369` ('ten datums') already pins disposal for the others."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, ADDED requirement ('the assistant message last in append order') and 'Before any response' scenario",
      "finding": "The delta does not say what the store holds when the last assistant message carries no usage, or a malformed one (a missing field, a non-finite count). The existing `scanTotals` skips an entry whose usage is `undefined`, so tolerance of that case is already part of the totals' behaviour. The new datum could be either unknown (the last assistant has no usage) or the previous assistant's counts (skip it).",
      "rationale": "The spec has to pick, because the two give different figures and different blanking. Sessions persisted by older pi versions, and the replace path in `AS` (`_replaceMessageInPlace`), make the case reachable. The standard's boundary rule requires the empty, missing and malformed cases to be named, or `none` stated. The coder would otherwise decide the datum's meaning.",
      "concrete_case": "Entries: assistant A (usage present), then assistant B whose `usage` is undefined or has `output: NaN`. The store holds either A's counts, unknown, or counts containing NaN. `$turnTotalTokens|group` then gets a non-finite number, which 'A number modifier on a value that has no number is ignored' handles on the render side, but the stored datum is still undefined.",
      "recommendation": "Decide in the spec and add a scenario. Recommended: the latest response is the last assistant message in append order, and one with no readable usage reads as unknown (never the previous response's counts, never NaN), consistent with 'Unknown is a distinguished value' and with the 'no stale value' rule."
    },
    {
      "id": "RDY-6",
      "severity": "minor",
      "location": "specs/statusline/spec.md, MODIFIED 'One table lists the variables and which carry a number', table header and body wording",
      "finding": "The delta changes the table's column header from 'Carries a number' to 'Number' and the sentence from 'The table's number column MUST…' to 'The number column MUST…'. The proposal says only that the title loses its count and the five names are added.",
      "rationale": "This is an undeclared edit to a requirement the proposal calls 'one home'. The two requirements that cite the table cite the 'number column', so the sentence change is harmless. The header change is untraced drift.",
      "concrete_case": "A reviewer diffing live against the delta sees `| Name | Carries a number |` replaced by `| Name | Number |` with no reason recorded.",
      "recommendation": "Revert to the live header and sentence unless the rename is intended. If intended, say so in the proposal and cite a source."
    },
    {
      "id": "RDY-7",
      "severity": "minor",
      "location": "proposal.md Impact ('the five turn lines appear in set order') against specs/statusline/spec.md",
      "finding": "The proposal claims `/jefferson` shows the five lines in set order. No delta scenario or modified requirement proves it, and the proposal does not decide where the five sit in the set. The delta's table lists them after `$cost`. `tokens.ts` holds the token group, which `shipped.ts` places before `cost`, and `INSTANT_NAMES` order decides instants indexed by position in `configuration.test.ts:2238`.",
      "rationale": "Position in the set fixes the report's line order, the test's index-keyed instants (inserting mid-list shifts `cost` and `notice`) and the layout of the shipped payload. That is a design choice a coder would otherwise make. The existing 'A command lists every variable' requirement covers the lines by itself, but nothing forces a test for these five.",
      "concrete_case": "The coder appends the five to `tokensVariables` after `totalTokens`, so the report order is tokens, turn, cost. The delta table's order (… cost, turn …) differs, and no scenario says which is right.",
      "recommendation": "Design should fix the order in the set and in `INSTANT_NAMES`. Either add one `/jefferson` scenario (a session with a latest response shows the five turn lines with their text, and a new session shows them blank), or drop the sentence from the proposal."
    },
    {
      "id": "RDY-8",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, MODIFIED 'The store holds the data its instruments display', scenario 'The datums the shipped instruments display'",
      "finding": "The clause 'the store holds no datum that no variable names' is checkable only by inspection. Variables are closures over `Readings`, so no automated test can derive which datums they name.",
      "rationale": "The delta spec's rule is that every scenario names the task and test that prove it, unless it is Joel's to observe. The original scenario had the same 'inspected together' wording, so this is inherited, but the change now rests on it to justify the first datum no default names.",
      "concrete_case": "A test asserting 'every `Readings` key is named by some variable' needs a hand-written key-to-variable map, which is itself the thing under test.",
      "recommendation": "Say in design how this scenario is proved. Either a reviewer-checked inspection, or a fixture that varies each `Readings` field and asserts some shared variable's text or number changes, with that fixture shown catching an orphan field. Do not let it pass as an unproven scenario."
    },
    {
      "id": "RDY-9",
      "severity": "minor",
      "location": "proposal.md 'Prose this change makes false' and michael-orientation T12",
      "finding": "The proposal bundles prose in code comments and prose in Markdown without saying which tasks own which.",
      "rationale": "Markdown (`ARCHITECTURE.md:39`, `docs/instruments.md`, `docs/formats.md`, `docs/extension-authors.md`) belongs to Bambadjan's docs pass, not `tasks.md`. Code comments and headers (`tokens.ts` header, `shipped.ts:32` 'seventeen names', `cost.ts:6` title citation, the test-title count strings in `registration.test.ts:3053,3062`, `configuration.test.ts:2237,2248`, `session-data-store.test.ts:369`) are code and need tasks, or they go stale.",
      "concrete_case": "A task list that sends all the 'false prose' to the docs pass leaves the `cost.ts:6` comment citing a retired requirement title and the `shipped.ts:32` count wrong.",
      "recommendation": "Design splits the list: code comments and test strings go to implementation tasks. The Markdown files in the proposal's list go to the docs pass and stay out of `tasks.md`."
    },
    {
      "id": "RDY-10",
      "severity": "minor",
      "location": "specs/statusline/spec.md, ADDED 'Five turn versions…' ('Before the session's first response' scenario) and owner-rulings.md",
      "finding": "A format that names a turn variable beside another variable renders nothing, label included, until the first response. This follows ADR 0020 but was settled by Michael (S1), not ruled by Joel, and no scenario shows the mixed-format case.",
      "rationale": "The orientation's own example row, `$totalTokens · $turnTotalTokens`, goes entirely blank in a new session, though `$totalTokens` is a known `0` there.",
      "concrete_case": "Joel places a `tokens` row with the format `$totalTokens · $turnTotalTokens`, runs `/new`, and sees an empty slot until the first reply.",
      "recommendation": "Add a mixed-format scenario so the behaviour is explicit and tested. See the owner question."
    },
    {
      "id": "RDY-11",
      "severity": "minor",
      "location": "proposal.md 'No name a format may write today changes … so nothing breaks'",
      "finding": "The statement is true for upgrade. It omits rollback: a user who adopts a turn variable and then downgrades, or a Jefferson revert, gets a rejected document and the default rows.",
      "rationale": "The rollback-mid-flight stress test asks for this. The effect is soft: it renders the default row with a warning, and it touches no data or session file. A migration note should still state it, and the archive should not claim 'nothing breaks' without it.",
      "concrete_case": "A user writes `$turnTotalTokens` in `~/.pi/agent/pi-jefferson.json`, the release is reverted, and the whole document is rejected with a warning naming the instrument and `turnTotalTokens`.",
      "recommendation": "Record this in `design.md`'s Migration Plan as the rollback effect, with no code change. Joel's config is never edited, per the standing rule."
    }
  ],
  "assumptions": [
    {
      "assumption": "Pi 1.4.0 and 1.7.0 are identical on this path: the turn, message and session events, the persisted assistant message's four counts, and the `EMPTY_USAGE` failure path (Chidi §6, Michael T13).",
      "status": "unverified"
    },
    {
      "assumption": "The live store matches the delta's premises: `scanTotals` walks `getEntries()` in append order and skips usage that is `undefined`. `turnEnded()` compares only the five totals and returns early when nothing was cached. The scan cache is keyed on `(sessionId, leafId)`. The `session-data-store.ts` listing confirms this.",
      "status": "verified"
    },
    {
      "assumption": "The live statusline spec's old title 'Nine of Jefferson's variables carry a number' is cited by exactly the two requirements the delta modifies (lines 2871 and 3528), so the RENAMED plus MODIFIED set is complete within `openspec/specs`.",
      "status": "verified"
    },
    {
      "assumption": "The delta's MODIFIED requirements carry every scenario the live ones carry ('Jefferson's variables are the bare names', 'A number modifier formats…', 'A pushed change…' with its three live scenarios plus the new one), so archive replacement loses none.",
      "status": "verified"
    },
    {
      "assumption": "The turn reading can be derived from the existing entry scan and cache key without a second scan, and the extension feed needs no `turn_start` or `message_end` subscription.",
      "status": "unverified"
    },
    {
      "assumption": "`components/variables/shipped.ts` was cited as current state but does not exist at that path. `extensions/jefferson/shipped.ts` does (line 32 reads 'seventeen names'), so Michael's `shipped.ts` paths refer to that file.",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "Before the first response in a session, a row whose format names a turn variable alongside others (for example `$totalTokens · $turnTotalTokens`) renders nothing at all, label included. Is that what you want, or should only the turn figure drop out?",
      "options": [
        "Blank the whole instrument until the first response, per ADR 0020 and 'only a variable a format names can blank it' (the current spec).",
        "Show the turn figure as 0 or a dash before the first response, which needs a new rule that changes the 'unknown, never zero' contract."
      ],
      "recommended_option": "Blank the whole instrument until the first response (the current spec). It keeps ADR 0020 and 'unknown is never zero'. The `$timed` and `$sessionName` formats already behave this way. Joel's live observation settles it either way, and a user who wants the total always shown can put it in its own instrument.",
      "why": "Michael settled this (S1) from ADR 0020 and Joel's rulings did not address it. It changes what Joel sees in a new session on the real thing, which is the check the archive waits for."
    }
  ],
  "not_checked": [
    "Tasks, `design.md` and the Migration Plan do not exist yet, so zero-decision, test-first, task-hygiene and dependency-order checks were not run.",
    "I did not run pi or the repository's tests and typecheck. The 915-of-915 baseline is Michael's.",
    "I did not verify Michael's line citations in pi's `agent-session.js` or `agent.js`, or Chidi's provider usage findings, beyond reading them.",
    "I did not check whether pi persists `usage: undefined` on any assistant message path (RDY-5). I did not verify the fixtures T10 lists (they were not opened), whether `Readings.turn…` is required or optional, or that 4 new `INSTANT_NAMES` keep every fixture compiling.",
    "I did not read the full statusline spec for other requirements that enumerate variable names. A grep for the counts and for `totalTokens` found only the cited ones.",
    "`docs/`, `ARCHITECTURE.md` and the archived ADRs were not read."
  ]
}