{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The direction is sound and most of its current-state citations check out on disk: SectionKey at reference-lines.ts:10, SECTIONS at reference-sections.ts:132, the fifth edit site at reference-view.ts:174, the private MODIFIERS table at format.ts:75, the discarded locale at configuration.ts:957, startup.ts:134's description, and the three pins in tests/jefferson.test.ts. Three things must be settled before design, because they decide which files the change touches and whether a test can prove the requirement: the Impact attributes part 1's D10 default-foreground revision to a file that holds no such rule (blocking, one-line fix); the Colours requirement's second scenario cannot be exercised by the fixture the Impact names, and no test file is marked for the theme double it needs; and the 'fixed facts' column rule is contradicted by the one mechanism a plan can read (SectionFacts.widest, which is theme-dependent for this section). Add the third host-fact pin for theme.colors beside the two at startup.ts:69-84 and state the boundary's failure behaviour, or an on-call engineer gets a vanished overlay with no warning, no fault record and no log event.",
  "findings": [
    {
      "id": "CB-01",
      "severity": "blocking",
      "location": "proposal.md — Impact, the \"Changed\" bullet for extensions/jefferson/components/reference/reference-view.ts; live code: reference-view.ts:318-334 (tableRow), reference-rows.ts:64-66 (valueText), reference-instruments.ts:48",
      "finding": "The Impact says reference-view.ts \"revises part 1's D10 default-foreground rule for the Modifiers section alone so styled examples and colour-named rows draw in their own style\". The view holds no default-foreground rule to revise: tableRow joins the cell strings and styles only the selected row, and the plain-text rule is enforced by the builders (Rows' valueText strips ANSI, Instruments and Variables pass every string through plainText). Styled examples therefore need no reference-view.ts change at all.",
      "rationale": "My lens requires current-state claims to match live code; this one is contradicted. It is load-bearing rather than cosmetic, because a coder who takes the sentence literally will add per-section styling to the view — exactly the per-section view code that part 2's D1, ADR 0034's Consequences and michael-orientation.md trap 12 forbid. The D10 revision is a revision of a stated rule (and of what the builders emit), not of the view's drawing.",
      "concrete_case": "A coder implements the bullet as written: they look in reference-view.ts for the rule that paints table lines in the default foreground, find none, and add `open === \"modifiers\" ? styledRow : plainRow` beside tableRow. A fifth section then costs a second view edit, and the \"one entry in SECTIONS plus one builder\" claim the whole change rests on stops being true.",
      "recommendation": "Split the bullet. Keep reference-view.ts's real change (build `remembered` from SECTIONS instead of the three-key literal at :174). Move the D10 revision to the design's rules section and say plainly that no view change is needed: the view already re-opens the selection after every RESET (reference-view.ts:329-334) and fitColumns already resets a pad after styled text, so a builder that passes ANSI in texts[1] draws styled and highlights correctly. State that Rows keeps valueText and only Modifiers omits the strip."
    },
    {
      "id": "CB-02",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Colours lists the running theme's foreground colours', scenario 'No hardcoded copy of pi's colours'; proposal.md — Impact, 'Changed, tests'; live: tests/fake-theme.ts:5-30 and :105-106, tests/reference-content.test.ts:265-279",
      "finding": "The scenario needs a theme that carries a foreground name pi does not define, or lacks one pi defines. Neither fixture the Impact names can supply it. themeFor(mode) constructs a real Theme from the test's own FOREGROUNDS/BACKGROUNDS, and pi's constructor runs withThemeTokenFallbacks and splitThemeColors over THEME_TOKENS, so its `colors` always carries exactly pi's 56 tokens — an extra key is dropped and a missing one is filled. fakeTheme() has no `colors` getter at all (it is a three-method object cast to Theme), so Object.keys(theme.colors) throws a TypeError there. The Impact marks no test file Modify for this, and names only 'uses pi's real Theme via themeFor(mode) ... rather than fakeTheme()'.",
      "rationale": "Implementation Readiness §3 requires every scenario to name a test that proves it. As written, this scenario has no fixture, so the requirement's 'no copy of pi's names' half is unprovable — and a coder who tries it with themeFor will write a test that passes for the wrong reason (it lists 48 of pi's names whatever the builder does).",
      "concrete_case": "A test author writes `inputs` with themeFor(\"truecolor\"), presses m, and asserts Colours omits a name pi does not define. There is no such name: `Object.keys(themeFor(\"truecolor\").colors)` is the 56 pi tokens, so the assertion is vacuous. Switching the helper to fakeTheme() makes the same test throw 'Cannot convert undefined or null to object' at Object.keys(theme.colors).",
      "recommendation": "Mark tests/fake-theme.ts Modify and give fakeTheme a `colors` getter built from its own foregrounds and backgrounds maps (it already takes foregroundOverrides, so an extra name and a missing pi name are both expressible), then say so in the Impact. Use themeFor(mode) for the ordinary Colours rendering case and fakeTheme for the two oracle cases. Also record that the shared helpers inputsOf/inputsFrom (:265-279) hardcode `theme: fakeTheme()`, so changing them changes the theme for every existing builder test — no existing assertion in that file reads ANSI, so the blast radius is safe, but themeFor needs a TerminalColorMode argument those helpers do not have."
    },
    {
      "id": "CB-03",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Modifiers' columns and widths come from fixed facts'; live: reference-view.ts:116-122 (factsOf), reference-lines.ts:17-19 (SectionFacts), AGENTS.md:48",
      "finding": "The requirement says widths MUST depend only on render width and fixed facts — 'written texts, static descriptions, meanings and headers' — never on a live example. The only width fact a plan can read is SectionFacts.widest, which factsOf computes as visibleWidth(line.texts[0]) over the tab's lines. For Modifiers, texts[0] includes the running theme's colour names, which are not in that enumerated list and are not fixed: they are whatever the theme answers. The plan's contract and the requirement disagree about what the first column's width may read.",
      "rationale": "AGENTS.md step 3 tells a coder that a plan reads 'only `shared` columns and `SectionFacts.widest` ... and never reading live values', so the natural implementation reads facts.widest — which for this section is theme-derived. A validator or test author reading 'fixed facts' will instead expect a constant. That is a boundary decision the spec leaves to implementation, against the zero-decision rule, and it decides whether a theme change can move a column.",
      "concrete_case": "The design writes `modifiersPlan` like instrumentsPlan: `Math.min(shared, Math.max(MIN, facts.widest + GAP))`. With a theme whose longest foreground name is customMessageLabel, |customMessageLabel is 19 columns, so the column is 21; the fixed $bar(contextPercent) is 20, so the column is 22. A test asserting the column width from the fixed facts and one asserting it from facts.widest can disagree on any theme that carries a 20-column name.",
      "recommendation": "Pick one and say it in the requirement. The clean choice is a fixed written-text width: $bar(contextPercent) at 20 columns is the widest written text of the whole section, so state the column as its own constant (as Instruments does with INSTRUMENT_MIN) and add 'the theme's foreground colour names' to the fixed-facts list only if the design really wants facts.widest. Also state that the example column is capped like Variables' SHOWS_MAX, which is private to reference-sections.ts today."
    },
    {
      "id": "CB-04",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Colours lists the running theme's foreground colours', first MUST; live: startup.ts:156-172 (theme captured at open), reference-view.ts:294-296, host: node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/theme/theme.d.ts:122",
      "finding": "The requirement says the group MUST 'read the running theme on each frame'. The theme is not live: startup.ts hands createReferenceView the theme pi gave the overlay factory once, at open, and every frame re-reads that same object. Reading it per frame is right; reading 'the running theme' is not what the code does, and the host exports onThemeChange(callback) — so the wording invites the one implementation part 1's D11/D12 and this change's 'no subscription' rule forbid.",
      "rationale": "The distinction decides whether dispose() must unsubscribe and whether a theme switch while the overlay is open repaints. michael-orientation.md §5 settled 3 says 'read from inputs.theme every frame', which is the correct instruction; the spec's words admit the other one, and the host API makes it a two-line change a coder could reasonably make.",
      "concrete_case": "A coder reads 'the running theme on each frame' as 'the theme in force now', adds onThemeChange(() => requestRender()) in createReferenceView, and now the overlay must clear the subscription in dispose() — a change to part 1's D11 ('no timer and no subscription') and to the view's dispose contract, made silently at implementation.",
      "recommendation": "Reword to 'the theme pi handed the overlay, read on each frame' and add one sentence: the section adds no theme subscription and no timer, so a theme change shows on the next frame the overlay draws anyway. That keeps D11/D12 true by construction and keeps the per-frame read that §5 settled 3 requires."
    },
    {
      "id": "CB-05",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md — 'Colours lists the running theme's foreground colours'; proposal.md — Impact (extensions/jefferson/format.ts); live: startup.ts:69-84 (the two numbered pin comments), startup.ts:172 (opened.catch), faults.ts:7-17 (Fault requires a provider scope)",
      "finding": "theme.colors is a host read nothing in extensions/jefferson uses today (no `.colors` match anywhere in the tree), and this change would be its first reader. It has no pin comment, no test that fails on a pi bump, and no stated error behaviour. If the getter is absent or reshaped, Object.keys(theme.colors) throws inside render, which bypasses the only handler on the path: startup.ts:172's opened.catch sees the custom() promise, not a throw from the composite render loop. The fault ledger cannot take it either — Fault requires a provider scope.",
      "rationale": "Implementation Readiness §5 asks a new boundary to state its entry/decision/outcome evidence and explicit error behaviour. The repo already has a convention for host facts it cannot test: the two numbered 're-check it on every pi bump' comments at startup.ts:69-84, number-format.ts's ICU header, and fake-theme.ts's `satisfies` clauses. A third read of pi's theme internals belongs in that list, and the on-call story has to be stated because the alternative (a catch-all) is forbidden by part 2.",
      "concrete_case": "A pi bump renames the colours getter or makes it return only the tokens the theme file set. The user presses m: every frame throws before a line is drawn, the overlay disappears with no notification, no fault reaches the ledger (the ledger dedupes by provider scope and Modifiers has no provider), and nothing in the log says 'theme.colors'. The user's report is 'the overlay closed itself when I pressed m'.",
      "recommendation": "Have the design add the third pin comment beside the two at startup.ts:69-84 (naming the getter, the 56/49 split and the pi version it was checked against) and state the boundary behaviour in one sentence: the Colours group reads the theme each frame with no guard, a theme that answers nothing draws the heading and no rows, and a throw is not caught (part 2's rule). If the design prefers a guard, put it in format.ts beside foregroundCheck — the file that already owns the try/catch — never in the builder."
    },
    {
      "id": "CB-06",
      "severity": "minor",
      "location": "proposal.md — Impact, 'Changed, tests' bullet for tests/jefferson.test.ts; live: tests/jefferson.test.ts:689-690, reference-rows.ts:11",
      "finding": "The Impact names the export pin only for 'the new builder and format.ts export(s)'. A fourth section's own width constants are the third case: the export pin already lists reference-sections.ts as [\"DRAWN_TEXT\", \"GAP\", \"NOT_DRAWN\", \"SECTIONS\"], and the precedent is that a builder imports its width from there (reference-rows.ts imports DRAWN_TEXT). The bar's fixed width and any example cap have exactly two homes — a new export in reference-sections.ts (changing that pin) or a duplicate in the builder (a second home, which AGENTS.md's 'one home' rule forbids).",
      "rationale": "Implementation Readiness §2 requires every file in scope marked with what changes; §1 forbids leaving a placement choice to the coder. Here the choice is invisible in the Impact and lands on a pinned export list that the plan does not mention.",
      "concrete_case": "The design puts `export const BAR_TEXT = 10` in reference-sections.ts beside DRAWN_TEXT so the plan and the builder share it. pnpm test then fails on the export pin, and the failure is not in the change's stated changed expectations, so a coder either 'fixes' the pin without saying so or duplicates the constant into reference-modifiers.ts.",
      "recommendation": "Add reference-sections.ts's export list to the Impact's changed test expectations, and say in the design that the section's width constants live there (following DRAWN_TEXT) so the plan and the builder read one home."
    },
    {
      "id": "CB-07",
      "severity": "minor",
      "location": "proposal.md — 'Settled, and what the design still names' (six open items) and Impact ('the export pin for ... format.ts export(s)'); live: format.ts:65-99, tests/jefferson.test.ts:671-674",
      "finding": "The six open items do not include the shape of the two new format.ts exports, yet the export pin is a stated changed expectation and cannot be written until their names and return types exist. The grouping also needs a kind vocabulary the table does not have: Modifier is `{style} | {mutate} | NumberFilling`, so the read must either derive a kind from the union or declare one, and trap 1's compiler-completeness argument (a Record keyed by kind demands a heading for a new kind) only holds if the read exposes a kind a builder can key a Record on.",
      "rationale": "The zero-decision rule puts public names and data shapes on the plan, not on the coder. Two exports with an unspecified shape are exactly the interface decision the standard says to settle first, and the pin makes the name observable.",
      "concrete_case": "Two coders implement the same design note: one exports `modifierGroups(): ReadonlyArray<{name: string; kind: \"string\" | \"attribute\" | \"number\"}>`, the other exports `modifierNames()` plus `holdsModifier(name): boolean` and derives the kind in the builder with `\"style\" in m`. Both satisfy the proposal's sentence; the export pins differ, and the second leaves the group headings unenforced by the compiler.",
      "recommendation": "Add a seventh open item — the names, return type and kind vocabulary of the format.ts exports — and settle it in the design with the compiler-completeness requirement stated, so the export pin and the 'a modifier added later appears with no edit' scenario both have one answer."
    },
    {
      "id": "CB-08",
      "severity": "minor",
      "location": "proposal.md — 'Settled, and what the design still names', open item 4; live: format.ts:83-93, tests/jefferson.test.ts:1546-1558",
      "finding": "Open item 4 offers a choice (meanings 'in format.ts's table', or held 'where it does not touch the entry'). Only one choice is admissible: a second name-keyed record inside format.ts would still be a second list of the modifier names, which the new requirement forbids ('Shipped source MUST hold no second list of those modifier names'), even though it would slip past the existing pin, which checks files rather than occurrences within format.ts. The pin that does change has one exact new form, and the plan should state it rather than describe it.",
      "rationale": "Presenting an inadmissible option as open invites the design to pick it, and the pin's new shape is what makes the meaning's home provable. Stating both turns a judgement call into a mechanical edit.",
      "concrete_case": "The design keeps `Modifier` unchanged and adds `const MEANINGS: Record<string, string>` below MODIFIERS in format.ts. Every existing test stays green (the name is still spelled only in format.ts), and the section works — but the requirement's 'no second list' is now false in the one file the requirement points at, and a modifier added to the table draws no meaning with nothing failing.",
      "recommendation": "Say in the design that the meaning is a field of each table entry (so the type demands one per modifier) and write the pin's new expectation out: the string-mutation regex becomes `\\[\"capitalize\", \\{ mutate: upperFirst, meaning: \"...\" \\}\\]`. Note that the number-entry pin (`[\"name\", {`) survives a trailing field unchanged, so only the string-mutation pin moves."
    },
    {
      "id": "CB-09",
      "severity": "minor",
      "location": "proposal.md — Impact, 'Docs pass'; live: AGENTS.md:49",
      "finding": "AGENTS.md's 'Adding a reference section' step 4 says 'Pass every provider or configuration string through plainText in format.ts (and strip rendered instrument values with stripTerminalSequences before plainText)'. The Modifiers examples must keep their ANSI to carry the modifier's styling, so they are the first reference content that does not follow that sentence. The docs pass names only 'AGENTS.md's \"v, i, r are taken\"'.",
      "rationale": "Docs are non-blocking, but this is the sentence a coder reads while writing the builder, and it directly contradicts the requirement. Leaving it unamended is how a later reader concludes the styled examples are a bug.",
      "concrete_case": "A coder implementing the example column follows step 4, wraps the resolved text in plainText, and every attribute and colour row draws as plain text — the spec's 'MUST carry the styling that modifier applies' fails while AGENTS.md is satisfied. The reverse mistake is stripping the Rows value into a styled example.",
      "recommendation": "Add to the docs pass: AGENTS.md step 4 gains one clause saying the plainText/strip rule is for provider and configuration strings and for every rendered value except the Modifiers section's own examples, which are the format language's output and keep their styling. Add it to the same bullet as the 'v, i, r are taken' edit."
    }
  ],
  "assumptions": [
    {
      "assumption": "SectionKey is at reference-lines.ts:10, SECTIONS at reference-sections.ts:132, the fourth section's fifth edit site is the `remembered` literal at reference-view.ts:174, and key dispatch plus the menu bar iterate SECTIONS so `m` needs no view change beyond that literal.",
      "status": "verified"
    },
    {
      "assumption": "Configuration (configuration.ts:151-183) carries no locale; the resolved locale is a local at configuration.ts:957 handed only to instrumentBindings at :960, and undefined for a missing, unreadable or rejected file.",
      "status": "verified"
    },
    {
      "assumption": "theme.colors returns all 56 pi tokens for any constructed Theme (the constructor fills optional tokens through withThemeTokenFallbacks), and getFgAnsi throws for a background token, so foregroundCheck filters 56 down to 49 and `dim` is the only modifier shadow.",
      "status": "verified"
    },
    {
      "assumption": "reference-view.ts contains no default-foreground rule: tableRow styles only the selected row and re-opens the selection after every RESET, fitColumns resets a pad after styled text, and the plain-text rule is enforced in the builders (reference-rows.ts valueText, reference-instruments.ts plainText).",
      "status": "verified"
    },
    {
      "assumption": "The overlay's content closure captures the Configuration and the theme at open (startup.ts:156-172), so inputs.configuration.locale and inputs.theme are both available to a builder without a seam change.",
      "status": "verified"
    },
    {
      "assumption": "themeFor(mode) builds a real Theme whose colors carries exactly pi's tokens, and tests/session-harness.ts:189 already opens the overlay with themeFor(\"truecolor\"), so the end-to-end path needs no harness change.",
      "status": "verified"
    },
    {
      "assumption": "tests/fixtures/machine-locale.ts plus configuration.test.ts:3188 (C10) already prove the platform-default locale through a child process, so the Number requirement's default-locale scenario has an existing oracle to reuse.",
      "status": "verified"
    },
    {
      "assumption": "resolveFormat draws no bar without options.bar (format.ts:746-751), the bar's number and fill come from the binding's per-sample pick with DEFAULT_THRESHOLDS via stateAt, and $timed's expiry leaves resolveFormat in `expiries`, which `drawn` drops.",
      "status": "verified"
    },
    {
      "assumption": "The only variable forms in the shipped set are $path's base/absolute/relative (path.ts:38), so no form shadows a modifier or theme colour name in the example formats today.",
      "status": "verified"
    },
    {
      "assumption": "`$bar(contextPercent)` and `$timed(notice, 8)` both parse against a registry holding Jefferson's payload, and an empty registry makes parseFormat throw at format.ts:295.",
      "status": "unverified"
    },
    {
      "assumption": "pi's theme.colors getter has the same shape in the repository's pinned 1.4.0 and in the 1.8.0 Joel runs; I read only the installed 1.4.0 and relied on research-chidi.md for 1.8.0.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "Ran no build, test or validate command: pnpm typecheck, pnpm test and openspec validate reference-modifiers --strict were not executed, so the delta's validation status and the suite's greenness are unverified here.",
    "Ran no pi session and observed no render: the four-section menu bar, the styled examples' look under the selection background, the bar's fill and the clipboard confirmation are unverified beyond code reading and the measurements cited in michael-orientation.md.",
    "Did not read part 1's design.md in full (only its citations here and michael-orientation.md's summaries of D2, D3, D8, D10, D11 and D12), part 2's design.md in full, part 1's and part 2's council reports other than part 2's council-codebase.md, or the 23 archived owner-rulings files.",
    "Did not read the brain note report-commands-as-overlays.md, docs/formats.md's Modifiers/Colours/bar sections, README.md, ARCHITECTURE.md or ADR 0021/0028/0034 at source; AGENTS.md's 'Adding a reference section' is the only documentation I read in full.",
    "Did not check Node 22 versus Node 26 ICU output for any number example, so no locale string is verified to agree across both CI runtimes.",
    "Did not verify pi 1.8.0's theme.js or theme-tokens.js; the Colours facts rest on the installed 1.4.0 plus research-chidi.md's addendum and michael-orientation.md trap 3.",
    "Did not inspect taiknr, the OpenRouter provider, or Joel's ~/.pi/agent/pi-jefferson.json."
  ]
}