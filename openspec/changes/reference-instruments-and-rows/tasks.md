# Tasks

## File Boundary

Implementation files only. Nothing in this list is Markdown documentation: `README.md`,
`docs/instruments.md`, `ARCHITECTURE.md`, `AGENTS.md`, the two ADRs and the `AGENTS.md` convention for
adding a section belong to the docs pass after the implementation gate (design D16, Migration Plan
step 4). Nothing here is a post-merge action; the archive order, the MODIFIED-block diff and the
release belong to Migration Plan steps 5–8.

**Create**

- `extensions/jefferson/placement.ts` — the one rule and its two sentences plus the two completion
  predicates: `placementOutcome`, `unknownSentence`, `pendingSentence`, `stillUnknownName`,
  `stillPendingExtension`, beside `OutcomeFacts = Pick<Configuration, "refusals" |
  "pendingNamespaces" | "definitions">` and `PlacementOutcome`. Pure, no I/O, no sample; its only
  runtime import of Jefferson's is `OWN_EXTENSION` (design D3, Module & File Placement). Task 4.1.
- `extensions/jefferson/reference-variables.ts` — the Variables section's content (`SectionBuilder`),
  moved out of `reference-content.ts` with no behaviour change: `variablesTab` (design D1). Task 6.4.
- `extensions/jefferson/reference-instruments.ts` — the Instruments section's content
  (`SectionBuilder`): `instrumentsTab` (design D8, D14). Task 7.2.
- `extensions/jefferson/reference-rows.ts` — the Rows section's content (`SectionBuilder`): `rowsPage`
  (design D5–D7, D9, D13). Task 8.2.
- `extensions/jefferson/components/reference/reference-sections.ts` — the sections' shapes and their
  own width rules: `SECTIONS` (`"variables"` in task 6.3, `"instruments"` in task 7.1, `"rows"` in
  task 8.1), `GAP` (task 6.3), `DRAWN_TEXT` and `NOT_DRAWN` (task 8.1), with `DRAWN_COLUMNS` and the
  floors private to that file (design D1, D6, D8). Tasks 6.3, 7.1, 8.1.
- `tests/placement.test.ts` — the rule's four outcomes, its order, its two sentences and its two
  predicates, driven through `readThroughSource` from `tests/configuration-source.ts` (design D3).
  Task 4.1.

**Modify**

- `extensions/jefferson/format.ts` — `Parsed` gains the required `written` field, set in
  `parseFormat`'s one return (task 1.1); `plainText` moves in beside `collapse` and is exported
  (task 6.1).
- `extensions/jefferson/components/instruments/instrument-binding.ts` — `BoundState.written`, the
  `DrawnInstrument` interface with `topLevelFormat`, the static `topLevelFormat`, and
  `containProvided` and `BindInstrument` returning `DrawnInstrument` (task 1.2); `drawn` on
  `DrawnInstrument`, the closure-local `resolveAt`, and `containProvided` wrapping `drawn` (task
  1.3).
- `extensions/jefferson/configuration.ts` — each cell's holder object and the `holders` map typed
  `{ current: DrawnInstrument }`, mutable (task 1.2); the read's
  result gains `file`; `path` is already there and is read beside it (task 3.2); `UNREADABLE` and
  `fileStateWarning`, `warning` leaving the result, and `acceptedWarning` keeping its pinned text
  (task 3.3); `Placement` (`Placement.holder` as `{ readonly current: DrawnInstrument } |
  undefined`), `PlacedRow`, `assembled`, and `placements` (task 3.4); `refusals` and `definitions`
  (`Definition` `{ readonly key: string; readonly name: string; readonly format: string }`), with
  `definitionKey` private beside `definitionName` (task 3.6); `PendingNamespace` gains `normalized`
  at both push sites (task 3.7); `acceptedWarning` composes its parts through `placement.ts`'s two
  sentence functions (task 4.2).
- `extensions/jefferson/registration.ts` — one store keyed by full name, `instrumentSets()`,
  `instrumentExtension()`, `writtenName()`, `sourceLabel()` and the private `JEFFERSON_LABEL`
  (tasks 2.1–2.4).
- `extensions/jefferson/components/variables/path.ts` — `homeRelative(path, home)` extracted, with
  `relativeToHome` calling it (task 5.1).
- `extensions/jefferson/reference-content.ts` — Jefferson's tab label leaves for `registration.ts`
  (task 2.3), `plainText` leaves for `format.ts` (task 6.1), and its Variables body moves to
  `reference-variables.ts` as it becomes the seam: `ReferenceInputs`, `SectionBuilder`,
  `Readonly<Record<SectionKey, SectionBuilder>>` and `referenceContent(inputs, section, source)`
  starting with `"variables"` (task 6.4), then gaining `"instruments"` (task 7.2) and `"rows"`
  (task 8.2).
- `extensions/jefferson/components/reference/reference-lines.ts` — the line's `id`, `name`,
  `shownName` and `texts` in place of `variable`, `shows`, `number` and `meaning`; `SectionKey =
  "variables"`, `SectionSpec` (with `readonly letter: KeyId`, importing `type KeyId` from
  `@earendil-works/pi-tui`), `SectionFacts`; required `ReferenceTab.lead: string | undefined` beside
  `sentence`; `source` and `label` becoming `string | undefined` (task 6.2); then `"instruments"`
  added to `SectionKey` (task 7.1) and `"rows"` added to `SectionKey` (task 8.1).
- `extensions/jefferson/components/reference/reference-view.ts` — the content option
  `(section, source)`, the plan read from the open section's entry, line drawing from `texts`, the
  highlight held by `id`, the copy pair and one remembered tab and highlight per section while keeping
  part 1's hints and 6-row budget (task 6.5); (task 7.3) the section-letter dispatch over `SECTIONS`,
  saving and restoring each section's `Remembered` record, resetting the offset and emptying the last
  frame's navigation lists on a switch; the
  `hasSources: false` branch for the `lead` row and Rows' hints literal (task 8.3); the menu bar, the
  `hasSources: true` hints literal without section letters, and the budget's 7 fixed rows (task 9.1).
- `extensions/jefferson/startup.ts` — `fileStateWarning` where the warning is notified today
  (task 3.3); the two completion predicates where the lists are filtered today (task 4.3); the content
  closure capturing `latest` into `ReferenceInputs` (task 6.6); the new command description (task 9.2).
- `tests/configuration-source.ts` — exports `readThroughSource(written, options)` (writing
  `pi-jefferson.json` in a fresh `mkdtempSync` directory, inside `directory` when given, raw for
  strings or `JSON.stringify` otherwise and omitted when `undefined`; running `before` on
  `configurationSource`'s registry; reading through `readConfiguration`; returning `{ configuration,
  registry, reported, expired, path }`), so every file-backed read in `tests/placement.test.ts` and
  `tests/reference-content.test.ts` shares one registry with its joins (task 4.1).
- `tests/instrument.test.ts` — the `drawn` battery (tasks 1.1–1.3) and its one destructured
  `Configuration.warning` read (located by `pnpm typecheck`) changed directly to
  `fileStateWarning(configuration.path, configuration.file)` (task 3.3).
- `tests/configuration.test.ts` — its 152 property reads and 39 destructured `Configuration.warning`
  reads (located by `pnpm typecheck`, alongside the one destructure in `tests/instrument.test.ts` and
  one property read each in `tests/footer-setup.test.ts` and `tests/registration.test.ts`) moved
  through one test-local `withWarning` helper with every literal unchanged (task 3.3); the new
  unreadable pin (task 3.1); the placements, `recallDocument` flag check, refusals, definitions,
  file-state, pending-entry and mixed-warning (`Q7`) assertions (tasks 3.2–3.7); the accepted-file
  warning pins (task 4.2).
- `tests/footer-setup.test.ts` — its one `Configuration.warning` property read (located by
  `pnpm typecheck`) changed directly to `fileStateWarning(configuration.path, configuration.file)`
  (task 3.3).
- `tests/registration.test.ts` — the three registry reads and `sourceLabel` (tasks 2.1–2.4), its one
  `Configuration.warning` property read (located by `pnpm typecheck`) changed directly to
  `fileStateWarning(configuration.path, configuration.file)` (task 3.3), and the A5 / `Still
  unregistered at startup` pins confirmed (task 4.3).
- `tests/reference-content.test.ts` — the path rule's check (task 5.1); the `registryOf` and
  `inputsOf` fixtures, all 25 Variables call sites rewritten and reading `texts` by index,
  `variablesTab` and `E11` for `"variables"` (task 6.4); `inputsFrom` and `instrumentsTab`
  (`E1`–`E4`, OSC 52 on `defaultLabel` and `defaultFormat`, rejected-file and no-file checks, `E11`
  two sections, task 7.2); `rowsPage` (`E5`–`E10`, `spacer` and `nope` extensions, Rows flag line,
  timed-piece no-expiry check, `pomodoro` throw check, C1/`\u001b` path/refusal checks, `E11` three
  sections, task 8.2).
- `tests/reference-view.test.ts` — `S1` Variables (task 6.3); the helper migration (`viewAt`'s
  `content`, `frames`, `probeContent`'s callers and every content helper), `S8`, and part 1's pins
  including `V8`–`V11` and `V25` (task 6.5); `S1` Instruments, `S2`, `S5` (`i`), `S7` with offset
  reset, `readiness-R3-3` (live Instruments tab-strip read), and the tab-cycling check (task
  7.3); `S1` Rows (task 8.1); `S3`, the V11-style fixed-facts
  check, `S5` (`r`) and the `r`+`j`+`c` check, `S6`, and `S7` (`r` first visit and two-identical-names
  walk) (task 8.3); `S4`, `V8` and `V29` on D12's sources literal, `V21`'s and `V22`'s locators, `V25` and `V26`
  (task 9.1).
- `tests/wordmark.test.ts` — its `header()` helper's tab literal gains `lead: undefined`, and every
  assertion is unchanged (task 6.5).
- `tests/jefferson.test.ts` — export pin additions in tasks 2.2 (`writtenName`), 2.3 (`sourceLabel`),
  3.3 (`UNREADABLE`, `fileStateWarning`), 4.1 (`placement.ts`'s five keys), 5.1 (`homeRelative`), 6.1
  (`plainText`), 6.3 (`reference-sections.ts` with `GAP`, `SECTIONS`), 6.4 (`reference-variables.ts`
  with `variablesTab`), 7.2 (`reference-instruments.ts` with `instrumentsTab`), 8.1
  (`reference-sections.ts` growing to `DRAWN_TEXT`, `GAP`, `NOT_DRAWN`, `SECTIONS`), and 8.2
  (`reference-rows.ts` with `rowsPage`); the test-local `rowsColumnOf` helper beside `showsOf`,
  `S10` and `readiness-R2-4` ledger-delivery check (task 8.3); `E6`'s height numbers and the
  no-height count at `:266` (task 9.1); `S9` command
  description (task 9.2); full export pin, `reference-content.ts` / `reference-lines.ts` export
  checks, and `L1` confirmed (task 10.1).

**Delete**

Nothing (design, Module & File Placement: "Deleted: nothing").

**Not touched, and why**

- `tests/session-harness.ts` — the command's definition is already reachable through
  `harness().commands`, which the description's check reads, so the harness gains nothing
  (`redgreen-derek.md`, "Changed expectations").
- `tests/fake-theme.ts` and `tests/lookup.ts` — real-object fixtures this change reuses without edit.
- `package.json` — there is no build step, the one published subpath stays at its source path, and the
  new files pack with `extensions/` whole (design, Migration Plan).
- `extensions/jefferson/components/row/row.ts` — `Cell` keeps `holder` and `align` and gains nothing (design D2).
- Every Markdown file, the delta specs of this change and part 1's change — the docs pass and
  Migration Plan step 2 own them.

## How the checks are named

Each check a task names carries the label `redgreen-derek.md` gave it, with the file Derek measured it
in. Every test this plan adds is titled `redgreen <label> <what it proves>`, for example
`test("redgreen Q6 fileStateWarning is byte-identical to the two warnings the read held", …)`.
Assertions Derek did not letter are titled `redgreen <the finding id they answer> …`. Part 1's
existing tests keep their titles. Note the collision: `tests/configuration.test.ts` already holds
`Q4`, `Q5` and `Q6` titles (`:3280`, `:3292`, `:3823`), so a bare label is never a check's identity.
Every `Verify:` line names each new check by its `redgreen <label>` title. A pin is a check green at
the base as well, and the report's "Pins" section names those. Labels beginning `V`, and the pins of
part 1's `E6`, belong to part 1's tests: Derek's report lists each of them with the state it was in,
under "Pins" or under "Changed expectations". Where a task adds an assertion Derek did not letter
separately, the task says so and gives the scenario it proves. A pin row lists the module's runtime
keys in `Object.keys(module).sort()` order, uppercase first (`tests/jefferson.test.ts:626`).

The base state is measured: `pnpm typecheck` clean and 1119 of 1119 tests at the base, on Node
26.13.1 (`redgreen-derek.md`, "How the spike ran"). The final count is 1119 plus the checks this plan
adds, and is not pinned. Every group below ends with `pnpm typecheck` and `pnpm test` green.

## Scenario Coverage

One row per scenario across the three deltas, grouped by delta spec. Each row names the task and
the check that prove it; part 1's carried scenarios name their existing pins (`V` in
`tests/reference-view.test.ts`, `B` in `tests/reference-content.test.ts`, and `part 1's E1–E12` in
`tests/jefferson.test.ts`).

