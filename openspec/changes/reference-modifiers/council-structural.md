{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Proceed to design. The delta's two MODIFIED blocks carry part 2's latest text and every scenario (verified), the nine ADDED requirements match the proposal's count, and the section-as-data placement (one `SectionKey` member, one `SECTIONS` entry, one builder, one `BUILDERS` entry, with `remembered` built from `SECTIONS`) is sound. Two majors should be settled before the design writes a line: (1) the spec already presumes a three-column table with a meaning column while the proposal's item 4 leaves meanings open, and (2) the proposal attributes the D10 default-foreground revision to `reference-view.ts`, which would reintroduce the per-section view code part 2's D1 removed, when the view already passes styled text through and reopens the selection. The remaining findings are one-home and calibration fixes.",
  "findings": [
    {
      "id": "S-01",
      "severity": "major",
      "location": "proposal.md, \"Settled, and what the design still names\" item 4 (and the What Changes bullet \"Modifiers is one table whose column header names the written text, the example or description, and the meaning\"); specs/reference-overlay/spec.md, \"Modifiers' columns and widths come from fixed facts\", \"Visuals shows a live bar and a static timed description\", \"Modifiers draws without a live sample\"",
      "finding": "The spec settles a three-column table whose third column is a meaning, and the no-sample requirement hedges with \"any meanings\", while the proposal tells the design that whether modifier rows carry meanings is still open.",
      "rationale": "One home for each fact: a requirement cannot be written against a decision the proposal says is undecided. If the design picks \"no meanings for modifier rows\", the requirement's \"one column header for the written text, the example or description, and the meaning\" and \"Meaning MUST drop first, example next\" become false and the scenario \"One table's header ... its three columns\" fails. If the design picks meanings, \"any meanings\" was needless hedging. Part 2's pattern was the opposite and correct: the proposal said what `specs/` settles and left only numbers and literals to the design.",
      "concrete_case": "The design decides modifier and colour rows carry no meaning (Colours already carries none; the live example is the demonstration). The requirement still says the header names three columns including the meaning and that Meaning drops first, so a correct implementation fails its own requirement, or the design edits a requirement text that the proposal presented as open.",
      "recommendation": "Narrow proposal item 4 to what is actually open — the words of each meaning and where they live (table entry vs builder) — and state that three columns, with meaning dropping first, are settled in `specs/`. Replace \"and any meanings\" in \"Modifiers draws without a live sample\" with \"its meanings\" once settled, or drop the clause."
    },
    {
      "id": "S-02",
      "severity": "major",
      "location": "proposal.md, Impact, Changed: `extensions/jefferson/components/reference/reference-view.ts`; part 2 design.md D1 (\"No per-section code remains in the view\"), ADR 0034; `reference-view.ts:174-178` (three-key `remembered` literal), `:322-333` (`tableRow`)",
      "finding": "The proposal places the revision of part 1's D10 default-foreground rule \"for the Modifiers section alone\" in the view. The view has no per-section drawing code by decision, and it already does what the revision needs: it passes a line's SGR through and, on the highlighted row, replaces every `RESET` with a reopen of the selection before wrapping the row in `theme.style(..., SELECTED)`.",
      "rationale": "Responsibility placement. The default-foreground rule was never enforced by the view; builders complied with it (part 1 D8/D9, part 2 D5 strip and plain). The exception therefore belongs where the rule lived: in the Modifiers builder emitting styled `texts`. A view branch keyed on the open section is exactly the per-section code D1 and ADR 0034's \"adding a section means ... without touching view drawing\" removed, and it would make the four-place claim false at a second site after this change just fixed the first (`remembered`).",
      "concrete_case": "A design reads the Impact bullet literally and adds `if (open === \"modifiers\") theme.style(...)` around the example column in `tableRow`. A fifth section with styled text then needs another view branch; and part 2's Rows requirement \"plain text in the default foreground with no escape sequence\" now depends on a view condition rather than on the Rows builder's own construction.",
      "recommendation": "Move the bullet's D10 revision to the new builder: Modifiers' builder writes the theme's SGR into the example text (and the Colours written text), and every other builder keeps writing plain text. The view's only change is `remembered` built from `SECTIONS`. State the revised rule once in this change's design as the successor to part 1's D10 last rule — \"a builder may put the theme's styling in a line's texts; the view reopens the selection after every reset\" — and have \"Modifiers draws each live example through the format language\" say that nothing else in any section draws styled, so the exception's scope has a living home."
    },
    {
      "id": "S-03",
      "severity": "minor",
      "location": "michael-orientation.md §5 open 1 option (b); `instrument-binding.ts:432-435` (`instrumentBindings(check, variable, expireAt, configured, locale)`); part 2's \"The overlay leaves the store's readings alone\" and council ruling 9",
      "finding": "Option (b) for every row — binding each example through `instrumentBindings` — needs an `expireAt` argument the builder would have to supply, and `drawn` never calls it. That is a function shaped like the store's, held by the reference, which part 2 settled as unreachable by construction.",
      "rationale": "Zoom-out: no compatibility shims, and a guarantee that holds by construction should not be weakened to hold by a discarded argument. Part 1 already rejected building a synthetic instrument to reuse the binding (D8, Rejected).",
      "concrete_case": "The design chooses (b) for all 70-odd rows and writes `instrumentBindings(check, variable, () => {}, configured, locale)` in `startup.ts`'s closure or the builder. A later reader of \"The overlay MUST NOT be handed the store\" finds the reference constructing the binding with an expiry sink, and a test proving \"hands the store no expiry\" now passes only because the sink is a no-op.",
      "recommendation": "Prefer (a) for the modifier and colour rows (`parseFormat` + `resolveFormat` with `registry.variable`, `foregroundCheck(inputs.theme)` and `configuration.locale`), and for the bar row name a read on the binding module that needs no `expireAt` (the per-sample number and `stateAt` fill are pure given the readings and the default thresholds). If the design still picks (b), it states why the sink is not a shim and adds the test that a builder call forwards nothing."
    },
    {
      "id": "S-04",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, \"Modifiers reads its modifier groups from the format language's one table\", scenario \"The three modifier groups\"; owner-rulings.md R1 (\"the section lists whatever modifiers the code defines\")",
      "finding": "The scenario enumerates all twenty modifier names as today's set, one scenario before \"A modifier added to the table\", which says a new modifier appears with no edit.",
      "rationale": "State each rule once and keep specs true: R1 says its list is a dated snapshot, not a requirement. A scenario that pins the names goes false the day the requirement it sits under is satisfied by a new modifier.",
      "concrete_case": "`|title` is added to `MODIFIERS` as a `{ mutate }`. The requirement holds (every table modifier is listed under String), the builder is unchanged, and \"The three modifier groups\" now reads falsely because it names three String modifiers and the table holds four.",
      "recommendation": "Rewrite the scenario against the table itself: \"WHEN Modifiers draws THEN `String`, `Text attributes` and `Number` list every name `format.ts`'s modifier table holds, each under its kind's heading, in the table's order within the group\". If a dated example is wanted for the live check, keep it in `michael-orientation.md` or the design, not in the delta."
    },
    {
      "id": "S-05",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, \"Colours lists the running theme's foreground colours\", scenario \"No hardcoded copy of pi's colours\"; part 1 design D13 (`tests/fake-theme.ts` `satisfies Record<ThemeColor, string>`)",
      "finding": "The scenario asks for \"a theme carrying a foreground colour name pi does not define, or lacking one pi defines\". Part 1's test rule makes exactly that theme a typecheck failure by design, so no builder test can build it with pi's real `Theme`, which is the theme the proposal requires the tests to use.",
      "rationale": "A scenario nobody can build is a claim without evidence. The observable the requirement wants — the list follows the running theme and no name is written in source — is provable with themes that exist.",
      "concrete_case": "A test writes `new Theme({ ...FOREGROUNDS, notAToken: \"#123456\" }, BACKGROUNDS, \"truecolor\")` to satisfy the scenario and fails `pnpm typecheck` with TS2353, the failure part 1's D13 measured and relies on.",
      "recommendation": "Reword the scenario to what is observable with real themes: two pi themes whose `colors` enumerate differently (Michael's trap 4: `dark` in token order, `system` concrete-first) give different `Colours` orders and the same rule, and a source scan finds no list of pi's names outside `tests/`. Keep the \"no list in shipped source\" half as a scenario on its own."
    },
    {
      "id": "S-06",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md: \"Modifiers is one page with five group headings\" (scenario \"Headings are skipped\"), \"Modifiers draws each live example through the format language\" (\"a pad after styled text carries a reset\"), \"Visuals shows a live bar...\" (\"without expiring readings\", \"hands the store no expiry\"), \"Modifiers copies each line ready to paste in a format\" (\"`enter` or `c` MUST copy\")",
      "finding": "Four ADDED requirements restate rules that living requirements already own: heading lines are skipped by movement (part 1, \"Arrows or j and k move the highlight\"), a pad after styled text carries a reset (part 1, \"A column's text clips in columns, and a pad carries a reset\"), the overlay hands the store no expiry (part 2, \"The overlay leaves the store's readings alone\"), and `enter` or `c` copies a line's text (part 2, \"Enter or c copies the highlighted line's name\").",
      "rationale": "Every other mention points to the section that states the rule. A restated rule drifts the first time its owner is modified — the same reason part 2's council ruling 16 stripped Rows' restatement of the liveness rule.",
      "concrete_case": "Part 3's copy requirement says `enter` or `c` copies `|<name>`; a later change moves copy to `y` and modifies part 2's \"Enter or c copies...\"; the Modifiers requirement still names `enter` or `c` and a test built from it asserts a key the overlay no longer binds.",
      "recommendation": "In each, keep only what is Modifiers' own (the copy text is `|<name>`, `$bar(contextPercent)` or `$timed(notice, 8)`; headings `String`...`Visuals` are heading lines) and cite the owning requirement by title for the mechanism. Drop \"without expiring readings\" and \"hands the store no expiry\" from the Visuals requirement and its scenarios; the store rule already covers every section."
    },
    {
      "id": "S-07",
      "severity": "minor",
      "location": "proposal.md, Impact, Changed: `extensions/jefferson/format.ts`; proposal.md, Not this change (\"any change to the format language's parsing, lookup precedence\"); `format.ts:75-99` (private `MODIFIERS`); `tests/jefferson.test.ts:1529-1556`",
      "finding": "The proposal has `format.ts` export both a read of the table and a predicate \"whether the table holds a name so `Colours` and the parser use one precedence\". The precedence is already one — the table — and a caller with the table's names derives the predicate; routing the parser through a new predicate is an edit to the parse path the proposal excludes.",
      "rationale": "Callers derive from the canonical place rather than duplicating it, and no second export where one suffices. The parser's `MODIFIERS.get(name)` and a builder's `names.has(name)` over the same exported read cannot disagree because they read the same table.",
      "concrete_case": "The design adds `export function hasModifier(name)`, replaces the parser's table lookup with it, and the three \"spelled once\" pins stay green while `parseFormat`'s body has changed under a proposal that promised the parse path was untouched. Reviewers then have to prove a behaviour-preserving refactor that was never needed.",
      "recommendation": "Export one read of the table (names with their kind) and let the builder derive exclusion with `Set.has`. If the design still wants the parser on a named predicate, say so in What Changes as a behaviour-preserving refactor proven by the existing pins, and remove \"lookup precedence\" from the Not-this-change list's implied scope."
    },
    {
      "id": "S-08",
      "severity": "minor",
      "location": "proposal.md, Settled item 2 (\"whether the example variables are named in the free source-statement area\"); michael-orientation.md §5 open 2 (\"Name the example variables once, in the source statement's free row\"); part 2's \"Rows states where the footer comes from, once\" as the precedent",
      "finding": "If the design names the example variables on Modifiers' tab-strip row, that is user-visible text with no requirement, unlike Rows' two-row statement, which has one.",
      "rationale": "The spec states what a user can observe. Part 2 made `lead` a required field every builder states and gave Rows' statement a requirement; a Modifiers `lead` with no requirement would be an observable that only the design records.",
      "concrete_case": "The builder sets `lead: \"examples: \\$model and \\$contextTokens\"`. It clips at 76 columns in a way no scenario checks, and the no-sample requirement's list of what still draws (\"five groups, every ... copy text, each ... colour name ..., the timed description and any meanings\") omits it, so a reader cannot tell whether it should draw without a sample.",
      "recommendation": "Either decide Modifiers has no statement (then the design says so and the spec need not change), or add one sentence to \"Modifiers is one page with five group headings\" stating that the section names the Jefferson variables its examples read, once, on the tab strip's row, and add that text to the no-sample requirement's list."
    },
    {
      "id": "S-09",
      "severity": "minor",
      "location": "plan-context.md, \"Code\" (\"`MODIFIERS` is private, `format.ts:70`\"; \"Modifiers and visuals live in `extensions/jefferson/format.ts`\"); research-eleanor.md §1 (`Modifier` lines 49-53; table 70-99; mutations at 586-590), §2 (`foregroundCheck` at 662-672)",
      "finding": "Two research artifacts cite line numbers that do not match `667a41f`, and plan-context states visuals live in `format.ts` when they live in `components/visuals/` and are mixed by `format.ts`.",
      "rationale": "Ground every claim about existing behaviour in research; a citation that points at the wrong line is a claim without evidence once the design repeats it. Measured now: `type Modifier` is at `format.ts:65-68`, `MODIFIERS` at `:75-99`, `foregroundCheck` at `:512`, string mutation applied at `:724`.",
      "concrete_case": "The design cites Eleanor's \"`foregroundCheck(theme)`, `format.ts:662-672`\" for the Colours filter; a reader opening line 662 finds `resolveFormat`'s body and cannot verify the predicate's throw-on-unknown behaviour the requirement depends on.",
      "recommendation": "The design cites the measured lines (Michael's traps or its own re-measurement), not research-eleanor's. Plan-context's two sentences are corrected in the design's Context or left uncited; the artefact itself is reference-only."
    },
    {
      "id": "S-10",
      "severity": "minor",
      "location": "part 2 design.md, Migration Plan step 5 (four-step dry run); michael-orientation.md §5 settled 12 (six steps: archive 1, validate 2, archive 2, validate 3, archive 3, `validate --specs --strict`)",
      "finding": "The archive-order dry run now has two statements, and the one in a design that cannot be edited by this change (part 2's `design.md` is not a delta) is the shorter, stale one.",
      "rationale": "One home for each fact. Part 2's step 5 runs after parts 2 and 3 have merged onto branch 1, so by the time it executes its own four-step list is already incomplete.",
      "concrete_case": "The conductor runs part 2's step 5 as written on branch 1 with all three changes present: `openspec archive reference-instruments-and-rows --yes` succeeds, `openspec validate --specs --strict` passes, and `reference-modifiers` is never validated in the dry run, so a header mismatch on its MODIFIED \"The header shows the sections with their letters\" block (an ADDED block in part 2 until part 2 archives) is caught only at the real archive.",
      "recommendation": "This change's design carries the full six-step order in its Migration Plan and states that it supersedes part 2's step 5 list for the combined release; part 2's `design.md` is left as it is."
    },
    {
      "id": "S-11",
      "severity": "minor",
      "location": "proposal.md, Settled item 4 and Impact \"Changed, tests\" (\"the string-mutation pin if the design places meanings inside `format.ts`'s table\"); docs/formats.md \"String modifier | Effect\" and \"Number modifier | Effect\" tables; part 1 design D15",
      "finding": "If modifier meanings land in `format.ts`'s table, `docs/formats.md`'s two Effect columns become a second home for the same words, and the proposal's docs-pass bullet names `docs/formats.md` only for its colours paragraph.",
      "rationale": "Part 1 settled this exact pattern in D15: once meanings live in code and are drawn by the overlay, a documentation table restating them is a second copy that drifts, so the table keeps what an author needs and points at `/jefferson`.",
      "concrete_case": "The design drafts `meaning: \"Upper-cases the first character and leaves the rest alone\"` into the `capitalize` entry from `docs/formats.md`. A later edit to the table entry's words leaves the docs saying the old effect, or vice versa, with no test relating them.",
      "recommendation": "The proposal's docs-pass bullet says `docs/formats.md`'s Effect columns either point at the Modifiers section (as `docs/instruments.md` now points at `Meaning`) or are the single source the table entry is written from once and the docs then drop; the design names which."
    }
  ],
  "assumptions": [
    {
      "assumption": "This change's MODIFIED \"A section is chosen by a letter key\" carries all seven of part 2's scenarios plus two new ones, with text updated only for `m`.",
      "status": "verified"
    },
    {
      "assumption": "This change's MODIFIED \"The header shows the sections with their letters\" carries part 2's three ADDED scenarios with text updated for `m`.",
      "status": "verified"
    },
    {
      "assumption": "The delta holds two MODIFIED and nine ADDED requirements, matching the proposal's Modified Capabilities count.",
      "status": "verified"
    },
    {
      "assumption": "The letter-key requirement stays under 500 characters (estimated about 475 by differencing part 2's measured 472); not measured with `openspec validate --strict`.",
      "status": "unverified"
    },
    {
      "assumption": "`remembered` in `reference-view.ts` is a three-key literal (`:174-178`), so a fourth `SectionKey` fails typecheck until it is built from `SECTIONS`.",
      "status": "verified"
    },
    {
      "assumption": "`tableRow` passes a line's SGR through and, on the highlighted row, reopens the selection after every `RESET` (`reference-view.ts:322-333`), so styled `texts` need no per-section view code.",
      "status": "verified"
    },
    {
      "assumption": "`instrumentBindings` requires an `expireAt` argument (`instrument-binding.ts:432`).",
      "status": "verified"
    },
    {
      "assumption": "`Configuration` carries no `locale` today (`configuration.ts:151-183`); it is a local of the read handed to `instrumentBindings`.",
      "status": "verified"
    },
    {
      "assumption": "`MODIFIERS` is private and no table read is exported (export pin at `tests/jefferson.test.ts:670-671` lists `collapse`, `foregroundCheck`, `numberOf`, `parseFormat`, ...).",
      "status": "verified"
    },
    {
      "assumption": "Part 1's D10 last rule (default foreground for every table line) exists only in part 1's `design.md`; no living spec states it except part 2's Rows value requirement for Rows' value.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Did not run `openspec validate reference-modifiers --strict`; the 500-character limit on both MODIFIED blocks is estimated, not measured.",
    "Did not read part 1's `design.md` D13 test scaffolding beyond the harness and `fake-theme.ts` passages, nor part 1's and part 2's council lens reports in full.",
    "Did not read `docs/adr/0034` beyond its header and Decision heading, or `docs/formats.md` beyond the Modifiers and Colours sections.",
    "Did not inspect `components/visuals/bar.ts` or `timed.ts`, `thresholds.ts`, or the bar hand-off in `instrument-binding.ts:540-600`; S-03's recommendation that the bar row's number and fill are pure given readings and default thresholds rests on Michael's trap 9, not my own read.",
    "Did not measure the per-frame cost of option (b) (about 70 binds), which the orientation assigns to the design.",
    "Did not verify Eleanor's or Michael's claims about pi's `Theme` enumeration order or the 56/49/7 token counts against the installed package."
  ]
}