# Design

## Context

`/jefferson` samples the store once and prints a two-column text report into the transcript
(`extensions/jefferson/variables-report.ts`; `startup.ts:133-134`; `research-eleanor.md`). Joel
ruled that it becomes an overlay instead (R1), and approved the shell before this design started:
the frame in the wordmark's gradient (R2), the hand-drawn wordmark as the header (R3), sections on
letter keys with source tabs (R5), and one table per source with four columns and live values (R6,
R13). `proposal.md` says why the reference moves; this design says how, and `specs/` states what a
user observes.

**What already exists, and is reused rather than rebuilt.**

- The registry holds each accepted variable set in registration order, Jefferson's first
  (`registration.ts`; `research-eleanor.md`).
- `format.ts` resolves a variable's own text, holds `collapse` for provider text, and keeps the rule
  for the number a number modifier reads as a closure inside `resolveFormat` (`format.ts:675-688`).
- The store's `sample()` is one synchronous read, and `startup.ts` already holds it as `liveSample`
  (`startup.ts:179`; `research-eleanor.md`).
- `components/instruments/instrument-binding.ts` holds `containProvided`, the outer boundary that
  keeps a provider's throw from leaving an instrument's render (`instrument-binding.ts:330-356`).
- pi publishes everything the overlay needs: `ctx.ui.custom(factory, { overlay, overlayOptions })`,
  `matchesKey`, `copyToClipboard`, `truncateToWidth` and `visibleWidth`, and a `Theme` that
  downgrades colour by the mode pi chose (`research-chidi.md` §1, §2, §4, §5, §7).
- The approved art and the approved lab are in `handoff/`: `wordmark-half.json` is 72 columns by 6
  rows, its colour is a fact about the column alone, and its rows are 28, 70, 72, 72, 72 and 5
  characters long before padding (`plan-context.md`; `michael-council-rulings.md`, the art's oracle).

**Constraints that shape the approach.**

- The overlay only reads. It calls neither `store.expireAt` nor `store.rendered()`, starts no timer
  and no subscription (`michael-orientation.md` traps 2 and 3). Frames come from pi: every push
  already requests one (`footer-setup.ts:30`), and pi composites every visible overlay on every
  frame (`research-chidi.md` §1; `council.md`, ruling 12). The one frame the view asks for itself,
  after a copy settles, is D11's and D12's.
- No new configuration key, and no change to warnings, to the footer, to the store or to the
  registered names (`michael-orientation.md` §2).
- The published contract keeps its path and its CI pin, and the two new keys are additive and
  optional (`michael-orientation.md` §2).
- `AGENTS.md`: erasable TypeScript only; `.ts` on every relative import; CI on Node 22 and Node 26,
  so no pinned string may come from `Intl`; a pad needs a reset; measure columns, never characters.
- ADR 0009: a source file directly under `extensions/jefferson/` is shared logic or process flow, a
  file inside a `components/` directory is one part's own logic, and a grouping directory imports
  only its own directory, the types of `data/`, the contract's types and host packages.
- Users and extension authors read "row" and "instrument" (ADR 0015). The one new word a user meets
  is "Meaning", a column name.
- This change moves and separates no source file: it adds files and deletes one. So the two
  restructure proofs — "A layout change preserves behavior and the configuration surface" and "The
  existing tests are the proof of unchanged behavior" — do not apply (`council.md`, ruling 3).
- Part 1 of three stacked changes (R17). R1–R9, R11 and R13–R16 are here; R10 is part 2 and R12 is
  part 3, and no placeholder for their keys ships.

## Goals / Non-Goals

**Goals:**

- `/jefferson` opens the reference over the transcript in pi's terminal mode, and the text report
  and its file are gone.
- One section, Variables on `v`, drawn as the frame and the approved header, with one table per
  source, four columns, Jefferson's eight headings, and a form's line under its variable.
- Values live: one sample per frame, every line read from it, no timer and no subscription.
- A highlight that moves with arrows and `j`/`k`, copies with `enter`/`c`, and closes on escape —
  on laptop and monitor widths, and inside whatever height the terminal reports.
- The provider contract gains two optional keys, `group` and `meaning`, carried from a registration
  to the table, vetted like every other member and documented for extension authors.
- Every new fact in one home: the width in one overlay-options object, the height in one budget,
  the number rule in one exported function, the headings in one file, the approved art in one
  fixture.

**Non-Goals:**

- The `i`, `r` and `m` sections, their key hints, and the Rows and Modifiers content (R10, R12,
  R17).
- Any cost per model (R15), any new configuration key, and any change to warnings, the footer, the
  store or the registered names (`michael-orientation.md` §2).
- A phone layout, a version in the header, and the sextant art (R3, R4).
- taiknr and its own report (R1).
- A scroll indicator, mouse and wheel handling, and any cache of drawn lines (`council.md`,
  rulings 11 and 22).
- A mode that prints the report: no mode reached it except the terminal (`michael-orientation.md`
  trap 1).
- The project documentation (`README.md`, `docs/`, `ARCHITECTURE.md`) and the retirement ADR, which
  the docs pass writes after the implementation is approved.
- `$bar(...)` and `$timed(...)` as reference rows (R12, part 3).

## Module & File Placement

The reference has two homes: what it shows is built by a process-flow file directly under
`extensions/jefferson/`, and how it is drawn is a component directory of its own. That split is
ADR 0009's frame, and the deltas state it ("The grouping directories are the ruled ones", "The
reference's content builder sits directly under extensions/jefferson/").

**New files.**

| Path | Single responsibility | Imports | Export pin |
|---|---|---|---|
| `extensions/jefferson/reference-content.ts` | Builds one frame's content: the source list, and the visible source's lines, from one sample and the registry. It holds no drawing and no state. | `./format.ts` (the text resolution the report used, `collapse`, and the extracted number rule), `./components/reference/reference-lines.ts` (types), `./components/instruments/instrument-binding.ts` (the new `containVariable`), `./faults.ts` (`Fault`, types), `./registration.ts` and `./data/session-data-store.ts` (types), `./instrument-contract.ts` (types), `./components/variables/variable.ts` (`OWN_EXTENSION`, `variableKey`, and the `InternalVariable` type) — the builder sits directly under `extensions/jefferson/`, so it may read another home; no file in `components/reference/` may | `referenceContent`, with the note that it supplies no instrument's content |
| `extensions/jefferson/components/reference/reference-view.ts` | Draws the frame, the header, the tab strip and the table inside the usable rows it is handed, and turns keys into highlight, copy, tab and close. It holds the highlight, the selected source's name, the scroll offset, the confirmation, and the last render's ordered selectable names and source names, and reads no terminal, no margin and no TUI. | `@earendil-works/pi-tui` (`matchesKey`, `mixColors`, `parseColor`, `truncateToWidth`, `visibleWidth`, and the `Component` type), `@earendil-works/pi-coding-agent` (the `Theme` type), `./reference-lines.ts`, `./wordmark.ts` | `createReferenceView` |
| `extensions/jefferson/components/reference/reference-lines.ts` | The plain shapes the builder hands the view: D8's five types, `ReferenceSource`, `ReferenceHeading`, `ReferenceLine`, `ReferenceTab` and `ReferenceContent`. Types only, so it contributes no runtime key, as the contract does. | nothing | — (types strip to nothing) |
| `extensions/jefferson/components/reference/wordmark.ts` | The approved art: six character rows, one colour per column, and the three stops the frame runs. Literals only, so nothing about the drawing depends on a theme. | nothing | `WORDMARK_ROWS`, `WORDMARK_COLUMNS`, `WORDMARK_STOPS` |
| `extensions/jefferson/components/variables/headings.ts` | The eight heading strings, each written once, for the datum files to import. | nothing | `HEADINGS` |
| `tests/fixtures/wordmark-half.json` | The approved grid exactly as handed off: characters and literal per-character hex. The oracle the art is tested against. | — | — |
| `tests/reference-content.test.ts`, `tests/reference-view.test.ts`, `tests/wordmark.test.ts` | The builder's behaviour, the view's behaviour, and the art against the fixture. | — | — |

**Changed files.**

- `extensions/jefferson/startup.ts` — the command opens the overlay, and hands the view the
  `ReferenceViewOptions` D8 declares: the theme pi hands the factory, `rows` and `requestRender`
  (D1), the content function (D8), `copyToClipboard`, and `close`, which calls pi's `done`. `rows` is
  the terminal's rows less the overlay-options object's margins, floored at 1, and `undefined` when
  no positive height is reported, and `requestRender` calls the TUI's own. The `custom()` rejection
  is the handler's `.catch` (D11) and never reaches the view. It holds the one overlay-options
  object, and hands the builder the fault ledger's record. The handler keeps its existing guard
  (`startup.ts:127-131`): a sample
  with no `sampledAt` answers "pi-jefferson — no statusline footer is installed." and opens no
  overlay. It adds no mode check (`council.md`, ruling on modes).
- `extensions/jefferson/instrument-contract.ts` — `group` and `meaning` on the part of
  `ContractVariable` both kinds share, so a composed variable takes them too
  (`instrument-contract.ts:37-46`).
- `extensions/jefferson/registration-listener.ts` — `VARIABLE_COPY` gains both keys, which its
  `satisfies Record<keyof VariableDeclaration, MemberCopy>` forces, and `variableMemberFault` gains
  the two string checks, which nothing forces. The check sits right after the loop over `text`,
  `number` and `foreground`: a loop over `group` and `meaning` that refuses any value other than
  `undefined` and a string, so `null` is refused rather than read as absent.
- `extensions/jefferson/components/instruments/instrument-binding.ts` — `adaptProvidedVariables`
  carries both keys into the adapted variable in its text branch and in its composed branch. The
  outer boundary keeps one rule, one unexported function `contained(run, absent, report)`: run what
  may reach provider code, and on a throw report and answer the absent value. `containProvided`'s
  `fills` and its `render` both call it, and its behaviour and its namespace sentence are unchanged,
  as the living "The boundary follows the variable" pins them. The variable's fault scope
  (`variable:<extension>.<name>`) and its subject sentence (`<extension>'s variable <name>`) leave
  `adaptProvidedVariables` for module-level functions, so the adapter's guard and the new export use
  them both. The one new export is
  `containVariable<T>(extension, name, record: (fault: Fault) => void, read: () => T, absent: T): T`:
  it runs `read` inside `contained` and, on a throw, records
  `{ scope: variable:<ext>.<name>, kind: "throw", part: "<ext>'s variable <name> threw" }`, which is
  the adapter's own throw fault for that variable, so the ledger tells it once whichever boundary
  saw it first.
- `extensions/jefferson/format.ts` — the rule for the number a number modifier reads leaves
  `resolveFormat`'s closure and becomes the exported
  `numberOf(variable: InternalVariable, readings: Readings): number | undefined`, which
  `resolveFormat` and the builder both call (D4).
- `extensions/jefferson/components/variables/` — each datum file (`model.ts`, `thinking.ts`,
  `context.ts`, `messages.ts`, `tokens.ts`, `cost.ts`, `rebilling.ts`, `session.ts`, `path.ts`,
  `branch.ts`, `status.ts`, `notice.ts`) gives each of its variables a heading from `headings.ts`
  and a one-line meaning.
- `tests/jefferson.test.ts` — the command's tests rewritten against the fake `ui.custom`; the
  export pin loses `variables-report.ts`, gains every new source file, and gains `containVariable`
  on the `instrument-binding.ts` line; and L1, the reference's import rule.
- `tests/session-harness.ts` — `CommandContext`, built from the session's own mode, with `notify`
  and `custom`; `command`, `overlays` and `terminal` on the session; `overlayRejects` on its
  options; and the one fake TUI `setFooter` and `custom` share, carrying `rows` and `columns`
  (D13).
- `tests/fake-theme.ts` — gains `themeFor(mode)`: pi's real `Theme` in either colour mode, its token
  names pinned to the host's `ThemeColor` and `ThemeBg` (D13).

**Deleted:** `extensions/jefferson/variables-report.ts`, `tests/variables-report.test.ts`, and the
report's line in the export pin. The builder takes the report's three jobs over: resolving each
variable's text through `format.ts`, collapsing and trimming it, and leaving out a set with no
variable.

**Why the builder cannot live in `components/reference/`.** The grouping rule bars a directory in
`components/` from importing `format.ts`, the registry or configuration loading. The builder reads
all three, and part 2's content reads the configuration, which ADR 0009 forbids `components/` to
import at all. It is the reference's per-frame flow — what the reference shows, gathered from the
registry, the readings and `format.ts` — which is exactly what ADR 0009 calls process flow, and the
same slot `variables-report.ts` held for the report.

**The alternative it beat:** the builder inside `components/reference/` with the grouping rule's
import list relaxed for that directory. Rejected: relaxing a rule this change does not own, to move
one file inward, would let every later `components/` file reach `format.ts` too, and part 2 needs
the configuration in the same home anyway. The seam is the one the rule already allows, and the
rule stays as it is.

**How dependencies point.** The view depends on its own directory, on pi-tui and on the host
package; it depends on nothing of Jefferson's outside its directory. The builder depends inward on
`format.ts`, the registry and the binding's variable boundary, and on the view's types.
`startup.ts`, the composition root, is the only file that knows both, and the only file that names a
process API (ADR 0011): it imports `copyToClipboard` and hands it to the view as a function, as it
already hands the data feed `homedir`, the clock and the scheduler (`startup.ts:5`, `:20-23`,
`:166`). That is the change's one seam, and it is not a test-only seam: it puts an operating-system
effect in the one file that names process APIs, and the tests merely benefit.

**Why no existing home can hold the new files.** `components/variables/` holds the variable model
and the datum groups; the reference draws a table, not a variable. `components/row/` holds the
footer row's types, width plan and renderer; the reference's table is not a row and its width plan
answers a different question. `components/visuals/` holds the two visuals a format may write. None
of them may import `format.ts` or the registry, which the builder must. The art is the reference's
own drawing, so it belongs beside the view rather than at the load root, where a second reader would
have to find it.

## Decisions

### D1. The overlay's geometry, in one object

**Decision.** `startup.ts` holds one `overlayOptions` object, the only home of the overlay's
geometry: `{ anchor: "center", width: "90%", minWidth: 76, margin: 1 }`. No `maxHeight`: the
overlay budgets its own rows (D3). Two of the view's inputs (D8's `ReferenceViewOptions`) are
geometry closures: `rows: () => number | undefined`, over `tui.terminal.rows`,
returning that count less the object's `margin` above and below, floored at 1, and answering
`undefined` when the terminal reports no positive height; and
`requestRender: () => tui.requestRender()`. The view reads no terminal, names no margin and names no
TUI. Every line the overlay returns is exactly the render width. From 4 columns up, the inner text
is truncated to the render width − 4 and both edges are drawn, so nothing is left for pi's
compositor to slice. Below 4 — a terminal under 6 columns — each line is the 4-column framed line
clipped by columns to the render width, so the right edge is dropped and nothing is left for the
compositor to slice either. That width is below R4's laptop and monitor target, and is accepted, as
the one-row terminal is (D3).

