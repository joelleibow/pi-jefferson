{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The behaviour is migration-safe: the change is additive, a document without the keys renders unchanged, and no provider changes. The delta specs contradict the existing refusal channel rule in `configuration.ts`, though. Their \"the document is rejected\" scenarios name provider variables, which that rule refuses on the instrument alone. Fix that first (RD-1). The same check also runs at the join (RD-2), where the refusal outcome depends on load order, and the spec does not say what happens. Also add a proof scenario for the contract/OFFERED_OPTIONS widening (RD-3), a blanking-against-the-chosen-state scenario (RD-4), and drive both load-order scenarios through the real registration events rather than `settings.json` order (RD-5). Settle the Variable member, fault kinds and refusal sentences in the design (RD-6) so the coder invents none of them. The rollback notes (RD-7) and the `$bar`-of-a-flag counting question (RD-8) are minor.",
  "findings": [
    {
      "id": "RD-1",
      "severity": "blocking",
      "location": "specs/statusline/spec.md — 'The flag is the Boolean a provider's field declares' (scenarios 'A number field is no flag', 'A field another name reads'), 'An instrument answers to one flag' (all three), 'Both keys are formats…' ('A second composed variable across the two states'), and proposal.md 'Refusals follow the existing channels'",
      "finding": "The scenarios say 'the document is rejected, the default row renders' wherever the instrument names a provider variable. The existing channel rule refuses that instrument alone.",
      "rationale": "`configuration.ts` (~l.416-420) sets `channel = provided || namespaces.length > 0 ? \"instrument\" : \"document\"`. Every fault judged on `channel` rather than `own` is therefore instrument-alone as soon as a format names an extension's variable, even for a document's own definition or a Jefferson instrument. A flag is always a provider variable, so every flag-dependent refusal (no flag among provider variables, a second flag, a second composed variable beside `$taiknr.state`) lands on `channel`. Only a refusal that needs no provider (such as `path` with `active` where no format names a variable) can reach `own` and reject the document. The proposal also promises that 'No existing requirement's behaviour changes', so the design cannot quietly change the channel rule. The spec text and the existing code cannot both hold, and the coder would have to choose.",
      "concrete_case": "Scenario 'A number field is no flag': a document's own instrument writes `active` and a format naming only `$taiknr.pendingArchive` (number). `namespaces=['taiknr']`, so `channel='instrument'`. Today's code refuses only that instrument and the rest of the document renders. The scenario says the document is rejected and the default row renders. The same mismatch occurs for 'Two flags in one instrument' (both `$taiknr.*`) and for the second-composed scenario (`$notice` + `$taiknr.state` is refused on `channel` today).",
      "recommendation": "Restate each flag-dependent refusal on the channel rule as it stands. An instrument naming an extension variable is refused alone, for a Jefferson-own or defined instrument as well as a provided one. Only checks that need no provider (key written where no format names any variable, non-string value) take the whole-document channel `own`. Split the scenarios by whether a provider namespace is named. Fix the proposal's 'whole document for one of Jefferson's own instruments' sentence to match."
    },
    {
      "id": "RD-2",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The check waits for the flag's field declarations'; proposal.md 'A provided instrument…' and the Impact section",
      "finding": "The spec does not say how an instrument is refused when the flag check can only run at the join, after the document is already installed. The load-order requirement says both orders 'render the two states alike', which does not hold for refusals.",
      "rationale": "`normalizeDocument`'s join (`configuration.ts` ~l.830-845) says a fault found at the join 'refuses that instrument alone… the document it belongs to is already installed, so there is nothing left to reject', and reports through the ledger. An instrument naming a pending provider namespace is held until the join. If its `active` is wrong (a number field, a second flag, no flag), the outcome is instrument-alone at the join. If the provider registered first, the same document would be read with the flag known, and for a document-defined instrument the outcome would be a document rejection under the spec text as written. Two load orders then give different refusals for the same document. The requirement only covers the valid case.",
      "concrete_case": "Document defines `recall` with `format: \"$taiknr.pendingArchive\"` and `active: \"x\"` (a number field). If taiknr registers before the read, the spec says the document is rejected. If pi-jefferson loads first, the join refuses only `recall`, rows render `blank`, and the rest of the document is installed.",
      "recommendation": "Add a scenario for the invalid-document case under both load orders. State that the refusal is instrument-alone at the join and ledger-reported (consistent with RD-1), and that the warning names the instrument and key either way. State that rows placing the refused instrument render `blank`, as for a provided instrument."
    },
    {
      "id": "RD-3",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'A provided instrument takes the two keys by its opt-in' ('the offered keys and the contract's option list MUST widen together'); `extensions/jefferson/components/instruments/instrument.ts:40`, `instrument-contract.ts:57`",
      "finding": "The requirement that the offered list and the contract's option union widen together has no scenario that proves it.",
      "rationale": "The standard requires every scenario to name a proving test, and a requirement no test proves fails. The union (`instrument-contract.ts:57`) is hand-written beside `OFFERED_OPTIONS`, `tests/registration.test.ts:2327` hard-codes it a third time, and `tests/instrument.test.ts:109` and `tests/jefferson.test.ts:310` assert the list. Nothing ties them together. Updating one and not another still passes.",
      "concrete_case": "The coder adds `active`/`inactive` to `OFFERED_OPTIONS` and forgets the contract union. A provider written in TS then cannot declare `options: ['active']` without a type error, but every test stays green.",
      "recommendation": "Add a scenario: 'the contract's option list and OFFERED_OPTIONS name the same keys', proven by a test that fails when either list changes alone, such as a type-level equality assertion in `pnpm typecheck` or a runtime test over the exported names. The design must say which, and show it failing once. Name the existing assertion sites that must change."
    },
    {
      "id": "RD-4",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The chosen format is the instrument's whole text' and 'A flag with no reported value is not false'",
      "finding": "No scenario pins which format's variables can blank the instrument while a state is in force.",
      "rationale": "ADR 0020 and ADR 0022, cited in the orientation, say only a variable the format names can blank an instrument, judged against the state in force. The spec makes `active` replace `format` entirely but never says whether an unavailable variable named only in `format` blanks the row while `active` is chosen, or the reverse. This is a rendering rule the coder would have to choose.",
      "concrete_case": "`format` is `$taiknr.recallRunning · $taiknr.recallIds ids`, `active` is `deciding`, the flag is true and `recallIds` is unreported. The row should render `Recall: deciding`. Chosen the other way, it renders `blank`.",
      "recommendation": "Add a scenario that the in-force format alone decides blanking: a variable unavailable in the format not chosen does not blank; one unavailable in the chosen one does. Add the matching `containProvided.fills` and namespaces case (a flag-picked format naming a different extension)."
    },
    {
      "id": "RD-5",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The check waits for the flag's field declarations', scenarios 'Jefferson's session start runs first' / 'The provider's session start runs first'",
      "finding": "The scenarios are worded around `settings.json` package order, which the orientation says was not verified. The proof boundary needs to be named.",
      "rationale": "Whether pi runs `session_start` handlers in package order is unchecked (orientation, 'did not cover'). A test cannot rely on that. The fix must be proven by driving the real registration listener, registry and field store in both orders, with `fields.declare` and `registry.accept` run in the order that exposes the bug. A fake that stubs `declaredType` would pass whether or not the reorder is done.",
      "concrete_case": "A test that builds the binding with a stubbed `declaredType` returning `'boolean'` passes before and after the reorder of `registry.accept` / `fields.declare` (`registration-listener.ts:544-545`), so it proves nothing. The orientation's probe answered `false` inside the watch.",
      "recommendation": "Reword the two scenarios as 'the registration arrives after / before the read'. Require the test to use the real listener, registry and field store, and to fail on the current order: the document written before taiknr registers must render the two states from the first report. State the failing-first assertion."
    },
    {
      "id": "RD-6",
      "severity": "major",
      "location": "proposal.md 'The binding's shape, the route for the join order, the refusal wording and the contract's widening are the design's'",
      "finding": "Several names and shapes the coder would otherwise invent must be fixed in design.md.",
      "rationale": "The zero-decision rule requires public names, exports, error shapes and boundary contracts to be settled before implementation. Left open: (a) the new member on `InternalVariable` (`variable.ts:36`, where `isBoolean` sits beside the number branch at `instrument-binding.ts:275-276`) that answers both 'is this a flag' and 'its latest reported value', outside the `number` branch, so there is still one reader and composed variables stay excluded; (b) the fault kinds and the exact refusal sentences for 'key names no flag', 'second flag', 'value is not a string'; (c) where `inspectFormats` exposes the flag name or names and how `settingsFor` and `instrumentBindings` carry the per-state `active`/`inactive` parses; (d) where the per-sample pick lives relative to `atSample`; (e) how threshold layering for the two keys differs from `layerThreshold` replacing non-records (`thresholds.ts:54`); (f) the entry/decision/outcome log fields for the new refusals.",
      "concrete_case": "The coder must decide whether the flag answer is a boolean reader returning `boolean|undefined`, a second member alongside `isBoolean`, or something else. A second member would conflict with the 'one Boolean reader' constraint in the proposal.",
      "recommendation": "Design must name the member, its type and its guard (reading the field store runs no provider code and needs none), list the fault kinds and sentences, and give the file-by-file Create/Modify list. Include the extra `fields.declare` / `registry.accept` reorder and state whether a partially refused registration could leave fields declared."
    },
    {
      "id": "RD-7",
      "severity": "minor",
      "location": "proposal.md Impact / Migration (not stated)",
      "finding": "The rollback and version-skew behaviour is unstated.",
      "rationale": "The change is additive, so a document without the keys is unaffected. After reverting Jefferson, a document that writes `active` is rejected whole by the existing 'carries an option its declaration does not have' rule, which falls back to the default row. A provider that opted in with `options: ['active']` meets `option-unimplemented` (`instrument-binding.ts:137`) on an older Jefferson. Both are existing and pre-1.0 behaviours, but they should be in the design's Migration Plan, along with the rule that no task edits Joel's `~/.pi/agent/pi-jefferson.json`.",
      "concrete_case": "Joel adds `active` to `recallState`, then reverts to a Jefferson build without the keys: the whole document is rejected and the default row renders.",
      "recommendation": "State both behaviours in design.md's Migration Plan. Keep Joel's live observation (config in a scratch agent dir) as an owner-observed task for Joel, not the coder."
    },
    {
      "id": "RD-8",
      "severity": "minor",
      "location": "specs/statusline/spec.md — 'The flag is the Boolean a provider's field declares' and 'An instrument answers to one flag'",
      "finding": "The spec does not say whether `$bar(flagName)` counts as naming a flag.",
      "rationale": "number-modifiers has a 'A bar of a flag' scenario, so `$bar(taiknr.recallRunning)` is legal. The requirement defines a flag as a Boolean 'some format of the instrument names' and counts 'at most one flag' across formats. Whether the bar's variable name counts affects both the no-flag refusal and the second-flag count.",
      "concrete_case": "`format` is `$bar(taiknr.recallRunning)` and `active` is `on`. Under one reading this has a flag and renders; under the other it is refused as naming no flag.",
      "recommendation": "Add a scenario that decides it (the one inspector's names list includes bar names, so counting them is the consistent choice) and a matching second-flag case."
    }
  ],
  "assumptions": [
    {
      "assumption": "`channel = provided || namespaces.length > 0 ? \"instrument\" : \"document\"` governs second-composed and other provider-dependent refusals (configuration.ts ~l.416-420, 470).",
      "status": "verified"
    },
    {
      "assumption": "A fault at the join refuses that instrument alone, and the document is already installed (configuration.ts ~l.830-845).",
      "status": "verified"
    },
    {
      "assumption": "`isBoolean` is only set in the `number` branch of `adaptProvidedVariables` (instrument-binding.ts:275-276), and `registry.accept` runs before `fields.declare` (registration-listener.ts:544-545).",
      "status": "verified"
    },
    {
      "assumption": "`OFFERED_OPTIONS` (instrument.ts:40) is shared by every shipped declaration, so widening it opts all of Jefferson's own instruments in, and a definition takes the same list (configuration.ts:176).",
      "status": "verified"
    },
    {
      "assumption": "A provider declaring an option Jefferson does not implement is refused with `option-unimplemented` (instrument-binding.ts:137).",
      "status": "verified"
    },
    {
      "assumption": "The pi runtime runs session_start handlers in settings.json package order.",
      "status": "unverified"
    },
    {
      "assumption": "Reordering `fields.declare` before `registry.accept` is safe if `accept` refuses or throws partway (orientation claims 915/915 tests green when the probe swapped them).",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "tasks.md and design.md do not exist yet, so task test-first naming, dependency order and the file boundary list are unchecked.",
    "The actual test runner invocations, `tests/*.test.ts` contents, `thresholds.ts` layering code and the `atSample` cache were not read.",
    "taiknr and Joel's live config were not re-read; the orientation's line citations for those were taken as stated.",
    "`docs/` and the ADRs were not read."
  ]
}