{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The direction stands: Rows' provenance-and-reason surface is a real debugging aid for the footer, and the current-state citations I checked (configuration.ts:630-633/688/769/839/902-905/978-1033, instrument-binding.ts:380-390/576, registration.ts:34-68, reference-view.ts's HINTS/FURNITURE/highlight-by-name, tests/jefferson.test.ts:230-231, tests/reference-view.test.ts:342/623-656/749) are accurate. But the delta is not implementation-ready: one requirement contradicts two living instrument-registration requirements and the live containment boundary, one blank-reason MUST has no data path on the current read, and the Impact omits three existing files the change must modify. Settle those, the Instruments copy text, and the Rows value seam (theme/width) before design.",
  "findings": [
    {
      "id": "CB-01",
      "severity": "blocking",
      "location": "specs/reference-overlay/spec.md — 'A provided instrument Rows draws is contained' and its scenario 'A provider's instrument throws'; openspec/specs/instrument-registration/spec.md:530-576; extensions/jefferson/components/instruments/instrument-binding.ts:380-390",
      "finding": "The new requirement and scenario demand that the containment 'record that instrument's own fault once' and that 'exactly one warning names the extension and the instrument', while the boundary it names by reference (containProvided) records {scope: <extension>, kind: 'render-threw', part: 'an instrument naming <ext>'s variables failed to render'} — deduped per extension and kind — and two living requirements pin exactly that sentence and say 'no warning MUST name those instruments'.",
      "rationale": "The change's own 'Read and unchanged: every warning's text' and instrument-registration's 'A provider variable's fault is reported for the variable' ('...and no warning MUST name those instruments') cannot both hold with the new scenario. This is not a design choice left open; the spec as written is unsatisfiable without modifying a living requirement the change does not list as Modified.",
      "concrete_case": "An extension provides two instruments that both throw while Rows draws them. containProvided.report records one render-threw fault for the extension and faults.record dedupes the second, so Rows' two lines draw no value but only one warning appears, reading 'an instrument naming taiknr's variables failed to render' — naming no instrument. An instrument naming two provider namespaces records two faults (one per namespace), so even the 'once' and the warning count are wrong.",
      "recommendation": "Reword to the living boundary ('one warning for the extension, naming no instrument, once per session') and drop 'that instrument's own fault once'. If Joel wants the instrument named, that is a change to a pinned warning sentence and to instrument-registration's 'no warning MUST name those instruments': add that capability to Modified Capabilities and say so in the proposal. This is the owner question below."
    },
    {
      "id": "CB-02",
      "severity": "blocking",
      "location": "specs/reference-overlay/spec.md — 'An instrument in Rows says whose it is, or why it draws blank'; extensions/jefferson/configuration.ts:103-123, 220-240, 665-680, 952-962; extensions/jefferson/faults.ts (record/open/close only); docs/adr/0026-a-document-defines-the-instruments-its-rows-place.md:18",
      "finding": "The blank-reason MUST has no data path for a provided instrument or a document definition whose settings are refused: the refusal is recorded only in the read's private reading.refused/reading.faults, which readConfiguration does not return, and the only user words go to the fault ledger, which exposes no read. The proposed read model carries provenance and 'a state a late registration updates', not a refusal reason, and acceptedWarning words only unknown names and pending namespaces.",
      "rationale": "J1(b) and ADR 0026 make this a normal user-visible case: a provided instrument or definition whose settings do not fit is refused alone, renders the fallback wherever a row names it, and one warning names it. Rows is exactly the screen R1 exists to explain ('why ... and where it's coming from'), and 'in the words the startup warning uses for that placement' is undefined for a refusal. A coder would have to invent both a data shape and a sentence — the zero-decision rule forbids that.",
      "concrete_case": "Joel's file configures taiknr.usage with an unrecognised key. When taiknr registers, settingsFor returns a refusal; reading.refused.add('taiknr.usage') runs; the cell's holder stays FALLBACK (the blank instrument) and the fault is delivered as 'pi-jefferson: taiknr's instrument usage ...'. Rows then shows the extension as the source and a placeholder value, with no reachable refusal reason. A refused definition (jefferson.custom.x naming an unregistered namespace) has the same path.",
      "recommendation": "Add the per-placement blank reason to the read model (the refusal's kind/part, or a reason enum: unknown / pending namespace / refused settings), or give the ledger a read accessor; state one shared live rule for unknown vs pending vs refused; add a spec scenario for a refused provided instrument and for a refused definition."
    },
    {
      "id": "CB-03",
      "severity": "major",
      "location": "proposal.md — 'Impact' (Changed); extensions/jefferson/registration.ts:34-68; extensions/jefferson/components/instruments/instrument-binding.ts:380-390, 576; extensions/jefferson/configuration.ts:103-123; extensions/jefferson/startup.ts:131, 145-162",
      "finding": "The Impact's Changed list names the reference's builder, the read model it is handed, the view, and 'the command's description in startup.ts', but names no file for the read model (configuration.ts), no registry read (registration.ts has instrument(name) and variableSets() only), and no binding accessor (render forwards expireAt; containProvided wraps only fills/render). startup.ts is named only for the description although its content closure must carry the read model, an instrument listing and, for values, the theme.",
      "rationale": "Implementation readiness §2 requires every modified file marked with what changes and why. As written the design's file boundary has to add three existing files the proposal does not own, and a coder following the proposal can build Instruments' source list from variableSets(), which cannot see an extension that registered instruments alone.",
      "concrete_case": "An extension registers instruments: [] variables. registry.accept stores {} under variables, and the existing builder filters empty sets, so variableSets() cannot list the extension; the Instruments tab 'for each extension that registered an instrument this session' is invisible. Separately, calling a placement's holder.render to get a Rows value calls expireAt(instant) for every $timed piece (instrument-binding.ts:576), breaking the spec's 'reaches neither the store's expiry nor its commit'.",
      "recommendation": "Add configuration.ts (definitions, per-placement metadata, file state), registration.ts (a per-source instrument listing that clearProvided drops), and instrument-binding.ts (a non-expiring value read, wrapped by the containment) to Impact/Changes with what each changes; name startup.ts's content-closure rework, not just its description. Leave new files to the design."
    },
    {
      "id": "CB-04",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Rows shows what each placed instrument draws now'; extensions/jefferson/components/instruments/instrument.ts:14-21; extensions/jefferson/format.ts:626-739; extensions/jefferson/startup.ts:145-162; extensions/jefferson/components/reference/reference-view.ts:18-27",
      "finding": "A Rows value is an instrument render — render(readings, width, theme) — but the content seam is (source) => ReferenceContent with no theme and no width, built in the command handler outside the factory's theme parameter. The spec's 'in the default foreground' also conflicts with the render's own state.style and segment colours, which survive as ANSI.",
      "rationale": "The value needs the sample and the instrument, which only the builder has, and a column width, which the view computes in its plan after it calls the content function; the theme exists only inside the overlay factory. The design must state how both reach the value render, and whether 'default foreground' means stripped ANSI or 'the line is untinted while the instrument's own colours survive' — two tests that cannot both pass. This is not among the proposal's open points (open 4 is expiry only).",
      "concrete_case": "A row places context configured with the format $context|percent and style {fg: 'accent'}; the binding renders it with accent's SGR. Embedded in Rows' value column it draws in accent, failing a test written to 'in the default foreground'; and a format naming $bar(...) needs a column count that only the view's plan knows, so a builder call with no width draws the wrong bar.",
      "recommendation": "State the value seam in the design: the content function gains the theme and the value column's width (or a plan the view and builder share), and the value reuses the non-expiring, contained path from CB-03. Say explicitly whether the instrument's own colours are stripped for 'default foreground' or the requirement is reworded to keep them."
    },
    {
      "id": "CB-05",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Each Instruments tab is one table per source' and 'Copying an instrument'; extensions/jefferson/registration.ts:16-18, 96-98; extensions/jefferson/components/instruments/instrument-binding.ts:161-166; extensions/jefferson/shipped.ts:53-54",
      "finding": "'The name a row writes for that instrument' is not determinate: a row may write model or jefferson.default.model, and pomodoro or jefferson.custom.pomodoro, while every declaration's name is the full registered name and only the extension case has a copy scenario.",
      "rationale": "The requirement says that name MUST be the text its line copies, so the implementation must choose between spellings the spec admits. The obvious source (declaration.name) yields the full name, which is not what a row writes for a shipped instrument placed bare. Michael settled the three spellings in §5 point 5, but the spec is what the archive validates and what a test author reads.",
      "concrete_case": "Jefferson's Instruments tab copies jefferson.default.model for a line a user places by writing model, and the file's own tab copies jefferson.custom.pomodoro for a definition a user places as pomodoro. No scenario fails today, because only taiknr.recallRunning is pinned.",
      "recommendation": "State the three spellings in the requirement — the bare shipped name, the bare definition key, and <ext>.<name>; jefferson.default. and jefferson.custom. are never copied — and add one copy scenario for Jefferson's tab and one for the file's own tab."
    },
    {
      "id": "CB-06",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md (part 1, unmodified) — 'The columns and their widths come from fixed facts'; proposal.md 'What Changes'; michael-orientation.md §5 point 15",
      "finding": "Part 1's requirement is universal in title and text — 'Meaning MUST drop first, Shows next, Number after it, and Variable last' — and names only Variables' fixed facts (its names, forms, meanings and column headers), yet this change adds two sections with different columns and does not modify it. Michael's list of the part 1 requirements to modify omits it.",
      "rationale": "After parts 1 and 2 archive, the living spec will state a universal give-way order for columns two sections do not have. A coder or validator must decide whether it applies to the Instruments name/label/format columns and the Rows name/source/value/format columns; the Instruments requirement separately says 'the name gives way last', which the reader must reconcile. That is exactly a boundary decision the plan should settle, not leave to implementation.",
      "concrete_case": "An Instruments table at a narrow width: the universal MUST says Meaning drops first (there is none), then Shows (none), then Number (none), then Variable last; the Instruments requirement says the name gives way last. Rows' four columns have no Meaning/Shows/Number at all, so the order decides nothing and a test author cannot tell which column clips first.",
      "recommendation": "MODIFY 'The columns and their widths come from fixed facts' to scope the four-column plan and its give-way order to the Variables tab, and let 'Each Instruments tab is one table per source' and the Rows requirement state their own columns and give-way order. Add it to the proposal's seven MODIFIED requirements."
    },
    {
      "id": "CB-07",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'A section is chosen by a letter key', retained scenario 'Opening on Variables'",
      "finding": "The retained part-1 scenario still says 'the keys it offers include the one that closes the overlay and v', while the same MODIFIED block adds 'no section's letter MUST appear among' the keys the hints name.",
      "rationale": "'Offers' is used for accepting a key in the scenario and for naming it in the hints in the requirement. A test cannot satisfy both readings; the intended hint change (drop 'v variables', 68 to 54 columns) is exactly what the retained clause contradicts, and trap 5's 76-column scenario is the whole reason the change exists.",
      "concrete_case": "At 76 columns a test asserting the hints literal cannot both include 'v variables' (the scenario) and exclude every section letter (the requirement); whichever it asserts, the other text fails.",
      "recommendation": "Reword the retained scenario to 'the hints name the close key and the keys Variables offers, and v is not among them', or say the overlay accepts v while the hints do not name it, so the two sentences use one meaning of 'offers'."
    },
    {
      "id": "CB-08",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Rows lists each footer row and the instruments it places' vs 'An instrument past the tenth is listed and marked as not drawn'; extensions/jefferson/configuration.ts:126, 767-780",
      "finding": "The fallback instrument is not 'blank' text: FALLBACK is the shipped blank declaration, whose defaultFormat is DEFAULT_CELL_TEXT ('Lorem ipsum dolor sit amet...'). A placement whose instrument is unknown, pending or refused renders that placeholder in the footer today (configuration.test.ts:263-264 calls this 'renders blank' while asserting DEFAULT_CELL_TEXT), so Rows' value column will show Lorem ipsum unless the builder special-cases the fallback, and 'draws blank' is false as a description of what the user sees.",
      "rationale": "The spec says Rows shows 'what its placed instrument draws on the frame's sample' and, for a blank placement, 'why'. The fallback draws a sample-independent literal, so the value rule and the reason rule collide: the placeholder appears beside 'is not a known instrument', and with no live sample the placeholder still draws although 'no value MUST be drawn'. A coder must decide whether a fallback placement's value column is blank or the placeholder — a design decision the spec does not settle.",
      "concrete_case": "A row names the misspelt taiknr.recallRunnin. The footer's cell holds FALLBACK and renders DEFAULT_CELL_TEXT; Rows would draw 'Lorem ipsum dolor sit amet...' beside 'row 1: \"taiknr.recallRunnin\" is not a known instrument'. The blank instrument placed deliberately, and spacer, differ again (placeholder vs empty).",
      "recommendation": "Use the instrument's name ('a placement whose cell holds the fallback blank instrument') and state that its value column is empty and its source cell carries the reason, or that the placeholder is deliberately shown; state the same for spacer, blank, refused placements and the released store."
    },
    {
      "id": "CB-09",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'Rows lists each footer row and the instruments it places' vs 'An instrument past the tenth...'; extensions/jefferson/configuration.ts:767-780",
      "finding": "Over-ceiling entries are not cells and are not recorded as placements today: normalizeRow validates them and drops them (only unknown names are kept). The spec says Rows lists 'the instruments it places' (which excludes them) and separately that every instrument a row writes is listed, while the proposal's read-model sentence says 'each placement'.",
      "rationale": "A coder must decide whether the read model retains name, position and not-drawn state for entries past the tenth; the current read retains none of them except unknown names, so a naive 'each placement' model cannot satisfy the new requirement.",
      "concrete_case": "A row writes eleven instruments. The footer renders ten cells and the eleventh is silently dropped; Rows must list eleven lines with the eleventh marked not drawn, but the read's placements stop at ten.",
      "recommendation": "Say 'every entry a row writes' in the read model and in the Rows requirement, and have normalizeRow carry over-ceiling entries (row, position, written name, not-drawn) the way it already carries unknown names past the ceiling."
    },
    {
      "id": "CB-10",
      "severity": "minor",
      "location": "proposal.md — Impact ('tests/jefferson.test.ts ... the command's description'); extensions/jefferson/startup.ts:131; tests/jefferson.test.ts:36-38; tests/session-harness.ts:120",
      "finding": "No test asserts a command's description today: the only command assertion is 'registers exactly one command' (the key set). 'The command's description' is therefore not a changed expectation, and the description change ('Show every variable...') is unproved until an assertion is added.",
      "rationale": "Implementation readiness §3 requires an observable to name the test that fails when it is deleted. The harness already exposes commands (Map<string, CommandDef> with description), so the gap is small but must be named by the design/tasks, not implied by the Impact line.",
      "concrete_case": "A task changes the description at startup.ts:131 and the suite stays green, because harness().commands.get('jefferson').description is never read by any test.",
      "recommendation": "Name the new assertion and its file (e.g. assert.equal(harness().commands.get('jefferson')?.description, '<new text>')) in the design and tasks; correct the Impact line to say a test is added, not an expectation changed."
    },
    {
      "id": "CB-11",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md — 'Rows states where the footer comes from, once'; extensions/jefferson/configuration.ts:999-1013",
      "finding": "For an unreadable or unparseable file, readConfiguration's catch discards the parser error; the only words are 'could not be read or parsed'. Rows' 'with the reason' can therefore only repeat that sentence, while a rejected document has a distinct reason (error.message).",
      "rationale": "The spec's four cases hide five states (no file, unreadable, unparseable, rejected, accepted-no-rows), and the implementation must decide whether to carry the parse error (a new read-model field and, in effect, a new message) or reuse the generic sentence. The proposal forbids changing warnings, so the decision cannot be made silently at implementation.",
      "concrete_case": "~/.pi/agent/pi-jefferson.json contains '{'. Rows would say '<path> could not be read or parsed; rendering the default row' and cannot name 'Unexpected end of JSON input' without a read-model field that does not exist today.",
      "recommendation": "Say in the requirement that read/parse failures use the existing 'could not be read or parsed' words as their reason, or add the parse error to the read's file state as a distinct reason; add a scenario for a malformed file."
    }
  ],
  "assumptions": [
    {
      "assumption": "Part 1 (reference-overlay) is implemented in this working tree at the files and tests the change cites, and the current state is what those lines show.",
      "status": "verified"
    },
    {
      "assumption": "containProvided is the only instrument-render boundary the footer uses for an instrument naming provider namespaces, and it returns only fills/render.",
      "status": "verified"
    },
    {
      "assumption": "The registry has no per-source instrument listing; variableSets() includes an empty set for an instrument-only registration, and clearProvided is the only bulk removal.",
      "status": "verified"
    },
    {
      "assumption": "The returned Configuration carries no definitions, per-placement metadata or file state; reading.refused and reading.faults are read-scoped.",
      "status": "verified"
    },
    {
      "assumption": "A placement whose name is unknown, pending or refused holds the fallback blank declaration, whose text is DEFAULT_CELL_TEXT, not empty.",
      "status": "verified"
    },
    {
      "assumption": "The content function is built in the command handler with no Theme and no width; the theme exists only in the overlay factory.",
      "status": "verified"
    },
    {
      "assumption": "The living instrument-registration spec pins the 'an instrument naming <ext>'s variables failed to render' sentence and forbids any warning naming the instruments.",
      "status": "verified"
    },
    {
      "assumption": "pi's overlay rendering, key handling, clipboard and terminal-height behaviour are as part 1's research and Michael's measurements describe.",
      "status": "unverified"
    },
    {
      "assumption": "Both known providers register instruments: [], so an extension's Instruments tab is reachable only in tests today.",
      "status": "unverified"
    },
    {
      "assumption": "The working tree is the part 2 branch cut from part 1 at 3a0cc31, as .openspec.yaml and .git/HEAD say.",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "Should Rows' containment warning name the instrument, as the new spec scenario says, or follow the living boundary that names only the extension and forbids naming instruments?",
      "options": [
        "Follow the living boundary: one warning for the extension, naming no instrument, once per session; reword the Rows requirement and scenario to match instrument-registration's pinned sentence and its 'no warning MUST name those instruments'.",
        "Change the boundary: name the extension and the instrument in a new fault, modify instrument-registration's pinned sentence and its no-instrument rule, and add instrument-registration to this change's Modified Capabilities."
      ],
      "recommended_option": "Follow the living boundary: one warning for the extension, naming no instrument, once per session; reword the Rows requirement and scenario.",
      "why": "The proposal binds 'every warning's text unchanged' and does not list instrument-registration as modified, while two living requirements forbid the spec's wording. Only the owner can widen the change to rewrite a pinned warning sentence; otherwise the delta must be reworded, and the Rows line can still carry the instrument's own name."
    }
  ],
  "not_checked": [
    "Ran no build or test command: pnpm typecheck, pnpm test and openspec validate --strict were not executed, so the delta's validation status and the current suite's greenness are unverified here.",
    "Ran no pi session and observed no render: the menu bar's look, the new height thresholds, Rows' live values, the Instruments tabs and the clipboard behaviour are unverified beyond code reading and part 1's research.",
    "Did not read the brain note, the part 3 (reference-modifiers) artifacts, every archived owner-rulings file, or part 1's tasks.md/redgreen-derek.md; relied on this change's and part 1's rulings and Michael's orientation.",
    "Did not inspect the taiknr or OpenRouter provider repositories; the claim that both register instruments: [] is taken from Michael's orientation.",
    "Did not read every living requirement in openspec/specs; checked the ones this change cites (instrument-registration's boundary and variable-fault requirements, statusline's ceiling scenario) and the part 1 delta in full.",
    "Did not audit the docs files' current wording or the docs pass (README.md, docs/instruments.md, ARCHITECTURE.md).",
    "Did not verify pi 1.4.0/1.7.0/1.8.0 host behaviour from the installed packages; part 1's research-chidi.md and Michael's measurements are the source for overlay frames, keys and clipboard."
  ]
}