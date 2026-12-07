# Spec Delta

## MODIFIED Requirements

### Requirement: A section is chosen by a letter key

The overlay MUST hold its sections, each chosen by a letter key, and MUST open on Variables under
`v`, with Instruments under `i`, Rows under `r` and Modifiers under `m`. A letter no section and no
other key takes MUST do nothing, and pressing the letter of the section already open MUST change
nothing. The key hints MUST name the keys the open section offers, and no section's letter MUST
appear among them. Source: `owner-rulings.md` R2; part 1 R5; part 2 R3.

#### Scenario: Opening on Variables

- **WHEN** the overlay opens
- **THEN** the Variables table is in view, the menu bar marks `v variables` as the open section, and
  the hints name the key that closes the overlay and no section's letter

#### Scenario: Each section's own letter

- **WHEN** the user presses `i`, `r`, and then `m`
- **THEN** Instruments, Rows, and then Modifiers is in view with its own table, and the section
  that was open before each key is no longer drawn

#### Scenario: A letter no section takes

- **WHEN** the overlay is open and the user presses a letter no section and no other key takes
- **THEN** nothing changes

#### Scenario: A letter another key takes

- **WHEN** Rows is in view and the user presses `c`, or `j`
- **THEN** the line is copied, or the highlight moves, because `c` and `j` are other keys' letters

#### Scenario: The letter of the section already open

- **WHEN** Rows is in view and the user presses `r`
- **THEN** nothing changes

#### Scenario: The hints at the narrowest whole-art render

- **WHEN** the overlay draws at 76 columns
- **THEN** every key the hints name shows whole, because no section's letter is among them

#### Scenario: The hints in Rows

- **WHEN** Rows is in view
- **THEN** the hints name no key for cycling sources, because Rows has one page

#### Scenario: The hints in Modifiers

- **WHEN** Modifiers is in view
- **THEN** the hints name no key for cycling sources, because Modifiers has one page

#### Scenario: An uppercase section letter

- **WHEN** the overlay is open and the user presses `M`
- **THEN** nothing changes, because section keys match lowercase letters alone

### Requirement: The header shows the sections with their letters

The overlay's header MUST show its sections with their letters, like a menu bar: `v` variables, `i`
instruments, `r` rows and `m` modifiers. The open section MUST be marked as the open one, and the
menu bar MUST take one row, under the art and above the tab strip. Source: `owner-rulings.md` R2;
`michael-orientation.md` §5 settled 1.

#### Scenario: The menu bar's letters

- **WHEN** the overlay draws its header
- **THEN** `v variables`, `i instruments`, `r rows` and `m modifiers` appear on one row, and the
  open section is marked as the open one

#### Scenario: Where the menu bar sits

- **WHEN** the overlay draws with the art showing
- **THEN** the menu bar is the row under the art and above the tab strip

#### Scenario: Moving the mark

- **WHEN** the user presses `i`, and later presses `m`
- **THEN** `i instruments` and then `m modifiers` is marked as the open section's and `v variables`
  is not

## ADDED Requirements

### Requirement: Modifiers is one page with five group headings

Modifiers MUST be one page with no tabs, so `tab` and `shift+tab` MUST do nothing there. It MUST be
one table with five heading lines, in order: `String`, `Text attributes`, `Number`, `Colours` and
`Visuals`; skipping headings belongs to "Arrows or j and k move the highlight". Its statement row
MUST name once each group's Jefferson variable and unmodified text, or only the variables with no
sample. Source: `owner-rulings.md` R1, R2; council rulings 3, 16.

#### Scenario: Five groups in order

- **WHEN** the user presses `m`
- **THEN** Modifiers draws one table with heading lines `String`, `Text attributes`, `Number`,
  `Colours` and `Visuals` in that order, with the first selectable line highlighted

#### Scenario: The tab keys in Modifiers

- **WHEN** Modifiers is in view and the user presses `tab`, and then `shift+tab`
- **THEN** nothing changes, because Modifiers is one page

#### Scenario: Headings are skipped

- **WHEN** the highlight moves past the last line under `String` under "Arrows or j and k move the
  highlight"
- **THEN** the heading line `Text attributes` sits between them and is skipped, and the other
  headings `String`, `Number`, `Colours` and `Visuals` are skipped the same way

#### Scenario: Statement names the example variables

- **WHEN** the session holds live data and Modifiers draws
- **THEN** its statement row names once the Jefferson variable each modifier and colour group reads
  and its unmodified live text

### Requirement: Modifiers reads its modifier groups from the format language's one table

The `String`, `Text attributes` and `Number` groups MUST list every modifier in `format.ts`'s
modifier table, grouped by kind and in table order within each group, each line carrying its
one-line meaning from that table. No file outside `format.ts` MAY hold a list of the table's names,
so a modifier added to the table appears with no edit to Modifiers. Source: `owner-rulings.md` R1;
council rulings 4–6.