### reference-overlay

| Requirement | Scenario | Task and check |
|---|---|---|
| A section is chosen by a letter key | Opening on Variables | `6.5` (`V7` pin); `9.1` (`S4`, `V8` on D12's sources literal) |
| A section is chosen by a letter key | Each section's own letter | `7.3` (`S5`'s `i` half); `8.3` (`S5`'s `r` half) |
| A section is chosen by a letter key | A letter no section takes | `6.5` (`V15` pin); `7.3` / `8.3` (`S5`) |
| A section is chosen by a letter key | A letter another key takes | `8.3` (`structural-S5R1-6` assertion: `r`, then `j` and `c` over `1:1` and `1:2`) |
| A section is chosen by a letter key | The letter of the section already open | `7.3` (`S5`'s `i` half); `8.3` (`S5`'s `r` half) |
| A section is chosen by a letter key | The hints at the narrowest whole-art render | `9.1` (`V8` and `V29` on D12's sources literal at 76 columns) |
| A section is chosen by a letter key | The hints in Rows | `8.3` (`S6`: `esc close · j k arrows move · enter copy`) |
| The tab strip is read every frame, and the tab follows its source's name | An extension registers while the overlay is open | `6.5` (`V22` pin, locator updated in `9.1`) |
| The tab strip is read every frame, and the tab follows its source's name | An extension that provides instruments | `7.2` (`E3`); `7.3` (`redgreen readiness-R3-3`) |
| The tab strip is read every frame, and the tab follows its source's name | The selected extension disappears | `6.4` (`B13` pin); `6.5` (`V21` pin) (`V21` locator updated in `9.1`) |
| The highlighted line is marked as pi's select list marks its own | The marker | `6.5` (`V18` pin) |
| The highlighted line is marked as pi's select list marks its own | A tab change | `6.5` (`V16` pin) |
| The highlighted line is marked as pi's select list marks its own | The highlighted line disappears | `6.5` (`V17` pin) |
| The highlighted line is marked as pi's select list marks its own | One name placed twice | `8.3` (walking two lines carrying one name by `id` in `tests/reference-view.test.ts` — D9's risk row) |
| Enter or c copies the highlighted line's name | Copying a variable | `6.5` (`V28` and `V29` pins); `11.1` (Joel's live copy wiring check) |
| Enter or c copies the highlighted line's name | Copying a form | `6.5` (`V28` pin); `11.1` (Joel's live copy wiring check) |
| Enter or c copies the highlighted line's name | Copying an instrument | `7.2` (`E1`, `E3`: `texts[0] === shownName` and `<ext>.<name>`); `6.5` (`S8`) |
| Enter or c copies the highlighted line's name | Copying an instrument Jefferson ships | `7.2` (`E1`: bare shipped `model` in `name` and `texts[0]`); `6.5` (`S8`) |
| Enter or c copies the highlighted line's name | Copying an instrument the file defines | `7.2` (`E2`: bare definition key `pomodoro` in `name` and `texts[0]`); `6.5` (`S8`) |
| Enter or c copies the highlighted line's name | Copying a line of Rows | `8.2` (`E5`: placement's `name` as written); `6.5` (`S8`); `8.3` (`structural-S5R1-6`) |
| Enter or c copies the highlighted line's name | Copying a line of the default row | `8.2` (`E5`'s ten lines with `name === "blank"`); `6.5` (`S8`'s copy of `name`) |
| Enter or c copies the highlighted line's name | A copy that settles with no key after it | `6.5` (`V39` pin) |
| Enter or c copies the highlighted line's name | Any key clears the confirmation | `6.5` (`V29` pin) |
| Enter or c copies the highlighted line's name | Copying a name that carries a control character | `6.5` (`S8`: clipboard `"pom\ndoro"`, hints `copied pom doro`, no newline rendered) |
| The overlay leaves the store's readings alone | The footer's timed piece | `6.6` (`part 1's E8` pin) |
| The overlay leaves the store's readings alone | A timed piece Rows shows | `1.3` (`A1`: `drawn` leaves `expireAt` empty); `8.2` (`readiness-R1-6` timed-piece check in `tests/reference-content.test.ts`: `expired` is `[]`, `model` line shows model text) |
| The values update while the overlay is open | A report while the overlay is open | `6.6` (`part 1's E7` pin for Variables); `8.3` (`S10` for Rows, `readiness-R1-12`) |
| The values update while the overlay is open | No live sample | `6.4` (`B14` pin); `6.6` (`part 1's E12` pin) |
| The columns and their widths come from fixed facts | A value that changes length | `6.5` (`V11` pin) |
| The columns and their widths come from fixed facts | The width where Meaning drops | `6.5` (`V9` and `V10` pins) |
| The columns and their widths come from fixed facts | One column either side of it | `6.5` (`V9` and `V10` pins) |
| The keys and the highlighted line stay in view | The table is taller than the terminal | `9.1` (`part 1's E6` at 24 terminal rows) |
| The keys and the highlighted line stay in view | A short terminal | `9.1` (`V25`'s height table and `part 1's E6`) |
| The keys and the highlighted line stay in view | Moving below the last visible line | `6.5` (`V27` pin) |
| The keys and the highlighted line stay in view | Below the smallest height | `9.1` (`V25` and `part 1's E6` at 4, 3, 2 terminal rows) |
| The wordmark shows only when the rows can hold it | At the art's threshold | `9.1` (`V26` at 21 usable rows and `part 1's E6` at `[23, 21, true]`) |
| The wordmark shows only when the rows can hold it | One row below it | `9.1` (`V26` at 20 usable rows and `part 1's E6` at `[22, 20, false]`) |
| The wordmark shows only when the rows can hold it | A terminal of 24 rows | `9.1` (`part 1's E6` at 24 terminal rows) |
| The wordmark shows only when the rows can hold it | A terminal with no height reported | `9.1` (`V25` at `:666` and `part 1's E6` at `tests/jefferson.test.ts:266`, 9 lines) |
| An extension's tab lists only what it published | An extension that published one variable | `6.4` (`B4` pin); `6.6` (`part 1's E1` pin) |
| An extension's tab lists only what it published | The sentence at the narrowest whole-art render | `6.5` (`V12` pin) |
| An extension's tab lists only what it published | A long extension name | `6.5` (`V12` pin) |
| An extension's tab lists only what it published | Jefferson's own tab | `6.4` (`B13` pin); `6.5` (`V7` pin) |
| An extension's tab lists only what it published | An extension that published no group and no meaning | `6.4` (`B16` pin) |
| An extension's tab lists only what it published | An extension that never registered | `6.4` (`B12` pin) |
| A provider's variable is contained inside the reference | A then getter that throws | `6.4` (`B15` pin) |
| The header shows the sections with their letters | The menu bar's letters | `9.1` (`S4`) |
| The header shows the sections with their letters | Where the menu bar sits | `9.1` (`S4`) |
| The header shows the sections with their letters | Moving the mark | `9.1` (`S4`) |
| Each section remembers its tab and its highlight | Returning to a section | `7.3` (`S7`, `readiness-R5-2`) |
| Each section remembers its tab and its highlight | A first visit to Rows | `8.3` (`S7`: `r` first visit draws `Row 1` at top with first line highlighted) |
| Each Instruments tab is one table per source | Jefferson's tab | `7.2` (`E1`); `7.3` (`S2`) |
| Each Instruments tab is one table per source | A format longer than its column | `7.3` (`S2`: the name column holds the longest name whole), `6.5` (`V4`, `V13`: the one column walk clips with `…` and keeps the column's width, for every section's line) |
| Instruments' tabs are the sources that provided instruments, in order | An extension that provided an instrument | `7.2` (`E3`) |
| Instruments' tabs are the sources that provided instruments, in order | An extension that provided no instrument | `2.2` (`B1`); `7.2` (`E3`) |
| Instruments' tabs are the sources that provided instruments, in order | Cycling the tabs | `7.3` (`redgreen readiness-R1-7 tab and shift+tab cycle Instruments' sources in order`: `i`, `tab` x3, `shift+tab` back) |
| Instruments' tabs are the sources that provided instruments, in order | The two orders told apart | `2.2` (`B2`); `7.2` (`E3`) |
| Instruments' tabs are the sources that provided instruments, in order | A rejected file | `7.2` (`redgreen readiness-R1-7 Instruments on a rejected file lists no definition`: no `jefferson.custom` in `sources`, all open sections return content, confirmed across all three in `8.2`) |
| Instruments' tabs are the sources that provided instruments, in order | No file at all | `7.2` (`redgreen readiness-R1-7 Instruments with no file opens on Jefferson's tab`: `sources[0]` is Jefferson's, no `jefferson.custom`) |
| The file's own tab lists the file's own definitions | A file that defines an instrument | `3.6` (`Q4`); `7.2` (`E2`) |
| The file's own tab is held by a key no registration can take | An extension named like the file tab's label | `7.2` (`E4`) |
| Rows lists each footer row and the instruments it places | Rows' page | `8.2` (`E5`) |
| Rows lists each footer row and the instruments it places | The tab keys in Rows | `8.3` (`S6`) |
| Rows lists each footer row and the instruments it places | The name the row wrote | `8.2` (`E5`); `6.5` (`S8`); `8.3` (`structural-S5R1-6`) |
| Rows lists each footer row and the instruments it places | The default row's lines | `3.4` (`Q2`); `8.2` (`E5`) |
| Rows states where the footer comes from, once | No file | `3.2` (`Q5`); `5.1` (`C1`); `8.2` (`E9`) |
| Rows states where the footer comes from, once | A malformed file | `3.1` (unreadable pin); `3.2` (`Q5`); `3.3` (`Q6`); `8.2` (`E9`) |
| Rows states where the footer comes from, once | A rejected file | `3.2` (`Q5`); `3.3` (`Q6`); `8.2` (`E9`) |
| Rows states where the footer comes from, once | An accepted file that places no rows | `3.2` (`Q5`); `8.2` (`E9`) |
| Rows states where the footer comes from, once | The statement at 76 columns | `8.3` (`S6`, confirmed under menu bar in `9.1`) |
| Rows states where the footer comes from, once | Each state's own words | `8.2` (`E9`); `8.3` (`S6`); `9.1` (`V25`: the row beneath the tab strip is drawn blank when `sentence` is `undefined`, because the layout is built from the usable rows alone, `reference-view.ts:276`) |
| A Rows line carries the format in force | A threshold's format in force | `1.3` (`A2`); `3.5` (`A2b`); `8.2` (`E8`) |
| A Rows line carries the format in force | A flag's active text in force | `3.5` (`codebase-CB-1` real-read `recallDocument` flag check beside `A2b`); `8.2` (`codebase-CB-1` Rows flag line in `E8`) |
| A Rows line carries the format in force | No live sample | `1.2` (`A3`); `8.2` (`E8`) |
| A Rows line carries the format in force | A line the footer does not draw | `8.2` (`E6`, `E8`) |
| Rows' columns and their widths come from its fixed facts | A value that changes length | `8.3` (`structural-S5R1-1` V11-style fixed-facts check, plus `S3`) |
| Rows' columns and their widths come from its fixed facts | A reason that changes | `8.3` (`structural-S5R1-1` V11-style fixed-facts check, plus `S3`) |
| One rule decides what a placement says | The warning and Rows agree | `4.1` (`P2`, `P6`); `3.3` (`Q7`); `4.2` (the accepted-file pins); `4.3` (`A5` & `Still unregistered` pins); `8.2` (`E5`) |
| One rule decides what a placement says | A refusal's own words | `3.6` (`Q3`); `4.1` (`P1`); `8.2` (`E5`) |
| One rule decides what a placement says | A refusal that ends a wait | `4.1` (`P1`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | One of each source | `4.1` (`P2`, `P3`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A name no source holds | `4.1` (`P2`, `P6`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | An instrument whose extension has not registered | `4.1` (`P2`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A format naming an extension that has not registered | `4.1` (`P2`, `P8`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A format naming two extensions that have not registered | `4.1` (`P9`); `8.2` (`E5`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A refusal found at the late join | `3.6` (`Q3`); `4.1` (`P1`); `8.2` (`E5`, `E8`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A refusal found as the read ran | `3.6` (`Q3`); `4.1` (`P1`); `8.2` (`E5`, `E8`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A definition refused on the instrument's own channel | `4.1` (`P1`); `8.2` (`E5`, `E8`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | A refused blank under the default row | `4.1` (`P5`); `8.2` (`E5`, `E8`) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | An instrument that resolves | `4.1` (`P2`); `8.2` (`E5`, `codebase-CB-4` `spacer` check) |
| An instrument in Rows says whose it is, or why it renders the blank instrument | No live sample | `4.1` (`P2`); `8.2` (`E5`, `E6`, `E8`) |
| Rows shows what each placed instrument draws now | An instrument that draws in colour | `1.3` (`A1`); `8.2` (`E7`) |
| Rows shows what each placed instrument draws now | An instrument that draws a bar | `1.3` (`A2`); `8.2` (`E8`); `8.3` (`S3` at 131/120/117) |
| Rows shows what each placed instrument draws now | A value wider than its column | `8.2` (`E8`, and `redgreen readiness-R1-7 a refusal's part carrying a C1 byte draws as a space` for one line); `8.3` (`S3`); `6.5` (`V4`, `V13` for the clip) |
| Rows shows what each placed instrument draws now | A placement drawn with the blank instrument | `8.2` (`codebase-CB-4` `E8` extension: `nope`'s `Draws` text is `DEFAULT_CELL_TEXT` whole, beside its outcome) |
| Rows shows what each placed instrument draws now | An instrument that draws nothing | `8.2` (`codebase-CB-4` `E5` extension: `spacer` `Draws` is `""`, `From` `Jefferson ships it`, not `not drawn`) |
| An instrument past the tenth is listed and marked as not drawn | A row of eleven instruments | `3.4` (`Q1`); `4.1` (`readiness-R1-4` eleven-instrument P-check); `8.2` (`E6`) |
| An instrument past the tenth is listed and marked as not drawn | A row within the ceiling | `3.4` (`Q1`); `8.2` (`E6`) |
| An instrument past the tenth is listed and marked as not drawn | Rows within the ceiling one by one | `3.4` (`Q1`); `8.2` (`E6`) |
| An instrument past the tenth is listed and marked as not drawn | No live sample | `8.2` (`E6` with no live sample) |
| An instrument past the tenth is listed and marked as not drawn | The eleventh names a provider's variable | `8.2` (`E6`: throwing eleventh marked `not drawn`, no value, no fault recorded) |
| A provided instrument Rows draws is contained | A provider's variable throws | `1.3` (`A4`); `8.2` (`E10`); `8.3` (`readiness-R2-4` in `tests/jefferson.test.ts`: the one warning is read from `session.notified`, which is the real ledger's delivery, not from `reported`) |
| A provided instrument Rows draws is contained | A file's own instrument naming a provider's variable | `8.2` (`redgreen readiness-R1-7 a file's own instrument naming a provider's variable is contained`: `pomodoro` with `$taiknr.saved` throwing) |
| A provider's or the file's text is drawn as plain, single-line text | An OSC 52 sequence in a default label | `7.2` (`structural-S5R1-3` OSC 52 boundary check on `texts[1]`) |
| A provider's or the file's text is drawn as plain, single-line text | A newline in a row's spelling | `8.2` (`E7`) |
| A provider's or the file's text is drawn as plain, single-line text | A rejection reason carrying a C1 sequence | `8.2` (`E7`, `E9`) |
| A provider's or the file's text is drawn as plain, single-line text | A refusal's part and the file's path | `8.2` (`redgreen readiness-R1-7 a refusal's part carrying a C1 byte draws as a space` and `redgreen readiness-R1-7 a path carrying control bytes draws as spaces`: `"taiknr.usage": {"width\u009b": 5}` and path directory carrying `\u001b[31m`) |
| A provider's or the file's text is drawn as plain, single-line text | A declaration's default format | `7.2` (`structural-S5R1-3` OSC 52 boundary check on `texts[2]`) |

### statusline

| Requirement | Scenario | Task and check |
|---|---|---|
| The Shows column is the variable's own text | The recall flag while it is true | `6.6` (`part 1's E3` pin) |
| The Shows column is the variable's own text | No column for the two states | `6.6` (`part 1's E3` pin) |
| The Shows column is the variable's own text | An instrument whose file writes both states | `3.5` (`codebase-CB-1` flag check); `8.2` (`codebase-CB-1` Rows flag line in `E8` with flag true); `6.6` (`part 1's E3` pin) |
| The Shows column is the variable's own text | An unknown value | `6.6` (`part 1's E3` pin) |

### extension-source-layout

| Requirement | Scenario | Task and check |
|---|---|---|
| The reference's content builders sit directly under extensions/jefferson/ | Looking for what builds the reference's rows | `6.4`, `7.2`, `8.2` (seam and three builders under `extensions/jefferson/`); `10.1` (`L1` and export pin confirmed) |
| The reference's content builders sit directly under extensions/jefferson/ | What a file in components/reference/ may import | `10.1` (`L1`: no `format.ts`, `registration.ts` or `configuration.ts` in `components/reference/`) |

Joel's own observation, which no test proves: the menu bar's look in his theme, the art's appearance
from 23 terminal rows and at 22, copying into the real clipboard (`copyToClipboard`), and Rows' values
moving while a turn streams on his machine. Task 11.1.

## 1. The bound instrument's value and format

### 1.1 `Parsed.written` keeps the text a format was written with

- [ ] 1.1 Failing test first: `redgreen A5` in `tests/instrument.test.ts` — `Parsed.written` is the
  text `parseFormat` was handed, before its collapse and trim. Boundary: leading spaces and a trailing
  tab (`  $contextPercent\t`); a threshold that writes only a style keeps the top level's `written`
  while one that writes a format replaces it; and a state the file leaves unwritten, whose parse is
  of the declaration's default, so its `written` is that default's text as handed to `parseFormat`
  (design D4; task 1.2's `redgreen A3` reads the same text as `topLevelFormat`).
  Then set `written` in `parseFormat`'s one return in `extensions/jefferson/format.ts`, as a required
  field. Verify:
  `redgreen A5` in `node --test tests/instrument.test.ts` red at the assertion
  (`undefined !== '  $contextPercent\t'`) then green, and the full suite still green.

### 1.2 The format the top level was written with, and the type route that carries it

- [ ] 1.2 Failing test first: `redgreen A3` in `tests/instrument.test.ts` — `topLevelFormat` is the
  file's text for the top level, read with no sample and no provider call (`read === 0`), and the
  declaration's default where the file writes none. Boundary: a file writing no top-level `format`; a
  threshold writing its own format; a top level that names a provider's variable and must not run it.
  Then in this order:
  1. `BoundState` gains the required `written`, which `bindState` sets from the `Parsed` it binds
     (`format.written`).
  2. `DrawnInstrument extends Instrument` is declared with `readonly topLevelFormat: string` only.
  3. `BoundInstrument extends DrawnInstrument`.
  4. The static `topLevelFormat` is set at bind as `topState.format.written`, beside `topLevelFills`.
  5. `containProvided` returns `DrawnInstrument` and passes `topLevelFormat:
     instrument.topLevelFormat` through as a plain value.
  6. `BindInstrument` returns `DrawnInstrument`.
  7. Each cell's holder object and the read's `holders` map in `configuration.ts` are typed
     `{ current: DrawnInstrument }`, mutable, because the join assigns `holder.current`
     (`configuration.ts:925`) — a type-only change that runs no behaviour; `Placement.holder` is
     typed in 3.4, where `Placement` is declared; `Cell` and `Row` gain no member (design D4, D2).
  Verify: `redgreen A3` green (red at the base is
  `AssertionError: the file's text for the top level — undefined !== '$taiknr.saved'`), and
  `pnpm typecheck` and the full suite (`pnpm test`) green.

### 1.3 `drawn`, one shared resolution with `render`, and the containment around it

- [ ] 1.3 Failing test first: `redgreen A1`, `A2` and `A4` in `tests/instrument.test.ts`. A1: `drawn`
  answers the text `render` answers and hands the store no instant — a showing `$timed(contextPercent,
  10)` piece leaves `expireAt` empty after `drawn` alone and holding `10000` after `render`. A2: the
  format in force is the picked state's `written` — with a top level of `$contextPercent`, then
  `{"activeAt": 80, "format": "$bar(contextPercent) hot"}` and `{"activeAt": 90, "style": {"fg":
  "error"}}`, 95% answers `$contextPercent` and 85% answers `$bar(contextPercent) hot`, and the bar
  draws 30 filled of 36. A4: `containProvided` wraps `drawn` as it wraps `render` — a throwing provider
  variable answers `{ text: "", format: "$taiknr.saved" }` and records `an instrument naming taiknr's
  variables failed to render`. Boundary cases: the absent value keeps the top level's format; a state
  writing no format falls back to the declaration's default; a sample whose choice threw rethrows as
  `render` does. Then `DrawnInstrument` gains `drawn(readings, width, theme): { readonly text:
  string; readonly format: string }`; the binding implements it through `resolveAt` as stated
  below; and `containProvided` wraps it as it wraps `render`, answering `{ text: "", format:
  instrument.topLevelFormat }` when the draw is contained. The
  private resolver's contract, which `design-review.md`'s Stage 4 finding hands to this task:
  `resolveAt(readings, width, theme)` is closure-local beside `atSample` and answers `{ state:
  BoundState; text: string; expiries: readonly number[] }`; its steps, in order, are the per-sample
  pick, a thrown sample's rethrow, the composed pre-resolution, the bar hand-off and `resolveFormat`;
  `render` is `resolveAt` followed by forwarding each expiry to `expireAt` in the order it receives
  them; `drawn` is `resolveAt` with the expiries dropped, answering `{ text, format: state.written }`,
  and forwards no expiry at all (design D4; `design-review.md`, ZO4-1). Verify: `redgreen A1`,
  `redgreen A2` and `redgreen A4` red at the base (`TypeError: bound.drawn is not a function`) then
  green, and `pnpm typecheck` green.
- [ ] 1.4 Group gate: `pnpm typecheck` and `pnpm test` green.

## 2. The registry's listing, name rule and labels

### 2.1 One store, read by full name, answering the extension that registered a declaration

- [ ] 2.1 Failing test first: `redgreen B3` in `tests/registration.test.ts` —
  `instrumentExtension()` answers the registering extension, `undefined` for an unknown name and for a
  provider's name after `clearProvided`, while Jefferson's own stay. Boundary: an unknown name;
  `clearProvided` called; Jefferson's registration, which nothing clears. Then make the registry's one
  store `Map<string, { readonly extension: string; readonly declaration: InstrumentDeclaration }>`,
  with `accept` recording the extension it was called with and `instrument(name)` keeping its
  signature and answering `.declaration` (design D14). Verify: redgreen B3 green, and the existing
  `instrument()` checks still green. Derek measured B3 red as a load failure
  (`configuration.ts does not provide an export named 'fileStateWarning'`), because his spike moved a
  warning assertion before the read changed; here that move is task 3.3, so B3's own red is the missing
  read.

### 2.2 `instrumentSets()` and the one rule for the spelling a row writes

- [ ] 2.2 Failing test first: `redgreen B1` and `B2` in `tests/registration.test.ts`. B1:
  `instrumentSets()` answers Jefferson's set first and each extension's after it, no set for an
  extension with no declaration, and every `spelling` satisfies
  `normalizeName(spelling) === declaration.name`. B2: the order is each extension's **first
  registration**, not its first instrument — `first` registers variables, `second` an instrument, then
  `first` an instrument, and the order is `jefferson, first, second`. Boundary cases: an extension that
  registered `instruments: []`; an extension that registered variables only; a bare shipped name and a
  provided dotted name both round-tripping through `normalizeName`. Then `instrumentSets()`, answering
  `InstrumentSet`s of `{ extension, instruments: [{ spelling, declaration }] }`, and the exported
  `writtenName(full)`, the reverse of `normalizeName` — the part after `jefferson.default.` for a
  shipped name and the name itself otherwise — which the listing's `spelling` and the read's default
  row both use, so no literal `blank` is written anywhere (design D14, D2), and set the
  `registration.ts` row of the export pin in `tests/jefferson.test.ts` to
  `["createRegistry", "isProvidedName", "normalizeName", "writtenName"]`. Verify: `redgreen B1`,
  `redgreen B2` and the export pin green. Derek's own first implementation ordered the listing by where declarations arrived
  and B2 caught it (`actual ['jefferson','second','first']`) — the order this task implements is
  first registration.

### 2.3 Jefferson's label, one home

- [ ] 2.3 Failing test first: `redgreen B4` in `tests/registration.test.ts` — `sourceLabel` answers
  `Jefferson` for Jefferson's own extension and the registered name otherwise. Boundary: `none`. Then `sourceLabel` and
  the private `JEFFERSON_LABEL`, moved unchanged out of `reference-content.ts`, so the Variables and
  the Instruments builders call one home (design D15), and set the `registration.ts` row of the
  export pin in `tests/jefferson.test.ts` to
  `["createRegistry", "isProvidedName", "normalizeName", "sourceLabel", "writtenName"]`. Verify: `redgreen B4` and
  the export pin green.
- [ ] 2.4 Group gate: `pnpm typecheck` and `pnpm test` green.

## 3. The read's facts and the file's state

### 3.1 The unreadable file's words, pinned before anything moves

- [x] 3.1 Failing test first, and green at once because it pins today's behaviour: the new pin
  design D2 requires, written rather than moved — through `readConfiguration` on a file holding `{`,
  the warning's words are the unreadable phrase `could not be read or parsed` and no parser message
  is kept.
  Boundary: a file holding `{`; a file that cannot be read. This is `redgreen`'s Q6 subject, written
  before `UNREADABLE` exists; verify it green now and again green after 3.3 through
  `fileStateWarning(path, { kind: "unreadable" })`.

### 3.2 The read's result carries the file's state

- [x] 3.2 Failing test first: `redgreen Q5` in `tests/configuration.test.ts` — the five states are
  `none`, `unreadable`, `rejected` with its reason verbatim, `accepted rows: true` and
  `accepted rows: false`, each read from `file`. Boundary: a malformed file; a file rejected for one
  instrument's settings; an accepted file that places no rows; a file that places rows. Then the
  read's result gains `file: FileState`; `path` is already there and is read beside it, so the reason
  exists once rather than inside a warning string (design D2). Verify: `redgreen Q5` green; the suite
  still green, with `warning` still on the result at this point.

### 3.3 One composer per warning, `warning` leaves the result, and every assertion moves

- [x] 3.3 Failing test first: `redgreen Q6` and `Q7` in `tests/configuration.test.ts`. Q6:
  `fileStateWarning` (`fileStateWarning(path: string, file: FileState): string | undefined`, design
  D2) is byte-identical to the two warnings the read held for `unreadable` and `rejected`, answers
  `undefined` for `none` and `accepted`, and `UNREADABLE` is `could not be read or parsed`. Q7: a
  warning naming an unknown instrument and a waiting one keeps its one envelope and order —
  `pi-jefferson: <path> row 2: "brnach" is not a known instrument; "model" names taiknr, which has not
  registered`. Boundary: `none` and `accepted` (with and without rows) both answering `undefined`, an
  unreadable file, a rejected file with its reason, and an accepted file with both parts. Then export
  `UNREADABLE` and
  `fileStateWarning(path, file)` beside `acceptedWarning`, remove `warning` from `Configuration`, and
  call `fileStateWarning` in `startup.ts` where the warning is notified today, and set the
  `configuration.ts` row of the export pin in `tests/jefferson.test.ts` to
  `["DEFAULT_CELLS", "MAX_CELLS", "UNREADABLE", "acceptedWarning", "configurationPaths", "fileStateWarning", "readConfiguration"]`.
  Once `warning` leaves `Configuration`, use `pnpm typecheck` (`tsconfig.json` includes `tests/**/*.ts`)
  as the exact locator to catch every remaining read — measured as 152 property reads and 40
  single-line destructures in `tests/configuration.test.ts` and `tests/instrument.test.ts` (39
  destructures in `tests/configuration.test.ts` and 1 in `tests/instrument.test.ts`), plus one
  property read each in `tests/footer-setup.test.ts` and `tests/registration.test.ts`. In
  `tests/configuration.test.ts`, move every read through one test-local `withWarning` helper calling
  `fileStateWarning(configuration.path, configuration.file)`, holding the whole read first for each
  destructured read (`const read = readDocument(…); const { rows } = read; const warning =
  withWarning(read);`); the three other files (`tests/instrument.test.ts`,
  `tests/footer-setup.test.ts` and `tests/registration.test.ts`) call
  `fileStateWarning(configuration.path, configuration.file)` directly at their one site each, and
  every literal stays byte-identical (design D2). The accepted file's warning keeps its text, order,
  prefixes and multiplicity, which the existing accepted-file pins hold. Verify: `redgreen Q6`,
  `redgreen Q7`, the accepted-file warning pins unchanged, the moved assertions (with literals
  byte-identical), and the export pin green, with `pnpm typecheck` reporting zero remaining
  `.warning` reads.

### 3.4 Each placement's static facts, with the very holder its row's cell holds

- [x] 3.4 Failing test first: `redgreen Q1` and `Q2` in `tests/configuration.test.ts`. Q1: a file whose
  rows hold 6, 6 and 11 instruments gives `rows[].cells.length` of `[6, 6, 10]`, every placement of
  rows 1 and 2 and the first ten of row 3 holds **the very** `rows[r].cells[p].holder` object, and the
  eleventh of row 3 holds none. Q2: the no-file read's ten placements are written `blank`, hold their
  cells' holders, and carry `FALLBACK.name` as their full name. Boundary cases: a row of eleven; two
  rows of six (nothing marked not drawn); for no file, a file holding `{`, a rejected file and an
  accepted file placing no `rows`, each of the ten placements' `holder` is `assert.equal` to
  `rows[0].cells[n].holder`, the object and not its `current`, as Q1 asserts for the document path.
  Then declare `Placement` with `{ row, position, written, full, align, holder }`, with
  `holder: { readonly current: DrawnInstrument } | undefined`, required and `undefined` past a
  row's tenth (design D2, D4); `placements: readonly Placement[]` in row order and then the row's
  order, entries past each row's tenth included with no holder; the default row's ten written
  `writtenName(source.fallback.name)` from task 2.2 — no literal `blank` in `configuration.ts`.
  `normalizeRow` and `defaultRow` each answer a module-private `PlacedRow`, `{ readonly row: Row;
  readonly placements: readonly Placement[] }`: each placement's `holder` is the very object pushed
  into its cell, and is `undefined` past its row's tenth; `normalizeDocument` answers its list of
  `PlacedRow` in place of `rows`; one module-private `assembled(placed)` answers `{ rows:
  placed.map(one => one.row), placements: placed.flatMap(one => one.placements) }`, and every return
  of `readConfiguration` spreads it (the no-file, unreadable and rejected returns over
  `[defaultRow(...)]`, and the accepted return over `normalizeDocument`'s list; no return builds
  `rows` or `placements` apart). Derek's spike wrote the default row's
  spelling as one local constant and pinned it against `FALLBACK.name`, and raised the drift as a
  question (his gap 3); design D2 answers it with `writtenName`, which Q2 still pins against
  `FALLBACK.name`. Verify: `redgreen Q1` and `redgreen Q2` green.

### 3.5 The placement's holder is its cell's holder, and a style-only threshold keeps its format

- [x] 3.5 Failing test first: `redgreen A2b` in `tests/configuration.test.ts` — the placement's holder
  **is** its cell's holder object, and a style-only threshold read through `readConfiguration` keeps
  the top level's written format while the threshold at 80 puts `$bar(contextPercent) hot` in force.
  Beside A2b in `tests/configuration.test.ts`, add a binding-level flag check (an assertion Derek did
  not letter, titled `redgreen codebase-CB-1` …): read `recallDocument({ active: "on call", inactive:
  "round over" })`, with taiknr's `recallRunning` read as `B1 a flag that starts and stops`
  (`tests/configuration.test.ts:3562`) does, with a mutable `reported`, `const theme = fakeTheme();`
  declared inside the test, and one read; while `reported` is `true`,
  `configuration.placements[0]?.holder?.current.drawn({ ...seed }, 30, theme).format` is
  `on call`, then set `reported = false` and assert the same expression, again with a fresh
  `{ ...seed }`, is `round over` (the binding's per-sample slot answers a repeated `Readings` object
  from its cache at `instrument-binding.ts:512-514`, so each draw takes a fresh sample, as `B1 a flag
  that starts and stops` at `tests/configuration.test.ts:3562` already does). Red mutation for the flag check: taking
  `written` for `active` and `inactive` from the top state's parse makes the format read
  `$taiknr.recallRunning`. Boundary: a top level of `$contextPercent`; thresholds at 80 and 90, the
  second writing only a style; a flag reported `true` and `false`. Verify: `redgreen A2b` and
  `redgreen codebase-CB-1` (the flag check) green (`redgreen A2b` was measured red at the base as a
  load failure, `no exported member 'UNREADABLE'`, and green with the change).

### 3.6 The refused names' parts and the file's own definitions

- [x] 3.6 Failing test first: `redgreen Q3` and `Q4` in `tests/configuration.test.ts`. Q3: a refused
  name's part is kept under its full name —
  `["taiknr.savings", '"taiknr.savings"\'s format names $taiknr.nope, which taiknr does not provide; it renders blank']`.
  Q4: the definitions in force carry `{ readonly key: string; readonly name: string; readonly format:
  string }` (`definitions[n].format` holding the top-level format **as written**, whitespace and tab
  included, before collapse and trim). Boundary cases: a refusal found at the read and one found at
  the late join; no file, an unreadable and a rejected file, where `refusals` is empty; an accepted
  file placing no rows, where it holds the block's refusals; a definition whose format holds a tab;
  in `Q4`, the file defines `pomodoro` with `$taiknr.x`, and taiknr registers before the read without
  `x`, so `definitions` still holds `{ key: "pomodoro", name: "jefferson.custom.pomodoro", format:
  "$taiknr.x" }` while `refusals` holds `jefferson.custom.pomodoro`.
  Then `refusals: ReadonlyMap<string, string>` written where the read refuses and where the join
  refuses and returned by reference as `pendingNamespaces` already is, and `definitions` of type
  `Definition` (`{ readonly key: string; readonly name: string; readonly format: string }`) with
  `name` exposed, beside the private `definitionKey(name)` that reverses `definitionName` so a bare
  key has one home (design D2, D3). Verify: `redgreen Q3` and `redgreen Q4` green.

### 3.7 A pending entry carries the full name beside its spelling

- [x] 3.7 Failing test first: `redgreen Q8` in `tests/configuration.test.ts` — a pending entry carries
  the placement's full name beside the spelling the warning quotes, where the row wrote
  `jefferson.custom.pomodoro` and the block wrote `pomodoro`. Boundary: a row-only name
  (`model` → `jefferson.default.model`); `none` for a name that is not pending. Then
  `PendingNamespace.normalized` at both push sites, and the five `deepEqual` pins on
  `pendingNamespaces` gain each entry's full name (design D3). Derek showed the design's join-site
  justification for the field does not hold (his gap 2); the field lands because the rule matches every
  per-name fact by `full`, and the row site's spelling can differ — which Q8 pins. Verify:
  `redgreen Q8` green and the five pins green with `normalized` added.
- [x] 3.8 Group gate: `pnpm typecheck` and `pnpm test` green.

## 4. One rule decides a placement's outcome

### 4.1 The rule, its two sentences and its two completion predicates

- [x] 4.1 First add to `tests/configuration-source.ts`: `export function readThroughSource(written:
  unknown, options: { before?: (registry: Registry) => void; directory?: string; theme?: Theme } =
  {}): { configuration: Configuration; registry: Registry; reported: Fault[]; expired: number[]; path:
  string }`. It:
  - writes `pi-jefferson.json` in a fresh `mkdtempSync` directory, inside the `directory`
    subdirectory when one is given;
  - writes the file raw when `written` is a string, as `JSON.stringify(written)` otherwise, and not
    at all when `undefined`;
  - builds `configurationSource({ agentPath, projectPath: <missing>, projectTrusted: false, theme:
    options.theme ?? fakeTheme() })`;
  - runs `before` against that bundle's registry, then reads with `readConfiguration(bundle.source)`;
  - returns the read beside that registry, `reported` and `expired`.
  A registration accepted into the returned registry after the read reaches the read's joins,
  because they are one store. Then failing test first: `tests/placement.test.ts`, created with
  `redgreen P1`–`P9` (9 checks). Every P-check reads through `readThroughSource` from
  `tests/configuration-source.ts`: providers registered before the read go in `before`, later ones are
  accepted into the returned `registry`, `placementOutcome(placement, read.configuration,
  read.registry)` is handed that same registry, and faults are read from `read.reported`.
  P1: pending then refused through a real read and the real join — `"pomodoro" names nope, which has
  not registered`, then `"pomodoro"'s format names $nope.x, which nope does not provide`, the pending
  entry staying. P2: unknown, then pending, then a source — `"taiknr.x" is not a known instrument` →
  `"taiknr.x" names openrouter, which has not registered` → `taiknr provides it`. P3: a definition
  reads `the file defines it`, and the line's `written` is the spelling the row used. P4: one name
  written two ways in one row is two placements, each quoting its own spelling. P5: a refused `blank`
  under the default row makes all ten placements `refused` with
  `"blank"'s format names $taiknr.x, which taiknr does not provide`. P6: the two sentences' own text,
  with a boundary spelling holding a double quote — `unknownSentence('po"m')` is
  `"po\"m" is not a known instrument`, which is `JSON.stringify`'s output.
  P7: `stillUnknownName` and `stillPendingExtension` read the one registry, and a cleared provider
  answers nothing. P8: an instrument whose extension never registers is never refused — pending, with
  nothing reported. P9: two unregistered extensions give both sentences in the read's order, joined
  with `; `, and openrouter's alone once taiknr registers. Add one P-check through a real read (an
  assertion Derek did not letter, titled `redgreen readiness-R1-4` …): a row writes eleven instruments,
  the eleventh `model`, and its placement, which has no holder, gives `{ kind: "source", text:
  "Jefferson ships it" }`, while an eleventh named `nope` gives `"nope" is not a known instrument`.
  Boundary cases: a placement with no holder (past its row's tenth, proven by that P-check); `none`
  for a name that is both defined and provided (a definition wins, which changes no outcome). Then
  `extensions/jefferson/placement.ts`, exporting the one pure function (`placementOutcome` with
  `OutcomeFacts = Pick<Configuration, "refusals" | "pendingNamespaces" | "definitions">`), the two
  sentence functions (`unknownSentence(written: string): string` and `pendingSentence(written:
  string, extension: string): string`, each quoting `written` with `JSON.stringify(written)` as
  `acceptedWarning` does today) and the two predicates (`stillUnknownName(full: string, registry:
  Registry): boolean` and `stillPendingExtension(extension: string, registry: Registry): boolean`),
  matching every per-name fact by the placement's `full` name and checking refused, then pending,
  then unknown, then whose it is; branch 4 compares against `OWN_EXTENSION` at runtime; no name is
  split at its dot (design D3); and add a new `placement.ts` row
  `["pendingSentence", "placementOutcome", "stillPendingExtension", "stillUnknownName", "unknownSentence"]`
  to the export pin in `tests/jefferson.test.ts`.
  Verify: the file fails to load at first (`Cannot find module .../placement.ts`), then `redgreen
  P1`–`redgreen P9`, `redgreen readiness-R1-4` (the eleventh-placement P-check) and the export pin
  are all green.

### 4.2 `acceptedWarning` composes its parts through the rule's two sentences

- [x] 4.2 Pin (already green on the read's existing accepted-file warning tests,
  `tests/configuration.test.ts:260–404`, and `redgreen Q7` from task 3.3, which is the mixed
  unknown-and-pending pin — because the warning's text does not change): the envelope
  `pi-jefferson: <path> `, every still-unknown part before every still-pending part joined with `; `,
  `row N: ` on an unknown part and none on a pending part, an unknown name once per row it is written
  in, and a pending namespace once per spelling and extension. Boundary: unknown parts only (the pins
  at `tests/configuration.test.ts:260-404`), pending parts only (`:2576`, `:2745`), both (`redgreen
  Q7`), and a spelling holding a double quote (`redgreen P6`). The once-per-row, first-spelling
  multiplicity is the read's (`configuration.ts:753-756`), which this task does not change, and it
  stays pinned by `one unknown name twice in one row is reported once` and `one unknown name in two
  rows is reported once for each row`. Then have
  `acceptedWarning` build each part by calling `placement.ts`'s two sentence functions and add the row
  prefix itself, so nothing else composes an accepted file's warning (design D3). Mutation showing the
  pin catches a mistake: change one word of `unknownSentence` in `placement.ts` — both the
  accepted-file warning pins in `tests/configuration.test.ts` and `P6` go red, which shows
  `acceptedWarning` composes its parts through the sentence function. Verify: Q7 and every
  accepted-file warning pin green.

### 4.3 The startup warning filters through the shared predicates

- [x] 4.3 Pin (already green on `tests/registration.test.ts`'s A5 tests at `:784–893`, including 'a
  row name registered after Jefferson's session_start is not warned as unknown' at `:893`, and
  'Still unregistered at startup' at `:3702` for the pending part — because the warning's filter
  text does not change). Then in `startup.ts`, call `stillUnknownName(name.normalized, registry)`
  over `latest.unknownNames` (`startup.ts:86`) and `stillPendingExtension(one.extension, registry)`
  over `latest.pendingNamespaces` (`startup.ts:89`), and hand `acceptedWarning` the lists they
  produce, so `configuration.ts` never
  consults the registry and the warning's filter behaves exactly as it does today (design D3).
  Mutation showing the pin catches a mistake: make `stillUnknownName` answer `true` always, which
  turns A5 at `:893` red. Verify: the A5 and 'Still unregistered at startup' pins and the startup
  warning's pins green.
- [x] 4.4 Group gate: `pnpm typecheck` and `pnpm test` green.

## 5. One spelling for a path under home

### 5.1 `homeRelative`, extracted so Rows and the path variable spell a path one way

- [x] 5.1 Failing test first: `redgreen C1` in `tests/reference-content.test.ts` — `~/x.json`, `~`, a
  path outside home printed as given, a shared prefix (`/a2/x.json`) **not** under `/a`, and an
  undefined home printing the path. Boundary: the shared-prefix case, which a prefix test gets wrong;
  an undefined home; the path equal to home. Then `homeRelative(path, home)` in
  `extensions/jefferson/components/variables/path.ts`, exported, with `relativeToHome` calling it so
  the variable and Rows share one rule (design D13), and set the `components/variables/path.ts` row
  of the export pin in `tests/jefferson.test.ts` to `["homeRelative", "pathVariables"]`. Verify:
  `redgreen C1`, the path variable's own checks and the export pin green (red at the base is
  `path.ts does not provide an export named 'homeRelative'`).
- [x] 5.2 Group gate: `pnpm typecheck` and `pnpm test` green.

## 6. The reference's line shape, record, seam and view, with Variables alone

No behaviour changes in this group. `SectionKey` starts as `"variables"` alone so the types, the
section record, the seam, the Variables builder and the view all compile and leave the suite green
before Instruments (Group 7) and Rows (Group 8) join the union (design D1). Types come before
anything that imports them.

### 6.1 `plainText` moves beside `collapse`

- [x] 6.1 Move part 1's one plain-text helper, unchanged, from `reference-content.ts` into
  `format.ts` beside `collapse` and export it; `reference-content.ts` imports it; and set the
  `format.ts` row of the export pin in `tests/jefferson.test.ts` to
  `["collapse", "composeSelected", "foregroundCheck", "inspectFormats", "numberOf", "parseFormat", "parsePlain", "plainText", "providerNameFault", "resolveFormat", "resolvePlain", "stateFormats", "validateStyle"]`. Red before the
  edit: adding `plainText` to the `format.ts` export-pin row fails `tests/jefferson.test.ts`
  (`format.ts` lacks `plainText`). Behaviour-neutral: the 25 Variables cases in
  `tests/reference-content.test.ts` and part 1's pins pass with their expectations unchanged (a pin,
  `redgreen-derek.md`, "Pins"). Boundary: `none`; the move is behaviour-neutral and part 1's
  plain-text pins hold it. Verify: the export pin, `pnpm typecheck` and `pnpm test` green.

### 6.2 `reference-lines.ts` types, Variables alone

- [x] 6.2 Update `extensions/jefferson/components/reference/reference-lines.ts` before anything
  imports the new shapes: `SectionKey = "variables"` (each later group adds its member);
  `SectionSpec` with `readonly letter: KeyId`, importing `type KeyId` from `@earendil-works/pi-tui`
  as design D1 specifies (so a misspelt letter is a compile error and `matchesKey` accepts it);
  `SectionFacts` holding the widest `visibleWidth(texts[0])`; `ReferenceLine`'s `id`, `name`,
  `shownName` and `texts` in place of `variable`, `shows`, `number` and `meaning`; and
  `ReferenceTab`'s required `readonly lead: string | undefined` beside `sentence` (so omitting
  `lead` fails to compile under `exactOptionalPropertyTypes`), with `source` and `label` becoming
  `string | undefined` (design D1, D9, D13). Red inside this group: dropping the four legacy fields
  breaks unmigrated callers in `pnpm typecheck` until 6.4 and 6.5 complete the migration, and a
  misspelt `letter: "vv"` or omitted `lead` fails `tsc --strict`. Verify: `reference-lines.ts`
  carries zero runtime keys and compiles cleanly for `6.3`–`6.5`.

### 6.3 `reference-sections.ts` with the Variables entry

- [x] 6.3 Failing test first: `redgreen S1` (the `variables` entry) in `tests/reference-view.test.ts`
  — `SECTIONS.variables` has letter `"v"`, label `"variables"`, `hasSources: true`, headers
  `["Variable", "Shows", "Number", "Meaning"]`, and `GAP === 2`; beside adding
  `reference-sections.ts` with `["GAP", "SECTIONS"]` to the export pin in `tests/jefferson.test.ts`.
  Boundary: `none`; the Variables rule's edges are V9 and V10.
  Red inside this group: `Cannot find module .../reference-sections.ts` on S1 and the export pin.
  Then create `extensions/jefferson/components/reference/reference-sections.ts` with `SECTIONS` typed
  `Readonly<Record<SectionKey, SectionSpec>>` holding only `variables`, moving part 1's D2 rule out
  of `reference-view.ts` unchanged — Variables' header floor `Math.max(facts.widest,
  headers[0].length)` included — with `GAP` (2) exported beside it (design D1). Verify: `redgreen S1`'s
  Variables entry and `reference-sections.ts`'s export pin green (full `pnpm typecheck` turns green
  once `6.4` and `6.5` finish migrating callers).

### 6.4 The seam, `reference-variables.ts` and the 25 Variables fixtures

- [x] 6.4 Failing test first: `redgreen E11` for `"variables"` in `tests/reference-content.test.ts`,
  the 25 Variables cases rewritten to the new seam, and `reference-variables.ts` with
  `["variablesTab"]` in the export pin of `tests/jefferson.test.ts`. First build two test-local
  fixtures in `tests/reference-content.test.ts` from real objects:
  `registryOf(...sets: VariableSet[]): Registry` (calls `createRegistry()` and
  `accept(set.extension, set.variables, [])` once per set in order, with Jefferson's set taking
  `SHIPPED.instruments` as its declarations) and `inputsOf(sample, registry, record = () => {}):
  ReferenceInputs` (`{ sample, registry, configuration: readThroughSource(undefined).configuration,
  theme: fakeTheme(), record }`; each call site keeps the `sample` and `record` it passes today.
  Its sets array becomes `registryOf(…)`, and its source moves to `referenceContent`'s third
  argument). Rewrite all 25
  Variables call sites to `referenceContent(inputsOf(…), "variables", source)` (a literal array
  becomes `registryOf(…)`; a real registry from `registered(…)` passes straight through), reading
  `texts` by index instead of four named fields with all expectations unchanged. Boundary: a
  requested source that is gone, where `variablesTab` answers Jefferson's tab (including the empty
  Jefferson tab when nothing has registered). Red inside this group: `Cannot find module
  .../reference-variables.ts` and the old `referenceContent` signature fails the rewritten 25
  Variables cases, `E11` (`"variables"`) and the export pin. Then turn
  `extensions/jefferson/reference-content.ts` into the seam — declaring `ReferenceInputs` (`{
  readonly sample: Readings; readonly registry: Registry; readonly configuration: Configuration;
  readonly theme: Theme; readonly record: (fault: Fault) => void }`), `type SectionBuilder = (inputs:
  ReferenceInputs, source: string | undefined) => ReferenceContent`, `Readonly<Record<SectionKey,
  SectionBuilder>>` (with `"variables"` alone here), and `referenceContent(inputs, section, source)`
  which looks `section` up in that record and calls the builder and answers nothing itself — and
  move the Variables body unchanged into the new `extensions/jefferson/reference-variables.ts` as
  `variablesTab: SectionBuilder` returning Variables' `sources` (non-empty variable sets, Jefferson's
  first) and tab, owning its own fallback to Jefferson's tab (design D1, Module & File Placement). A
  builder imports only types from `reference-content.ts`. Verify: `redgreen E11` (`"variables"`), all
  25 Variables cases (part 1's `B1`–`B16`, `redgreen C1` and the rest) and
  `reference-variables.ts`'s export pin green.

### 6.5 The view reads the record, Variables alone

- [x] 6.5 Failing test first in `tests/reference-view.test.ts`: `redgreen S8` (copying a name that
  carries a control character puts `"pom\ndoro"` on the clipboard, reads `copied pom doro` in hints,
  and renders no newline), and migrate the test helpers to the new signature and line shape —
  in `tests/reference-view.test.ts`, `viewAt`'s `content` becomes `(section: SectionKey, source:
  string | undefined) => ReferenceContent`, and `frames`, `probeContent`'s callers and every content
  helper become `(_section, source) => …` (V24's `asked` records the source and stays `[undefined]`;
  stated changed expectations to the helpers only, with every assertion unchanged; lines built by
  tests move from the four named fields to `id`, `name`, `shownName`, `texts` and `lead: undefined`),
  and in `tests/wordmark.test.ts`, `header()`'s tab literal gains `lead: undefined` with every
  assertion unchanged (W2's header-grid assertions are unaffected because `header()` slices the art's
  rows, which sit above the menu bar 9.1 adds). Red inside this group: `S8` fails on the old view
  (no `shownName` pair / newline in confirmation), and the migrated helpers fail until
  `reference-view.ts` reads the new seam and line shape. Then update
  `extensions/jefferson/components/reference/reference-view.ts`: `content(section, source)`, `plan`
  from `SECTIONS[open]` with `GAP`, lines drawn by walking widths against `SECTIONS[open].headers`
  and `texts`, highlight held by `id`, copy pair `{ name, shownName }` in `startCopy`/`finishCopy`,
  and one `Remembered` record per `SectionKey`; keep part 1's hints literal and part 1's 6-row height
  budget unchanged here (menu bar, letter-less hints and 7-row budget land in Group 9). Pins that
  must stay green and unchanged: `V4`, `V8`, `V9`, `V10`, `V11`, `V13`, `V25`, and part 1's view
  tests (`V4` and `V7`–`V39`, apart from the stated helper and line-field migration), with `V8` and
  `V25` also guarding Variables' header floor (dropping the floor to `0` fails `V8` and `V25`), and
  `V4` and `V13` pinning the shared column walk's clip with `…` for every section's line. Verify:
  `redgreen S8`, `V4` and all `V7`–`V39` pins green.

### 6.6 `startup.ts`'s closure over `ReferenceInputs`

- [x] 6.6 Update `extensions/jefferson/startup.ts`: in the command handler, capture
  `const configuration = latest;` beside `const sample = liveSample;` (`latest` is the read that
  installed the footer, set via `latest = configuration` at `startup.ts:191`, before `liveSample` at
  `:208` and `installFooter` at `:209`), grow the existing refusal to `sample === undefined || configuration === undefined
  || sample().sampledAt === undefined` with the same notify and return, and build the content
  closure `(section, source) => referenceContent({ sample: sample(), registry, configuration, theme,
  record: fault => faults.record(fault) }, section, source)` reading `sample()` once per call and
  never once at open (keep part 1's command description until 9.2). Entry point's error behaviour: a
  throw from `referenceContent` or the view during a frame is not caught (as settled for Jefferson's
  own code); a rejection of the overlay's promise is reported once at warning level by the existing
  `opened.catch`; the command writes no log. Boundary: part 1's existing refusal pins hold the
  `sample === undefined` and `sampledAt === undefined` arms. The `configuration === undefined` operand
  is a type-narrowing guard with no reachable state, because `latest` is assigned at `startup.ts:191`,
  before `liveSample` at `:208`, and `session_shutdown` (`:115-128`) never clears it. No test is
  written for it. Red inside this group: `startup.ts`'s old
  `referenceContent` call fails `pnpm typecheck` against `ReferenceInputs` and breaks `part 1's E1`,
  `E7`, `E8`, `E12` until migrated. Verify: `pnpm typecheck` green and `part 1's E1`–`E12` green
  (with Group 9's height changes still at part 1's 6-row budget here).
