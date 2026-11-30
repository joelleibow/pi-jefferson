{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready for design as written. Two blocking gaps: (1) the registration-shape break contradicts the living, binding rule 'A breaking change takes a new channel name' in `instrument-registration` and says nothing on how old and new Jefferson and provider versions meet. (2) The delta's 'custom instrument naming $notice' scenario cannot pass under living `session-data-store` requirements the delta never modifies, and it leaves an expired notice showing forever. Beyond those, the delta contains design choices the coder would have to invent: the `$bar(...)` argument grammar, which of the 17 variables carry numbers, provider-variable name validity and merge rules, and threshold-state circularity. The migration story is thin. A user with nine stale names meets one whole-document rejection per restart, a settings file written for the new names has no safe way back, and Joel's own file and taiknr are out-of-repo owner-observed steps that need to be named. Carry the Migration Plan items below into design.md and have Michael add MODIFIED deltas for the contradicting living and PR #26 requirements.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "blocking",
      "location": "specs/instrument-registration/spec.md, 'A registration carries one declaration per instrument'; living openspec/specs/instrument-registration/spec.md:268 'Jefferson reads both messages tolerantly'",
      "finding": "The registration contract changes incompatibly (variables move to registration level, declarations lose `variables`/`bar`/`variableForms`/`variableFg`/`composed`/`fills`), but the delta keeps channel `jefferson:registration` and never modifies the living rule: 'A breaking change takes a new channel name, and a provider built against a newer contract keeps everything an older Jefferson understands.' The same rule says a key Jefferson does not know is ignored. The delta refuses a declaration carrying `variables` and is silent on every other retired member.",
      "rationale": "Version skew in both directions is unspecified. New Jefferson with old taiknr: refused with a warning (specified). Old Jefferson with a new-shape provider: `registration-listener.ts:194-195` refuses it as 'carries no variables', a misleading message, and the new-contract-keeps-working promise is broken. The delta overrides the tolerance rule only for `variables`, so a half-migrated provider is accepted and silently loses behaviour. Two living requirements contradict the delta without being modified. Nothing says whether to keep the channel and amend the rule, or take a new channel.",
      "concrete_case": "taiknr is half-migrated: registration-level `variables` added, but a leftover `fills: true` and `bar` remain on a declaration. Under the tolerance rule those keys are ignored and the registration is accepted. The row stops filling and no warning is drawn. Alternatively, with a new channel name, an unmigrated taiknr posts on the old channel and is silently unheard, with no warning at all. The delta chooses neither.",
      "recommendation": "Get a ruling on channel versus amendment (owner question 1). Whichever is chosen, add a MODIFIED delta for 'Jefferson reads both messages tolerantly' stating the break. Then list the exact fate (refuse with a named warning, or ignore) of every retired declaration member, with a scenario each. Add the Migration Plan's skew matrix: new Jefferson with old provider, old Jefferson with new provider, and both reverted together."
    },
    {
      "id": "RDY-2",
      "severity": "blocking",
      "location": "specs/statusline/spec.md, 'The notice instrument' scenario 'A custom instrument naming the notice'; living openspec/specs/session-data-store/spec.md 'The notice's subscriptions and its timer exist only for a placed cell' and 'The store's visible time comes from the composition root'; michael-orientation.md T8, O4",
      "finding": "The delta asserts that a custom `llm` with format `$notice` shows the notice. The living store spec says the feed subscribes to notice events only while a row places a `notice` cell, and takes visible time only from the document's `notice` declaration. The delta does not modify either requirement; `session-data-store` has no delta at all. Today's gate is `configuration.ts` keyed on the instrument name `notice`.",
      "rationale": "As written, no implementation can satisfy both the delta scenario and the living requirement ('With no `notice` cell in any row the extension MUST NOT subscribe'). The delta also leaves 'the notice's visible time exactly as it is today' until O4 is answered. The scenario therefore promises behaviour the gate forbids, and the coder would have to invent the gate rule.",
      "concrete_case": "Document defines `llm` as `$notice`, places it in a row, and no row places `notice`. The living requirement says no subscription, no scan, no timer, so `llm` never shows a notice and the delta scenario fails.",
      "recommendation": "Add a MODIFIED `session-data-store` delta that rewrites the gate as 'some placed instrument's format in force names `$notice`'. Say which instrument supplies `seconds` and `formats` when `$notice` is named by an instrument other than `notice`. Re-run the 'document the configuration rejects' scenario against the new gate."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'The notice instrument'; openspec/specs/session-data-store/spec.md 'A timed datum carries the instant it shows until'",
      "finding": "The store holds an expired notice until a newer one replaces it; only the `notice` instrument's declaration (`shownUntil` and the timed visual) hides it. A custom instrument naming `$notice` has no such declaration. No delta scenario tests expiry for a custom instrument.",
      "rationale": "The delta defers O4, yet its own scenario 'A custom instrument naming the notice' would pass while a stale notice stays on screen indefinitely. The timer repaint is also tied to the placed `notice` cell. This is a silent migration hazard: a user's first custom notice instrument never clears.",
      "concrete_case": "`llm` format `$notice`, a cache-miss notice arrives, 10 seconds pass, and the store still holds it. `llm` keeps rendering `Cache miss: 125k tokens re-billed` until the next notice.",
      "recommendation": "Add scenarios: a custom instrument naming `$notice` renders nothing at and after the shown-until instant, with label gone, and one repaint fires at that instant. State where timing lives (O2/O4) so the coder has no choice to make."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "Proposal 'Modified Capabilities'; PR #26 specs/statusline/spec.md:464 'A threshold's format decides whether the instrument fills', :501 'The bar is read only when its reading can change what renders', :526 'A shipped declaration that can draw a bar declares the two options', :552, :619, :674; PR #26 specs/instrument-registration/spec.md:5, :25; PR #26 specs/extension-source-layout/spec.md 'The bar has its own file'; living extension-source-layout 'Imports between the homes run one way'",
      "finding": "The delta modifies only 2 + 2 requirement sets, but many requirements it contradicts are untouched. (a) #26 'A shipped declaration that can draw a bar declares the two options' (opt-in by `bar` on the declaration) conflicts with 'exactly when one of its formats draws a bar'. (b) #26 'A faulting bar is unknown, and blanks only a drawn bar' says a faulting provider `bar` blanks the entry when its format names `$bar`. The delta says a faulting reading draws an empty track and is reported. (c) #26 'fills: true' on a declaration conflicts with the new declaration (name, default format, options). (d) The layout spec says 'for an instrument without one the parse error is unchanged' and 'byte for byte what it was', which is stale under `$bar(x)`, and says `data/` imports nothing outside itself. (e) The living 'A default format that is not a format' scenario names 'a variable its declaration does not carry'.",
      "rationale": "OpenSpec MODIFIED headers must exist in the living spec at archive time. Several of these exist only in #26's unarchived ADDED set, so the delta cannot name them until #26 archives and this change rebases. The delta's base comment mentions only requirements 'also modified by' #26, not requirements #26 adds that this change contradicts. Without them the plan has scenarios no task can prove consistently.",
      "concrete_case": "Provider variable's numeric reading returns \"50\" with format `$bar(saved)`. #26 says the entry blanks. The delta says an empty track. Both specs ship and a test can only satisfy one.",
      "recommendation": "Enumerate every contradicted requirement from #26 and from living specs, including `extension-source-layout` and `session-data-store`, and add a MODIFIED or REMOVED entry for each. State the archive and rebase order in the Migration Plan: #26 archives first, then this delta. Decide the faulting-reading semantics once."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'Jefferson's variables are the bare names' and 'A variable's name carries at most one namespace'; configuration.ts:108-109, 602-607 (RejectedConfiguration, RETIRED_KEYS comment)",
      "finding": "Migration help for the nine renames and the bare `$bar` is one rejection naming 'the instrument and the name'. Jefferson's own instruments throw `RejectedConfiguration` at the first fault, so a stale settings file is reported one fault per restart. The existing retired-key path states the standard: its message 'is the only migration help a user gets, so it must fix all of them in one edit'.",
      "rationale": "A user with `$level`, `$tokens/$window/$percent`, `$input/$output/...`, `$name` and a bare `$bar` across several instruments pays up to a restart per fault, and gets no pointer to the new names. A trusted project's `pi-jefferson.json` replaces the agent's whole (spec: 'A trusted project's document'), so one committed stale document degrades every teammate to the default row at once. S3 forbids an alias and a rename table in code, but does not forbid listing every stale name.",
      "concrete_case": "Joel's own file (T1) has `$level`, `$tokens/$window` and a bare `$bar` in three instruments. After upgrade, fixing `$level` surfaces `$tokens`, then `$bar`: three restarts. The spec requires a warning that names only one.",
      "recommendation": "Require the rejection message to list every unknown or retired variable in the document (instrument and name, all of them) in one warning, without a rename map in code. The rename table goes in the Migration Plan and docs (owner question 2). Add a scenario for a document with several stale names."
    },
    {
      "id": "RDY-6",
      "severity": "major",
      "location": "proposal.md 'Outside this repository' and 'Baseline'; michael-orientation.md T1, T2, Q1(b); owner-rulings.md Q1",
      "finding": "Three out-of-repo states must be migrated or reverted together, and the artifacts define no rollback or mid-flight matrix: Jefferson's code, `~/.pi/agent/pi-jefferson.json`, and taiknr. The settings file carries no version marker, so a file rewritten for the new names is wholly rejected by the prior Jefferson, as the old file is by the new. The change sits on the unmerged #26 branch.",
      "rationale": "Rollback is not safe by default. After the rewrite, reverting Jefferson to the previous tag rejects the new file, and keeping the new Jefferson with the old file also rejects it. The taiknr rows show placeholders in both skew directions. Nothing in the proposal marks Joel's file rewrite and live check as an owner-observed task or says to back up the old file.",
      "concrete_case": "Joel rewrites `~/.pi/agent/pi-jefferson.json` to `$thinking`/`$contextPercent`, hits a bug, and reverts pi-jefferson to the #26 commit. The old Jefferson rejects `$thinking` as unknown in the `thinking` instrument, the whole file is refused, and the footer shows the default placeholder row.",
      "recommendation": "In design.md's Migration Plan, state: the revert set (Jefferson SHA, settings backup, taiknr pin) and its order; the deploy-state matrix (new Jefferson/old file, new file/old Jefferson, taiknr old/new); the #26 merge, rebase and archive order. Mark Joel's file rewrite and live check as owner-observed tasks (his, never ticked by the coder). Keep a pre-change copy of the settings file."
    },
    {
      "id": "RDY-7",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md, 'A registration carries one declaration per instrument' (provider variable declaration) and 'A provided instrument's name is namespaced to its extension'",
      "finding": "The delta refuses an extension name a format cannot spell but sets no rule for a provider's variable names. The registration-level `variables` map is also silent on one extension posting several registrations (field types already conflict-checked) and on re-registration after session shutdown.",
      "rationale": "S11/T14 reasoning applies equally to variable names: a key such as `a.b`, `tokens-withheld`, `bar` or `` (empty) cannot be spelled by `$taiknr.<name>` under the one-level grammar, so the registered variable is unreachable or ambiguous. Merge versus replace across registrations is a design choice the coder would otherwise make: which resolver wins for a duplicate name? Are the variables kept or cleared when a later registration omits them?",
      "concrete_case": "taiknr registers variable `tokens.withheld`. `$taiknr.tokens.withheld` is a two-level reject, so the variable is unreachable with no warning at registration. A second taiknr registration declares `saved` again with a different resolver. The spec does not say which wins.",
      "recommendation": "Add: a variable name must match letters, digits and underscores (and no dot) or the registration is refused with one warning naming it. Define the same-extension semantics: duplicate name refused or replaced, and whether a later registration replaces or adds to the first's variable set. Add scenarios for each."
    },
    {
      "id": "RDY-8",
      "severity": "major",
      "location": "specs/statusline/spec.md, '$bar names the variable it draws'; michael-orientation.md T7, T13",
      "finding": "The grammar and error shapes of `$bar(name)` are not decided: allowed characters in `name` (is `$bar(taiknr.saved)` allowed?), spaces (`$bar( x )`), empty (`$bar()`), unclosed (`$bar(x`), extra arguments (`$bar(a,b)`), escapes (`\\$bar(x)`), and what an unknown or unspellable `name` yields. Only the bare `$bar`, two bars and a modifier are specified.",
      "rationale": "Each is an error-shape or grammar choice the coder would make in `format.ts`. Today `(` is plain text after a name (T7), so an unclosed `$bar(x` could silently parse as `$bar` then text. The delta's 'bare `$bar` rejects' scenario would not cover it. Without scenarios there is no failing test that pins the parse.",
      "concrete_case": "Format `$contextPercent $bar(contextPercent` (missing paren): the delta defines no result. A parser that falls back to literal text would render the text `$bar(contextPercent` with no warning, while a stricter one rejects.",
      "recommendation": "Specify the argument as exactly one variable name in the same grammar as `$name` (namespaced allowed), no whitespace, and reject every other shape naming the instrument. Add boundary scenarios: `$bar()`, `$bar(x`, `$bar( x )`, `$bar(a,b)`, `$bar(nosuch)`, `$bar(taiknr.x)` with taiknr registered, absent and refused, and `\\$bar(x)` literal."
    },
    {
      "id": "RDY-9",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A bar's number is what its thresholds watch' and 'A threshold compares the bar's own reading'; michael-orientation.md O5",
      "finding": "The state is chosen from 'the number that bar draws', but the bar is named inside the formats that the state chooses, and nothing fixes one bar variable per instrument across states. The delta's own scenario has a top-level format with no bar and a threshold at 70 adding `$bar(contextPercent)`.",
      "rationale": "Circular: choosing the state needs the bar variable, and the bar variable depends on the state's format. With two different `$bar(x)` arguments in two states, 'the number that bar draws' is ambiguous. Joel's ruling ('2 is 1.') gives 'watch x', not how to pick x. This is left open (O5) but the spec text already assumes it.",
      "concrete_case": "Top-level `$bar(contextPercent)`, threshold at 90 gives `$bar(contextTokens)`. A reading of 91 chooses the 90 state, whose bar reads `contextTokens`. Which variable chooses the state, and may the state at 0 switch it?",
      "recommendation": "Decide in the spec (not the code): an instrument's formats name at most one distinct `$bar` argument across the top level and all thresholds, and a second distinct one rejects the document or refuses the provided instrument. Add a scenario for it. State what is watched when no format in force names a bar but a threshold elsewhere does."
    },
    {
      "id": "RDY-10",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A bar's number is what its thresholds watch' ('rejecting the document'); 'A provided instrument keeps the opt-in'; inherited ruling J1(b), michael-orientation.md S7",
      "finding": "The requirement says an instrument with no bar 'MUST refuse both, rejecting the document'. J1(b) says a fault in a provided instrument's settings refuses that instrument alone. The delta never says which applies when a provided instrument opts into `thresholds` and its settings carry thresholds, and no format of it draws a bar.",
      "rationale": "Provided and Jefferson's own instruments take different failure scopes by an approved ruling. Option checking now depends on what the formats name (O6) and can only be done after parsing (T12), and a provider's formats are checked later, at registration. The coder must choose where the check runs, and the scope.",
      "concrete_case": "taiknr declares `options: [\"thresholds\"]`, the document sets thresholds on `taiknr.savings`, and its default format draws no bar. Rejecting the whole document would disable every other row for a provider's mistake, contrary to J1(b).",
      "recommendation": "State: provided instrument, refuse that instrument alone with the same 'threshold needs a bar' sentence; Jefferson's own and custom, reject the document. Add a provided-instrument scenario in both load orders. Decide where `options` for a custom instrument come from: `thresholds`, `fill`, `formats` and `seconds` by what its formats name."
    },
    {
      "id": "RDY-11",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A bar of a value that is no number draws empty', 'A bar bar's number…', 'The context instrument', 'The tokens instrument', 'The cost instrument'",
      "finding": "The spec requires 'a variable whose datum is a number — a count, a percentage, a cost — MUST carry it beside its text', but only `$contextTokens`, `$contextWindow` and `$contextPercent` are shown to carry a number. The 17-name table does not say, for `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens` and `$cost`, whether each carries one, nor the unit and range a bar of it reads.",
      "rationale": "This is a public-contract decision per variable. Whether `$bar(cost)` draws 0.123% or an empty track changes behaviour. The coder would decide. The tokens and cost requirements say only 'compact count' and 'formatted as the host formats cost'.",
      "concrete_case": "`$bar(totalTokens)` with 4,300 tokens: the spec's MUST says it carries 4300, so the bar draws full (clamped 100). If the declaration carries no number, an empty track. A test cannot pin either.",
      "recommendation": "Add a table to the delta listing each of the 17 variables with: text, numeric reading (yes/no and its unit), forms and foreground. Add one `$bar(x)` scenario per numeric variable or state 'none' for the rest."
    },
    {
      "id": "RDY-12",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A variable's name carries at most one namespace' ('A dot and a name after it'); specs/instrument-registration/spec.md, 'Provider code costs one entry and no more'; registration.ts:61-80 (hasRegistration, clearProvided); startup.ts:59-68",
      "finding": "Late-provider and teardown behaviour for variables is not specified. The `$model.v2` scenario covers 'no extension registers by startup completion'. Missing: provider registers after the document is read, in either load order; provider registers during the session after the warning; the provider's registration is refused (old shape) while an instrument names its variable; `clearProvided` at session shutdown with a custom instrument that names the provider's variable; a later registration that removes the variable.",
      "rationale": "ADR 0019 and `configuration.ts:664` carry a load-order invariant for instrument names; the variable check needs the same one (O8, a watch keyed by namespace). The existing warning for a refused provider's row reads 'is not a known instrument', which misdescribes the cause. The delta guarantees no recovery behaviour, and the coder would choose.",
      "concrete_case": "Joel's `llm` format names `$taiknr.savings`. taiknr's old-shape registration is refused. At startup completion the row renders `blank` with one warning about `taiknr`. When taiknr is migrated and a `/reload` happens, the spec does not say `llm` recovers without restart, as 'A name that registers during the session' does for instrument names.",
      "recommendation": "Add scenarios (load-order invariant) for: registers before read; registers after read; registers after warning; refused registration; session shutdown then re-register; provider drops the variable. State the warning's sentence for a refused provider (name the refusal, not 'unknown'). Cover the watch keyed by namespace in design."
    },
    {
      "id": "RDY-13",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md, 'A registration carries one declaration per instrument'; statusline 'An instrument is declared once…'; instrument-contract.ts:35-47 (`defaultLabel`, `fills`, `variableFg`)",
      "finding": "The registration requirement says a declaration is 'the name, the default format and the options it takes', while the statusline requirement says an instrument declares 'its name, its default format, its default label and its options', and the current contract carries `defaultLabel` and `fills`. Whether a provided declaration keeps `defaultLabel` and `fills` is undecided.",
      "rationale": "This is a public contract member and a published-type change, so it must be settled before design. If `defaultLabel` is dropped, taiknr's rows lose their labels. If `fills` is dropped, a provided instrument's width behaviour comes only from the format in force (#26 DEC-7).",
      "concrete_case": "taiknr's `savings` sets `defaultLabel: \"Savings:\"`. The new shape drops it, so the row renders with no label and no warning, or the spec keeps it and the registration text is wrong.",
      "recommendation": "Fix the declaration's member list in one place: name, default format, `defaultLabel` (decide yes or no), options. State whether `fills` survives on blank only (S6) and is derived for providers. Add the matching registration-refusal scenarios and a type-level pin of the published contract (export-surface pin)."
    },
    {
      "id": "RDY-14",
      "severity": "minor",
      "location": "specs/instrument-registration/spec.md, 'Provider code costs one entry and no more'; michael-orientation.md T4; instrument-binding.ts:105-107 (thenable check outside the guard)",
      "finding": "The delta's boundary scenarios cover throws and promises but not the probe measured in T4: a provided variable returning an object whose `then` getter throws, reached by a shipped or custom instrument. The 'document's own instrument naming a provider's variable' scenario uses a plain throw.",
      "rationale": "The T4 escape is the specific hole S8 is meant to close. A test using only `throw` passes even with the old adapter, so it does not prove the outer boundary is in place for non-provided instruments.",
      "concrete_case": "Shipped `thinking` configured `$thinking $taiknr.x`, taiknr's resolver returns `{ get then() { throw new Error() } }`. Without the boundary the footer render throws.",
      "recommendation": "Add this scenario for a custom and for a shipped instrument. The test must fail on a build that keeps the boundary keyed to `isProvidedName(declaration.name)`."
    },
    {
      "id": "RDY-15",
      "severity": "minor",
      "location": "specs/statusline/spec.md, 'A document defines a custom instrument' ('A name a shipped instrument has'); michael-orientation.md T15",
      "finding": "A user's custom name that Jefferson later ships as an instrument is captured: the entry starts configuring the shipped one and its default label appears. The delta says only 'a shipped name cannot collide'. Nothing says whether a custom definition with a label-only entry (no `format`) is affected, or how the user learns.",
      "rationale": "This is a forward-compatibility hazard on upgrade, and no scenario or warning exists. A user's `{ \"llm\": { \"format\": ... } }` silently changes meaning when `llm` ships.",
      "concrete_case": "Version N+1 ships `llm` with default label `LLM:`. The user's `{\"llm\": {\"label\": \"\", \"format\": \"$model via $provider\"}}` now configures the shipped one: the format overrides, but any key the user omitted takes the shipped default.",
      "recommendation": "Record the rule in the new ADR and the migration notes, and add one scenario that pins the capture behaviour as accepted. No code change."
    }
  ],
  "assumptions": [
    {
      "assumption": "The living registration spec's rule 'A breaking change takes a new channel name' (instrument-registration spec.md:268-283) is binding and has not been revised by an owner ruling in this change; the rulings file contains no ruling on it.",
      "status": "verified"
    },
    {
      "assumption": "The current vet refuses a declaration with no `variables` plain object (registration-listener.ts:194-195), so a new-shape provider on the old Jefferson is refused with 'carries no variables'.",
      "status": "verified"
    },
    {
      "assumption": "Jefferson's own instruments reject the whole document at the first fault (RejectedConfiguration thrown in configuration.ts normalize path), so a stale file is reported one fault at a time.",
      "status": "verified"
    },
    {
      "assumption": "The living session-data-store spec gates notice subscription and the timer on a placed `notice` cell, and PR #26's ADDED requirements (declaration-driven opt-in, `fills: true`, faulting bar blanks when a drawn bar) are not yet in the living statusline spec.",
      "status": "verified"
    },
    {
      "assumption": "Michael's line citations for taiknr (declaration with per-instrument `variables`, bare `$bar`, `bar` member) and for T4/T6/T8 were not re-measured by me; I rely on them.",
      "status": "unverified"
    },
    {
      "assumption": "PR #26's spec text is stable. Joel's live check of #26 may still change it.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "The registration shape changes incompatibly, but the living rule says a breaking change takes a new channel name and a provider built against a newer contract keeps working on an older Jefferson. Do we keep the channel `jefferson:registration` and amend that rule for this break, or move to a new channel name?",
      "options": [
        "Keep `jefferson:registration`, amend the rule, and refuse old-shape registrations with one named warning (pre-1.0, taiknr is the only provider)",
        "Take a new channel name, so old Jefferson never sees new-shape messages, and warn on the retired channel"
      ],
      "recommended_option": "Keep `jefferson:registration`, amend the rule, and refuse old-shape registrations with one named warning (pre-1.0, taiknr is the only provider)",
      "why": "Pre-1.0 and 'No one is using this' favour the amendment. A new channel makes an unmigrated taiknr silently unheard, which is worse than a visible refusal. It is still Joel's call because it overrides a standing rule he approved on 2026-11-15."
    },
    {
      "question": "Where a stale variable (`$level`, `$tokens`, a bare `$bar`) rejects the document, may the single rejection message list every offending instrument and name in the document, without a rename table or alias in code?",
      "options": [
        "Yes: one warning lists every unknown or retired variable in the document; the rename table lives in docs and the Migration Plan only",
        "No: keep one fault per rejection, naming the first instrument and variable"
      ],
      "recommended_option": "Yes: one warning lists every unknown or retired variable in the document; the rename table lives in docs and the Migration Plan only",
      "why": "'No alias' forbids keeping the old names working, not telling the user what is wrong. With nine renames, one-fault-per-restart is the migration cost. The existing retired-key path already sets the 'fix all of them in one edit' standard."
    }
  ],
  "not_checked": [
    "taiknr source, its tests, and Joel's actual ~/.pi/agent/pi-jefferson.json (read only through Michael's orientation).",
    "Line-level claims in Michael's orientation for T4, T6, T8 and T12 beyond the registration-listener and configuration lines I opened.",
    "Full text of PR #26's remaining requirements (statusline spec lines 5-418 and 575-760) and ADRs 0010, 0012, 0019, 0020, 0022.",
    "Whether openspec archive tooling enforces MODIFIED-header existence for requirements that exist only in an unarchived change (assumed from convention).",
    "tests/ corpus: which suites pin `$level`, `$tokens`, `$percent`, `$bar` and the export surface, and the sample-provider fixture rename.",
    "No tasks.md or design.md exists yet, so test-first and task-hygiene checks (dependency order, docs and post-merge exclusion) were not run."
  ]
}