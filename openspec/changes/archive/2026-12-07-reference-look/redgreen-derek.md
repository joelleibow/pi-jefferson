# Red/green spike — `reference-look`

**Four of the change's five mechanism groups are proven red at the base and green under the smallest
change the design specifies (26 checks: palette, footer picture, column plans, the view's look, Rows'
picture through the real builder). One group — the builders' content changes — is not built, and the
list is in `## Gaps`.**

Nothing of this ships. Everything below was built in a throwaway copy of the project and the copy is
removed; the project checkout is unchanged at `7e505a9` with only `openspec/changes/reference-look/`
untracked. No model call is made by any command here.

## How the spike ran

- Base: branch `reference-look` at `7e505a9` in `/Users/joelleibow/Projects/pi-jefferson`
  (`git status` there showed only the untracked change directory).
- Copy: `mktemp -d` → `/var/folders/bg/.../tmp.uTbMxOX9th/rl`, `git clone --quiet --no-hardlinks
  --branch reference-look .`, then `pnpm install --frozen-lockfile` inside it (its own
  `node_modules`; no link to the project's).
- Toolchain: node 26.13.1, pnpm 12.17.0, `@earendil-works/pi-tui` 1.4.0,
  `@earendil-works/pi-coding-agent` 1.4.0, typescript 7.0.2.
- Baseline before any edit in the copy: `pnpm typecheck` clean, `pnpm test` **`tests 1217 / pass 1217 /
  fail 0`**.
- Each check was written against the design's contract first and run at the base before its code
  existed. Then the smallest implementation the design specifies was built, and the check ran again.
- The spike's own test files are `tests/spike-{a,b,c,d,e}-*.test.ts` (26 checks). They are throwaway:
  they are not the change's tests, and Implement writes the real ones from `tasks.md`.

The checks are labelled so `tasks.md` can cite them: `A1`–`A4` palette, `B1`–`B5` footer picture,
`C1`–`C4` column plans and picture geometry, `D1`–`D9` the view's look and height, `E1`–`E4` Rows'
picture through the real builder.

## What was built in the copy, in the design's terms

- **`components/reference/palette.ts`** (new, `D1`/`D2`): `PALETTE` (with `pink`/`magenta`/`purple`
  read from `WORDMARK_STOPS`), `GROUP_COLOURS` and `GroupColour`, `colourFor` (FNV-1a over UTF-16 code
  units, mod 8), and `createPalette(theme)` — `pillBg`/`bandBg` opens, `cell(role, text)` and
  `group(colour, text)`, `colour(name)`.
- **`components/row/row.ts`**: `Cell<T extends Instrument = Instrument>` and `Row<…>`.
- **`components/row/row-renderer.ts`**: `createFooter`'s body extracted into an internal generic
  `buildFooterTree`, plus `CellText<T>`, `TextAnchor<T>`, `FooterPicture<T>` and
  `renderFooterPicture<T>(rows, readings, theme, rowGap, width, readText)` — one fresh tree per call,
  each cell's render calls recorded (`cellWidth`, `textOffset`, `textWidth`), anchors and `squeezed`
  returned, the tree dropped.
- **`configuration.ts`**: `Placement.align: CellAlign` at `defaultRow` and `normalizeRow`, and
  `Configuration.rows`/`PlacedRow.row` typed `Row<DrawnInstrument>`.
- **`components/reference/reference-lines.ts`**: `TextRole`, `ReferenceHeading.colour?`,
  `ReferenceLine.roles?`, `ReferencePictureBody` and its rows/items/fields/statement, and
  `SectionSpec` gains `colour`, `bodyFloor`, `columnRoles`.
- **`components/reference/reference-sections.ts`**: lowercase headers in all three tables,
  Variables' name floor `6` and `shared = render - 8`, Instruments' four columns with the `label`
  first to give way, `HEADER_INSET`, `TABLE_BODY_FLOOR = 8`, `ROWS_BODY_FLOOR = 18`,
  `MEANING_ROW_CAP = 4`, `SENTENCE_ROW_CAP = 3`, `CARD_FIELD_ROW_CAP = 2`, `REASON_ROW_CAP = 2`,
  `pictureWidthOf`.
- **`components/reference/reference-view.ts`**: `layoutOf` on the 9 tiers, the 10-row header band,
  pills, tagline, the two-row tab strip, wrapping cell text with the cap and `…`, role painting, the
  star cursor and the band, group headings with the 35%/70% rule, key badges and the toast, and a
  picture body (band + underline reopen, pointer, card, statement).
- **`reference-content.ts`**: `SectionBuilder(inputs, source, width)` and `referenceContent(…, width)`.
- **`reference-rows.ts`**: the live picture through `renderFooterPicture` and `drawn`, the items'
  anchors by holder identity, the card fields, and the 5-state statement.
- **`startup.ts`**: `minWidth: 78` and `content: (section, source, width) => …`.
- Stated expectation changes from `D10` made in the copy: `tests/fake-theme.ts` takes an `appearance`
  and passes it to `Theme`; `tests/instrument.test.ts:426` types `const rows: Row[]`; the 59
  `referenceContent(...)` calls in `tests/reference-content.test.ts` take the frame's width.

## A — the palette (`D1`, `D2`)

- **A1 the painting's hexes live once, and the eight group names arrive in R2's order.**
  Red: `Cannot find module '.../components/reference/palette.ts'` (`ERR_MODULE_NOT_FOUND`) — the
  module's absence is the behaviour's absence.
  Green: passes; `pink`/`magenta`/`purple` are `WORDMARK_STOPS[0..2]` by value, and `GROUP_COLOURS`
  is `["sun","sea","teal","sand","gold","pink","magenta","purple"]`.
- **A2 a group's colour comes from its collapsed title, the same on every frame.** Red: same missing
  module. Green: eight labels each take one of the eight colours and the same one twice; four titles
  spread over at least two colours (a constant would fail).
- **A3 the pill background keeps the mock in truecolor and stays distinct in 256 colours.** Red:
  missing module. Green: truecolor pill `\x1b[48;2;36;29;54m`, band `\x1b[48;2;43;31;66m`; 256 pill
  `\x1b[48;5;235m`, band `\x1b[48;5;17m`, `faint` `\x1b[38;5;59m` — three distinct codes, no `38;2`/
  `48;2` anywhere. Measured host fact, not assumed: `rgbToAnsi256` sends both `#241d36` and `#2b1f42`
  to `17`, and `parseColor(235)` gives `235` (`node -e` against the installed `pi-tui`).
- **A4 a light theme adapts every readable role and keeps the painting's furniture.** Red: missing
  module. Green: dark rows take `name` bright / `shows` sand / `number` teal / `meaning` lavender /
  headers quieter; light rows take `theme.getFgAnsi("text")` (name bold) and `("muted")`, the group
  title keeps `38;2;255;122;61`, and the band takes `theme.getBgAnsi("selectedBg")`.
  One design correction this check forced in my own code: `bandBg` must be the theme's selection on a
  light theme, not `PALETTE.selBg` — the first run failed at exactly that assertion.

## B — the footer picture (`D4`)

- **B1 the picture's lines are the footer's own, at 78, 100 and 140.** Red:
  `SyntaxError: … does not provide an export named 'renderFooterPicture'`. Green: `deepEqual` with
  `createFooter(...).render(width)` at all three widths.
- **B2 an anchor is exactly the columns its instrument's own text takes.** Red: same absent export.
  Green: every anchor's `line` is `(placement.row - 1) * (1 + rowGap)`; its slice is exactly
  `width` visible columns and its visible text equals `truncateToWidth(the instrument's own drawn
  text, that width)`; a right-aligned cell's text ends at the row's right edge with its pad outside
  the anchor. (The slice carries escape codes written before the anchor — `sliceByColumn` re-emits
  them, as Prototype P1 measured — so the comparison is on stripped text.)
- **B3 a cell the host gave no columns reports no anchor and is squeezed; past the tenth reports
  neither.** Red: absent export. Green: the 3-column `ok` cell beside the 200-column cell has no
  anchor and is in `squeezed`; the eleventh placement has no holder and no anchor.
- **B4 the picture hands the store no instant while the footer still hands its own.** Red: absent
  export. Green: one picture frame over a document holding a showing `$timed(model, 5)` adds nothing
  to the read's `expired` capture; `createFooter(...).render(78)` right after adds instants.
  This is a **pin on `drawn`**, not new mechanism: its sensitivity is at the seam, which `M4` below
  shows.
- **B5 every placement carries the alignment its row wrote, past the tenth included.** Red: the
  export existed but `align` was `undefined` on all three placements — the check failed at its own
  assertion. Green: `["left","right","center"]` for the written row, `"center"` on an eleventh
  placement, and `"left"` for the default row's ten.

## C — column plans and picture geometry (`D5`, `D7`)

- **C1 Variables' four columns, and the widths D5 names.** Red at the base (no import needed):
  `[21, 32, 12, 47]` against `[23, 32, 12, 45]` at 120 columns, and the headers were
  `["Variable","Shows","Number","Meaning"]`. Green: every one of D5's eleven widths holds
  (`120→[23,32,12,45]`, `78→[23,15,12,20]`, `71→[23,8,12,20]`, `70→[23,27,12,0]`,
  `43→[23,0,12,0]`, `37→[23,0,6,0]`, `31→[23,0,0,0]`, and the short-name tab `54→[6,8,12,20]`,
  `53→[6,27,12,0]`).
- **C2 Instruments' four columns, with the default label first to give way.** Red at the base:
  three columns and capitalized headers. Green: all eight of D5's widths hold
  (`120→[12,16,24,60]` … `39→[12,0,0,0]`), in the give-way order `label`, `in your footer`,
  `default format`, `instrument`.
- **C3 Modifiers' three columns, and the widths D5 names.** Red at the base: the headers were
  `["Written","Example","Meaning"]` (the widths already matched part 3's rule). Green: `write`,
  `looks like`, `meaning` and all eight widths (`120→[22,26,40]` … `29→[21,0,0]`).
- **C4 the picture's width fits inside the frame.** Red: `pictureWidthOf` absent. Green:
  `pictureWidthOf(74, 6) = 60`, `(74, 7) = 59`, and `(4, 6) = 1`.

## D — the view's look and height (`D1`, `D5`–`D8`)

All nine were run at the base and all nine failed at their own assertions (never at an import): the
menu was `v variables · i instruments · r rows · m modifiers` in muted/accent, the tab strip had no
`◆`/`◇`/underline/cue, the headers were capitalized, rows carried no role colours, the cursor was
`→ ` on the theme's `selectedBg`, a heading had no blank row and no rule, the hints were
`esc close · j k arrows move · enter copy · tab sources` in one muted string, the art appeared from 21
usable rows, and meanings were clipped rather than wrapped.

- **D1 flat pills**: `" v variables   i instruments   r rows   m modifiers"` (two spaces apart, no
  caps), the open pill filled `48;2;253;48;100` with `38;2;22;18;31` text, the others on
  `48;2;36;29;54` with sand keys.
- **D2 source tabs**: `◆ Jefferson` in star colour, `◇ taiknr`, `tab ⇥ for more`, and the underline
  row `━` in sand under the open tab over `─`.
- **D3 lowercase headers, and no name clips at 78**: `["name","shows","number","meaning"]` once, and
  `$uncachedTokens` whole with no `…`.
- **D4 the painting's roles**: `$model` bright and bold, `claude-opus-4` sand, `42` teal, the meaning
  lavender, the header quieter. (The check renders twice and moves the highlight, because the first
  line is the highlighted one and a highlighted name is pink, not bright.)
- **D5 the star cursor and the band on every wrapped row**: `✦ $uncachedTokens` in pink, the band
  `48;2;43;31;66` on all four of its physical rows, and the same line keeps its four rows and loses
  the band when the highlight moves off it.
- **D6 a group heading stands apart**: a blank row above, `✦ Model` in `38;2;255;122;61`, a rule
  across the row whose first column is the group colour and whose 80% column is the ink.
- **D7 badge hints and the toast**: ` j k  move    ⏎  copy    ⇥  sources    esc  close` with the keys
  on `48;2;36;29;54` and sand, and after `c` the row reads `✦ copied $model` with a teal star.
- **D8 the header band at its threshold**: the art and tagline draw at 27 usable rows on Variables and
  are gone at 26.
- **D9 wrapping to the cap**: at 78 columns and no reported height (`GUESSED_ROWS = 9`) the shipped
  `$uncachedTokens` line shows **two** meaning rows, the second ending in `…`, and no row escapes the
  render width — exactly D5's shipped case.

## E — Rows through the real builder and the real view (`D3`, `D4`, `D7`)

- **E1 Rows' body is the live picture, with its statement in every state.** Red at the base: no
  `picture` at all (`Rows answers a picture, not a table`). Green: caption, `labelWidth 6`,
  `pictureWidth 60` at 78, `["row 1 "]` labels, two items with anchors, `where = "row 1, on the
  right"`, `from = "Jefferson ships it"`, `read from <path>`; the no-file state says
  `no configuration file` + `the default row draws` with the default row's ten items; a rejected file
  leads with `rejected; the default row draws` and carries its reason.
- **E2 the picked instrument is underlined on the band, and the star points to its card.** Red:
  `the caption draws` was false (no picture). Green: the band's background on the picked row, the
  underline inside it, a `✦` in the card's colour, the card title `✦ path`, `row 1, on the left`,
  `Jefferson ships it` and `read from` beneath.
- **E3 a picked instrument's own background covers its columns and the underline holds** (the `CR-1`
  / `CR-2` case). Red: `its own background is drawn in its columns` false. Green: `48;2;0;48;96`
  appears inside the picked span, every column of that span is underlined, and no column of its own
  background is ever outside the underline.
- **E4 a placement with no drawn columns drops its pointer from row N, and the card says why.** Red:
  `the card says why` false. Green: with an eleven-instrument row, the eleventh's card reads
  `not drawn (past the tenth)` and the pointer drops from the label rather than an anchor.

## The checks catch their defects — four mutations, restored after each

| Mutation | Check that went red |
|---|---|
| `M1` the pill background is no longer mode-switched (`pillBg` always from `#241d36`) | `A3` |
| `M2` the header band ignores the body floor (`body - 10 >= 0`) | `D8` |
| `M3` the band and underline are not reopened after `\x1b[0m`/`\x1b[24m`/`\x1b[49m` inside a span | `E2` and `E3` |
| `M4` the picture's reader is `render` instead of `drawn` | `B4` |

After restoring all four: `pnpm typecheck` clean, the 26 spike checks `pass 26 / fail 0`.

## Your calls (the parts the design left to implementation)

- **`palette.ts`'s API**: `pillBg`, `bandBg`, `cell(role, text)`, `group(colour, text)`,
  `colour(name)`. The design names `createPalette(theme)` and what it must produce, not its shape.
- **`TextRole` has no `header` member**: a column header is the `quieter` role, so one fact has one
  name.
- **`ReferenceTab` keeps `lines` and gains an optional `picture`** in the spike instead of D3's
  `body: ReferenceTableBody | ReferencePictureBody` union. The union is a mechanical refactor with no
  behaviour; keeping `lines` let the base suite stay readable as evidence (see `## Gaps` 1).
- **`SectionSpec.columnRoles`** (not `columns`) gates the header row: `columnRoles.length > 0`.
- **`layoutOf`'s reading of D6**: the body floor gates only the two lowest tiers (breathing rows and
  the header band); the frame, menu, tab strip, sentence and column header are taken by their own
  gates while leaving the body at least one row. This reading reproduces every threshold in D6's
  table (`27/26`, `33/32`, `24/23`, `29/31/33` with a 1/2/3-row sentence) **and** D5's shipped case
  (`usable 9 → body 2`), which the literal "drop tiers until the floor holds" reading does not.
