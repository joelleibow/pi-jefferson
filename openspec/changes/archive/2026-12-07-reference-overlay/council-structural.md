{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design. The placement split (a pure content builder directly under extensions/jefferson/ and a plain-data view in components/reference/) follows the variables-report.ts precedent and the grouping-directory import rule, so it is a sound base — but the change currently states that placement as both open (proposal) and settled (layout delta), gives the builder a top-level slot that ADR 0005/0009's rule does not describe, states the extension tab's shape two ways across two deltas, leaves the eight-heading gathering rule ambiguous on the one case that forced it (tokens.ts), and carries an unargued injection seam for the clipboard against the standing 'separation uses plain imports' rule. Five major findings should be settled in design.md and the deltas before Stage 3; none blocks the concept.",
  "findings": [
    {
      "id": "S1",
      "severity": "major",
      "location": "proposal.md final paragraph (\"The design's open questions ... where the overlay's files live\") vs specs/extension-source-layout/spec.md:1-47",
      "finding": "The proposal says where the overlay's files live is an open question this proposal settles, while the layout delta settles exactly that: the builder directly under extensions/jefferson/, the view in components/reference/, with an import rule.",
      "rationale": "One home for each fact: a reader cannot tell whether placement is decided, and a design that treats it as open would contradict a requirement it must satisfy.",
      "concrete_case": "A designer reads the proposal's open list, weighs placing the builder in components/reference/ with a relaxed import rule, and writes a design that fails the delta's 'The reference's content builder sits beside the entry' scenario.",
      "recommendation": "Treat placement as settled by the delta (it follows variables-report.ts's precedent and the grouping-directory rule at living spec :523). Remove it from the proposal's open list, and have design.md record the alternative it beat — keeping the builder inside components/reference/ and relaxing that requirement to allow format.ts and the registry — as an ADR-worthy decision."
    },
    {
      "id": "S2",
      "severity": "major",
      "location": "specs/extension-source-layout/spec.md:1-47; ARCHITECTURE.md 'Logic that many parts share ... sit directly under extensions/jefferson/'; openspec/specs/extension-source-layout/spec.md:205-237 ('Each responsibility has a home recognizable from its path')",
      "finding": "The content builder is given a top-level slot, but the standing rule for that level is 'shared logic or process flow' (ADR 0005/0009) and the six named responsibilities; a reference-only builder that reads the registry, the readings and format.ts is neither. The directory is named for the whole part (reference) but holds only the drawing. The requirement title also says 'beside the entry', but the entry is extensions/jefferson.ts — the builder sits beside startup.ts.",
      "rationale": "Zoom-out §2: every new file needs its layer, its directory and the reason an existing module cannot hold it. Here the reason (a grouping directory may not import format.ts or the registry) is real, but the delta leaves the top-level rule silent about its new tenant, and ARCHITECTURE.md's parts list and import-direction section would not describe the builder.",
      "concrete_case": "A later change adds a second reader of the reference rows (part 2's Instruments section) and, finding no rule saying what may sit at the top level or import the builder, either duplicates it or moves it, breaking the pin and the layout spec again.",
      "recommendation": "In design.md, name the builder under the layout spec's 'a file holding a responsibility outside the six' clause and state the seam: it is the one place that may read the registry and format.ts for the reference because a grouping directory may not. Add to ARCHITECTURE.md the two homes, the builder's imports (registry, Readings, format.ts, components/variables) and the view's imports (own directory, data/ types, pi-tui). Retitle the requirement 'The reference's content builder sits directly under extensions/jefferson/'; either rename components/reference/ for what it holds (the overlay view) or state in the delta why the part's name covers only its drawing."
    },
    {
      "id": "S3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Jefferson's variables are gathered under eight headings'",
      "finding": "The rule says each heading appears 'once, at its first member, gathering its members in registration order', which reads as a registration-ordered table with headings inserted; it does not say whether a member whose registration comes after another heading is pulled up under its heading or printed under a repeated heading.",
      "rationale": "The one case that forced grouping is tokens.ts: by orientation trap 12 it registers five session counts, five turn counts, then promptTokens, cachedPercent and uncachedTokens — the last three belong to 'Tokens, this session' but register after 'Tokens, last turn'. A contiguous-run reading prints the session heading twice or strands three variables.",
      "concrete_case": "tokens.ts order: total/session five, turn five, then promptTokens, cachedPercent, uncachedTokens. Under 'heading at first member, registration order', promptTokens either appears under 'Tokens, last turn' (wrong heading), under a second 'Tokens, this session' line (heading twice), or is moved above the turn counts (no longer registration order) — the spec permits all three.",
      "recommendation": "State the shape outright: the table lists the eight headings in the stated order, each once, and beneath each every variable that carries it, in registration order — independent of registration adjacency. Add a scenario for the interleaved case and have tests pin the tokens order."
    },
    {
      "id": "S4",
      "severity": "major",
      "location": "specs/statusline/spec.md:12-16 ('An extension's table': 'headed `$taiknr`') vs specs/reference-overlay/spec.md — 'An extension's tab lists only what it published' ('under the extension's registered name, opened by one sentence')",
      "finding": "Two deltas of the same change state the extension tab's shape differently: the statusline delta carries the old report's convention (a `$taiknr` heading), while the reference-overlay delta and R7 say the tab is named by the registered name and opened by one sentence.",
      "rationale": "One home for each fact; the statusline requirement should own only the mode split and the no-footer answer, and point to the overlay spec for what a tab looks like.",
      "concrete_case": "An implementer satisfies the statusline scenario by drawing a '$taiknr' title line and no sentence, and fails the reference-overlay scenario that requires the sentence naming the extension.",
      "recommendation": "Reduce the statusline delta's 'Jefferson's table alone' and 'An extension's table' scenarios to the command-level fact (the overlay opens on Jefferson's tab, an extension that published gets a tab) and let 'An extension's tab lists only what it published' own the tab's shape."
    },
    {
      "id": "S5",
      "severity": "major",
      "location": "michael-orientation.md §3 trap 10 and §5 point 12 ('The clipboard is injected'); openspec/specs/extension-source-layout/spec.md:253 ('Separation uses plain imports'); proposal.md Impact (silent)",
      "finding": "The orientation requires the clipboard to be injected so tests never touch it, but the standing rule forbids a new injection seam whose purpose is testing, and neither the proposal nor any delta names the seam or argues it.",
      "rationale": "Zoom-out §3 and the layout spec: a seam must be named and justified at the composition edge, not slipped in. copyToClipboard throws on a Linux runner with no xclip/xsel (Chidi §4), so a test that reaches the real clipboard fails CI.",
      "concrete_case": "The view imports copyToClipboard from the host package; the copy test runs on the Node 26 Linux runner and fails with 'Clipboard unavailable' — or the view takes a copy function 'for testing' and a Stage 3 reviewer cites 'Separation uses plain imports'.",
      "recommendation": "Design names one seam: the factory in startup (the composition root) hands the view the host's copyToClipboard as a function argument, the same shape as the store's injected readers, and the key handler stays pure over (rows, highlight, copy). Record it in design.md as the one new seam and why; the spec stays as it is (behaviour only)."
    },
    {
      "id": "S6",
      "severity": "minor",
      "location": "specs/instrument-registration/spec.md:20-33; openspec/specs/instrument-registration/spec.md:407 ('Jefferson reads both messages tolerantly') and :558 ('A provider variable's fault is reported for the variable')",
      "finding": "The new 'wrong type refuses the registration' requirement restates the existing wrong-type rule for two new members, says 'no row MUST render that instrument' for a fault on a variable's member (the existing rule names the variable and refuses the registration), and describes the keys' location as 'the part of the contract both halves share' — a type detail (the `{ foreground }` operand ContractVariable intersects), not an observable.",
      "rationale": "One home for each rule: a wrong-typed member is already refused; only the two names are new. Spec text should say what a caller observes (the registration is refused, the warning names extension, variable and member).",
      "concrete_case": "A reader of the living spec after archive finds the wrong-type rule stated in three requirements and cannot tell which one a future member joins.",
      "recommendation": "Either add a scenario ('a declaration carries meaning: 42') to a MODIFIED 'Jefferson reads both messages tolerantly', or keep the new requirement but make it point to that rule and say 'the registration is refused, one warning names the extension, the variable and the member; nothing renders the variable'. Drop the 'both halves share' phrase in favour of the composed-variable scenario, which already states the observable."
    },
    {
      "id": "S7",
      "severity": "minor",
      "location": "specs/extension-source-layout/spec.md:12 (Source: `council.md`), :37, :40-43, :46-47",
      "finding": "The modified 'ruled homes' requirement keeps a stale source ('council.md' does not exist in this change) for a new directory that needs its own provenance; the scenario 'Looking for the reference' says 'what builds it' ambiguously; and the view is allowed to import 'a type of the published contract', which a plain-data view has no reason to know.",
      "rationale": "Feature-spec §1: every claim about structure needs a source in this change; the import allowance should be the minimum the view needs.",
      "concrete_case": "A reviewer tracing components/reference/ to its source finds no council.md; a later file in the directory imports ContractVariable and the view starts re-deriving variable facts the builder should own.",
      "recommendation": "Source the new directory to michael-orientation §3 trap 5 / §5 and the design; reword the scenario to 'the drawing is in components/reference/ and the rows it draws are built directly under extensions/jefferson/'; drop the contract-type allowance unless the design names a use."
    },
    {
      "id": "S8",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'A section is chosen by a letter key', 'An extension's tab lists only what it published'; specs/statusline/spec.md:4-8",
      "finding": "Delta text encodes change staging ('this change', 'the changes stacked on this one', 'the retired $taiknr example lines MUST NOT appear', 'the text report retires') as living requirements.",
      "rationale": "Deltas become living spec text; parts 2 and 3 would have to rewrite a requirement that describes part 1's omissions, and a prohibition on long-deleted lines is bloat.",
      "concrete_case": "After part 3 archives, the living spec still says 'i, r and m belong to the changes stacked on this one' unless part 3 remembers to modify it.",
      "recommendation": "State the present shape only ('ships the Variables section under v and no other section key'), and let the retirement ADR carry what was removed; parts 2 and 3 then modify one clean requirement."
    },
    {
      "id": "S9",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The overlay is drawn for laptop and monitor widths', 'Each tab is one table ... drops first on a narrow screen', 'The keys and the highlighted line stay in view'",
      "finding": "Goals without a measurable condition: 'laptop and monitor widths', 'a narrow screen / too narrow for all four columns', 'a terminal shorter than its table'.",
      "rationale": "Council mandate: unmeasurable goals invite drift; a test cannot decide when Meaning drops or how many rows the table gets.",
      "concrete_case": "Two implementations pass every scenario: one drops Meaning at 100 columns, one at 60; one leaves three table rows on a 10-row terminal, one leaves one.",
      "recommendation": "Have design.md state the drop rule (the width at which Variable + Shows + Number + a minimum Meaning no longer fit) and the height budget (terminal rows minus frame, header and key hints), and let the spec's scenarios name those conditions."
    },
    {
      "id": "S10",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The frame is drawn in the wordmark's gradient' (hex values restated); proposal.md Impact 'Dependencies' ('the running theme's colour names'); michael-orientation §5 point 5",
      "finding": "The three stop colours are written as hex in the spec, the rulings, plan-context, the orientation, wordmark.py and the future art export; the frame requirement restates them instead of naming the art module as their one home. Part 1's dependency line also claims theme colour names, which only part 3 (Modifiers) reads.",
      "rationale": "One home for each constant; calibrated scope.",
      "concrete_case": "A future tweak to a stop in the art module leaves the spec's hex string stale; a Stage 3 reviewer looks for colour-name listing code that part 1 never writes.",
      "recommendation": "Say 'the wordmark's three stops, as the art source file exports them' in the frame requirement and let tests pin the values; remove 'the running theme's colour names' from part 1's dependencies."
    },
    {
      "id": "S11",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'The reference shows no figure the session does not hold'",
      "finding": "A standing prohibition on a cost per model 'whatever a configuration file configures', though no configuration key or variable can produce one (R15: 'we don't have that now').",
      "rationale": "Feature-spec §6: a guard with no input that triggers it is an untestable caveat.",
      "concrete_case": "No test can fail this requirement except by asserting a string absent from code that never could have held it.",
      "recommendation": "Drop the requirement; record R15 in the design's 'not this change' and, if wanted, one line in the ADR."
    },
    {
      "id": "S12",
      "severity": "minor",
      "location": "openspec/specs/extension-source-layout/spec.md:167 ('A layout change preserves behavior') and :438 ('The change carries the proof of unchanged behavior'); proposal.md 'Modified Capabilities: extension-source-layout'",
      "finding": "The layout delta adds a grouping directory, which a reviewer may read as triggering the layout-change proof requirements (line multiset, unchanged tests) and the unchanged-/jefferson rule, though nothing moves and /jefferson changes by ruling.",
      "rationale": "The proposal also claims the layout capability covers 'the retirement of the report's file and its pin entry', but its delta says nothing about either and no living requirement names the file.",
      "concrete_case": "Stage 3 demands a line-multiset proof because the change 'changes the layout', or demands /jefferson's behaviour be unchanged.",
      "recommendation": "Design states in one line that this change adds a directory and deletes a file, moves nothing, and is not a restructure, so those two requirements do not apply; trim the proposal's capability claim to what the delta holds."
    },
    {
      "id": "S13",
      "severity": "minor",
      "location": "proposal.md 'What Changes' bullets 4-9; AGENTS.md 'Words'",
      "finding": "The proposal restates the column set, tab order, the eight headings, the extension sentence and the highlight/copy rules that the delta specs state, and uses 'module' for a source file where AGENTS.md says new prose says 'source file'.",
      "rationale": "Feature-spec §1: point to the spec rather than restating; the words rule is standing.",
      "concrete_case": "A later edit to the tab order lands in the spec and not in the proposal's bullet, and the archive carries two versions of the rule.",
      "recommendation": "Keep the proposal at what and why with pointers to the requirement names; write 'source file'."
    }
  ],
  "assumptions": [
    {
      "assumption": "ContractVariable has a shared intersection operand ({ foreground }) beside the two exclusive halves, so 'the part both halves share' names a real location (instrument-contract.ts:34-45).",
      "status": "verified"
    },
    {
      "assumption": "tokens.ts registers five session counts, five turn counts, then promptTokens, cachedPercent and uncachedTokens, so 'Tokens, this session' members are not contiguous in registration order.",
      "status": "unverified"
    },
    {
      "assumption": "No living requirement under openspec/specs names variables-report.ts or the text report, so its deletion needs only the statusline deltas and the ADR.",
      "status": "verified"
    },
    {
      "assumption": "No council.md exists in openspec/changes/reference-overlay/; the layout delta's 'Source: council.md' refers to an archived change's file.",
      "status": "verified"
    },
    {
      "assumption": "Every store push reaches tui.requestRender through footer-setup.ts:30, so the overlay needs no timer of its own for pushed data; whether every datum the overlay shows is pushed (rather than pulled only at render) was not traced.",
      "status": "unverified"
    },
    {
      "assumption": "The eight heading strings need one home that components/variables/ files may import (their own directory); a headings file there is permitted by the grouping rule, and ADR 0032 forbids only a central membership list.",
      "status": "unverified"
    },
    {
      "assumption": "pi 1.7.0's dispose-on-reload behaviour and 1.4.0's behaviour on session switch were not re-verified; the spec's 'No live sample' scenario covers the released-store case either way.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "tokens.ts, cost.ts, rebilling.ts, model.ts and thinking.ts registration order inside each datum file",
    "registration-listener.ts vet warning wording for a wrong-typed variable member and whether it refuses the whole registration",
    "tests/jefferson.test.ts export pin and command tests beyond the lines the orientation cites",
    "docs/instruments.md, docs/extension-authors.md and README.md text the change will edit",
    "pi 1.4.0/1.7.0 sources (taken from research-chidi.md as evidence)",
    "ADR 0005, 0009 and 0032 texts ( relied on ARCHITECTURE.md's summary)",
    "the archive's council.md and the other lenses' council files in this change folder",
    "dragon-lab.ts.txt and blocks.py beyond plan-context's description; wordmark-half.json cell contents",
    "openspec validate --strict on the deltas (no shell tool available)"
  ]
}