**The frame's colour, per column.** Each top and bottom edge draws the approved lab's ramp
(`handoff/dragon-lab.ts.txt:34-41`, `:127-131`). For a top or bottom edge's column `i` of an
`n`-wide edge: `t = n ≤ 1 ? 0 : i/(n − 1)`; `at = min(2 − 0.0001, max(0, 2t))`, `k = floor(at)` and
`f = at − k`; the colour is
`mixColors(parseColor(WORDMARK_STOPS[k]), parseColor(WORDMARK_STOPS[k + 1]), f, "srgb")`, drawn
through `theme.style`. The left edge takes the first stop and the right edge the last, and the
corners are `╭ ╮ ╰ ╯`. Measured: with `"srgb"` this matches the lab's SGR at every edge position of
every width from 1 to 240 (28,920 positions); `mixColors`' default, OKLCH, differs on 27,318 of
them, so the argument is required.

**Reason.** The art is 72 columns and the frame adds four (edge, space, inner, space, edge), so 76
is the narrowest render that shows the approved art whole, and R3 with R4 decides that the art shows
whole at laptop and monitor widths (`council.md`, ruling 4). `center` and margin 1 keep the look
Joel approved in the lab. 90% rather than the lab's 80% because above 76 a larger share only gives
`Meaning` more room, and `Meaning` is the column carrying the words. Clipping inside the frame
answers the measured compositor behaviour: a line wider than the overlay is sliced at the overlay's
width, which drops the right edge (`research-chidi.md` §7; `tui.js:1037`).

The margin is why the view is handed usable rows rather than the terminal's own. pi gives an overlay
at most the terminal's rows less its top and bottom margin (`tui.js:872-873`), and it pins the
overlay's top row to the top margin whether or not `maxHeight` is set (`tui.js:945`), so a component
taller than that loses its last lines. Measured with this object: returning the terminal's row count
hides the last line at 24 rows and at 2 rows, while returning the rows less 2 shows every line at
24, 20, 4, 3 and 2 rows.

**Rejected.** The lab's `width: "80%"` and `minWidth: 70`, which clips the 72-column art inside a
four-column frame. Leaving clipping to pi, which cuts the right edge off the art's rows. A
`maxHeight`, which slices from the bottom and would drop the key hints (`research-chidi.md` §1).

### D2. The column plan, as numbers

**Decision.** The inner width is `max(0, render − 4)`, and the plan is computed from the tab's fixed
facts alone. Every table line — the column header, each heading and each selectable line — carries a
2-column gutter: the highlighted line's holds `→ `, and every other one is two spaces. That is pi's
select-list convention (`select-list.js:138` in 1.4.0, `:147` in 1.7.0), so the columns share
`max(0, inner − 2)` columns:

