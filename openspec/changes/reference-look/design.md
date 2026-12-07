# Design

## Context

Parts 1–3 (`openspec/changes/reference-overlay/`, `reference-instruments-and-rows/`, `reference-modifiers/`,
merged onto branch `reference-overlay` at `7e505a9`) built the `/jefferson` reference overlay: the
wordmark header and gradient frame, letter-key sections in `SECTIONS` and `BUILDERS`, live
`Variables`, `Instruments`, a 4-column plain-text `Rows` table, and live `Modifiers`. On first
review (`owner-rulings.md` R1), Joel found the overlay cramped beneath the wordmark, flat in
theme defaults instead of the painting's palette, clipping descriptions while wrapping names, hiding
source tabs, and presenting `Rows` as an unintuitive table. He approved Janet's visual mock
(`handoff/jefferson-mock.ts.txt`) as the binding look (R2), chose theme-adapted row text on light
terminals while keeping the painting's furniture (R4 Q1 B), and kept each instrument's default
label on `Instruments` as the first column to give way (R4 Q2 B).

**What already exists and is reused.**

- **Section machinery and view state:** `SectionKey`, `SectionSpec`, `SECTIONS` (`components/reference/reference-sections.ts`),
  `BUILDERS`, `referenceContent` (`reference-content.ts`), `createReferenceView` (`components/reference/reference-view.ts`),
  and `WORDMARK_ROWS` / `WORDMARK_COLUMNS` / `WORDMARK_STOPS` (`components/reference/wordmark.ts`).
  `createReferenceView` owns highlight memory, per-section remembered state, scroll state, serialised
  copy queue, and `requestRender` on copy settle (`reference-overlay` D10–D12; `reference-instruments-and-rows`
  D10; `reference-modifiers` D1).
- **Theme and pi-tui primitives (measured on the installed `1.4.0`; present in `1.7.0` and `1.8.0`
  per part 1's `reference-overlay/research-chidi.md` (`:162`, `:221`, and its 1.8.0 addendum)):**
  - `Theme` exposes `appearance: ThemeAppearance` (`theme.d.ts:61`), `style`, `fg`, `getFgAnsi`,
    `getBgAnsi`, and `getColorMode()`. In built-in `light.json`, `text`, `muted`, and `error` clear
    readable contrast on light backgrounds, while `borderMuted` is a quiet border token (`D1`, Note on
    light-terminal contrast).
  - `@earendil-works/pi-tui` exports `parseColor`, `foregroundAnsi`, `backgroundAnsi`, `sliceByColumn`,
    `truncateToWidth`, `visibleWidth`, and `wrapTextWithAnsi`. On plain text, `wrapTextWithAnsi` emits
    no `\x1b` bytes, returns `[""]` on `""`, hard-breaks unbroken 4,000-column tokens by terminal column,
    and never splits a double-width glyph across a boundary (`"漢字".repeat(10)` at width `5` returns ten
    4-column lines).
- **Footer row layout and expiry-free binding (`prototype-p1-derek.md`; `michael-council-rulings.md`
  ruling 1):** `components/row/row-renderer.ts` builds rows over `planRow` and `HStack` (`pi-tui` `1.4.0`
  `h-stack.js` measures every child at the row's width before allocating and rendering each child given
  `> 0` columns). `instrument-binding.ts` provides `DrawnInstrument.drawn` and `topLevelFormat` behind
  `containProvided`, sharing `resolveAt` with `render` while dropping `expireAt` instants.
- **Configuration read facts:** `configuration.ts` already collects `placements`, `refusals`,
  `definitions`, `file`, `rowGap`, and `locale` outside `components/row/` (`ADR 0035`), and
  `placement.ts` owns the shared outcome rule.

**Constraints.**

- **Single release and branch stack:** `reference-look` branches from `reference-overlay` at `7e505a9`
  and merges back into `reference-overlay` before PR #33 lands (`owner-rulings.md` R3). Parts 1–3
  designs and specs bind except where `reference-look` modifies them (`michael-orientation.md` §1, §3).
- **No store changes, no footer changes, no new subscriptions:** The overlay never receives the store,
  never starts timers or subscriptions, keeps no cache of drawn lines, leaves `createFooter`'s signature,
  `footer-setup.ts`, footer bytes, and store timing untouched, and leaves `package.json` (`"*"` peer range,
  `exports["./instruments"]`) and Joel's `~/.pi/agent/pi-jefferson.json` untouched (`owner-rulings.md`
  R2; `michael-orientation.md` §3).
- **Import boundaries (`ADR 0009`, `extension-source-layout`):** `components/reference/` may import
  only `./`, `../../data/` types, `../../instrument-contract.ts`, and host packages; `components/row/`
  may import only `./`, `../../data/` types, `../instruments/instrument.ts`, and host packages.
- **Erasable TypeScript, Node 22/26 parity, reset/column rules, vocabulary, and quoted-name pins:**
  `.ts` relative imports, no `Intl` in pinned strings, reset before pads, `visibleWidth`/`truncateToWidth`
  column math, ADR 0015 vocabulary (`row`, `instrument`, `configuration file`), and `tests/jefferson.test.ts:1531-1541`
  forbidding quoted `"dim"` (and other modifier names) in shipped files outside `format.ts` (`AGENTS.md`;
  `michael-orientation.md` T2).

## Goals / Non-Goals

**Goals:**

- Apply Joel's approved mock look (`owner-rulings.md` R2) across all four sections while preserving live
  readings, fixed-fact column plans, store non-expiry, and footer containment.
- Adapt readable text, quiet rules, and selection styling for light terminals (`theme.appearance`) via
  view-painted roles while keeping painting furniture (`owner-rulings.md` R4 Q1 B).
- Keep `Instruments`' default label as the first column to give way (`R4 Q2 B`) in a 4-column
  `instrument | in your footer | label | default format` table matched by full identity.
- Replace `Rows`' 4-column table with a live footer picture built through the footer's own row layout
  without casts or caching, underlining picked text, dropping a `✦` pointer to a coloured card, keeping
  the picked unit inside `Rows`' body floor with picture windowing, and moving the source statement under
  the card (`R2` item 8; Prototype P1).
- Give `Variables` and `Modifiers` breathing space, coloured group headings with fading rules, wrapping
  descriptions/sentences/card fields/reasons up to fixed row caps, overflow-windowed source tabs, badge
  key hints, star/toast copy feedback, and a section-data physical-row height budget.

**Non-Goals:**

- Adopting the mock's static snapshots, raw `38;2`/`48;2` escapes, 2-second toast timer, `"could not copy"`
  text, `"q"` close key, `92%`/`minWidth: 90` options, or value-sized column widths (`proposal.md`).
- Editing `createFooter`'s signature, `footer-setup.ts`, `components/variables/headings.ts`,
  `instrument-contract.ts`, `registration.ts`, warning texts, `equal` rows, or `package.json`.
- Project documentation, ADRs extending and revising `0034`, extending `0035`, and revising `0036`, and
  deleting the installed `jefferson-mock.ts` extension (docs pass and post-merge hand-offs, never coder tasks).

## Module & File Placement

The reference preserves its two-home split (`ADR 0009`): process-flow builders directly under
`extensions/jefferson/` gather live data, formats, placements, and footer layout; `components/reference/`
holds section metadata, palette/theme adapters, art, and drawing; `components/row/` gains one stateless
picture entry point parameterized on the instrument type so `components/row/` never imports
`instrument-binding.ts`.

**New files.**

| Path | Single responsibility | Imports | Export pin |
|---|---|---|---|
| `extensions/jefferson/components/reference/palette.ts` | Canonical home of every painting hex (reading `WORDMARK_STOPS` so pink, magenta, and purple have one source), `GROUP_COLOURS` (and type `GroupColour`), `TextRole` (`D1`), `colourFor` stable collapsed-title/name hash, and `createPalette(theme): Palette` mapping palette/text roles to truecolor/256-colour/light-theme ANSI styling without any quoted `"dim"`. | `@earendil-works/pi-coding-agent` (`Theme`, `ThemeColor` types), `@earendil-works/pi-tui` (`backgroundAnsi`, `foregroundAnsi`, `parseColor`, `Color` type), `./wordmark.ts` (`WORDMARK_STOPS`) | `GROUP_COLOURS`, `PALETTE`, `colourFor`, `createPalette` (type-only: `GroupColour`, `Palette`, `TextRole`) |

**Why a new palette module under `components/reference/`:** `reference-view.ts` paints row roles,
pills, rules, bands, and badges on every frame, while builders directly under `extensions/jefferson/`
need group colour names and `colourFor` without duplicating hexes or touching `wordmark.ts` (which
remains art literals only). Placing `palette.ts` in `components/reference/` keeps ADR 0009 import
direction one-way (builders already import `reference-lines.ts` and `reference-sections.ts` from
`components/reference/`) and satisfies `michael-council-rulings.md` ruling 13.

**Modified source files.**

- `extensions/jefferson/components/row/row.ts` — parameterizes `Cell<T extends Instrument = Instrument>`
  and `Row<T extends Instrument = Instrument>` (`michael-council-rulings.md` P1 ruling item 2). Imports
  only `type Instrument` from `../instruments/instrument.ts`, preserving `components/row/`'s import
  boundary (`ADR 0009`; `ADR 0035`) and keeping runtime exports `["ALIGNMENTS", "DISTRIBUTIONS"]`.
- `extensions/jefferson/components/row/row-renderer.ts` — leaves `createFooter` with its exact
  signature and extracts an internal generic tree builder shared with the new stateless single-call entry
  point `renderFooterPicture` (contract and type-only exports in `D4`). Records each drawn cell's text-only
  anchor (`start` = slot start + leading alignment pad + joint; `width` = clipped text columns less joint;
  omitted when `textWidth === 0`) and squeezed status (`renders.length < 2` while probe/measure text is
  non-empty) from `HStack`'s two-pass render order, carrying a `shortcut:` comment citing `pi-tui` `1.4.0`
  `h-stack.js` (`michael-council-rulings.md` P1 rulings 1, 3, 4). Imports only `./row.ts`, `./width-plan.ts`,
  `../instruments/instrument.ts`, `../../data/session-data-store.ts`, and host packages — zero import from
  `instrument-binding.ts`, preserving the `rowFiles` import-boundary loop in `tests/jefferson.test.ts`.
- `extensions/jefferson/configuration.ts` — types `Configuration.rows` and `PlacedRow.row` as
  `Row<DrawnInstrument>[]` so `reference-rows.ts` passes rows to `renderFooterPicture` with zero casts;
  adds `readonly align: CellAlign` to `Placement` (`:127-133`), populated at `defaultRow`'s
  `placements.push` (`:782`) and, in `normalizeRow`, from the `align` local (`:835`) at the
  `placements.push` (`:880`). That push sits outside the `MAX_CELLS` guard (`:868`), so it alone
  covers placements past each row's tenth.
- `extensions/jefferson/components/reference/reference-lines.ts` — remains types-only (zero runtime
  exports). Imports `type TextRole` and `type GroupColour` from `./palette.ts` (`palette.ts` defines
  both; `reference-lines.ts` defines neither), defines `TextRun` (`D3`), `ReferenceCell`, `ReferenceHeading` (carrying
  `colour: GroupColour`), `ReferenceNote` (`kind: "note"`, `runs: readonly TextRun[]`),
  `ReferenceTableLine` (renaming `ReferenceLine`, keeping `kind: "line"`, and deleting
  `ReferenceLine`), `SectionColumns` (`{ readonly headers: readonly string[]; readonly roles:
  readonly TextRole[]; readonly rowCaps: readonly number[]; readonly plan: (shared: number, facts:
  SectionFacts) => readonly number[] }`, with one entry per column in drawing order; `D5` states the
  rule for `rowCaps`), `ReferenceTableBody` (`kind: "table"`, carrying `columns: SectionColumns`),
  `ReferencePictureRow`, `ReferencePictureItem`, `ReferenceCardField` (`D3`),
  `ReferencePictureStatement`, and `ReferencePictureBody` (`kind: "picture"`), and updates
  `SectionSpec` (`letter`, `label`, `colour: GroupColour`, `hasSources`, and `bodyFloor: number`;
  `headers` and `plan` move into `SectionColumns`, and `SectionSpec` has no `columns` field because
  a picture section has no columns, and an optional field would leave the view a branch where a table
  body meets a record with none, which could only throw inside pi's render path at `pi-tui` `1.4.0`
  `tui.js:1003`—uncaught—or draw silently wrong) and sets `ReferenceTab` to `{ readonly source:
  string | undefined; readonly label: string | undefined; readonly body: ReferenceTableBody |
  ReferencePictureBody }` (`lead`, `sentence`, and `lines` are all deleted).
