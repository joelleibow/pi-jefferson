# Proposal

## Why

Joel's first look at the merged three-part overlay found it squeezed under the wordmark, flat in
theme defaults instead of the painting's palette, wrapping variable names while clipping
descriptions, hiding extension tabs, and rendering Rows as an unintuitive four-column table
(`owner-rulings.md` R1). He approved Janet's mock (`handoff/jefferson-mock.ts.txt`) as the binding
visual look (R2) and chose theme text adaptation on light terminals plus keeping the default label
column on Instruments (R4 Q1 B, Q2 B), so all four parts ship together as a single release (R3).

## What Changes

Each bullet names the requirements that state it, in `specs/`.

- **Room to breathe and tagline.** A blank band sits above the wordmark (indented two columns inside
  the frame), a blank row and `✦ a cosmic star dragon's guide to your footer` sit beneath it, and
  blank rows separate the tagline, the section menu, the source tabs and the table (`The header
  gives the overlay room to breathe and shows its tagline`, `The header frames the approved
  wordmark`, `The header band shows only when the rows can hold it`, replacing `The header shows the
  approved wordmark` and `The wordmark shows only when the rows can hold it`).
- **Section pills.** The menu bar draws each section as a flat, space-padded pill (` v `,
  `variables `) separated by two spaces with its key letter (`v`, `i`, `r`, `m`): the open pill
  filled in its section colour with dark ink text, the others on dark pills with sand keys (`The
  header shows the sections with their letters`, `A section is chosen by a letter key`).
- **Source tabs.** Sections with sources draw `◆` for the open source and `◇` for others with
  `tab ⇥ for more`, over `━` in sand for the open tab and `─` in faint across the rest. On
  overflow, other labels window around the open label with an overflow mark so the open tab and cue
  stay visible in unchanged cycling order (`Source tabs show markers over an underline`).
- **Group headings.** A blank line precedes each group heading, drawn as `✦` and its title in the
  group's painting colour with a fading rule (35% group colour, 35% faint, 30% tail). Jefferson's
  colours are keyed by `HEADINGS` on Jefferson's tab only; Modifiers' colours are keyed by kind and
  group; extension groups use a stable hash of the collapsed title (`Group headings stand apart with
  a star and fading rule`, `Jefferson and Modifiers groups take their painting colours`).
- **Painting palette, view-painted roles and light terminals (R4 Q1 B).** The view paints table
  colour roles from section data (superseding part 3 D2's default-foreground rule and ADR 0036's "no
  styling switch" for row roles, while keeping Modifiers' format-language examples untouched and
  drawing `Colours` names bright). On dark themes, rows use the painting's roles (`owner-rulings.md`
  R2 item 5). On light themes (`theme.appearance`), readable text takes theme text tokens, fading
  tails and inactive rules take quiet border tokens, and selection takes theme selection background,
  while named furniture keeps painting colours (`Table rows use the painting's palette roles`, `Light
  themes adapt row text while keeping the painting's furniture`, `The overlay's colours follow the
  running theme`).
- **Lowercase headers, wrapping descriptions and unclipped names.** Tables use quieter lowercase
  column headers (`name`, `shows`, `number`, `meaning`; `write`, `looks like`, `meaning`), which
  shrinks Variables' `name` floor and shifts its thresholds as fixed facts. Names never clip at
  laptop/monitor widths, and descriptions — meanings, the extension sentence, card fields and
  rejection reasons — wrap to design-named row caps ending in `…`, hard-breaking overlong words by
  column (`Each tab is one table with one column header`, `The columns and their widths come from
  fixed facts`, `A column's text clips in columns, and a pad carries a reset`, `A group and a
  meaning are drawn as plain text`, `An extension's tab lists only what it published`, `Modifiers'
  columns and widths come from fixed facts`, `The Number column...`, plus `statusline` and
  `instrument-registration` header-case syncs).
