# Tasks

Implementation checklist for `reference-overlay`, part 1 of three stacked changes (R17). Every task
names the check that proves it — red at `6fa834d` before its code and green after it, or, for the two
pins already green on the base (E4 and E5), the mutation that reddens it — and cites the check in
`redgreen-derek.md` where that spike ran it. Where that spike ran no check for a case, the task says
so and states the red the base gives instead.

Two rules for whoever implements this list. Every instruction, decision and rejected alternative
lives in `design.md` and is cited by section, never restated here. No Markdown document is a task:
`README.md`, `docs/`, `ARCHITECTURE.md`, `AGENTS.md` and ADR `0033` belong to the docs pass, after
Michael approves the implementation (D14, D15; Migration Plan step 3).

## File Boundary

Every path is repository-relative. `design.md`'s Module & File Placement is the source for all but
one path, and that entry says so.

### Create

- `extensions/jefferson/components/variables/headings.ts` — `HEADINGS`, the eight heading strings,
  each written once (D6, 2.1).
- `extensions/jefferson/components/reference/reference-lines.ts` — D8's declarations: the five types
  the builder hands the view, and nothing else. Types only, contributing no runtime key (D8; 3.3).
- `extensions/jefferson/components/reference/wordmark.ts` — `WORDMARK_ROWS`,
  `WORDMARK_COLUMNS`, `WORDMARK_STOPS`: the approved art as literals, so nothing about the drawing
  depends on a theme (D7, 4.2).
- `extensions/jefferson/components/reference/reference-view.ts` — the frame, the header, the tab
  strip, the table inside its budget, and the keys that move, copy, switch and close, exporting
  `createReferenceView` and `ReferenceViewOptions` as D8 declares them (4.3 to 4.7).
- `extensions/jefferson/reference-content.ts` — one frame's content from one sample and the
  registry: the source list and the visible tab's lines. Holds the number writer and the per-variable
  containment's only caller (D5, D8; 3.3 to 3.6).
- `tests/fixtures/wordmark-half.json` — the handed-off grid, copied unchanged from
  `openspec/changes/reference-overlay/handoff/wordmark-half.json`: the expected value the art file is
  tested against (D7, 4.2).
- `tests/reference-content.test.ts` — the builder's behaviour, the vetting-independent adapter cases,
  `numberOf`, `containVariable`, and Jefferson's heading and meaning pins (3.1 to 3.6).
- `tests/reference-view.test.ts` — the view's behaviour, in both colour modes (4.1, 4.3 to 4.7).
- `tests/wordmark.test.ts` — the art's shape, and the header compared with the fixture (4.2, 4.3).

### Modify

- `extensions/jefferson/instrument-contract.ts` — `group` and `meaning` as optional strings on the
  part both variable kinds share, so a composed variable takes them too (1.1).
- `extensions/jefferson/registration-listener.ts` — `VARIABLE_COPY` gains both keys, which its
  `satisfies Record<keyof VariableDeclaration, MemberCopy>` forces, and `variableMemberFault` gains
  the two string checks, which nothing forces (1.1).
- `extensions/jefferson/components/instruments/instrument-binding.ts` — `adaptProvidedVariables`
  carries both keys in its text and its composed branch; `contained` is extracted with
  `containProvided`'s two call sites on it, the fault scope and subject become module-level
  functions, and `containVariable` is exported (1.2, 3.2).
- `extensions/jefferson/format.ts` — the rule for the number a number modifier reads leaves
  `resolveFormat`'s closure and becomes the exported `numberOf(variable, readings)`, which
  `resolveFormat` calls (D4; 3.1).
- `extensions/jefferson/components/variables/model.ts` — its variables' headings and one-line
  meanings (2.1, 2.2).
- `extensions/jefferson/components/variables/thinking.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/context.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/messages.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/tokens.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/cost.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/rebilling.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/session.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/path.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/branch.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/status.ts` — the same (2.1, 2.2).
- `extensions/jefferson/components/variables/notice.ts` — the same (2.1, 2.2).
- `extensions/jefferson/startup.ts` — the command opens the overlay: the one `overlayOptions`
  object, the `rows` and `requestRender` closures, the content closure over `liveSample`, the
  registry and the fault ledger's `record`, the `copyToClipboard` seam, and `close`; the handler does
  not await the promise and reports its rejection once, as D11 writes it; the existing no-footer
  guard stays; the report's call and its import go (D1, D8, D11; 5.1).
- `tests/registration.test.ts` — **not in `design.md`'s list.** Its table in "A member Jefferson
  cannot use" gains three rows: `group: 42`, `group: null` and `meaning: 42`, the wrong-typed
  members the new keys add. This is the file that pins `VARIABLE_COPY` and `variableMemberFault`,
  and the vet is upstream of both the adapter and the builder, so the refusal cannot be proved
  anywhere this change creates (1.1). The table's payload carries one instrument naming the refused
  variable, and each row asserts the registry holds neither the registration nor that instrument.
- `tests/session-harness.ts` — D13's surface: `CommandContext` built from the session's own mode,
  with `notify` and `custom`; `session.command()`, `session.overlays` and `session.terminal`;
  `overlayRejects` on the session's options; and the one fake TUI `setFooter` and `custom` share,
  carrying `rows` and `columns` (D13; 5.1).
- `tests/fake-theme.ts` — gains `themeFor(mode)`, pi's real `Theme` in either colour mode, its token
  records held to the host's `ThemeColor` and `ThemeBg` by `satisfies` (D13; 4.1).