- `extensions/jefferson/components/reference/reference-sections.ts` — exports `VARIABLES_COLUMNS`,
  `INSTRUMENTS_COLUMNS`, and `MODIFIERS_COLUMNS`, each a `SectionColumns` holding the lowercase headers
  (`["name", "shows", "number", "meaning"]`, `["instrument", "in your footer", "label", "default format"]`,
  `["write", "looks like", "meaning"]`), D5's roles and row caps (`[1, 1, 1, MEANING_ROW_CAP]`,
  `[1, 1, 1, 1]`, `[1, 1, MEANING_ROW_CAP]`), and the section's plan; updates `SECTIONS` to carry
  `letter`, `label`, `colour` (`"pink"`, `"magenta"`, `"purple"`, `"sea"`), `hasSources`, and
  `bodyFloor` (`TABLE_BODY_FLOOR = 8`, `ROWS_BODY_FLOOR = 18`) with no headers, `plan`, `columnRoles`,
  or `columns`; deletes `rowsPlan`, `ROWS_HEADERS`, and every constant only `rowsPlan` reads
  (`DRAWN_COLUMNS`, `FROM_FLOOR`, `FROM_MAX`, `FORMAT_FLOOR`, `FORMAT_MAX`, `DRAWS_FLOOR`,
  `ALL_COLUMNS_FROM`, `FROM_AND_DRAWS_FROM`), beside `DRAWN_TEXT` (superseded by frame-allowed
  `pictureWidthOf`); exports `pictureWidthOf(inner, labelWidth)` (D7) beside `writeNumber`,
  `MODIFIER_BAR_WIDTH`, `GAP`, `HEADER_INSET`, `NOT_DRAWN`, and `DRAWS_NOTHING = "(draws nothing)"`
  (both exported for their readers `reference-rows.ts` and `reference-instruments.ts`), `SECTIONS`,
  `VARIABLES_COLUMNS`, `INSTRUMENTS_COLUMNS`, `MODIFIERS_COLUMNS`, `TABLE_BODY_FLOOR`,
  `ROWS_BODY_FLOOR`, `MEANING_ROW_CAP`, `SENTENCE_ROW_CAP`, `CARD_FIELD_ROW_CAP`, and
  `REASON_ROW_CAP`.
- `extensions/jefferson/reference-content.ts` — adds `width: number` to `SectionBuilder` and
  `referenceContent(inputs, section, source, width)` so width-dependent picture building receives the
  frame's inner width (`revising` part 2 D5).
- `extensions/jefferson/reference-variables.ts` — emits `ReferenceTableBody` carrying
  `columns: VARIABLES_COLUMNS`, with `sentence` runs (`✦ from your extension <name> · write them as
  $<name>.‹variable›`), `GroupColour` keyed by `HEADINGS` on Jefferson's tab only and `colourFor(group)`
  on extensions, `cells` with `"meaning"` role override on indented form names, and `shownName` collapsed.
- `extensions/jefferson/reference-instruments.ts` — emits 4-column `ReferenceTableBody`
  (`instrument`, `in your footer`, `label`, `default format`) carrying `columns: INSTRUMENTS_COLUMNS`,
  matching placements by `placement.full` against `normalizeName(one.spelling)` / `definition.name`,
  setting cell roles (`"placed"`, `"faint"`, `"quieter"`), and drawing `DRAWS_NOTHING` in the
  `"quieter"` role when `defaultFormat === ""`.
- `extensions/jefferson/reference-rows.ts` — calls `renderFooterPicture` at `pictureWidthOf(inner,
  labelWidth)` over `inputs.configuration.rows` with the reader `D7` states (recording nothing); builds
  `ReferencePictureBody` with caption, `pictureLines`, `items` (id, copy `name`, `shownName`, `lineIndex`,
  `anchor`, `squeezed`, `cardTitle`, `cardColour: colourFor(placement.full)`, `fields`, reading each item's
  `format` separately per `D7`), and 5-state `statement` with `homeRelative`. Passes `inputs.sample` and
  `inputs.theme` as received so containment runs through `containProvided`.
- `extensions/jefferson/reference-modifiers.ts` — emits `ReferenceTableBody` carrying
  `columns: MODIFIERS_COLUMNS`; deletes `lead`; moves Modifiers' statement into a `ReferenceNote` at the
  top of `ReferenceTableBody` composed by part 3's unchanged `statementOf`, `tokensPartOf`, and
  `modelPartOf` (`:68-99`) with the `"✦ examples on "` prefix (`D3`); assigns `GroupColour` keyed by
  `ModifierKind` plus `Colours` (`"magenta"`) and `Visuals` (`"purple"`); marks format-language example
  cells with role `"raw"` and `Colours` written names (`texts[0]` plain `"|<colour>"`) with role `"name"`;
  the `$timed` description carries no override and inherits the column's `"quieter"`.
- `extensions/jefferson/components/reference/reference-view.ts` — passes `inner` to `options.content(open,
  remembered[open].source, inner)`; uses `palette.ts` for all colours across dark and light
  appearances; draws the 10-row header band, section pills, overflow-windowed two-row tab strip,
  group headings with fading rules, `✦ ` cursor and selection band across every physical row of the
  highlighted line (the sentence and the note are never highlighted), badge key hints,
  `✦ copied <shownName>` toast / error-row refusal, section-data 9-tier physical-row height budget,
  and generic `ReferencePictureBody` layout (windowed picture, band + underline reopen across
  `\x1b[0m`/`\x1b[24m`/`\x1b[49m`, pointer drop, coloured card, and wrapped statement).
- `extensions/jefferson/startup.ts` — updates `overlayOptions.minWidth` from `76` to `78` (`D1`) and
  passes `width` in `content: (section, source, width) => referenceContent(..., section, source, width)`.

**Modified test files:** `tests/fake-theme.ts` (explicit `appearance` parameter defaulting to
`"dark"`), plus the stated changed expectations in `tests/instrument.test.ts`, `tests/wordmark.test.ts`,
`tests/jefferson.test.ts`, `tests/reference-view.test.ts`, `tests/reference-content.test.ts`, and new
`Placement.align` assertions in `tests/configuration.test.ts` (`D10`). `tests/row-renderer.test.ts` and
`tests/footer-setup.test.ts` remain untouched.

## Decisions

### D1. One palette home, 256-colour pill distinction, and light-theme role mapping

**Decision.** `components/reference/palette.ts` holds every painting hex once, reading `WORDMARK_STOPS`
for `pink`, `magenta`, and `purple` so no hex literal appears twice across `components/reference/` or
in `specs/` (`michael-council-rulings.md` ruling 13):

- `PALETTE` (`owner-rulings.md` R2 items 2, 4, 5, and 7): `pink: WORDMARK_STOPS[0]` (`#fd3064`),
  `magenta: WORDMARK_STOPS[1]` (`#f41cb0`), `purple: WORDMARK_STOPS[2]` (`#a41eff`), `sun: "#ff7a3d"`,
  `sea: "#3aa7ff"`, `teal: "#2dd4bf"`, `sand: "#ffb100"`, `gold: "#ffd36b"`, `star: "#fff6d0"`,
  `name: "#f4efff"`, `shows: "#ffcf5c"`, `number: "#5fc4b8"`, `meaning: "#a39cbd"`, `quieter: "#5f5878"`,
  `faint: "#3a3450"`, `selBg: "#2b1f42"`, `pillBg: "#241d36"` (the mock's value; `R2` items 2 and 9;
  `R4` Q1 B), `ink: "#16121f"`.
- **256-colour pill background (`theme.getColorMode()`):**
  - **The rule.** `createPalette` renders the pill background (inactive pills and key badges) from
    `pillBg` when `theme.getColorMode() === "truecolor"`, and from the indexed colour `parseColor(235)`
    when it is `"256color"`. This is `palette.ts`'s one mode-specific entry.
  - **Why.** `pi-tui` `1.4.0`'s `rgbToAnsi256` (`colors.js:199-214`) sends both `#241d36` (`pillBg`)
    and `#2b1f42` (`selBg`) to index `17`, violating `specs/reference-overlay/spec.md` (`"Distinct
    palette roles in 256 colours"`). Index `235` is distinct from `selBg` (`17`), `faint` (`59`), and
    `ink` (`16`), all measured, while keeping `#241d36` on dark truecolor terminals (`R4` Q1 B).
- Every palette colour renders via `parseColor` + `theme.style` (for text/fills) or
  `foregroundAnsi`/`backgroundAnsi(parseColor(...), theme.getColorMode())` (for the Rows band reopen
  sequence), never raw `38;2`/`48;2` strings (`reference-overlay/research-chidi.md` §7).
- `quieter` is the code identifier everywhere (never a quoted `"dim"` string, preserving
  `tests/jefferson.test.ts:1531-1541`).

**View-painted roles (`superseding` part 3 D2 and `ADR 0036`'s "no styling switch").** Section data
(`SectionColumns.roles` in `reference-sections.ts`) and the builders (`ReferenceHeading`, `TextRun`, and
`ReferenceCell` overrides) assign only `TextRole` / `GroupColour` names, never colour bytes
(`michael-council-rulings.md` ruling 5). The view paints
every row cell via `createPalette(theme)` except `"raw"`, which passes Modifiers' format-language
examples through untouched (keeping `Colours` line names `"name"` rather than `"accent"` per
`michael-orientation.md` §2 row 8). On a highlighted table row (`✦ ` + `row`), `createPalette` paints
every cell's text while keeping `"raw"` escapes intact and reopening the band after `\x1b[0m` (with
`|inverse` swapping fg/bg inside its own span).

`palette.ts` declares `export type TextRole = "name" | "shows" | "number" | "placed" | "star" |
"sand" | "meaning" | "faint" | "quieter" | "gold" | "raw"` beside `GroupColour` as the one home of
the role vocabulary:
- **On dark:** each role draws `PALETTE[role]`, except `placed`, which draws `teal`; `name` is bold.
- **On light:** `name`, `shows`, `number`, `placed`, `star`, and `sand` take the theme's `text`
  (`name` bold); `meaning`, `faint`, and `quieter` take `muted`; `gold` keeps its painting colour,
  because it marks only `✦`; `raw` passes through untouched.
Every text row of the table below is one of these roles.

**Attributes (`bold` and `italic`).** `Palette`'s `role` and `painting` take an optional final
`attributes?: { readonly bold?: boolean; readonly italic?: boolean }`, written into the same
`theme.style` call as identifier keys. Attributes are the same on both appearances. The view never
calls `theme.bold` or `theme.italic`: they go through chalk and write nothing under `node --test`.
- **Bold:**
  - the open tab's label: `role("star", label, false, { bold: true })`;
  - a group heading's title, but not its `✦`: `painting(colour, title, { bold: true })`, after the
    mock's `heading()`;
  - a `TextRun` with `bold: true`.
- **Italic:**
  - the tagline's words: `role("meaning", ..., false, { italic: true })`;
  - the tab cue, the Rows caption, and the statement's label when `italicLabel` is true:
    `role("quieter", ..., false, { italic: true })`.
- Bold already inside a member stays there: the `name` role, `cardTitle`, and the pill keys.