- **Modifiers body statement.** `lead` is deleted unconditionally; Modifiers names each group's
  Jefferson example variable and unmodified text inside Modifiers' body (`Modifiers is one page with
  five group headings`, `Modifiers draws each live example through the format language`, `Colours
  lists the running theme's foreground colours`, `Modifiers copies each line ready to paste in a
  format`, `Modifiers draws without a live sample`).
- **Star cursor and copy feedback.** Retires `The highlighted line is marked as pi's select list
  marks its own` and `Enter or c copies the highlighted line's name`, replacing them with `The
  highlighted item carries the star cursor` (pink `✦ ` marker, pink name, plum selection band
  across wrapped rows) and `Enter or c copies the highlighted item's name` (`✦ copied <name>` toast,
  or clipboard refusal in that row in theme error colour without a star until next key; `Copies run
  in the order...` and `A copy the clipboard refuses...` stay unmodified) (`Arrows or j and k move
  the highlight`).
- **Instruments keeps its default label (R4 Q2 B).** Instruments shows columns in order
  `instrument`, `in your footer`, label, `default format` (`(draws nothing)` when empty), matching
  placements by full identity (`● row N` teal, multiple rows, past-tenth not drawn faint,
  `○ not placed` faint), dropping label first, then `in your footer`, then `default format`, then
  name (`Each Instruments tab is one table per source`).
- **Rows shows the live footer picture, pointer and detail card.** Retires `Rows' columns and their
  widths come from its fixed facts`, `Rows shows what each placed instrument draws now`, `Rows lists
  each footer row and the instruments it places`, and `A Rows line carries the format in force`,
  replacing them with `Rows shows the footer picture and walks its placements`, `Rows draws each
  placed instrument live in the footer picture`, `Rows points to the picked instrument with a detail
  card`, `Rows keeps the picked unit together and windows tall pictures`, and `A Rows placement
  carries the format in force`. Prototype P1 confirmed building the picture through the footer's
  layout (`planRow` + `HStack`) via a stateless one-call entry point reading `drawn` with zero
  `expireAt` calls and no cached tree, leaving the footer byte-identical. Picks underline drawn
  text (reopening band and underline across `\x1b[0m`, `\x1b[24m`, `\x1b[49m`) and drop `✦` to a
  coloured card; placements with no drawn columns drop `✦` from `row N`. Part 2 D5 / `AGENTS.md`
  step 4's strip retires for the picture only while `plainText` stays for all non-rendered text
  (`The overlay leaves the store's readings alone`, `Rows states where the footer comes from, once`,
  `One rule decides what a placement says`, `An instrument in Rows says whose it is...`, `An
  instrument past the tenth...`, `A provided instrument Rows draws is contained`, `A provider's or
  the file's text is drawn as plain, single-line text`).
- **Badge hints and physical-row height budget.** Hints draw as sand badges on dark pills in
  `j k move`, `⏎ copy`, `⇥ sources` (when sourced), `esc close` order (`Key hints appear as key
  badges`). Budget ranks physical rows by section data: hints/toast and the highlighted item's
  first row, frame, menu, tab
  strip (if sourced), sentence (if any), column header (if any), section body floor (holding Rows'
  unit of row, pointer, card and statement), breathing rows as one block, and whole header band
  last (`The keys and the highlighted line stay in view`, `Each section remembers its tab and its
  highlight`). Narrow render stays 76 columns; minimum whole-art render becomes 78 columns.

### Not this change

- Adopting the mock's static snapshot data, raw 24-bit ANSI helpers, 2-second toast timer, `"could
  not copy"` text, `"q"` close key, `92%`/`minWidth: 90` registration, or value-sized column widths
  (`michael-orientation.md` §1, §2, §6).
- Any change to the footer's rendered output, `createFooter`'s signature, `footer-setup.ts`, store
  expiry/commit timing, startup warnings, configuration keys, registered names, `equal` row
  distributions, `package.json` `peerDependencies` (`"*"`), or `exports["./instruments"]`
  (`michael-orientation.md` §3).
- Any change to `extension-source-layout`'s grouping directories or import boundaries.
- Editing Joel's `~/.pi/agent/pi-jefferson.json`, touching taiknr/OpenRouter, or deleting the
  installed mock extension (a post-release hand-off per `michael-orientation.md` T17).

## Capabilities

### New Capabilities

None. Every capability belongs to the existing `reference-overlay`, `statusline` and
`instrument-registration` specs.

### Modified Capabilities

