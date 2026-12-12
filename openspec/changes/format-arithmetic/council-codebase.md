{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Every current-state citation in the proposal and both delta specs resolves against live code or the live spec (format.ts:206/183/667/844/851/868, bar.ts:22, instrument-binding.ts:553-556, docs/formats.md:53, statusline/spec.md:553/2926/3045/3637/3655, reference-overlay/spec.md:1074, tests/format.test.ts:1215-1220, configuration.ts:543/668, registration-listener.ts:70-71/418), and nothing in the deltas contradicts behaviour on disk; formatNumber with an empty spec already writes the delta's default text, so no number-format.ts change is needed. Before design can be zero-decision, settle three things the deltas assume but leave open: what Parsed.bar holds and which of the three places that decide a bar's number and blanking becomes the one home, which readers of segments/names a calc segment must be added to (providerNameFault throws a TypeError, not a refusal, if it is missed), and O4 (Booleans in the bar), which the delta currently decides by omission. Two spec statements are narrower than the code they will land in: the operand name-join is scoped to two checks while one list also feeds the active/inactive flag gate, and 'every threshold's own' became 'every threshold's formats'.",
  "findings": [
    {
      "id": "C1",
      "severity": "blocking",
      "location": "extensions/jefferson/format.ts:779-790; extensions/jefferson/components/instruments/instrument-binding.ts:586-600; extensions/jefferson/format.ts:844-859",
      "finding": "A calculated bar's number and blanking have three homes today, and two of them read barSegment.name, which a calculation does not have: format.ts:784 blanks on arrivedText(..., barSegment.name, undefined) === undefined, instrument-binding.ts's atSample computes the number and owns the undefined-means-unknown convention, and format.ts:851 compares bars as strings. The delta requires a calculation with no number to draw 0, which cannot happen while :784 blanks unconditionally.",
      "rationale": "The spec's bar behaviour (draw 0, thresholds read 0, blank only on an unknown operand text) is only reachable if one evaluation answers three states and one place decides blanking. Leaving the shape open lets a coder change atSample and still see every calculated bar blank.",
      "concrete_case": "$bar(contextTokens / contextWindow * 100) with 86,400 of a 200,000 window: resolveFormat returns \"\" at format.ts:784 because a calc segment has no name, so the row disappears instead of filling 43.2% of its columns.",
      "recommendation": "design.md names one evaluation function returning unknown-text / no-number / number, states that the once-per-sample slot (DEC-6) is its only caller, keeps ResolveOptions.bar as {number, fill}, and replaces format.ts:784's name check with 'no operand's text is unknown'."
    },
    {
      "id": "C2",
      "severity": "blocking",
      "location": "extensions/jefferson/format.ts:724, :747-752, :868-890; extensions/jefferson/registration-listener.ts:418-433",
      "finding": "The segment union is walked by segment.name in arrived, in texts (numberNamed(segment.name)) and in providerNameFault (splitVariableKey(segment.name)). A calc segment without a name makes providerNameFault throw a TypeError inside the registration vet rather than refusing.",
      "rationale": "Trap 6 frames the missed reader as 'a name escapes refusal'; with a name-less segment the failure mode is a crash on the registration path, which changes what the fix must be and what test proves it.",
      "concrete_case": "A provider registers defaultFormat: \"$calc(1 + 1)\"; registration-listener.ts:418 calls providerNameFault([parsed], ...), which reaches splitVariableKey(undefined) and throws instead of accepting the literal-only calculation the delta requires be accepted in provider defaults.",
      "recommendation": "design.md carries a table of every reader of segments, names and bar with its new behaviour (O2 made concrete), and tasks.md names a test per row. Add a scenario for $calc(taiknr.nosuch + 1) after taiknr registers: no delta scenario proves the one reader that walks segments rather than names."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (A calculation's variable operands read numeric values); extensions/jefferson/configuration.ts:543, :668-681",
      "finding": "The delta scopes the operand name-join to 'unknown-name and pending-provider checks', but the code has one list: inspectFormats's names also feeds the active/inactive flag gate and the namespace gate. A Boolean operand can therefore become the instrument's flag, or take it from the intended variable.",
      "rationale": "A spec that scopes a join the code cannot scope leaves the coder to either add a second list (a second home for one fact) or silently change which format renders. Either choice is a design decision the delta does not authorise.",
      "concrete_case": "format: \"$calc(taiknr.recallRunning * 1) $taiknr.saved\" with active and inactive written: flags[0] is taiknr.recallRunning, so the state is chosen by the recall flag rather than by saved; written in the other order it picks the other name. Today active is refused for lack of a flag.",
      "recommendation": "Decide one: operands join names for every reader (design states the flag consequence in one sentence), or design adds a distinct operand list and the delta's wording stands. Name the flag gate in design.md either way."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (A calculation's variable operands read numeric values; A Boolean operand) against openspec/specs/statusline/spec.md:3655-3672",
      "finding": "O4 is decided by omission: the delta leaves 'A Boolean is not a number' ('a bar MUST still draw that number') untouched, so $bar(flag) draws 1, while the added requirement makes a Boolean operand have no number, so $bar(flag * 1) draws 0.",
      "rationale": "The zero-decision rule forbids leaving this to implementation. The recorded reason for the bar's 1/0 is scope only ('because this change leaves the bar and the thresholds alone'), so this change is exactly the one that must restate it.",
      "concrete_case": "taiknr's recallRunning is true: $bar(taiknr.recallRunning) fills 1% of the track and $bar(taiknr.recallRunning * 1) draws an empty track, so adding a denominator changes which Boolean rule applies.",
      "recommendation": "Settle O4 in design.md in one requirement's words. If the split is kept, say so and cite the reason; if unified on numberOf, add a MODIFIED block on statusline/spec.md:3655 and its 'A bar of a flag' scenario."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (A format calculation computes with + - * /, scenario 'Unsupported operators or malformed calculation syntax')",
      "finding": "One scenario lists fourteen malformed shapes with a single THEN ('the warning names the instrument') and never requires the refusal to quote what was written, while every neighbouring format refusal does quote it (barError, timedError, nameAt) and the delta's own $bar requirement says 'naming the instrument and what it wrote'.",
      "rationale": "A test can satisfy this scenario fourteen times without pinning a single sentence, so tasks.md cannot show the check catching a wrong message, and two shapes that should differ (a unary minus and a trailing operator) may be indistinguishable.",
      "concrete_case": "$calc(1 +) and $calc(-1 + 2) both only need 'the document is rejected, the default row renders, and the warning names the instrument'; a coder can emit one sentence for both and nothing fails.",
      "recommendation": "The delta requires the refusal to quote the written text from $ to ), as $bar does; design.md carries O6's table of shape to sentence, and tasks.md names one test per row."
    },
    {
      "id": "C6",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (Calculations work across instrument states and refuse plain and timed formats, last two scenarios)",
      "finding": "Two scenarios are already green at the base. $timed(contextTokens + 1, 5) and $timed($calc(2 + 2), 5) are refused today (format.ts:352 reads NAME then TIMED_SECONDS and throws timedError), and formats.miss: \"$calc(1 + 1)\" is refused today by parsePlain (format.ts:500-506, 'names a value its composed variable does not carry: \"$calc\"').",
      "rationale": "The readiness standard says a test already green at the base is not a red/green proof. Both scenarios read as new behaviour, so tasks.md would claim a proof it cannot produce.",
      "concrete_case": "A coder writes the two tests, they pass before any change, and the plan's red/green evidence for the refusal requirements is empty.",
      "recommendation": "Mark both as pins whose only new content is the sentence (the notice kind's refusal should name the kind and quote $calc(1 + 1), not $calc), and prove them by pinning the new wording."
    },
    {
      "id": "C7",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md ($bar draws a variable or a calculation; A format calculation computes with + - * /); extensions/jefferson/registration.ts:148-156; extensions/jefferson/format.ts:206",
      "finding": "$bar(1.5) and $bar(2) load today as pending provider names and render blank; under the recommended token rule they become literal calculations. No scenario pins it, and the $bar requirement's 'one variable name in the name grammar' still admits an all-digit name, because NAME allows a leading digit.",
      "rationale": "This is the one spelling inside $bar(...) whose rendering changes for a document that loads today, and the delta's own words contradict the recommended rule rather than deciding it.",
      "concrete_case": "$bar(2) today pends on extension '2' and renders nothing; after the change it draws a full track. No repo artifact writes it (no $bar( followed by a digit anywhere in shipped code, tests or docs), so nothing in-tree breaks, but the rule is unstated.",
      "recommendation": "Add a scenario ($bar(1.5) renders 1.5%, $bar(2) draws full) and state in the delta that an all-digit argument is a number, so the name grammar's leading-digit case is decided in the spec rather than in a parser comment. Also state that $calc joins bar and timed as a reserved word no provider namespace may use."
    },
    {
      "id": "C8",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (A bar's name is the one its thresholds watch) against openspec/specs/statusline/spec.md:3045-3049 and format.ts:820-830",
      "finding": "The delta narrows 'across the top level and every threshold's own' to 'across the top level and every threshold's formats', which can be read as excluding a threshold's active and inactive, although inspectFormats walks all three through stateFormats.",
      "rationale": "A spec narrower than the code is a future regression: a later reader can drop active/inactive from the second-bar check and cite the requirement.",
      "concrete_case": "Top-level $bar(contextPercent) and threshold 1 active: \"$bar(contextTokens)\": rejected today by inspectFormats, arguably permitted by the delta's sentence.",
      "recommendation": "Keep 'every threshold's own', or say 'every state's format, active and inactive', matching the wording the delta already uses elsewhere."
    },
    {
      "id": "C9",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (A calculation with no number renders ? and draws 0); extensions/jefferson/number-format.ts:41-70; components/reference/reference-sections.ts:55-63",
      "finding": "Three runtime causes collapse to ? and to 0: a missing number, division by zero and overflow. The Variables table's Number column makes the first two diagnosable, but overflow shows every operand as finite while the result is ?; no fault is recorded, so nothing tells the user which cause applied.",
      "rationale": "On-call triage of a blank or ? row needs at least one path to the cause. Silence is defensible because number modifiers are silent too, but it should be a stated choice rather than an omission.",
      "concrete_case": "taiknr reports big = 1e308 and an instrument writes $calc(taiknr.big * 10): the row renders ?, /jefferson shows 1e+308 in the Number column, and nothing distinguishes overflow from an operand with no number.",
      "recommendation": "design.md states the triage path in one sentence (a docs sentence naming the three causes, or a distinct marker), and says explicitly that no fault is recorded."
    },
    {
      "id": "C10",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/proposal.md:13, :47; openspec/changes/format-arithmetic/specs/statusline/spec.md:344",
      "finding": "michael-consult-label.md is cited by bare name three times, once as the sole Source of a requirement, but it exists only at .pi/marbleization/format-arithmetic/michael-consult-label.md and .gitignore excludes .pi/.",
      "rationale": "A spec delta's Source must be findable in the repository. The substance is verified elsewhere, so only the pointer is wrong.",
      "concrete_case": "A reviewer or a fresh clone resolves the citation to nothing; the label rule itself is in statusline/spec.md:895-897 and :999 and docs/instruments.md:125.",
      "recommendation": "Cite the live spec lines in the delta's Source, and give the consult its full path where the proposal mentions it."
    },
    {
      "id": "C11",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/reference-overlay/spec.md (Jefferson and Modifiers groups take their painting colours; Modifiers copies each line; Modifiers draws without a live sample)",
      "finding": "The delta carries citations that now resolve to the wrong document: 'owner-rulings.md R2 item 4', 'R2 item 9' and 'michael-orientation.md §2 rows 8, 17'. This change's owner-rulings.md R2 is a one-paragraph why with no items, and this change's michael-orientation.md §2 has no rows.",
      "rationale": "Both citations were written inside the archived 2026-12-07-reference-look change; copied into this change directory they point at documents that do not contain them.",
      "concrete_case": "The 'Modifiers group colours' scenario cites owner-rulings.md R2 item 4 for teal, which a reader cannot find in this change's rulings.",
      "recommendation": "Cite reference-overlay/spec.md:1459-1476 (the requirement being modified) plus this change's R7, and drop the §2 row references."
    },
    {
      "id": "C12",
      "severity": "minor",
      "location": "tests/reference-content.test.ts:1435, :1499, :1878-1879; tests/jefferson.test.ts:1831-1833; tests/reference-view.test.ts:2294-2313, :2415",
      "finding": "Six existing expectations pin five Modifiers groups, including reference-view.test.ts:2415's 11-step walk described as 'across all five group boundaries'. A sixth heading and its line add two lines, so the walk count must be recomputed, not incremented.",
      "rationale": "The pinned walk is the one site where a stale count stays green while it stops visiting the last line, so it would no longer prove 'every line and no heading'.",
      "concrete_case": "A coder updates the deepEquals and the length 5, leaves 11, and the loop now stops one line short of the Calculations line while the suite passes.",
      "recommendation": "tasks.md names all six sites by path and line, and says the walk count is recomputed from the drawn body rather than adjusted."
    }
  ],
  "assumptions": [
    {
      "assumption": "formatNumber with an empty spec already writes the delta's default form (3.33, 0.3, 1234567.89, 0 for -0.001, 3,33 in de-DE), because digits defaults to 2, useGrouping is false without grouping or notation, and noNegativeZero turns a rounding zero into 0.",
      "status": "verified"
    },
    {
      "assumption": "Parsed.bar is a string, inspectFormats compares it by !== and quotes $bar(${bar}), and only two tests assert it (format.test.ts:1231-1232 and :1267).",
      "status": "verified"
    },
    {
      "assumption": "$bar( contextPercent ) is refused today and both whitespace shapes are pinned by one test at tests/format.test.ts:1215-1220, so the test must be split rather than edited.",
      "status": "verified"
    },
    {
      "assumption": "A provider's numeric throw is already recorded as a throw fault by adaptProvidedVariables before any calculation reads it, so O5 changes what is drawn, not what the user is told.",
      "status": "verified"
    },
    {
      "assumption": "Labels never reach parseFormat (instrument-binding.ts:473-476), so 'a label stays literal text' needs no code change and no delta block.",
      "status": "verified"
    },
    {
      "assumption": "Node 22 and Node 26 are the CI matrix (ci.yml:29,39), and A60's file list (tests/jefferson.test.ts:928-935) is a literal array a new leaf must join.",
      "status": "verified"
    },
    {
      "assumption": "teal is unused by Modifiers' five groups today (sun, sea, sand, magenta, purple), and the write column widens with facts.widest taken from cells[0].text, so a 42-column example would widen every Modifiers line.",
      "status": "verified"
    },
    {
      "assumption": "Node 22 and Node 26 write identical strings for the new default-format path; Chidi measured both, I ran nothing.",
      "status": "unverified"
    },
    {
      "assumption": "No user configuration writes $bar(<digits>); in-repo, no shipped file, test or doc contains $bar( followed by a digit or any $calc.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "I executed nothing: no tests, no probes, no typecheck. Every claim comes from reading files.",
    "Not read in full: docs/formats.md, the ADRs, the 4,900-line statusline/spec.md, reference-view.ts, reference-rows.ts, registration-listener.ts, tests/reference-view.test.ts.",
    "Did not compute the overlay's rendered geometry at 78 columns; the write-column claim comes from factsOf and modifiersPlan, not from a render.",
    "Did not inspect taiknr, .openspec.yaml's schema rules, or how openspec validate treats a REMOVED plus ADDED replacement of one requirement."
  ]
}