1. `Variable` takes the longest displayed `Variable` text plus 2 columns, and never less than its
   header, `Variable`, plus its gap, and never more than the shared width. A form's line counts
   with its 2-column indent (D8).
2. `Number` takes `min(12, the width left)`: 10 columns of text with its 2-column gap.
3. The remainder is what is left after those two.
4. When the remainder is at least 28, `Shows` takes `min(32, remainder − 20)` and `Meaning` the
   rest. 28 reserves `Shows`' minimum of 8 as well as `Meaning`'s 20.
5. Otherwise `Meaning` drops, and `Shows` takes the remainder when it is at least 8.
6. Otherwise `Shows` drops, and the columns left over are blank.

The give-way order is therefore `Meaning`, `Shows`, `Number`, `Variable`: `Variable` clips only when
the shared width cannot hold its longest name.

Worked numbers, measured, with the tab's own longest name in brackets, as `Variable` / `Shows` /
`Number` / `Meaning`, where — means the column is gone:

Jefferson's tab (longest name `$turnCacheWriteTokens`, 21 columns):

| Render | `Variable` | `Shows` | `Number` | `Meaning` |
|---|---|---|---|---|
| 120 | 23 | 32 | 12 | 47 |
| 76 | 23 | 15 | 12 | 20 |
| 69 | 23 | 8 | 12 | 20 |
| 68 | 23 | 27 | 12 | — |
| 41 | 23 | — | 12 | — |
| 35 | 23 | — | 6 | — |
| 29 | 23 | — | 0 | — |

`taiknr`'s tab (longest name `$taiknr.taiknrLessTotalDollars`, 30 columns):

| Render | `Variable` | `Shows` | `Number` | `Meaning` |
|---|---|---|---|---|
| 120 | 32 | 32 | 12 | 38 |
| 78 | 32 | 8 | 12 | 20 |
| 77 | 32 | 27 | 12 | — |
| 76 | 32 | 26 | 12 | — |

`Meaning` shows from a render width of 69 on Jefferson's tab, the tab the overlay opens on, and from
78 on `taiknr`'s. 69 is the width the spec's "The width where Meaning drops" names. On Jefferson's
tab, `Number` narrows below 41 and is gone at 29; only then does `Variable` clip, and the copied
name is still the whole name. A text column clips with `…`. A column's header is text in that column
and clips with it: at a render of 35 on Jefferson's tab, where `Number` has 4 columns of text, its
header reads `Num…`, and at 29 it is gone with its column. The pad is computed from the clipped
text's own width with `visibleWidth`, after a reset.

**Reason.** R6 makes the screen the trigger for dropping `Meaning`, so no width may come from a
value; a width read from live values would move as the values do, and `Meaning` could vanish and
return while the user reads (`council.md`, ruling 5). `Number`'s 12 columns are 10 columns of text
plus its gap. That holds the numbers Jefferson's own variables write in an ordinary session
(measured: `93.17073170731707` writes `93.170732`, and `123.456789` writes `123.456789`). A written
number wider than 10 columns clips with `…`, as every text column does (measured: `123456789012345`
draws `123456789…`, 10 columns), because the column's width comes from fixed facts and no value may
widen it (`council.md`, ruling 5). Examples are a session cost of $1,000 or more with its six
decimals, which writes 11 columns (`1234.567891`), and a provider's 15-digit count. `Meaning`'s 20 is about three words, the least that says anything, and
`Shows`' 8 is the longest short value (`deciding`). `Shows`' cap of 32 holds a model name or a path
form's value at a laptop width. `Variable`'s rule keeps a name copyable in full (R9), which is why
it gives way last, after `Number`, as the spec orders, and `Meaning`'s 28 is why it gives way first
without taking `Shows` with it at the boundary.

**Rejected.** Sizing any column from the content the frame sampled, which is what
`variables-report.ts:64` did harmlessly because it printed once. A fixed `Variable` width, which
would clip a long extension's names while `Meaning` still had room.

### D3. The height budget

**Decision.** The view budgets the usable rows D1 hands it — the terminal's rows less the overlay's
top and bottom margin — read once per render. One layout order serves every height: the framed
order, with rows removed by priority.

**Order.** The lines are always drawn top to bottom in this order: top edge, wordmark, tab strip,
sentence row, column header, body, hints, bottom edge.

**Priority.** Which lines are present follows this order:

1. the highlighted line;
2. the hints;
3. the two edges, together;
4. the tab strip;
5. the sentence row;
6. the column header;
7. the body, up to 8 lines;
8. the wordmark's 6 rows, together.

A piece is kept only if every piece before it is kept. The body takes every usable row left over.

**Table**, in usable rows, with the terminal rows that give them beside, then the lines top to
bottom:

| Usable rows | Terminal rows | Lines |
|---|---|---|
| 1 | 2 or 3 | the highlighted line |
| 2 | 4 | the highlighted line, the hints |
| 3 | 5 | two body lines (one of them highlighted), the hints |
| 4 | 6 | top edge, the highlighted line, the hints, bottom edge |
| 5 | 7 | the 4-row layout plus the tab strip |
| 6 | 8 | the 5-row layout plus the sentence row |
| 7 | 9 | the 6-row layout plus the column header: the 6 furniture rows and 1 body line |
| 8 to 19 | 10 to 21 | the furniture and (usable − 6) body lines |
| 20 or more | 22 or more | the furniture, the wordmark, and (usable − 12) body lines |

- The fixed furniture is 6 rows: top edge, tab strip, sentence row, column header, hints, bottom
  edge. The sentence row is reserved on every tab and drawn blank on Jefferson's, so the body's
  height does not change when the user switches tabs.
- The art's threshold is therefore 20 usable rows: 6 fixed + 6 art + 8 body, which is 22 terminal
  rows. At 24 terminal rows the art shows with 10 body rows (22 usable), which is why `N` is 8: a
  standard 24-row terminal keeps the art.
- Below 20 usable rows — below 22 terminal rows — the art is left out whole, never clipped row by
  row, because a partial logo is no longer the approved art (R3).
- The smallest framed height is 4 usable rows, which is 6 terminal rows: the table's fourth row.
- One usable row — 2 or 3 terminal rows — draws the highlighted line alone, because a hint with no
  line under it names keys that act on nothing.
- A terminal of 1 row shows nothing at all: pi keeps its own top margin row, and the overlay's
  options are resolved once at show time, so the margin cannot shrink per frame (`research-chidi.md`
  §1). That height is below R4's laptop and monitor target, so it is accepted.
- `rows()` answering `undefined` is read as 8 usable rows: the fixed furniture and two body rows,
  never the art on a guess.

The body scrolls: the view keeps an offset and clamps it so the highlighted line is inside the
window. There is no scroll indicator; the hints row is too scarce to spend on one.

**Reason.** R9 makes the reference a keyboard lookup, so the keys and the line they act on are what
must survive; R4 puts the target at laptop and monitor heights, where everything fits; and R3
decides which art the header shows, not that it shows at every height (`council.md`, ruling 6). No
`maxHeight` is used, because it slices from the bottom and would drop the hints (`tui.js:1005-1007`).
The budget starts from the usable rows for that same reason: pi pins the overlay's top to its margin
row (`tui.js:945`), so a frame of the terminal's own row count loses its bottom edge.

The overlay is as tall as the usable rows on every tab: the body takes every row that is left. This
keeps the frame's size and position fixed when the user changes tabs and when a source registers,
which is the same reason the sentence row is reserved on every tab.

**Rejected.** A constant visible-line count, as pi's overlay QA example uses (`research-chidi.md`
§3): it ignores the terminal and makes the reference unusable on a short one. Letting the art clip
row by row, which draws a broken wordmark rather than none. Sizing the body to the visible tab's
lines, which would re-centre the frame and move the tab strip on every tab change. Sizing the body
to the longest tab's lines, which needs every tab's line count on every frame and still moves when a
source registers.

### D4. The number a number modifier reads: one exported rule

**Decision.** `format.ts` exports one function,
`numberOf(variable: InternalVariable, readings: Readings): number | undefined`, holding the Boolean
gate and then the variable's number, with `null`, `undefined` and any non-finite value all counting
as no number. `resolveFormat` keeps its per-resolution `numbers` memo and its
`lookup(name).kind === "known"` gate (`format.ts:675-688`), in a closure renamed `numberNamed`, which
calls the export, so no memo outlives a resolution. `reference-content.ts` calls `numberOf` for
`Number` and for each form's line, inside that variable's `read` (D8). It joins the export pin, with
the note that it supplies no instrument's content. Measured: the extraction leaves the suite at 1045
of 1045 green.