- `tests/jefferson.test.ts` — the command's tests rewritten to drive `session.command()` and read
  `session.overlays` (D13); the statusline title renamed; L1, the reference's import rule and the
  five grouping directories; the export-surface pin gaining every new source file, `numberOf` and
  `containVariable` (2.1, 3.1 to 3.3, 4.2, 4.3, 5.1, 6.1).

### Delete

- `extensions/jefferson/variables-report.ts` — the text report retires (D14; 6.1).
- `tests/variables-report.test.ts` — its test goes with it (6.1).

The export-surface pin's line for the report is part of 6.1, not a path of its own.

## 1. The declaration's two new keys

- [x] 1.1 **Give a declared variable its `group` and its `meaning`.**
  Failing test first: `tests/registration.test.ts`'s "A member Jefferson cannot use" gains three
  rows, in that test's own wording, each asserting one warning that names the extension, the
  variable and the member, and that the registration is refused whole, so its instrument
  `taiknr.savings` never registers:

  - `["a group that is a number", { text: () => "x", group: 42 }, "taiknr's variable saved carries group Jefferson cannot use"]`
  - `["a group that is null", { text: () => "x", group: null }, "…carries group…"]`
  - `["a meaning that is a number", { text: () => "x", meaning: 42 }, "…carries meaning…"]`

  The table's loop posts `instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }]` for
  every row, and beside the one warning it asserts `registry.hasRegistration("taiknr")` is `false`
  and `registry.instrument("taiknr.savings")` is `undefined`. Measured: all seven rows pass with the
  vet's new loop, and the test fails at "a group that is a number" without it.
  `redgreen-derek.md` ran no check for these rows: its probe adapted a declaration that declared
  both keys (A2) and never fed a wrong-typed member through `variableMemberFault`, so the red is the
  base suite's own — at `6fa834d` neither warning appears, because the vet walks neither key.
  Boundary cases: both keys absent (accepted, and no heading and no meaning anywhere later); both a
  string (accepted); `undefined` (absent, because both keys are optional); `42` and `null` (refused,
  each as one warning); a composed variable carrying both (accepted, proved end to end by 3.3).
  Then: `extensions/jefferson/instrument-contract.ts` gains `group?: string` and `meaning?: string`
  on the part both kinds share, and `registration-listener.ts`'s `VARIABLE_COPY` and
  `variableMemberFault` follow it (`instrument-contract.ts:37-46`, `registration-listener.ts:134-140`,
  `:174`). In `variableMemberFault` the check sits right after the loop over `text`, `number` and
  `foreground`: a loop over `group` and `meaning` that refuses any value other than `undefined` and
  a string, so `null` is refused rather than read as absent.
  Verify: `node --test tests/registration.test.ts` green, `pnpm typecheck` green.

- [x] 1.2 **Carry both keys through the adapter.**
  Failing test first: a case in `tests/reference-content.test.ts` — a registration declaring `group`
  and `meaning` on a text variable and on a composed variable comes back from
  `adaptProvidedVariables` carrying both. `redgreen-derek.md` **A2**, red at the base with
  `group is undefined`. Boundary cases: neither key declared (both absent, never `""`); one of the
  two declared; a text variable; a composed variable.
  Then: `adaptProvidedVariables` copies both in its text branch and in its composed branch
  (`instrument-binding.ts:265`, `:282`).
  Verify: `node --test tests/reference-content.test.ts` green on that case.

- [x] 1.3 Group close: `pnpm typecheck` and `pnpm test` green. Every test at `6fa834d` passes
  unedited, apart from "A member Jefferson cannot use", which 1.1 extends.

## 2. The eight headings, and Jefferson's groups and meanings

- [x] 2.1 **Gather Jefferson's variables under eight headings.** R6, R14.
  Failing test first: a case in `tests/reference-content.test.ts` — for each exported datum record
  (`modelVariables`, `tokensVariables` and the rest), every variable's `group` is the heading D6
  names for its file, with `tokens.ts` split on the `turn` prefix. The case reads the records and
  cites D6; it does not restate the 33 names. It is red because the file does not exist and no
  shipped variable carries a heading. `redgreen-derek.md` **B2** (the pin half; its other half, the
  eight headings drawn once and in order through the builder, is 3.3). Boundary cases: a variable
  carrying none; a variable whose `group` is not one of the eight strings (the case refuses it); a
  composed variable (it takes one too).
  Then: create `components/variables/headings.ts` exporting `HEADINGS`, the eight strings D6 holds,
  each written once; each datum file sets `group: HEADINGS.<key>` under D6's membership; add
  `["…/components/variables/headings.ts", ["HEADINGS"]]` to the pin in `tests/jefferson.test.ts`.
  Verify: `node --test tests/reference-content.test.ts` green on that case, `pnpm typecheck` green.

- [x] 2.2 **Give each of Jefferson's variables its one-line meaning.** R14.
  Failing test first: a case beside 2.1's — every shipped variable's `meaning` is non-empty after
  trimming and equals `collapse(meaning).trim()`. Red: no shipped variable carries one.
  `redgreen-derek.md` **B2** (the meaning half). Boundary cases: a meaning holding a newline or a
  control character (it must fail the equality); a meaning that is only spaces (absent, and so
  refused by this case).
  Then: the twelve datum files' one-line meanings, drafted from what each variable shows (R14, "Run
  with what you have").
  Verify: `node --test tests/reference-content.test.ts` green on both cases.

- [x] 2.3 Group close: `pnpm typecheck` and `pnpm test` green.

## 3. The number rule, the containment and the content builder

