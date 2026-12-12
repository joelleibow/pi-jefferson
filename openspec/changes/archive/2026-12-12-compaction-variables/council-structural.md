{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Structurally sound; proceed to design after closing one major gap and five minor hygiene items. The two-capability split (session-data-store + statusline) is correct, reference-overlay needs no delta (its eight-headings rule is generic), the MODIFIED freshness requirement preserves all six living scenarios, and the new names reuse the existing Context heading and the already-wired readBranch reader. The one major gap: the delta never pins $compactionLimit's own text for a negative limit even though O2 explicitly asks for a scenario, and the blanket 'compact count' claim conflicts with the shared compactCount, which writes '-400000' for -400000. Minor: fold the copied-rule provenance into the limit requirement (AGENTS.md owns the shortcut convention); calibrate the count's timed-instant claim for /tree navigation; annotate plan-context's two corrected premises; state refuse->unknown once and let the resolver-choice rationale live in the planned ADR; and record a rationale for splitting one datum group into two requirements (O4 suggested one). None blocks the concept; they keep the spec measurable and single-homed through design.",
  "findings": [
    {
      "id": "STRUCT-01",
      "severity": "major",
      "location": "openspec/changes/compaction-variables/specs/statusline/spec.md — 'The compaction limit is a variable' (requirement text; 'The limit's own text' and 'A reserve past the window' scenarios); michael-orientation.md O2, T7; extensions/jefferson/components/variables/compact-count.ts:8",
      "finding": "The delta pins the negative limit's NUMBER ($calc(contextTokens / compactionLimit * 100) -> -25) but never pins $compactionLimit's own TEXT when the limit is negative, although O2 explicitly says 'Pin it in a scenario.' The requirement promises the limit shows 'as a compact count, as $contextWindow writes one,' yet the shared compactCount(-400000) returns '-400000' (compact-count.ts:8, the count < THOUSAND branch), not a compact k/M form. The blanket 'compact count' claim is therefore unsatisfiable for negatives without an unrecorded decision.",
      "rationale": "A user-visible output for a case the proposal itself calls practical is left unmeasurable, and the spec's formatting claim conflicts with the measured shared formatter. This invites drift: design must silently choose between mutating the shared formatter and adding a limit-private formatting path, with no scenario to catch a wrong choice. It is the one open question (O2) the delta was asked to pin and did not.",
      "concrete_case": "Global reserve 600,000 with a switch to a 200,000-window model (T7's real case): limit = -400,000. A row with label '' and format $compactionLimit renders '-400000' under the current compactCount, while the requirement says it must render a compact count like $contextWindow's '400k'. No scenario states which text is correct.",
      "recommendation": "Add a scenario pinning $compactionLimit's text at a negative limit. Prefer teaching the shared compactCount to write negatives in the same compact style (e.g. '-400k'): it is the single home for compact-count text, and no current caller passes a negative (verified: tokens.ts, rebilling.ts and context.ts pass only non-negative counts/window), so the change is behavior-neutral for them. Avoid a limit-private formatter, which would duplicate the compact-count rule across two homes."
    },
    {
      "id": "STRUCT-02",
      "severity": "minor",
      "location": "openspec/changes/compaction-variables/specs/session-data-store/spec.md — 'The one copied rule names its source'; AGENTS.md:51-55 ('pi's rules, copied'); living openspec/specs/session-data-store/spec.md — 'A cache miss is the miss pi's own rule names'",
      "finding": "The standalone requirement's only scenario is a source-comment inspection ('the trigger appears once, carrying a shortcut: comment ... pins pi 1.4.0'). The shortcut convention is already owned by AGENTS.md, and the living store spec encodes copied-rule provenance inside behavior requirements ('Each constant MUST be named once beside pi's file and line'), not as a mechanism-only requirement. No living spec under openspec/specs mentions 'shortcut'.",
      "rationale": "One home for the rule: restating AGENTS.md's convention as a capability requirement means each future copied rule needs its own such requirement or an amendment here. It also puts a non-user-observable mechanism (a comment) into the spec, against the feature-spec standard's behavior-only rule. The living precedent shows provenance belongs inside the datum's behavior requirement.",
      "concrete_case": "A later change copies a sixth pi rule. It must either add another 'names its source' requirement or modify this one, even though AGENTS.md already binds every copy — the convention now lives in two places and can drift.",
      "recommendation": "Fold the provenance clause (names pi's file/lines, pins 1.4.0, appears once) into 'The store holds the compaction limit' as the cache-miss precedent does, and let AGENTS.md + tests own the shortcut convention. If a standalone requirement is kept, reference AGENTS.md rather than restating the general rule, and keep only the single-home 'appears once' guard."
    },
    {
      "id": "STRUCT-03",
      "severity": "minor",
      "location": "openspec/changes/compaction-variables/specs/statusline/spec.md — 'The compaction count is a variable' ('A count timed'); living openspec/specs/session-data-store/spec.md — 'A timed datum carries the instant its value last changed'; michael-orientation.md S1, S3, S7",
      "finding": "The requirement's rationale 'so $timed(compactions, 8) shows after each compaction' and S1's 'a last-compaction time needs no name' overstate the guarantee. The living instant rule stamps the count's changedAt on ANY value change, and S3/S7 move the count on every leaf move (/tree). No scenario pins the instant when navigation, rather than a compaction, changes the count.",
      "rationale": "The justification for publishing a count instead of a last-compaction timestamp rests on the timed piece reliably signaling 'a compaction just happened.' Branch navigation breaks that inference, and the spec neither pins nor calibrates it, so design and the live check may ship a misleading flash unnoticed.",
      "concrete_case": "A row places $timed(compactions, 8). The user /tree's from a branch with 1 compaction to one with 2. The next sample reads count 2, stamps a new instant, and the piece shows '2' for eight seconds as if a compaction just landed, though none did.",
      "recommendation": "Add a scenario pinning the count's instant on a leaf move (consciously accept or suppress the navigation flash), and calibrate the 'shows after each compaction' / 'last-compaction time' wording to match. O5's /tree step should watch the timed piece, not only the count value."
    },
    {
      "id": "STRUCT-04",
      "severity": "minor",
      "location": "openspec/changes/compaction-variables/plan-context.md — 'The exploration this change carries forward' (CompactionEntry reason/willRetry; 'copy that rule'); michael-orientation.md T15, T3; research-chidi.md Q4",
      "finding": "plan-context.md still asserts two premises the change's own research corrects: that a CompactionEntry carries reason and willRetry (they exist only on live events, Chidi Q4 / T15), and that Jefferson must copy pi's resolver (pi exports it, T3). The corrections live in the orientation/research, but the false claims remain unannotated at their source.",
      "rationale": "One home for each fact / provenance: a reader who consults plan-context alone inherits wrong facts. The correction is traceable only if the reader also finds T15; the false statement has no visible marker at the point it appears, which invites drift during design.",
      "concrete_case": "A designer reads plan-context's 'Each compaction leaves a compaction entry ... with its ... reason' and tries to read a reason from getBranch(); the entry has none, so a reason variable cannot be built as the plan implies.",
      "recommendation": "Annotate the two premises in plan-context.md with pointers to T15 / Chidi Q4 and T3 (or mark the exploration block superseded), so the correction is visible where the false claim sits. No behavior change; this is provenance hygiene."
    },
    {
      "id": "STRUCT-05",
      "severity": "minor",
      "location": "openspec/changes/compaction-variables/specs/session-data-store/spec.md — 'The reserve is the one pi resolves' vs 'The store holds the compaction limit'; michael-orientation.md S11 (planned ADR)",
      "finding": "The refuse->unknown rule is stated in two requirement texts ('when pi refuses the settings' in the limit requirement; 'a value pi refuses leaves the limit unknown' in the reserve requirement). The reserve requirement's distinctive clause — 'never a second resolution of Jefferson's' — is a mechanism choice whose rationale S11 already assigns to a planned ADR.",
      "rationale": "One home: the observable contract (match pi's reading; refused -> unknown with no warning) is spec-worthy, but restating refuse->unknown in two requirements and encoding the resolver-choice mechanism here duplicates the ADR's planned home and splits a single rule across two places.",
      "concrete_case": "A maintainer changes the refused-setting behavior and must edit both 'The store holds the compaction limit' and 'The reserve is the one pi resolves' to keep them consistent; missing one leaves the spec self-contradictory.",
      "recommendation": "State refuse->unknown once (in the limit requirement) and keep the reserve requirement focused on the behavioral-equivalence contract ('a value pi accepts reads as pi reads it') plus no-warning. Let the resolver-choice rationale live in the S11 ADR; reference it rather than restating 'never a second resolution' as a spec clause."
    },
    {
      "id": "STRUCT-06",
      "severity": "minor",
      "location": "openspec/changes/compaction-variables/specs/statusline/spec.md — 'The compaction limit is a variable' + 'The compaction count is a variable'; michael-orientation.md O4, B22; openspec/changes/archive/2026-12-03-session-report-variables/specs/statusline/spec.md",
      "finding": "Both names come from one new datum file under one heading (S4), but the delta gives each its own requirement. O4 suggested 'one requirement for the two names, in the shape of The message counts are variables,' and the session-report precedent groups a datum file's names into one requirement even with mixed shapes (the report's Input/Uncached/cached figures).",
      "rationale": "Document structure / precedent consistency: a datum group's contract is fragmented across two requirements without a recorded rationale, deviating from the named shape. Not a correctness defect (B22 is satisfied either way, since each requirement holds its name and number), but a traceability gap against O4.",
      "concrete_case": "A reader tracing the compaction datum file's contract must assemble it from two separate requirements plus the heading requirement, whereas the message-counts and report-figures groups each state their whole file's contract in one requirement.",
      "recommendation": "Either consolidate the two names into one requirement per the datum-file precedent, or record a one-line rationale for the split (e.g. the limit's richer unknown semantics). The split is defensible; the deviation from O4 should just be explicit."
    }
  ],
  "assumptions": [
    {
      "assumption": "The two delta capabilities (session-data-store, statusline) match the proposal's Modified Capabilities, and reference-overlay needs no delta because its 'Jefferson's variables are gathered under eight headings' requirement (reference-overlay/spec.md:209) is generic and enumerates no variable names.",
      "status": "verified"
    },
    {
      "assumption": "compactCount(-400000) returns '-400000' (compact-count.ts:8), and no current caller passes a negative: tokens.ts, rebilling.ts and context.ts pass only non-negative token counts and the context window.",
      "status": "verified"
    },
    {
      "assumption": "A readBranch (getBranch) reader already exists in the feed (session-data-feed.ts:68) and store (session-data-store.ts:205,224), currently used only by the dropped-thinking notice; the count can reuse it rather than add a new reader or subscription.",
      "status": "verified"
    },
    {
      "assumption": "No living spec under openspec/specs mentions 'shortcut'; AGENTS.md:51-55 owns the copied-rule shortcut convention, and the living store spec folds provenance into behavior requirements ('Each constant MUST be named once beside pi's file and line').",
      "status": "verified"
    },
    {
      "assumption": "The MODIFIED 'Freshness never exceeds the host's delivery' requirement preserves all six living scenarios verbatim and adds three; the generic 'Expensive derivations are bounded and invalidated by name' and 'Store data does not survive a session replacement' clauses cover the new datums' invalidation and disposal.",
      "status": "verified"
    },
    {
      "assumption": "pi.getSettings() is absent from the extension source today (a new read), and no shipped variable named compactionLimit or compactions exists (no name collision).",
      "status": "verified"
    },
    {
      "assumption": "The count's changedAt is stamped on any value change including leaf moves, per the living 'A timed datum carries the instant its value last changed' requirement and orientation S7.",
      "status": "verified"
    },
    {
      "assumption": "The delta is placement-agnostic: O1 (resolver call in a new data/ file vs the feed) and O3 (where the branch walk sits) are left to design, and the store's 'one read serves both walks' comment (session-data-store.ts:296) is about getEntries serving the store scan and the cache-miss rule, so a getBranch-based count does not falsify it.",
      "status": "verified"
    },
    {
      "assumption": "The change is pre-design: the change directory holds proposal, specs, owner-rulings, orientation, research and plan-context only — no design.md or tasks.md exists yet.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Runtime behavior of pi (resolver throws on invalid settings, enabled truthiness, getSettings staleness on a released context, and the virtual-model window/override-key split T10): taken from Chidi's and Michael's measured/source reports, not re-run here; the virtual-model case is explicitly unrun.",
    "Where the design will place the resolver call (O1) and the branch walk (O3), and the reading's shape in Readings: no design.md exists yet to inspect.",
    "The full text of all 39 ADRs and all 28 archived owner-rulings files: relied on Eleanor's inventory and Michael's summary rather than reading each.",
    "Test-site enumeration (Readings literals in ~10 files, the shipped-file export pin, the reference datum-file lists): taken from T14, not re-counted.",
    "Whether a /settings close triggers a render in a live session (O5 checks it): taken from the orientation's source reading, not exercised.",
    "pi versions before 1.4.0 and compatibility across the open-ended peer range '*': not examined (Chidi's recorded gap)."
  ]
}