- [x] 6.7 Group gate: `pnpm typecheck` and `pnpm test` green, with Variables alone (`V8`, `V9`, `V10`,
  `V11`, `V25`, part 1's view and content tests, `redgreen E11` for `"variables"`, `redgreen S1` for
  `"variables"` and `redgreen S8` green, and `V8`/`V25` guarding Variables' header floor).

## 7. Instruments

### 7.1 `SectionKey` and `SECTIONS.instruments` with D8's rule

- [x] 7.1 Failing test first: `redgreen S1` (`instruments` entry) in `tests/reference-view.test.ts` —
  `letter: "i"`, `label: "instruments"`, `hasSources: true`, `headers: ["Instrument", "Label",
  "Format"]`. Boundary: `none`; D8's edges are `redgreen S2` in 7.3. Red inside this group: `SECTIONS.instruments` is `undefined`. Then add `"instruments"`
  to `SectionKey` in `extensions/jefferson/components/reference/reference-lines.ts`, and add the
  `instruments` entry with D8's three-step width rule to `SECTIONS` in
  `extensions/jefferson/components/reference/reference-sections.ts` (`Record<SectionKey,
  SectionBuilder>` in `reference-content.ts` completes in 7.2 inside this group). D8's arithmetic
  is proven by `redgreen S2` in 7.3, inside this group. S2 stays red until the `i` dispatch lands,
  and it is the check that caught the measured `a ≥ 44` slip, so a wrong gate here fails there before
  7.4. Verify: `redgreen S1` (`instruments`) green.

### 7.2 `reference-instruments.ts` and the `"instruments"` builder-record entry

- [x] 7.2 Failing test first in `tests/reference-content.test.ts` and `tests/jefferson.test.ts`:
  `redgreen E1`–`E4` (E1: Jefferson's tab lists bare shipped names, default label and default format,
  `texts[0] === shownName`, no `lead` and no `sentence`; E2: the file's own tab held by
  `jefferson.custom`, labelled `Configuration`, bare key with blank label and format as written; E3:
  extension tab `<ext>` listing `<ext>.<name>`, no tab for extension with no instrument, and with
  one definition in the file and taiknr registered with one instrument, the section's
  `sources.map(source => source.label)` deep-equals `["Jefferson", "Configuration", "taiknr"]`; E4: an
  extension spelled `Configuration` is a tab of its own beside the file's, neither standing in for
  the other) and `redgreen E11` dispatching two sections (`"variables"` and `"instruments"`). Every
  case that reads a file builds its inputs with a test-local `inputsFrom(read, sample, record = () =>
  {}): ReferenceInputs`, which answers `{ sample, registry: read.registry, configuration:
  read.configuration, theme: fakeTheme(), record }` from one `readThroughSource` result; fault
  assertions read `read.reported`, expiry assertions read `read.expired`, a provider registered
  before the read goes in `before`, and one registered after it is accepted into `read.registry`.
  Include these boundary cases and added checks (assertions Derek did not letter):
  - Extend the OSC 52 boundary check (`redgreen structural-S5R1-3` …) to one provided declaration
    whose `defaultLabel` and `defaultFormat` both carry an OSC 52 sequence
    (`\u001b]52;c;ZXZpbA==\u0007`), asserting that `texts[1]` and `texts[2]` each hold a space where
    each control character was, with no `\u001b` and no `\u0007` left;
  - (`redgreen readiness-R1-7 Instruments on a rejected file lists no definition`) Through a real
    rejected read, the Instruments section's `sources` holds no `jefferson.custom`, and Variables and
    Instruments still return content (confirmed across all three sections once Rows lands in 8.2);
  - (`redgreen readiness-R1-7 Instruments with no file opens on Jefferson's tab`) With no file,
    `sources[0]` is Jefferson's and holds no `jefferson.custom`;
  - An extension that registered `instruments: []`; the three-registration order (`E3` on the tab
    list vs `B2` on the listing);
  - `instrumentsTab(inputsOf(live, registryOf()), undefined)` answers `sources: []` and the empty
    Jefferson tab `{ source: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION), sentence: undefined,
    lead: undefined, lines: [] }`.
  Also add `["extensions/jefferson/reference-instruments.ts", ["instrumentsTab"]]` to the export pin
  in `tests/jefferson.test.ts`. Red inside this group:
  `Cannot find module .../reference-instruments.ts`, E1–E4, E11 (`"instruments"`), the added checks
  and the export pin fail. Then create `extensions/jefferson/reference-instruments.ts` exporting
  `instrumentsTab: SectionBuilder` — returning Instruments' `sources` (Jefferson's own set, the
  one whose `extension` is `OWN_EXTENSION`, which is listed first; then `jefferson.custom` when the
  read holds definitions; then every other set in `instrumentSets()` order, with Jefferson's set never
  listed twice, its lines coming from that Jefferson set, and each tab's label from
  `sourceLabel(set.extension)`; with no Jefferson set, `sources` lists only what exists, and the
  fallback tab is the empty `{ source: OWN_EXTENSION, label: sourceLabel(OWN_EXTENSION), sentence:
  undefined, lead: undefined, lines: [] }`, as Variables' rule answers (`reference-content.ts:52-58`))
  and the requested tab (falling back to Jefferson's when `source` names none of them), reading no
  sample, calling no instrument, and passing every provider or file string through `plainText` (design
  D8, D14) — and register `instruments: instrumentsTab` in `reference-content.ts`'s `Record<SectionKey,
  SectionBuilder>`. Verify: `redgreen E1`–`redgreen E4`, `redgreen structural-S5R1-3` (the extended
  OSC 52 check), `redgreen readiness-R1-7 Instruments on a rejected file lists no definition`,
  `redgreen readiness-R1-7 Instruments with no file opens on Jefferson's tab`, `redgreen E11` (two
  sections) and the export pin green.

### 7.3 Instruments in the view: width table, `i` key, memory with offset reset and tab cycling

- [x] 7.3 Failing test first in `tests/reference-view.test.ts`:
  - `redgreen S2`: Instruments' width table measured row by row off the drawn header (120 →
    `[12,24,78]`, 76 → `[12,24,34]`, 46 → `[12,8,20]`, 45 → `[12,0,27]`, 38 → `[12,0,20]`, and at
    37 only the name; boundary gate `a ≥ 28` for `Label = min(24, a − 20)`, not `a ≥ 44`, where S2
    caught Derek's slip);
  - `redgreen S5`'s `i` half: pressing `i` opens Instruments, pressing `i` again while open changes
    nothing, `I` does nothing;
  - `redgreen S7` with offset reset: moving highlight/tab in Instruments, switching to `v` and back
    to `i` restores Instruments' tab and line; switching section while scrolled resets scroll offset
    to the top; first visit opens on first tab and first selectable line; vanished source/id falls
    back;
  - `redgreen readiness-R3-3 …` (an assertion Derek did not letter, modelled on `V22`): the test's
    content function answers through `frames(tabs, order)` only when `section === "instruments"`,
    and Jefferson alone for any other section (so the check is red until the `i` dispatch lands).
    With `i` pressed and `order` set to `["jefferson"]`, render once; set `order` to `["jefferson",
    "taiknr"]` and render again, asserting that the line carrying the `Jefferson` label also carries
    `taiknr` (that locator keeps working after 9.1 adds the menu bar), and assert that `\t` then
    shows taiknr's tab;
  - Tab-cycling check (an assertion Derek did not letter, titled
    `redgreen readiness-R1-7 tab and shift+tab cycle Instruments' sources in order`, modelled on part
    1's V20–V22): with `i` pressed over content listing Jefferson, `Configuration` and two
    extensions, `tab` pressed three times shows each tab in order and `shift+tab` walks back;
  - Navigation-reset check (an assertion Derek did not letter, titled `redgreen readiness-R5-2` …):
    the content function answers Variables with sources `[jefferson, taiknr]`, and Instruments with
    sources `[jefferson, jefferson.custom, taiknr]`, each with two lines; run `render(76)`, then
    `handleInput("i")`, `handleInput("\t")` and `handleInput("j")` with no render between, then
    `render(76)`, and assert that the frame draws Instruments' Jefferson tab, marked in the tab
    strip, with its first line highlighted (red: without the emptying, `\t` sets the source to
    `taiknr` from Variables' list, and the frame draws taiknr's tab).
  Red inside this group: before `7.1`–`7.2` (or if section switching, scroll-offset reset or emptying
  the navigation lists in `reference-view.ts` is omitted or broken), S2, S5 (`i`), S7,
  `readiness-R3-3`, the tab-cycling check and `readiness-R5-2` fail. Then in
  `extensions/jefferson/components/reference/reference-view.ts`, in `onKey`, after the escape check
  and before the tab check, walk the `SECTIONS` record's keys: for a key whose entry answers
  `matchesKey(data, SECTIONS[key].letter)`, return at once when that key is the open section, with
  no offset reset and no other change; otherwise save the open section's `{ source, highlight }` into
  that section's `Remembered` record, set `open` to the key, restore that section's record, set
  `scroll` to 0 and set `sourceNames` and the selectable-line list to empty (design D10; a section
  never visited has `{ source: undefined, highlight: undefined }`, so the builder answers its first
  source and the existing render rule falls back to the first selectable line at
  `reference-view.ts:282`; an uppercase letter matches no `KeyId` letter and falls through to no
  effect, part 1's D10). Verify: `redgreen S2`, `redgreen S5` (`i`), `redgreen S7` (with offset
  reset), `redgreen readiness-R3-3`,
  `redgreen readiness-R1-7 tab and shift+tab cycle Instruments' sources in order` and
  `redgreen readiness-R5-2` green.
- [x] 7.4 Group gate: `pnpm typecheck` and `pnpm test` green.

## 8. Rows

### 8.1 `SectionKey`, `SECTIONS.rows` with D6's rule, `DRAWN_TEXT` and `NOT_DRAWN`

- [x] 8.1 Failing test first: `redgreen S1` (`rows` entry) in `tests/reference-view.test.ts` —
  `letter: "r"`, `label: "rows"`, `hasSources: false`, `headers: ["Instrument", "From", "Draws",
  "Format"]` — and grow `reference-sections.ts`'s export pin in `tests/jefferson.test.ts` to
  `["DRAWN_TEXT", "GAP", "NOT_DRAWN", "SECTIONS"]`. Boundary: `none`; D6's edges are `redgreen S3` in
  8.3. Red inside this group: `SECTIONS.rows`,
  `DRAWN_TEXT` and `NOT_DRAWN` do not exist. Then add `"rows"` to `SectionKey` in
  `extensions/jefferson/components/reference/reference-lines.ts`, and export `DRAWN_TEXT` (30) and
  `NOT_DRAWN` (`"not drawn"`) beside `SECTIONS.rows` in `reference-sections.ts`, with D6's width rule
  (`DRAWS_FLOOR = visibleWidth(NOT_DRAWN) + GAP`, `FROM_FLOOR`, `FORMAT_FLOOR` and the gates written
  as sums of named constants, and `DRAWN_COLUMNS = DRAWN_TEXT + GAP` private; `Record<SectionKey,
  SectionBuilder>` completes in 8.2 inside this group). D6's arithmetic is proven by `redgreen S3`
  in 8.3, inside this group. S3 stays red until the `r` dispatch and `rowsPage` land, so a wrong
  gate or floor here fails there before 8.4. Verify: `redgreen S1` (`rows`) and
  `reference-sections.ts`'s export pin green.

### 8.2 `reference-rows.ts` and the `"rows"` builder-record entry

- [x] 8.2 Failing test first in `tests/reference-content.test.ts` and `tests/jefferson.test.ts`:
  every case that reads a file builds its inputs with `inputsFrom(read, sample, record = () => {}):
  ReferenceInputs` from one `readThroughSource` result (`tests/configuration-source.ts`); a Rows
  case's `registry` is the registry its read resolved through, never a second one; fault assertions
  read `read.reported`, expiry assertions read `read.expired`, a provider registered before the read
  goes in `before`, and one registered after it is accepted into `read.registry`.
  - `redgreen E5`–`E10` (with `redgreen E9` asserting both `lead` and `sentence` of each of the five
    states exactly as design D13's literals table gives them: no file with `the default row draws`
    beneath; a file read with rows and `sentence` `undefined`; unreadable with `"{"` and
    `the default row draws` beneath; rejected with the reason verbatim beneath; accepted with no rows
    and `sentence` `undefined`), plus `redgreen E11` dispatching all three sections (`"variables"`,
    `"instruments"`, `"rows"`), and confirming `7.2`'s rejected-file check across all three sections;
  - Extensions to `E5` and `E8` (assertions Derek did not letter, titled `redgreen codebase-CB-4` …):
    a row placing `spacer` and an unknown `nope` gives `spacer`'s `Draws` text `""`, `From`
    `Jefferson ships it` and not `not drawn`, and `nope`'s `Draws` text is exactly
    `DEFAULT_CELL_TEXT`, imported from `extensions/jefferson/components/instruments/instrument.ts`
    (78 columns, measured; rendering at `DRAWN_TEXT` shortens only a bar), beside `From` of `"nope"
    is not a known instrument`. The clip to the column is the view's (D5), proven by the 'A value
    wider than its column' row;
  - One line added to `E8` (assertion Derek did not letter, titled `redgreen codebase-CB-1` …): write
    its own document inline through `readThroughSource`, with `instruments: { recallState: { label:
    "Recall:", format: "$taiknr.recallRunning", active: "on call", inactive: "round over" } }` and
    `rows: [[{ instrument: "recallState" }]]`, and in `before` accept taiknr's `recallRunning`
    variable with `isBoolean: () => true` and `booleanValue: () => true` (nothing is imported from
    `tests/configuration.test.ts`); `Format` text is `on call` and one line draws for it;
  - Extend `E8`'s no-live-sample half (assertion Derek did not letter, titled
    `redgreen codebase-CB-R4-1` …): read `readThroughSource({ rows: [[{ instrument: "nope" }]] })`,
    build with `inputsFrom(read, { ...live, sampledAt: undefined })` (using
    `tests/reference-content.test.ts`'s own `live` sample) and
    `referenceContent(inputs, "rows", undefined)`, and assert that the `nope` line's `From` is
    `"nope" is not a known instrument` and both its `Draws` and its `Format` are `""`;
  - Timed-piece check (assertion Derek did not letter, titled `redgreen readiness-R1-6` …): read a
    file through `readThroughSource` that places `model` with format `$timed(model, 5) $model`,
    build inputs with `inputsFrom(read, sample)` at a sample whose `sampledAt` is 1000 and every
    instant 0 (piece showing), build Rows with `referenceContent(inputs, "rows", undefined)`, and
    assert `read.expired` is `[]` and the `model` line's `Draws` text holds the model's text; red
    mutation: replacing `drawn` with `render` in `rowsPage` turns `read.expired` into `[5000]`;
  - Extended `E10` check (assertion Derek did not letter, titled
    `redgreen readiness-R1-7 a file's own instrument naming a provider's variable is contained`): the
    file defines `pomodoro` with `$taiknr.saved`, and taiknr's variable throws; the line draws no
    value and keeps `$taiknr.saved` as its format, every other line draws, and one warning names
    taiknr;
  - Extended `E7` and `E9` checks (assertions Derek did not letter, titled
    `redgreen readiness-R1-7 a refusal's part carrying a C1 byte draws as a space` and
    `redgreen readiness-R1-7 a path carrying control bytes draws as spaces`): (1) taiknr registers
    first, and the file configures `"taiknr.usage": {"width\u009b": 5}` — the line's `From` text
    holds a space where U+009B was, on one line; (2) a file read through `readThroughSource` with
    `directory: "odd\u001b[31mdir"` gives a statement whose first row holds spaces where those control
    bytes were;
  - Other boundary cases: a row within the ceiling and two rows of six; an accepted file placing no
    rows; a file at a sibling of home (`/a` against `/a2/x.json`); a rejected file whose reason
    carries a C1 sequence; no live sample, where no `drawn` is called and an eleventh line still says
    `not drawn`;
  - Add `["extensions/jefferson/reference-rows.ts", ["rowsPage"]]` to the export pin in
    `tests/jefferson.test.ts`.
  Red inside this group: `Cannot find module .../reference-rows.ts`, E5–E10, the added checks, E11
  (`"rows"`) and the export pin fail. Then create `extensions/jefferson/reference-rows.ts` exporting
  `rowsPage: SectionBuilder` — returning `sources: []` and a tab with `source: undefined` and
  `label: undefined`, `Row <N>` headings from one constant, `id` `<row>:<position>`, `name` as
  written, `shownName` via `plainText`, `From` via `placementOutcome` and `plainText`, `Draws` and
  `Format` decided by one gated rule, in this order:
  - **No holder**, past its row's tenth: `Draws` is `NOT_DRAWN` and `Format` is `""`.
  - **Outcome not a source** (`unknown`, `pending` or `refused`): `Format` is `""`. `Draws` is the
    placeholder that `holder.current.drawn(sample, DRAWN_TEXT, theme)` answers (through
    `stripTerminalSequences` -> `plainText`) when there is a live sample (`sampledAt !==
    undefined`), and `""` when there is none.
  - **Outcome is a source:** with a live sample, `drawn(sample, DRAWN_TEXT, theme)` supplies `Draws`
    (through `stripTerminalSequences` -> `plainText`) and `Format` (through `plainText`). With none,
    `Draws` is `""` and `Format` is `plainText(holder.current.topLevelFormat) ?? ""`.
  `drawn` is never called without a live sample, nor for a placement with no holder (design D7).
  Fill the five-state statement in `lead` and `sentence` using `UNREADABLE`,
  `homeRelative(configuration.path, sample.home)` and `plainText` (design D5–D7, D9, D13; no
  mechanism is prescribed for the literals inside `reference-rows.ts`), and
  register `rows: rowsPage` in `reference-content.ts`'s `Record<SectionKey, SectionBuilder>`. Error
  behaviour inherited at the boundary: `containProvided` catches throws inside `drawn` and records
  its existing fault (`<ext>'s variable <v> threw` or `an instrument naming <ext>'s variables failed
  to render`), deduplicated with the footer's record by scope and kind, leaving value `""` and
  format `topLevelFormat`, every other line drawing, and no log written. Derek's gap 1 stands as
  design D5's risk row states it. Verify: `redgreen E5`–`redgreen E10`, all added checks (`redgreen
  codebase-CB-4`, `redgreen codebase-CB-1`, `redgreen codebase-CB-R4-1`, `redgreen readiness-R1-6`,
  `redgreen readiness-R1-7 a file's own instrument naming a provider's variable is contained`,
  `redgreen readiness-R1-7 a refusal's part carrying a C1 byte draws as a space`,
  `redgreen readiness-R1-7 a path carrying control bytes draws as spaces`), `redgreen E11` (three
  sections) and the export pin green.

### 8.3 Rows in the view (`hasSources: false`), fixed-facts check, key checks and `S10`

- [x] 8.3 Failing test first in `tests/reference-view.test.ts` and `tests/jefferson.test.ts`:
  - `redgreen S3`: Rows' 12-row width table for a 17-column longest name (`131 → [19,50,32,24]` down
    to `44 → [19,0,0,0]`, 76 needing all 11 of `Draws`' floor);
  - V11-style fixed-facts check (assertion Derek did not letter, titled `redgreen structural-S5R1-1`
    …): with `r` pressed, measure Rows' plan at a render of 76 twice with S3's own measuring helper —
    once over Rows content carrying short `Draws` and `From` texts, and once with `Draws` 30 columns
    longer and `From` 20 columns longer — and assert the two width lists are `deepEqual`;
  - `redgreen S5`'s `r` half (`r` opens Rows, `r` again changes nothing), plus an `r`+`j`+`c`
    assertion Derek did not letter (titled `redgreen structural-S5R1-6` …): with `r` pressed over Rows
    content holding two lines (`1:1` and `1:2`), `j` moves the highlight from `1:1` to `1:2`, and `c`
    copies `1:2`'s `name` and shows its `shownName` in the confirmation;
  - `redgreen S6`: Rows offers no source key (`esc close · j k arrows move · enter copy`), `tab` and
    `shift+tab` change nothing there, `lead` holds its outcome and path whole, `sentence` holds the
    reason clipped, and neither row carries `accent` or `muted` SGR (menu-bar adjacency confirmed in
    9.1);
  - `redgreen S7` for Rows: Variables scrolled and `r` pressed for the first time draws `Row 1` as
    the body's first line with its first instrument highlighted; returning to `r` restores its
    highlight; walking two lines carrying one name (`1:1` and `1:2` via `j`) moves across both (D9's
    risk row);
  - In `tests/jefferson.test.ts`, add one test-local helper beside `showsOf`, modelled on it:
    `rowsColumnOf(lines: readonly string[], written: string, column: "Draws" | "Format"): string`
    — `header` is `lines.map(inside).find(text => text.includes("Draws"))`; `from` is
    `header.indexOf(column)`; `to` is `header.indexOf("Format")` for `"Draws"` and `undefined` for
    `"Format"` (the last column); the line is the one whose `inside` text, after `trimStart()` and
    with a leading `→ ` removed, starts with `${written} `; and it returns
    `inside(line).slice(from, to).trim()`.
  - `redgreen S10` in `tests/jefferson.test.ts`, modelled on E7 (`tests/jefferson.test.ts:270-298`):
    1. In an `async (t) =>` test, `const agentDir = useTempAgentDir(t);` (from
       `tests/session-harness.ts`), then `writeAgentDocument(agentDir, …)` defines `model` with
       `$taiknr.contextTokens` and places it in row 1.
    2. `pi.start`'s `afterSessionStart` emits taiknr's registration of the number field
       `contextTokens` and an update of 125000.
    3. `session.command()`, then `onlyOverlay(session)`, then `render(120)`, `handleInput("r")` and
       `const before = render(120)` (76 is not used because at 76, `Draws` holds 9 text columns and
       `Format` 10, so both texts clip, D6; at 120, D6 gives `Instrument` 12, `From` 50, `Draws` 32
       and `Format` 20 for a longest name of 5 or 6, and `Model:` is the shipped `model` label, so
       the measured text is `Model: 130000`).
    4. Assert `rowsColumnOf(before, "model", "Draws") === "Model: 125000"`, read
       `session.repaints()`, then emit `jefferson:update` with 130000 and call `const next =
       render(120)`. Assert that `session.repaints()` grew by exactly one, and that
       `rowsColumnOf(next, "model", "Draws") === "Model: 130000"`.
  - One harness check beside `redgreen S10` in `tests/jefferson.test.ts` (an assertion Derek did not
    letter, titled `redgreen readiness-R2-4` …), modelled on `A6 a thenable whose then getter throws
    is contained, provider-first` (`tests/registration.test.ts:1913`):
    1. Setup: `useTempAgentDir(t)` and `writeAgentDocument(agentDir, { instruments: { model: {
       format: "$taiknr.saved" } }, rows: [[{ instrument: "model" }, { instrument: "branch" }]] })`.
       Before `start`, emit taiknr's registration of the string field `saved` with a `saved` variable
       whose `text` returns `{ get then(): never { throw new Error("provider getter"); } }` and
       `instruments: []`. Then `start` with a model.
    2. Draw both: draw the footer with `session.lines(80)`. Then `session.command()`,
       `onlyOverlay(session)`, `render(120)`, `handleInput("r")` and `const lines = render(120)` (76
       is not used because at 76, `Draws` holds 9 text columns and `Format` 10, so both texts clip,
       D6). Then `await new Promise(resolve => setImmediate(resolve))`.
    3. Assert: `session.notified` deep-equals exactly `[{ message: "pi-jefferson: an instrument
       naming taiknr's variables failed to render", type: "warning" }]`;
       `rowsColumnOf(lines, "model", "Draws") === ""`; and
       `rowsColumnOf(lines, "model", "Format") === "$taiknr.saved"`.
    4. Red: until Rows draws through `drawn`, this goes red on the Rows line. A Rows path that
       wrapped `drawn` in a second containment under another scope or kind would deliver two notices.
  Red inside this group: `S6` fails before `reference-view.ts` adds the `hasSources: false` branch,
  and `S3`, `S5` (`r`), `S10` and `readiness-R2-4` fail until `rows` / `rowsPage` / `hasSources:
  false` land. Then update `extensions/jefferson/components/reference/reference-view.ts`: `r` reuses
  task 7.3's `SECTIONS`-record dispatch and adds no key code, while 8.3's production step stays the
  `hasSources: false` branch — draw `content.tab.lead ?? ""` in default foreground in the tab-strip
  slot and draw D12's Rows hints literal `esc close · j k arrows move · enter copy` (design D1, D12,
  D13). `tab` and `shift+tab` need no code in Rows: its builder answers `sources: []`, so
  `selectSource` returns at once (`reference-view.ts:223-224`), and the section switch empties the
  last frame's source names (task 7.3, D10), so a `tab` pressed before Rows' first frame does
  nothing either. `hasSources` keeps exactly its two readers (D1). Verify: `redgreen S3`, `redgreen structural-S5R1-1` (the fixed-facts check), `redgreen S5`
  (`r`), `redgreen structural-S5R1-6` (the `r`+`j`+`c` check), `redgreen S6`, `redgreen S7` (Rows +
  duplicate walk), `redgreen S10` and `redgreen readiness-R2-4` green.