- `reference-overlay`:
  - **Removes** `The header shows the approved wordmark`, `The wordmark shows only when the rows can
    hold it`, `The highlighted line is marked as pi's select list marks its own`, `Enter or c copies
    the highlighted line's name`, `Rows shows what each placed instrument draws now`, `Rows' columns
    and their widths come from its fixed facts`, `Rows lists each footer row and the instruments it
    places`, and `A Rows line carries the format in force`.
  - **Renames and modifies** `The frame and the art follow the running theme` → `The overlay's
    colours follow the running theme`, and `A group and a meaning are drawn as plain, single-line
    text` → `A group and a meaning are drawn as plain text`.
  - **Adds** `The header frames the approved wordmark`, `The header band shows only when the rows
    can hold it`, `The header gives the overlay room to breathe and shows its tagline`, `Source tabs
    show markers over an underline`, `Group headings stand apart with a star and fading rule`,
    `Jefferson and Modifiers groups take their painting colours`, `Table rows use the painting's
    palette roles`, `Light themes adapt row text while keeping the painting's furniture`, `The
    highlighted item carries the star cursor`, `Enter or c copies the highlighted item's name`,
    `Rows shows the footer picture and walks its placements`, `Rows draws each placed instrument live
    in the footer picture`, `Rows points to the picked instrument with a detail card`, `Rows keeps
    the picked unit together and windows tall pictures`, `A Rows placement carries the format in
    force`, and `Key hints appear as key badges`.
  - **Modifies (behaviour changed)** `A section is chosen by a letter key`, `The header shows the
    sections with their letters`, `Each tab is one table with one column header`, `The columns and
    their widths come from fixed facts`, `A column's text clips in columns, and a pad carries a
    reset`, `The Number column shows the number a number modifier receives`, `The Number column writes
    an integer as it is and rounds any other number`, `An extension's tab lists only what it
    published`, `Arrows or j and k move the highlight`, `The keys and the highlighted line stay in
    view`, `The overlay leaves the store's readings alone`, `Each Instruments tab is one table per
    source`, `Rows states where the footer comes from, once`, `Modifiers is one page with five group
    headings`, `Colours lists the running theme's foreground colours`, `Modifiers' columns and widths
    come from fixed facts`, and `Modifiers draws without a live sample`.
  - **Modifies (wording/citation sync, behaviour unchanged)** `Each section remembers its tab and
    its highlight`, `One rule decides what a placement says`, `An instrument in Rows says whose it
    is, or why it renders the blank instrument`, `An instrument past the tenth is listed and marked as
    not drawn`, `A provided instrument Rows draws is contained`, `A provider's or the file's text is
    drawn as plain, single-line text`, `Modifiers draws each live example through the format
    language`, and `Modifiers copies each line ready to paste in a format`.
  - **Changed architectural expectations:** supersedes part 3 D2's default-foreground rule and ADR
    0036's "no styling switch" for view-painted colour roles; extends ADR 0034 for generic
    body-shape data and section colours; extends ADR 0035 for the footer picture entry point;
    retires part 2 D5 / `AGENTS.md` step 4's strip for Rows' picture only; revises part 2 D5's
    rejection of passing render width through the content seam; and documents `HStack`'s render
    order as a copied rule (`shortcut:`).
- `statusline`: header-case (`shows`) and Rows-view wording sync on `The Shows column is the
  variable's own text` (no behaviour change; lowercase header words owned by `reference-overlay`'s
  `"Each tab is one table with one column header"`).
- `instrument-registration`: header-case sync (`meaning`) on `A variable declaration may carry a group
  and a meaning`'s scenario (no behaviour change; lowercase header words owned by
  `reference-overlay`'s `"Each tab is one table with one column header"`).

## Impact

- **Overlay view, palette and section specs:** `extensions/jefferson/components/reference/`
  (`reference-view.ts`, `reference-sections.ts`, `reference-lines.ts`, `wordmark.ts`, plus one
  palette module deriving shared stops from `WORDMARK_STOPS`) for palette roles via
  `theme.style`/`parseColor`, light-theme adaptation, pills, tab windowing and underlines, heading
  fades, wrapping caps, physical-row budget and scroll, badges, toast/refusal, and rendering the
  generic body shape `reference-lines.ts` declares.