- **`renderFooterPicture`'s reader calls**: the anchor is `renders[1]` (`cellWidth`, `textOffset =
  before + lead.length`, `textWidth = visibleWidth(clipped) - lead.length`), the slot advances by
  `renders.length < 2 ? 0 : renders[1].cellWidth`, and `squeezed` asks `textAt(width)` — the
  design's `D4` arithmetic taken literally, plus a `shortcut:`-style comment for the `HStack` order.
- **The picture's row assembly** (`D7` `(a)`–`(d)`): core (picked row, card, statement) first, then
  the 5-row connector block, then the caption, then the other picture rows nearest the picked one;
  the connectors are drawn only as a whole block.
- **The libel on a picture label**: `pictureLines[i].label` carries `"row N "` with the trailing gap,
  because `labelWidth` is `max(5, width("row N")) + 1`.

## Base-suite fallout in the copy (what Implement's test pass will be)

`pnpm test` in the copy after the change: **`tests 1243 / pass 1161 / fail 82`** — 26 of the 1243 are
the spike's own checks and all pass; the 82 failures are base tests whose expectations `D10` moves:

| File | Failures | Cause (one root cause each) |
|---|---|---|
| `tests/reference-view.test.ts` | 54 | The cursor is `✦ ` not `→ ` (`D10`'s "21 × `→ `"); headers are lowercase; the menu is pills; hints are badges; widths `V9`/`V10`/`V12`/`S2`; the art threshold `V2` is 78/77; Rows' table assertions `S3`/`S5R1-6`/`S6`/`S7` |
| `tests/reference-content.test.ts` | 14 | Rows answers a picture (no `lead`, no four-column lines); the `Instruments` cells and the extension sentence |
| `tests/jefferson.test.ts` | 12 | `showsOf`/`rowsColumnOf` read capitalized headers and `→ `; `E6`'s heights; `minWidth` `78`; the export pin |
| `tests/wordmark.test.ts` | 2 | `header` at 76 columns with no top band and no 2-column inset (`D10`: `rows: () => 30`, width `78`, `.slice(2, 2 + 6)`, `HEADER_INSET = 2`) |

I read the assertion at each of the 54 + 12 and they are the same two literals (marker, header case)
plus the ruled width/threshold changes; the 14 content failures are the Rows shape and the sentence.
I did **not** re-derive every one of the 82 by hand — the four files are exactly the set `D10` names,
and `tests/row-renderer.test.ts`, `tests/footer-setup.test.ts`, `tests/configuration.test.ts` and
`tests/instrument.test.ts` stayed green with only the two stated edits.

## Not verified

- No real terminal and no light-theme or 256-colour **render** through the view: `A3`/`A4` check the
  palette's codes, not what the frame, pills, headings, band and card look like in those modes.
- Rows' windowing for a tall picture (`(d)` nearest-first), its below-floor drop order and its
  body-fills-below-core case are built but not checked (`E5`/`E6` of my plan, not run).
- The tab strip's overflow windowing (a 45-character extension name at 78 columns) is implemented but
  not checked; `D2` covers two sources that fit.
- The cost of the picture inside the overlay was not measured again; Prototype P1's `0.216`/`0.630` ms
  stands and `S3-3`'s extra `drawn` call per held placement is still unmeasured in the view.
- Nothing above 30 placements, above 140 columns, or in a terminal shorter than 9 usable rows beyond
  the thresholds `D8` checks.

## Gaps

1. **`D3`'s `body` union is not exercised.** The spike kept `ReferenceTab.lines` and added an optional
   `picture`; every behaviour the design asks of the union (selectable items from either body,
   fallback, copy pair, scroll) is proven, but not the type. One real trap it hid: the view must
   capture `highlight` **after** the picture replaces `frameLines`, or Rows resets to its first item on
   every frame. `E4` caught that. Implement should make `body` the union and keep `E4`'s shape.
2. **`SectionSpec.columns` never existed and is not needed.** `D5`/`D6` gate the header row on
   `spec.columns !== undefined`, but the type list gives `SectionColumns` no reader in the spike: the
   header row is gated by the section having roles, and the widths by `plan`. Either `tasks.md` drops
   `columns`/`SectionColumns` or the design says what reads it. I used `columnRoles`.
3. **A wrapped meaning's continuation row is a trap the design does not name.** The row must blank the
   earlier columns and draw only the wrapped meaning under its own column; drawing the cells with the
   meaning appended at column 0 (my first attempt) makes the text run under the name and `D9` fails
   with one row instead of two.
4. **The card's colour is a hash of the full name, so the picture is far less colourful than the
   mock.** `colourFor("jefferson.default.path")` is purple; `notice`, `model`, `context` each land
   wherever FNV-1a sends them. `D2`/`D7` say `colourFor(placement.full)`, and `R2` item 8's card "in
   that instrument's colour" reads as the mock's hand-picked per-instrument colours. Joel's live check
   will see a different picture from the mock he approved (`Migration Plan` step 5). Flagged, not
   changed.
5. **`blank`'s placeholder text fills the picture.** The default row's ten `blank` placements draw
   `Lorem ipsum…` (Prototype P1's gap 5, still true), and the card's `format` shows the same lorem text
   because `blank`'s `topLevelFormat` is that placeholder. `D7` only says Instruments writes
   `(draws nothing)` for an empty `defaultFormat`; Rows' card beside it says nothing about this. It
   makes `Rows` open on a picture of lorem ipsum, which `R2` item 8's "this is your footer" cannot
   want.
6. **`read from <path>` has no stated separator rule.** `D7`'s `{ label, separator, path }` triple has
   no value for the accepted state; I used `separator: ""` plus one space, which draws
   `read from <path>` but leaves the other four states using `" · "`. The design should say the
   accepted state keeps one space and no dot.
7. **`pictureWidthOf`'s `- 2` leaves two columns unused at the frame's right.** At 78 the formula gives
   60 inside a 74-column inner, and the mock's `min(w - 8, 104)` would give 66. My geometry agrees with
   the design (2 inset + 6 label + 4 border + 2 margin), but `D7` never says what the 2 is for beyond
   "margin"; at 78 the picture is 12 columns narrower than the mock's.
8. **The builders' content changes are not built and therefore not proven:** Jefferson's
   `HEADINGS`-keyed group colours and Modifiers' kind-keyed colours (`D2`'s maps), the extension
   sentence `✦ from your extension <name> · write them as $<name>.‹variable›` with its wraps, Modifiers'
   `ReferenceNote` with `✦ examples on ` and its one-row clip, Instruments' `● row N` / `○ not placed`
   markers and `(draws nothing)`, the per-cell role overrides (`roles`), and `Variables`' forms indented
   under `meaning`. Each is a small builder change over machinery these checks prove; none has a red yet.
9. **The tab strip's window arithmetic is unchecked.** `D6` reserves
   `visibleWidth("tab ⇥ for more") + 2` and windows neighbours with `3` columns for the overflow marks; my
   implementation uses a wider 5-column reserve and no overflow glyph at the ends. A check at 78 with a
   45-character label is needed before this is trusted.
10. **`cached`/`shared` width arithmetic has one unstated consequence.** `shared = render - 8` means the
    header row starts at `GUTTER` (2) inside an inner that already lost `TABLE_INSET` (2); `D5` names both
    constants but not which draws the header's leading space. I used `TABLE_INSET` for the plan and
    `GUTTER` for the marker, which reproduces every width; Implement should pin the same.