- [x] 8.4 Group gate: `pnpm typecheck` and `pnpm test` green.

## 9. The menu bar, the hints without section letters, the height budget and the description

### 9.1 The menu bar, D12's sources hints literal and the 7-row height budget

- [x] 9.1 Failing tests and stated changed expectations first, in `tests/reference-view.test.ts` and
  `tests/jefferson.test.ts`:
  - `redgreen S4`: the menu bar reads `v variables · i instruments · r rows`, the open section in
    `accent` and the rest in `muted`, sitting under the art and above the tab strip, and the mark
    moves on `i` and `r`;
  - `V8` and `V29` updated to D12's `hasSources: true` hints literal without section letters:
    `esc close · j k arrows move · enter copy · tab sources` (changed expectations);
  - `V21`'s and `V22`'s locators updated because the menu bar's own row now carries the ` · `
    separator. Both find the tab strip by `includes("Jefferson ·")`, as `V19` already does
    (`tests/reference-view.test.ts:522`), which the menu bar cannot match (behaviour unchanged;
    changed expectations);
  - `V25`'s height table updated for 7 fixed furniture rows (title reading "as nine", `:666`
    undefined-or-0 loop drawing 9 lines), `V26`'s art threshold moved from 20 to 21 usable rows, and
    `part 1's E6` pins in `tests/jefferson.test.ts` moved from `[22, 20, true]` / `[21, 19, false]`
    to `[23, 21, true]` / `[22, 20, false]` with the no-height count at `tests/jefferson.test.ts:266`
    moving from 8 lines to 9 (changed expectations; boundaries: 4 usable rows smallest framed, 24
    terminal rows drawing art with 9 body lines, `V3` unmoved).
  Red inside this group: `S4`, `V8`, `V29`, `V21`, `V22`, `V25`, `V26` and `part 1's E6` fail against the
  6-row budget and part 1's hints literal. Then update
  `extensions/jefferson/components/reference/reference-view.ts` to draw the menu bar row from
  `SECTIONS` directly after the edges in budget priority, switch `hasSources: true` hints to
  `esc close · j k arrows move · enter copy · tab sources`, and apply D11's 7-row budget (design
  D1, D11, D12). Verify: `redgreen S4`, `redgreen S6` (under the menu bar), `V8`, `V21`, `V22`, `V25`,
  `V26`, `V29` and `part 1's E6` green.