- [x] 3.1 **One exported rule for the number a number modifier reads.**
  Failing test first: a case in `tests/reference-content.test.ts` asserting
  `numberOf(variable, readings)` on a readings object: a numeric variable's number; nothing for a
  Boolean, for `null`, for `undefined`, for `NaN`, for both infinities, and for a composed variable.
  `redgreen-derek.md` **A3**, red at the base with `numberOf is not exported`. Boundary cases: the
  Boolean gate applied before the number is read, so a Boolean that also carries a number reads as
  none.
  Then: extract the rule from `resolveFormat`'s closure into `numberOf(variable, readings)`, with the
  signature and the split D4 states — the Boolean gate and the number only, while `resolveFormat`
  keeps its `numbers` memo and its `known` gate — and add it to the pin with the note that it
  supplies no instrument's content (D4).
  Verify: the new case green, the suite's existing number-modifier pins green unchanged — they are
  the proof that a user's format still resolves exactly as before.

- [x] 3.2 **One containment per provider variable, over the shared operation.**
  Failing tests first, in `tests/reference-content.test.ts`, in two cases. With a spy as `record`:
  `containVariable` returns what the read answered, and on a throw it answers the absent value and
  records one fault per throw, with the scope `variable:<ext>.<name>`, the kind `throw`, and the
  part `<ext>'s variable <name> threw`. With a real `createFaultLedger()` opened on a list: two
  throws for the same variable deliver exactly one notice,
  `pi-jefferson: taiknr's variable saved threw`. `redgreen-derek.md` **A4**, red at the base with
  `containVariable is not exported`. Boundary cases: no throw; a throw; a thenable whose `then`
  getter throws; the same variable read twice.
  Then: extract `contained(run, absent, report)`, put `containProvided`'s `fills` and `render` on it
  with its behaviour and its namespace sentence unchanged, move the fault scope and subject to
  module-level functions, and export `containVariable` (D8); add `containVariable` to
  `instrument-binding.ts`'s pin line in `tests/jefferson.test.ts`, with the note that it supplies no
  instrument's content.
  Verify: the new case green, and every existing outer-boundary test green unchanged — that is the
  pin `redgreen-derek.md`'s G9 records for `containProvided`'s refactor.
  Boundary behaviour this task adds: the fault it records is the adapter's own throw fault, so the
  warning names the extension and the variable once per session, and the frame continues with that
  line unknown rather than throwing out of the render (Michael's ruling, a provider's throw).