**Reason.** `Number` shows the number a number modifier receives, so it must be the same rule, not a
second copy of it; two copies would drift the first time a modifier's rule changed (`council.md`,
ruling 7). A Boolean shows nothing because a Boolean is not a number (`2026-12-01-number-modifiers`
R4, R13). A composed variable shows nothing because it carries no number. `$bar` is not this
reading: it goes through `percentDrawn`, has no Boolean gate and draws a missing number as 0
(`instrument-binding.ts:476-490`).

**Rejected.** Leaving the rule private and copying its logic into the builder. Reading the bar's
number instead, which would show 0 for a Boolean.

### D5. How the number is written

**Decision.** One unexported function beside the builder, in three steps: write `n.toFixed(6)`; when
the written string holds a `.` and no `e`, drop its trailing zeros and then a bare trailing `.`;
write `-0` as `0`. `toFixed` is ECMA-262 and rounds the exact binary value, so an integer below 10^21
comes back as it is, a sign and a carry come out right, and 10^21 or more comes back as `String`
writes it, exponent included, because the strip never touches a string with an `e` in it. These cases
are pinned through the builder's output, measured identical on Node 22.22.0 and 26.13.1:

| Input | Reads |
|---|---|
| `0.1 + 0.2` | `0.3` |
| `0.000012` | `0.000012` |
| `1312456.5` | `1312456.5` |
| `-0.5` | `-0.5` |
| `0.9999999` | `1` |
| `-0.0000001` | `0` |
| `1e21` | `1e+21` |
| `1.5e30` | `1.5e+30` |
| `123456789012345` | draws `123456789…` |

Without the guard above, the `1.5e30` row would read `1.5e+3`, a different number, because a strip
applied to a string holding an `e` eats the exponent's last zero.

**Reason.** `String(0.1 + 0.2)` writes the binary tail, which widens the column and tells the reader
nothing (`council.md`, ruling 7). Rounding to six significant digits kills the tail but corrupts a
large non-integer — measured, `String(Number((1312456.5).toPrecision(6)))` gives `1312460` — so the
integer part is kept exact and only the fraction is rounded. `toFixed` and `String` are ECMA-262
algorithms, not ICU, so a pinned string is the same on Node 22 and Node 26 (`AGENTS.md`).

**Trade-off.** A number smaller than 0.0000005 in magnitude writes `0`. No variable Jefferson or its
known providers holds is that small, and the footer's own cost text shows two decimals.

**Rejected.** `Intl.NumberFormat`, whose grouping and rounding differ between the two ICU builds CI
pins. A significant-digit cap alone, which is the case measured above. Splitting the integer and
fractional parts by hand, which loses the sign of `-0.5` (`String(Math.trunc(-0.5))` is `"0"`) and
needs its own carry and zero-padding.

### D6. The eight headings, in one file

**Decision.** `components/variables/headings.ts` exports one frozen record:

`export const HEADINGS = { model: "Model", context: "Context", messages: "Messages", tokensThisSession: "Tokens, this session", tokensLastTurn: "Tokens, last turn", cost: "Cost", workspace: "Workspace", status: "Status" } as const;`

Each datum file sets `group: HEADINGS.<key>`, so each string is written once. The membership is
Joel's, by datum file (`michael-orientation.md` §5 point 9; R6):

- `model.ts` and `thinking.ts` → `Model`;
- `context.ts` → `Context`;
- `messages.ts` → `Messages`;
- `tokens.ts` → `Tokens, last turn` for its five names beginning `turn`, and `Tokens, this session`
  for the other eight;
- `cost.ts` and `rebilling.ts` → `Cost`;
- `session.ts`, `path.ts` and `branch.ts` → `Workspace`;
- `status.ts` and `notice.ts` → `Status`.

Nothing reads the record's key order; the drawn order is registration's (B1). No source file lists
which variable belongs to which heading: the table gathers every member under its heading wherever
it registered, each heading once, in the order of its first member, and that gathering already
produces R6's order from the registration order `shipped.ts` gives.

**Reason.** Cost spans `cost.ts` and `rebilling.ts`, Model spans `model.ts` and `thinking.ts`,
Workspace spans `session.ts`, `path.ts` and `branch.ts`, and Status spans `status.ts` and
`notice.ts`, so a heading written where it is used would be written several times. `tokens.ts`
registers the turn counts after three session counts, so "contiguous runs" would draw "Tokens, this
session" twice; gathering by heading draws it once, above the turn block. Each datum file's
membership above is where the ruling lands; a central membership list is what ADR 0032 retired, and
a live count over a set later changes will move (`council.md`, ruling 14).
The precedent for a shared string in that directory is `number-text.ts` (`AGENTS.md`).

**Rejected.** A heading constant in each datum file, written as often as the heading is used. An
order list beside the strings, which would be a second home for a fact registration already gives.

### D7. The art as a source file

**Decision.** `components/reference/wordmark.ts` holds `WORDMARK_ROWS` — six strings, each padded to
72 characters — `WORDMARK_COLUMNS` — 72 hex strings, one per column — and `WORDMARK_STOPS` — the
three hex stops. `tests/fixtures/wordmark-half.json` is the handed-off grid, unchanged, and
`tests/wordmark.test.ts` renders the art file's characters through pi's real `Theme` in truecolor and
compares each character and each colour with the fixture's per-character literals. It never compares
with the art file's own colours or positions. The header's rows clip by columns with no marker, the
way a picture cut at the frame's edge is still the picture; a text column's clip carries `…` (D2).

**Reason.** `tsconfig.json` sets no `resolveJsonModule`, so the art lands as a `.ts` source file
(`michael-orientation.md` trap 7), and the delta requires it inside the load root with its exports
pinned ("The approved wordmark ships as a source file"). One colour per column rather than one per
character is the approved grid's own shape: measured, every coloured character in a column carries
that column's colour and no character has a background (`michael-council-rulings.md`, the art's
oracle). The fixture is the expected value and the source file the actual one, which is why both
exist: a test comparing the file with itself proves nothing, and a test reading `handoff/` would
break when the change archives.

**Rejected.** Recomputing the columns' colours from the stops at load, which would be a second
derivation of approved art. A test against `handoff/`, which the archive moves.

### D8. The seam: what the builder hands the view, and what the view is handed

**Decision.** `startup.ts` builds the content function as
`(source: string | undefined) => referenceContent(sample(), registry.variableSets(), source, fault => faults.record(fault))`,
where `faults` is the ledger `startup.ts` already holds (`startup.ts:48`). The builder is handed a
`(fault: Fault) => void`, and no host or instrument type. One call per render, so every line on the
frame reads one sample, and the source list is the same registry read. Jefferson's set comes first
and then every extension set holding at least one
variable, in registration order, as the report it replaces filtered them (`variables-report.ts:79`);
an extension whose registration carried only instruments stores an empty set
(`registration.ts:97-100`) and gets no tab. The builder returns the source list and the visible tab:
the tab's label, an extension's sentence when it has one, and its lines. A line is a heading, a
variable or a form; a variable's or form's line carries what `enter` copies, the text `Shows` draws,
the number `Number` writes, and the meaning. `Shows` is the variable's own text, as `statusline`'s
"The Shows column is the variable's own text" states, resolved exactly as the report resolved it.
Only the visible tab's values are read.

The visible tab the builder returns carries the name of the source it was built from: the extension's
registered name, or `OWN_EXTENSION` for Jefferson's. When the requested source is `undefined` or not
in the source list, the builder returns Jefferson's tab, in that same one call per render. The builder
is the only file of the seam that names `OWN_EXTENSION`. It never throws for a missing source and
never returns an empty tab.

**The declarations.** These are the one home of the seam, and every other place points here.

`components/reference/reference-lines.ts` holds types only:

- `interface ReferenceSource { readonly name: string; readonly label: string }`
  - `name` is the registered name the view holds and asks for, Jefferson's included.
  - `label` is `Jefferson`, or the registered name.
- `interface ReferenceHeading { readonly kind: "heading"; readonly text: string }`
- `interface ReferenceLine { readonly kind: "line"; readonly name: string; readonly variable: string; readonly shows: string; readonly number: string; readonly meaning: string }`
  - `name` is the copy text and the line's name, with no indent.
  - `variable` is the `Variable` column's text; a form's carries its two-space indent.
  - `shows` is collapsed and trimmed, and `""` when unknown.
  - `number` is D5's writing, and `""` when there is no number.
  - `meaning` is collapsed and trimmed, and `""` when absent.
- `interface ReferenceTab { readonly source: string; readonly label: string; readonly sentence: string | undefined; readonly lines: readonly (ReferenceHeading | ReferenceLine)[] }`
  - `source` is the source the tab was built from.
  - The builder fills `sentence` with D10's literal for an extension, and with `undefined` on
    Jefferson's tab.
- `interface ReferenceContent { readonly sources: readonly ReferenceSource[]; readonly tab: ReferenceTab }`

`reference-content.ts`:

- `export function referenceContent(sample: Readings, sets: readonly VariableSet[], source: string | undefined, record: (fault: Fault) => void): ReferenceContent`