### 9.2 The command's description

- [x] 9.2 Failing test first: `redgreen S9` in `tests/jefferson.test.ts` — the `/jefferson`
  command's description read through `harness().commands` is
  `Show the footer's variables, instruments and rows, over the transcript` (red at the base as an
  assertion on part 1's description text; design D15). Boundary: `none`. Then update the description in
  `extensions/jefferson/startup.ts`. Verify: `redgreen S9` green.
- [x] 9.3 Group gate: `pnpm typecheck` and `pnpm test` green.

## 10. The final gate

- [ ] 10.1 Confirm the export pin and `L1` in `tests/jefferson.test.ts` (adds no entry of its own):
  confirm the whole export pin assembled across tasks 2.2, 2.3, 3.3, 4.1, 5.1, 6.1, 6.3, 6.4, 7.2,
  8.1 and 8.2 (`placement.ts` with its five keys, `reference-variables.ts` with `variablesTab`,
  `reference-instruments.ts` with `instrumentsTab`, `reference-rows.ts` with `rowsPage`,
  `reference-sections.ts` with `DRAWN_TEXT`, `GAP`, `NOT_DRAWN`, `SECTIONS`, `format.ts` with
  `plainText`, `components/variables/path.ts` with `homeRelative`, `configuration.ts` with
  `UNREADABLE`, `fileStateWarning`, and `registration.ts` with `sourceLabel`, `writtenName`), confirm
  `reference-content.ts` exports `referenceContent` alone, confirm `reference-lines.ts` has no
  runtime key (boundary: a type-only file's runtime key must be absent), and confirm `L1`'s list of
  grouping directories (`["instruments", "reference", "row", "variables", "visuals"]`) is unchanged
  with no directory added and no `components/reference/` file importing `format.ts`,
  `registration.ts` or `configuration.ts` (design, Module & File Placement).
- [ ] 10.2 Final gate: `pnpm typecheck` and every test in `pnpm test` green (1119 base tests plus all
  checks this plan adds, count unpinned), rerun every row of the Scenario Coverage table against the
  finished code, and run `openspec validate reference-instruments-and-rows --strict` green (valid at
  the base and with the change, with three INFO lines saying archive would refuse until part 1
  archives, which is the state design Migration Plan step 3 predicts).

## 11. Joel's live check

- [ ] 11.1 Joel, on branch 1 with all three changes merged, watching one session of the combined
  release (part 1's task 7.3, design Migration Plan step 6): the menu bar and its accent and muted
  words; the art showing from 23 terminal rows and what 22 rows looks like; Rows' statement with no
  configuration file and with a rejected file; Rows' values moving while a turn streams; the file's
  own Instruments tab; a copy and its confirmation; and a page whose eleventh instrument is marked
  as not drawn. This task is his: its writer never ticks it, and the conductor ticks it with his
  observation in his words. Nothing the writer runs comes after it, so this group carries no gate;
  the gate it depends on is 10.2.

## Open items from the spike

Derek's six gaps, and where each stands. None blocks a task above.

1. **The value's second plain-text step cannot be reached through a variable's text today.** Design
   D5's risk row states this; task 8.2 pins the observable and writes no check for that step alone.
2. **The join-site reason for `PendingNamespace.normalized` does not hold.** The field still lands, for
   the row site's spelling; task 3.7 says so.
3. **The default row's spelling had no owner in an earlier reading of D2.** Design D2's changed-files
   text gives it one home, `registration.ts`'s `writtenName`; task 3.4 uses it, and Q2 still pins the
   spelling against `FALLBACK.name`.
4. Measured: the 112-column reason shows whole from a render of 116 (design D13;
   `redgreen-resolve.md`, redgreen-4); deliberately not pinned by a test.
5. Measured: a filling value reads `Context:…` at 76 and is whole at 117 (design D5; redgreen-5);
   deliberately not pinned by a test, the consequence ruling 10 accepted.
6. **The three-registration order is proved at two levels, not end to end.** B2 proves the listing's
   order with a real registry and E3 proves the tab list follows it; no harness drive of the same three
   registrations is required by any scenario.
