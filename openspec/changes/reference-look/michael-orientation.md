# Michael's orientation: reference-look

This is a consult. It approves nothing, and every gate still runs. I read the four changes' `owner-rulings.md`, `plan-context.md`, `research-eleanor.md`, the approved mock, all three earlier designs and their `reference-overlay` deltas, and part 1's `research-chidi.md`. I also read every archived `owner-rulings.md` that touches colour, the overlay, labels or wrapping.

I measured the claims that carry weight in a temporary clone, or with read-only `node` runs against the repository's own `node_modules`. One slip: a measurement file sat in the project checkout for one run and is deleted; `git status` shows only this change's untracked directory.

## 1. The decisions that bind this change

### Joel's rulings for this change (newest)

| Decision | Where | What it binds |
|---|---|---|
| The overlay is cramped, flat and doesn't explain itself. | R1, 2026-12-05 | Room to breathe. A palette that is fun. Names never wrap ("Let the descriptions wrap before the names wrap"). The source tabs must be visible. Rows must read as "this is my footer". |
| The mock is the look. | R2, 2026-12-05 | Items 1–10 as R2 lists them. "Values, helpers and structure are illustration only. Everything stays live, as the three parts built it." |
| One release, with review loops that stop at the first clean round (cap 10). | R3; part 2's R7 | This change is branch `reference-look`, off `reference-overlay` at 7e505a9. It merges back before PR #33. One live check covers all four parts. |

`plan-context.md` draws the working line for R2. The mock's `render`, `pill`, `tabs`, `heading`, `variables`, `instruments`, `modifiers` and `rows` methods are the exact visual treatment. Its static data (the `JEFFERSON`, `OPENROUTER`, `TAIKNR`, `FOOTER`, `INST_SOURCES`, `MODS` and `COLOURS` constants) is ignored. `copy()`, `handleInput()` and the overlay registration are not on that list. I use this line throughout.

### Joel's earlier rulings that still bind

| Ruling | Where | What it binds here |
|---|---|---|
| Gradient frame; the approved wordmark used as it is, never redrawn | Part 1 R2, R3 | R2 item 10 restates both. |
| Laptop and monitor widths, no phone layout | Part 1 R4 | Widths under 76 may clip. |
| Sections on `v` `i` `r` `m`; tab cycles sources only in Variables and Instruments | Part 1 R5; part 2 R3; part 3 R2 | |
| Groups with heading rows; Meaning drops first on a narrow screen | Part 1 R6 | The drop order stays (see §2, row 14). |
| An extension's tab lists only what it published, under its registered name; no inferred group | Part 1 R7, R8 | |
| Arrows and `j`/`k` move; `enter`/`c` copy as written; escape closes | Part 1 R9 | |
| Forms are indented, copyable rows | Part 1 R11 | |
| Modifiers and visuals are referenceable; the Colours group comes from the running theme | Part 1 R12; part 3 R1 | |
| Values are live | Part 1 R13 | |
| Meanings drafted, editable later ("Run with what you have") | Part 1 R14 | |
| Rows answers "why you see that there and where it's coming from": Jefferson ships it, the document defines it, or an extension provides it; the source stated once, with the reason when rejected | Part 2 R1 | |
| Colour names come from what pi provides, never from a theme file; `\|dim` stays the attribute | Archived `2026-11-25-theme-colors-as-modifiers` | |
| Every shipped instrument has a default label | Archived `2026-11-09-default-labels` | Bears on question 2. |
| Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task | Archived; repeated in parts 1–3 | |

### Decisions from earlier gates and standing records

These bind until R2 gives a reason to change them.

- **The three designs.** Part 1 D1–D15, part 2 D1–D16 and part 3 D1–D10 passed my gates.
- **The ADRs.**
  - ADR 0009: a grouping directory imports only its own directory, the types of `data/`, the contract's types and host packages.
  - ADR 0033: the text report retires.
  - ADR 0034: sections are data; one builder per section; no per-section code in the view; adding a section touches four places.
  - ADR 0035: a placement's facts live on the read, never on the footer's row.
  - ADR 0036: table styling belongs to the builder, and the view has no styling switch.
- **`AGENTS.md`.**
  - Erasable TypeScript only, and CI runs on both Node 22 and Node 26.
  - A pad needs a reset, and columns are measured in columns.
  - "Never call `render` or `expireAt` on the store — Rows reads `holder.current.drawn`".
  - A retired rule is retired in an ADR.