`components/reference/reference-view.ts`:

- `export interface ReferenceViewOptions { readonly theme: Theme; readonly rows: () => number | undefined; readonly requestRender: () => void; readonly content: (source: string | undefined) => ReferenceContent; readonly copy: (text: string) => Promise<void>; readonly close: () => void }`
- `export type ReferenceView = Component & { handleInput(data: string): void; dispose(): void }`
  - `Component` is a type from `@earendil-works/pi-tui`, and its `handleInput` is optional there, so
    the declaration makes it required. Every key test drives that member, and an optional call would
    pass a test with no `handleInput` at all: measured, `view.handleInput("j")` against the
    un-narrowed type fails `pnpm typecheck` with TS2722, and is clean with the member declared.
- `export function createReferenceView(options: ReferenceViewOptions): ReferenceView`

**Measured.** `pnpm typecheck` is clean against pi 1.4.0's `ctx.ui.custom` with no cast, and
`OverlayOptions` is a `@earendil-works/pi-tui` export, not a `@earendil-works/pi-coding-agent` one.

A form is a named rendering that a text variable declares in its `forms` member
(`instrument-contract.ts`, `ContractVariable`). Jefferson's only forms are `path`'s `base`,
`absolute` and `relative` (`path.ts:31`), and a composed variable carries none, because the
contract's two halves are exclusive.

- **Order.** A variable's form lines follow its own line, in the order the adapted `forms` record's
  keys enumerate, which is the order the declaration writes them.
- **What a form's line holds.** Its `Variable` column draws `  $<key>|<form>`, with a two-space
  indent, where `<key>` is `variableKey(extension, name)` — `  $path|relative`,
  `  $taiknr.saved|short`. Its copy text and its line name are `$<key>|<form>`, with no indent. Its
  `Shows` is `variable.forms[form](sample)`, the reading `format.ts:626` makes for `$name|form`,
  collapsed and trimmed as a variable's `Shows` is, and blank when that reading is undefined. Its
  `Number` is its variable's number, through `numberOf`. Its `Meaning` is blank: the contract
  carries one meaning per variable and none per form.
- **Placement and containment.** A form's line sits under its variable's heading, and a provider's
  form is read inside that variable's one `containVariable`, as the paragraph below states.
- **Line names.** Every selectable line's name is its copy text.

For every variable of a set whose `extension` is not `OWN_EXTENSION`, the builder reads that
variable inside one `containVariable(set.extension, name, record, read, absent)`.

`read` makes only the calls that reach provider code, and returns their raw answers: the text —
`variable.text(sample)`, or, for a composed variable, `composeSelected(composed, plain, sample)`;
each form's `variable.forms[form](sample)`; and the number, through `numberOf`. `composeSelected`
stays inside the read, because its provider calls are interleaved with `resolvePlain`
(`format.ts:582-590`). `absent` is that read with every answer undefined.

Jefferson's own work runs outside the containment, on what the read returned: `parsePlain` over the
composed kind texts, which are strings the registration carried and are parsed before the read;
`collapse` and trim; D5's number writer; and building the lines. The name, the group and the meaning
are never read inside the containment. So a defect in Jefferson's own work throws in a test, and is
never recorded as a provider's fault (`council.md`, ruling 2).

When the sample's `sampledAt` is undefined, the store is released (`session-data-store.ts:281-290`),
and the builder then reads no variable at all: every line takes its `absent` read, no provider
function is called, and nothing is recorded. Jefferson's own variables already answer nothing on
that sample (measured). Provider variables read their extension's own fields
(`registration-listener.ts:308-310`), which only `session_shutdown` clears (`startup.ts:101-113`),
so this rule is what makes the spec's "No live sample" true for them too.

**Reason.** Handing the view the store would let it expire or commit the footer's readings; handing
it a content function makes "never expires or commits the footer's readings" true by construction,
because `expireAt` and `rendered` are not reachable from the view (`council.md`, ruling 20). One
sample per call is the spec's "every row reads that one sample". Reading only the visible tab keeps
a frame's cost independent of how many extensions are installed, and an unselected extension's
getter is never called. The containment belongs here because the adapter deliberately leaves a
thenable whose `then` getter throws to the outer boundary — in the footer that boundary is
`containProvided` around each instrument, and the reference reads the same provider variables with
no instrument around them, so the same escape would reach pi's `uncaughtCrash`
(`michael-council-rulings.md`, the per-frame throw; `interactive-mode.js:3499-3528`). The fault it
records is the adapter's own throw fault for that variable — the same scope and kind its guard
already uses — so the ledger tells the warning once whichever boundary meets the throw first
(`faults.ts:56-58`).

**Rejected.** Wrapping the read in `containProvided`, whose instrument shape and namespace sentence
name no variable, and building a synthetic instrument to reuse it. A containment written for the
reference with its own rules, which would be a second boundary: `containVariable` shares
`contained` with `containProvided`. A catch-all around the view's own render, which would hide a
Jefferson defect the tests exist to catch (`council.md`, ruling 2).

### D9. Provider text at the trust edge

**Decision.** In the builder, every `group` and every `meaning` goes through `format.ts`'s
`collapse` and is trimmed, as `Shows` already is. An empty or whitespace-only result counts as
absent: no heading, and a blank `Meaning`. A long meaning clips by columns like any other text. For
every source, Jefferson's included: variables with no group come first, in registration order, under
no heading; then each group appears once, in the order of its first member, gathering its members in
registration order.

**Reason.** These are provider strings drawn into a terminal, and a newline breaks the one-line-per-
variable count while an escape sequence reaches the terminal; the collapsed result was measured
(`michael-council-rulings.md`, provider text; `variables-report.ts:51-53`). Ungrouped lines come
first because a line with no heading, drawn below a heading, reads as one of that heading's members.

**Rejected.** Escaping control characters into a visible form, which would show a user characters
they never wrote. Drawing provider text unfiltered, on the grounds that a provider is trusted — the
contract vets a type, not a string's contents.

### D10. The view's state, and the strings a test asserts

**Decision.**

- The source list is read every frame. The selected tab is held by its source's name, never by its
  position. The view starts holding no source and asks `content(undefined)`; the builder answers
  Jefferson's tab (D8); after every render the view holds the `source` the returned tab carries, so
  when its source disappears the builder has already answered with Jefferson's tab and the view
  follows it with no second call. `tab` and `shift+tab` wrap.
- The highlight is held by its line's name — the text `enter` copies (D8) — and opens on the first
  selectable line of Jefferson's tab, moves to the first selectable line on a tab change, and falls
  back to the first when its line is gone. `j`, `k` and the arrows wrap at both ends. An uppercase
  letter does nothing.
- The view keeps the last render's ordered selectable line names and source names, as plain
  navigation state like the highlight and the scroll offset, and every render replaces them. `j`,
  `k`, the arrows, `tab` and `shift+tab` move through those names. `handleInput` never calls the
  content function, so a key acts on the lines the user sees.
- The highlighted line is drawn with the `→ ` marker and the theme's selection colours
  (`selectedBg` behind `text`), which is pi's own select-list convention (`research-chidi.md` §5;
  `select-list.js:138-147`). The marker is what a test asserts in any colour mode; the background is
  asserted in truecolor.
- The hints row reads, literally:
  `esc close · j k arrows move · enter copy · tab sources · v variables`
  While a confirmation shows, the hints row draws it instead: `copied <name>`, with `<name>` the
  text that reached the clipboard. A copy the clipboard refuses draws `copy failed`, and an `Error`
  draws its own message. Any key clears the confirmation and is handled normally.
- The hints row is drawn in the theme's `muted`.
- A confirmation, `copied <name>`, is drawn in `success`.
- A refusal, the `Error`'s message or `copy failed`, is drawn in `error`.

  That is the pair pi's own copy component uses when a copy's outcome replaces its hint
  (`modes/interactive/components/auth-url.js:30`, `:33`, pi 1.4.0 and 1.7.0). `muted` is also the
  colour pi's key hints give a description (`keybinding-hints.js:30-35`) and the one the tab strip
  already uses for unselected labels.

