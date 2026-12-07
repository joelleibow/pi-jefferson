{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "No data, schema or rollback hazard: nothing is persisted, and reverting the merge restores the three-section overlay. The two MODIFIED blocks carry every scenario of part 2's latest text, and by hand count the letter-key requirement is about 462 characters, under 500. The change is not yet ready to design into zero-decision tasks, for seven reasons. (1) Two scenarios cannot fail without a test-only hook: 'A modifier added to the table' and 'One home for modifier names'. (2) The 'D10 revision' names view code that does not exist. (3) The Colours 'no hardcoded copy' scenario needs a theme that real pi cannot construct. (4) The proposal leaves a mechanism choice open that fixes the exports and tests. (5) Modifier meanings are undecided, and each option either breaks the 'no second list' rule or changes a pin. (6) The boundary cases around missing readings and a rejected file with a valid locale are unstated. (7) The `locale` plumbing and the shared constants have no named home. Before design, the council should settle RD-1 to RD-9 as below. Michael owns the mechanism choice and the meanings; no Joel-only question remains. Build order for tasks.md: `format.ts` table read, then `Configuration.locale`, then the view's `SECTIONS`-built memory with the section entry and builder, then startup description and pins. The last group re-runs every scenario's proof after any formatting pass.",
  "findings": [
    {
      "id": "RD-1",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'Modifiers reads its modifier groups…' scenarios 'A modifier added to the table' and 'One home for modifier names'; tests/jefferson.test.ts:1529-1565",
      "finding": "'A modifier added to the table' cannot be proved. `MODIFIERS` is a private `const` in format.ts, so a test can only add an entry by a test-only hook, which the standard forbids. 'One home for modifier names' is unproven for the eleven number names, because the existing pins do not cover them.",
      "rationale": "The pin at :1529 scans quoted bold/dim/italic/underline/inverse/strikethrough/capitalize/upper/lower only. The number pin at :1541 counts only the literal `[\"name\", {`, because those names are also legitimate Intl values in number-format.ts. A builder holding `[\"group\",\"compact\",…]` of its own passes both pins, so the scenario's claim is checked by no test.",
      "concrete_case": "The Modifiers builder keeps `const NUMBER = [\"group\",\"compact\",\"long\",…]`. `pnpm test` stays green and the 'one home' scenario is violated.",
      "recommendation": "State the proof. (a) A test reads the new `format.ts` export and asserts the builder's lines per kind equal it, in table order, for all 20 names; list order is the table's, not R1's. (b) The builder maps `Record<Kind, heading>` so TypeScript demands a heading for any new kind. (c) Add a pin scoped to the new builder file asserting none of the 20 quoted names appears, since a repo-wide scan would trip on number-format.ts. Reword 'A modifier added…' to name proof (a)+(b) rather than an edit to the table."
    },
    {
      "id": "RD-2",
      "severity": "major",
      "location": "proposal.md Impact bullet for components/reference/reference-view.ts; components/reference/reference-view.ts:174-178 and tableRow; part 1 design D10 last rule",
      "finding": "The proposal says `reference-view.ts` 'revises D10's default-foreground rule for the Modifiers section alone'. That view code does not exist. The view draws each line's `texts` verbatim, and Rows is plain only because its builder strips the escapes. The only real view edit is building `remembered` from `SECTIONS`.",
      "rationale": "As written, the Impact bullet invites the coder to invent a per-section style flag in the view, against part 2 D1's 'no per-section code remains in the view'. `fitColumns` already resets after styled text (non-last columns always end in RESET), and `tableRow` already re-opens the selection after RESET.",
      "concrete_case": "Task: 'make Modifiers draw styled'. The coder adds `SectionSpec.styled` and a branch in `tableRow` to satisfy the sentence. Nothing in the spec needs it.",
      "recommendation": "The design must say: the view change is `remembered` built from `SECTIONS` and nothing else; the Modifiers builder puts styled strings in `texts[1]`, and in `texts[0]` for Colours; `id`, `name` and `shownName` stay unstyled (`shownName` via `plainText`); D10's rule is a builder convention, not view code. Also state that for the highlighted `inverse` example the selection background 'holds' only at the SGR-byte level, since the terminal swaps fg and bg. The test asserts the selection bg code is not closed inside the span, and the visual result goes on Joel's live check."
    },
    {
      "id": "RD-3",
      "severity": "major",
      "location": "proposal.md 'Settled, and what the design still names' item 1; components/instruments/instrument-binding.ts:429-440,515-600; format.ts:643-760",
      "finding": "The example mechanism is left open, and it fixes the exports, the declaration shape, the cache lifetime and what a test can observe. Option (a), `resolveFormat` directly, cannot draw the bar, because `options.bar` comes only from the binding.",
      "rationale": "Option (b) binds through `instrumentBindings(check, lookup, expireAt, new Map(), locale)(declaration)`, which needs a synthetic `InstrumentDeclaration` per row and an `expireAt` argument that `drawn` never calls. `bound` is cached per call, and `check` closes over the theme at bind. pi passes the live theme proxy to `custom()` (interactive-mode.js:2319), so a binder kept across frames would give stale Colours after `/theme`. With no `thresholds`, each bind parses its format once per state, three with the default 70/90 pair. Whether a test can see 'hands the store no expiry' also depends on the choice.",
      "concrete_case": "The coder hoists `instrumentBindings(...)` to module scope for speed. After a theme switch the Colours examples keep the old theme's SGR until the process restarts.",
      "recommendation": "Choose (b) for every row. Build the binder inside each builder call, never at module level. Use one named no-op for `expireAt`, with a comment that `drawn` never calls it. Declarations are `{ name, defaultFormat }` only, with no label and no `fills`. Record the per-frame measurement (about 70 binds). Name the proofs. 'No expiry' is true by construction because the builder is never handed the store, which should be a type-level fact. Bar parity is proved by a differential test: a placed `$bar(contextPercent)` through a real read at the fixed width equals the Visuals example. 'Reads no example' is proved by empty examples when `sample.sampledAt === undefined`, the same predicate `reference-variables.ts` uses."
    },
    {
      "id": "RD-4",
      "severity": "major",
      "location": "specs/…/spec.md 'Colours lists the running theme's foreground colours' scenarios; tests/fake-theme.ts:5-30,76-106; node_modules pi theme.js:44-60,382-392; startup.ts:75-78",
      "finding": "The Colours scenarios cannot be built as written. A real `Theme` rejects an unknown token and fills a missing one. `fakeTheme()` has no `colors`. The 'shipped source is inspected' clause has no test.",
      "rationale": "`new Theme(...)` runs `splitThemeColors`, which reads `THEME_TOKENS[key].slot` and throws on an unknown key. `withThemeTokenFallbacks` fills tokens that have a fallback descriptor, so 'a theme carrying a name pi does not define, or lacking one' is unreachable with `themeFor`. startup.ts:75-78 records that pi's validator makes it unreachable in production too. The 'three-colour theme' scenario (`accent`, `selectedBg`, `dim`) is likewise unconstructible. Nothing proves the list is read each frame rather than once.",
      "concrete_case": "The coder cannot write the 'No hardcoded copy' test with `themeFor`. They either add `colors` to `fakeTheme()` ad hoc, or write a source scan that trips on `\"accent\"` and `\"muted\"` in the view.",
      "recommendation": "Decide the proofs now. (a) Oracle test: for `themeFor(\"truecolor\")`, light and system modes, Colours equals `Object.keys(FOREGROUNDS)` minus the table names (`FOREGROUNDS` is the `satisfies Record<ThemeColor,…>` oracle). (b) Differential test: for every `Object.keys(theme.colors)` key, the builder lists `|name` under Colours exactly when `parseFormat('$model|name')` yields a colour rather than a modifier or throw. This replaces the 'one precedence predicate' claim, so the parser at format.ts:398-399 stays untouched, and it also catches a theme colour that equals a form of the example variable. (c) Give the extra-name and missing-name cases, and a 'theme changes between two frames' scenario, a named double that exposes `colors`, `getFgAnsi` and `fg`. Reword the source-inspection clause to a pin on the builder file only, or drop it."
    },
    {
      "id": "RD-5",
      "severity": "major",
      "location": "proposal.md open item 4; spec 'Modifiers' columns and widths…' and 'Modifiers draws without a live sample'; tests/jefferson.test.ts:1562-1565",
      "finding": "The spec is silent on whether modifier and colour lines carry a meaning. Each option the proposal leaves open has a consequence. Meanings outside `format.ts` are a second list of names. Meanings inside the table change the string-mutation pin. No meaning at all leaves a column of blanks.",
      "rationale": "The pin `\\[\"capitalize\", \\{ mutate: upperFirst \\}\\]` matches the entry exactly, so adding any member turns it red. The 'no second list' requirement forbids a name-keyed record elsewhere. docs/formats.md's Effect cells are sentences with examples (:97-107), so 'one line each' needs drafted words the coder would otherwise invent. The Visuals meanings are the only ones the spec states.",
      "concrete_case": "The coder adds `const MEANINGS = { group: \"…\" }` in the builder. That is a second name list, the scenario fails, and the words are the coder's own.",
      "recommendation": "Settle before design. Give every `Modifier` variant a required `meaning: string` inside the table entry, so the compiler enforces one per name. Update the mutation pin to a prefix match, as a stated changed expectation. The design lists the 20 literals, drafted from docs/formats.md and kept under the meaning column's cap. Colours carry none. Add a requirement with a scenario that every modifier line carries its meaning, or state `none`."
    },
    {
      "id": "RD-6",
      "severity": "major",
      "location": "specs/…/spec.md 'Modifiers draws each live example…', 'Visuals shows a live bar…', 'Number examples use the configuration's locale'; context.ts:12,28; instrument-binding.ts:515-535",
      "finding": "Boundary cases are neither written as scenarios nor marked `none`. They are: a live sample where the example variable has no value, the bar's number undefined versus null, and a rejected file that carries a valid `locale`.",
      "rationale": "With `usage` undefined, `percentDrawn` is never reached and `resolveFormat` returns an empty bar. With `percent` null (after compaction), `reading !== undefined` gives `number` 0 and an empty-track bar is drawn. Those are two different outputs, and the spec's 'draws with the live reading' covers neither. `readConfiguration` binds the default row with no locale for none, unreadable and rejected (configuration.ts:1087 onward), so only the accepted state may carry one. The scenario 'A rejected or absent configuration file' is only discriminating if the rejected file does carry a valid locale.",
      "concrete_case": "The test for 'rejected file' uses a file with no `locale`. It passes even if Modifiers read the raw document's locale.",
      "recommendation": "Add scenarios, or state `none`, for these. (1) Sample present and `contextUsage` undefined gives an empty bar. (2) `percent` null gives a bar drawn at 0, matching the footer. (3) The example variable has no value, so the text is empty and no number modifier applies. (4) A file with `locale: \"de-DE\"` plus a bad instrument is rejected, so the examples use the platform locale. (5) The Number examples differ between en-US and de-DE, proved by a differential test against a placed instrument rather than pinned ICU strings (safe on Node 22 and 26). The brief's scenario 'A configured locale override' already needs the first of these locales."
    },
    {
      "id": "RD-7",
      "severity": "major",
      "location": "proposal.md open item 2; michael-orientation.md trap 16; components/variables/context.ts,cost.ts,tokens.ts",
      "finding": "The example variables for the Number group, and the String and Text attributes groups, are undecided. A context-based number is null or undefined at exactly the moments a user opens the page: a fresh session or just after a compaction.",
      "rationale": "`$contextTokens` has `number` `usage?.tokens`, which is null after a compaction, and its text is `?`. All eleven Number examples then draw empty or unchanged. `$model` is present from the first frame and has no forms, which is why it is the safe choice for the String, Text attributes and Colours groups.",
      "concrete_case": "Joel opens `/jefferson` then `m` right after `/compact`. Every Number row shows `?`, so the page looks broken, although every row is technically correct.",
      "recommendation": "The design names one variable per group and says why. For Number, pick a Jefferson number present from the first frame (a totals-based variable, not a context one), and put its name in the free statement row. Add a scenario showing the empty-example behaviour when that variable is unavailable. Put the choice on Joel's live-check list as the proposal already allows."
    },
    {
      "id": "RD-8",
      "severity": "major",
      "location": "specs/…/spec.md 'Modifiers' columns and widths…' scenarios; components/reference/reference-lines.ts:SectionFacts; reference-sections.ts; tests/jefferson.test.ts:689-690",
      "finding": "The width and column scenarios are unquantified ('when the render width narrows'), so no test can pin them. The constants the plan needs have no stated home or export.",
      "rationale": "`SectionFacts` carries only `widest`, and `plan` runs in `components/reference/`, which cannot import the builder. The example column must hold `shows 8s, then hides` (20 columns) and the bar's fixed width. The `8` is written twice (`$timed(notice, 8)` and `shows 8s`). Part 2 solved this for Rows with `DRAWN_TEXT` and `NOT_DRAWN` exported from reference-sections.ts. The export pin at jefferson.test.ts:689 is a closed list, so every new export is a changed expectation.",
      "concrete_case": "The coder writes `const EXAMPLE_CAP = 22` in the plan and `\"shows 8s, then hides\"` in the builder. A later edit to one leaves the other clipping.",
      "recommendation": "The design states the numbers as a table, as part 2 D6 does, with the render widths where the meaning and example columns drop. It says which constants live in `reference-sections.ts` (bar width, description text, seconds, example cap, floors), their names, and that the builder imports them. The seconds and the description derive from one constant. Add the new exports and the new builder file to the export-pin list in the task."
    },
    {
      "id": "RD-9",
      "severity": "major",
      "location": "extensions/jefferson/configuration.ts:957-960 and the four return sites at ~1073-1140; proposal.md Impact (configuration.ts)",
      "finding": "The `Configuration.locale` plumbing is not specified. `locale` is a local inside `normalizeDocument`, so the function must return it. Four sites in `readConfiguration` build a `Configuration`, and the field's type decides whether the compiler finds them.",
      "rationale": "The sites are none, unreadable, accepted and rejected. Only accepted can hold a locale, and the other three must be `undefined`, so the footer's platform-default rule matches. If the field is optional, a missed site compiles silently. A required `locale: string | undefined` makes the compiler list every site, and tests that build a `Configuration` fail at compile time.",
      "concrete_case": "The coder adds an optional `locale?` and returns it only from the accepted branch. The rejected branch then forgets it, the page falls to the platform default, and nothing notices until a test with a rejected file that holds a valid locale (RD-6) is written.",
      "recommendation": "State in the design: `readonly locale: string | undefined`, required. `normalizeDocument` returns it. The three non-accepted returns set `undefined`. The Modifiers builder is its only reader. Tests: one per file state, plus an accepted file with no `locale` key."
    },
    {
      "id": "RD-10",
      "severity": "minor",
      "location": "proposal.md open item 5; michael-orientation.md trap 4",
      "finding": "The Colours order is 'by name, by code point', but the comparison is not stated. `localeCompare` would depend on ICU, and the repo already pins Node 22 and 26.",
      "rationale": "pi's own key order is unstable across themes, so a sort is required. Default `Array.prototype.sort()` compares UTF-16 code units and is the same in every Node build.",
      "concrete_case": "The coder writes `.sort((a, b) => a.localeCompare(b))`. `mdCode`, `mdCodeBlock` and similar names can order differently on another ICU or locale, and an order assertion goes flaky.",
      "recommendation": "The design names `[...names].sort()`, with no comparator. The test asserts the order against a hand-sorted oracle copy of `FOREGROUNDS`."
    },
    {
      "id": "RD-11",
      "severity": "minor",
      "location": "openspec/changes/reference-modifiers/specs/reference-overlay/spec.md (both MODIFIED blocks); part 2 design Migration Plan steps 2 and 5; reference-view.ts:174",
      "finding": "The stacking mechanics for part 3 are only sketched. I checked the part 2 carry-over by hand: every part 2 scenario of both MODIFIED requirements is present in part 3's text with the wording unchanged except the intended `m` additions. The measure and the archive dry-run still need to be written into part 3's own Migration Plan. The view-memory fix is also part 2's debt, landing in part 3.",
      "rationale": "A MODIFIED block replaces the whole requirement at archive. I counted 'A section is chosen by a letter key' at about 462 characters and 'The header shows…' at about 330. I cannot run `openspec validate --strict`, which is authoritative. If branch 3 is dropped after the part 2 merge, part 2's 'sections are data, four places' claim stays false because the `remembered` literal is only fixed in part 3.",
      "concrete_case": "Joel's live check on branch 1 changes part 2's letter-key text after 667a41f. Part 3's block silently overwrites that fix at archive.",
      "recommendation": "The design's Migration Plan extends part 2's steps 2 and 5 to part 3: carry any later part 1 or part 2 edit into these two blocks in the same commits; diff both blocks against the stacked deltas before archive; run the dry-run order (archive part 1, validate part 2, archive part 2, validate part 3, archive part 3, validate `--specs --strict`). Measure both requirements under 500 with `--strict`. State that the `remembered` fix belongs to part 3 and is the reason the part 2 claim becomes true. Rollback: revert the merge commit; nothing is persisted or published."
    },
    {
      "id": "RD-12",
      "severity": "minor",
      "location": "startup.ts:134; tests/jefferson.test.ts:156-160; proposal.md open item 6",
      "finding": "The `/jefferson` description literal is not written, and the existing test's title says 'names the three sections it shows'.",
      "rationale": "Modifiers are not 'the footer's', so the current literal is false. The test pins the description by name, so both the literal and the test title must change together as a stated changed expectation. The literal is code, so the design must write it, not the coder.",
      "concrete_case": "The coder invents the wording and keeps the old title, which now reads 'three sections' over a four-section assertion.",
      "recommendation": "The design writes the exact literal, for example one that names the four sections rather than 'the footer's', and the task retitles S9 with it. The docs pass owns README's 'three sections'."
    },
    {
      "id": "RD-13",
      "severity": "minor",
      "location": "specs/…/spec.md 'Visuals shows a live bar and a static timed description' 'The timed visual is described, not live'; format.ts:643-780",
      "finding": "'Hands the store no expiry instant' and 'never resolves against the store' are checked by nothing unless the builder can observe an expiry, which it cannot by design.",
      "rationale": "The builder is never handed the store. The `expireAt` the binder takes is a no-op the builder supplies itself, so a test cannot read it. The only observable is that the `$timed` row stays constant while time passes, and that `resolveFormat` is never called on it.",
      "concrete_case": "A test passes with `drawn` called on the timed format, because the no-op swallowed the instant, so the scenario still goes green when the forbidden path is taken.",
      "recommendation": "Rewrite the scenario's THEN to what a test can observe: the row's description, copy text and example column are byte-identical before and after eight seconds pass, with a notice showing. Then assert the builder has no code path that reads `$timed`'s variable, by making the Visuals builder emit the description from constants only. Name that, not the store, as the proof."
    }
  ],
  "assumptions": [
    {
      "assumption": "`theme.colors` exists in every pi release this package can run on (peer range `*`).",
      "status": "verified"
    },
    {
      "assumption": "The `theme` pi passes to `ctx.ui.custom` is the live theme proxy, so reading `.colors` each frame follows `/theme` changes.",
      "status": "verified"
    },
    {
      "assumption": "`remembered` in reference-view.ts is a three-key literal that must change to build from `SECTIONS`; the view's other letter and menu code already iterates `SECTIONS`.",
      "status": "verified"
    },
    {
      "assumption": "`Configuration` has no `locale` field today, and the locale is a local inside `normalizeDocument` handed only to `instrumentBindings`; the three non-accepted returns bind with no locale.",
      "status": "verified"
    },
    {
      "assumption": "`DEFAULT_THRESHOLDS` are 70 and 90, so the spec's 75% and 95% sample points land in `warning` and `error`.",
      "status": "verified"
    },
    {
      "assumption": "A real `Theme` cannot carry an unknown token and fills only tokens that have a fallback descriptor, so the Colours 'unknown or missing name' scenarios need a double.",
      "status": "verified"
    },
    {
      "assumption": "No existing test uses `m` as 'a letter no section takes'. The only unused-letter test uses `x`.",
      "status": "verified"
    },
    {
      "assumption": "The export-pin test is a closed list, so every new export and new file is a changed expectation.",
      "status": "verified"
    },
    {
      "assumption": "The by-hand character counts (about 462, 330, 477, 446) are all under the 500-character limit.",
      "status": "unverified"
    },
    {
      "assumption": "Per-frame cost of about 70 binds with three parses each is negligible against pi's 16 ms render throttle.",
      "status": "unverified"
    },
    {
      "assumption": "Number strings pinned by ICU on Node 22 match Node 26 for the chosen example number and each of the eleven modifiers.",
      "status": "unverified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "I did not run `openspec validate` or `pnpm test`. The 500-character figures are hand counts.",
    "I did not run pi interactively or check the colours' look in Joel's theme, the bar's fill, or `inverse` on the highlighted line. These are for Joel's live check.",
    "I did not measure the per-frame cost of option (b) or the Node 22 ICU strings.",
    "I did not read the 1.8.0 bundle's `Theme`; the `colors` and live-proxy claims were checked against the repo's pinned 1.4.0 source.",
    "I did not read part 1's design from D13 onward, part 2's tasks.md, or the lens reports of parts 1 and 2; I relied on the approved designs and council rulings that record their outcomes.",
    "I read part 2's design to line 1228 of 1251, not the final lines of its Rollback section."
  ]
}