#### Scenario: The three modifier groups

- **WHEN** Modifiers draws
- **THEN** `String`, `Text attributes` and `Number` list every name `format.ts`'s modifier table
  holds of each kind, each under its kind's heading, in the table's order within the group

#### Scenario: A modifier added to the table

- **WHEN** the builder groups the table's exported modifiers through a kind-keyed heading record
- **THEN** the lines under each heading equal the export's members of that kind in table order and
  typechecking rejects an unmapped kind, so an added modifier appears with no builder edit

#### Scenario: One home for modifier names

- **WHEN** shipped source outside `format.ts` is checked by the existing name pins and a pin over
  the Modifiers builder
- **THEN** none of the exported modifier names appears quoted in the builder and no list of the
  table's names lives outside `format.ts`

#### Scenario: Every modifier carries a meaning

- **WHEN** Modifiers draws
- **THEN** every line under `String`, `Text attributes` and `Number` carries the non-empty one-line
  meaning from its modifier in `format.ts`'s table

### Requirement: Modifiers draws each live example through the format language

Each modifier and colour line MUST apply `|<name>` through the format language to a Jefferson
variable (never a provider's), with no hand-applied modifier. Examples MUST carry that modifier's
styling with no background or full reset; when highlighted, every reset MUST reopen the selection
while `inverse` swaps the pair in its span. An unregistered or valueless example variable MUST draw
empty without throwing. Source: `owner-rulings.md` R1; council rulings 3, 10, 16.

#### Scenario: String and attribute examples

- **WHEN** the session holds live data and Modifiers draws
- **THEN** `capitalize`, `upper` and `lower` show the format language's output over a Jefferson
  variable, and `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough` draw with their
  theme attributes

#### Scenario: Highlighting a styled example

- **WHEN** a line whose example carries an attribute or a foreground colour is highlighted
- **THEN** no example writes a background code or full reset, every reset inside the row reopens the
  selection after the `→ ` marker (with pads reset under "A column's text clips in columns, and a
  pad carries a reset"), and `inverse` visibly swaps the pair inside its own span

#### Scenario: No provider variable

- **WHEN** no extension has registered
- **THEN** every modifier example still draws using Jefferson's own variables

#### Scenario: Nothing has registered

- **WHEN** nothing has registered Jefferson's variables
- **THEN** Modifiers draws its lines with empty examples and does not throw

#### Scenario: An example variable with no value

- **WHEN** the session holds a live sample whose example variable for a group has no value
- **THEN** that group's examples draw empty, no number modifier applies, and Modifiers does not
  throw

### Requirement: Number examples use the configuration's locale

The `Number` group's examples MUST format in the `locale` of the configuration that installed the
footer, matching what a placed instrument's format writes in that locale. When that configuration
names no locale (no file, an unreadable or rejected file, or an accepted file that writes none),
the examples MUST use the platform's default. Source: `number-modifiers` R5; council ruling 14.

#### Scenario: A configured locale override

- **WHEN** the configuration file sets `"locale": "de-DE"` and Modifiers draws `Number`
- **THEN** the number examples match what a placed instrument's format writes in `de-DE`, rather
  than the platform's default locale

#### Scenario: A rejected or absent configuration file

- **WHEN** no configuration file exists, the file is unreadable, or a file setting `"locale": "de-DE"`
  is rejected for another reason, and Modifiers draws `Number`
- **THEN** the number examples match what a placed instrument's format writes in the platform's
  default locale

#### Scenario: An accepted file with no locale

- **WHEN** the configuration file is accepted and writes no `locale`, and Modifiers draws `Number`
- **THEN** the number examples match what a placed instrument's format writes in the platform's
  default locale

### Requirement: Colours lists the running theme's foreground colours

`Colours` MUST read the running theme on each frame and list its foreground colour names minus any
name in `format.ts`'s modifier table (so `dim` stays under `Text attributes` and no background
appears), in one order that does not depend on how the theme enumerates them. Modifiers MUST hold no
list of pi's colour names and read no theme file. Each line MUST draw its name and example in that
colour. Source: `owner-rulings.md` R1; ADR 0021; council rulings 7, 8.

#### Scenario: Foreground colours without modifier collisions

- **WHEN** Modifiers draws against a theme defining `accent` (foreground), `selectedBg`
  (background) and `dim` (foreground)
- **THEN** `Colours` lists `|accent` with both `|accent` and its example drawn in `accent`, omits
  `selectedBg`, and omits `dim` (which stays once under `Text attributes`)

#### Scenario: Colours matches parsed theme foreground modifiers

- **WHEN** Modifiers draws against any real pi `Theme`
- **THEN** the `Colours` lines equal the theme's foreground keys minus `format.ts`'s modifier names,
  in the fixed order, matching every key `parseFormat` resolves as a colour

#### Scenario: Two themes with different key orders

- **WHEN** Modifiers draws against two pi themes whose `colors` keys enumerate in different orders
- **THEN** `Colours` lists the same names in the exact same order on both themes

#### Scenario: Modifiers holds no list of pi's colour names

- **WHEN** the Modifiers builder source is inspected
- **THEN** none of pi's theme foreground colour names appears quoted there, and it reads no theme
  file

### Requirement: Visuals shows a live bar and a static timed description

`Visuals` MUST list `$bar(contextPercent)` and `$timed(notice, 8)`, both valid formats.
`$bar(contextPercent)` MUST draw at one fixed small width with the live reading, default thresholds
and meaning `Fills to the number's share`. `$timed(notice, 8)` MUST NOT bind or resolve `$timed`,
drawing constant text `shows 8s, then hides` and `Shows after each change` ("The overlay leaves the
store's readings alone" owns expiry). Source: `owner-rulings.md` R1; council rulings 15, 16.

#### Scenario: The live bar at a small fixed width

- **WHEN** the live sample reports 43.2%, 69%, 70%, 89% or 90% context usage
- **THEN** `$bar(contextPercent)` draws what an instrument placing `$bar(contextPercent)` with no
  thresholds draws at the same fixed bar width and sample, and carries the meaning `Fills to the
  number's share`

#### Scenario: The timed visual is described, not live

- **WHEN** a notice arrives and eight seconds pass while Modifiers is open
- **THEN** the timed line's written text, description `shows 8s, then hides` and meaning
  `Shows after each change` are the same before and after, built from constants alone with no
  binding or resolution of `$timed`

#### Scenario: Both visuals parse

- **WHEN** `$bar(contextPercent)` and `$timed(notice, 8)` are passed to the format parser
- **THEN** both parse with no error

### Requirement: Modifiers copies each line ready to paste in a format

Each modifier and colour line MUST copy as `|<name>` and each visual line MUST copy as
`$bar(contextPercent)` or `$timed(notice, 8)`, ready to paste into an instrument's format
regardless of which columns show. The written column MUST show that text, clipped with `…` where
the width is short (copying keys belong to "Enter or c copies the highlighted line's name").
Source: `owner-rulings.md` R1; council rulings 12, 16.

#### Scenario: Copying a modifier

- **WHEN** the highlight is on `group` in Modifiers and the user presses `enter`
- **THEN** `|group` reaches the clipboard and the confirmation reads `copied |group`

#### Scenario: Copying a theme colour

- **WHEN** the highlight is on `accent` under `Colours` and the user presses `c`
- **THEN** `|accent` reaches the clipboard and the confirmation reads `copied |accent`

#### Scenario: Copying each visual

- **WHEN** the user presses `enter` on the bar line and then `c` on the timed line
- **THEN** `$bar(contextPercent)` and `$timed(notice, 8)` reach the clipboard in turn

#### Scenario: Copying when the written column clips

- **WHEN** the overlay renders at the width this change's design names where the written column
  clips, and the user presses `c` on the highlighted bar line
- **THEN** `$bar(contextPercent)` reaches the clipboard whole, while the written column draws it
  clipped with `…`

### Requirement: Modifiers' columns and widths come from fixed facts

Modifiers MUST be one table with one three-column header (none headed `Shows`), its example column
capped, each `Colours` line's meaning empty, and column widths following "The columns and their
widths come from fixed facts". The meaning column MUST drop first, the example column next, and the
written-text column last. Source: `owner-rulings.md` R1; `michael-orientation.md` traps 14, 18;
council rulings 4, 11.

#### Scenario: One table's header

- **WHEN** Modifiers draws at monitor width
- **THEN** one column header sits above the table for its three columns, and no column is headed
  `Shows`

#### Scenario: A live example that changes length

- **WHEN** a Jefferson variable's text grows or shrinks while Modifiers is open
- **THEN** no column appears or drops and every column keeps its width

#### Scenario: The width where the meaning column drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows Modifiers' meaning column
- **THEN** the meaning column shows

#### Scenario: One column either side of the meaning threshold

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** the meaning column is gone below it and present above it, while the written-text and
  example columns stay at both

#### Scenario: The width where the example column drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows Modifiers' example column
- **THEN** the example column shows and the meaning column is gone

#### Scenario: One column either side of the example threshold

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** the example column is gone below it and present above it, while the written-text column
  stays at both

### Requirement: Modifiers draws without a live sample

When the store holds no live sample, Modifiers MUST read no example, MUST leave live examples
empty, and MUST name only the example variables on its statement row without unmodified values.
Everything else — its five groups, copy texts, theme colour names in their colours, the timed
description and its meanings — MUST draw as it does with a live sample. Source:
`michael-orientation.md` §5 settled 8, 12; council rulings 3, 4, 12.

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no live sample
- **THEN** Modifiers reads no example, leaves modifier and bar examples empty, names only the
  example variables on its statement row, and draws everything else as it does with a live sample