- **Requirement text.** For requirements this change modifies, the newest text lives in the newest delta that modified it. That is part 3's for "A section is chosen by a letter key" and "The header shows the sections with their letters". It is part 2's for its MODIFIED set: the marker, copying, the store's readings, values, column plan, height and wordmark requirements. It is part 1's otherwise.

## 2. How each earlier rule changes under R2

Each row names the earlier rule, where it lives, and what it becomes. Where a measurement matters, its trap number is given; the measurement itself is in §4.

| # | Earlier rule (where) | Under R2 |
|---|---|---|
| 1 | Highlight marker `→ ` with the theme's `text` on `selectedBg`. Part 1 D10; requirement "The highlighted line is marked as pi's select list marks its own" (newest text: part 2). | The marker becomes a pink `✦ `, the highlighted name turns pink, and the band is plum `#2b1f42` (R2 item 7). The requirement is renamed, since it no longer copies pi's select list. "In any colour mode it carries the marker" stays, with `✦`. |
| 2 | Hints literals in `muted`, close key first so it survives a clip. Part 1 D10; part 2 D12. | Sand key badges on a dark pill, in the mock's order: `j k` move, `⏎` copy, `⇥` sources (only in sections with sources), `esc` close (item 9). The close-first reason only applied below the R4 widths (T7: the row measures 51 or 37 columns against 72). "No section letter in the hints" and "no source key in Rows or Modifiers" still hold. |
| 3 | Confirmation `copied <name>` in `success`; a refusal shows the `Error`'s message or `copy failed` in `error`; it lasts until the next key and uses no timer. Part 1 D10, D11 and spec. | `✦ copied <name>`: a teal star and star-coloured text (item 9). A refusal keeps its words and its until-the-next-key life. The mock's "could not copy" and its 2 s timer sit in `copy()`, which is not one of the visual methods, so part 1's no-timer and refusal requirements still bind (T16). |
| 4 | Menu bar literal `v variables · i instruments · r rows · m modifiers` in accent and muted, "under the art". Part 2 D11; part 3 spec. | Pills: the open one filled in its section colour with dark text; the others on a dark pill, with the key in sand and the label in lavender; joined by two spaces (item 2). Each section's colour joins its `SECTIONS` entry, so adding a section is still four places (ADR 0034). The menu now sits under the tagline, with a blank row each side. That requirement's "where it sits" scenario changes. |
| 5 | Tab strip: one row of labels joined by `·`. Part 1 D10; part 2 D1. | Two rows: `◆` and `◇` labels over an underline, plus "tab ⇥ for more" (item 3). This adds one row of furniture. |
| 6 | The extension's sentence literal, and "say how a name is written before where it comes from". Part 1 D10; requirement "An extension's tab lists only what it published" (newest text: part 2). | The `variables` method's words: `✦ from your extension <name> · write them as $<name>.‹variable›`. The ordering clause retires (Joel's own R7 draft put where it comes from first). At narrow widths the sentence wraps instead of clipping, under R1's "descriptions wrap" (T7). The 45-character-name scenario changes from "clips, keeping `$name`" to "wraps". |
| 7 | Column header words. Part 1 R6 (Joel's "Variable, Shows, Number, Meaning"); part 2 D8; part 3 D9. | The methods' dim lowercase headers: `name shows number meaning`, `instrument · in your footer · default format`, and `write · looks like · meaning`. R2 is newer than R6, and the words are in the methods. The `statusline` and `reference-overlay` scenarios that quote `Variable` change with them. "No Modifiers column is headed Shows" still holds. Whether Instruments keeps its label is question 2. |
| 8 | Default foreground on table lines (part 1 D10's last rule), narrowed for Modifiers by ADR 0036; `AGENTS.md` "Adding a reference section", step 4. | Every column is drawn in a palette role (item 5): names bright, values sand, numbers teal, meanings lavender, quieter text dim, and forms in lavender per the method. **Settled: the view paints the roles**, declared per column in the section record. The reason: the highlighted name changes colour (item 7, via the mock), and only the view knows the highlight (part 1 D10 makes it view state). One painting site follows. Builders keep their sanitizing and keep Modifiers' format-language examples, which the view passes through untouched. A Colours line's written name turns bright like every other name, over part 3 R1's "draw each name in its own colour"; the example beside it keeps the colour. A new ADR revises 0036's "the view has no styling switch". The view still has no per-section branch. |
| 9 | Rows draws plain, stripped text in the default foreground. Part 2 D5; requirement "Rows shows what each placed instrument draws now". | The picture shows "the footer as it renders" (item 8): the footer's own styled output, read through `drawn` with no expiry (T3). The strip and `plainText` step retires for the picture only. Every text from the file or a provider that is not a render (a spelling, a refusal's words, the path, the reason) still goes through `plainText`. On trust: the picture's bytes are bytes the footer already writes, because `resolveFormat` collapses every variable and every literal (part 2 D5, measured there). |
| 10 | Rows as a table: Instrument, From, Draws, Format, under `Row N` headings, with its own column plan. Part 2 D6, D7 and spec. | It becomes a picture labelled `row 1…row N`, a `✦` pointer, and a card. The card shows the name, "from" (the shared outcome rule's own words), "where" (row and side), and the format in force. These stay: one rule shared with the startup warning; the format in force; instruments past the tenth listed and marked as not drawn; containment; copying the written name; each line holding its own spot by identity. The column-plan requirement is REMOVED (T14 measured that it archives cleanly), and the table's retirement goes in an ADR. |
| 11 | The source statement in two rows, `lead` and `sentence`. Part 2 D13. | It moves under the card (item 8). All five states keep their own words (part 2 R1 and its requirement); an accepted file with rows reads "read from <path>". If Modifiers' statement also leaves the tab-strip row (see row 17), `lead` has no reader left and is deleted. |
| 12 | "The frame and the art follow the running theme": drawn through `theme.style`, so 256-colour terminals get 256-colour codes. Part 1 spec; Chidi §7. | This now covers **every** colour the overlay draws: the palette, the pill backgrounds, the band and the heading rules. The mock's raw `38;2`/`48;2` helpers are not adopted (T1). |
| 13 | Height budget. Part 1 D3 and part 2 D11; requirements "The keys and the highlighted line stay in view" and "The wordmark shows only when the rows can hold it" (newest text: part 2). | The principle stays: highlighted line, hints and edges first; the art last, and only whole. **Settled order:** the header band (blank, art, blank, tagline, blank) is drawn whole or not at all, and comes last. The breathing rows between menu, tabs and table come before it, because R1 rejected exactly the squish under the logo. The body floor stays 8. The art therefore needs about 30 terminal rows (T6), and part 2's "a terminal of 24 rows draws the art" scenario retires. The budget counts physical rows (T8). |
| 14 | A meaning clips, and every variable keeps one row. Part 1, "A group and a meaning are drawn as plain, single-line text" and "A column's text clips in columns". | A meaning wraps under its own column (item 6), still collapsed with no control characters. R6's give-way order stays: Meaning drops below its floor and wraps above it. Names never clip at R4 widths. Values and formats still clip with `…`. |
| 15 | Rows reserved so the body's height never changes between tabs or sections. Part 1 D3; part 2 D11. | That reservation existed so the frame would not re-centre, and the frame keeps a fixed size whichever way this goes. The mock moves the table's first row between sections and tabs. Either keeps the reason; the design chooses. It is not Joel's. |
| 16 | Overlay geometry: `90%`, minimum width 76. Part 1 D1. | It stays. The mock's `92%` and 90-column minimum sit in its registration, which is not a visual method. The mock's 2-column art indent needs a 78-column render to keep the art whole (T7). The design picks the indent or the minimum width. |
| 17 | Modifiers' statement row names each example variable with its unmodified text. Part 3 D5 and spec. | The fact stays. The mock's heading suffix ("Number · on $totalTokens = …") comes from static data, so where the fact sits is the design's call, within the look. |

## 3. What this change must not touch or foreclose

- **The footer's drawing path.** What `createFooter` writes, `installFooter`'s render followed by its `rendered()` commit, and the store's timing (`expireAt` and `rendered`). The picture must leave the footer's output byte-identical.
- **Contracts and text other parts depend on.**
  - The published contract and `exports["./instruments"]`.
  - Configuration keys.
  - The startup warning's words, which `placement.ts` composes and the card shares.
  - The registry and registered names.
  - The provider boundaries `containVariable` and `containProvided`.
  - `format.ts`'s table as the one home of modifier names.
- **The approved art, the frame's sRGB ramp, and the overlay's lifetime.**
  - The handler does not await the overlay; `dispose` is safe to call twice.
  - Copies run one at a time.
  - The content function is called once per render and never from `handleInput`.
- **Section and import structure.**
  - ADR 0034's four-place rule for adding a section: section colours and any new body shape are data any section can use, never Rows code in the view.
  - ADR 0009 and the L1 import test.
- **Light terminals.** Colours stay roles from end to end, so whichever answer Joel gives to question 1 changes one mapping and no builder.
- **Out of bounds:** taiknr's report, the OpenRouter console, Joel's configuration file, and the version. PR #33 stays the one release.

## 4. The traps, measured

- **T1 — raw colour codes and the 256-colour fallback.**
  - pi does not downgrade raw SGR (Chidi §7).
  - Measured on pi 1.4.0 through real `Theme`s in both modes, with `theme.style(text, {fg/bg: parseColor(hex)})`:
    - truecolor writes `38;2;244;239;255`;
    - 256-colour writes `38;5;231` for the name colour, `48;5;17` for the plum band, and `48;5;203` for the pink pill.
  - Closes are selective (`39`, `49`, `22`), never a full reset.
  - `ThemeStyle` takes a `Color` for both `fg` and `bg`. The theme exposes `appearance`, and pi-tui exports `backgroundAnsi`, `foregroundAnsi` and `wrapTextWithAnsi`, in 1.4.0, 1.7.0 and 1.8.0.
- **T2 — quoted modifier names.**
  - The test "every modifier name is spelled once, in format.ts's table" (`tests/jefferson.test.ts:1531-1541`) fails any shipped file outside `format.ts` that holds a quoted `"dim"`, `"bold"`, `"italic"`, `"underline"`, `"inverse"`, `"strikethrough"`, `"capitalize"`, `"upper"` or `"lower"`.
  - So the palette's "quieter text" role needs another name, and styles are passed as unquoted keys (`{ underline: true }`).
- **T3 — the footer tree arms the store.**
  - Each cell calls `holder.current.render` (`row-renderer.ts:49`).
  - That forwards expiries to `expireAt` (`instrument-binding.ts:620`), and the store collects them (`session-data-store.ts:376-379`).
  - `createFooter` as it stands therefore cannot draw the picture without breaking "The overlay leaves the store's readings alone" (parts 1 and 2) and the `AGENTS.md` rule. Prototype P1 answers this.
- **T4 — where the picture can be built, and its width.**
  - `components/reference/` may not import `components/row/` or `components/variables/` (ADR 0009, L1).
  - So the picture is built by Rows' builder, under `extensions/jefferson/`, and it needs the overlay's width. Part 2 D5 rejected passing a width through the seam; R2's width-dependent picture is the reason to revisit that.
  - Group colours cannot be read from `headings.ts` by the view either, so they travel on the heading line.
- **T5 — the band over an instrument's own background.**
  - A configured `style` may set `bg` (`format.ts:576-586`). Its render then closes with `\x1b[49m`, which ends a plum band laid over it.
  - The view reopens the selection only after `\x1b[0m` (`reference-view.ts:332`).
  - `getBgAnsi` takes theme tokens only, so a plum reopen has to come from `backgroundAnsi(color, theme.getColorMode())`.
- **T6 — height.**
  - From the mock's `render`, with the art and a source tab strip, the furniture is 19 rows plus the column header. At 24 terminal rows (22 usable) that leaves two table lines.
  - The mock never drops the art (`max(20, rows − 2)`), so on a short terminal pi would cut its bottom off, hints included (part 1 D1 measured this).
  - Under §2 row 13's order, the furniture without the header band is about 10 rows, plus the floor of 8, plus a 10-row band: the art shows from about 30 terminal rows.
- **T7 — the mock was only right on a wide screen.** Measured with pi-tui's `visibleWidth`:
  - The Rows picture's lines run 3 columns past the inner width until the inner width reaches 117 (a render of 121; a terminal of at least 135 columns at 90%).
  - The art with its 2-column indent is 74 columns, against 72 at a 76-column render.
  - The extension sentence is 65 columns for `taiknr` and 73 for `openrouter`, against 72.
  - Hints are 51 columns (37 without sources), the menu 57, the tabs 59, the tagline 47.
  - The glyphs `✦ ◆ ◇ ⏎ ⇥ ━ ● ○` each measure 1 column.
- **T8 — wrapping breaks one row per line.**
  - `bodyRows` scrolls by line index, and `ReferenceLine` carries no height.
  - With wrapping, the budget and the scroll count physical rows, and the band covers every row of the highlighted line (the mock does this).
- **T9 — mock helpers that break bound rules.**
  - The mock sizes Shows from the values (`variables` method). That breaks "widths from fixed facts" (part 1; R6 and council ruling 5); a static snapshot simply couldn't show the jitter.
  - The mock's comma-grouped numbers are static data. Built `writeNumber` (no `Intl`, identical on Node 22 and 26) stays.
- **T10 — one home for the three stop colours.** The palette's pink, magenta and purple are `WORDMARK_STOPS` (`wordmark.ts:35`).
- **T11 — contrast on a light background.**

  | Colour | Against white | Against `#1e1e1e` |
  |---|---|---|
  | Names | 1.13:1 | 14.8:1 |
  | Values | 1.47:1 | 11.4:1 |
  | Numbers | 2.08:1 | 8.0:1 |
  | Meanings | 2.61:1 | 6.4:1 |

  This is question 1.
- **T12 — the card's "side".** `Placement` has no `align` (`configuration.ts:127-133`). The card needs it for every placement, including those past the tenth; the default row's ten are `left` (`:781`).
- **T13 — matching Instruments to placements.** "In your footer" must match by full name (`placement.full` against `declaration.name` or `definition.name`), never by spelling (part 2 D3).
- **T14 — OpenSpec stacking.**
  - Measured in a temporary clone: a REMOVED block naming part 2's "Rows' columns and their widths come from its fixed facts" validates `--strict` before parts 1–3 archive.
  - It then archives after them in the order 1, 2, 3, 4, and `openspec validate --specs --strict` passes after that.
  - Every MODIFIED block must carry the newest delta's full text. The conductor's dry run grows to cover this change.
- **T15 — pinned test literals.**
  - `tests/reference-view.test.ts` alone pins `→ ` 21 times, `esc close` 7, `v variables` 5, `copied ` 10 and `Write them as` 5.
  - Every pin this change moves must be a stated changed expectation in the design. Otherwise the implementation gate blocks it as an edited expectation.
- **T16 — the toast's timer is not part of the look.** The mock's toast timer and its refusal wording live in `copy()`, which `plan-context.md` leaves off the visual list.
- **T17 — the installed mock.**
  - `~/.pi/agent/extensions/jefferson-mock.ts` is identical to the handoff copy (`diff`). It registers `/jeffmock` and reads the repository's wordmark fixture.
  - It is removed after the release ships, as a hand-off rather than a task. Part 1's design set that precedent for `dragon-lab.ts`, which is already gone.

## 5. Questions only Joel can answer

### Q1. What the reference looks like on a light terminal background

R2 colours every row with the painting's colours. Nothing Joel has said covers a light background, and pi tells the overlay whether the running theme is light or dark. On white, names and values are nearly invisible (T11; readable text needs about 4.5:1).

- **A. The painting's colours everywhere.** Where it goes wrong:
  1. A user on pi's light theme opens `/jefferson`.
  2. Variable names and their values are white-on-white; only meanings and headings show, faintly.
  3. They can't read the name they came to copy.
- **B. On a light theme, the text on each row takes the theme's own text colours.** The frame, wordmark, section pills, group headings and star keep the painting's colours, and a dark terminal shows exactly the mock. Where it goes wrong:
  1. A user on a light theme opens `/jefferson`.
  2. The tables read plainly in their own theme's colours, with the painting only around them.
  3. It's less whimsical than the dark version.
- **C. The overlay paints its own dark night-sky background across the whole box.** Where it goes wrong:
  1. Joel opens `/jefferson` on his dark terminal.
  2. The box is a slightly different dark from his terminal's background: a visible panel he never saw in the mock.
  3. On a light terminal it's a dark slab over a light screen.

**My pick: B.** Joel's view stays exactly what he approved, and the only change is to text that would otherwise be unreadable.

### Q2. Whether the instruments page keeps each instrument's default label

The mock's instruments page shows three things per instrument: its name, where it sits in your footer, and its default format. It has no default label. The page built in part 2 shows the label, and every shipped instrument except spacer and blank has one ("Model:", "Context:", "Thinking:"…), from the default-labels change.

Janet's record points both ways:

- `plan-context.md`: the mock's `instruments` method "for the exact visual treatment".
- R2: "Everything stays live, as the three parts built it", and the mock's "structure" is "illustration only".

- **A. As the mock: the label leaves the page.** Where it goes wrong:
  1. A user reads that `model`'s default format is `$model`.
  2. They place it, and the footer draws "Model: claude-opus…".
  3. Nothing in the reference says where "Model:" came from, or that they can change it.
- **B. The mock's columns plus the label, which is the first to give way on a narrow screen.** Where it goes wrong:
  1. In a laptop-width overlay the label takes room from the default format.
  2. A long format is cut a few characters sooner than in the mock.
  3. The page has one more column than the mock.

**My pick: B.** It keeps the mock's "where it sits in your footer" and loses no fact the three parts built.

No other candidate needs Joel. Each is settled above or in §6 by a ruling or a measurement.

## 6. What is settled and what stays open

### Settled

Everything in §2, plus:

- **Palette mechanism.** One palette home inside `components/reference/`, sharing the stop colours with the wordmark (T10). Every colour is drawn through `theme.style` with `parseColor` (T1). Roles are painted by the view from section data (§2, row 8).
- **The picture's width.** It is drawn at the width the frame allows, through the footer's own row layout. It is not capped at the mock's 104 (a helper) and not the mock's own approximation (T7).
- **Fixed facts.** Column widths still come from fixed facts (T9). The column header stays fixed at the top rather than scrolling as the mock's does (a helper).
- **What wraps and what clips.** Descriptions wrap: meanings and the extension sentence. Names never clip at R4 widths. Values and formats clip.
- **The card's "from".** It is the shared outcome rule's words. The mock's "your file" is static data.
- **The toast.** It lasts until the next key, with no timer (T16).
- **Removing the installed mock** is a post-release hand-off (T17).

### Open for the council and the design

The constraints in §2–§4 bind each of these.

- **The new height budget.** Its numbers and its no-height case (§2, row 13; T6).
- **How the seam carries the picture.** A body shape any section can use, with the width reaching Rows' builder (T4). This needs new ADRs extending 0034 and revising 0036.
- **The picture's geometry.**
  - Row labels and centring.
  - The card's width, and how its long words wrap.
  - What an instrument past the tenth and a zero-width draw look like.
  - The rule for "that instrument's colour": the mock's colours are static data, so it needs a live rule.
  - Scrolling when picture and card are taller than the body.
- **Where Modifiers' statement sits** (§2, row 17), and whether `lead` survives (§2, row 11).
- **Group colours.**
  - One home for each Jefferson heading's colour, never a second list of headings.
  - Each Modifiers group's colour.
  - A rule for an extension's own groups, which R2 doesn't cover.
- **The "in your footer" text** when one instrument is placed in several spots or past the tenth (T13).
- **Art indent against minimum width** (§2, row 16).
- **Reserved rows** (§2, row 15).

### Prototype P1, to build before the council meets (no model call)

- **Question.** Can Rows' picture be the footer's own row layout (the `createFooter` tree over `planRow` and pi-tui's `HStack`), rendered at an overlay width through each holder's `drawn` instead of `render`? It must report each placement's column span, and leave what the footer itself draws byte-identical.
- **Built.** In a throwaway copy, against a fixture document holding:
  - left, right and center alignment;
  - a `content` row and an `equal` row;
  - a spacer and a `$bar`;
  - an instrument whose `style` sets `bg`;
  - a showing `$timed` piece;
  - a row of eleven instruments.
- **The result that answers it:**
  1. The existing suite stays green, with footer output unchanged.
  2. A captured `expireAt` is called zero times on the picture path, and still called on the footer's path.
  3. For each drawn placement, `sliceByColumn(line, start, width)` equals that cell's draw, at renders of 76, 100 and 140.
  4. For a plum band over the instrument whose style sets a background: the bytes that end the band, and whether reopening it after `\x1b[49m` as well as `\x1b[0m` holds the band (T5).
  5. Per-frame cost of building the tree fresh.
- **What changes for each answer.**
  - **Yes:** the design gives the footer tree one parameter for how a cell reads its text, plus a record of each cell's span. There is one layout, and ADR 0035 is extended.
  - **No:** the design must justify a second allocation path derived from `planRow`, and I will block that without a stated reason. Otherwise the pointer and underline drop to whole-row precision, which departs from R2 item 8 and goes to Joel.

## What this orientation relies on later gates for, and what it did not cover

- **Not done here.**
  - I did not render the built overlay at Joel's widths, or run the test suite.
  - I did not measure the cost of the picture (P1 does).
- **Later gates.** The design gate checks the exact budget numbers, the seam's shape and the list of stated changed expectations (T15). The conductor's archive dry run proves the extended order (T14). Joel's single live check judges the look on a laptop-width terminal, a short terminal (art from about 30 rows), and a 256-colour terminal. It also covers:
  - the bright Colours names (§2, row 8);
  - the lowercase headers (§2, row 7);
  - the confirmation that stays until the next key (§2, row 3).