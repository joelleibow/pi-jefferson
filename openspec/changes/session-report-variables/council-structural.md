{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design. The scope is bounded well (eleven names, no store data for the three derived token figures, one scan, one price reader, notice behaviour untouched), but four structural items should be settled before the delta specs are final: (1) the proposal's 'no extension-source-layout delta' is nearly foreclosed by the statusline delta itself, so plan that delta; (2) the miss rule's 'one home' is the notice requirement, which also states the display gate the re-billing requirement then carves out — split the rule from the gate; (3) the statusline delta defers the message counts' default text to a change-local consult, which is a normative gap and a dangling pointer after archive; (4) the proposal's Impact list predates the binding variable-table ruling and omits the registration-test lists and the pin-comment edit in AGENTS.md.",
  "findings": [
    {
      "id": "S-1",
      "severity": "major",
      "location": "proposal.md, Impact, 'openspec/specs/extension-source-layout/spec.md' bullet (lines ~70-74); specs/statusline/spec.md 'The cache re-billing is variables' ('the tokens a compact count'); openspec/specs/extension-source-layout/spec.md:335, :528-529; extensions/jefferson/components/variables/compact-count.ts:1, cost.ts:9",
      "finding": "The proposal writes no extension-source-layout delta and says its 'two of them share' sentence goes false 'only if' a third datum file uses compactCount or a second shared formatter file appears, calling both open. The statusline delta already requires `$rebilledTokens` to be a compact count, and `$rebilledCost` to write `$cost`'s text, which is inline in cost.ts (`$${totals.cost.toFixed(3)}`), not a shared formatter. Today only context.ts and tokens.ts import compact-count.ts. Every placement that keeps one datum group per file (AGENTS.md: group by domain concept, never by data type) creates a third compactCount user or a new shared formatter file, so the trigger is effectively settled by this change's own spec.",
      "rationale": "One home for each fact, and structural completeness between specs/: a living requirement that this change makes false must be modified by this change's delta, not left for 'the design' to close, since a design cannot edit a spec. The proposal's calibrated claim ('both are open') does not hold once the statusline delta pins the text forms.",
      "concrete_case": "Design places `$rebilledCost`, `$rebilledTokens`, `$cacheMisses` in components/variables/rebilling.ts and imports compactCount for the tokens: compactCount then has three datum-group users, so after archive extension-source-layout/spec.md:529 ('the count formatter two of them share') and compact-count.ts:1 are false. Alternatively a `dollars.ts`/percent formatter file appears and the :335 file list ('variable.ts, one file per datum group, compact-count.ts') is false. The only placement that avoids both — `$rebilledTokens` in tokens.ts and `$rebilledCost` in cost.ts — splits one datum across files by data type, which AGENTS.md's grouping rule and the orientation's own 'one group per file' forbid.",
      "recommendation": "Change the proposal bullet to say this change adds an extension-source-layout delta if the design's file layout adds a compactCount user or a shared formatter file, and treat that delta as expected. In the delta, modify the :529 requirement and the :335 list by removing the counts ('the count formatter the datum groups share'), matching the 'remove the count, don't update it' remedy already chosen for the docs. Have the design name the one home of the dollar text and the percentage text (T13) in the same decision."
    },
    {
      "id": "S-2",
      "severity": "major",
      "location": "specs/session-data-store/spec.md, ADDED 'The store holds the session's cache re-billing' (body, lines 34-40); openspec/specs/session-data-store/spec.md:459-466 'A cache-miss notice is the miss pi's own notice names'; michael-orientation.md T12, S13",
      "finding": "The re-billing requirement cites one statement of pi's miss rule rather than restating it, which is the right instinct, but the cited home is a notice requirement whose body bundles the detection rule (noise floor, resets, price fallback) with the notice's display gate and five-minute variant TTL, and whose subject is 'a cache-miss notice'. The re-billing requirement must then add a carve-out ('That rule's display gate and the notice's stop-reason skip MUST NOT reach these figures'). Two concepts — what counts as a miss, and when a notice shows — live in one requirement, and a second requirement depends on reading the first with two clauses removed.",
      "rationale": "One rule, one home, stated in the requirement that owns it. A home that states the opposite behaviour for the same subject (gate applies) is a home the citing requirement has to argue with; the next reader of the miss rule (a `/session` overlay, an export) inherits the same carve-out.",
      "concrete_case": "A later change that adjusts the display gate (say, to 10,000 tokens) edits the notice requirement. Because the re-billing requirement cites that requirement whole, a reader cannot tell from the spec whether `$cacheMisses` moved; the carve-out sentence is the only thing standing between the figures and the gate.",
      "recommendation": "Split the rule in this change's session-data-store delta: one requirement 'A cache miss is the miss pi's own rule names' (noise floor, the resets at compaction and branch summary, the cache-warm predecessor, the price fallback, constants named once beside pi's file and line), cited by both 'A cache-miss notice is the miss pi's own notice names' (which keeps the display gate, the stop-reason skip and the variant) and 'The store holds the session's cache re-billing' (which carries no carve-out). If the council prefers the smaller delta, the design must at least record why the gate stays inside the rule's one home."
    },
    {
      "id": "S-3",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED 'The message counts are variables' ('The form of a count's text is left open in `michael-orientation.md` §5'); michael-orientation.md §5 open items",
      "finding": "A normative requirement defers an observable behaviour — the default text of `$totalMessages` and its four siblings without a modifier — to a consult's list of open questions. The scenarios pin only `0`, `7` and `|group` of 12345. After archive the requirement points at a change-local file by a relative path that no longer resolves beside the living spec, and a reader of the living spec cannot learn what `12345` renders as (`12,345` or `12.3k`).",
      "rationale": "The spec states what a user can observe; the text a variable hands out is observable (the `|group` scenario itself depends on the default differing from the grouped form). 'Left open' in a requirement is an unmeasurable goal that invites drift between spec, code and docs.",
      "concrete_case": "A user writes `Msgs: $totalMessages` in a session with 12,345 messages. If the design picks a bare integer the row shows `Msgs: 12,345`; if it picks compactCount it shows `Msgs: 12.3k`. Both satisfy the requirement as written, so the implementation gate cannot fail either one, and the docs table's 'Shows' column is written from whichever the implementer chose.",
      "recommendation": "Settle the text form before the statusline delta is final and state it in the requirement (my pick: a compact count, the tokens requirement's parity, since `$rebilledTokens` is already pinned as one and `|group` gives pi's grouped form). Remove the 'left open in michael-orientation.md §5' sentence from the spec; the orientation remains the record of the question. If the council keeps it open, the delta should not yet carry the statusline ADDED block for the counts."
    },
    {
      "id": "S-4",
      "severity": "minor",
      "location": "proposal.md, Impact 'Tests' and 'Docs' bullets (lines 58-66); michael-ruling-variable-table.md 'Edits outside the delta'; tests/registration.test.ts:3121-3140; AGENTS.md:44",
      "finding": "The proposal's Impact list was written from the orientation's T9/T10 and predates the binding variable-table ruling. It omits the registration test's `names` and `numbered` lists (which the ruling says need tasks of their own), the three code-comment edits the ruling lists (cost.ts:6, format.test.ts:1004-1010), and the AGENTS.md:44 sentence '`data/notice.ts` copies pi's rule' that goes false if pi's scan copy moves to its own file, which the orientation itself notes.",
      "rationale": "One home for each fact: the proposal's Impact is what tasks.md is built from. A partial restatement of the ruling's table beside a pointer to the ruling is the duplication that lets a list drift.",
      "concrete_case": "tasks.md is derived from the proposal's Impact. It lists the eight Readings fixtures and six store call sites but not tests/registration.test.ts:3131 `numbered`; the implementation adds eleven variables with `number` members and that test fails at the gate because its `numbered` list has fourteen names.",
      "recommendation": "Replace the proposal's itemised test and doc lists with one pointer to the ruling's 'Edits outside the delta' table plus the orientation's T9/T10, and add AGENTS.md:44 (conditional on where the scan copy lands) to the docs pass. Add a line that the registration test's two lists are part of the tasks."
    },
    {
      "id": "S-5",
      "severity": "minor",
      "location": "specs/session-data-store/spec.md, MODIFIED 'A pushed change that alters displayed data results in a repaint' (body: 'comparing that whole result by value so no datum is left out'); michael-orientation.md T4, S11",
      "finding": "The requirement body states a mechanism ('comparing that whole result by value') alongside the observable rule. The spec standard puts mechanism in the design. The observable rule is that a turn boundary after which any scan datum differs requests a repaint; whether that is done by comparing the whole result or an exhaustive field list is an implementation choice that the design should record against T4.",
      "rationale": "Specs state behaviour a caller can observe; a mechanism in the spec outlives the code that uses it and forbids an equally complete implementation.",
      "concrete_case": "A design that compares a serialised form, or a generated list of keys, satisfies the observable rule but not the literal 'by value' wording; a reviewer reading the spec would flag it.",
      "recommendation": "Keep 'MUST request one when any datum the entry scan yields differs from what the store last read, so no datum is left out' in the spec and move 'compare the whole scan result by value' into the design as the chosen mechanism for T4."
    },
    {
      "id": "S-6",
      "severity": "minor",
      "location": "specs/statusline/spec.md, ADDED 'The report's Input, Uncached and cached figures are variables' ('the percentage one decimal and `%`'; scenario 'A derived figure's instant'); openspec/specs/statusline/spec.md:377-383 'The context instrument'; extensions/jefferson/components/variables/context.ts:19; michael-orientation.md T13, S10",
      "finding": "Two restatements. (a) The percentage text rule ('one decimal and `%`') is stated again here while `context.ts:19` and 'The context instrument' already state it for `$contextPercent`; the re-billing requirement shows the better pattern by citing `$cost`'s text. (b) The instant rule is inherited from sums ('count from the latest of its inputs', as `$totalTokens` does) but `$cachedPercent` is a ratio: its instant moves when an input moves without the value moving, and the scenario names only `$promptTokens` and `$uncachedTokens`.",
      "rationale": "One home for each rule, and state transitions that do not fire spuriously. `$timed(cachedPercent)` resets on the instant, so a spurious instant is a user-visible wrong result.",
      "concrete_case": "A turn reports input 0, cacheRead 0 and cacheWrite 5,000 after earlier turns with cacheRead > 0 and cacheWrite > 0: the prompt total rises, `cacheRead / prompt` changes, so that case is fine. A turn reports input 0, cacheRead 0, cacheWrite 0 but output 10,000: prompt is unchanged, so no instant moves, fine. A turn adds cacheWrite 4,000 and cacheRead 0 with prompt previously 1,000, cacheRead 500: the ratio drops from 50% to 10% and the value does move. The spurious case is a change in `totals.input` and `totals.cacheWrite` that leaves the ratio equal within floating point (for example input 0, cacheWrite 0 on a turn whose only usage is output: no input moves). The precise case: `cacheRead` and `prompt` both double, as a provider resending the identical request after a branch switch would: the ratio is identical, yet 'latest of its inputs' stamps a new instant and `$timed(cachedPercent, 10)` restarts its window without a value change.",
      "recommendation": "(a) Word the percentage clause as 'the text `$contextPercent` writes' and let the design give that formatter one home (T13). (b) State `$cachedPercent`'s instant as counting from the last change of its value, or at least add it to the instant scenario and have the design decide; the sum precedent does not carry over to a ratio."
    },
    {
      "id": "S-7",
      "severity": "minor",
      "location": "proposal.md, 'What Changes' bullet on re-billing (lines 24-26) and 'Open for the council'; michael-orientation.md §5 open item 'Whether the notice reads the store's cached scan or walks the entries itself', 'What this pass did not check' (registry refresh, `!command` repaint)",
      "finding": "Two known limits of the chosen structure are not recorded in the proposal, although the orientation measured them: (1) the scan is keyed on the leaf, so a past miss priced from the registry keeps its old price until the next append, while pi's report reprices each run; (2) an append that fires no turn boundary (a `!command` result, a user message) reaches the counts only at the next render. Neither has a scenario or a recorded shortcut, so the design has nothing to point at when the question returns.",
      "rationale": "Zoom-out: a shortcut carries a known limit with a `shortcut: <limit>, <when to upgrade>` note. Calibrated claims: each limit with its concrete case, and the operator decision it drives (none here — both are accepted limits, so they should be recorded as such).",
      "concrete_case": "(1) A session's only miss is on a message that read nothing from cache; the user corrects that model's `cacheRead` price in models.json with no new append: `$rebilledCost` keeps the old price until the next append, and pi's `/session` shows the new one. (2) A user runs `!ls`; pi appends a `bashExecution` message entry; `$totalMessages` shows the old count until the footer's next render, and nothing requests one.",
      "recommendation": "Add one proposal bullet naming both limits with their cases, and have the design record each where the scan's header lives (the registry price as a `shortcut:` beside the pi pin; the append latency as a pointer to the existing 'An append no turn boundary announces' scenario). Add no invalidation and no subscription for either."
    },
    {
      "id": "S-8",
      "severity": "minor",
      "location": "michael-orientation.md §5 open item 'Whether the notice reads its previous request from the store's cached scan or walks the entries itself'; proposal.md Impact 'The store and the feed' and 'The notice'; extensions/jefferson/data/session-data-store.ts scanCache; data/session-data-feed.ts:79-97; research-chidi.md Q5",
      "finding": "The proposal carries this as a symmetric open question, but the two options are not equivalent. The store rescans only at sample when (sessionId, leafId) moves; `message_end` fires before the current message is persisted and the notice needs the `prev` request as of the entries just before it. Reading the store's cached scan makes the notice depend on a render having happened since the last append; walking the entries through the same shared scan function does not. Whether pi renders the footer between an append and the next `message_end` is unverified (the orientation lists the adjacent question as unchecked).",
      "rationale": "Brittle state transition: a correctness dependency on render timing that no spec scenario pins. One copy of the rule (T1) is satisfied by sharing the function, not by sharing one walk's cached result.",
      "concrete_case": "A tool result is appended mid-turn and pi fires `message_end` for the next assistant message before any footer render has sampled; if the notice reads the cached scan, its `prev` is the request before the tool result's append. For the miss rule `prev` is the last assistant message or cache-warm entry, so in this example the result may coincide, but after a cache-warm `usage` entry or an assistant message appended without an intervening render the notice evaluates against the wrong predecessor and `$notice` differs from what the entries justify.",
      "recommendation": "Have the design pick 'the notice walks the entries itself on `message_end` through the one shared copy of pi's scan' unless it can show that a render always samples between an append and the next `message_end`; record the choice and its reason in design.md and drop the cached-scan option from the proposal's open list if it is refused."
    }
  ],
  "assumptions": [
    {
      "assumption": "The statusline delta in this change is the binding replacement from michael-ruling-variable-table.md and matches its validated text (I read it in full; I did not re-run openspec validate).",
      "status": "unverified"
    },
    {
      "assumption": "Only context.ts and tokens.ts import compact-count.ts today (verified by ls and reading both files; a repo-wide import grep was not run).",
      "status": "unverified"
    },
    {
      "assumption": "`$cost`'s text is written inline in cost.ts (`$${totals.cost.toFixed(3)}`) and no shared dollar formatter exists.",
      "status": "verified"
    },
    {
      "assumption": "`ctx.modelRegistry.find` delegates to the live runtime in pi 1.7.0, so a reader captured at store creation stays fresh across a registry reload (Chidi verified the delegation for 1.4.0 only).",
      "status": "unverified"
    },
    {
      "assumption": "pi renders the footer (so Jefferson samples) between an append and the next `message_end`; unchecked by the orientation and by me.",
      "status": "unverified"
    },
    {
      "assumption": "Living specs already carry `Source:` lines that point at change-local files (statusline:2830), so source pointers are precedent; only a pointer that defers behaviour is new.",
      "status": "verified"
    },
    {
      "assumption": "The store delta's three MODIFIED requirements are the only living requirements that enumerate the scan's outputs (grep over openspec/specs for 'token and cost totals', 'usage-derived', 'the latest response's usage'); scenario lines 109 and 784 speak of usage-derived datums within usage requirements and are not enumerations of the scan.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "I did not run `openspec validate`, `pnpm test` or `pnpm typecheck`; the orientation and the ruling record their own runs.",
    "I did not re-measure requirement body lengths against the 500-character limit; I rely on the ruling's table.",
    "I did not read every variable file (branch, model, notice, path, session, status, thinking), shipped.ts, variables-report.ts or the eight Readings fixtures; the count of files and call sites is the orientation's.",
    "I did not open pi 1.4.0 or 1.7.0 sources; pi's rules are taken from research-chidi.md.",
    "I did not read design.md or tasks.md; none exist for this change yet.",
    "I did not review the substance of the three ADDED statusline requirements beyond their structure, restated rules and the open pointer; number-modifier and number-scale semantics are other lenses' ground."
  ]
}