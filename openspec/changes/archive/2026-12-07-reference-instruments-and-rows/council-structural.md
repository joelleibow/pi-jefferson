{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design. The deltas are complete under ruling 17 (every MODIFIED block carries part 1's scenarios plus new ones), keep staging out of requirement text, and place the builders where ADR 0009 puts them. Before design: complete the proposal's Impact list with the existing files the read model, the shared warning rule and the instrument listing must change (configuration.ts, startup.ts, registration.ts or instrument-binding.ts, the E6 height numbers); settle 'the instrument's format' and the source statement's row in the spec once the design chooses; and trim duplicated or over-cited requirement text. No blocking finding.",
  "findings": [
    {
      "id": "S1",
      "severity": "major",
      "location": "proposal.md, Impact (Changed / Changed, tests / Added)",
      "finding": "The Impact list names the builder, the read model 'it is handed', the view and the command's description, but not the existing files that must change to feed Instruments and Rows: `configuration.ts` (the read's result must carry every written placement including those past the tenth, the definitions in force, and the file's state with its reason), `startup.ts` beyond the description (the pending/unknown rule at :89-90 and `acceptedWarning` at :90 must become the one rule Rows reads), and either `registration.ts` (no listing of instruments by source) or the builder. If open 4's option (i) is chosen, `components/instruments/instrument-binding.ts` gains a method as well. `tests/jefferson.test.ts` is listed only for the export pin, the import rule and the description, but E6's art threshold (`[22, 20, true]`, `[21, 19, false]`) and D13's 'art at 22, not at 21' move to 23/22.",
      "rationale": "Feature Spec Standard §1 and §2: the proposal is where a reader learns which existing modules change. Part 1's council ruling 1 found exactly this omission (instrument-binding.ts left out of Impact) and it was major there. Michael's orientation trap 9 says every changed test expectation must be stated or it is an edited expectation at the implementation gate.",
      "concrete_case": "A row writes eleven instruments. `configuration.ts:769` keeps ten cells and drops the eleventh, so `Rows MUST list every instrument a row writes` cannot be met from `Configuration` as it is; the read's result must grow, which the proposal records only as 'the read model it is handed'.",
      "recommendation": "Name in Impact: `configuration.ts` (the read's result), `startup.ts` (the shared unknown/pending rule, not only the description), `registration.ts` or the builder's instrument listing, `instrument-binding.ts` if open 4 (i) is chosen, and the E6/D13 height numbers in `tests/jefferson.test.ts` and `tests/reference-view.test.ts`."
    },
    {
      "id": "S2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'An instrument in Rows says whose it is, or why it draws blank'; 'Rows states where the footer comes from, once'",
      "finding": "The spec requires Rows to say why an instrument draws blank 'in the words the startup warning uses ... read live by the rule that warning uses', but does not require the file's rejection reason to be the warning's own reason in the same way. Today the rule has two homes: `configuration.ts:952` `acceptedWarning` holds the words and `startup.ts:89-90` decides which pending namespaces count (filtering by `registry.hasRegistration`). The rejection reason exists only inside the warning string built at `configuration.ts:1008`/`:1031`.",
      "rationale": "One home for each fact (Standard §1, §3). Two derivations of 'why blank' or of the rejection reason would drift the first time either the warning or Rows changed; the proposal's 'every warning's text unchanged' holds only if both read the same function.",
      "concrete_case": "A pending extension registers while the overlay is open. `startup.ts:89` no longer counts it as pending, so the warning would not name it; a Rows rule that read `pendingNamespaces` without that filter would still say 'has not registered'.",
      "recommendation": "Require in the spec that both the blank reason and the file's reason are the startup warning's own words, from one rule. In design, extract one pure function (written name, registry, definitions, file state) that `startup.ts` and the Rows builder both call; keep the rejection reason as one held value that the warning string and Rows both render."
    },
    {
      "id": "S3",
      "severity": "minor",
      "location": "proposal.md, Impact, first bullet ('a state a late registration updates')",
      "finding": "The proposal pre-commits the read model to carry a mutable per-placement state that a late registration updates, beside `Cell`/its holder, which the orientation also asks to keep unchanged. That is a second structure indexed by (row, position) that must track holder fills and refusals.",
      "rationale": "Zoom-Out §2 and §3: one home per fact, no parallel mutable copy. `row.ts:12-17` says the cell carries no name because nothing asked; the honest fix is to add the one static fact (the written name) once, not a second live structure.",
      "concrete_case": "An instrument is refused when a late registration arrives (`configuration.ts:902-905`): the holder goes to `blank` and only the fault ledger records it. A per-placement state array updated on registration must also learn of that refusal, or Rows says 'whose it is' for a placement that draws blank.",
      "recommendation": "Carry only static facts per placement (row, position, name as written, full name, alignment) on the read's result, and derive 'whose it is / why blank' per frame with the one pure rule from S2. Then no live state is stored and 'nothing outside the holder asks which instrument a cell holds' stays true in one place."
    },
    {
      "id": "S4",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'A section is chosen by a letter key', scenario 'Opening on Variables'",
      "finding": "The carried scenario says 'the keys it offers include the one that closes the overlay and `v`', while the same requirement says the hints 'MUST name the keys the open section offers, and no section's letter MUST appear among them'. Read as the hints row (part 1's literal ends in `v variables`), the two sentences contradict.",
      "rationale": "Ruling 17 asks that every scenario be carried, not that its text be frozen; a scenario that can be read two ways is not testable.",
      "concrete_case": "A test written from the scenario asserts `v` in the hints row; a test written from the requirement asserts `v` is absent from it. One must fail.",
      "recommendation": "Reword the scenario: the Variables table is in view, the menu bar marks `v variables` as open, and the hints name the close key."
    },
    {
      "id": "S5",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'An Instruments tab exists only for a source that provided instruments' and 'The file's own tab lists the file's own definitions'",
      "finding": "The file tab's existence condition, its position before the extensions' tabs and its absence for an absent, unreadable or rejected file are stated in two requirements. The Instruments cycling rule also lives under a requirement titled about tab existence, while Variables' cycling has 'Tab and shift-tab cycle a section's sources' of its own.",
      "rationale": "Standard §1: state each rule once. Two statements of one ordering rule will drift when part 3 touches the tabs.",
      "concrete_case": "A later change moves the file tab after the extensions' tabs in one requirement and not the other; both remain true to their own text and false together.",
      "recommendation": "Let the existence requirement own order, cycling and absence (titled accordingly, e.g. 'Instruments' tabs are the sources that provided instruments, in order'); let the file tab requirement own only what it lists and where its definitions come from."
    },
    {
      "id": "S6",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Rows lists each footer row and the instruments it places'",
      "finding": "A line 'carrying the name the row wrote and the instrument's format' leaves 'the instrument's format' undefined where a placed instrument may have a written format, up to four thresholds, `active`/`inactive`, or the declaration's default. The proposal lists which format as open 5/9 for design, but it is user-observable and needs a scenario in the spec.",
      "rationale": "Standard §1: the spec states observable behavior; an undefined observable leaves the implementation gate to decide behavior by editing expectations (orientation trap 9).",
      "concrete_case": "A row places `$taiknr.recallRunning` with `active`/`inactive`. Rows could show the written `active` text, the state in force, or `deciding`; the spec accepts all three.",
      "recommendation": "Once the design chooses, state in the spec which format a Rows line shows (orientation recommends the format of the state in force, as written, else the default) and add one scenario with a thresholded or two-state instrument."
    },
    {
      "id": "S7",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Rows states where the footer comes from, once'; 'The keys and the highlighted line stay in view'",
      "finding": "The spec pins the source statement to 'the row the tab strip takes', while the orientation's open 10 would split it across the tab-strip row and the reserved sentence row. In Rows the budget still names 'the extension sentence', with no statement of whether that row is blank or carries the reason.",
      "rationale": "D3 reserves the sentence row on every tab so the frame does not move; whether Rows uses it changes the furniture, not the count, but the spec should not pin one row if the design may use two.",
      "concrete_case": "A rejected file's reason runs 75-110 columns (trap 8) beside a 45-column path; on one row the reason clips where the path ends, on two rows it does not.",
      "recommendation": "State 'once' as one statement, name that it sits in Rows' top furniture rows above the table, and leave the one-row-or-two choice to the design with the clipping scenario as the bound."
    },
    {
      "id": "S8",
      "severity": "minor",
      "location": "proposal.md, What Changes, fourth bullet",
      "finding": "The proposal restates the Instruments tab order in full rather than only naming the requirement, which part 1's council ruling 16 asked proposals not to do.",
      "rationale": "Standard §1: point to the spec instead of restating it.",
      "concrete_case": "If the order changes in design, the proposal's bullet and the spec disagree.",
      "recommendation": "Shorten to 'Instruments has one table per source in a stated order' and name the requirement."
    },
    {
      "id": "S9",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Each section remembers its tab and its highlight' (Source); 'An instrument past the tenth...' (Source); 'The tab strip is read every frame...' (text)",
      "finding": "Three calibration slips: (a) 'Each section remembers its tab and its highlight' cites `owner-rulings.md` R3, which rules letters, tabs and the menu bar, not per-section memory (that is the orientation's settled point 8); (b) 'the same read the values use' is carried into Instruments, which has no live values; (c) the ceiling source is cited as `statusline`'s 'A row above the ceiling', which is a scenario under 'A row's entries are its cells and their places', not a requirement.",
      "rationale": "Standard §1 and §6: every claim about a rule's provenance must match the record it names.",
      "concrete_case": "A reader checks R3 for the memory rule and finds no such ruling.",
      "recommendation": "Cite the orientation's settled point for (a); drop the values clause for Instruments in (b); cite the statusline requirement name in (c)."
    },
    {
      "id": "S10",
      "severity": "minor",
      "location": "specs/extension-source-layout/spec.md, 'The reference's content builder sits directly under extensions/jefferson/'",
      "finding": "The requirement names 'the configuration' in its text and 'the configuration loader' in its scenario for the same import; its title says 'builder' while its text says 'builders'.",
      "rationale": "One name per thing inside one requirement.",
      "concrete_case": "L1's import rule is written against one of the two names; a file importing `configuration.ts` under the other reading is contested.",
      "recommendation": "Use one name (the configuration) in text and scenario, and make the title's noun match."
    }
  ],
  "assumptions": [
    {
      "assumption": "Every MODIFIED block in this change's reference-overlay, statusline and extension-source-layout deltas carries part 1's final scenario set plus new scenarios (compared against reference-overlay/specs).",
      "status": "verified"
    },
    {
      "assumption": "`acceptedWarning` and the pending filter live in configuration.ts:952 and startup.ts:89-90 as described; `Registry` exposes no instrument listing by extension; `Cell` carries only `holder` and `align`; E6's cases are [24,22,true],[22,20,true],[21,19,false].",
      "status": "verified"
    },
    {
      "assumption": "`openspec validate --strict` passes for this change (not run; archive order 1, 2, 3 per ruling 17).",
      "status": "unverified"
    },
    {
      "assumption": "Orientation trap and line references other than those above (configuration.ts:769, :902-905, :1008, :1031; registration-listener.ts name rules) are as Michael measured.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "Where the per-placement facts for Rows live: should the read's result carry a separate per-placement record beside `Cell`, or should provenance be derived per frame from static facts?",
      "options": [
        "A parallel per-placement record with a live state a late registration updates (orientation open 3 as written, proposal Impact)",
        "Static per-placement facts on the read's result plus one pure function (written name, registry, definitions, file state) shared with the startup warning that derives 'whose it is / why blank' per frame"
      ],
      "recommended_option": "Static per-placement facts on the read's result plus one pure function (written name, registry, definitions, file state) shared with the startup warning that derives 'whose it is / why blank' per frame",
      "why": "It keeps `Cell` and the holder as the one live structure, adds only the written name once, and gives Rows and the warning one rule (S2, S3) with no second mutable structure to keep aligned."
    },
    {
      "question": "How the Instruments section enumerates instruments by source when the registry has no such listing.",
      "options": [
        "Add a registry read that lists declarations by registered extension in registration order",
        "Derive sources in the builder by splitting full names at the first dot"
      ],
      "recommended_option": "Add a registry read that lists declarations by registered extension in registration order",
      "why": "The `<extension>.<name>` rule already lives in registration.ts (`normalizeName`, `isProvidedName`); parsing names again in the builder would be a second home for it."
    }
  ],
  "not_checked": [
    "`openspec validate --strict` was not run.",
    "Part 1's `council.md`, `validate-adjudication.md`, `tasks.md` and `research-eleanor.md` were not re-read; the orientation's summary of them was relied on.",
    "`instrument-binding.ts`'s render/fills path and the store's `expireAt` forwarding were not re-measured (orientation trap 1 relied on).",
    "Living specs outside statusline, instrument-registration and the cited requirements were not surveyed for further requirements the new sections might touch.",
    "Doc targets (`README.md`, `docs/instruments.md`, `ARCHITECTURE.md`) were not inspected for second copies of default labels/formats the Instruments tab will draw."
  ]
}