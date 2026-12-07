# Red/green spike: reference-instruments-and-rows

Every check the design and the delta specs imply is red at the base and green with the smallest change
the design specifies, with two exceptions: the checks that were already green at the base are pins and
are listed as pins, and two of the design's claims did not survive contact with the code (see Gaps).

## How the spike ran

- **Base:** `HEAD` of branch `reference-instruments-and-rows` in `/Users/joelleibow/Projects/pi-jefferson`
  — commit `3a0cc31`, "Say what the instruments table keeps in the overlay's design (validate finding 3)".
  The project's own checkout was never changed: it still shows only the change's untracked directory,
  and nothing was committed, staged or pushed there.
- **The copy:** `mktemp -d` → `/tmp/jeff-redgreen.wP9fcW`, the whole tree copied in (`rsync`, without
  `node_modules` or `.git`), `git init` plus one commit of the base tree (`e4c6e7d`) so a red run is
  `git stash push --include-untracked -- extensions/`, and a green run is `git stash pop`.
- **Install:** `pnpm install --prefer-offline` inside the copy only (125 packages reused from the store;
  no link to the project's `node_modules`).
- **Base state, measured:** `pnpm typecheck` clean, `pnpm test` → **1119 tests, 1119 pass, 0 fail**.
- **Final state, measured:** `pnpm typecheck` clean, `pnpm test` → **1168 tests, 1168 pass, 0 fail**
  (48 checks added, one file added: `tests/placement.test.ts`).
- **Red run, measured:** with the change's source reverted and its checks in place, `pnpm test` →
  **568 tests, 552 pass, 16 fail**, plus six files that fail to load because the API they exercise does
  not exist yet. The per-file load failures are quoted with each check below.
- **Model calls:** none. No check needed one, so none was spent.

The work went in stages, each with the suite green at both ends: the bound instrument (A), the registry
(B), the path rule (C), the read's facts and the placement rule (Q, P), then the section record, the
three builders, the seam and the view (E, S).

## Checks

Each check is one `test(...)` in the named file. "Red" is the failure at the base with the change's
source reverted; "green" is the same check passing with the change in place.

### A — what Rows reads off a bound instrument (design D4), `tests/instrument.test.ts`

| Check | What it proves | Red at the base | Green |
|---|---|---|---|
| A1 | `drawn` answers the text `render` answers, and hands the store no instant: a showing `$timed(contextPercent, 10)` piece leaves `expireAt` empty after `drawn` alone and holding `10000` after `render` | `TypeError: bound.drawn is not a function` | pass |
| A2 | the format in force is the picked `BoundState`'s `written`: 95% answers `$contextPercent`, 85% answers `$bar(contextPercent) hot`, and the bar draws 30 filled of 36 | `TypeError: bound.drawn is not a function` | pass |
| A3 | `topLevelFormat` is the file's text for the top level, read with no sample and no provider call (`read === 0`), and the declaration's default where the file writes none | `AssertionError: the file's text for the top level — undefined !== '$taiknr.saved'` | pass |
| A4 | `containProvided` wraps `drawn` as it wraps `render`: a throwing provider variable answers `{ text: "", format: "$taiknr.saved" }` and records `an instrument naming taiknr's variables failed to render` | `TypeError: wrapped.drawn is not a function` | pass |
| A5 | `Parsed.written` is the text `parseFormat` was handed, before its collapse and trim | `AssertionError: undefined !== '  $contextPercent\t'` | pass |

### A2b — the same fact through a real read, `tests/configuration.test.ts`

Red: the file fails to load (`configuration.ts does not provide an export named 'UNREADABLE'`). Green:
pass. It proves the placement's `holder` **is** its cell's holder object, and that a style-only
threshold read through `readConfiguration` keeps the top level's written format while the threshold at
80 puts `$bar(contextPercent) hot` in force.

### B — the registry's three reads of one store (design D14), `tests/registration.test.ts`

Red for all four: the file fails to load (`configuration.ts does not provide an export named
'fileStateWarning'`, which the file's moved warning assertion imports). Green: pass.

| Check | What it proves |
|---|---|
| B1 | `instrumentSets()` answers Jefferson's set first and each extension's after it, no set for an extension with no declaration, and every `spelling` satisfies `normalizeName(spelling) === declaration.name` |
| B2 | the listing's order is each extension's **first registration**, not its first instrument's: `first` registers variables, `second` an instrument, then `first` an instrument, and the order is `jefferson, first, second` |
| B3 | `instrumentExtension()` answers the registering extension, `undefined` for an unknown name and for a provider's name after `clearProvided`, while Jefferson's own stay |
| B4 | `sourceLabel` answers `Jefferson` for Jefferson and the registered name otherwise |

B2 earned its keep: my first implementation ordered the listing by where the declarations arrived, and
B2 failed at the assertion (`actual ['jefferson','second','first']`) before the fix ordered it by
`registered`. That is a design check catching an implementation mistake, not a check bent to fit one.

### C — one spelling of a path under home (design D13), `tests/reference-content.test.ts`

Red: the file fails to load (`path.ts does not provide an export named 'homeRelative'`). Green: pass.
C1 pins `~/x.json`, `~`, a path outside home printed as given, a shared prefix (`/a2/x.json`) **not**
under `/a`, and an undefined home printing the path.

### Q — the read's result carries the facts (design D2), `tests/configuration.test.ts`

Red for all eight: the file fails to load (`no exported member 'UNREADABLE'`). Green: pass.

| Check | What it proves |
|---|---|
| Q1 | a file whose rows hold 6, 6 and 11 instruments gives `rows[].cells.length` of `[6, 6, 10]`; every placement of rows 1 and 2 and the first ten of row 3 hold **the very** `rows[r].cells[p].holder` object (`assert.equal` on the objects), and the eleventh of row 3 holds none |
| Q2 | the no-file read's ten placements are written `blank`, hold their cells' holders, and carry `FALLBACK.name` as their full name |
| Q3 | a refused name's part is kept under its full name: `["taiknr.savings", '"taiknr.savings"\'s format names $taiknr.nope, which taiknr does not provide; it renders blank']` |
| Q4 | the definitions in force carry the bare `key`, the full `name` and the format **as written**, whitespace and tab included |
| Q5 | the five file states: `none`, `unreadable`, `rejected` with its reason verbatim, `accepted rows: true`, `accepted rows: false` |
| Q6 | `fileStateWarning` is byte-identical to the two warnings the read used to hold, and `UNREADABLE` is `could not be read or parsed` |
| Q7 | a warning naming an unknown instrument and a waiting one keeps its one envelope and order: `pi-jefferson: <path> row 2: "brnach" is not a known instrument; "model" names taiknr, which has not registered` |
| Q8 | a pending entry carries the placement's full name beside the spelling the warning quotes, where the row wrote `jefferson.custom.pomodoro` and the block wrote `pomodoro` |

### P — one rule decides what a placement says (design D3), `tests/placement.test.ts` (new file)

Red: the file fails to load (`Cannot find module .../placement.ts`). Green: pass, 9 of 9.

| Check | What it proves |
|---|---|
| P1 | pending, then refused, through a real read and the real join: `"pomodoro" names nope, which has not registered`, then `"pomodoro"'s format names $nope.x, which nope does not provide`, and the pending entry stays |
| P2 | unknown, then pending, then a source: `"taiknr.x" is not a known instrument` → `"taiknr.x" names openrouter, which has not registered` → `taiknr provides it` |
| P3 | a definition reads `the file defines it`, and the line's `written` is `jefferson.custom.pomodoro`, the spelling the row used |
| P4 | one name written two ways in one row is two placements, each quoting its own spelling |
| P5 | a refused `blank` under the default row: all ten placements are `refused` with `"blank"'s format names $taiknr.x, which taiknr does not provide` |
| P6 | the two sentences the rule writes |
| P7 | `stillUnknownName` and `stillPendingExtension` read the one registry, and a cleared provider answers nothing |
| P8 | an instrument whose extension never registers is never refused: pending, with nothing reported |
| P9 | two unregistered extensions give both sentences in the read's order, joined with `; `, and openrouter's alone once taiknr registers |

### E — the Instruments and Rows builders, and the seam, `tests/reference-content.test.ts`

Red: the file fails to load (`path.ts does not provide an export named 'homeRelative'`). Green: pass.

| Check | What it proves |
|---|---|
| E1 | Jefferson's Instruments tab lists each shipped instrument by the bare name a row writes, with its declaration's default label and default format, `texts[0] === shownName`, and no `lead` and no `sentence` |
| E2 | the file's own tab is held by `jefferson.custom`, labelled `Configuration`, and lists the bare key with a blank label and the format as written |
| E3 | an extension's tab carries its registered name and lists `<ext>.<name>`; an extension with no instrument gets no tab |
| E4 | an extension spelled `Configuration` is a tab of its own beside the file's, and neither stands in for the other |
| E5 | Rows is one page: `Row 1`, `Row 2` headings, a line per instrument in the row's order, identities `1:1`, `1:2`, `2:1`, no source and no label; and the default row is ten lines written `blank`, each saying `Jefferson ships it` |
| E6 | a row of eleven marks the eleventh `not drawn` with no format, and calls no instrument: a provider variable that throws on read records no fault |
| E7 | a Rows value is plain: the footer's own draw carries `\u001b` and the line does not; a raw C1 arrives as a space; a name holding a newline keeps one line and the confirmation draws `pom doro` |
| E8 | the format in force on the sample (`$bar(contextPercent) hot`), the top level's with no live sample, and nothing for a line the footer draws with the blank instrument; the value clips inside the column |
| E9 | the statement's five states and the path: `no configuration file · <path>` / `the configuration file · <path>` / `could not be read or parsed · <path>` / `rejected; the default row draws · <path>` with the reason beneath / `no rows; the default row draws · <path>`, and a path under home drawn `~/pi-jefferson.json` |
| E10 | a Rows value whose provider throws is contained: no value, the top level's format, one warning, and the builder adds no fault of its own |
| E11 | the seam builds the section it is asked for |

### S — the section record, the plan tables and the view, `tests/reference-view.test.ts` and `tests/jefferson.test.ts`

Red: `reference-view.test.ts` fails to load (`Cannot find module .../reference-sections.ts`); S9 and S10
fail at their assertions. Green: pass.

| Check | What it proves | Red at the base |
|---|---|---|
| S1 | `SECTIONS` is one record: `v variables` (sources), `i instruments` (sources), `r rows` (none), and each section's three or four headers | load failure |
| S2 | Instruments' width table, measured row by row off the drawn header: 120 → `[12,24,78]`, 76 → `[12,24,34]`, 46 → `[12,8,20]`, 45 → `[12,0,27]`, 38 → `[12,0,20]`, and at 37 only the name shows | load failure |
| S3 | Rows' width table for a 17-column longest name, twelve rows: 131 → `[19,50,32,24]`, 120 → `[19,50,32,13]`, 117 → `[19,50,32,10]`, 108 → `[19,50,23,10]`, 96 → `[19,50,11,10]`, 90 → `[19,44,11,10]`, 76 → `[19,30,11,10]`, 66 → `[19,20,11,10]`, 65 → `[19,29,11,0]`, 62 → `[19,26,11,0]`, 52 → `[19,27,0,0]`, and at 44 only the name shows | load failure |
| S4 | the menu bar reads `v variables · i instruments · r rows`, the open section in the accent and the rest muted, and the mark moves | load failure |
| S5 | `r` and `i` open their sections, the letter of the section already open changes nothing, and an uppercase letter does nothing | load failure |
| S6 | Rows offers no source key (`esc close · j k arrows move · enter copy`), `tab` and `shift+tab` change nothing there, the tab strip draws the `lead` with its outcome and path whole, the row beneath holds the reason clipped, and neither row carries the accent or the muted token | load failure |
| S7 | each section remembers its tab and its line, and a first visit opens on the first line | load failure |
| S8 | copying a name that carries a control character: the clipboard gets `pom\ndoro`, the hints read `copied pom doro`, and no rendered line carries a newline | load failure |
| S9 | the command's description is `Show the footer's variables, instruments and rows, over the transcript` | `AssertionError: - "Show the footer's variables, instruments and rows, over the transcript"` |
| S10 | Rows' value follows a report with no key pressed: one repaint requested, and the next frame draws `130000` | `AssertionError: the value Rows drew` |

S2 and S3 caught one arithmetic slip of mine, which is the design being right and the code being wrong:
D8's label gate is `a ≥ 28` (`Label = min(24, a − 20)`), not `a ≥ 44`. With `LABEL_MIN = 8` beside
`FORMAT_MIN = 20` the table reproduces exactly.

## Pins (green at the base as well)

- **V9 and V10** (`reference-view.test.ts`) — D2's worked column plan and the 69/68/70 boundary — pass
  unchanged through the new seam and the new plan record, which is the design's proof that Variables'
  rule moved with no behaviour change.
- **The Variables cases in `reference-content.test.ts`** (25 of them, R1–B4 and the rest) pass with
  their expectations unchanged, reading `texts` by index instead of four named fields.
- **The accepted-file warning pins** (`configuration.test.ts:260–404`) are unchanged and green while
  `acceptedWarning` composes its parts from `placement.ts`'s two sentence functions: the warning's text,
  order, prefixes and multiplicity did not move by one character.
- **`openspec validate reference-instruments-and-rows --strict`** is green at the base and with the
  change: `Change 'reference-instruments-and-rows' is valid`, plus three INFO lines saying archive would
  refuse until part 1 archives — the state the design predicts.
- **The archive order** (design's Migration Plan step 5) is green at the base and with the change, run in
  a `mktemp -d` copy of the copy: `openspec archive reference-overlay --yes` (36 added, 3 modified, 1
  removed) → `openspec validate reference-instruments-and-rows --strict` (valid, no INFO) →
  `openspec archive reference-instruments-and-rows --yes` (16 added, 13 modified, 1 renamed) →
  `openspec validate --specs --strict` (`5 passed, 0 failed`). A pin, not a red: nothing in this change
  edits a delta header, and the two MODIFIED blocks are under 500 characters.

## Changed expectations (stated, not discovered)

Each is one of the pins the design names; at the base with the change's source reverted their files fail
to load, and each was green before and after the step it belongs to.

- **The hints literal** — `esc close · j k arrows move · enter copy · tab sources`, with no section's
  letter among the keys (V8, V29; design D12).
- **V25's height table** — the menu bar's row added, each threshold one usable row higher, and the
  title now reads "as nine"; the undefined-or-0 case draws **9** lines (design D11).
- **V26's art threshold** — 21 usable rows, not 20 (design D11).
- **E6's pins** — `[22, 20, true]` and `[21, 19, false]` become `[23, 21, true]` and `[22, 20, false]`,
  and its no-height case counts 9 lines (design D11).
- **V22's locator** — the menu bar's own row now carries the ` · ` separator, so the tab strip is found
  by its labels; the behaviour it asserts is unchanged.
- **`pendingNamespaces`' five `deepEqual` pins** gain each entry's `normalized` full name (design D3).
- **The export pin** gains `placement.ts`, `reference-variables.ts`, `reference-instruments.ts`,
  `reference-rows.ts`, `reference-sections.ts`, `plainText` on `format.ts`, `homeRelative` on `path.ts`,
  `UNREADABLE` and `fileStateWarning` on `configuration.ts`, and `sourceLabel` on `registration.ts`;
  `reference-lines.ts` stays with no runtime key (design's Module & File Placement).
- **Every `Configuration.warning` assertion** (152 sites in `configuration.test.ts`, one each in
  `footer-setup.test.ts` and `registration.test.ts`, one in `instrument.test.ts`) now asks
  `fileStateWarning(configuration.path, configuration.file)` through one test-local `withWarning`, with
  every literal unchanged (design D2).
- **`tests/session-harness.ts`** gained nothing: the command's definition was already reachable through
  `harness().commands`, which S9 reads.

## Calls I made inside the contract

- `SectionSpec.letter` is typed `KeyId` from pi-tui rather than `string`: `matchesKey` takes a `KeyId`,
  and typing the field so makes a misspelt letter a compile error instead of a cast.
- `defaultRow` answers `{ row, placements }` rather than a `Row`, so the default row's ten placements
  hold the very holder objects its cells hold; the three return paths and `normalizeDocument` take both.
- The holder object is created as `{ current: DrawnInstrument }` at both creation sites and narrows into
  `Cell`, which keeps `Instrument` as the design asks; a placement is the only place `drawn` is visible.
- `definitionKey(name)` is the reverse of `definitionName`, private to `configuration.ts`, so a
  definition's bare key has one home.
- `DEFAULT_ROW_NAME = "blank"` is one constant, pinned against `FALLBACK.name` by Q2 (see Gaps).
- `resolveAt`'s signature and step order, and the fact that `render` forwards `expiries` while `drawn`
  drops them, are as D4 states; the design-review's Stage 4 finding (ZO4-1) asked for that detail to
  live in `tasks.md`, and it now lives in the code and in `tasks.md`'s hands.
- The view keeps one `Remembered` record per section and one `open` key, and reads the section record for
  the plan, the headers, the hints and the tab strip's row; there is no per-section drawing code.

## Gaps

1. **D5's second step cannot be reached through a variable's text.** The design says
   `stripTerminalSequences` is needed because "a raw C1 CSI (U+009B) survive[s] it", and that `plainText`
   after the strip turns a surviving control character into a space. Measured: `resolveFormat` already
   applies `collapse` to every variable's text before Rows sees it (`format.ts:670`, `:684`), so a C0 or
   C1 in a value arrives at `drawn` as a space and the strip has only the theme's own SGR codes to
   remove. E7 pins the observable requirement (no escape byte, one line) and shows the footer's own draw
   carrying `\u001b` while the line does not; the second step stays as defence in depth and is harmless,
   but the risk row it was written for ("a raw C1 CSI that `stripTerminalSequences` leaves in place
   reaches the terminal") cannot happen through a value today. Touches D5 and its risk row.
2. **D3's justification for `PendingNamespace.normalized` at the join site does not hold.** The design
   says the field is needed "because the join records an entry under the `instruments` key's spelling,
   which need not be the row's". Unreachable: the join pushes only a namespace not already in `keys`, and
   for a block-configured name `keys` is the read's own pending set, computed from the same format, so no
   new namespace can appear; for a row-only name there is no `writings` entry, so the join spells the
   **full** name, which equals the row's spelling in every reachable case (a provided name must be
   written dotted, and a bare name normalizes under `jefferson.default.`, where only Jefferson's
   already-registered payload can answer). The field is still required — the row site's spelling can
   differ from the full name, which Q8 pins — but the join-site reason is wrong. Touches D3's paragraph
   on the two differing spellings and `PendingNamespace`'s comment.
3. **`DEFAULT_ROW_NAME` restates the fallback declaration's spelling.** D2 gives the default row's
   spelling no owner, and the rule that reverses `normalizeName` is private to `registration.ts`. I wrote
   `"blank"` once in `configuration.ts` and pinned it against `FALLBACK.name` in Q2, so drift fails
   rather than passing. One home would mean exporting that reverse from `registration.ts`, which widens
   its public surface beyond the design's list — a question for the design, not a choice for me.
4. **D13's "the reason shows whole from a render of 116 columns" is unmeasured.** I pinned the reason
   clipped at 76 (S6) and the five states' words (E9), and did not measure the width at which the
   112-column reason shows whole.
5. **The design's "the context bar reads `Context:…` below a render of 117" is unmeasured.** E8 pins the
   value at the builder's fixed `DRAWN_TEXT` width (30) and S3 pins the column widths; the interaction of
   the two at 76 columns (a filling value's tail clipping inside `Draws`) is drawn in the dev run but not
   pinned.
6. **The three-registration Instruments ordering scenario is proven at the registry, not end to end.**
   B2 proves `instrumentSets()` orders by first registration with a real `Registry`; E3 proves the tab
   list follows it. I did not drive the same three registrations through a harnessed session.
7. **Documentation is untouched**, as the change's shape requires: `README.md`, `docs/instruments.md`,
   `ARCHITECTURE.md`, ADR 0034 and ADR 0035 (`docs/adr/0034-the-reference-is-a-list-of-sections.md`,
   `docs/adr/0035-a-placements-facts-stay-off-the-footer-s-row.md`) and the `AGENTS.md` convention for
   adding a section all belong to the docs pass (design D16, Migration Plan step 4). The sentences this
   change makes false and the ones it should gain are for Bambadjan:
   - `README.md` — wherever it describes `/jefferson` as showing variables and their values, it now
     shows three sections.
   - `ARCHITECTURE.md` — the reference's shape: one section record, three builders, `placement.ts`'s one
     rule, and the read's `placements`, `refusals`, `definitions` and `file`.
   - `AGENTS.md` — the new convention: adding a section is one `SectionKey` member, one `SECTIONS` entry
     and one builder.
   - `AGENTS.md`'s "Running things" block is unchanged and still true (`pnpm typecheck`, `pnpm test`,
     `openspec validate --strict`).