- An extension's sentence reads, literally: `Write them as $<name>.<variable>, from your extension
  "<name>".` Its row spans the inner width (render − 4) with no gutter, as the tab strip does,
  because it is not a table line (D2).
- The tab strip joins the labels with ` · `, the selected label in the theme's `accent` and the rest
  in `muted`. Jefferson's label is `Jefferson`; an extension's is its registered name.
- Apart from what this section names — the highlighted line, the tab strip, the hints and the
  confirmation — every table line draws its text in the theme's default foreground, with no token:
  the column header, a heading line and a selectable line. No ruling or approved artifact assigns
  them one: R6 ruled the headings exist, and the lab drew neither a heading nor a column header.

**Reason.** A tab or highlight held by position breaks the moment a source registers or is cleared,
which the old report did (`variables-report.ts:79` picks by position; `council.md`, ruling 11). The
hints row is the only row a confirmation can take without changing the budget, and the confirmation
must not be clipped away on a narrow frame, so it takes the row rather than following the hints. The
hints fit 68 columns, so all of them show at the overlay's 76; a narrower render clips from the
right, and the close key sits first so it survives every clip. The sentence is 51 + 2 × (the name's
length) columns, which is 63 for `taiknr` and 71 for `openrouter` (measured), so both known
providers' sentences show whole at the overlay's minimum render of 76, whose inner width is 72. How
a name is written comes first, so a longer name clips only the closing words, and
`$<name>.<variable>` stays whole for names up to 45 characters (measured with `truncateToWidth` at
72). Joel's draft was 128 columns for `taiknr`, and clipped before `$taiknr.<variable>` at every
laptop width; R7 records his words as "along those lines", and "Write" is the verb the retired
report's instruction used (`variables-report.ts:27-31`).

**Rejected.** A separate confirmation row, which would shrink the body below `N` on a short
terminal. A confirmation that lasts on a timer, which the overlay is forbidden. Joel's draft
sentence as written, which is 128 columns and always clipped. A two-row sentence, which moves D3's
furniture, the art threshold and every row of D3's table. Calling the content function from
`handleInput`, which takes a second sample and makes a second round of provider reads on every key
repeat, and acts on lines not yet drawn. The `dim` token, in which pi's key hints and the lab drew
keys: the literal `"dim"` is reserved for `format.ts`'s modifier table by "every modifier name is
spelled once, in format.ts's table" (`tests/jefferson.test.ts:1153-1162`), and measured, a file
under `components/reference/` holding it fails that test; the token and the attribute share the
spelling, and editing the test to admit the token would loosen the one home of the modifier names.
pi-tui's `SelectList`, which has no heading lines and no
lines that cannot be selected, whose `maxVisible` is the caller's fixed number, and which adds its
own `(selected/total)` line when scrolled, so neither the table's headings nor D3's budget can be
expressed in it; the view copies its marker and its wrapping as a convention instead
(`research-chidi.md` §3). `ScrollView`, which is built for pi's layout system and is untested as a
child of an overlay's own `render` (`research-chidi.md` §3).

### D11. The overlay's lifetime

**Decision.** The handler opens the overlay and does not await its promise. The promise's rejection
is handled by a `.catch` that reports one line through `ctx.ui.notify` at level `"warning"`: for an
`Error`, `pi-jefferson: the reference could not open: <message>`, and for any other rejection,
`pi-jefferson: the reference could not open.` Both literals were measured through the harness. Escape
calls `close`. pi's `done` then hides the overlay and calls the
component's `dispose()` (`research-chidi.md` §1), and `dispose()` sets the closed flag; `dispose()`
is idempotent. Every continuation that touches the view checks that flag, so a copy that settles
after close changes nothing the overlay draws and requests no frame. When a copy settles — resolved
or rejected — and the closed flag is unset, the view sets the confirmation (`copied <name>`, the
`Error`'s message, or `copy failed`) and calls the `requestRender` it was handed, once: that is the
view's only frame request. `invalidate()` exists because the component interface requires it and
does nothing, because no drawn line is kept.

Copies run one at a time, in key order. At most one copy waits behind the running one, and a newer
`enter` or `c` replaces the waiting text, so holding the key starts at most two clipboard runs.
Escape cancels no clipboard work: the running copy finishes, and a waiting copy still starts,
because its key was pressed. Each copy's rejection is handled when the copy starts, whatever the
closed flag says: the handler records the outcome first and checks the flag only before it touches
the view. The waiting copy starts when the running one settles, resolved or rejected. So no copy's
rejection is ever unhandled, and a refusal never strands the copy behind it. Only what touches the
view checks the closed flag, so after close a copy that settles sets no confirmation and requests no
frame. A rejection that is not an `Error` draws `copy failed`.

**Reason.** In pi 1.7.0 a session invalidation removes the overlays and leaves their promises
pending, and an idle `/jefferson` runs inside pi's main input loop, which awaits the handler; an
awaited overlay would queue input forever (`michael-council-rulings.md`, the overlay's lifetime;
`interactive-mode.js:2074-2077`, `:1002-1006`). Serialised copies are what make the confirmation
honest: it names the text the clipboard holds last. On Linux, pi's `copyToClipboard` runs `xclip`
and then `xsel` with a 5000 ms timeout each (`utils/clipboard.js:87-124`, pi 1.4.0); without the
bound of one waiting copy, one held key would queue a clipboard run per key repeat. pi installs no
`unhandledRejection` listener (pi 1.4.0 and 1.7.0 `dist`), so under Node's default an unhandled
rejection becomes an uncaught exception, and `uncaughtCrash` exits pi (`interactive-mode.js:3499-3528`).

**Rejected.** Awaiting the promise and catching around the await, which hangs. Letting two copies
run at once, which can leave the clipboard holding one name while the confirmation shows another.
Swallowing the rejection.

### D12. Frames, with nothing subscribed

**Decision.** The view requests no frame for a value, starts no timer and subscribes to nothing. Its
one frame request follows a copy that settles while it is open (D11). It calls the content function
once per `render` and never from `handleInput` (D10), and `render` is what pi calls on every frame.

**Reason.** Every push already asks the shared TUI for a frame — a provider report
(`provider-fields.ts:85-90`), an accepted registration (`registration-listener.ts:549-551`), the
store's own pushes and its timed repaint (`session-data-store.ts:275-277`) — and pi composites every
visible overlay on every frame (`tui.js:1003`). The overlay and the footer are handed the same TUI
(`interactive-mode.js:1964`, `:2318`), so the reference's values are exactly as fresh as the
footer's, with no mechanism added (`council.md`, ruling 12). A second sampler is harmless:
`sample()` stamps a change at the first sample of any reader that sees it, so the footer's timing
does not move (`session-data-store.ts:305-306`). A key needs no request either: pi requests an
immediate render after every key it hands the focused component (pi-tui 1.4.0 `tui.js:780-783`;
1.7.0 `:874-877`), so a moved highlight, a tab change and a cleared confirmation all show on that
frame.

**Rejected.** A timer that calls `requestRender`, which would be a second clock for the same frames.
A subscription to the store, which would be the overlay reaching past its content function.

### D13. The test scaffolding

**Decision.**

- `tests/session-harness.ts`: the command context, the fake `custom` and the state a command test
  reads are declared here, and no task restates them. Measured with a prototype.

  Types:

  - `export type FakeTui = Pick<TUI, "requestRender"> & { terminal: Pick<Terminal, "rows" | "columns"> };`
  - `type FakeView = Component & { handleInput(data: string): void; dispose?(): void };`, unexported,
    and used in the two places below. A key test calls `handleInput` directly, so a view that does
    not carry it fails typecheck instead of passing a test vacuously. Measured: a test line
    `view.handleInput("j")` fails `pnpm typecheck` with TS2722 against `ReferenceView` as D8
    formerly declared it, and is clean with the member declared.
  - `export type FakeCustom = (factory: (tui: FakeTui, theme: Theme, keybindings: unknown, done: (result: unknown) => void) => FakeView, options?: { overlay?: boolean; overlayOptions?: OverlayOptions }) => Promise<unknown>;`
  - `export interface CommandContext { mode: string; ui: { notify(message: string, type?: string): void; custom: FakeCustom } }`
    - `CommandDef.handler` takes `(args: string, ctx: CommandContext)`.
  - `export interface FakeOverlay { options: { overlay?: boolean; overlayOptions?: OverlayOptions } | undefined; component: FakeView | undefined; closed(): boolean; result: Promise<unknown> }`

  `FakeSession` gains:

  - `terminal: { rows: number; columns: number }`. It is the fake terminal the footer and the
    overlay share, and a test sets it before rendering.
  - `overlays: FakeOverlay[]`, holding every `custom` call in order.
  - `command(args?: string): Promise<void>`. It runs the registered `jefferson` handler with
    `{ mode: <this session's mode>, ui: { notify, custom } }`.

  `SessionOptions` gains:

  - `terminal?: { rows: number; columns: number }`, defaulting to 24 by 120;
  - `overlayRejects?: { reason: unknown }`. When it is present, `custom` rejects with `reason` and
    never calls the factory.

  How the harness behaves:

  - **One fake TUI per session,** `{ requestRender, terminal }`. `setFooter` and `custom` are both
    handed it.
  - **What `custom` passes the factory:** `themeFor("truecolor")` and `undefined` keybindings.
  - **The `done` it passes** acts once. It marks the overlay closed, settles `result`, and then
    calls `component.dispose?.()`, as pi's `done` does (research-chidi §1).

  `Component`, `OverlayOptions`, `Terminal` and `TUI` are imported as types from
  `@earendil-works/pi-tui`. The real `TUI` is assignable to `FakeTui`, so `startup.ts`'s factory
  needs no change and the harness needs no cast, and a rename of `requestRender`, `rows` or
  `columns` in the host fails `pnpm typecheck`. The footer keeps `fakeTheme()`, which has no `fg`
  and throws on a token it does not list (`tests/fake-theme.ts:16`, `:19`), so every existing footer
  expectation is written in its codes.
- A test runs a registration through the builder and the view. At a render width of 76, taiknr's tab
  shows `Write them as $taiknr.<variable>, from your extension "taiknr".` whole on its one row.
  With an extension name of 45 characters, the clipped row still shows `$<name>.<variable>` whole.
- One harness test shows a report redrawing the overlay with no key pressed: taiknr has registered a
  variable, `/jefferson` has opened the overlay on taiknr's tab, and the fake `custom` was handed the
  same fake TUI as the footer. Emitting `jefferson:update` with a new value, and pressing no key,
  raises `session.repaints()` by one, and the next render of the captured component shows the new
  value.
- One test opens `/jefferson` through the harness with the fake terminal at 24, 22, 21, 6, 4, 3, 2
  and 0 rows and renders the captured component, asserting each height against D3's table. At each
  of the seven positive heights the line count is the terminal's rows less twice the captured
  options' `margin`, floored at 1; at 0 rows the `rows` closure answers `undefined` and the line
  count is 8, with no art (D3). At 24 the last line is the bottom edge. The art is drawn at 22, and
  not at 21. At 6 the lines
  are exactly the top edge, the highlighted line (its `→ ` marker), the hints and the bottom edge.
  At 4 the lines are the highlighted line, then the hints, and no edge. At 3 and at 2 there is
  exactly one line: the highlighted line, and no hints. The margin is read from the options the
  command passed, never from a second constant.
- A view unit test with `rows()` answering `undefined` asserts 8 lines and no art, and one beside it
  drives `rows()` through every usable row from 1 to 20, each asserted exactly against D3's table.
- A view unit test scrolls past the last visible body line: with `rows()` answering a height that
  draws no art and the content function answering Jefferson's full tab, `j` pressed past the last
  visible body line draws the highlighted line with its `→ ` marker on the next render, and the
  hints are still the line above the bottom edge.
- A view unit test presses `J`, `V` and `C`: the next render's lines are unchanged, and the copy
  function is called zero times.
- A view unit test asks the content function for `taiknr` while the function answers Jefferson's tab,
  and counts the function's calls: after one render it was called exactly once, the tab drawn is
  Jefferson's, and the next `tab` moves to the source listed after Jefferson.
- A view unit test counts the content function's calls across keys: pressing `j`, `k` and `tab`
  calls it not at all, and the next render calls it exactly once.
- One more view unit test settles the copy function's promise itself. Pressing `enter` calls
  `requestRender` zero times. Resolving the promise calls it exactly once, and the next render's
  hints row reads `copied $<name>`. Rejecting with an `Error` shows its message, and rejecting with
  a string shows `copy failed`, each after exactly one call. Escape before the promise settles, then
  settling it, calls it zero times. Its `close` calls the component's `dispose()`, as pi's `done`
  does. One case presses `c` on line A, `j`, `c` on line B, `j`, `c` on line C, all before A
  settles, then escape; settling A, then settling the copy that starts next, calls the copy function
  exactly twice, with A and then C, and calls `requestRender` zero times after escape. Two cases
  cover a refusal after close: escape, then reject the running copy, once with an `Error` and once
  with a string, and `requestRender` is called zero times and nothing throws — node's test runner
  fails a test on any unhandled rejection, measured on Node 22.22.0 and 26.13.1, so no `process`
  listener is needed. A further case has copy A running and copy C waiting, rejects A, and asserts
  the copy function is called next with C. Rendered with `themeFor("truecolor")`, the hints row's
  text is opened by `theme.getFgAnsi("muted")`, a confirmation's by `getFgAnsi("success")`, and a
  refusal's by `getFgAnsi("error")`.
- A harness test shows the footer's timed piece keeping its own timer, counted the way
  `tests/jefferson.test.ts:588-620` counts it, through `t.mock.method` on `globalThis`'s `setTimeout`
  and `clearTimeout`: a document places `$timed(model, 5)` and one footer render arms one timer, then
  several renders of the captured overlay component follow, and no `setTimeout` and no `clearTimeout`
  happen across them, and the footer's armed handle is never cleared. `store.rendered()` would have
  cleared it through the scheduler's `clearTimeout` (`session-data-store.ts:380-387`;
  `startup.ts:21-24`).