**Dark vs Light element table (`theme.appearance === "light"`).** On dark themes, every element uses
`PALETTE` matching the mock. On light themes (`owner-rulings.md` R4 Q1 B; `michael-council-rulings.md`
ruling 11; D1's note on light-terminal contrast):

| Drawn element | Dark role (`PALETTE`) | Light role (`theme.appearance === "light"`) |
|---|---|---|
| Frame gradient & sides | `WORDMARK_STOPS` via `theme.style` | Keeps painting (`WORDMARK_STOPS`) |
| Wordmark art | `WORDMARK_COLUMNS` via `theme.style` | Keeps painting (`WORDMARK_COLUMNS`) |
| Tagline `✦` / Words | `sand` / `meaning` (italic) | `sand` / `theme.fg("muted", ...)` (italic) |
| Open pill (bg / key+label) | `sectionColour` / `ink` (bold key) | Keeps painting (`sectionColour` / `ink`) |
| Inactive pill (bg / key / label) | `pillBg` / `sand` (bold) / `meaning` | Keeps painting (`pillBg` / `sand` / `meaning`) |
| Open tab `◆ label` / Inactive `◇ label` & `…` | `star` (bold) / `meaning` | `theme.fg("text", ...)` (bold) / `theme.fg("muted", ...)` |
| Tab cue `tab ⇥ for more` | `quieter` (italic) | `theme.fg("muted", ...)` (italic) |
| Open underline `━` / Inactive `─` & tail | `sand` / `faint` | `sand` / `theme.fg("borderMuted", ...)` |
| Intro / sentence `✦` / Prose / `$name` | `gold` / `meaning` / `sand` | `gold` / `theme.fg("muted", ...)` / `theme.fg("text", ...)` |
| Column headers | `quieter` | `theme.fg("muted", ...)` |
| Group heading `✦`, title, first 35% of rule | `GroupColour` hex | Keeps painting (`GroupColour` hex) |
| Group heading rule `35%..70%` / `70%..100%` | `faint` / `ink` | `theme.fg("borderMuted", ...)` / `theme.fg("borderMuted", ...)` |
| Table cursor `✦ ` / Selection band | `pink` / `selBg` | `pink` / `theme.getBgAnsi("selectedBg")` |
| Table row `name` / `shows` / `number` / `placed` | `name` (bold) / `shows` / `number` / `teal` | `theme.fg("text", ...)` (bold on `name`) |
| Table row `meaning` / `faint` / `quieter` | `meaning` / `faint` / `quieter` | `theme.fg("muted", ...)` |
| Table highlighted row text | `pink` bold on `name`, row roles on `selBg` | `theme.style(..., { fg: "text", bg: "selectedBg" })` |
| Table row `raw` (Modifiers examples) | Format-language styling untouched | Format-language styling untouched |
| Rows caption / Picture border | `quieter` (italic) / `faint` | `theme.fg("muted", ...)` (italic) / `theme.fg("borderMuted", ...)` |
| Rows `row N` active / inactive | `pink` (bold) / `quieter` | `theme.fg("text", ...)` (bold) / `theme.fg("muted", ...)` |
| Rows picked band + underline | `selBg` + `\x1b[4m` | `theme.getBgAnsi("selectedBg")` + `\x1b[4m` |
| Rows pointer (`✦`, `│`) | `pink` (the mock's `fg(C.pink, …)`, `handoff/jefferson-mock.ts.txt:375-376`) | Keeps painting (`pink`) |
| Rows card border & card title `✦` | `cardColour` (painting hex) | Keeps painting (`cardColour`) |
| Rows card title name | `cardColour` (bold) | `theme.fg("text", ...)` (bold) |
| Rows card keys / `where` / `draws` | `quieter` / `meaning` / `meaning` | `theme.fg("muted", ...)` |
| Rows card `from` / `format` | `star` / `shows` | `theme.fg("text", ...)` |
| Rows `read from` / outcome & `<path>` / reason | `quieter` (italic on `read from`) / `meaning` | `theme.fg("muted", ...)` |
| Key hint badges / Hint labels | `pillBg` + `sand` / `quieter` | Keeps painting (`pillBg` + `sand`) / `theme.fg("muted", ...)` |
| Copy toast `✦` / Copy text / Refusal | `teal` / `star` / `theme.fg("error", ...)` | `teal` / `theme.fg("text", ...)` / `theme.fg("error", ...)` |

Note on light-terminal contrast (`michael-council-rulings.md` ruling 11: every piece of text takes
theme text tokens, and the border and pointer are furniture; source: pi `1.4.0`'s built-in light
theme `@earendil-works/pi-coding-agent/dist/modes/interactive/theme/light.json`, with `text`,
`muted`, `error`, `borderMuted`, and `selectedBg` resolved through pi-tui's `parseColor` and
`colorToRgb` and compared by WCAG relative luminance):

- On a light terminal, every readable text uses `text` (`10.64:1` on white, `8.50:1` on `selectedBg`),
  `muted` (`5.00:1` on white), or `error` (`5.54:1` on white) — including the picked card's title name
  (`theme.fg("text", ...)` bold) — with one exception: group-heading titles; `borderMuted` (`2.59:1`
  on white) is a quiet border token only.
- `owner-rulings.md` R4 Q1 B keeps group-heading titles in the painting's colours by Joel's ruling. On
  white they measure `sun` `2.59:1`, `sea` `2.58:1`, `teal` `1.86:1`, `sand` `1.82:1`, `gold` `1.42:1`,
  `pink` `3.63:1` (`2.90:1` on `selectedBg`), `magenta` `3.72:1`, and `purple` `4.99:1`, so only `purple`
  clears `4.5:1`.
- Stars, the rule's coloured part, the pills (whose text sits on their own fills), the card border, and
  the pointer are decorative.
- Joel's live check judges whether the group-heading titles read (`Migration Plan` step 5).

**Rejected.** Builder-painted SGR (cannot turn highlighted names pink or adapt light text in one place);
`#26262e` in every mode (it changes the dark truecolor look R4 Q1 B promised exactly).

### D2. Deterministic group colours and card colours

**Decision.** `GROUP_COLOURS` is the ordered tuple of the eight palette names in `owner-rulings.md`
R2 item 4's order: `["sun", "sea", "teal", "sand", "gold", "pink", "magenta", "purple"] as const`.
`GroupColour` is its element type, `(typeof GROUP_COLOURS)[number]`, declared in `palette.ts` (and
imported as a type by `reference-lines.ts`). A group colour's hex is `PALETTE[name]`, so the eight
values are written only in `PALETTE`.

- **Jefferson (`reference-variables.ts`):** Maps `keyof typeof HEADINGS` to `GroupColour` (`model: "sun"`,
  `context: "sea"`, `messages: "teal"`, `tokensThisSession: "sand"`, `tokensLastTurn: "gold"`,
  `cost: "pink"`, `workspace: "magenta"`, `status: "purple"`), typechecked exhaustively against `HEADINGS`
  and looked up via a reverse map only when `set.extension === OWN_EXTENSION`. A provider group titled
  `"Cost"` never borrows Jefferson's pink (`michael-council-rulings.md` ruling 12).
- **Modifiers (`reference-modifiers.ts`):** Maps `Record<ModifierKind, GroupColour>` (`string: "sun"`,
  `attribute: "sea"`, `number: "sand"`), plus `"magenta"` for `Colours` and `"purple"` for `Visuals`.
- **Extension groups & Rows card colours (`palette.ts`):** `colourFor(label)` hashes the collapsed
  title (or `placement.full` for Rows cards) using unsigned 32-bit FNV-1a over UTF-16 code units
  modulo `GROUP_COLOURS.length` into `GROUP_COLOURS`. Same input produces the same painting colour on
  every frame, tab, and arrival order. Heading rules paint `0..<Math.ceil(left * 0.35)` (or
  `< left * 0.35`) matching the mock's `i < left * 0.35 ? colour : i < left * 0.7 ? faint : tail`
  (`michael-council-rulings.md` ruling 19).

**Rejected.** Attaching colours inside `components/variables/headings.ts` (would alter a pinned export or
leak `components/reference/` types into `components/variables/`); a single fixed extension group colour
(violates R1's group discernibility).

### D3. Generic section bodies, `lead` removal, and width seam

**Decision.** `lead` is deleted unconditionally from `ReferenceTab` (`michael-council-rulings.md` ruling 4):
Rows' source statement moves under the detail card inside `ReferencePictureBody`, and Modifiers'
statement moves into a `ReferenceNote` (`{ kind: "note", runs }`) as the first item of Modifiers'
`ReferenceTableBody` (before `String`'s heading, whose blank row the view draws (`D5`)). The note's text is composed by part 3's
unchanged `statementOf`, `tokensPartOf`, and `modelPartOf` (`reference-modifiers.ts:68-99`), with one
change: the prefix `"Examples: "` becomes `"✦ examples on "` (following the `✦` lowercase intro of the
extension sentence in `michael-orientation.md` §2 row 6 and `D1`'s `Intro / sentence ✦` row, and the
mock's `"on $totalTokens"` cited by ruling 4). The note takes one row by `D5`'s one-row rule.
The extension sentence lives only on `ReferenceTableBody.sentence`, and the view draws it as `D6`'s
tier 5 (today `reference-view.ts:432` reads `tab.sentence`). Rows' former second row is
`ReferencePictureStatement.detail` (`D7`), and Modifiers' former `lead` is the note;
`ReferenceTab.sentence` is deleted together with `lead` and `lines`.

`ReferenceTab.body` is a two-variant union declared generically in `reference-lines.ts`:

- **`ReferenceTableBody` (`kind: "table"`):** `columns: SectionColumns`, `sentence: readonly TextRun[]
  | undefined` (for extension tabs in Variables), and `entries: readonly (ReferenceNote |
  ReferenceHeading | ReferenceTableLine)[]`. `TextRun = { readonly text: string; readonly role:
  TextRole; readonly bold?: boolean | undefined }`:
  - The Variables sentence is five runs, in this order:
    1. `"✦"` with role `"gold"`;
    2. `" from your extension "` with role `"meaning"`;
    3. `<name>` with role `"star"` and `bold: true`;
    4. `" · write them as "` with role `"meaning"`;
    5. `"$<name>.‹variable›"` with role `"sand"`.
  - Modifiers' note is two runs: `"✦"` with role `"gold"`, then the rest of the composed text with
    role `"meaning"`.
  - The view paints each run with the palette's `role` (`D1`) and passes `{ bold: true }` to `role`
    where `bold` is true (`D1`).
  `ReferenceLine` is renamed `ReferenceTableLine` and keeps `kind: "line"`, giving `{ kind: "line"; id;
  name; shownName; cells }` (`cells: readonly ReferenceCell[]`, `{ readonly text: string; readonly
  role?: TextRole | undefined }`, inheriting `columns.roles[i]` when `role` is `undefined`);
  `ReferenceLine` is deleted.
- **`ReferencePictureBody` (`kind: "picture"`):** `caption: string`, `pictureWidth: number`,
  `labelWidth: number`, `pictureLines: readonly ReferencePictureRow[]` (`{ label?: string | undefined, text: string }`),
  `items: readonly ReferencePictureItem[]` (`{ id, name, shownName, lineIndex, anchor?: { start, width } | undefined,
  squeezed: boolean, cardTitle, cardColour: GroupColour, fields: readonly ReferenceCardField[] }`), and
  `statement: ReferencePictureStatement` (`{ label, separator, path, detail?: string | undefined, italicLabel }`).
  The repository compiles with `exactOptionalPropertyTypes`, so a member a builder may set to
  `undefined` (`ReferenceCell.role`, `TextRun.bold`, `ReferencePictureRow.label`,
  `ReferencePictureItem.anchor`, and `ReferencePictureStatement.detail`) must say so in its type (`?: T
  | undefined`), letting `D4`'s "or `undefined` when absent" hold as written.
  `ReferenceCardField = { readonly label: string; readonly text: string; readonly role: TextRole;
  readonly rowCap: number }`: the view draws `label` in the `"quieter"` role inside the card's
  10-column key column, and draws `text` in `role`, wrapped to `rowCap` rows with the last cut row
  ending in `…` (`D5`). Rows' body always has at least one item, and every picture row has at least one
  item, because
  `configuration.ts` never yields an empty picture: `normalizeRow` rejects an empty row (`:805`), a
  document with no rows takes the default row (`:985-986`), the no-file, unreadable, and rejected reads
  take the default row (`:1119`, `:1137`, `:1173`), and `defaultRow` pushes `DEFAULT_CELLS` (`10`) `blank`
  placements (`:197`, `:775-785`). So the view's unchanged first-visit fallback always lands on an item.

**Width seam (`content(section, source, inner)`).** `ReferenceViewOptions.content`, `referenceContent`,
and `SectionBuilder` add `width: number` (`inner = frameWidth - FRAME`), called once per render after
`inner` is computed (`revising` part 2 D5's rejection of passing width now that R2 item 8 requires a
frame-fitted footer picture). `createReferenceView` stays completely free of Rows branches: the view
chooses the renderer by the open tab's `body.kind`. A table body is drawn with the `columns` it carries
(its header row, roles, row caps, and plan), and a picture body as D4 and D7 describe, with view-owned
highlight resolution, fallback, band+underline drawing, pointer column calculation, windowing, and card
wrapping (`michael-council-rulings.md` ruling 3).

**Rejected.** Keeping `content(section, source)` and returning a width closure inside `ReferenceTab`
(captures live `inputs` closures across returns and complicates `reference-content.test.ts` assertions);
passing `highlight` into builders (`CR-2` Option b — violates view-owned highlight fallback on first
visit).

### D4. Stateless footer picture entry point and `Placement.align`

**Decision.** `components/row/row-renderer.ts` keeps `createFooter` unchanged and exports one stateless
function sharing an internal `buildFooterTree<T extends Instrument>` helper, with its contract types
exported as types only beside the function:

- `CellText<T extends Instrument> = (instrument: T, readings: Readings, width: number, theme: Theme) => string`
  - Pure read returning the text the cell draws at `width` and recording nothing.
  - The picture calls it at probe width `0`, at the row's width, and at the cell's allocation (P1: `2.25`
    to `3` calls per placement per frame). It never calls it at an allocation for a cell the host gave no
    columns, so no caller may depend on how many times, or at which widths, it runs.
- `TextAnchor<T extends Instrument> = { readonly holder: Cell<T>["holder"]; readonly line: number; readonly start: number; readonly width: number }`
  - The columns of one cell's own clipped text in `lines[line]`, excluding the alignment pad and the joint.
  - Present only when that text takes at least one column.
- `FooterPicture<T extends Instrument> = { readonly lines: readonly string[]; readonly anchors: readonly TextAnchor<T>[]; readonly squeezed: ReadonlySet<Cell<T>["holder"]> }`
  - `lines` are the footer's lines at `width`, gap rows included. Row `N` is `lines[(N - 1) * (1 + rowGap)]`,
    and the lines between rows are gap rows.
  - `squeezed` holds each held cell whose text at the row's width is not empty (`textAt(width) !== ""`)
    but which the host gave no columns.
- `renderFooterPicture<T extends Instrument>(rows: Row<T>[], readings: Readings, theme: Theme, rowGap: number, width: number, readText: CellText<T>): FooterPicture<T>`
  - Takes the frame's one `Readings` value, not a thunk, because it renders once.
  - Hands `() => readings` to the internal tree builder it shares with `createFooter`.
- Builds one fresh tree, runs `plan` + `seat` + `tree.render(width)` once, collects `anchors` and
  `squeezed` holders, and drops the tree before returning — upholding part 2's `"MUST keep no cache of
  drawn lines"` by construction (`michael-council-rulings.md` rulings 1 and 2).
- `Configuration.rows` becomes `Row<DrawnInstrument>[]` via parameterized `Cell<T>` and `Row<T>`
  (`row.ts`, defaulting to `Instrument`), so `reference-rows.ts` calls `cell.holder.current.drawn` with
  zero casts (`michael-council-rulings.md` P1 ruling 2). `footer-setup.ts` is untouched.
- **Anchor arithmetic:** Inside each cell's `render(cellWidth)`, `renderFooterPicture` captures
  `{ cellWidth, textOffset: before + lead.length, textWidth: Math.max(0, visibleWidth(clipped) - lead.length) }`.
  Using pi-tui `1.4.0`'s `h-stack.js` two-pass render order (documented with a `shortcut:` comment),
  `renders[1]` is the cell's allocated render: if `renders.length >= 2` and `renders[1].textWidth > 0`,
  it emits `{ holder: cell.holder, line, start: slotStart + renders[1].textOffset, width: renders[1].textWidth }`
  where `line = (row - 1) * (1 + rowGap)`; if `renders.length < 2` and `textAt(width) !== ""`, it adds
  `cell.holder` to `squeezed`. `slotStart` advances by `renders.length < 2 ? 0 : renders[1].cellWidth`.
- **Mapping `FooterPicture` to placements (`reference-rows.ts`):** The builder matches the records to
  placements by holder identity: `Placement.holder` is the same object as its cell's holder
  (`configuration.ts:780-782` and `:867-880`). For each placement:
  - the matching `TextAnchor` is the entry in `picture.anchors` whose `holder` is `placement.holder`
    (supplying `anchor: { start, width }` on `ReferencePictureItem`, or `undefined` when absent);
  - `squeezed` is `placement.holder !== undefined && picture.squeezed.has(placement.holder)`;
  - `lineIndex` is `(placement.row - 1) * (1 + rowGap)`, which equals the matching `TextAnchor`'s `line`
    when there is an anchor.
  A placement past its row's tenth has no holder, so it has no anchor and is not squeezed.
  `pictureLines[i]` carries `text: picture.lines[i]`, plus `label: "row N"` on row `N`'s line; gap lines
  carry no label.
- **Band + underline reopen (`michael-council-rulings.md` ruling `'Band and underline reopen'`, items 1–2):**
  On the visible `lineIndex` of the picked item (when `anchor` is defined), `reference-view.ts` walks
  `pictureLines[lineIndex].text` by visible column using `visibleWidth` (never re-slicing via
  `sliceByColumn`, avoiding Prototype P1's left-neighbour SGR re-emission hazard):
  - **Open (ruling item 1).** The band and the underline (`${bandBg}\x1b[4m`) open at the byte where
    the walk first reaches the anchor's first visible column (`col === anchor.start`). That is before
    every escape code the line carries at that column: the host's `\x1b[0m\x1b]8;;\x07` frame and the
    instrument's own opens alike.
  - **Why that works.** Those codes then sit inside the anchor: a `\x1b[0m` among them is followed by
    a reopen, and the instrument's own background open, written after it, stays over its text.
  - **Reopen (ruling item 2).** Inside `[start, start + width)`, the reopen follows exactly the three
    whole codes `\x1b[0m`, `\x1b[24m`, and `\x1b[49m`, matched as `/\x1b\[(?:0|24|49)m/g` (the complete
    set measured by `prototype-p1-derek.md` Result 4). A colour code's channels (`38;2;r;g;b`,
    `48;2;r;g;b`, `38;5;n`, `48;5;n`) are never read as a close, because pi-tui writes every close as
    its own code (`colors.js` `styleTextWithAnsi`), `truncateToWidth` writes `\x1b[0m`, and the host's
    frame is `\x1b[0m\x1b]8;;\x07`. An instrument's own `bg` open covers its span until its `\x1b[49m`
    close, where the band reopens (`michael-council-rulings.md` P1 ruling item 8;
    `prototype-p1-derek.md` Result 4).
  - **Close.** `\x1b[24m\x1b[49m` goes at the byte where the walk first reaches column `start + width`,
    before any code there.
- **Walk order, `Placement.align`, and no-anchor pointers:** `Placement` gains `align: CellAlign` at both
  `defaultRow` and `normalizeRow` (preserving written alignment past the 10th). Highlight walks
  `configuration.placements` in row and written order (`= left-to-right`). `where` formats `"row N, on
  the left"`, `"row N, on the right"`, or `"row N, in the center"` (`michael-council-rulings.md` ruling 9).
  When `anchor === undefined` (past the 10th, `spacer`/empty draw, squeezed to 0 cols, or any placement
  when there is no live sample (`D7`)), no picture text is underlined and the `✦` pointer drops from
  the middle of
  `"row N"` (`INSET + Math.floor(visibleWidth(label) / 2)`), while an anchored item drops from
  `INSET + labelWidth + 2 + anchor.start + Math.floor(anchor.width / 2)`.

**Rejected.** Adding optional parameters to `createFooter` + casting `DrawnInstrument` (`prototype-p1-derek.md`),
which risked `footer-setup.ts` passing a picture reader or leaking casts; a second width allocator
(redundant risk of divergence from the footer).

### D5. Integer geometry, fixed-fact column plans, and wrapping row caps

**Decision.** Each constant lives in one home, chosen by who reads it (`±1` boundary tests pin each
threshold):

- **`reference-sections.ts`, exported** (because a builder or `pictureWidthOf` reads them): `GAP` (as
  now), `HEADER_INSET`, `TABLE_BODY_FLOOR`, `ROWS_BODY_FLOOR`, `MEANING_ROW_CAP`, `SENTENCE_ROW_CAP`,
  `CARD_FIELD_ROW_CAP`, `REASON_ROW_CAP`, and `pictureWidthOf`. `reference-view.ts` imports
  `HEADER_INSET` from it.
- **`reference-view.ts`, private:** `FRAME`, `GUTTER`, `TABLE_INSET`, `GUESSED_ROWS`, `HEADER_BAND_ROWS`,
  and `ART_ROWS = WORDMARK_ROWS.length` (replacing today's literal `6` at `:89`). Deletes `FURNITURE`,
  `BODY_FLOOR`, `ART_FROM`, `MARKER`, `SELECTED`, and `TAB_JOIN`: the body floor moves to
  `SECTIONS[...].bodyFloor`, the header band's threshold to `D6`'s tiers, the cursor is
  `painting("pink", "✦ ")` (`D1`), the selection is `bandBg` with `role(..., picked)` (`D1`), and the
  joins are `D8`'s two spaces. `GUESSED_ROWS` keeps its value `9` (`D6`) without `FURNITURE`.

- **Frame & insets:** `FRAME = 4` (`│ ` + ` │`), `HEADER_INSET = 2`, `TABLE_INSET = 2`, `GUTTER = 2`,
  `ART_ROWS = WORDMARK_ROWS.length` (`6`), `HEADER_BAND_ROWS = 10` (`1` top blank + `6` art + `1` blank +
  `1` tagline + `1` bottom blank). Body row composition across the inner width, from the mock:
  - **A table line's first row:** `TABLE_INSET` spaces, then the `GUTTER` (`✦ ` on the highlighted line,
    two spaces otherwise), then the planned columns, then spaces to the inner width. On the highlighted
    line the band spans the whole inner width.
  - **Its later rows and the column header row:** `TABLE_INSET` plus `GUTTER` spaces, then the columns
    (mock `:304`, `:312`).
  - **The extension sentence and Modifiers' note:** start at `TABLE_INSET` (mock `:297`).
  - **A group heading:** this is the one home of the blank-row rule. The view draws one blank body row
    before every `ReferenceHeading`, the first included, as the mock does with its `""` before
    `heading(...)` (`:317`, `:338`); builders emit no spacer entry; a heading entry therefore takes two
    physical rows for the physical-row scroll; and `j` and `k` skip the blank row with the heading,
    because neither is selectable. The heading itself starts at column `0` of the inner width, and its
    rule runs to the inner width's last column (mock `heading(title, colour, w)`, `:268-273`, `:317`).
- **Minimum whole-art render width:** `FRAME + HEADER_INSET` + the art's 72 columns
  (`WORDMARK_COLUMNS.length` in `wordmark.ts`) `= 4 + 2 + 72 = 78`. `startup.ts` keeps `minWidth: 78` as
  its pinned literal, guarded by the `78`/`77` whole-art scenarios, which fail if the art's width moves.
  At `77`, the 72nd art column clips while both frame edges draw; `76` stays the minimum narrow-render
  scenario width.
- **Wrapping caps (`components/reference/reference-view.ts` via `wrapTextWithAnsi`):** This is the
  one home for the table wrapping rule. On every render, the view wraps each capped text with pi-tui's
  `wrapTextWithAnsi` at the width of its column, or of the card's interior (or statement). For every
  wrapping table cell on every line, the view wraps at `Math.min(columns.rowCaps[i], layout.body)`
  rows (not only on the highlighted line, so a line's height never depends on where the highlight is),
  where `columns` is the table body's `SectionColumns`:
  - `VARIABLES_COLUMNS.rowCaps = [1, 1, 1, MEANING_ROW_CAP]`;
  - `INSTRUMENTS_COLUMNS.rowCaps = [1, 1, 1, 1]`;
  - `MODIFIERS_COLUMNS.rowCaps = [1, 1, MEANING_ROW_CAP]`.
  A cap of `1` is the one-row rule: the cell clips with `…`. The view never infers wrapping from a role
  (the `"meaning"` role also paints Instruments' `label` column and indented form names, and neither
  wraps). A line's height is the most rows any of its cells takes, and on every row after the first:
  - the gutter is two spaces, because the `✦ ` marker sits on the first row only;
  - a cell that has no row there is blank across its column's width;
  - each wrapping cell draws its next row in its own column (so a wrapped meaning sits under the
    `meaning` column per spec `"A meaning wider than its column"` and mock `:312`, and the selection
    band covers every row as the `reference-view.ts` bullet states).
  The `…` guarantee marks every cut:
  - `""` takes one empty row;
  - text that wraps to no more rows than its effective cap shows exactly those rows;
  - text that wraps to more shows exactly that many rows, none wider than its column, and the last
    row's last visible column is `…`, within the row's own columns;
  - breaks fall on terminal columns and never split a wide glyph.
  - Shipped case: `$uncachedTokens` at `78` columns with no terminal height reported (`GUESSED_ROWS = 9`,
    leaving `layout.body = 2` on Jefferson's Variables tab) shows two meaning rows, the second ending
    in `…`. The wrapped-text ruling's `"no shipped meaning is ever cut"` (`michael-council-rulings.md`)
    now holds whenever `layout.body >= MEANING_ROW_CAP` (`4` rows).
  - Constants: `MEANING_ROW_CAP = 4` (`>= 3` wrapped lines of Jefferson's longest shipped meaning
    `"input and cache writes, which no cache read supplied"` at `MEANING_MIN = 20`, `<= TABLE_BODY_FLOOR = 8`);
    `SENTENCE_ROW_CAP = 3` (holds 45-char extension name `"✦ from your extension <45> · write them as
    $<45>.‹variable›"` whole across 2 rows at `78` and 3 rows at `76`, capping longer names with `…`);
    `CARD_FIELD_ROW_CAP = 2` (caps wrapped `from`/`format` inside card interior `cw - 4 - 10`);
    `REASON_ROW_CAP = 2` (caps detail/rejection reason under source statement).
- **One-row text:** This is the one home of this rule. Every other piece of variable text in a body
  takes exactly one row and clips by columns with `…` (`truncateToWidth`):
  - **Rows' source-statement lead:** carries part 2 D13's rule — the outcome precedes the path, so a
    clip takes the path's end and the outcome words stay whole (`"The statement at 76 columns"`).
  - **Modifiers' note:** carries part 3's rule (`reference-modifiers.ts:92-95`) — the number precedes
    the model, so a clip takes the end of the model id.
  - **The card's title, inside its top border:** both corners and at least one `─` stay while the
    card is at least 4 columns wide; below that the card clips with the frame (Narrow renders).
  - **A group heading's title:** its fading rule takes the columns left, and none when the title fills
    the row.
- **Narrow renders:** This is the one home of the rule. Every column count the view derives from the
  render width is clamped before use: `Math.max(0, ...)` — or `Math.max(1, ...)` for a wrap width.
  That covers:
  - `repeat` counts: the frame, the tab strip's `─` fill, the heading rule, the picture's and the
    card's borders, and the card title's `─` run;
  - wrap widths: table cells, the card interior (`cardWidth - 14`), and the statement;
  - clip widths;
  - the card's width and the pointer column.
  Every body line, the picture body's included, passes through the frame's existing clip to the inner
  width. So part 1's `"The overlay is drawn for laptop and monitor widths"` holds for every body kind:
  pi clamps the overlay to the terminal less its margins (`pi-tui` `1.4.0` `tui.js:880-881`), so
  widths below `minWidth: 78` do occur. Below `78` the overlay keeps no look of its own beyond this
  rule.
- **Variables (`["name", "shows", "number", "meaning"]`, roles `["name", "shows", "number", "meaning"]`):** `shared = Math.max(0, inner - TABLE_INSET - GUTTER)`
  (`render - 8`). `name` floor shrinks from `10` to `6` (`"name".length + GAP`), `NUMBER_WIDTH = 12`,
  `SHOWS_MIN = 8`, `SHOWS_MAX = 32`, `MEANING_MIN = 20`, `MEANING_FROM = 28`.
  - Jefferson (`widest = 21` -> `name = 23`): `120` → `[23, 32, 12, 45]`; `78` → `[23, 15, 12, 20]`;
    `71` → `[23, 8, 12, 20]` (narrowest with `meaning`); `70` → `[23, 27, 12, 0]`; `43` → `[23, 0, 12, 0]`;
    `37` → `[23, 0, 6, 0]`; `31` → `[23, 0, 0, 0]`.
  - Short-name tab (`widest <= 4` -> `name = 6`): `54` → `[6, 8, 12, 20]` (narrowest with `meaning`);
    `53` → `[6, 27, 12, 0]`.
- **Instruments (`["instrument", "in your footer", "label", "default format"]`, roles `["name", "placed",
  "meaning", "shows"]`):** `INSTRUMENT_MIN = 12` (`"instrument".length + 2`), `PLACED_WIDTH = 16`
  (`"in your footer".length + 2`), `LABEL_MIN = 8`, `LABEL_MAX = 24`, `FORMAT_MIN = 20`. Give-way order:
  `label` (`rest < 44`), `in your footer` (`rest < 36`), `default format` (`rest < 20`), `instrument`
  last.
  - Jefferson (`widest = 8` -> `instrument = 12`): `120` → `[12, 16, 24, 60]`; `78` → `[12, 16, 22, 20]`;
    `64` → `[12, 16, 8, 20]`; `63` → `[12, 16, 0, 27]`; `56` → `[12, 16, 0, 20]`; `55` → `[12, 0, 0, 35]`;
    `40` → `[12, 0, 0, 20]`; `39` → `[12, 0, 0, 0]`.
  - `in your footer` literals by placement identity (`placement.full`): single drawn row `● row N`
    (`"placed"`), multiple drawn rows `● rows 1, 3` (`"placed"`, deduplicated ascending row numbers),
    past-tenth-only `` `○ ${NOT_DRAWN}` `` (`"faint"`, composed from `NOT_DRAWN`), unplaced `○ not placed` (`"faint"`). Empty `defaultFormat`
    draws `DRAWS_NOTHING` in the `"quieter"` role.
- **Modifiers (`["write", "looks like", "meaning"]`, roles `["name", "quieter", "meaning"]`):** Same formula as part 3 D9 over `shared = render - 8`
  (`widest = 20` -> `written = 22`): `120` → `[22, 26, 40]`; `78` → `[22, 26, 22]`; `62` → `[22, 12, 20]`
  (narrowest with `meaning`); `61` → `[22, 26, 0]`; `42` → `[22, 12, 0]` (narrowest with `looks like`);
  `41` → `[22, 0, 0]`; `30` → `[22, 0, 0]`; `29` → `[21, 0, 0]` (`write` clips with `…`). The builder
  overrides `"raw"` on every format-language example (modifiers, colours, `$bar`), and the
  `$timed(notice, 8)` description cell carries no override, so it inherits `"quieter"` (the mock draws
  it dim, `:181`).

**Rejected.** Unbounded wrapped lines (`ZO-1`/`CAT-1` partial-visibility scroll requires new keys beyond
part 1 R9); reserving blank rows for missing `tabs`/`sentence` (`R1` rejected dead whitespace; fixed frame
height already prevents re-centring).

### D6. 9-tier physical-row height budget and source tab overflow

**Decision.** `layoutOf(reported, spec, sentenceRows, isTable)` (given whether the open tab's body is
a table in addition to `spec` and `sentenceRows`) budgets `usable = reported === undefined ||
reported < 1 ? GUESSED_ROWS : Math.floor(reported)` (`GUESSED_ROWS = 9`) in section-data priority order
(`michael-council-rulings.md` ruling 6). Each tier is taken whole while it fits. A tier from 2 to 6
fits while it leaves at least the body's first row; tier 7 fits while the rows left hold
`spec.bodyFloor`. At the first tier that does not fit, that tier and every tier after it are left
out, and the body takes the rows left. So the
extension sentence draws at its whole wrapped height, `min(wrapped rows, SENTENCE_ROW_CAP)` (`D5`), or
not at all; when it does not fit, the column header is left out with it.

1. Hints row (holding any toast) and the highlighted item's **first** physical row: for a table line,
   the row with the `✦ ` marker and the name; in Rows, the picked picture row with its `row N` label
   (`usable === 1` omits hints; `usable === 2` draws `[first row, hints]`; `usable === 3` draws
   `[2 body rows, hints]`). The body holds the rest of the item. This narrows the tier-1 wording of
   `michael-council-rulings.md`'s height-order and Rows rulings for two reasons: `owner-rulings.md`
   R1 ranks the menu and the tab strip above a meaning's continuation rows, and a tier that reserved
   the whole item would make the furniture appear and vanish as `j`/`k` crossed items of different
   heights.
2. Frame edges (`usable >= 4`, `2` rows).
3. Menu (`1` row, `usable >= 5`).
4. Tab strip (`2` rows when `spec.hasSources`: `usable >= 7` on framed layout).
5. Extension sentence (`sentenceRows` wrapped rows when present).
6. Column header (`1` row when the open tab's body is a table).
7. Section body floor (`spec.bodyFloor`: `TABLE_BODY_FLOOR = 8` for tables, `ROWS_BODY_FLOOR = 18` for Rows).
8. Breathing rows as one block (`1` blank after menu + `1` after tabs when `hasSources` + `1` after
   sentence when present — e.g. `2` rows on Jefferson Variables at `usable = 17`, `3` on extension tabs
   with 1-row sentence at `usable = 19`, `1` on Rows at `usable = 23`).
9. Whole 10-row header band. Tier 1's first row is one of the body's rows, so once tier 7 is taken
   it is counted inside `spec.bodyFloor`, not again. Each threshold is the hints row plus tiers 2–9
   (Jefferson's Variables: `1 + 2 + 1 + 2 + 1 + 8 + 2 + 10 = 27`; Modifiers: `24`; Rows: `33`;
   terminal rows are usable rows plus the `2`-row margin):

   | Section or tab | Usable rows | Terminal rows |
   |---|---|---|
   | Modifiers | 24 | 26 |
   | Variables and Instruments, Jefferson's tab | 27 | 29 |
   | Variables extension tab, 1-row sentence | 29 | 31 |
   | Variables extension tab, 2-row sentence | 30 | 32 |
   | Variables extension tab, 3-row sentence | 31 | 33 |
   | Rows | 33 | 35 |

   Between `26` and `34` terminal rows, switching section or source tab adds or removes the 10 header
   rows. This replaces parts 1–3's single threshold (`ART_FROM`) and follows `michael-council-rulings.md`
   rulings 6 and 8 (the height order and Rows).

Scroll clamps by physical row index so every physical line of the highlighted item stays inside `[scroll,
scroll + layout.body)`. This holds because no item is taller than the body (D5, D7). When
`drawn.length < layout.body`, each body renderer supplies its own blank filler.

**Source tab windowing (`reference-view.ts`).** On `tabStrip`, reserve `visibleWidth("tab ⇥ for more") + 2`
(`16` cols — the cue's `14` columns plus the two spaces before it) inside `inner - HEADER_INSET` (a
`56`-column label budget at `78` columns where `inner = 74`). From the mock's `tabs()`, each label is
`" ◆ <name> "` (open) or `" ◇ <name> "` (others), and two spaces follow each label. Parts are kept in
this order:
1. **The open label and the cue.** The open label clips (`truncateToWidth(openLabel, labelBudget, "…")`)
   only when it alone exceeds the label budget (`specs/reference-overlay/spec.md`; ruling 10).
2. **Overflow marks,** drawn only on a side where a label is hidden. Each `3`-column mark (`"…  "` /
   `"  …"`) is drawn only while it fits beside the open label, the left mark first and then the right.
   When the open label fits but a mark does not, that mark is left out, and the cue still says more
   sources exist.
3. **Neighbouring labels,** nearest first (`open ± d`), while each fits with its separator and the marks
   still needed.
Underline `━` matches the exact visible column span of the open tab, and `─` fills the rest
(`michael-council-rulings.md` ruling 10). With one source (only Jefferson registered), the strip is
the same: ` ◆ <label> `, its `━` underline and `tab ⇥ for more` (`specs/reference-overlay/spec.md`'s
"Source tabs show markers over an underline" and the mock's `tabs()`, `:250-264`, which draws them
for any non-empty list).

### D7. Rows picture width, windowing, card format, and 5 source states

**Decision.** `pictureWidthOf(inner, labelWidth) = Math.max(1, inner - 2 * HEADER_INSET - labelWidth - 4)`
and `cardWidth = inner - 2 * HEADER_INSET`, clamped at `0` (`D5`, Narrow renders), where `labelWidth = Math.max(5, visibleWidth(\`row \${maxRow}\`)) + 1`
(`6` for rows `1..9`, `7` for `10..99`). The second `HEADER_INSET` is the right inset that mirrors the
header's left one, so the picture's right border and the card's right border end in the same column,
`inner - HEADER_INSET` (`72` at a `78`-column render), and `4` is the picture's `"│ "` and `" │"`. The
design does not take the mock's `min(w - 8, 104)` because its picture lines run `3` columns past the
inner width below an inner width of `117` (`michael-orientation.md` T7), so at `78` its `66` columns
would overflow the frame. The values are unchanged: `(74, 6) → 60`, `(74, 7) → 59`, `(4, 6) → 1`, and
at `78` columns `inner = 74`, `pictureWidth = 60`, and `cardWidth = 70` (never overflows `inner`).
`rowGap` renders as unlabelled blank rows inside the picture border.

- **Windowing and below-floor fill order (`michael-council-rulings.md` ruling 8):** Rows' body is
  filled in this order by `D6`'s rule (with the cut-from-the-bottom exception on `(a)` below):
  - **(a) The core.** The picked picture row (with its `row N` label), then the card, then the source
    statement, stacked with no rows between them. When the body cannot hold all of `(a)`, it is cut
    from the bottom in this order: the statement's detail rows, the statement's lead, the card's
    bottom border, then the card's fields from the bottom up (and then the card's top border, leaving
    only the picked row at body `1`). The picked row is never cut. A wrapped field or reason that the
    cut lands in wraps at the rows left to it, so its last kept row ends in `…` (D5).
  - **(b) The connectors, as one 5-row block.** The picture's top and bottom edges, the pointer's two
    rows, and the blank row above the statement. The pointer may go before the card because once the
    edges are gone, the card sits directly under the picked row, whose own text is banded and
    underlined, and the card's title names the instrument, framed in its colour.
  - **(c) The caption** (`1` row).
  - **(d) The picture's other rows,** nearest the picked row first (`slots = 1 + remaining`, capped at
    `pictureLines.length`) via `start = Math.max(0, Math.min(pickedLine - Math.floor(slots / 2),
    pictureLines.length - slots))`, putting `row 1` near the top when highlighted.
  With the largest unit, `(a) + (b) + (c) = 12 + 5 + 1 = 18 = ROWS_BODY_FLOOR` (picked row `1` + card
  up to `8` with its title taking `1` row by `D5` + statement up to `3` with its lead taking `1` row by
  `D5` = `12`, connectors `5`, caption `1`), so at `ROWS_BODY_FLOOR` only `(d)` gives way, as the Rows
  ruling requires. For a generic `ReferencePictureBody` with `items: []`
  (which the type allows, though `reference-rows.ts` never produces it), the view resolves no highlight
  (`reference-view.ts:307`), `j`, `k`, and copy change nothing (`:239`, `:278`), the body fills with an
  empty core (`(a)` is the statement alone, `(b)` is the picture's edges and the blank row above the
  statement with no pointer, `(c)` is the caption, and `(d)` is the picture's rows from row `1` with
  `start = 0`), and nothing draws a band, an underline, a pointer, or a card.
- **Card fields (each field's label, role, and row cap, in this order; these caps are why the card
  is at most 8 rows (`2 + 1 + 1 + 2` + two borders) in the core arithmetic, and `reference-rows.ts`
  imports `CARD_FIELD_ROW_CAP`):**
  - title: the card's title takes one row inside its top border by `D5`'s one-row rule.
  - `from` (role `"star"`, `rowCap: CARD_FIELD_ROW_CAP`): `plainText(placementOutcome(placement,
    configuration, registry).text)`, the one placement rule in `placement.ts` (unchanged by this change).
    Its four outcomes are `refused`, `pending`, `unknown`, and `source`, checked in that order; their
    words are given by `"One rule decides what a placement says"` and `"An instrument in Rows says
    whose it is, or why it renders the blank instrument"` (examples: `Jefferson ships it`,
    `<extension> provides it`, `the file defines it`, and the quoted unknown and pending sentences).
    Text passes through `plainText` per `"A provider's or the file's text is drawn as plain, single-line
    text"`.
  - `where` (role `"meaning"`, `rowCap: 1`): `"row N, on the left"` | `"row N, on the right"` | `"row N,
    in the center"`.
  - `draws` (role `"meaning"`, `rowCap: 1`; only when undrawn without anchor due to ceiling or host
    squeeze): `reference-rows.ts` composes both texts from `NOT_DRAWN` as
    `` `${NOT_DRAWN} (past the tenth)` `` | `` `${NOT_DRAWN} (no columns left in this row)` ``.
  - `format` (role `"shows"`, `rowCap: CARD_FIELD_ROW_CAP`; ruled by `"A Rows placement carries the format
    in force"`): `'live'` means the frame's sample has `sampledAt !== undefined`, as `reference-rows.ts`
    reads it today. This is the one home of the picture's reader rule: the picture's reader is
    `(instrument, readings, w, theme) => instrument.drawn(readings, w, theme).text` on a live sample
    (`readings.sampledAt !== undefined`), and answers `""` without asking the instrument when there is
    no live sample (`readings.sampledAt === undefined`). On a released sample Rows asks no instrument at
    all — not in the picture, not for the card — because `'The values update while the overlay is open'`
    requires every value to be unknown with no live sample, and provider variables read their extension's
    fields, which only `session_shutdown` clears (part 1 D8, `reference-overlay/design.md:596-601`). As a
    consequence, no placement draws text with no live sample, so none has an anchor, no provider function
    runs, and no fault is recorded (narrowing `michael-council-rulings.md` ruling 9's ``"keeps its anchor,
    as `blank`'s placeholder does"``). Only a placement whose outcome is `source` and which has a `holder`
    carries a `format`:
    - **Live sample (`sample.sampledAt !== undefined`):** `holder.current.drawn(sample, 0, theme).format`,
      the format of the state in force (`drawn` chooses the state from the readings, so width `0` does
      not change it).
    - **No live sample (`sample.sampledAt === undefined`):** `holder.current.topLevelFormat`, and no
      instrument is asked.
    (There is no separate `'contained'` branch: a provided draw that throws is already answered by
    `containProvided` with `topLevelFormat` at `instrument-binding.ts:420-424`, so the builder has nothing
    to tell apart.) The resolved format passes through `plainText`, and reads `DRAWS_NOTHING` when
    `""`. Every other placement carries no `format` field (outcomes `refused`, `pending`, or `unknown`,
    where `blank` draws in its place, or a placement past the tenth, which has no `holder`).
- **Five source states (`reference-rows.ts`):**

| State | Lead (`label` / `separator` / `path`) | Detail (`REASON_ROW_CAP = 2`) |
|---|---|---|
| accepted, with rows | `read from <path>` (`read from` italic) | — |
| no file | `no configuration file · <path>` | `the default row draws` |
| unreadable / unparseable | `<UNREADABLE> · <path>` (`could not be read or parsed · <path>`) | `the default row draws` |
| rejected | `rejected; the default row draws · <path>` | `plainText(file.reason)` (wrapped to cap) |
| accepted, no rows | `no rows; the default row draws · <path>` | — |

  Each lead takes one row by `D5`'s one-row rule, so a path wider than its room clips at its end while
  the outcome words stay whole. That is why the statement counts at most `3` rows (lead `1` +
  `REASON_ROW_CAP` `2`).

### D8. Mock visual tokens, pills, hints, and copy feedback

**Decision.** Exact literals matching `handoff/jefferson-mock.ts.txt` (`michael-council-rulings.md`
rulings 19, 20):

- **Pills (`menu`):** No cap glyphs; `" ${letter} ${label} "` joined by `"  "` (`" v variables  i
  instruments  r rows  m modifiers "`, `55` cols, `57` with `2`-col inset).
- **Hints (`HINTS` / `HINTS_WITHOUT_SOURCES`):** Rendered as sand key badges on `pillBg` (`" j k "`
  `move`, `" ⏎ "` `copy`, [`" ⇥ "` `sources`], `" esc "` `close`), separated by `"   "` (`51` cols
  with sources, `37` without, `<= 72`).
- **Toast & refusal:** Copy confirmation renders `"  " + teal("✦") + " " + text("copied " + shownName)`
  in the hints row until next key with no timer; clipboard refusal renders the refusal message (`Error.message`
  or `"copy failed"`) in `theme.fg("error", ...)` without any star until next key (`C4` contested — part
  1's copy queue and refusal requirements remain living and unmodified).

### D9. Documentation & ADRs (docs pass)

**Decision.** The docs pass (`Migration Plan` step 3, non-blocking) records:

- One ADR extending and revising `ADR 0034` and revising `ADR 0036`: view-painted semantic palette roles
  on section/cell data (`palette.ts`), section-data body shapes (`table` | `picture`), width passed to
  `content()`, and moving a table section's column record (`SectionColumns`) into `reference-sections.ts`
  to travel on its table body instead of on `SectionSpec` (revising ADR 0034's rule that the section
  record holds the column headers and the width rule, because a picture section has no columns and an
  optional field would leave the view a branch where a table body meets a record with none, which could
  only throw inside pi's uncaught render path or draw silently wrong).
- One ADR extending `ADR 0035` (and retiring the 4-column `Rows` table): stateless `renderFooterPicture`
  over parameterized `Cell<T>`/`Row<T>` and `Placement.align`.
- Updates to `AGENTS.md` (`"Adding a reference section"` step 1—whose `SectionSpec` field list of `headers`
  and `plan` becomes false—plus step 2 & step 4 role painting/picture styling; `"pi's rules, copied"`
  listing four files rather than three with `components/row/row-renderer.ts`'s `HStack` order `shortcut:`),
  `ARCHITECTURE.md`, `README.md`, and `docs/`.

### D10. Stated changed test expectations

Every existing test file or assertion moved by `reference-look` (`michael-orientation.md` T15;
`michael-council-rulings.md` rulings 1, 15, 16, 18):

- **`tests/row-renderer.test.ts` and `tests/footer-setup.test.ts`:** Unchanged, must stay green without edits.
- **`tests/instrument.test.ts:426`:** Types `const rows: Row[] = configuration.rows` because that test
  writes a plain `Instrument` object into `cell.holder.current`.
- **`tests/fake-theme.ts`:** `themeFor(mode, appearance = "dark")` passes `{ appearance }` to `Theme`
  (preserving dark mode for existing tests while allowing `themeFor("truecolor", "light")`).
- **`tests/wordmark.test.ts`:** `header` (`:70-83`) uses `rows: () => 30`, `width = 78`, and
  `.slice(2, 2 + WORDMARK_ROWS.length)` (top breathing band), while the art's column slice
  `.slice(2, 2 + 72)` → `.slice(4, 4 + 72)` (`HEADER_INSET = 2`) is in the test bodies `W2` (`:98`),
  `W3` (`:118`, `:127`), and `W4` (`:139`), not in the helper; plus at `:77` its hand-built table
  tab's `sentence: undefined, lead: undefined, lines: []` becomes `body: { kind: "table", columns:
  <that section's exported record>, sentence: undefined, entries: [] }`.
- **`tests/jefferson.test.ts`:** Export pin updates (in `Object.keys(module).sort()` order): the pin
  row `["../extensions/jefferson/components/row/row-renderer.ts", ["createFooter"]]` becomes
  `["createFooter", "renderFooterPicture"]`, adds `components/reference/palette.ts` (`["GROUP_COLOURS",
  "PALETTE", "colourFor", "createPalette"]`), and updates the `reference-sections.ts` pin row ending
  `["DRAWN_TEXT", "GAP", "MODIFIER_BAR_WIDTH", "NOT_DRAWN", "SECTIONS", "writeNumber"]` to
  `["CARD_FIELD_ROW_CAP", "DRAWS_NOTHING", "GAP", "HEADER_INSET", "INSTRUMENTS_COLUMNS",
  "MEANING_ROW_CAP", "MODIFIERS_COLUMNS", "MODIFIER_BAR_WIDTH", "NOT_DRAWN", "REASON_ROW_CAP",
  "ROWS_BODY_FLOOR", "SECTIONS", "SENTENCE_ROW_CAP", "TABLE_BODY_FLOOR", "VARIABLES_COLUMNS",
  "pictureWidthOf", "writeNumber"]` (removing `DRAWN_TEXT`). Three shared helpers update:
  - `showsOf` (`:59-70`) finds the header by `name`, reads the `shows` and `number` columns, and strips
    the `✦ ` marker instead of `→ `. Its callers `E1`, `"The Shows column…"`, and `E3` are listed
    below; add `"E7 a provider's report redraws the overlay with no key pressed"` and `"E12 with no
    live sample the overlay keeps drawing, and every value is unknown"` (their own assertions do not
    change).
  - `cellUnder` (`:1638-1648`) finds the header by `write`, takes the labels `looks like` and
    `meaning`, and strips `✦ `. `M22`'s calls at `:1679`, `:1688`, and `:1696` pass `"looks like"` and
    `"meaning"`, and its `→ ` strip at `:1682` becomes `✦ `.
  - `rowsColumnOf` (`:73-85`) is deleted with Rows' table: `S10` reads the rendered Rows view's `row 1`
    line with escape codes stripped (containing `Model: 125000`, and after the push `Model: 130000`);
    `R2-4` keeps its one-notice assertion, asserting that the picked `model` card's `format` line
    reads `$taiknr.saved` (`D7`) and that its `row 1` line carries no underline (`\x1b[4m`) because
    `model` draws nothing and has no anchor (`D4`).
  The `minWidth: 76` literal updates `76` → `78` in `E1` and `E2` only. The other listed tests (`E1`,
  `E3`, `S10`, `R2-4`, `M22`, and `"The Shows column…"`) update their render widths, headers, marker,
  `◆`/`◇` tab strip, new extension sentence, and Rows reading as stated (`M22:1674-1676` finds each
  heading by ``inside(text).trim().startsWith(`✦ ${heading} `)`` instead of `trim() === heading`
  because a heading now draws `✦ <Title>` and its rule per `D5`, and `M22:1678` updates `"Examples:
  $totalTokens"` → `"✦ examples on $totalTokens"`). `"E6 the overlay keeps every line on screen at
  every terminal height"` updates art thresholds (`terminal.rows = 29` `true`, `28` `false`, `24`
  `false`) and `✦ ` / `esc` badge assertions at heights `6, 4, 3, 2` (keeping `9` lines at `rows: 0`),
  plus header-band threshold checks one row either side of each section's threshold: Modifiers `26`/`25`,
  Variables `29`/`28`, and Rows `35`/`34` terminal rows (`D6`). `"E1 a session where no extension
  registered names Jefferson alone"` (`:216-225`) finds the strip's label row as the rendered line
  containing `◆`, at its existing render width, and asserts its `inside(...)` contains
  `◆ Jefferson` and `tab ⇥ for more`, with exactly one `◆` and no `◇`.
- **New Prototype-P1 & Rows picture tests (`tests/footer-picture.test.ts`):**
  `renderFooterPicture` lines match `createFooter(...).render` at `78`, `100`, and `140`,
  the picture passes the store zero expiries and arms nothing (and leaves footer `$timed` hiding intact),
  each anchor's `line` is `(placement.row - 1) * (1 + rowGap)` for its placement, each anchor's slice
  equals the instrument's clipped text (while cells tile the width), `squeezed` holds exactly the
  `3`-column instrument beside the `200`-column instrument (yielding zero columns and dropping its anchor)
  with both a live store and a released one and never holds `spacer`, and a released store
  (`sampledAt === undefined`) keeps `blank`'s anchor while dropping empty-draw anchors (the seam's
  anchor rule under a reader that draws; Rows itself asks no instrument on a released sample, `D7`) — each test
  verified catching its defect (the tree reading `render` instead of `readText`; slot vs text).
- **`tests/reference-view.test.ts`:** Updates all pinned literals (`21` × `→ ` → `✦ ` + plum/light
  band + pink name; `7` × `esc close` → badge hints; `5` × `v variables` menu → space-padded pills;
  `10` × `copied ` → `✦ copied `, including `"V32 two quick copies leave the second name in the
  confirmation"` at `:1356`, `:1359`; `5` × `Write them as` → `✦ from your extension ... · write them as
  $<name>.‹variable›`; capitalized → lowercase headers; `:125`, `:130`, and `:1563` read the headers
  from `VARIABLES_COLUMNS.headers`, `INSTRUMENTS_COLUMNS.headers`, and `MODIFIERS_COLUMNS.headers`, `:134`
  (`SECTIONS.rows.headers`) is deleted with Rows' table, and `:1695` reads `MODIFIERS_COLUMNS.plan` over
  `shared = render - 8`; `headerRows` → `.slice(2, 8)` & `rows >= 27`; `76`/`75` art checks → `78`/`77`,
  with `"V2…"` at `78` and `77` and `"V6 256 colours draw no 24-bit code"` rendering at `rows: 27`, the
  band threshold on Jefferson's Variables tab per `D6` so V2 reads the art and V6 covers the art and
  the tagline, while `"V1…"` stays at `rows: 24` because it reads only the frame). This is the one
  home of the highlight-finder discriminator rule: a finder locates the highlighted table line by the
  band, not by the marker, taking the first rendered line containing `createPalette(theme).bandBg` for
  the theme the case renders with (`themeFor("truecolor")`, dark, unless the case sets a mode or an
  appearance), because a heading opens `✦` at column `0` while the tagline, the extension sentence,
  Modifiers' note, and the toast open `✦` at column `2`, the cursor's own column (`D5`); after the
  find, the strip stays `visible(row).slice(2, -2).trimStart()`, then `✦ ` in place of `→ ` (and
  `V25`'s classifier at `:1180` reads a line carrying `bandBg`, or under `✦ ` in the gutter, as
  `"line"`, and `✦ ` at inner column `0` as `"heading"`). Updates D5 width tables (`V9`, `V10`, `M17`, `S2`) for `shared = render - 8` + short-name floor `6`,
  updates `V25`/`V26` for the 9-tier height budget (`27` art threshold), retires `"redgreen S3 Rows'
  width table…"`, `"redgreen validate-R1-1…"`, `"redgreen structural-S5R1-1…"`, and helper `rowsPlanAt`
  together with the REMOVED requirement `"Rows' columns and their widths come from its fixed facts"`
  and with `rowsPlan`, rewrites `"redgreen S5 r opens Rows and r again changes nothing"` to assert that
  Rows draws its picture body (the caption and `row 1`) and that `r` again changes nothing, updates
  `"redgreen M1 m opens Modifiers…"`'s `:1570` assertion (after `r`, the rendered view holds a line
  containing `this is your footer, just as it sits under the editor` and a line containing `row 1`,
  found by content, not by index — sharing `S5`'s rewrite), turns
  `rowsContent` into the picture-body fixture shared by the new pointer, card, and windowing cases,
  replaces `S5R1-6`/`S6`/`S7` old Rows table assertions with picture/pointer/card/windowing tests,
  updates `modifiersContent` (`|accent` name role `"name"`), converts every hand-built table tab's
  `sentence: undefined, lead: undefined, lines: []` to `body: { kind: "table", columns: <that section's
  exported record>, sentence: undefined, entries: [] }` and any hand-built Rows tab to a
  `ReferencePictureBody`, and adds:
  - **Measured wrap-cap case:** `"abc de"` in a `5`-column cell with cap `1` shows one row whose last
    visible column is `…`, asserted after removing escape codes (since `truncateToWidth` closes with a
    reset).
  - **Continuation-row alignment vs non-wrapping `meaning` role (`viewAt` `content` option, `D5`):**
    - A wrapped meaning's second row is blank in the `name`, `shows`, and `number` columns, and its
      text starts at the `meaning` column's first column (failing when the meaning is appended at column
      `0`, the spike's first attempt).
    - An Instruments line whose `40`-character label exceeds its column at `120` (with exported
      `INSTRUMENTS_COLUMNS`) draws one row, ending in `…` (failing if wrapping is keyed by the
      `meaning` role).
  - **Body-row composition inside the frame's `│ ` (`D5`):**
    - a group heading's `✦` is the first column;
    - the column header's first word starts after four spaces;
    - the highlighted line's `✦ ` starts after two.
  - **Source-tab overflow at `78` columns (label budget `56`, `D6`):**
    - a `45`-character name cycled to last draws `…  `, the whole ` ◆ <name> `, and the cue (`52` label
      columns);
    - the same name open in the middle draws both marks (`55`);
    - a `47`-character name open in the middle draws the left mark and the whole open label, leaves out
      the right mark (the left mark and the open label take `54` columns of the `56`-column label
      budget; the right mark would need `57`), and keeps the cue, with the `━` underline spanning only
      the open label's columns.
  - **A 4-row line, highlighted, at small heights:** A table line whose meaning wraps to
    `MEANING_ROW_CAP` (`4`) rows, highlighted at usable heights `1`, `2`, `3`, and `4`, plus `11`
    (smallest usable height holding `4` body rows on a Variables tab without an extension sentence,
    derived from D6's `7` furniture rows: hints `1` + frame `2` + menu `1` + tab strip `2` + column
    header `1`; or `11 + sentenceRows` when a sentence is present) and `10` (`body = 3`, one row
    below it). Asserts: marker-and-name row is the first body row; `min(4, body)` meaning rows show
    with the last ending in `…` when cut; the hints row draws from usable `2`; no render returns more
    lines than usable.
  - **The shipped case:** `$uncachedTokens` highlighted at `78` columns with `rows: 0` (`GUESSED_ROWS = 9`,
    `body = 2`, showing two meaning rows with the second ending in `…`).
  - **Height stability:** A non-highlighted 4-row line keeps its height when the highlight moves onto
    it (verified failing if only the highlighted line is capped).
  - **Rows below its floor:** A unit on a multi-row rejected footer whose card field and reason both
    wrap (`core <= 11`), at body heights `ROWS_BODY_FLOOR` (`18`), `17` (one row below it), `core + 4`
    (where `(b)` drops), `core - 1` (one row below the core's height), and `1`, asserting exactly which
    parts draw in each case (verified failing on `floor - 1` if the pointer drops before window rows).
  - **Empty picture body (`items: []`):** Through `viewAt`'s `content` option, a picture body with
    `items: []` draws the caption, the picture, and the statement with no pointer and no card, and `j`,
    `k`, and `c` change nothing (`D7`).
  - **Light-terminal card title vs group heading (`themeFor("truecolor", "light")`):** The picked card's
    title name draws in the theme's `text` colour, bold, while its border draws in `cardColour`, and a
    group heading's title keeps its `GroupColour` (`D1`). The card half is proven with Rows open, and
    the heading half on a table section; they are two tests, because the card exists only once the
    picture body draws.
  - **Multi-row extension sentence budget:** On an extension tab whose sentence wraps to `3` rows, at
    usable `10` the sentence draws whole, the column header does not, and the body is `1` row; at
    usable `9` neither draws, the tab strip, the highlighted line's first row, and the hints do, and the
    body is `3` rows (`D6`).
  - **V12 (`tests/reference-view.test.ts:367-390`):** Today asserts, at `76` columns, that a 45-character
    name's sentence clips to one `72`-column row keeping `$<name>.<variable>`, and that taiknr's sentence
    takes one row; becomes: the new sentence wraps whole within `SENTENCE_ROW_CAP`, in `2` rows at `78`
    and `3` rows at `76` (`D5`), with no `…`, and taiknr's sentence takes one row.
  - **Picked instrument with its own background (`D4`, `CR-1`, `CR-2`):** Runs through the real view
    (`viewAt`'s `content` option) over a picture body built from `renderFooterPicture`'s output, for a
    read placing an instrument with `style: { bg: "#003060" }` (whose open is `\x1b[48;2;0;48;96m`).
    With that placement picked: its own background covers every column of its anchor; the underline
    holds on every column of the anchor; every column outside the anchor draws as it does unpicked.
    Verified failing both when the reopen matches a `0` inside a colour code and when the band opens
    after the codes at the anchor's first column (putting the band over all of the instrument's columns).
  - **Pill and badge backgrounds by colour mode (`D1`, `CR-3`):** In `"truecolor"`, an inactive pill and
    a key badge draw on `\x1b[48;2;36;29;54m`; in `"256color"`, they draw on `\x1b[48;5;235m` while the
    band draws on `\x1b[48;5;17m`.
  - **Modifiers' note one-row clip (`D5`, `CR-5`):** Modifiers' note at `78` columns with a model id one
    column too long for its row draws one row ending in `…`, with its `$totalTokens` part whole; a model
    id one column shorter draws the note whole.
  - **Rows one-row lead and card title (`D5`, `D7`, `CR-6`):**
    - *A long path:* In the unreadable state, with a path outside home wider than the statement's row
      at `78`, the lead draws one row ending in `…`, `could not be read or parsed · ` shows whole, and at
      `ROWS_BODY_FLOOR` only the picture's other rows give way.
    - *A long name:* A written name wider than the card's top border draws a title ending in `…`, with
      both corners drawn.
  - **Narrow picture renders (`redgreen look-picture-narrow`, `D5`, `D7`):** Through `viewAt`'s
    `content` option, the shared `rowsContent` picture fixture with a picked anchored placement, a card
    field that wraps to `2` rows, and a rejected statement whose reason wraps to `2` rows, at
    `rows: 24` and render widths `40`, `20`, `8`, `6`, `4`, `3`, `2`, and `1`: no render throws; at
    `4` or more, every line draws both frame edges and has a visible width equal to the render width;
    below `4`, every line's visible width equals the render width.
  - **View-level picture parity (`redgreen look-picture-parity an unpicked picture row is the footer's
    own row, byte for byte`):** Build a read the way `redgreen look-E3` builds its own, with three rows
    holding left, right and center cells, one instrument with `style: { bg }`, and `rowGap` `1`, over a
    live sample; drive the real view through `viewAt` with `content: (section, source, width) =>
    referenceContent(inputs, section, source, width)` at `rows: 60`, and press `r`. At render widths
    `78`, `100`, and `140`, take the picture body `content` returns, compute `footer =
    createFooter(configuration.rows, () => sample, theme, configuration.rowGap).render(body.pictureWidth)`,
    and assert that for every labelled row line `i` other than the picked item's `lineIndex` (gap lines
    skipped), some rendered line contains `footer[i]` byte for byte (`includes`) and shows that row's
    `row N` label; then press `j` until the pick is in row `2` and check row `1` the same way. Because
    `pi-tui`'s `truncateToWidth` returns a fitting line unchanged (measured), an unpicked row sits in
    the framed line verbatim, avoiding `sliceByColumn`'s re-emission (P1 Result 3).
- **`tests/reference-content.test.ts`:** Updates line shape reads (`texts` → `cells`, `tab.body`),
  moves `tab.sentence` reads onto `tab.body` (`"B1 Jefferson's tab draws the eight headings…"` (`:324`),
  `"B4 a text variable's heading and meaning arrive from a registration"` (`:361`), `"redgreen E1
  Jefferson's Instruments tab…"` (`:720`), `"redgreen E3 an extension's tab…"` (`:765`), `"redgreen E9
  Rows states where the footer comes from…"` (`:951-972`, where the reason moves to `statement.detail`),
  and `"redgreen M11 the statement row names…"` (`:1293`, which moves to the note)), updates `B4`
  extension sentence, `E1`–`E4` 4-column `Instruments` cells, `E5`–`E10`/`CB-4`/`CB-1`/`R1-6`/`R1-7`
  `ReferencePictureBody` + 5-state `statement` literals (`read from <path>`, etc.), moved Modifiers
  statement literals (`:1266`, `:1280`, `:1286`, `:1294`, `:1298`, `:1301`, `:1303`, and `:1314`, each
  moving from `tab.lead` to the note's text — the first entry of `tab.body.entries` with its runs
  joined — and changing `"Examples: "` to `"✦ examples on "`), `M14` `Colours` `cells[0]` plain name with
  role `"name"`, and adds assertions that each table builder answers a body whose `columns` is its
  section's exported record (`VARIABLES_COLUMNS`, `INSTRUMENTS_COLUMNS`, `MODIFIERS_COLUMNS`), that Rows
  answers a picture body, and that in each of the five source states, Rows' body has at least one item
  and every labelled picture line has an item whose `lineIndex` is that line, plus `redgreen
  look-rows-released with no live sample Rows asks no instrument` (a read placing `saved` with format
  `$taiknr.saved` and `nope`, taiknr registered with `text` counting calls and answering `"$4.10"`,
  calling `referenceContent` on `{ ...live, sampledAt: undefined }` at width `74` with a recording
  `record`: asserts call count `0`, no fault recorded, no item has an anchor, no `pictureLines` text
  with escapes stripped contains `$4.10` or `DEFAULT_CELL_TEXT`, and `saved`'s card `format` is its
  top-level format; `"redgreen codebase-CB-R4-1 …"` keeps `"draws nothing"` over the picture body).
- **`tests/configuration.test.ts`:** Keeps all existing `placements` checks green while adding `align`
  assertions on placements (including past the tenth and on the default row).
- **Forced type-shape edits across test helpers and imports:** The edits the new types force on test
  helpers and imports are shape edits, not expectation changes: removing `tests/reference-content.test.ts:37`'s
  `DRAWN_TEXT` import (whose use at `:934` is rewritten with `"redgreen E8 a Rows line carries the format
  in force…"` in `3.3`); type-only `ReferenceLine` → `ReferenceTableLine` renames in
  `tests/reference-content.test.ts` (`:15`, `:301-306`, `:925`, `:1142-1157`, and `:1341`) and
  `tests/reference-view.test.ts` (`:11` and `:1481-1485`, affecting `pnpm typecheck` and nothing at
  runtime, while the builders' and `reference-view.ts`'s own references are rewritten in `3.2`, `3.3`,
  and `3.4.1`); `tests/reference-view.test.ts`'s `tabOf`, `probeContent`, `frames`,
  `instrumentsContent`, `rowsContent`, `longTab`, `modifiersContent`, and `sectionContent`, and its
  hand-built tab literals; `viewAt`'s `content` option in `tests/reference-view.test.ts` (`:100`)
  becomes `(section: SectionKey, source: string | undefined, width: number) => ReferenceContent`
  (the same edit `D3` states for `ReferenceViewOptions.content`, and existing two-parameter fixtures
  still compile); and `tests/wordmark.test.ts:77`.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| `renderFooterPicture` repeats footer reads per frame while `Rows` is open (`2.25` `drawn` calls/placement for 12 placements, `3.0` at 30). | Measured in Prototype P1 at `0.216 ms` (`12` placements) and `0.630 ms` (`30` placements) vs `pi-tui`'s `16 ms` render throttle (`michael-council-rulings.md` P1 ruling 5); reading each card's `format` (`D7`) adds one `drawn` call per held placement with `source` outcome on a live sample per frame beside P1's `2.25` to `3.0`. Accepted; stateless one-call design guarantees zero stale cache and zero `expireAt` calls. |
| Future `pi-tui` changes `HStack`'s two-pass measure-then-render order, making `renders[1]` record wrong widths. | `shortcut:` comment pins `pi-tui 1.4.0`'s `h-stack.js` contract (`row-renderer.ts`); two new tests fail immediately if order changes (slice equals clipped text; slots tile row width). |
| An instrument's own `style: { bg }` open covers the picked band inside its own span on `Rows`. | `reference-view.ts` reopens band+underline on `\x1b[0m`, `\x1b[24m`, and `\x1b[49m` (`prototype-p1-derek.md` Result 4); instrument's own `bg` intentionally displays until its `\x1b[49m` close (`michael-council-rulings.md` P1 ruling 8). |
| `sliceByColumn` on a full row re-emits left-neighbour ANSI escapes inside a span (`prototype-p1-derek.md` Result 3). | View walks visible columns on `pictureLines[lineIndex].text` directly and inserts the band and underline at the anchor's first column, before the codes the line carries there, instead of re-slicing (`D4`). |
| Provider declares a 4,000-character unspaced meaning, a 150-character extension name, or a multi-line rejection reason, breaking fixed-height assumptions. | The view wraps by column via `wrapTextWithAnsi` to D5's caps (and the body's rows below them) and follows D7's Rows order. |
| Mock `#241d36` `pillBg` collapses onto `#2b1f42` `selBg` (`48;5;17`) in `256color` terminals. | The pill background renders as index `235` (`parseColor(235)`) in `"256color"` only; `"truecolor"` keeps `#241d36`, verified by dedicated mode tests (`D1`, `D10`). |
| Light-terminal decorative painting colours (`sand`, `gold`, `teal`, `pink`) and group-heading titles do not clear `4.5:1` on white. | Every readable text except group-heading titles takes `text`, `muted`, or `error`, including card titles (`theme.fg("text", ...)` bold); group-heading titles keep painting colours as `owner-rulings.md` R4 Q1 B's deliberate exception (contrast figures in `D1`'s note on light-terminal contrast), and Joel's live check judges whether heading titles read beside decorative stars, pills, coloured rule starts, card borders, and pointers (`D1`). |
| Rows picture renders at overlay width (`78` → `60` cols) rather than terminal width (`120+`), reflowing wrapped/bar cells relative to the main footer. | Accepted (`michael-council-rulings.md` ruling 21; `owner-rulings.md` R2 item 8); narrow picture clipping is tested directly, and visual balance goes on Joel's live check. |
| `tests/jefferson.test.ts:1531-1541` rejects any shipped file quoting `"dim"` (or any modifier name) outside `format.ts`. | Palette uses `"quieter"` and pi's `"muted"`/`"borderMuted"` everywhere; never quotes `"dim"` or any modifier name outside `format.ts`. |
| Stacking parts 1–4 across PR #33 risks `MODIFIED` block drift if earlier parts change after `7e505a9`. | Conductor runs dry-run archive sequence (`1 → 2 → 3 → 4`) in a `mktemp -d` clone before archiving (`Migration Plan`). |

## Migration Plan

No data migration, no configuration key change, no published path (`exports["./instruments"]`) change,
and no dependency edit (`package.json` keeps `"*"`).

1. **Implement on `reference-look` (off `reference-overlay` at `7e505a9`).** Build `palette.ts`,
   `row.ts`/`row-renderer.ts`/`configuration.ts`, `reference-lines.ts`/`reference-sections.ts`,
   `reference-content.ts` + four builders, `reference-view.ts`, `startup.ts`, and tests (including all
   new P1, light-theme, wrap-cap, tab-overflow, 256-colour, and Rows picture/windowing tests).
2. **Implementation gate.** `pnpm typecheck`, `pnpm test`, and `openspec validate reference-look --strict`
   all green before Michael's approval (expected `INFO` notices on `MODIFIED`/`REMOVED` blocks until parts
   1–3 archive).
3. **Docs pass (same branch, non-blocking).** Write ADRs revising `0034`/`0036` and extending `0035`,
   update `AGENTS.md` (`Adding a reference section` step 1, step 2 & step 4; `pi's rules, copied` count
   from three to four), `ARCHITECTURE.md`, `README.md`, and `docs/`.
4. **Merge `reference-look` into `reference-overlay` (`R3`).** Bring all four parts onto PR #33's branch
   and run a `mktemp -d` dry-run archive sequence (`reference-overlay` → `reference-instruments-and-rows` →
   `reference-modifiers` → `reference-look`, then `openspec validate --specs --strict`) before Joel's
   check and again after any post-check commit.
5. **Joel's single live check (covers parts 1–4 together):**
   - Dark terminal: top breathing band, tagline `✦`, coloured section pills, source tabs `◆`/`◇` +
     `━`/`─` + `tab ⇥ for more`, coloured group headings with 35%/70% fading rules, unclipped names +
     wrapped meanings, `✦ ` cursor + plum band, badge hints, `✦ copied <name>` toast, and `Rows` live
     footer tableau + pointer + coloured card + `read from <path>`.
   - `Rows` `"in the center"` wording on a centre-aligned placement (`michael-council-rulings.md` ruling 9).
   - Light terminal (`theme.appearance === "light"`): legibility of adapted `text`/`muted`/`borderMuted`/
     `selectedBg` rows and card titles beside kept painting furniture, and of group-heading titles in
     the painting's colours (`owner-rulings.md` R4 Q1 B), the one readable text the light theme leaves
     as painted.
   - Short terminal (`30` and `33` terminal rows): switch `v` → `i` → `r` → `m` and tab across
     sources; the wordmark band comes and goes with the section (`D6`).
   - `256`-colour mode (`pillBg` vs `selBg` vs `faint`).
   - Laptop width, the bright `Colours` names (revising part 3 R1, `michael-orientation.md` §2 row 8), the
     lowercase column headers, the toast lasting until the next key, and the Rows picture's re-flow at
     the overlay's width (`michael-council-rulings.md` ruling 28).
6. **Archive & merge PR #33.** After Joel's approval, archive on `reference-overlay` in order
   `reference-overlay`, `reference-instruments-and-rows`, `reference-modifiers`, `reference-look` via
   `openspec archive <change> --yes`, validate living specs strict, commit, and merge PR #33 to `main`.

**Rollback.** Revert the PR #33 merge commit on `main`: no persisted state, configuration key, or
published contract changes, so reverting restores the prior statusline and text report whole (and
reverts all four archived specs together).

**Post-merge hand-offs.**

- Delete `~/.pi/agent/extensions/jefferson-mock.ts` (and `~/.pi/agent/extensions/dragon-lab.ts` if
  still present) outside the repository after PR #33 merges (`michael-orientation.md` T17).
- Keep Joel's `~/.pi/agent/pi-jefferson.json` untouched throughout.

## Open Questions

None. All 21 council items (`michael-council-rulings.md`) and Joel's light-terminal and Instruments
label choices (`owner-rulings.md` R4) are settled above; visual evaluation of `"in the center"`,
light-terminal contrast, short-terminal Rows framing, and `256`-colour rendering sits on Joel's live
check in `Migration Plan` step 5.
