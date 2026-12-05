{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The change is code-only: no persisted data, no new configuration key, and no contract change. That leaves little migration or rollback risk beyond the stacked-spec mechanics. Branch `reference-instruments-and-rows` is at 3a0cc31, and the seven MODIFIED reference-overlay blocks plus the statusline and layout blocks carry every part 1 scenario; I checked this by eye against part 1's deltas. The specs still leave the coder design choices and contain scenarios no test can prove as written. The most important defects are: the hints scenario contradicts its own requirement (R-01); the containment scenario contradicts the living fault rules (R-02); the 'registers later' scenario does not match the startup warning's words, and refused placements have no words at all (R-03, R-04); Rows has no column, header or width requirement, and part 1's unscoped width requirement conflicts with it (R-05); what an instrument draws in Rows has no stated width or colour rule (R-06); and the rejected-file statement cannot fit at 76 columns (R-07). Fix these in the specs or the design before tasks are written. Joel has no open decision; every item is ours to settle, and I pick the recommended option for each.",
  "findings": [
    {
      "id": "R-01",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'A section is chosen by a letter key', scenario 'Opening on Variables' (against the requirement text)",
      "finding": "The requirement says no section's letter may appear among the key hints. The carried-over scenario says the keys Variables offers include the close key 'and `v`'. `v` is a section's letter, so the requirement and its first scenario contradict each other.",
      "rationale": "A test can satisfy only one of them. The hints literal is pinned in tests/reference-view.test.ts at :342 and :749, so the coder cannot guess which pin to write. Part 1's HINTS currently ends with `v variables`, and the proposal's own purpose is moving the letters into the menu bar.",
      "concrete_case": "The scenario asserts hints contain `v`. 'The hints at the narrowest whole-art render' asserts no section letter is among the hints, and 'The hints in Rows' asserts no `tab`. Both cannot hold for Variables.",
      "recommendation": "Reword the scenario to 'the keys it offers include the one that closes the overlay, and none of them is a section's letter'. State the literal Variables, Instruments and Rows hint strings in the design and pin them in the view tests."
    },
    {
      "id": "R-02",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'A provided instrument Rows draws is contained', scenario 'A provider's instrument throws'",
      "finding": "The scenario demands 'exactly one warning names the extension and the instrument' and 'no new kind of fault'. The existing boundaries record something else. `containProvided` (instrument-binding.ts:340-355) records scope = extension and kind `render-threw`, with the text `an instrument naming <ext>'s variables failed to render`. That text names no instrument. The adapter's variable guard records `<ext>'s variable <v> threw`. The living requirement 'A provider variable's fault is reported for the variable' says no warning may name the instruments.",
      "rationale": "An instrument is built by Jefferson from formats, so no provider code is an 'instrument that throws'. Provider code is only ever reached through the variables a format names. The scenario as written forces the coder to invent an instrument-scoped fault kind, which is the new kind of fault it forbids. It also contradicts the living instrument-registration rules it cites.",
      "concrete_case": "`model` is configured with `$taiknr.saved` and taiknr's `saved` returns a thenable whose `then` getter throws. The footer path records one `render-threw` fault scoped `taiknr`. A scenario asserting a warning that names `model` cannot pass without a new fault.",
      "recommendation": "Rewrite the scenario to the existing sentences. The warning is the one the footer's boundary gives for the same instrument (`an instrument naming taiknr's variables failed to render`), or the variable's own `threw` sentence. It is once per session however many frames draw it, and it dedupes with the footer's own record. Add: a throw in the footer and in Rows yields one warning in total."
    },
    {
      "id": "R-03",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'An instrument in Rows says whose it is, or why it draws blank', scenarios 'A name no source holds' and 'An extension that registers later'; extensions/jefferson/configuration.ts:739-765; startup.ts:84-92",
      "finding": "The scenarios conflate the two startup-warning causes. In `normalizeRow`, a placed provided name whose extension has not registered has no declaration. It lands in `unknownNames`, and startup says `row N: \"x\" is not a known instrument`. The words `\"x\" names <ext>, which has not registered` come only from `pendingNamespaces`. That list is filled when a placed instrument's own settings or formats name another extension's namespace. The 'registers later' scenario puts the 'has not registered' words on a row naming an instrument whose extension has not registered, and that is the wrong cause for those words.",
      "rationale": "The spec rule is 'in the startup warning's words, by the rule that warning uses'. Following that rule, `taiknr.recallRunning` placed before taiknr registers reads 'not a known instrument' until taiknr registers. The scenario as written would ask for different words. A coder can pass one reading or the other, never both.",
      "concrete_case": "A row places `taiknr.recallRunning` and taiknr registers late. The warning's own words are 'not a known instrument'. The scenario expects 'extension has not registered'. A separate row placing `model` with a format naming `$taiknr.x` gets the 'has not registered' words.",
      "recommendation": "Split the scenario in two. (a) An unregistered extension's own instrument says 'not a known instrument' and then says whose it is after registration. (b) A Jefferson or file instrument whose format names an unregistered extension says 'names taiknr, which has not registered'. The design extracts the existing filters from startup.ts:84-92 into one function. Startup and Rows both call it, and a test proves the startup warning's text is unchanged."
    },
    {
      "id": "R-04",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, same requirement; configuration.ts:739-745, 891-905; michael-orientation.md trap 3",
      "finding": "No words exist for a refused placement, and the spec does not say what Rows shows. An instrument whose settings the document refuses (the J1(b) path) is excluded from `unknownNames`, and `pendingNamespaces` does not list it either. Its only record is a fault in the ledger, scoped by full name. A refusal found at the late join (:902-905) is only reported and leaves the holder on `blank`. The requirement's 'an instrument drawn as blank MUST carry the reason' therefore has no source of words for a refused placement.",
      "rationale": "'Draws blank' has three user-visible causes: unknown, pending and refused. The spec scenarios prove two. The third is a case where the footer shows nothing and Rows would say 'an extension provides it' with no reason. That is the 'why you see that there' gap R1 exists to close. The coder would have to invent the sentence and the state record.",
      "concrete_case": "`taiknr.saved` is placed with settings such as `{\"width\": 5}` that its registration refuses. The footer draws blank, startup has no unknown or pending entry, and Rows has no sentence for it.",
      "recommendation": "Add a scenario for a refused placement. The reason is the ledger's own fault sentence, held once with the read model and updated when a late join refuses. The design states the sentence and where it is kept. This is not a new fault kind, because the state records the part already sent."
    },
    {
      "id": "R-05",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, whole Rows block, and the unmodified part 1 requirements 'The columns and their widths come from fixed facts' and 'A column's text clips in columns, and a pad carries a reset'",
      "finding": "Rows has no requirement for its columns, its column header or its width plan, although two Rows requirements say 'its column' and 'the column that shows it'. Part 1's width requirement is not scoped to Variables. It mandates `Meaning` drops first, then `Shows`, then `Number`, and `Variable` last, and it is not modified here. Instruments has neither a `Meaning` nor a `Shows` column. Rows' 'whose it is / why it draws blank' text changes length live as extensions register.",
      "rationale": "Read literally, part 1's rule is false for Instruments and Rows, and nothing replaces it. The proposal lists the columns, widths and give-way order as open for the design (points 5 and 9), but a spec that tests 'value wider than its column' needs the column to exist. Live state text sized into a column would move the layout. That breaks the fixed-facts rule and part 1's scenario 'A value that changes length'.",
      "concrete_case": "The 'whose it is' column is sized to the longest reason. A late registration changes that reason from 'not a known instrument' to 'taiknr's', and every column shifts under the user's eyes. Part 1's 'Meaning drops first' also cannot be asserted for an Instruments table.",
      "recommendation": "Add a requirement 'Rows is one table with one column header; every width comes from fixed facts, never from state or sampled values; the name gives way last'. Either scope part 1's two requirements to Variables by a MODIFIED block with full scenarios, or restate them per section. State that the Instruments and Rows column plans sit in the section table the design builds."
    },
    {
      "id": "R-06",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'Rows shows what each placed instrument draws now'",
      "finding": "The requirement says the value is 'in the default foreground' and 'clips inside the column'. It does not say what width an instrument is asked to render at, and no scenario proves the default foreground. `Instrument.render(readings, width, theme)` takes a width and a theme. Bars and fills draw to the width given, and a format may carry theme colour. The row plan allocates per-placement widths in the footer, and the overlay has none.",
      "rationale": "This is a design choice the coder would otherwise make. A `$bar` rendered at a fixed 20 columns draws a different thing from the footer's, which makes 'what it draws now' false. Strip colour or hand a no-colour theme? Rendering to a column width or clipping a wide render? Each gives different output and a different test. A clause no scenario proves also fails the plan.",
      "concrete_case": "`context` placed with `$bar(contextPercent) $contextPercent`. Rendered at the column's 20 columns it is a 20-wide bar. Rendered at the footer's 30 it is longer and clips. A test asserting `Shows` text cannot be written before this is decided. There is also no check that Rows' text carries no escape sequence while the footer's does.",
      "recommendation": "State in the design: the render width (the value column's text width, or a fixed one), that fill instruments and `spacer` draw nothing, and how colour is removed in production code with no test-only branch. Add a scenario that Rows' value text carries no foreground escape outside the selection style. Prove the cost against the real bound instrument with a bar, a colour and a timed piece."
    },
    {
      "id": "R-07",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'Rows states where the footer comes from, once', scenario 'A rejected file'",
      "finding": "The statement must name the file, give the reason and say the default row shows, all in one tab-strip row clipped by columns. Michael's measurements: rejection reasons run 75-110 columns, Joel's agent path is 45, and the inner width at the minimum whole-art render of 76 is 72. The scenario cannot be proved at that width, and the spec does not say which clause survives the clip.",
      "rationale": "The clip keeps the front of the line. If the path comes first, the reason and 'the default row is what shows' are the clauses lost. Those are the part R1 wants. Part 1 fixed the same problem for the extension sentence by ordering clauses, but this requirement does not. Michael's open point 10 suggests using the sentence row as well, but the requirement fixes one row.",
      "concrete_case": "Rejected file at 76 columns: `pi-jefferson: /Users/joel/.pi/agent/pi-jefferson.json was rejected (row 1, instrument 1: has an unrecognised key...` The clipped line never reaches 'default row is what shows', and a test at 76 columns asserting all three fails.",
      "recommendation": "Pick one: (a) the statement order is outcome, then reason, then path. (b) It takes two rows, tab strip and sentence, and the height budget names both. State the order, add a scenario at 76 columns asserting the first clause survives the clip, and add one asserting each cause's own sentence at 120."
    },
    {
      "id": "R-08",
      "severity": "major",
      "location": "proposal.md 'Impact' and the stacking mechanics; specs/ MODIFIED blocks (nine requirements)",
      "finding": "Nothing machine-checks that the nine MODIFIED blocks carry part 1's final text until part 1 archives. `openspec validate` passed only with an INFO line in Michael's ruling-17 measurement. Part 1 is still open for Joel's live check, so a fix to a shared requirement on branch 1 after this branch was cut at 3a0cc31 will not reach these copies. A MODIFIED block replaces the whole requirement, so archive would silently revert that fix, or fail on a missing scenario.",
      "rationale": "This is the one real mid-flight deploy and rollback risk in a code-only change: wrong-version text lands in the living spec. The same applies to the view code, since reference-view.ts is heavily rewritten here.",
      "concrete_case": "Joel's live check on part 1 reports a hints fix. Branch 1 edits 'The keys and the highlighted line stay in view' in its delta. Part 2 keeps its older text for that requirement, and archive order 1, 2 writes the old text over the fix.",
      "recommendation": "Add to the design's Migration Plan that the nine MODIFIED blocks are re-diffed against branch 1's delta text after any commit to branch 1, and that a mid-flight fix on branch 1 is merged into 2 before archive. Add a last-group task that reruns that diff, after the formatting and export-pin tasks, together with `openspec validate --strict`."
    },
    {
      "id": "R-09",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Rows lists each footer row...' and 'An instrument past the tenth...'; configuration.ts:688-694, 769-772",
      "finding": "Two kinds of Rows line have no stated source. The default row's ten `blank` cells carry no written name, so 'the name the row wrote, which is the text the line copies' is undefined for them. Entries past the tenth get no cell or holder, so they have no value and no late state, and the spec does not say what their lines show or whether they are selectable.",
      "rationale": "The read model has to carry these placements by a path that does not exist today. The spec does not state what a copy of a default-row line puts on the clipboard, or what a past-ceiling line shows beside 'not drawn'.",
      "concrete_case": "No file exists and the user presses `c` on a default-row line. The clipboard text is undefined in the spec. Row 1 writes eleven instruments and the eleventh has no holder. The spec leaves its value and its copy text unsaid.",
      "recommendation": "State: a default-row line's written name is `blank` and its row is `Row 1`. A past-ceiling line is selectable, copies its written name, shows no value, and carries the 'not drawn' mark in place of whose-it-is only if the design says so. Add one scenario for each."
    },
    {
      "id": "R-10",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Rows lists each footer row...', scenario 'Rows' page'",
      "finding": "The scenario's fixture places `gitInfo`, which is not a shipped instrument. SHIPPED registers blank, spacer, model, thinking, path, context, tokens, cost, branch, session, status and notice. The scenario does not say the file defines `gitInfo`, so as written the line is an unknown name and has no format to carry.",
      "rationale": "'Each line carries that instrument's format' cannot hold for an unknown name, and the test fixture will need correcting at implementation.",
      "concrete_case": "The test follows the scenario literally with a file that places `gitInfo` and nothing defines it. Rows draws 'not a known instrument' and no format.",
      "recommendation": "Use a shipped name such as `branch`, or state that the file defines `gitInfo`."
    },
    {
      "id": "R-11",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'The overlay leaves the store's readings alone' (MODIFIED text)",
      "finding": "The requirement says the overlay's values 'arrive through a content function built over one sample and the registry'. With this change the content function also takes the read model, and for Rows the placed instruments. The sentence is now false.",
      "rationale": "Ruling 17 says requirement text states the present shape. A stale sentence in a MODIFIED block is a spec defect that the 'never handed the store' proof will be checked against.",
      "concrete_case": "A reviewer checks the requirement against `startup.ts` after the change. The closure passes the read, and the requirement does not say so.",
      "recommendation": "Reword: 'built over one sample, the registry and the read the footer was installed from'. Keep the clause that the store is never handed over."
    },
    {
      "id": "R-12",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'An Instruments tab exists only for a source that provided instruments'; registration.ts (no listing)",
      "finding": "'Each extension that registered an instrument this session, in registration order' is ambiguous. `variableSets()` orders by the extension's first registration. The declarations Map orders by the first declaration of each full name. Those differ when an extension registers without instruments, and then again with them. The registry has no listing by source and no Instruments source name for the file's tab. Both sources of order are real and the spec does not say which counts.",
      "rationale": "This is a hidden design choice. The proposed scenario, 'two extensions have provided instruments', does not separate the two orders.",
      "concrete_case": "A registers variables only. B registers one instrument. A then registers an instrument. The tab strip is either A then B, or B then A.",
      "recommendation": "State the rule as the order of each extension's first registered instrument, or first registration, and name the registry read the design adds. Add a scenario that separates the two orders."
    },
    {
      "id": "R-13",
      "severity": "minor",
      "location": "proposal.md 'Impact' and 'Changed, tests'",
      "finding": "The tests list names three files. The read-model change also touches configuration.ts, instrument-binding.ts (a new accessor and its containment), registration.ts (an instruments listing), and startup.ts (the extracted warning rule and the command description). Their tests, tests/configuration.test.ts, tests/registration.test.ts, tests/instrument.test.ts and tests/session-harness.ts, are not listed. The proposal also claims 'every warning's text' is unchanged, but no scenario proves it after the filter extraction.",
      "rationale": "The design is told to state the files, but the proposal Impact is what readers trust, and a refactor of startup.ts:84-92 with no proof of the old text is the kind of change an automated check is supposed to catch.",
      "concrete_case": "The extraction changes how `acceptedWarning` is fed and a pending namespace drops from the message. No test asserts the startup message afterwards.",
      "recommendation": "Add the four test files to the Impact list. In the design name a test that fixes the startup warning text for unknown, pending and refused placements before and after the extraction."
    },
    {
      "id": "R-14",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, unmodified 'The values update while the overlay is open'; statusline 'A command lists every variable and what it shows'; startup.ts:131",
      "finding": "Three leftovers. First, 'every row MUST read that one sample' uses 'row' for a table row, and Rows now makes 'row' mean a footer row (Michael's trap 16). Second, the statusline requirement's title still says 'every variable', and its text says the overlay 'opens on Jefferson's tab', while the overlay now holds three sections. Third, the command's description change in startup.ts has no requirement or scenario.",
      "rationale": "Ruling 17 requires present-shape text. A reader finds 'row' with two meanings, and the description string is a user-visible change with no proof.",
      "concrete_case": "A reviewer searches the spec for 'row' and finds both meanings. The command description still says 'every variable' and nothing fails.",
      "recommendation": "Rewrite the first sentence with 'line', and add the statusline requirement to the MODIFIED list with a scenario for the description. If left out on purpose, say so in the design."
    },
    {
      "id": "R-15",
      "severity": "minor",
      "location": "specs/extension-source-layout/spec.md, 'The reference's content builder sits directly under extensions/jefferson/'",
      "finding": "The text says 'A grouping directory this change adds has a stated rule' bars `components/reference/` from importing the registry and the configuration. That requirement's text bars `format.ts`, the entry, `shipped.ts` and 'another home's file'. It names neither `registration.ts` nor `configuration.ts`, and those sit at the root, not in a home directory.",
      "rationale": "The new scenario ('none of them names `format.ts`, the registry or the configuration loader') is provable by listing imports, but the citation overstates what the cited requirement says.",
      "concrete_case": "A reviewer follows the cited requirement and finds no mention of configuration.",
      "recommendation": "Cite ADR 0009 for the configuration ban, or widen part 1's grouping rule in a MODIFIED block with all its scenarios."
    }
  ],
  "assumptions": [
    {
      "assumption": "The branch is `reference-instruments-and-rows` and was cut from `reference-overlay` at 3a0cc31 (from .git/logs/HEAD).",
      "status": "verified"
    },
    {
      "assumption": "The 7 MODIFIED reference-overlay blocks, the statusline block and the layout block each carry every scenario part 1's delta has (compared by eye, not by tool). The proposal's counts of seven modified and eleven added requirements match the delta.",
      "status": "verified"
    },
    {
      "assumption": "SHIPPED has twelve instruments (blank, spacer, model, thinking, path, context, tokens, cost, branch, session, status, notice) and no `gitInfo`. `registry.variableSets()` orders by first registration, and the registry has no instruments-by-source listing.",
      "status": "verified"
    },
    {
      "assumption": "In `normalizeRow`, a provided name with no registered extension goes to `unknownNames`. `pendingNamespaces` is filled only for held instruments whose settings name another namespace. A refused placement enters neither list.",
      "status": "verified"
    },
    {
      "assumption": "`containProvided` records scope = extension and kind `render-threw`, deduped by the ledger on scope and kind. No code path today records an instrument-scoped fault.",
      "status": "verified"
    },
    {
      "assumption": "The change leaves no persisted data, no configuration key and no registered name to migrate, so rollback is a code revert and no data migrates.",
      "status": "verified"
    },
    {
      "assumption": "Whether any existing test deep-equals a whole `Configuration` object, so that a new field would break it. A grep showed tests destructuring fields, not whole-object comparison, but I did not read each one.",
      "status": "unverified"
    },
    {
      "assumption": "That `openspec validate --strict` passes on the delta now, and the failure mode at archive, as Michael measured. I did not run it.",
      "status": "unverified"
    },
    {
      "assumption": "The numbers: the menu bar moves the art threshold from 20 to 21 usable rows (22 to 23 terminal rows). This is Michael's arithmetic, and it agrees with `FURNITURE`, `BODY_FLOOR` and `ART_FROM` in reference-view.ts.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "tests/reference-view.test.ts, tests/jefferson.test.ts and the other test files beyond grep hits: hint pins at :342 and :749, and the E6 and V25 tables.",
    "The part 1 design.md (1,062 lines), read only via Michael's summaries. design-review and council files under reference-overlay were not read.",
    "The rest of michael-council-rulings.md, from line 165 on.",
    "The 36 columns for the menu bar and the 72-column inner width at 76 were taken from Michael, not re-measured.",
    "Any run of openspec validate or the tests.",
    "taiknr and the OpenRouter console registrations, beyond Michael's note that both register `instruments: []`.",
    "`instrument.ts`'s `Instrument` type, and how many fakes implementing it would break when a member is added.",
    "The live pi, including how keys `i` and `r` reach the overlay under fullscreen mode."
  ]
}