- `tests/fake-theme.ts`: gains `themeFor(mode: TerminalColorMode): Theme`, which returns
  `new Theme(FOREGROUNDS, BACKGROUNDS, mode)`. Both records are literals in the same file, with a
  distinct placeholder hex for every token:
  - `FOREGROUNDS` holds every foreground token, `as const satisfies Record<ThemeColor, string>`;
  - `BACKGROUNDS` holds every background token, `as const satisfies Record<ThemeBg, string>`.

  The colour checks compare theme codes, so a shared placeholder would let them pass with the wrong
  token. They compare in truecolor, because 256 colours folds nearby hexes into one code (measured:
  six distinct truecolor codes became two).

  `Theme`, `ThemeColor` and `ThemeBg` are imported from `@earendil-works/pi-coding-agent`'s root
  (`index.d.ts:38`), and `TerminalColorMode` from `@earendil-works/pi-tui`, the last three as types.
  The frame, the art and the colour-mode tests use it; `fakeTheme` is not used for them.

  pi exports no token list: `THEME_TOKENS` is not a root export, and the package's `exports` map
  admits no deep import. So the names are written here, and the two `satisfies` clauses hold them to
  the host: a token pi adds, drops or renames fails `pnpm typecheck`.

  Measured on pi 1.4.0. Each of these fails typecheck: dropping `muted` (TS2741), dropping the
  fallback token `scrollbarTrack` (TS2741), dropping `selectedBg` (TS2741), and adding `notAToken`
  (TS2353). Without the clauses, the constructor's own parameter type passes both a missing fallback
  token and an extra key.

  This is the pin shape `VARIABLE_COPY` uses (`registration-listener.ts:134-140`).
- `tests/wordmark.test.ts` compares the art file with the fixture and shows the mutations it catches:
  the middle stop moved from 0.41 to 0.5, one glyph changed, a row dropped, a trimmed row left
  unpadded. The truecolor test asserts the three stops' exact SGR; the 256-colour test asserts no
  `38;2;` byte.
- `tests/reference-content.test.ts` starts two cases at a `jefferson:registration` payload and ends
  them at the builder's output, one for a text variable and one for a composed one, asserting the
  heading and the meaning. The composed case also asserts that line's `Shows`: the selected kind's
  text, composed from its values, so the composed path is proved end to end, outside any catch. A
  test that stops at `VARIABLE_COPY` or at the vet does not count. One more case adapts a provider
  set with the exported `adaptProvidedVariables`, whose `saved` text returns an object whose `then`
  getter throws, beside a sibling variable that reads normally, and
  calls `referenceContent` twice with a real `createFaultLedger()` opened on a list: `saved`'s
  `Shows` and `Number` are blank, the sibling's line is drawn, and exactly one notice reads
  `pi-jefferson: taiknr's variable saved threw`. Two more cases cover forms: from a sample with
  `cwd` and `home` set, `$path`'s line is followed by exactly `$path|base`, `$path|absolute` and
  `$path|relative`, in that order, each form's line carrying its own `Shows`, a blank `Number`
  (because `path` carries no number) and a blank `Meaning`; and a provider variable that declares a
  form `short` gives that form's line the copy text `$<ext>.<name>|short`. One case registers a
  `jefferson:registration` that carries instruments and no variables, and asserts the builder's
  source list does not name it while Jefferson's tab and every other tab are unchanged. A further
  case registers taiknr's set, calls `clearProvided`, then asks the builder for `taiknr`: the tab it
  answers is Jefferson's, named `OWN_EXTENSION` and labelled `Jefferson`, the source list does not
  name taiknr, and nothing throws. A final case passes a sample whose `sampledAt` is undefined, a
  real `createFaultLedger()`, and a provider set from `adaptProvidedVariables` whose text function
  counts its calls: every `Shows` and `Number` is blank, the text function was called 0 times, and
  no notice is delivered.
- `tests/reference-content.test.ts` pins Jefferson's headings and meanings too: every variable in
  `SHIPPED.variables` carries exactly one of `headings.ts`'s eight strings, its `meaning` is
  non-empty after trimming, and its `meaning` equals `collapse(meaning).trim()`, so it is one line
  with no control character. Through the builder, Jefferson's tab draws the eight headings once
  each, in R6's order.

**Reason.** The harness's context has only `notify` today (`tests/session-harness.ts:22-26`) and its
fake TUI has no `terminal` (`:158-177`), so neither the command nor a height scenario could be
proved; `fakeTheme` hard-codes truecolor and throws on a token it does not list
(`tests/fake-theme.ts:20-25`), so the colour-mode scenarios could not be proved at all
(`council.md`, ruling 19). The two end-to-end cases are what prove the keys survive the adapter,
which no type check forces (`council.md`, ruling 1).

