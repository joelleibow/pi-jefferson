{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design. The ADD-only delta structure (a sound resolution of trap 3), the per-instrument scope boundary, and the not-in-scope list are structurally sound. Before the design drafts the binding, resolve two majors: CS-1 — the trap-1 join-order fix is a cross-capability timing change the proposal's blanket 'no existing requirement changes' claim does not cover, so own it as an explicit deliverable with both-load-order tests across the number-modifiers scenarios and the provided-instrument join checks; and CS-2 — the delta leaves unstated whether a `$bar` inside `active`/`inactive` opens `thresholds`/`fill` acceptance and what a threshold reads while the picked format drops the bar. The minors (CS-3 duplicated Boolean definition, CS-4 untied three-copy option list, CS-5 refusal-channel wording) should be folded into the design and spec wording without reopening settled rulings.",
  "findings": [
    {
      "id": "CS-1",
      "severity": "major",
      "location": "proposal.md, 'Modified Capabilities' and 'Impact'; michael-orientation.md §3 trap 1; specs/statusline/spec.md, requirement 'The check waits for the flag's field declarations'",
      "finding": "The proposal classifies the change as statusline-only and asserts 'No existing requirement's behaviour changes', but the new requirement is only satisfiable by changing the registration join's timing: registration-listener.ts:544-545 runs `registry.accept` before `fields.declare` (verified), and `accept` runs the extension watches that re-run the configuration join, so the reorder changes when every join-time check sees field declarations. That blast radius spans instrument-registration behaviour and the provided-instrument checks at the join ('A provided instrument's settings are checked once both are in hand'), which the proposal's Capabilities section does not list and its blanket claim does not cover.",
      "rationale": "Michael measured one order-swap keeping 915/915 tests green but explicitly calls it 'evidence the fix is feasible, not a chosen fix'; the existing suite's load-order scenarios cover thresholds and composed checks, not every join-time check that consults declared fields. A spec that mandates a timing change while the proposal asserts nothing observably changes invites a design that patches the flag check narrowly (a second, flag-specific join hook) instead of fixing the one root cause — recreating exactly the two-reader problem this change exists to avoid.",
      "concrete_case": "A provided instrument registered by taiknr is checked inside `accept` at the join; today that watch runs before taiknr's own `fields.declare`, so any check consulting declared fields answers differently before and after the reorder. If the design reorders without both-load-order tests over the five `number-modifiers` scenarios and the provided-instrument join checks, a regression lands in capabilities no delta describes — and the proposal's 'No existing requirement's behaviour changes' claim was never verified against it.",
      "recommendation": "Make the trap-1 route an explicit design deliverable with both load orders tested across the five number-modifiers scenarios and the provided-instrument join checks; soften the proposal's claim to name the join-order edit as the one behaviour-affecting change, or add an `instrument-registration` delta if the chosen route observably changes that capability."
    },
    {
      "id": "CS-2",
      "severity": "major",
      "location": "specs/statusline/spec.md, requirements 'Both keys are formats and take every rule a format takes' and 'Inside a threshold the two keys layer as format does'; base spec 'An instrument takes thresholds and fill only when a format draws a bar' (openspec/specs/statusline/spec.md:3073); configuration.ts:454-457",
      "finding": "The delta lists which format rules the two keys join (modifiers, colour, `$bar`, `$timed`, trimming, unknown-variable, one-bar, one-composed) but not whether a `$bar` inside `active`/`inactive` makes `thresholds` and `fill` acceptable, nor what a threshold compares while the picked format drops the bar.",
      "rationale": "The acceptance channel in configuration.ts refuses `thresholds`/`fill` when `!drawsBar` (verified), and the base requirement turns on 'one of its formats draws a bar'; once state formats exist, 'its formats' is ambiguous, and two implementers can ship observably opposite refusals from this delta alone.",
      "concrete_case": "Top-level `format: '$taiknr.recallRunning'`, `active: '$bar(taiknr.pct) deciding'`, `thresholds: [{activeAt: 50}]`. Under a narrow reading the document is refused ('a threshold needs a bar'); under the delta's own 'one bar variable whatever state names it' reading it is accepted — and while the flag is false no picked format draws a bar, leaving the threshold's state and the fill undefined in that window.",
      "recommendation": "Add a scenario fixing whether state formats count as bar-drawing for `thresholds`/`fill` acceptance and what a threshold reads while the picked format has no bar — the coherent answer being that the instrument keeps its one bar variable, thresholds watch it, and an unreported number stays 'unknown is always 0' as today — and fold it into the layering requirement."
    },
    {
      "id": "CS-3",
      "severity": "minor",
      "location": "specs/statusline/spec.md, requirement 'The flag is the Boolean a provider's field declares'; openspec/changes/number-modifiers/specs/instrument-registration/spec.md, requirement 'A variable named for a boolean field counts as a Boolean'",
      "finding": "The recognition rule — a variable named for a field its provider declared boolean — is restated in full in this delta while number-modifiers' unarchived instrument-registration delta already states it; number-modifiers' own statusline delta used the pointer pattern ('…says which values are Booleans') instead of restating, so this delta breaks the repository's established one-home-per-fact convention for the same rule.",
      "rationale": "Once both changes archive, the definition of which variables count lives in two requirements in two capabilities that can drift independently. The ADD-only decision (trap 3) forced adding a requirement to statusline; it did not force restating the definition rather than pointing to the instrument-registration requirement by name.",
      "concrete_case": "A later ruling narrows recognition in instrument-registration (say, a field a later registration re-declares as number no longer counts); that delta is updated, this restatement is missed, and a variable number-modifiers no longer treats as a Boolean still picks `active`/`inactive` — one classification split across two spec homes.",
      "recommendation": "Rewrite the statusline requirement to point to instrument-registration's requirement by name for the definition and keep only what is statusline's own (the formats answer to the flag they name, with or without a number); at minimum, the design must bind both requirements to the one D4 member and record that moving `isBoolean` out of the `number` branch (instrument-binding.ts:269-284, where it is currently set only when a `number` exists — verified) serves both."
    },
    {
      "id": "CS-4",
      "severity": "minor",
      "location": "proposal.md, opt-in bullet in 'What Changes'; specs/statusline/spec.md, requirement 'A provided instrument takes the two keys by its opt-in'; components/instruments/instrument.ts (OFFERED_OPTIONS), instrument-contract.ts (options union), tests/registration.test.ts:2327",
      "finding": "The requirement mandates that the offered-options list and the contract's option list widen together, but the three hand-maintained copies (OFFERED_OPTIONS, the contract's `options` union, and the hard-coded test list — the first two verified) have no canonical source and no test tying them (michael-orientation trap 7); this change widens all three again without adding a tie.",
      "rationale": "Entrenching a known three-way duplication as the basis of a MUST-level requirement is long-term drift debt. The change must edit every copy anyway, so it is the natural moment to add the guard; skipping it leaves the requirement's own 'widen together' clause unenforceable.",
      "concrete_case": "The contract union gains `active` but OFFERED_OPTIONS is missed: a provider opts in per the published type, its registration is accepted, and every user document writing `active` under that instrument is refused with 'an option the instrument does not declare' while the published type says it declares one.",
      "recommendation": "The design and tasks must include a consistency test tying the contract union to OFFERED_OPTIONS (and retire the hard-coded copy in registration.test.ts), or derive one list from the other so the widening lands in one place."
    },
    {
      "id": "CS-5",
      "severity": "minor",
      "location": "specs/statusline/spec.md, requirement 'Each key's value is a format string', scenarios 'A settings object where a format belongs' and 'A format naming no variable'",
      "finding": "Those scenarios say 'the document is rejected, the default row renders' with no channel qualifier, while the settled rule and the delta's own refusal requirement ('An instrument that names no flag refuses the two keys') refuse a provided instrument alone with `blank` rows; the same fault class reads two ways inside one delta.",
      "rationale": "A designer implementing the format-string requirement from its scenarios ships whole-document rejection for provided instruments — observably different from the channel the rest of the delta and the base spec ('A provided instrument's settings are checked once both are in hand') mandate.",
      "concrete_case": "A provided instrument opted into the keys receives `active: {fg: warning}`; the scenario's wording rejects every instrument in the document and renders the default row, while the delta's refusal requirement and the base spec refuse that instrument alone and render the rest as configured.",
      "recommendation": "State once at the top of the delta that every refusal follows the two channels (whole document for Jefferson's own instruments and definitions, that instrument alone for a provided one), and mark the unqualified scenarios as Jefferson's-own cases, or add the channel qualifier to each."
    }
  ],
  "assumptions": [
    {
      "assumption": "The delta is ADD-only, so archive order against the unarchived number-modifiers change does not matter (trap 3's resolution).",
      "status": "verified"
    },
    {
      "assumption": "Base-spec requirements the delta cites exist as named: 'A provided instrument's settings are checked once both are in hand' (spec.md:1891), 'A threshold's format decides whether the instrument fills' (:2620), 'An instrument takes thresholds and fill only when a format draws a bar' (:3073), 'A bar's name is the one its thresholds watch' (:3032); 'held' is existing vocabulary.",
      "status": "verified"
    },
    {
      "assumption": "Source anchors Michael and Eleanor cite are accurate: registration-listener.ts:544-545 orders `registry.accept` before `fields.declare`; OFFERED_OPTIONS and the contract's options union are separate hand-written lists; configuration.ts refuses `thresholds`/`fill` when no bar is drawn; `isBoolean` is set only inside the `number` branch of instrument-binding.ts; layerThreshold replaces non-record values whole and merges records key by key.",
      "status": "verified"
    },
    {
      "assumption": "Michael's measurements reproduce: 915/915 tests and clean typecheck at 78ce638, the probe outcomes in traps 1-2, and the order-swap keeping the suite green.",
      "status": "unverified"
    },
    {
      "assumption": "taiknr declares `recallRunning: 'boolean'` and a variable of that name, and Joel's live document lists pi-jefferson before taiknr.",
      "status": "unverified"
    },
    {
      "assumption": "pi runs session_start handlers in the order settings.json lists packages.",
      "status": "unverified"
    },
    {
      "assumption": "Reordering the join observably changes no existing requirement's behaviour, as the proposal's blanket claim asserts.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "Do `active`/`inactive` count as bar-drawing formats for `thresholds` and `fill` acceptance, and what does a threshold read while the picked format drops the bar? (CS-2)",
      "options": [
        "Yes: a `$bar` in any of the instrument's formats makes `thresholds`/`fill` acceptable, the instrument keeps its one bar variable, and a threshold watching it reads an unreported number as unknown — always 0 — as today",
        "No: `thresholds` and `fill` still require the top-level `format` to draw a bar, and a document writing them where only a state format draws one is refused",
        "Leave it to the design, which must add the deciding scenario either way"
      ],
      "recommended_option": "Yes: a `$bar` in any of the instrument's formats makes `thresholds`/`fill` acceptable, the instrument keeps its one bar variable, and a threshold watching it reads an unreported number as unknown — always 0 — as today",
      "why": "The delta's own rules already imply it: 'both keys take every rule a format takes', 'one bar variable whatever state names it', and 2026-11-25's 'a key means the same thing inside a threshold as outside'. Leaving it unstated lets two valid implementations ship opposite refusals from one spec."
    },
    {
      "question": "Should the trap-1 join-order fix be owned inside this change as a cross-feature deliverable, or split out first? (CS-1)",
      "options": [
        "Fix inside this change, with both-load-order tests across the five number-modifiers scenarios and the provided-instrument join checks, and the proposal's blanket claim softened to name the join-order edit",
        "Fix it in a separate change stacked before this one, keeping this change statusline-only",
        "Let the design pick a route that avoids reordering (for example a lazy check) if the reorder proves to change observable join behaviour"
      ],
      "recommended_option": "Fix inside this change, with both-load-order tests across the five number-modifiers scenarios and the provided-instrument join checks, and the proposal's blanket claim softened to name the join-order edit",
      "why": "The delta requirement already mandates the outcome, the stack is already two changes deep (a third level adds merge friction for a measured-feasible fix), and the residual risk is test coverage of both load orders — which the design must add whichever option is taken."
    },
    {
      "question": "Keep both `activeAt` and `active` legal inside one threshold object, or rename `activeAt` before 1.0? (michael-orientation trap 11)",
      "options": [
        "Keep both names; the docs pass keeps the two apart",
        "Rename `activeAt` to a non-colliding name in this change or a sibling, accepting the break before 1.0"
      ],
      "recommended_option": "Keep both names; the docs pass keeps the two apart",
      "why": "`activeAt` is ruled and shipped (bar-thresholds), renaming touches every threshold ever written and sits outside this change's stated scope; no code path can confuse them because they never share a rule (`activeAt` orders the list, `active` is a format), so this is a documentation concern the docs pass already owns."
    }
  ],
  "not_checked": [
    "The full ~3,600-line base statusline spec and the other base capabilities (extension-source-layout, session-data-store) were sampled around cited requirements, not read end to end.",
    "Archived changes' owner-rulings under openspec/changes/archive/ were not read; rulings are taken from this change's owner-rulings.md and michael-orientation.md.",
    "No tests, probes, or openspec validate runs were executed; every measurement cited is Michael's.",
    "number-modifiers' design.md, council artifacts, and tasks.md were not read in full; only its spec deltas and cited anchors were inspected.",
    "The docs/ pages and ADRs cited (0012, 0020-0026, and the rest) were not read; their content is taken as reported.",
    "No design.md or tasks.md exists for this change yet, so a Module & File Placement breakdown could not be checked against a drafted design; placement claims rest on michael-orientation §2 and research-eleanor §1-§5.",
    "taiknr's declaration file and Joel's live settings.json were not read.",
    "Whether pi runs session_start handlers in settings.json order was not checked (Michael also left it unchecked); the delta's both-load-order scenarios make the answer non-blocking either way."
  ]
}