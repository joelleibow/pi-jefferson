# Red/green spike: `reference-overlay`

Every check this change's design and delta specs imply is red at `6fa834d` and green on a copy of
the project with the smallest change the design specifies built on it. Nothing was committed,
pushed or staged, and the checkout at `/Users/joelleibow/Projects/pi-jefferson` is untouched apart
from this report and the probe beside it. No model call was made; none was needed.

## How the spike ran

- **Base:** `6fa834d` (`main` plus this change's documents), branch `reference-overlay`.
  `git status` at the start: only `openspec/changes/reference-overlay/` untracked.
- **The copy:** `git archive HEAD` into `/tmp/reference-overlay-spike.vnH41Z` (plus this change's
  directory), `pnpm install --frozen-lockfile` inside it, and the change built there. Node 26.13.1,
  pnpm 12.17.0, pi-tui and pi-coding-agent 1.4.0 (the repo's pin).
- **The pristine base:** a second `git archive HEAD` into `/tmp/reference-overlay-base.FB6hDY` with
  its own install, used only to run the red halves.
- **Commands:** `pnpm typecheck`, `pnpm test`, `node --test tests/<file>.test.ts`,
  `openspec validate reference-overlay --strict`, and `node .pi/marbleization/reference-overlay/probe.mjs <root>`
  (the probe lives in the project's change working directory and runs against whichever root it is given).

Green on the copy:

```
$ pnpm typecheck
$ tsc --noEmit                     (no output: clean)
$ pnpm test
ℹ tests 1096
ℹ pass 1096
ℹ fail 0
$ openspec validate reference-overlay --strict
Change 'reference-overlay' is valid
```

Pristine base, for comparison:

```
$ pnpm typecheck
$ tsc --noEmit                     (clean)
$ pnpm test
ℹ tests 1045
ℹ pass 1045
ℹ fail 0
```

## The checks

### A. Capability probe (9 checks) — `probe.mjs`

Each check drives the public entry point the capability is about, so the same file runs against
both roots. Base: `0/9 checks pass`. Copy: `9/9 checks pass`.

| ID | Check | Red at the base | Green on the copy |
|---|---|---|---|
| A1 | The text report's file is deleted | `variables-report.ts still exists` | `PASS` |
| A2 | A registration's `group` and `meaning` survive adaptation | `group is undefined` | `PASS` |
| A3 | `format.ts` exports `numberOf`, and it gates a Boolean | `numberOf is not exported` | `PASS` |
| A4 | `containVariable` contains a provider throw and records one fault | `containVariable is not exported` | `PASS` |
| A5 | `headings.ts` holds R6's eight headings in order | `Cannot find module .../headings.ts` | `PASS` |
| A6 | `wordmark.ts` holds the 72 x 6 art and its three stops | `Cannot find module .../wordmark.ts` | `PASS` |
| A7 | `referenceContent` gathers the eight headings and the `Number` column | `Cannot find module .../reference-content.ts` | `PASS` |
| A8 | `createReferenceView` budgets its rows and clips inside the frame | `Cannot find module .../reference-view.ts` | `PASS` |
| A9 | The frame and the art take the theme's colour mode | `Cannot find module .../reference-view.ts` | `PASS` |

### B. The content builder — `tests/reference-content.test.ts` (15 checks)

Red at the base: the file's first import does not exist.

```
$ node --test tests/reference-content.test.ts        (pristine base, test file copied in)
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
  '/private/tmp/reference-overlay-base.FB6hDY/extensions/jefferson/components/variables/headings.ts'
ℹ pass 0
ℹ fail 1
```

Green on the copy: `ℹ pass 15 / ℹ fail 0`. B1–B15 are R1–R15 in the file, in order: the eight
headings once each and in R6's order; every shipped variable's heading and meaning pinned; the token
counts gathered under `Tokens, this session` above `Tokens, last turn`; a text variable's heading
and meaning end to end from a `jefferson:registration` payload; a composed variable's heading,
meaning and composed `Shows`; `$path`'s three forms in declaration order with their own values, a
blank `Number` and a blank `Meaning`; a provider's form copy text `$<ext>.<name>|<form>`; the
`Number` column for a number, a Boolean, a composed variable and no number; D5's nine number cases
including `1.5e+30`; a provider's group and meaning collapsed to one line; a partly grouped
registration's ungrouped variables first; an instruments-only registration getting no tab; a source
that is gone answering Jefferson's tab; a released sample reading nothing and recording nothing; and
the escaping `then` getter blanking one line with exactly one warning.

### C. The view — `tests/reference-view.test.ts` (31 checks)

Red at the base: `Cannot find module .../components/reference/reference-view.ts` (`ℹ pass 0 /
ℹ fail 1`). Green on the copy: `ℹ pass 31 / ℹ fail 0`. C1–C31 are V1–V31: the opening tab, the
column header once and the keys offered; D2's worked column plan at 120, 76, 69, 68, 41, 35 and 29;
`Meaning` at 69, gone at 68, present at 70 with the other three at both; a value's length moving no
column; a wide glyph at a clip boundary; a pad after styled text; tab and shift-tab wrapping;
Jefferson's tab alone; the source list read every frame and a disappeared source falling back; a
source registering while open; `j`/`k`/arrows skipping headings and wrapping; an uppercase letter and
a letter no section takes doing nothing; a tab change moving the highlight; a vanished highlight
falling back; the marker and the theme's selection style; `enter` and `c` copying a variable and a
form; the confirmation lasting until the next key; a refusal's message and the fixed one for a
non-`Error`; three quick copies with escape (A and C reach the clipboard, B never does, no frame
after escape); a copy settling after close; `dispose()` idempotent; one content call per render and
none from a key; the builder's fallback tab; D3's height table from 1 to 20 usable rows and
`rows()` undefined reading 8; the art at 20 and not at 19; the body scrolling to keep the highlight
with the hints above the bottom edge; the sentence at 76 and a 45-character name keeping
`$<name>.<variable>`; the art whole at 76 and clipped at 75 with both edges; every line exactly the
render width from 4 columns down to 1; 256 colours drawing no 24-bit code; and the frame's stops,
even spacing and rounded corners.

### D. The art — `tests/wordmark.test.ts` (4 checks)

Red at the base: `Cannot find module .../components/reference/reference-view.ts`. Green:
`ℹ pass 4 / ℹ fail 0`. W1 the art file's shape; W2 the header compared character by character and
colour by colour with `tests/fixtures/wordmark-half.json` (the handed-off grid, copied unchanged);
W3 the three stops' exact codes and the magenta stop at column 29; W4 the art in 256 colours.

### E. The command, the harness and the lifetimes — `tests/jefferson.test.ts`

Red at the base, with the copy's harness and test file run against the base's extension:

```
$ node --test --test-name-pattern="jefferson command opens|argument changes nothing|P1 a flag" \
    tests/jefferson.test.ts
✖ the jefferson command opens the reference overlay on Jefferson's tab
  AssertionError [ERR_ASSERTION]: the reference writes nothing into the transcript
✖ the command's argument changes nothing
  AssertionError [ERR_ASSERTION]: an argument asks for nothing else
✖ the Shows column is the variable's own text
  AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value
ℹ pass 0
ℹ fail 3
```

(The third title was `P1 a flag's Shows line stays the variable's own text` in that run; the copy's
version renames it for the requirement the change leaves standing.)

Green on the copy: `ℹ pass 68 / ℹ fail 0` for the whole file, including:

| ID | Check |
|---|---|
| E1 | The command opens the overlay: `overlay: true`, the one options object (`center`, `90%`, 76, 1), Jefferson's four-column table, taiknr's tab reached with `tab`, and no version drawn |
| E2 | An argument changes nothing |
| E3 | The `Shows` column is the variable's own text, through the overlay, with no `active`/`inactive` column |
| E4 | Outside TUI mode the command answers the no-footer line and opens no overlay |
| E5 | A released footer answers the no-footer line and opens no overlay |
| E6 | D3's height table through the harness at 24, 22, 21, 6, 4, 3 and 2 terminal rows, with the margin read from the options the command passed |
| E7 | A provider's report redraws the overlay with no key pressed: `session.repaints()` rises by one and the next frame shows the new value |
| E8 | The overlay leaves the footer's timed piece alone: five frames arm no timer and clear none |
| E9 | A rejected `custom()` is reported once as a warning, and pi keeps running |
| E10 | The command does not await the overlay's promise: two `/jefferson` runs open two overlays while the first is still open |
| E11 | The export pin: the report's line is gone, every new file's exports are pinned, and `containVariable` and `numberOf` join their files' lines |

### Pins (checks already green at the base)

The 1045 tests at `6fa834d` pass unchanged on the copy, and they are the pin for everything the
change must not move: the footer's rows and width plans, the format language and its number
modifiers, the registration vetting, the timed piece's timer, thresholds, the notice path and the
renderer's framing. Two scenarios of the living `statusline` spec are pinned through the new seam
instead of the retired report: "The Shows column is the variable's own text" (E3) and "An unknown
value" (B14's blank `Shows`). No check in B, C, D or E was already green at the base.

## Mutations the tests catch

Each was applied to the copy, run, and reverted; the suite was green again afterwards.

| Mutation | What failed |
|---|---|
| The art's middle stop moved from 0.41 to 0.5 | `row 2, column 29's colour` (W2) |
| One glyph changed in the art's first row | `row 0, column 2's character` (W2) |
| One art row dropped | `six rows` (W1) |
| A trimmed art row left unpadded | `every row is 72 characters` (W1) |
| The exponent guard removed from the number writer | `1.5e+30 writes 1.5e+30` (B9) |
| `collapse` removed from provider text | `the control characters are spaces, and the edges trimmed` (B10) |
| The closed flag not checked by a settled copy | `and nothing asks for a frame after escape` (C19) |
| A column sized from a sampled value | `Shows starts after Variable at 120` (C2) |

## The smallest change the design specifies

Built on the copy, in this order, each with its own test: `components/variables/headings.ts` and the
heading and meaning on each of the twelve datum files; `group`/`meaning` on the contract, the copy
table and the vet; `adaptProvidedVariables` carrying them; `numberOf` out of `resolveFormat`'s
closure; `contained` and the new `containVariable` over it; `components/reference/reference-lines.ts`;
`components/reference/wordmark.ts` generated from the handed-off grid (verified equal to it column by
column) with `tests/fixtures/wordmark-half.json`; `reference-content.ts`; `components/reference/reference-view.ts`;
`startup.ts` opening the overlay with the one options object; the harness's `custom` and `terminal`;
`themeFor`; the rewritten command tests and the export pin; `variables-report.ts` and its test
deleted.

## Questions

None asked. Two choices the contract leaves open are visible to a user, and both are recorded under
Gaps with the option taken, because the spike ships nothing and `tasks.md` is where Implement meets
them.

## My calls

- `Number` and `Variable` columns carry their two-column gap inside the width the plan gives them, so
  `Shows` and `Meaning` are pure text widths. This is what makes D2's worked table add up to
  `inner − 2` at every width.
- `gather` compares groups after `collapse` and `trim`, so two groups that differ only in control
  characters are one heading. D9 says collapse and trim; the merge falls out of it.
- The body fills every row left over with blank lines, so the frame does not move between tabs or
  when a source registers.
- `startup.ts` captures `liveSample` in a local before building the content closure, because the slot
  is optional by type and the handler's guard reads it once anyway. The closure still calls it per
  frame.
- The view clips every framed line's content to the inner width, not only the art, so a header or a
  table line cannot leave a line for pi's compositor to slice at 4 columns.
- A copy's rejection is handled where the copy starts, and the confirmation and the frame request are
  the only things behind the closed flag; a waiting copy still starts after a refusal.
- The harness's fake `custom` hands the overlay `themeFor("truecolor")`, while the footer keeps
  `fakeTheme()`; the two fakes serve different callers and the overlay needs the real `Theme`.

## Docs for Bambadjan

Every sentence below is false or incomplete once this change lands.

- `README.md:19` — "Then run `/jefferson`. It lists every variable a format may name, and what each
  one shows now: Jefferson's own first, then one table for each extension that provides variables.
  With no footer installed, it says that instead." It now opens an overlay over the transcript,
  Jefferson's variables under eight headings, each extension on its own tab reached with `tab`, and
  `esc` closes it. The no-footer sentence is unchanged.
- `docs/extension-authors.md:16` — "A user lists your variables, and the text each one shows now, with
  `/jefferson`: a table headed with your extension's name, as `$taiknr`, and one line per variable. An
  extension that registered no variables prints no table." The tab is labelled with the registered
  name (`taiknr`, not `$taiknr`), opens with `Write them as $<name>.<variable>, from your extension
  "<name>".`, lists each name in full, and draws a `Meaning` column.
- `docs/extension-authors.md` — the variable-declaration reference never mentions the two new
  optional keys, `group` (the heading a variable is listed under) and `meaning` (one line saying what
  it shows), nor that a composed variable may carry them and that a non-string value refuses the
  registration.
- `docs/extension-authors.md:218` — "Your variable keeps its own text, `/jefferson` shows that text"
  stays true; the sentence around it reads as though `/jefferson` were still a printed table.
- `docs/instruments.md:76` — "`/jefferson` is the live list: every variable a format may name and the
  text each one shows now, the table above first, then one table for each extension that provides
  variables." The overlay is the live list, and per D15 this table stops restating what each variable
  means and points at the `Meaning` column instead.
- `ARCHITECTURE.md` — the file list gains `reference-content.ts` (the reference's per-frame content,
  directly under `extensions/jefferson/`) and `components/reference/` (the frame, the art, the table
  and the keys); the Startup paragraph's account of the `/jefferson` command is now "opens the
  reference overlay, without awaiting its promise"; and the import rules gain the one seam the design
  names (`startup.ts` hands the view `copyToClipboard`).
- `AGENTS.md`, "Adding an instrument" — the shared set's rule is incomplete: a new datum now also
  gives each of its variables a heading from `components/variables/headings.ts` and a one-line
  meaning, because the reference draws both.
- `docs/adr/0033-the-text-report-retires.md` — the change's own ADR (design D14) is not written yet;
  the docs pass writes it.

## Not verified

- Nothing exercises pi's real compositor or overlay layout: the transcript scenarios ("a streamed turn
  under the overlay", "after closing"), the real `resolveOverlayLayout` geometry, and what a real
  terminal does with the frame's 24-bit and indexed colours. The height checks assert the line count
  against the `margin` in the options the command passed, which is the approach D13 states.
- `copyToClipboard` itself is never called: every copy check drives the view's `copy` seam with a
  fake, so the real clipboard's messages and timing are unproven.
- The spec's "MUST NOT be handed the store" is true by construction (the view's inputs carry no
  store) but no test asserts the absence.
- `themeFor`'s token list is copied from pi's `THEME_TOKENS`, which the package does not export; no
  check compares the copy with the host, so a pi bump that adds or renames a token would not fail a
  test (see G1).
- No model call was made.

## Gaps

**G1 — the theme helper's token list is a new pin with no check.** `tests/fake-theme.ts`'s
`themeFor(mode)` must build pi's real `Theme` from all 49 foreground and 7 background tokens, and
`THEME_TOKENS` is not exported from the package root (Chidi §5). The list is copied into the helper
with a comment; nothing compares it with the host, so a pi bump that adds a token would leave the
helper short while every test still passes. D13 says "from every foreground and background token"
without saying where the names come from. Evidence: `tests/fake-theme.ts`; `research-chidi.md` §5.

**G2 — the hints row's colour is not settled, and `dim` cannot be used.** D10 gives the hints row's
literal and no colour. The obvious choice is `theme.fg("dim", …)`, but `dim` is also a modifier name,
and the existing test "every modifier name is spelled once, in format.ts's table" refuses the literal
in any other file. I drew the hints in `muted` (and the confirmation in `warning`). If `dim` is what
the overlay should look like, either that test needs the reference excluded or the hints need another
way to reach the token; both are someone else's call. Evidence: `tests/jefferson.test.ts`,
"every modifier name is spelled once"; `reference-view.ts`'s hints line.

**G3 — the harness hands the overlay a different theme than the footer.** D13 says the fake `custom`
calls the factory with "the same fake TUI the footer gets", which it does. The theme cannot be the
same: `fakeTheme()` is a `Pick<Theme, "getFgAnsi" | "getBgAnsi" | "style">` with nine tokens and no
`fg`, and the view needs `fg` and every token it names (`accent`, `muted`, `warning`, `text`,
`selectedBg`). The harness's `custom` therefore hands `themeFor("truecolor")`. Design says nothing
about the theme here; the choice is invisible to a user, but it is a second theme path in the tests.

**G4 — D8's content function is captured, not called at the call site.** D8 writes
`(source) => referenceContent(liveSample(), registry.variableSets(), source, record)`. The handler
must read the sample once to keep its no-footer guard, so `startup.ts` binds `const sample =
liveSample` after the guard and calls `sample()` per frame. Behaviour matches the design's intent
(one sample per render, live across frames); the shape differs from the sentence.

**G5 — every framed line clips, not only the art.** D1 states the art's clip inside the frame. At
inner width 0 (a 4-column render) a table line built from the gutter alone was six columns wide and
would have been sliced by pi's compositor. The view now clips every framed line's content to the
inner width before padding. This is stricter than the design says and is what the spec's "no line is
left for pi's compositor to slice" requires; the design should say it.

**G6 — below 41 columns the `Number` header itself clips.** D2's table keeps the `Number` column at
35 (6 columns, of which 2 are its gap) and 29 (0). With a 4-column text width the header draws
`Num…`, so the spec's "the four column names appear once" is true of the table's shape but not of
what a reader sees at those widths. The spec's narrow-width scenario speaks only about `Meaning`, so
nothing is false; a reader may still be surprised. D2's own text ("Number's 12 columns are 10
columns of text plus its gap") is what produces it.

**G7 — the first key after opening does nothing until a frame has been drawn.** The view reads its
source names and line names from the last render (D10), so `tab`, `j` and `c` are no-ops before the
first `render`. pi always renders before it hands a key, so this is invisible in pi; a harness or unit
test must render once first, which cost me one red herring in the command test.

**G8 — the escaping `then` getter is only contained where the design puts the boundary.** B15 proves
it through `adaptProvidedVariables` and `referenceContent`. A provider whose `forms` getter throws is
not covered by that test: the adapter builds a fresh `forms` record from the payload copied at
arrival, so no provider getter runs there, but nothing states that, and a future adapter change could
move it inside the containment silently.

**G9 — `containProvided`'s refactor has no new test of its own.** It now delegates to `contained`, and
the existing tests for the outer boundary (its `fills` fallback, its `render` fallback, its
namespace sentence) are the proof; the design says its behaviour is unchanged. They pass unchanged,
which is the pin the design asked for, but no test names `contained` itself.

**G10 — the statusline delta's REMOVED requirement leaves a test title behind.** The living test was
called `P1 a flag's Shows line stays the variable's own text`, naming a requirement the change
removes. It is renamed to the surviving requirement's words in the copy. Implement must carry that
rename, or the suite will name a rule that no longer exists.