**Rejected.** Asserting the theme scenarios through `fakeTheme`, which cannot fail the way a real
terminal would. A test of `VARIABLE_COPY` alone, which passes while the table still shows no
heading.

### D14. The one ADR

**Decision.** One ADR: `docs/adr/0033-the-text-report-retires.md` (0033 is the first number after
the 32 the register holds at `6fa834d`; the docs pass confirms it). It records that `/jefferson`
prints no report, that no mode reached the report except the terminal, that the overlay replaces it,
and that `variables-report.ts` and its test are deleted.

**Reason.** `AGENTS.md` requires a retired rule to be said in an ADR rather than dropped from a
spec, and the report's two-column shape is retired by R6 (`michael-orientation.md` trap 13).

**Why only one.** The builder's home and the width and height rules are recorded where they live —
the layout spec's grouping requirements, and this design — and ADR 0009 already states the frame the
builder fits. A second ADR would restate a rule the register already holds, which the docs pass's
"three records, one test" forbids.

### D15. The two documentation questions, decided

**Decision.** `docs/instruments.md`'s table keeps the columns an author needs — a variable's name,
an example of the text it shows, and whether it carries a number — and stops restating what each
variable means; one line points at
`/jefferson`'s `Meaning` column as the reference. `handoff/wordmark.py` and `blocks.py` stay in the
change and archive with it; nothing is copied into the repository.

**Reason.** Once the meanings live in code and are drawn by the overlay, a table restating them is a
second copy that drifts, and the word "Shows" would mean two different things in two places
(`michael-orientation.md` trap 14). The approved art is already held twice in the repository — the
fixture and the source file — and a generator would be a third home with no reader, so the archive
keeps the source for the record (R3, "used as it is").

**Rejected.** Keeping the meanings in the table and pointing the overlay at them, which would make
the documentation the source of a drawn fact. Moving the generator into `docs/`, where nothing runs
it.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| A provider's variable hands out a result whose `then` getter throws while the overlay draws: the throw runs from the builder through pi's compositor to `uncaughtCrash`, which calls `process.exit(1)`. | Each provider variable's reads run inside `containVariable` (D8): the escape is recorded as that variable's own throw, `taiknr's variable saved threw`, once per session; that line shows unknown, every other line draws, and the next frame tries again. Measured. |
| pi reloads while the overlay is open: the overlay is removed and its promise stays pending. | The command does not await it (D11), so input keeps flowing; the next `/jefferson` opens a fresh overlay. |
| A copy settles after escape: it would request a frame for a disposed overlay and claim a name in a confirmation nobody sees. | The closed flag is checked after the await (D11): no frame request, no change. |
| Two `c` presses land before the first copy settles: the clipboard holds the second name while the confirmation shows the first. | Copies run in key order, and the confirmation is drawn from the text that settled (D11). |
| A key is held down, or a copy is still waiting when escape is pressed, on a slow Linux clipboard. | At most one copy waits and the latest key replaces it; a pressed copy still reaches the clipboard after close, and changes nothing on screen (D11). |
| A provider's meaning carries an OSC 52 sequence and a bell: the terminal interprets them. | `collapse` and trim at the builder (D9); the measured result is the same line with spaces. |
| A value's text grows by 20 columns while the user reads: `Meaning` would drop and come back. | Column widths come only from names, meanings and headers (D2); no value reaches the plan. |
| A wide character straddles a clip boundary: the pad is short by a column and the frame's right edge shifts. | The pad is computed from `truncateToWidth`'s result with `visibleWidth`, and a reset precedes it (D2; `AGENTS.md`). |
| A 21-row terminal: the art cannot show with 8 body rows. | The art is left out whole below 22 terminal rows (D3); the hints and the highlighted line stay. The look is on Joel's live-check list. |
| The table is taller than the terminal: a frame of the terminal's full row count loses its bottom edge under pi's top margin. | Budget on the rows less both margins (D1, D3), measured. |
| `terminal.rows` is 0 or undefined: a budget computed from it would draw nothing. | Read as 8 usable rows (D3): the fixed furniture and two body rows, no art. |
| A number is `1312456.5`: a significant-digit rounding writes `1312460`, a different integer. | `toFixed(6)` keeps the integer part exact and rounds only the fraction (D5), pinned by that case. |
| A provider reports `123456789012345`: the `Number` column would need 15 columns. | It clips with `…` inside its fixed 10 columns (D2), and every column keeps its width. |
| A number is `0.0000004`: it writes `0`. | Accepted (D5): no variable holds a value that small, and the footer's own cost text shows two decimals. |
| The terminal is narrower than 78 columns: pi clamps `minWidth` to the space available, so the art cannot be whole. | Every line clips inside the frame and both edges are drawn from a render width of 4 up (D1); below that the framed line is clipped to the width with its right edge dropped; no second art replaces it (R4). |
| An extension registers while the overlay is open: a tab held by position would show the wrong source. | The tab is held by name and the list is read every frame (D10). |
| An unselected extension's getter does real work: a frame would wait for every installed extension. | Only the visible tab's values are read (D8). |
| A new source file's exports miss the pin: CI's full-coverage check fails. | Each new file's exports are named in this design and added to the pin in the same edit. |
| A provider adopts `group` and `meaning`, then the change is reverted: the older Jefferson meets two keys it does not know. | `copyThrough` reads only the members its table names, so the older copy ignores them; the revert is safe (`registration-listener.ts:104-118`). |

## Migration Plan

No data migration, no configuration change, no published path removed. The contract keeps
`exports["./instruments"]` at its source path, and the tarball already ships `extensions/`, so the
new files pack with no edit to `package.json`.

**1. Build on the stack.** This change is built on `reference-overlay`, off `main` at `6fa834d`.
Part 2 branches from it and part 3 from part 2 (R17). Nothing in part 1 depends on either.

**2. Implementation gate.** `pnpm typecheck` and `pnpm test` green, and the change's own
`openspec validate --strict` green, before Michael's approval.

**3. The docs pass, on the same branch.** After Michael approves the implementation: `README.md`,
`docs/extension-authors.md` (the overlay and the two keys), `docs/instruments.md` (D15),
`ARCHITECTURE.md` (both homes and their imports), and the retirement ADR (D14).

**4. Joel's live check, on branch 1.** One check of the combined release (R17), watching for: the
art whole at a laptop width and a monitor width; the frame's evenly spaced stops rather than the
art's 0.41 position; the look below 22 terminal rows, where the art is left out; a copy and its
confirmation; escape; the hints row in `muted`, where the lab drew its hints in `dim`; a
confirmation in `success` and a refusal in `error`; the table's text in the terminal's default
colour, headings and column header included, where the lab's mock drew names in `accent`; a short
tab on a tall terminal, where the body
below the last line is blank; the values moving while a turn streams; and a streamed turn under the
overlay, and the transcript after closing, which holds what pi would have produced for the same
events and no line of the reference — the `reference-overlay` scenarios "After closing" and "A
streamed turn under the overlay".

**5. Archive on branch 1, in the order 1, 2, 3**, after the live check, with
`openspec archive <change> --yes`. Parts 2 and 3 MODIFY part 1's requirements, and each MODIFIED
block carries part 1's final text with every scenario, because OpenSpec cannot see part 1's
requirements until part 1 archives (measured; `council.md`, ruling 17).

**6. Merge and release.** Part 3 merges into part 2, part 2 into part 1, and one pull request takes
branch 1 to `main`: one release with all three (R17). The release is cut from `main`; nothing in
this change edits the version or `files`.

**Rollback.** Revert the merge commit on `main`. Nothing is installed, no state is written, no
configuration key exists and no published path is removed, so a revert restores the previous
behaviour whole: the deleted report and its test return with the revert, `/jefferson` prints its
report again, and the archive commit — which moved the delta specs into the living specs — reverts
with the same commit. A provider that already sends `group` or `meaning` is unaffected, because the
older copy table names neither key and ignores what it does not name
(`registration-listener.ts:104-118`). Reverting part 1 while parts 2 and 3 sit on top is not a
supported step: they branch from it and are reverted with it.

**Post-merge hand-offs.**

- The lab extension at `~/.pi/agent/extensions/dragon-lab.ts` is removed once the release ships; it
  lives outside every repository, so no task in this change touches it (`michael-orientation.md`
  §3 trap 18).
- Nothing else waits on the merge. The living specs move at the archive, which happens on branch 1
  before the pull request.

## Open Questions

None. The two documentation questions are decided in D15, and the one item the council left for
Joel's eyes — the look below the height that holds the wordmark, and the frame's evenly spaced stops
— is on his live-check list in step 4 rather than an open question, because rulings 6 and 23 already
decide both.