- [x] 3.3 **Build one frame's content: the source list and Jefferson's tab.**
  Failing tests first, in `tests/reference-content.test.ts`: **B1** the eight headings once each and
  in R6's order; **B3** the token counts gathered under `Tokens, this session` above
  `Tokens, last turn`; **B4** a text variable's heading and meaning end to end from a
  `jefferson:registration` payload; **B5** a composed variable's heading, meaning and composed
  `Shows`; **B11** a partly grouped registration's ungrouped variables first, then each group once in
  the order of its first member; **B12** an instruments-only registration getting no tab; **B13** a
  source that is gone answering Jefferson's tab, named `OWN_EXTENSION` and labelled `Jefferson`;
  **B15** the escaping `then` getter blanking one line with exactly one warning,
  `pi-jefferson: taiknr's variable saved threw`, while its sibling draws; **B16** an extension whose
  variables carry neither key listing them in registration order under no heading, with a blank
  `Meaning`.
  Failing test first, in `tests/jefferson.test.ts`: **L1**, "the reference's drawing imports only its
  own directory, and the grouping directories are the ruled five", beside "every instrument, row and
  variable file imports only what its home allows". It asserts:

  - every `localImports` specifier of every `sourceFiles(components/reference)` file starts with
    `./`, matches `^../../data/`, or equals `../../instrument-contract.ts`;
  - the directories under `components/` are exactly
    `["instruments", "reference", "row", "variables", "visuals"]`;
  - `extensions/jefferson/visuals` does not exist;
  - `extensions/jefferson/reference-content.ts` exists.

  The test file's `node:fs` import gains `existsSync`. L1 is red at the base, because
  `components/reference/` does not exist, and green once this task creates `reference-lines.ts` and
  `reference-content.ts`. Red for the content cases: the builder's source file does not exist.
  Boundary cases: no extension registered (Jefferson's tab alone); one extension with one variable; a
  registration carrying only instruments; a source cleared after registering; a variable with no
  group and no meaning (listed first, under no heading, with a blank `Meaning`); a requested source
  that was never in the list.
  Then: create `components/reference/reference-lines.ts` (types only) and
  `extensions/jefferson/reference-content.ts`, both exactly as D8 declares them — the five types, and
  `referenceContent` filtering the registry's sets to those holding a variable, Jefferson first, the
  visited tab's lines gathered by heading, and Jefferson's tab answered for a missing source in the
  same one call (D8, D9). Every provider variable's `read` is wrapped in `containVariable` (D8). Add
  `referenceContent` to the pin, and list `reference-lines.ts` with no runtime exports because types
  strip away.
  Verify: those nine cases and L1 green; `pnpm typecheck` green, which is the only check that
  `reference-lines.ts`'s shape agrees with the view that 4.3 draws from it.

- [x] 3.4 **A form's line under its variable.**
  Failing tests first: **B6** `$path`'s three forms in declaration order, each with its own `Shows`,
  a blank `Number` and a blank `Meaning`, and `$model` with no form line beneath it; **B7** a
  provider's form copy text `$<ext>.<name>|<form>`; and a case of its own for containment: a provider
  form whose answer has a `then` getter that throws, where that variable's line and its form lines go
  blank, with exactly one warning. Boundary cases: a variable declaring no form (no line beneath it);
  a form whose reading is undefined (a blank `Shows`); a composed variable (no forms at all).
  Then: the form lines in the builder — the two-space indent on the drawn key, and the copy text and
  line name without it (D8, D9). The form reads join 3.3's `read`, inside that variable's one
  `containVariable`.
  Verify: all three cases green.

- [x] 3.5 **The `Number` column's value, written without `Intl`.**
  Failing tests first, in `tests/reference-content.test.ts`: **B8** the `Number` column for a number,
  a Boolean, a composed variable and a variable carrying none, and a provider variable carrying a
  number and a form `short`, whose form line's `Number` equals its variable's; **B9** D5's nine cases,
  `1.5e+30` among them. Boundary cases: `0.1 + 0.2` reading `0.3`; `0.000012`; `1312456.5` never
  `1312460`; `-0.5`; `0.9999999` reading `1`; `-0.0000001` reading `0`; `1e21`; `1.5e30`; and a
  15-digit count, which the `Number` column clips at 4.4.
  Then: one unexported writer beside the builder, the number writer D5 states, and `Number` read
  through `numberOf` once, for a variable and for each form (D5).
  Verify: both cases green locally; CI runs them on Node 22 and on Node 26 (`AGENTS.md`), where D5's
  cases were measured identical.

- [x] 3.6 **The trust edge: plain text, and a released sample that reads nothing.**
  Failing tests first: **B10** a provider's `group` and `meaning` collapsed to one line — a meaning
  holding a newline, a group holding an OSC 52 sequence and a bell, `""` and a spaces-only group; the
  first two read as one line with spaces where the control characters were, the last two count as
  absent; **B14** a released sample reading nothing and recording nothing, every `Shows` and `Number`
  blank and the provider's text function called zero times, which proves `reference-overlay`'s "No
  live sample" at the builder (E12 proves it through the overlay). Boundary cases: a group absent; a
  group empty; a group of spaces; a meaning holding a wide character (clipped, not wrapped); a sample
  whose `sampledAt` is undefined.
  Then: `collapse` and trim on both strings in the builder, the absent rule, and the absent read as
  the containment's fallback (D8, D9).
  Verify: both cases green.

- [x] 3.7 Group close: `pnpm typecheck` and `pnpm test` green, with 3.1's and 3.2's cases and every
  check this group names — B1 to B16, and L1 — green.

## 4. The art, the frame and the keys

- [x] 4.1 **A theme that renders in either colour mode.**
  Failing test first: `tests/fake-theme.ts` gains `themeFor(mode)`, returning pi's real `Theme` over
  two literal records, `FOREGROUNDS` as `as const satisfies Record<ThemeColor, string>` and
  `BACKGROUNDS` as `as const satisfies Record<ThemeBg, string>`, and one case in
  `tests/reference-view.test.ts` proves the records are usable for a colour check: in
  `themeFor("truecolor")`, `getFgAnsi` of `accent`, `muted`, `text`, `success`, `error` and `warning`
  are pairwise distinct, and `getBgAnsi("selectedBg")` differs from all of them. Red: `themeFor` does
  not exist. Its typecheck mutation stays as D13 measured it: delete `muted`, `selectedBg` or a
  fallback token from the literals and `pnpm typecheck` fails with TS2741; add `notAToken` and it
  fails with TS2353. Show that by making each edit once and reverting it.
  Verify: the distinctness case green; `pnpm typecheck` green, and 4.3's colour cases run through
  this helper rather than `fakeTheme()`, which throws on a token it does not list and cannot draw the
  frame.

- [x] 4.2 **The approved art as a source file, and the fixture it is the expected value of.** R3.
  Failing test first: `tests/wordmark.test.ts`'s **W1** — the art file holds six rows, every row
  exactly 72 characters, 72 columns, and three stops. Red: the art's source file does not exist.
  `redgreen-derek.md` **W1**. Boundary cases: the handed-off rows are 28, 70, 72, 72, 72 and 5
  characters long and pad to 72, and a trimmed row left unpadded must fail.
  Then: copy `openspec/changes/reference-overlay/handoff/wordmark-half.json` to
  `tests/fixtures/wordmark-half.json` unchanged, create
  `components/reference/wordmark.ts` with the three exports, and add them to the pin (D7).
  Verify: W1 green; `pnpm typecheck` green; and
  `cmp openspec/changes/reference-overlay/handoff/wordmark-half.json tests/fixtures/wordmark-half.json`
  prints nothing and exits 0.

- [x] 4.3 **The frame, the clip inside it, and the art in the header.**
  Failing tests first: **W2** the header compared character by character and colour by colour with
  `tests/fixtures/wordmark-half.json`; **W3** the three stops' exact codes, with the magenta stop at
  column 29; **W4** the art in 256 colours. In `tests/reference-view.test.ts`, beside them: **V1** the
  top edge's SGR at a render of 77 — `38;2;253;48;100` at column 0, `38;2;249;38;138` at column 19,
  `38;2;244;28;176` at column 38, where the middle stop lands exactly, `38;2;204;29;216` at column
  57, and `38;2;164;30;255` at column 76 — with the bottom edge the same, the left edge the first
  stop, the right edge the last, and the corners `╭ ╮ ╰ ╯`; **V2** the art whole at 76 columns and
  clipped at 75 with both edges; **V3** every line exactly the render width from 4 columns down to 1;
  and **V6** 256 colours drawing no 24-bit code. `redgreen-derek.md` **W2**, **W3** and **W4**, and
  §C's named checks behind V1 and V3. Red: `createReferenceView` is not exported. Boundary cases: 4
  columns (inner width 0); 5 and 6; 75 and 76.
  Then: create `components/reference/reference-view.ts` exporting `createReferenceView` as D8
  declares it, drawing the frame's edges through D1's ramp, clipping every framed line's content to
  the inner width before padding, prefixing a reset before a pad, and drawing the art in the header
  through the theme it is handed (D1, D7). Add it to the pin.
  This task also shows L1 catching a breach: add
  `import { OWN_EXTENSION } from "../variables/variable.ts"` to `reference-view.ts` once.
  `pnpm typecheck` stays green and L1 goes red. Then revert.
  Verify: every case named above green; V1 goes red if the `"srgb"` argument is dropped once,
  reverted after; and W2 fails if the middle stop moves from 0.41 to 0.5, if one glyph changes, or
  if one row is dropped — the mutations `redgreen-derek.md` records.

- [x] 4.4 **The tab strip, the extension's sentence and the column plan from fixed facts.** R6, R7.
  Failing tests first, in `tests/reference-view.test.ts`: **V4** at a render of 76, where `Meaning`
  shows 20 columns, a `Meaning` value with a wide character straddling that column's cut is clipped
  by columns, the pad computed from the clipped text's own width, and the column keeps its 20
  columns; **V5** a column's text ends in an open style, and a reset precedes the pad that follows
  it; **V7** the opening tab; **V8** the column
  header once and the keys offered; **V9** D2's worked column plan at 120, 76, 69, 68, 41, 35 and 29;
  **V10** `Meaning` at 69, gone at 68, present at 70 with the other three at both; **V11** a value's
  length moving no column; **V12** the sentence at 76 and a 45-character name still keeping
  `$<name>.<variable>`; and **V13** a 15-digit number clipping inside its 10 text columns with `…`
  (`redgreen-derek.md` **B9**'s last case, drawn through the plan). `redgreen-derek.md` §C's named
  checks behind V4, V5 and V7 to V13. Boundary cases: no
  extension registered (Jefferson alone); taiknr's tab, whose longest name is 30 columns; inner width
  0; a sentence holding a 45-character name; a line whose styled text ends in an open SGR; a wide
  character straddling the cut.
  Then: the column plan D2 states; the sentence row and the tab strip as D3 and D10 state (D2, D3,
  D10).
  Verify: every case green; and the plan's numbers are the table's, not a second measurement.

- [x] 4.5 **The highlight, the tabs and the keys that move them.** R5, R9, R13.
  Failing tests first: **V14** `j`, `k` and the arrows skipping headings and wrapping at both ends;
  **V15** an uppercase letter and a letter no section takes doing nothing; **V16** a tab change moving
  the highlight; **V17** a vanished highlight falling back; **V18** the marker and the theme's
  selection style; **V19** `tab` and `shift+tab` wrapping; **V20** Jefferson's tab alone; **V21** the
  source list read every frame and a disappeared source falling back; **V22** a source registering
  while open; **V23** the builder's fallback tab; and **V24** the view's first `render` calling
  `content(undefined)`, where the tab it draws is the one the builder answered. `redgreen-derek.md`
  §C's named checks behind each. Every key test presses keys with `view.handleInput(…)`, never `?.`,
  as D8 declares it. Render once before the first key; each key's effect is read on the next render
  (D10). Boundary cases: `k` on the first selectable line; `j` on the last;
  `J`, `V` and `C`; the selected source disappearing; a source registering while the overlay is open;
  two extensions for the wrap.
  Then: the highlight held by its line's name and the tab by its source's name, the last render's
  ordered names kept as navigation state, and `handleInput` calling the content function never
  (D10).
  Verify: every case green; and the content function's call count is unchanged by a key.

- [x] 4.6 **The height budget, against the rows pi actually gives.** R9.
  Failing tests first, in `tests/reference-view.test.ts`: **V25** D3's height table from 1 to 20
  usable rows, with `rows()` answering `undefined` reading 8; **V26** the art at 20 usable rows and
  not at 19; and **V27** the body scrolling to keep the highlight, with the hints still the line above
  the bottom edge. `redgreen-derek.md` §C's named checks. Boundary cases: 1 usable row; 2 and 3; 4, 5,
  6 and 7; 19 and 20; `rows()` answering 0 and `undefined`; a highlight moved past the last visible
  body line.
  Then: the budget D3 states (D3). Its failing tests cite D13's height cases.
  Verify: every row of D3's table asserted exactly, not a range.

- [ ] 4.7 **Copying, the queue, and the lifetime after escape.** R9, R11.
  Failing tests first: **V28** `enter` and `c` copying a variable and a form; **V29** the confirmation
  lasting until the next key; **V30** a refusal's own message and the fixed one for a rejection that
  is not an `Error`; **V31** three quick copies then escape (A and C reach the clipboard, B never
  does, nothing requests a frame after escape); **V32** two quick copies leaving the second name in
  the clipboard and the confirmation; **V33** a refused copy still starting the one waiting behind it;
  **V34** a copy settling after close, once with an `Error` and once with a string, requesting nothing
  and throwing nothing; **V35** `dispose()` idempotent; **V36** one content call per render with none
  from a key; **V37** escape calling the handed `close` exactly once, with a second escape after
  close calling nothing; and **V38** the colours: rendered with `themeFor("truecolor")`, the hints
  row is opened by `getFgAnsi("muted")`, a confirmation by `getFgAnsi("success")`, and a refusal by
  `getFgAnsi("error")`; and **V39** a copy that settles while the overlay is open requests exactly
  one frame: `enter` calls `requestRender` zero times; resolving the copy calls it once; rejecting
  with an `Error` once; rejecting with a string once; and settling after escape, zero times (D12,
  D13). `redgreen-derek.md` §C for V28 to V31 and V34 to V36; the spike ran no check for V32, V33,
  V37, V38 or V39, whose red at the base is that `createReferenceView` is not exported; V38 is newer
  than the spike, which drew the confirmation in `warning` — and its mutation "the closed flag not
  checked by a settled copy". Boundary cases: a rejection that is not an `Error` (a string,
  `undefined`); escape before the promise settles, then settling it; three copies and one escape; a
  refusal with one copy waiting.
  Then: the copy queue and the lifetime D11 states, and the one frame request D12 states (D11, D12).
  Verify: every case green; no copy's rejection is left unhandled — node's runner fails the test on
  one, which `redgreen-derek.md` measured; and V38 is shown catching a mistake by drawing the
  confirmation in `warning` once: V38 goes red; revert.

- [ ] 4.8 Group close: `pnpm typecheck` and `pnpm test` green, with V1 to V39 and W1 to W4 all green.

## 5. The command, the harness and the overlay's lifetime

- [ ] 5.1 **The command opens the overlay, and writes nothing into the transcript.** R1, R16.
  Failing tests first, in `tests/jefferson.test.ts`. This task lands the harness its cases need:
  `tests/session-harness.ts` gains D13's surface, cited by name and not restated here —
  `CommandContext`, and `session.command()` building the context from the session's own mode (D13),
  `session.overlays`, `session.terminal`, and `overlayRejects` on the session's options; the fake
  `custom` calls the factory with the same fake TUI the footer gets, keeps `done` and resolves on
  close; the overlay is handed `themeFor("truecolor")` while the footer keeps `fakeTheme()`. The
  harness has no consumer but this task's cases, so it lands whole here, and its own check is D13's
  typecheck one: rename `requestRender`, `rows` or `columns` in the fake and `pnpm typecheck` fails,
  which is what keeps the fake honest when the host moves (D13, measured). In the same item the four
  existing handler calls at `tests/jefferson.test.ts:61`, `:112`, `:131` and `:146` are rewritten
  onto `session.command()`, as the E-cases that replace them: the harness's required context breaks
  all four until they move (measured, TS2741 at each).
  Every E-case here and in 5.2 and 5.3 drives the command through `session.command()` and reads
  `session.overlays`, as D13 declares them. No E-case presses `enter` or `c`: the view the command
  opens is handed pi's real `copyToClipboard`, which writes the developer's clipboard and throws on a
  Linux runner with no `xclip` or `xsel` (`research-chidi.md` §4), so no test can prove that wiring
  safely. The view's copy behaviour is V28 to V34 and V39, through a fake `copy`, and the wiring
  itself is Joel's to watch at Migration Plan step 4 ("a copy and its confirmation"). Every key test
  renders once before the first key; each key's effect is read on the next render (D10).
  **E1** the command opens the
  overlay — `overlay: true`, one options object (`center`, `90%`, 76, 1), Jefferson's four-column
  table, taiknr's tab reached with `tab`, and no version drawn; the session starts with
  `model: { provider: "anthropic", id: "claude-opus-4" }`, and the tab draws the `$model` line with
  `claude-opus-4` in `Shows` beside the `$thinking`, `$branch` and `$status` lines, which is how the
  living `statusline` "The Shows column" stays proved; escape at the end leaves the overlay's
  `closed()` true and settles its `result`; and a run in a session where no extension registered
  names Jefferson alone in the content's sources; **E2** an argument changes nothing; **E3** the
  `Shows` column is the variable's own text through the overlay, a Boolean provider flag showing its
  own word, with no `active`/`inactive` column; and with a live sample, no notice held and no branch
  carried, the `$notice` line's `Shows` and the `$branch` line's are each empty and carry no
  placeholder, which is how `statusline`'s "An unknown value" is proved; **E4** the command runs in
  three sessions, started in `rpc`, `json` and `print` mode, each with its own mode in the context,
  and each notifies exactly
  `[{ message: "pi-jefferson — no statusline footer is installed.", type: "info" }]` with
  `session.overlays.length` 0; **E5** a released footer answers the no-footer line and opens no
  overlay; **E9** a rejected `custom()` is reported once as a warning and pi keeps running, its
  `session.notified` equal to exactly one of D11's two literals at `warning`, once for an `Error` and
  once for a string; **E10** the command does not await the promise, so two `/jefferson` runs open
  two overlays while the first is still open. Beside them, the transcript assertion: the harness's
  `notified` list
  gains no line of the reference, which is how "no line of it appears in the transcript" is proved
  without pi's compositor (Michael's ruling, the store's readings). And the P1 rename: the living
  `statusline` title `P1 a flag's Shows line stays the variable's own text` becomes "The Shows column
  is the variable's own text", because the requirement it named is REMOVED by this change
  (`redgreen-derek.md`'s G10 — the spike carried the rename, and the suite must not name a rule that
  no longer exists). `redgreen-derek.md` **E1** to **E5**, **E9** and **E10**: E1 to E3 are red at the
  base with "the reference writes nothing into the transcript" and "an argument asks for nothing
  else", and E9 because nothing calls `custom` at all.
  E4 and E5 are pins rather than reds: each is green on the base's behaviour once the harness can run
  it, because the no-footer guard answers before any overlay, so neither can go red before its code is
  written. What they catch is a mistake — moving the `ctx.ui.custom` call ahead of the `sampledAt`
  guard turns both red (measured for E4; E5 reads the same `session.overlays.length` after the same
  guard), and the implementer applies that mutation once and reverts it. Boundary cases: the terminal
  mode with a live sample; the terminal mode with no sample; RPC, JSON and print; an argument; two
  runs while the first overlay is open.
  Then: `startup.ts` as D1, D8 and D11 and the `startup.ts` entry state, with E9's `.catch` reporting
  the rejection through `ctx.ui.notify` (D11).
  The command is this change's one new boundary, and it is fixed: decision — the
  terminal mode with a live sample opens the overlay, the terminal mode without one answers
  "pi-jefferson — no statusline footer is installed.", and every other mode answers as it does today;
  outcome — the overlay opens, or one line is notified; error — a factory rejection or a later
  rejection of the overlay's promise, never an unhandled rejection. No new log field is added: a
  provider's throw reaches the existing ledger and the existing one-line warning (D8).
  Verify: with the harness and the four rewritten call sites in place and `startup.ts` still at the
  base, `pnpm typecheck` is green and the new E-cases are red (measured); after the edit, the seven
  E-cases above and the transcript assertion green, and the harness's captured options carry the
  margin the height cases read in 5.2.

- [ ] 5.2 **The height table through the harness.** R9.
  Failing test first: **E6** — `/jefferson` through the harness at 24, 22, 21, 6, 4, 3, 2 and 0
  terminal rows, rendering the captured view, each height asserted against D3's table, with the
  margin read from the options the command passed and never from a second constant.
  `redgreen-derek.md` **E6**. Boundary cases: 24 (the last line is the bottom edge); 22 (the art is
  drawn); 21 (it is not); 6 (top edge, highlighted line, hints, bottom edge); 4 (the highlighted line
  and the hints); 3 and 2 (the highlighted line alone); 0, where the `rows` closure answers
  `undefined`, so 8 lines and no art.
  Verify: each of the seven positive heights' line count is the terminal's rows less twice the
  captured margin, floored at 1; at 0 rows the `rows` closure answers `undefined` and the line count
  is 8, with no art (D3).

- [ ] 5.3 **Frames come from pi, and the footer keeps its own.** R13.
  Failing tests first: **E7** a provider's report redraws the overlay with no key pressed — a
  `jefferson:update` raises `session.repaints()` by one and the next frame shows the new value; **E8**
  the overlay leaves the footer's timed piece alone — five renders of the captured view arm no timer
  and clear none, and the footer's armed handle is never cleared; **E12** "No live sample" through
  the overlay — taiknr has reported `125000` and the overlay is open, then the footer is disposed and
  the captured component is rendered at 76, where the first line is the top edge, neither `125000`
  nor `claude-opus-4` appears, nothing throws, and `session.notified` gains nothing.
  `redgreen-derek.md` **E7** and **E8**. Boundary cases: a value pushed before the frame; a timed
  piece armed before the overlay opens; several frames in a row.
  Verify: all three green, and no `setTimeout` or `clearTimeout` occurs across the overlay's renders.

- [ ] 5.4 Group close: `pnpm typecheck` and `pnpm test` green, with E1 to E10, E12 and the transcript
  assertion green. The export pin is green with every new file's exports named and the report's line
  still listed; E11's "the report's line is gone" is 6.1's Verify. Every test at `6fa834d` passes
  unedited, apart from the command tests this group rewrites (including P1's rename) and the pin
  lines that 2.1, 3.1 to 3.3, 4.2 and 4.3 add.

## 6. The text report retires

- [ ] 6.1 **Delete the report, its test and its pin line.** R1, R16, D14.
  Failing check first: the export-surface pin in `tests/jefferson.test.ts` is red the moment
  `extensions/jefferson/variables-report.ts` goes — it names a file that no longer exists — and green
  once the report's line goes with it (`redgreen-derek.md` **E11**, "the report's line is gone").
  Then: delete `extensions/jefferson/variables-report.ts`, delete
  `tests/variables-report.test.ts`, and remove the report's line from the pin. Nothing else imports
  it: 5.1 took its call and its import out of `startup.ts`.
  Verify: `pnpm typecheck` green, `pnpm test` green with the report's own cases gone and no other case
  moved, and **E11**'s "the report's line is gone" green.
  This deletion is the whole of the retirement's implementation. Its record is the docs pass's ADR
  `0033`, which is not a task here.

- [ ] 6.2 Group close: `pnpm typecheck` and `pnpm test` green.

## Scenario map

One row per scenario in the four delta specs, grouped by spec and requirement, each with the task and
the check that prove it. `B` and `E` are the builder's and the command's checks, `W` the art's, `L`
the layout rule's, and `V` the view's, each defined in the task 4.3 to 4.7 that names it.

### extension-source-layout

| Scenario | Task and check |
|---|---|
| Looking for the format language or the shipped table | E11 (the pin's paths) |
| Looking for the row | E11 |
| The old directory | L1 |
| A new grouping directory | L1 and E11; the one-responsibility reading is judged at the implementation gate |
| A file in a new grouping directory | L1 |
| Looking for the reference | E11 and L1 |
| A sixth grouping directory | L1 |
| Looking for what builds the reference's rows | L1 |
| Listing the art's exports | 4.2's pin line, E11 |
| Packing the package | 7.2's pack check |

### instrument-registration

| Scenario | Task and check |
|---|---|
| A declared group and meaning | B4 |
| A composed variable carrying them | B5 |
| A meaning that is not a string | 1.1's rows |

### reference-overlay

| Scenario | Task and check |
|---|---|
| Opening the reference | E1 and the transcript assertion |
| After closing | 7.3, Joel (Migration Plan step 4) |
| A streamed turn under the overlay | 7.3, Joel (Migration Plan step 4) |
| A render narrower than the wordmark | V2 (75) |
| The narrowest render the frame holds | V3 (4) |
| The frame's edges | V1 |
| The corners | V1 |
| The header's art | W2 |
| The art at 76 columns | V2 (76) |
| One column narrower | V2 (75) |
| The middle stop | W3 |
| A terminal in 256 colours | W4 and V6 |
| Opening on Variables | V7 |
| A letter no section takes | V15 |
| One table's shape | V8 and B1 |
| A value that changes length | V11 |
| The width where Meaning drops | V10 |
| One column either side of it | V10 |
| A wide glyph at the clip boundary | V4 |
| A pad after styled text | V5 |
| The headings' order | B1 |
| A member that registers after another heading | B3 |
| A variable's heading and meaning | B2 |
| Cycling two extensions | V19 |
| shift+tab from Jefferson's tab | V19 |
| No extension has published a variable | V20 |
| An extension registers while the overlay is open | V22 |
| The selected extension disappears | V21 and B13 |
| An extension that published one variable | E1 |
| The sentence at the narrowest whole-art render | V12 |
| A long extension name | V12 |
| Jefferson's own tab | V7 and B13 |
| An extension that published no group and no meaning | B16 |
| An extension that never registered | B12 |
| A meaning carrying a newline | B10 |
| A group carrying an escape sequence | B10 |
| An empty group | B10 |
| A meaning wider than its column | V4 |
| A partly grouped registration | B11 |
| A variable's forms | B6 |
| A variable with no form | B6 |
| A variable that carries a number | B8 |
| A Boolean | B8 and E3 |
| A composed variable | B8 |
| A variable that carries no number | B8 |
| A sum of tenths | B9 |
| A tiny cost | B9 |
| A large non-integer | B9 |
| A negative fraction | B9 |
| A number wider than its column | V13 (15 digits) |
| Moving past a heading | V14 |
| Moving back | V14 |
| k on the first line | V14 |
| j on the last line | V14 |
| An uppercase letter | V15 |
| The marker | V18 |
| A tab change | V16 |
| The highlighted line disappears | V17 |
| Copying a variable | V28 and V29; the wiring to pi's `copyToClipboard`: 7.3, Joel (Migration Plan step 4, "a copy and its confirmation") |
| Copying a form | V28; the wiring to pi's `copyToClipboard`: 7.3, Joel (Migration Plan step 4, "a copy and its confirmation") |
| A copy that settles with no key after it | V39 |
| Any key clears the confirmation | V29 |
| Two quick copies | V32 |
| Three quick copies, then escape | V31 |
| A refused copy and the one behind it | V33 |
| The clipboard refuses | V30 |
| A rejection that is not an Error | V30 |
| Closing | V37, and E1's escape |
| After closing | V37, no frame after escape; 7.3, pi hides it |
| A reload while the overlay is open | E10 |
| A factory that throws | E9 |
| A copy that settles after close | V34 |
| A report while the overlay is open | E7 |
| No live sample | E12 and B14 |
| The footer's timed piece | E8 |
| A then getter that throws | B15 |
| The table is taller than the terminal | E6 (24) |
| A short terminal | E6 and V25 |
| Moving below the last visible line | V27 |
| Below the smallest height | V25 and E6 (4, 3, 2) |
| At the art's threshold | V26 (20) and E6 (22) |
| One row below it | V26 (19) and E6 (21) |
| A terminal with no height reported | V25 and E6 (0) |

### statusline

| Scenario | Task and check |
|---|---|
| Jefferson's table alone | E1's no-extension run |
| An extension's table | E1 |
| The Shows column | E1's `$model` |
| No footer installed | E5 |
| RPC, JSON and print | E4 (the handler's answer and no overlay, in each mode); that JSON and print then show nothing is pi's `noOpUIContext`, unchanged by this change (research-chidi §6) |
| Whatever argument follows | E2 |
| The recall flag while it is true | E3 |
| No column for the two states | E3 |
| An unknown value | E3 |

## 7. Verification, and the check only Joel can make

- [ ] 7.1 **Rerun every scenario's proof against the finished code.**
  `pnpm typecheck`, `pnpm test` and `openspec validate reference-overlay --strict` green, and every
  scenario in the four delta specs re-read against the check the task above names for it, after the
  last code change rather than at the task that first proved it. The pairs are those named in groups
  1 to 6; the ones a later task could have moved are 5.1's transcript assertion, 5.2's eight heights,
  and the export pin in 6.1.
  Each row of the Scenario map is rerun against the finished code.

- [ ] 7.2 **Packing, by command.**
  `pnpm pack --dry-run --json` lists `extensions/jefferson/components/reference/wordmark.ts` and the
  other new source files, and no path under `tests/`; nothing in this change edits `package.json`;
  and `exports["./instruments"]` keeps its path. Measured: the listing held
  `components/reference/{reference-lines,reference-view,wordmark}.ts`,
  `components/variables/headings.ts` and `reference-content.ts`, and no `tests/fixtures/` path. The
  `extension-source-layout` scenarios map to L1 and E11 in the Scenario map.
  Verify: each statement true of this commit's tarball listing.

- [ ] 7.3 **Joel's live check.** His, and ticked by the conductor with his observation in his own
  words; the implementer never ticks it. What he watches for is what Migration Plan step 4 lists. It
  runs with 7.1 and 7.2 green, after the docs pass, at Migration Plan step 4, on the combined release
  after parts 2 and 3; this change's Validate does not wait on it, and the archive (step 5) does.
