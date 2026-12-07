{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Hold for design. Three artifact-level gaps block it: (1) the file that actually carries a provider's group/meaning onto the variable the overlay reads is components/instruments/instrument-binding.ts, and no artifact names it, so the feature silently produces blank headings; (2) nothing in the specs contains a throw from the overlay's per-frame render, and a throw there is unguarded all the way to pi's uncaughtException handler, which exits the process; (3) two live extension-source-layout requirements ('a layout change preserves behavior ... the /jefferson command' and 'the existing tests are the proof of unchanged behavior') forbid exactly what this change does and the delta leaves them unmodified. Then settle in design: the overlay's width policy (the approved 72-column art plus a 4-column frame needs an overlay of at least 76 columns), the legal home for the eight heading strings, the single source of the 'number a modifier reads' rule that today lives only inside format.ts's closure, and the test scaffolding (a fake ui.custom and a fake tui with terminal.rows in tests/session-harness.ts, a colour-mode-aware fakeTheme in tests/fake-theme.ts). What I verified and found sound: every current-state reference in the artifacts resolves on disk and in pi 1.4.0 - startup.ts:129/133/143, the full-coverage export pin at tests/jefferson.test.ts:310-392, VARIABLE_COPY's satisfies at registration-listener.ts:134-140, ContractVariable's shared half, tsconfig.json's missing resolveJsonModule with exactOptionalPropertyTypes on, sample() returning sampledAt undefined after release, the lab frame at dragon-lab.ts.txt:127-132, and the art at 72 x 6 with trimmed rows.",
  "findings": [
    {
      "id": "CO-1",
      "severity": "blocking",
      "location": "extensions/jefferson/components/instruments/instrument-binding.ts:178-300 (object literals at 265-276 and 282-300); proposal.md 'Impact' Changed list",
      "finding": "The provider path that reaches the overlay drops the two new keys: adaptProvidedVariables rebuilds each InternalVariable member by member (text/forms/foreground/composed/isBoolean/booleanValue/number) and never carries group or meaning, while VARIABLE_COPY copies them only into the payload the adapter then flattens. The proposal's Changed list names instrument-contract.ts and registration-listener.ts but not this file, and TypeScript cannot catch the omission because InternalVariable inherits both keys as optional from ContractVariable.",
      "rationale": "registry.variableSets() hands the overlay adapted InternalVariable records, so the adapter is the only route from a provider's declaration to the extension tab. The instrument-registration delta requires the keys to be 'copied through as every other member is'; the copy table satisfies that literally while the runtime path silently discards them, which is the class of silent drop the copy table's satisfies clause exists to prevent.",
      "concrete_case": "taiknr declares saved: { text, group: 'Savings', meaning: 'what this session has saved so far' }. The registration is accepted, $taiknr.saved is listed with its value, the 'Savings' heading never appears and the Meaning column stays blank, so the delta's own scenario 'A declared group and meaning' cannot pass.",
      "recommendation": "Add components/instruments/instrument-binding.ts to the Impact list as Changed and require the adapter to copy both keys as strings (the way composed.formats is copied); add a test asserting a released registration's group and meaning reach registry.variableSets()."
    },
    {
      "id": "CO-2",
      "severity": "blocking",
      "location": "openspec/specs/extension-source-layout/spec.md:167-169 and :190-194 versus openspec/changes/reference-overlay/specs/extension-source-layout/spec.md",
      "finding": "Two living requirements contradict this change and the extension-source-layout delta modifies neither. 'A layout change preserves behavior and the configuration surface' requires a change that moves or separates source files to leave the /jefferson command unchanged. 'The existing tests are the proof of unchanged behavior' requires every test that passed to pass with its assertions unchanged and limits edits under tests/ to import specifiers, renames and the export-surface pin. This change retires the text report, adds a view directory, deletes tests/variables-report.test.ts and rewrites the command tests.",
      "rationale": "The delta already edits neighbouring layout requirements ('The source tree has the ruled homes' plus two ADDED ones), so it is consciously touching the layout spec while leaving the two requirements it breaks untouched; the merged living spec would then forbid the change that produced it. OpenSpec MODIFIED is the mechanism for exactly this.",
      "concrete_case": "After the merge, openspec validate --strict passes on the deltas, but a reader of the living spec finds 'the /jefferson command' listed among the things a file-moving change MUST leave unchanged, and finds tests/variables-report.test.ts's deletion forbidden by 'Edits under tests/ MUST be limited to import specifiers, file renames, and the export-surface pin'.",
      "recommendation": "Add a MODIFIED requirement that narrows both to restructure-only changes and states that reference-overlay is a behaviour change, not a restructure - or modify the specific sentences: name /jefferson among the things this change changes, and add 'the retired report's tests' to the permitted test edits."
    },
    {
      "id": "CO-3",
      "severity": "blocking",
      "location": "openspec/changes/reference-overlay/specs/reference-overlay/spec.md (no requirement covers render failure); verified in node_modules/@earendil-works/pi-tui/dist/tui.js:1003, dist/tui-main-screen.js:212-233, pi-coding-agent/dist/modes/interactive/interactive-mode.js:3505-3524 and :3569-3574, theme/theme.js:212-216",
      "finding": "The change adds a render path that runs on every frame with no stated containment. pi calls component.render(width) inside compositeOverlays with no try/catch, doRender has none either, and pi's uncaughtException handler restores the terminal, prints a crash report and calls process.exit(1). The specs require per-frame live reads and a themed frame but say nothing about what happens when that frame throws, and the repository already owns the machinery that would make it observable (faults.ts's deduped ledger, used for exactly this at instrument-binding.ts:338-355).",
      "rationale": "An on-call engineer's worst outcome here is not a wrong table, it is losing the session mid-turn. A rejected command handler is survivable (agent-session.js:1708-1719 catches it and interactive-mode.js:2357-2370 prints 'Extension \"command:jefferson\" error: ...' in the transcript), so the asymmetry is entirely in the new per-frame path, which is the one the artifacts leave unaddressed.",
      "concrete_case": "The frame or the art passes an approved stop as a string to theme.style (the approved lab writes raw 24-bit codes, so the pattern is nearby): tokenAnsi throws 'Unknown theme color: #fd3064' on the first frame, the throw escapes compositeOverlays and doRender, and pi exits with a crash report - Joel's in-flight turn included.",
      "recommendation": "Add a requirement: the view contains its own render, records one deduped fault through the existing fault ledger (scope 'reference', kind 'throw'), and returns a degraded frame that keeps the key hints; the design names parseColor for the four stops and states that the ledger's notice reaches the user once the overlay closes. Cite that the ledger already opens on resources_discover via ctx.ui.notify (startup.ts:83-85)."
    },
    {
      "id": "CO-4",
      "severity": "major",
      "location": "proposal.md 'Impact' (Changed list); tests/session-harness.ts:22-26 and :158-177; tests/fake-theme.ts:7-26",
      "finding": "The test scaffolding the change needs is missing from the Impact list, and one requirement cannot be tested with it. CommandDef types the handler's ctx as { ui: { notify } }, the fake session's ui exposes theme, notify and setFooter only, and the fake tui is { requestRender } with no terminal. fakeTheme passes 'truecolor' to styleTextWithAnsi unconditionally, so a 256-colour assertion cannot distinguish anything.",
      "rationale": "The proposal names tests/jefferson.test.ts but not the harness that types the command it is rewriting, and not the fake theme that the themed-frame requirement depends on. Without both, the overlay is testable only through a bespoke stub per test, against the repository's convention that one shared harness drives every end-to-end test and that the fake is typed with Pick<TUI, ...> so a host rename fails typecheck.",
      "concrete_case": "Any command test that calls def.handler('', { ui: { notify } }) as tests/jefferson.test.ts:122-133 does now reaches ctx.ui.custom and throws TypeError: ctx.ui.custom is not a function; and 'The frame and the art follow the running theme' has no way to render in 256 colours because the fake reports nothing but truecolor.",
      "recommendation": "Add tests/session-harness.ts and tests/fake-theme.ts to the Impact list: fake custom (capture the factory, keep done, resolve on close), give the fake tui terminal: { rows, columns } typed Pick<TUI, 'requestRender' | 'terminal'>, and parameterise fakeTheme by colour mode (and add a colors getter if a later part needs it)."
    },
    {
      "id": "CO-5",
      "severity": "major",
      "location": "extensions/jefferson/format.ts:677-688; proposal.md 'Impact' (format.ts is absent from Changed); specs/reference-overlay 'The Number column shows the number a modifier reads'",
      "finding": "The rule the Number column must reproduce exists in exactly one place and it is private: numberOf, a closure inside resolveFormat, which applies the isBoolean gate, treats undefined and null and any non-finite value as no number, and is skipped for literal segments. No artifact names it, and format.ts is not in the proposal's Changed list, so the content builder will either duplicate the rule or reach for something that does not exist.",
      "rationale": "This repository treats a second home for one fact as a defect (format.ts's own import exception is argued on exactly that ground). A duplicate that forgets isBoolean is invisible to typecheck, to the export pin and to any test that does not reproduce the Boolean case.",
      "concrete_case": "The builder computes the Number column with variable.number?.(readings) and a finite check but no isBoolean gate; taiknr's recallRunning reports true, its number is 1, and the Number column prints '1' - failing 'A Boolean' and contradicting docs/extension-authors.md:210 ('A Boolean is no number').",
      "recommendation": "Extract the rule into one exported function (accepting a new export-pin entry) or state in the design that the builder duplicates it and pin both with a shared fixture set covering a number, a Boolean, null, a non-finite value and literal text."
    },
    {
      "id": "CO-6",
      "severity": "major",
      "location": "openspec/changes/reference-overlay/specs/reference-overlay/spec.md ('The overlay is drawn for laptop and monitor widths', 'The frame is drawn in the wordmark's gradient'); handoff/dragon-lab.ts.txt:127-132 and :148; handoff/wordmark-half.json",
      "finding": "The overlay's width, anchor, minWidth and margin are unspecified - the proposal's open questions name only height and scrolling - and the arithmetic decides whether the approved header can ever appear whole. The art is 72 columns and the approved frame spends four (inner = width - 4), so the overlay needs at least 76 columns; the lab's width: '80%', minWidth: 70 gives 64 columns on an 80-column terminal and 72 on a 90-column one. The narrow-width scenario also pins the clip 'at the terminal's width' when the clip is really at the overlay's width.",
      "rationale": "R4 targets laptop and monitor widths and R3 approves the art as it stands, so the width policy is not cosmetic: it is the condition under which the approved header is visible at all. Leaving it open lets the executing plan inherit the lab's 80%/70 and ship a header that is always clipped on a laptop.",
      "concrete_case": "Joel opens the overlay in a 90-column terminal with the lab's options: the overlay is 72 columns wide, inner is 68, and the 72-column wordmark loses four columns on every one of its six rows - so the header reads as a fragment while the spec's scenario claims it clips only when the terminal is narrower than the art (it is not).",
      "recommendation": "State the width policy in the spec or the design (for example width: '90%', minWidth: 76, margin: 1) and reword the narrow-width scenario to name the overlay's width, not the terminal's."
    },
    {
      "id": "CO-7",
      "severity": "major",
      "location": "openspec/specs/extension-source-layout/spec.md:523-529 and :330-337, both edited or retained by specs/extension-source-layout/spec.md; proposal.md 'Impact' components/variables/",
      "finding": "There is no legal home for the eight heading strings. The living spec requires components/variables/ to hold 'the variable model, one datum group's names per file, never an instrument, and the text formatters the datum groups share', and the delta's MODIFIED requirement repeats that characterisation. A heading-constants file fits none of the three, so the only conforming option is writing the literal in each of the 33 declarations, where 'Tokens, this session' appears eight times.",
      "rationale": "The artifacts pin the eight headings' order and uniqueness but say nothing about where the strings live, and the layout spec's closed description of components/variables blocks the obvious seam. Michael measured this risk (trap 12: 'each heading string needs one home, or it gets written several times'), so leaving it to implementation reintroduces a known defect.",
      "concrete_case": "A plan follows the spec literally and writes group: 'Tokens, this session' in eight datum files; a later edit corrects a typo in seven of them, the overlay renders a ninth heading, and the only failing test is one that nobody wrote because the requirement speaks about the table, not the declarations.",
      "recommendation": "Amend the requirement in this delta to admit one headings file inside components/variables/ (or say explicitly that the literals repeat and a test pins the eight in order); state the choice in the design."
    },
    {
      "id": "CO-8",
      "severity": "minor",
      "location": "extensions/jefferson/components/variables/tokens.ts:34-119; specs/reference-overlay 'Jefferson's variables are gathered under eight headings'",
      "finding": "The grouping rule is ambiguous where it matters. tokens.ts registers five session counts, then five turn counts, then promptTokens, cachedPercent and uncachedTokens - so 'Tokens, this session' has members on both sides of 'Tokens, last turn' in registration order, and 'each once, at its first member, gathering its members in registration order' supports two different tables.",
      "rationale": "Michael's trap 12 records that a 'contiguous runs' reading prints 'Tokens, this session' twice, which 'each once' forbids; the gathering reading pulls three variables above the turn block, which 'at its first member, gathering its members in registration order' does not obviously permit. Both readings satisfy the requirement's letters.",
      "concrete_case": "One implementation prints inputTokens..totalTokens, then the Tokens-last-turn heading and its five, then promptTokens/cachedPercent/uncachedTokens under no further heading; another prints all eight session members first and the turn block after. Both pass the scenario 'the eight headings appear in that order, each once, with its members beneath it'.",
      "recommendation": "Say it explicitly: every member is gathered under its heading wherever it registered, heading rows appear once in the ruled order, and members keep registration order within their heading - plus a scenario whose expected table includes promptTokens, cachedPercent and uncachedTokens under 'Tokens, this session'."
    },
    {
      "id": "CO-9",
      "severity": "minor",
      "location": "openspec/changes/reference-overlay/specs/statusline/spec.md, requirement 'A command lists every variable and what it shows', scenario 'An extension's table'",
      "finding": "The scenario says 'taiknr's own tab comes after Jefferson's, headed $taiknr', which two other artifacts contradict: R7 ('each extensions tab should be the name the provider used') and the reference-overlay requirement that the tab be 'under the extension's registered name' with the retired $taiknr example lines gone.",
      "rationale": "The phrase is a leftover from the living requirement's text report ('one table per extension, headed $<name>'), carried into a scenario that now describes a tab. A plan following the statusline delta would print the dollar-prefixed heading above the extension's tab.",
      "concrete_case": "An implementation labels the tab with the registry's extension name 'taiknr' per the reference-overlay spec, and the statusline delta's scenario fails as written; the reverse fails the reference-overlay spec. Both are in the same change.",
      "recommendation": "Change the scenario to 'taiknr's own tab comes after Jefferson's, labelled taiknr' and keep the full $taiknr.saved spelling in the row beneath it."
    },
    {
      "id": "CO-10",
      "severity": "minor",
      "location": "openspec/changes/reference-overlay/specs/extension-source-layout/spec.md, 'The source tree has the ruled homes'; the tree at extensions/jefferson/components/visuals/{bar,timed}.ts; ARCHITECTURE.md:26",
      "finding": "The delta rewrites the closed list of grouping directories to end at components/reference/ and still omits components/visuals/, which exists on disk, is named in ARCHITECTURE.md's tree and is required by two other requirements in the same spec ('The bar has its own file', and the visuals import rule).",
      "rationale": "Rewriting a sentence that lists what a directory set MUST be, and leaving out a directory that another requirement mandates, codifies the contradiction rather than inheriting it - and this change is the one deciding where a new directory joins that list.",
      "concrete_case": "A reader of the merged spec checks 'The grouping directories MUST be ...' and concludes components/visuals/ is not one, then finds 'Each visual under components/visuals/ MUST live in its own file' three requirements later.",
      "recommendation": "Add components/visuals/ (bar.ts, timed.ts) to the list in the same edit."
    },
    {
      "id": "CO-11",
      "severity": "minor",
      "location": "specs/extension-source-layout 'The approved wordmark ships as a source module'; handoff/wordmark-half.json; tests/jefferson.test.ts:310-392",
      "finding": "Nothing proves the shipped art is the approved art. The delta's scenario pins only the module's exported names ('the pin names them'), and handoff/wordmark-half.json lives inside the change directory, which archives with the change - so after archive no test compares the module's 432 cells and their colours with the approved grid.",
      "rationale": "R3 rules the art is 'used as it is and does not redraw it', and the art is the one deliverable in this change that cannot be reviewed in a diff of code. The pin is the repository's only mechanism for keeping a shipped surface honest, and it checks keys, not contents.",
      "concrete_case": "A later change nudges one glyph row of the art module while tidying; every test passes, the export pin passes, and the header silently stops matching the art Joel approved - with handoff/ gone from the tree.",
      "recommendation": "Keep the approved grid (or a digest of its rows and colours) as a file under tests/fixtures/ and assert the module against it, so the approved art survives the archive."
    }
  ],
  "assumptions": [
    {
      "assumption": "extensions/jefferson/variables-report.ts exports variablesReport(readings, sets) and startup.ts:133 calls ctx.ui.notify(variablesReport(...)); startup.ts:143 is the mode guard.",
      "status": "verified"
    },
    {
      "assumption": "The export pin is a full-coverage, exact-keys check over every shipped .ts file, so every new module (builder, view, wordmark art) must join it.",
      "status": "verified"
    },
    {
      "assumption": "VARIABLE_COPY's satisfies Record<keyof VariableDeclaration, MemberCopy> makes a new contract member a typecheck failure until the copy table gains it.",
      "status": "verified"
    },
    {
      "assumption": "ContractVariable's shared half is the { foreground? } member of its intersection, so optional group and meaning placed there reach composed variables too.",
      "status": "verified"
    },
    {
      "assumption": "tsconfig.json sets no resolveJsonModule, and sets exactOptionalPropertyTypes, noUncheckedIndexedAccess and verbatimModuleSyntax, so the art must be TypeScript and an absent key must be omitted rather than set to undefined.",
      "status": "verified"
    },
    {
      "assumption": "sample() returns a Readings with sampledAt undefined after release, so 'the store holds no sample' is observable through the existing API without new machinery.",
      "status": "verified"
    },
    {
      "assumption": "The approved art is 72 columns by 6 rows with rows trimmed to 28/70/72/72/72/5, stops #fd3064/#f41cb0/#a41eff at STOP_AT 0/0.41/1, and the lab's frame spends 4 columns and uses rounded corners.",
      "status": "verified"
    },
    {
      "assumption": "registry.variableSets() returns Jefferson's set first and provider sets in registration order, filtered to sets with variables.",
      "status": "verified"
    },
    {
      "assumption": "pi 1.4.0 exports copyToClipboard at the package root, exposes ui.custom with overlay/overlayOptions/onHandle, and Theme.style downgrades a parsed Color through getColorMode().",
      "status": "verified"
    },
    {
      "assumption": "pi 1.7.0 behaves the same on every cited line (research-chidi says the relevant surfaces are unchanged); I read 1.4.0 only.",
      "status": "unverified"
    },
    {
      "assumption": "A notify raised while the overlay is open appears in the transcript underneath it and is seen only after escape closes the overlay.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "Where do Jefferson's eight heading strings live, given components/variables/ is ruled to hold only the model, one datum group per file and shared formatters?",
      "options": [
        "One headings file in components/variables/, with the layout requirement amended in this delta",
        "The literal repeated in each declaration, pinned by a test that the eight appear once each in order",
        "The constants in variable.ts, beside the model"
      ],
      "recommended_option": "One headings file in components/variables/, with the layout requirement amended in this delta",
      "why": "It is the only option with one home for one fact, and the delta is already editing that requirement; repetition leaves 33 literals to drift and the third option loads the model with presentation strings."
    },
    {
      "question": "What width policy does the overlay take, when the approved header is 72 columns and the frame spends four?",
      "options": [
        "width: '90%', minWidth: 76, margin: 1 - the header always fits above roughly 85 columns",
        "The lab's width: '80%', minWidth: 70 - the header clips below roughly 95 columns",
        "No percentage: width = terminal columns minus the margin, clamped to a maximum"
      ],
      "recommended_option": "width: '90%', minWidth: 76, margin: 1 - the header always fits above roughly 85 columns",
      "why": "R4 targets laptop and monitor terminals, and only this option guarantees the approved art is ever seen whole on a laptop; it also makes the narrow-width scenario testable at a stated number."
    },
    {
      "question": "How should the extension-source-layout requirements that forbid this change ('a layout change preserves the /jefferson command' and 'the existing tests are the proof of unchanged behavior') be resolved?",
      "options": [
        "One MODIFIED requirement narrowing both to restructure-only changes and stating this change is a behaviour change",
        "Edit the specific sentences: name /jefferson as changed, and add the retired report's tests to the permitted test edits",
        "Leave the requirements and record the conflict in the design's decision log"
      ],
      "recommended_option": "One MODIFIED requirement narrowing both to restructure-only changes and stating this change is a behaviour change",
      "why": "The two requirements were written for a restructure and will keep colliding with every behaviour change that touches the tree; narrowing them once is smaller than editing their clauses each time, and leaving them contradicts the merged spec this change produces."
    }
  ],
  "not_checked": [
    "pi 1.7.0's unbundled dist for every line I cite from 1.4.0 (compositeOverlays, doRender, uncaughtCrash, showExtensionError, agent-session's command catch, theme.style and tokenAnsi)",
    "Any interactive pi run: every claim about overlay behaviour comes from reading 1.4.0's code, not from watching it",
    "Whether tmux or herdr forwards the OSC 52 sequence copyToClipboard emits",
    "Whether a notify delivered while an overlay is focused is visible before the overlay closes",
    "How the clipboard's longer failure messages ('Clipboard unavailable: text exceeds the OSC 52 size limit', the wl-copy/xclip hints) would be laid out inside the frame at narrow widths",
    "Whether openspec validate --strict currently passes on this change directory",
    "Editorial review of README.md, docs/extension-authors.md, docs/instruments.md and ARCHITECTURE.md prose (the documents themselves I read only for the lines the artifacts cite)",
    "taiknr's own registration file: I took the 19-variable, no-group/no-meaning shape from michael-orientation.md rather than reading it",
    "Whether any other living requirement in statusline or extension-source-layout mentions the report's two-column layout beyond the two requirements the delta modifies"
  ]
}