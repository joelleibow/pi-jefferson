{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Advance to design. No cited current-state reference is wrong: every path, symbol, line number and pinned-literal count in the proposal, owner rulings, plan context, research and orientation resolves on disk, and the approved look is buildable with helpers that already exist (`themeFor(mode)`, `theme.style`/`parseColor`, `theme.appearance`, `wrapTextWithAnsi`, `containProvided`, the fault ledger's scope+kind dedupe). Seven decisions are missing and would each be guessed by a coder: Instruments' column order and full give-way order; the light theme's role-to-token mapping and the test helper that can express it; the four Rows statement states whose words the delta retires without replacing; the card's word for a `center` placement; the files the width-carrying seam lands in (`startup.ts` / `footer-setup.ts`); the fact that lowercase headers are width facts that move the Variables thresholds; and what a group heading's fading rule fades to on a light terminal. Two smaller ones (a non-table body's filler rows, and where the eight group colours can live beside the pinned `HEADINGS` record) belong in the same design pass.",
  "findings": [
    {
      "id": "CB-1",
      "severity": "major",
      "location": "openspec/changes/reference-look/specs/reference-overlay/spec.md — \"Each Instruments tab is one table per source\" (MODIFIED) vs openspec/changes/reference-look/handoff/jefferson-mock.ts.txt `instruments()`",
      "finding": "The requirement names four facts per line (name, default label, footer placement, default format) but never states their column order, and its prose order conflicts with the binding mock. It also gives only two steps of the give-way order (\"label drops first, name drops last\"), leaving the order between `in your footer` and `default format` unstated.",
      "rationale": "The mock is binding (R2) and draws the header `instrument | in your footer | default format` with `● row N` / `○ not placed` in the placement cell; the delta's prose reads as `name, label, placement, format` and its scenario says each line shows \"footer placement (`in your footer`)\", which is the mock's header text, not its cell text. `ReferenceLine.texts` is order-sensitive (`linesOfSet` builds `[shown, defaultLabel, defaultFormat]` today), so the order is not a cosmetic choice — it decides pinned builder output. R4 Q2 B says \"the mock's columns plus the label\" and does not say where the label goes.",
      "concrete_case": "A coder implementing `i` at a 76-column render must choose between `name | label | in your footer | format` and `name | in your footer | label | format`, and then decide which of placement/format drops when both cannot fit (the delta names neither). Either guess produces a table the other artifact does not describe, and `tests/reference-content.test.ts`'s `texts` assertions pin the order chosen.",
      "recommendation": "In design.md, state the four column headers in drawing order, the full give-way sequence (label, then one of placement/format, then the other, then name), and the exact placement-cell text (`● row N` / `○ not placed` or otherwise) — the palette requirement's \"placed marks teal, unplaced marks faint\" otherwise refers to marks no requirement defines."
    },
    {
      "id": "CB-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — \"Light themes adapt row text while keeping the painting's furniture\"; tests/fake-theme.ts:96-99 (`themeFor`); tests/reference-view.test.ts:96-113 (`viewAt`)",
      "finding": "No existing test helper can produce a light `Theme`, and the requirement names no theme tokens for the adapted row text.",
      "rationale": "`themeFor(mode)` calls `new Theme(FOREGROUNDS, BACKGROUNDS, mode)` with no `appearance` option and dark placeholder colours, so `theme.appearance` resolves to dark; `fakeTheme()` ignores appearance entirely and always renders concrete colours in truecolor. pi's `Theme` accepts `appearance` as the constructor's fourth argument (node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/theme/theme.d.ts), so a light theme is expressible — but only by changing the helper. Without it the scenario \"A light theme\" has no test boundary, and the coder must invent one. The role→token mapping (which theme token `names`, `values`, `numbers`, `meanings`, `forms` and `headers` take on light) is also unnamed.",
      "concrete_case": "Writing the proof for \"WHEN the overlay draws against a theme with a light background THEN row text uses the theme's own text colours\". `viewAt({mode})` has no appearance parameter, so a test asserting theme text colours on rows cannot be written against the current helper, and two coders would pick different tokens for \"values sand\".",
      "recommendation": "Design names the six roles' light-theme tokens and states that `themeFor(mode, appearance?)` (plus `viewAt`'s options) is modified; add `tests/fake-theme.ts` to the change's file boundary — the proposal lists no test helper today."
    },
    {
      "id": "CB-3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — \"Rows states where the footer comes from, once\"; extensions/jefferson/reference-rows.ts:33-45 (`statementOf`); tests/reference-content.test.ts:977, 986, 1002-1005",
      "finding": "The delta retires four of the five states' exact words and supplies only one replacement literal (`read from <path>`), while tests pin the current strings.",
      "rationale": "`statementOf` today composes `no configuration file · <path>` + `the default row draws`, `the configuration file · <path>`, `could not be read or parsed · <path>` + `the default row draws`, `rejected; the default row draws · <path>` + the reason, and `no rows; the default row draws · <path>`; part 2's design D13 tabulates them and `tests/reference-content.test.ts` asserts them. The delta says each state \"says whenever the default row shows\" and that the accepted-with-rows state reads `read from <path>`, but gives no sentence for the default-row half nor for the \"no file\" and \"no rows\" outcomes beyond \"says so\". Since every one of these is a changed expectation, a coder choosing the wording is choosing output Joel's live check will judge.",
      "concrete_case": "The rejected-file case at 76 columns: the requirement fixes the field order (outcome, path, reason) and the clipping, but not whether the outcome is `rejected` or `rejected; the default row draws`, so the test and the screenshot test disagree with whatever the coder invents.",
      "recommendation": "Design fixes all five states' words as explicit literals (a table, as part 2's D13 did), and marks each as a stated changed expectation for `tests/reference-content.test.ts`."
    },
    {
      "id": "CB-4",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — \"Rows points to the picked instrument with a detail card\"; extensions/jefferson/configuration.ts:127-133 (`Placement`), :782, :880; extensions/jefferson/components/row/row.ts:5",
      "finding": "The card's `where` needs each placement's alignment, which `Placement` does not carry, and `center` is a legal alignment for which the mock has no wording.",
      "rationale": "Michael's T12 is correct: `Placement` is `{row, position, written, full, holder}` and `align` lives only on the `Cell` (`configuration.ts:781`, `:871`), which is not reachable from a placement — and a placement past its row's tenth has no cell at all. `ALIGNMENTS` is `[\"left\", \"right\", \"center\"]`, and `configuration.ts:835` accepts `align: \"center\"` from any row entry; the mock's `where` only prints \"on the left\"/\"on the right\". The proposal's impact line mentions \"configuration.ts (placement `align`)\" but the delta never states the third case, and P1's own fixture deliberately includes \"left, right and center alignment\".",
      "concrete_case": "A document writing `{\"instrument\": \"model\", \"align\": \"center\"}` in row 2, highlighted in Rows: the card must print a side, and no artifact says the word. Separately, adding a required `align` field to `Placement` has to be threaded through both push sites (`:782` default row, `:880` read rows) — no test constructs a `Placement` literal, so the change is safe, but the two sites must be named.",
      "recommendation": "Design adds `align` to `Placement` at both push sites and states the `where` wording for all three alignments (e.g. `row 2, centred`), so the card has one source."
    },
    {
      "id": "CB-5",
      "severity": "major",
      "location": "proposal.md \"Impact\"; extensions/jefferson/startup.ts:158-172, extensions/jefferson/footer-setup.ts:29, extensions/jefferson/reference-content.ts:35-44",
      "finding": "The file boundary names no composition-root or install site, yet the picture needs the overlay's inner width — a value that today reaches neither `ReferenceInputs` nor `SectionBuilder`.",
      "rationale": "`content: (section, source) => referenceContent({sample, registry, configuration, theme, record}, section, source)` is built at `startup.ts:170`; the view's `inner` is computed inside `render`. Part 2's design D5 explicitly *rejected* \"passing the render width through the seam\". One seam shape (the builder returns a `(width) => string[]` body closure) needs no new file; the other (a width on `ReferenceInputs`) edits `reference-content.ts` **and** `startup.ts`. The other half is the same: P1's \"Yes\" branch gives `createFooter` \"one parameter for how a cell reads its text\", which is called from `footer-setup.ts:29` — again a Modify the impact list does not mention.",
      "concrete_case": "Whichever answer P1 returns, at least one of `startup.ts` / `footer-setup.ts` (with `tests/footer-setup.test.ts` / `tests/row-renderer.test.ts` alongside) is very likely in scope, and the impact list covers only `components/row/` and `instrument-binding.ts`. A coder following the list literally would stop at the grouping directory.",
      "recommendation": "Design states the seam's shape explicitly and lists every file it lands in — including `startup.ts` and/or `footer-setup.ts` — with the ADR that retires part 2 D5's rejection."
    },
    {
      "id": "CB-6",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — \"The columns and their widths come from fixed facts\" / \"Each tab is one table with one column header\"; extensions/jefferson/components/reference/reference-sections.ts:37, 69-80 (`variablesPlan`)",
      "finding": "Lowercasing the Variables header is not a text change only: the header word is a width fact, so `name` shrinks the name column's floor by four columns and moves the width at which `meaning` appears.",
      "rationale": "`variablesPlan` computes the name column as `Math.min(shared, Math.max(facts.widest, VARIABLES_HEADERS[0].length) + GAP)`. With `Variable` (8) the floor is 10; with `name` (4) it is 6. Whenever a tab's longest shown name is shorter than eight columns, the four reclaimed columns flow to `shows` (capped at 32) and the remainder threshold shifts — so the `meaning` threshold the delta defers to \"the width this change's design names\" is a *different* width than the one part 1 pinned, and there is a second, silent width effect the orientation never mentions (its §2 row 7 discusses only the words).",
      "concrete_case": "The view test's `$model`-only tab at a 76-column render: `shared` is 70, so the plan goes from name 10 / shows 28 to name 8 / shows 30, and every pinned width case — including \"the width where Meaning drops\" — shifts by two columns even though no requirement mentions the floor.",
      "recommendation": "Design states the new floor and both thresholds explicitly, and lists the width pins in `tests/reference-view.test.ts` as stated changed expectations (they are literals the design must own, in the same way T15 owns `→ ` and `esc close`)."
    },
    {
      "id": "CB-7",
      "severity": "major",
      "location": "handoff/jefferson-mock.ts.txt `heading()`; specs/reference-overlay/spec.md — \"Group headings stand apart with a star and fading rule\" and \"Light themes adapt row text while keeping the painting's furniture\"",
      "finding": "The approved heading rule fades to `C.faint` (`#3a3450`) and then `C.ink` (`#16121f`); on a light terminal, where the furniture keeps the painting's colours (R4 Q1 B), roughly a third of every heading rule is near-black on a white background.",
      "rationale": "The mock's loop is `fg(i < left * 0.35 ? colour : i < left * 0.7 ? C.faint : C.ink, \"─\")` — it fades toward a *dark* background. The requirement says only \"a fading horizontal rule across the row in the group's colour\" and never states what the fade ends at, and Q1 B keeps heading colours on light terminals. So the one case Joel approved (`B`, light) renders a visible black tail on every heading.",
      "concrete_case": "Joel opens `/jefferson` on pi's light theme and presses `m`: each of the five heading rules ends in a `#16121f` run that reads as a stray dark underline rather than a fade; the same happens under `v`'s eight headings.",
      "recommendation": "Design states the fade's two end colours as roles on the palette (painting colour → faint → the running theme's background), so light terminals fade into their own background while dark terminals keep the mock exactly."
    },
    {
      "id": "CB-8",
      "severity": "minor",
      "location": "extensions/jefferson/components/reference/reference-view.ts:349-365 (`bodyRows`, `tableRow([], false)` padding); extensions/jefferson/components/reference/reference-lines.ts (`ReferenceLine` carries no height)",
      "finding": "The body's blank filler is a table row and the scroll/pad count logical entries; a picture-and-card body has neither columns to pad nor one physical row per entry, and the delta requires physical-row budgeting, per-item bands over wrapped lines, and a card that scrolls.",
      "rationale": "`bodyRows()` pads with `tableRow([], false)` — gutter plus every column's pad — and clamps `scroll` against `entries.length - layout.body`. T8 records the same mismatch for wrapping. With Rows' picture (caption, N framed rows, a pointer, a 3+ row card, a statement) the filler and the scroll unit must come from the section's own body shape, not from the table.",
      "concrete_case": "Rows with three picture rows inside an 8-row body: today's filler would draw eight ghost table rows (gutter plus zero-width column pads) rather than blank framed lines, and `scroll` would step by entry rather than by physical row.",
      "recommendation": "Design gives every body shape a height in physical rows (or a `render(width): string[]` contract) and states what fills a short body — the section's own blank line, never a table row."
    },
    {
      "id": "CB-9",
      "severity": "minor",
      "location": "extensions/jefferson/components/variables/headings.ts:6-15; tests/reference-content.test.ts:107-115; tests/jefferson.test.ts:687; extensions/jefferson/reference-modifiers.ts:40-47",
      "finding": "The one existing home for Jefferson's group names is a pinned record of eight *strings*, and Modifiers' five group names live in a different file outside `components/reference/`, so the eight-plus-five painting colours cannot ride on either record without breaking pins.",
      "rationale": "`tests/reference-content.test.ts` asserts `headings.length === 8` and deep-equals the eight strings, and `tests/jefferson.test.ts:687` pins `headings.ts`'s export list to `[\"HEADINGS\"]`; every datum file writes `group: HEADINGS.<key>` and the registry's declared-group path compares plain strings. `ReferenceHeading` carries `{kind, text}` only, and the view may import nothing outside its own directory (the L1 test at `tests/jefferson.test.ts:1467-1483`). So the colour has to be new data carried on the heading line — from `reference-variables.ts` (eight) and `reference-modifiers.ts` (five) — and the extension-group case has no rule at all (the requirement only says \"a palette colour\").",
      "concrete_case": "Giving Model `#ff7a3d` by changing `HEADINGS.model` to `{title, colour}` breaks the `length === 8` / `deepEqual` pin, the existing-export pin, and every datum file's `group:` value; giving it anywhere else needs a second mapping keyed by the same title string, which is exactly the duplication the proposal's open question worries about.",
      "recommendation": "Design names the colour mapping's single home (a palette-keyed record beside the reference palette, keyed by heading string) and the deterministic rule for an extension's own group, and lists the two builder files that must attach the colour to each heading line."
    }
  ],
  "assumptions": [
    {
      "assumption": "Every path and module the artifacts cite as current state exists: `extensions/jefferson/components/reference/{reference-view,reference-sections,reference-lines,wordmark}.ts`, `reference-{content,instruments,modifiers,rows,variables}.ts`, `configuration.ts`, `components/variables/headings.ts`, `components/row/{row,row-renderer,width-plan}.ts`, `components/instruments/instrument-binding.ts`, `docs/adr/0033`-`0036`, `tests/{reference-view,reference-content,jefferson,wordmark,configuration,fake-theme,placement,footer-setup,row-renderer}.test.ts`, `tests/fixtures/wordmark-half.json`, and `openspec/specs/{extension-source-layout,session-data-store,statusline,instrument-registration}`.",
      "status": "verified"
    },
    {
      "assumption": "`tests/reference-sections.test.ts` does not exist (the proposal hedges \"if present\"); Rows' column-plan proofs instead live in `tests/reference-view.test.ts` (`rowsPlanAt`, `structural-S5R1-1`), and `tests/reference-rows.test.ts` does not exist.",
      "status": "verified"
    },
    {
      "assumption": "Michael's line references are exact on disk: `wordmark.ts:35`, `configuration.ts:127-133` and `:781`, `reference-view.ts:332`, `row-renderer.ts:49`, `instrument-binding.ts:620`, `session-data-store.ts:376-379`, `tests/jefferson.test.ts:1531-1541`.",
      "status": "verified"
    },
    {
      "assumption": "T15's pinned-literal counts in `tests/reference-view.test.ts` are exact: `→ ` 21, `esc close` 7, `v variables` 5, `copied ` 10, `Write them as` 5. (`esc close` also appears at `tests/jefferson.test.ts:344,349,353` in the height cases.)",
      "status": "verified"
    },
    {
      "assumption": "The installed platform supports every mechanism the look needs: `Theme` exposes `style`, `appearance`, `getColorMode`, `getFgAnsi`, `getBgAnsi` and takes `appearance` in its constructor; pi-tui exports `parseColor`, `mixColors`, `sliceByColumn`, `wrapTextWithAnsi`, `foregroundAnsi`, `backgroundAnsi`. Installed version is 1.4.0 as the orientation states.",
      "status": "verified"
    },
    {
      "assumption": "The 256-colour scenario already has a reusable proof: `themeFor(\"256color\")` plus the assertion style of `tests/reference-view.test.ts`'s `V6 256 colours draw no 24-bit code` (no `38;2;`/`48;2;`).",
      "status": "verified"
    },
    {
      "assumption": "Rows' containment comes for free: `containProvided` already wraps `drawn` in `contained(...)` answering `{text: \"\", format: instrument.topLevelFormat}` and reporting once, and `createFaultLedger` dedupes by `scope+kind` until `close()`, so repeated per-frame draws cannot flood the transcript.",
      "status": "verified"
    },
    {
      "assumption": "The picture's bytes cannot carry a provider's control characters, as the orientation claims: `format.ts` collapses every variable value (`:700`), every composed value (`:622`) and every literal (`:301`), so `resolveFormat`'s output is already one line.",
      "status": "verified"
    },
    {
      "assumption": "Adding a required field to `Placement` breaks no test literal: tests only read existing placements (`tests/placement.test.ts`, `tests/configuration.test.ts`) and never construct one.",
      "status": "verified"
    },
    {
      "assumption": "ADR 0036's two clauses both need revision, not one: \"the view carries no styling switch\" (this change paints roles) and \"Rows still strips terminal sequences and collapses control characters from rendered instrument values\" (the picture retires the strip). The proposal's docs pass names ADR 0036 once, which covers both.",
      "status": "verified"
    },
    {
      "assumption": "The RETIRED/RENAMED names all resolve against the earlier unarchived deltas: all four RENAMED FROM names, all four REMOVED names, and all 30 MODIFIED names exist verbatim in part 1's, part 2's or part 3's delta specs, and the carried scenarios match the newest text (checked for the marker, the height budget, the wordmark, copying, the Instrument-registration and the statusline requirement).",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "`openspec validate --strict` and the archive order for `reference-look` (T14) — no shell is available in this session, so Michael's temp-clone measurement was not re-run; note that `openspec/specs/` holds no `reference-overlay` capability, so every MODIFIED/RENAMED block depends entirely on parts 1-3 archiving first.",
    "The 1.7.0 / 1.8.0 export claims in T1 — only 1.4.0 is installed here.",
    "Prototype P1 itself: whether the footer tree can be rendered at an overlay width through `drawn` with zero `expireAt` calls, whether `sliceByColumn` recovers each cell's draw at 76/100/140, and the per-frame cost.",
    "The rendered look at Joel's widths and heights — I read the mock and the view, and rendered nothing.",
    "The three earlier `design.md` files in full: I read the Rows/seam/plan/hints sections of part 2 (D5, D6, D7, D13) and the cited parts of part 1 and part 3, not every decision.",
    "The vault brain note named in `plan-context.md` (outside the repository)."
  ]
}