- **Composition root, builders and configuration:** `extensions/jefferson/startup.ts` (content
  closure for render width), `extensions/jefferson/reference-*.ts` (`reference-content.ts`,
  `reference-variables.ts`, `reference-instruments.ts`, `reference-rows.ts` building the footer
  picture and card, `reference-modifiers.ts` deleting `lead`), and `configuration.ts` (parameterized
  row types and `Placement.align` at both push sites). (`components/variables/headings.ts` remains a
  pinned eight-string record; ADR 0009 import boundaries remain intact.)
- **Footer layout reuse (confirmed by Prototype P1):** `components/row/row-renderer.ts` (one
  stateless picture entry point sharing an internal tree builder with `createFooter`, which keeps
  its signature, plus a `shortcut:` comment for pi-tui 1.4.0's `HStack` render order) and
  `components/row/row.ts` (`Cell` and `Row` parameterized on instrument type, defaulting to
  `Instrument`). `footer-setup.ts` and `components/instruments/instrument-binding.ts` are untouched.
- **Tests:** `tests/fake-theme.ts` (explicit `appearance` on `themeFor`),
  `tests/reference-view.test.ts` (including shifted Variables width pins),
  `tests/reference-content.test.ts` (including updated Rows source-state literals),
  `tests/jefferson.test.ts` (`row-renderer.ts` export pin at `:644` and height pins at `:344-353`),
  `tests/instrument.test.ts` (`:426` plain `Row[]` type), `tests/wordmark.test.ts`, and
  `tests/configuration.test.ts`, with moved literals as stated changed expectations in design.
  `tests/row-renderer.test.ts` and `tests/footer-setup.test.ts` stay green unchanged.
- **Docs pass (after implementation approval):** new ADRs extending `0034` and `0035` and revising
  `0036`, plus updates to `README.md`, `ARCHITECTURE.md`, `AGENTS.md` (step 4 styling/strip and
  "Three files copy a rule of pi's"), and `docs/`.
- **Untouched:** `openspec/specs/extension-source-layout`, `openspec/specs/session-data-store`,
  `footer-setup.ts`, `createFooter`'s signature, footer output, store timing, published contract,
  configuration keys, warning wording, `package.json`, and `handoff/`.
- **Dependencies:** none added (`package.json` keeps `"*"`, with pi 1.4.0 as the tested floor).

## Settled at Council and Remaining Design Choices

Council (`council.md` and `michael-council-rulings.md`) and `michael-orientation.md` §6 settled:
footer layout reuse via a one-call entry point and typed `Cell`/`Row`; text-column anchors and
three-code reopen; generic body shape built by `reference-rows.ts` (Option a); unconditional removal
of `lead`; view-painted colour roles superseding ADR 0036; 9-tier section-data budget order; wrapped
text caps; Rows' floor and unit + picture windowing; no-anchor pointer fallback; tab strip
windowing; full light-theme element classification and `tests/fake-theme.ts`; deterministic heading
colours and extension group hash; single palette home reading `WORDMARK_STOPS`; Instruments column
and give-way order; 78-column whole-art width (76-column narrow render); error-row refusal look; and
re-flowed picture width with `rowGap` blank lines.

Only exact design-level literals, formulas and layout choices remain for `design.md`:

- **Integer budget and width table:** derived formulas for column widths, Variables thresholds after
  lowercase headers, wrapped row caps (meanings, sentence, card fields, reason), card width, and
  budget thresholds (including Rows' floor and no-height fallback), with `±1` boundary tests.
- **Width seam shape:** adding render width to `content(...)` vs returning a width-taking body
  closure from `reference-rows.ts` (and whether `startup.ts` changes).
- **Exact text literals and placements:** where Modifiers' example-variable statement sits in the
  body (group headings vs top body line); `where` wording for `center` alignment; exact literals for
  all five Rows source states and multiple-row `in your footer` entries.
- **Palette and theme mappings:** exact `theme` text and quiet border tokens on light themes; live
  rule selecting a card's border/pointer colour; stable hash function for extension groups.
- **Reserved blank rows:** whether blank statement/heading rows stay reserved across sections/tabs.
