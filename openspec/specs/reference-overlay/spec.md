# reference-overlay Specification

## Purpose

State what the `/jefferson` reference shows as an overlay and how a user moves through it, copies
from it and closes it, so the reference is read in place instead of scrolling away in the
transcript.

## Requirements

### Requirement: The reference is one overlay over the transcript

`/jefferson` MUST draw the reference over the transcript in pi's terminal mode, never as text
written into it. Closing it MUST leave the transcript holding what pi would have produced for the
same events without the overlay, and no line of the reference. Source: `owner-rulings.md` R1;
`research-chidi.md` §1; rulings, after closing.

#### Scenario: Opening the reference

- **WHEN** `/jefferson` runs in the terminal mode
- **THEN** the reference draws over the transcript, and no line of it appears in the transcript

#### Scenario: After closing

- **WHEN** the overlay has closed
- **THEN** the transcript holds what pi would have produced for the same events without the overlay,
  and no line of the reference

#### Scenario: A streamed turn under the overlay

- **WHEN** the overlay is open while a turn streams output into the transcript, and the user presses
  escape
- **THEN** that output is in the transcript, and no line of the reference is

### Requirement: The overlay is drawn for laptop and monitor widths

The overlay MUST be laid out for laptop and monitor terminal widths, with no phone-specific layout
and no narrower variant for the wordmark. A line too wide for the overlay MUST clip inside the
frame, so both edges are drawn on every row at every render width of 4 columns or more. Below 4
columns every line MUST be exactly the render width. Source: `owner-rulings.md` R4; rulings, the
overlay's width.

#### Scenario: A render narrower than the wordmark

- **WHEN** the overlay renders narrower than the art
- **THEN** the art's lines clip inside the frame, both edges still drawn, and no other art replaces
  them

#### Scenario: The narrowest render the frame holds

- **WHEN** the overlay renders at 4 columns
- **THEN** both edges are drawn on every row, and no line is left for pi's compositor to slice

### Requirement: The frame is drawn in the wordmark's gradient

The frame's top and bottom edges MUST run the wordmark's three stops, `#fd3064`, `#f41cb0` and
`#a41eff`, evenly spaced across the width. The left edge MUST take the first stop and the right edge
the last. The corners MUST be the rounded `╭ ╮ ╰ ╯`, the top-left and bottom-left taking the first
stop and the top-right and bottom-right the last. Source: `owner-rulings.md` R2; rulings, the
frame's corners.

#### Scenario: The frame's edges

- **WHEN** the overlay draws at a render width
- **THEN** the top and bottom edges run the three stops evenly from the first to the last, the left
  edge is drawn in the first stop and the right edge in the last

#### Scenario: The corners

- **WHEN** the overlay draws its frame
- **THEN** the four corners are `╭`, `╮`, `╰` and `╯`, the left two in the first stop and the right
  two in the last

### Requirement: The overlay's colours follow the running theme

Every colour the overlay draws — frame, art, palette, pills, bands, heading rules, badges and
cards — MUST render through the running theme's style, so terminals without 24-bit colour render
the mode pi chose rather than raw 24-bit codes. Source: part 1 `research-chidi.md` §7;
`michael-orientation.md` §2 row 12.

#### Scenario: A terminal in 256 colours

- **WHEN** the theme's colour mode is 256 colours and the overlay renders
- **THEN** every colour the overlay draws renders in the codes that mode gives, and no 24-bit colour
  code appears

#### Scenario: Distinct palette roles in 256 colours

- **WHEN** the theme's colour mode is 256 colours and the overlay renders
- **THEN** the selection band, the pill background and the faint rule colour render to distinct
  256-colour codes

### Requirement: A section is chosen by a letter key

The overlay MUST hold its sections, each chosen by a letter key, and MUST open on Variables under
`v`, with Instruments under `i`, Rows under `r` and Modifiers under `m`. Pressing the open section's
letter or an unbound letter MUST change nothing. Key hints MUST show the open section's keys without
section letters. Source: `owner-rulings.md` R2, R3; part 1 R5; part 2 R3.

#### Scenario: Opening on Variables

- **WHEN** the overlay opens
- **THEN** the Variables table is in view, the menu bar marks `v variables` open, and the hints
  name the key that closes the overlay and no section's letter

#### Scenario: Each section's own letter

- **WHEN** the user presses `i`, `r`, and then `m`
- **THEN** Instruments, Rows, and then Modifiers is in view with its own view, and the section that
  was open before each key is no longer drawn

#### Scenario: A letter no section takes

- **WHEN** the overlay is open and the user presses a letter no section and no other key takes
- **THEN** nothing changes

#### Scenario: A letter another key takes

- **WHEN** Rows is in view and the user presses `c`, or `j`
- **THEN** the placement is copied, or the highlight moves, because `c` and `j` are other keys'
  letters

#### Scenario: The letter of the section already open

- **WHEN** Rows is in view and the user presses `r`
- **THEN** nothing changes

#### Scenario: The hints at the narrowest whole-art render

- **WHEN** the overlay draws at its minimum whole-art render width of 78 columns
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

### Requirement: Each tab is one table with one column header

Each source tab in Variables MUST be one table with one lowercase column header at the top, naming
`name`, `shows`, `number` and `meaning` when all four fit. Group headings sit inside the table, and
each variable starts a row whose `meaning` MAY wrap onto extra lines under its column. Source:
`owner-rulings.md` R1, R2; `michael-orientation.md` §2 rows 7, 14.

#### Scenario: One table's shape

- **WHEN** the Variables section draws a source's tab at a render width that shows all four columns
- **THEN** the four lowercase column names appear once above the table, each group's heading sits
  inside it, and every variable's `meaning` fits or wraps under its own column

### Requirement: The columns and their widths come from fixed facts

Which columns show, and each column's width, MUST depend only on the overlay's render width and that
tab's fixed facts — its names as shown (forms' indent included) and lowercase headers — never on
sampled values or changing state. Variables MUST keep its four columns, dropping `meaning` first,
`shows` next, `number` after and `name` last. Source: `owner-rulings.md` R2, R6, R9;
`michael-orientation.md` §2 row 7.

#### Scenario: A value that changes length

- **WHEN** a value's text grows or shrinks by one column while the overlay is open
- **THEN** the columns that show and every column's width are unchanged

#### Scenario: The width where Meaning drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows `meaning`
- **THEN** `meaning` shows

#### Scenario: One column either side of it

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** `meaning` is gone below it and present above it, and `name`, `shows` and `number` stay at
  both

### Requirement: A column's text clips in columns, and a pad carries a reset

A clipping column's text MUST clip in visible terminal columns rather than characters, and a pad
after styled text MUST be preceded by a reset. A table's name column MUST NOT clip at laptop and
monitor widths while the width holds its longest name. Source: `owner-rulings.md` R1, R2;
`AGENTS.md`.

#### Scenario: A wide glyph at the clip boundary

- **WHEN** a clipped value or default format is cut where a wide character straddles the boundary
- **THEN** the pad is computed from the clipped text's own width, and the column still occupies the
  width the plan gave it

#### Scenario: A pad after styled text

- **WHEN** a column's text ends in an open style and a pad follows it
- **THEN** a reset precedes the pad, and the pad carries none of that style

#### Scenario: Names never clip at laptop and monitor widths

- **WHEN** Variables, Instruments or Modifiers draws at a width that holds its longest name
- **THEN** every name in the name column appears in full with no ellipsis

### Requirement: Jefferson's variables are gathered under eight headings

Jefferson's own variables MUST carry one heading each and a one-line meaning. The headings MUST be
`Model`, `Context`, `Messages`, `Tokens, this session`, `Tokens, last turn`, `Cost`, `Workspace` and
`Status`, in that order, each appearing once. Every variable MUST be gathered under its heading
wherever it registered, in registration order within it. Source: `owner-rulings.md` R6, R14;
rulings, the headings.

#### Scenario: The headings' order

- **WHEN** the Variables section draws Jefferson's tab
- **THEN** the eight headings appear in that order, each once, with its members beneath it

#### Scenario: A member that registers after another heading

- **WHEN** Jefferson registers the session's token counts, then the turn's, then `$promptTokens`,
  `$cachedPercent` and `$uncachedTokens`
- **THEN** those three appear under `Tokens, this session`, above `Tokens, last turn`

#### Scenario: A variable's heading and meaning

- **WHEN** Jefferson registers its variables
- **THEN** each carries exactly one of the eight headings and a one-line meaning, and the headings'
  members are the registration's variables and no others

### Requirement: Tab and shift-tab cycle a section's sources

In Variables, `tab` and `shift+tab` MUST cycle the sources in this order: Jefferson first, then each
extension that published a variable this session, in registration order, wrapping at both ends. A
source with nothing in the section MUST have no tab. Source: `owner-rulings.md` R5, R7; rulings,
tabs and the highlight.

#### Scenario: Cycling two extensions

- **WHEN** two extensions have published variables and the user presses `tab` twice from Jefferson's
  tab
- **THEN** each extension's tab is shown in registration order, and `shift+tab` walks back

#### Scenario: shift+tab from Jefferson's tab

- **WHEN** the user presses `shift+tab` while Jefferson's tab is in view
- **THEN** the last extension's tab is shown, because the tabs wrap

#### Scenario: No extension has published a variable

- **WHEN** no extension has registered a variable
- **THEN** Jefferson's is the only tab, and pressing `tab` leaves it in view

### Requirement: The tab strip is read every frame, and the tab follows its source's name

The source list MUST be read on every frame: in Variables, from the same read the values use, the
registry's variable sets; in Instruments, the registry's instruments and the definitions the file in
force holds. The selected tab MUST be held by its source's name, never by its position, and MUST
fall back to its section's first source when that source disappears. Jefferson MUST be found by its
own extension name. Source: `owner-rulings.md` R3, R13; `michael-orientation.md` §5 point 2.

#### Scenario: An extension registers while the overlay is open

- **WHEN** an extension publishes a variable while the overlay is open
- **THEN** its tab appears on the next frame

#### Scenario: An extension that provides instruments

- **WHEN** an extension registers an instrument while the Instruments section is open
- **THEN** its tab appears on the next frame

#### Scenario: The selected extension disappears

- **WHEN** the selected extension's variables are cleared while its tab is in view
- **THEN** Jefferson's tab is shown, and the overlay draws

### Requirement: An extension's tab lists only what it published

In Variables, an extension's tab MUST list only what its registration published this session,
labelled with its registered name and opened by `✦ from your extension <name> · write them as
$<name>.‹variable›`, wrapping to the design's row cap (ending in `…`) rather than clipping. Every
name MUST be full, inferring no group or meaning. Source: `owner-rulings.md` R1, R2, R7, R8;
`michael-orientation.md` §2 row 6.

#### Scenario: An extension that published one variable

- **WHEN** taiknr registered the variable `contextTokens`, reported `125000`, and the user opens
  taiknr's tab
- **THEN** the tab is labelled `taiknr`, opens with `✦ from your extension taiknr · write them as
  $taiknr.‹variable›`, and lists `$taiknr.contextTokens` with `125000` beside it

#### Scenario: The sentence at the narrowest whole-art render

- **WHEN** taiknr's tab is drawn at 78 columns
- **THEN** its sentence shows whole on one line, `$taiknr.‹variable›` included

#### Scenario: A long extension name

- **WHEN** an extension whose name is 45 characters long has its tab drawn at 78 columns
- **THEN** the opening sentence wraps across lines inside the frame rather than clipping, keeping
  the whole `$<name>.‹variable›` form visible

#### Scenario: A very long extension name hits the sentence cap

- **WHEN** an extension with a very long registered name has its tab drawn at 78 columns
- **THEN** the opening sentence stops at the design's sentence row cap with its last row ending in
  `…`

#### Scenario: Jefferson's own tab

- **WHEN** the overlay opens
- **THEN** Jefferson's tab is labelled `Jefferson`

#### Scenario: An extension that published no group and no meaning

- **WHEN** an extension's variables carry neither a group nor a meaning
- **THEN** its tab lists them in registration order under no heading, with a blank `meaning`

#### Scenario: An extension that never registered

- **WHEN** an extension is installed but published no variable this session
- **THEN** no tab names it and none of its names is listed

### Requirement: A group and a meaning are drawn as plain text

A `group` or `meaning` a provider declares MUST collapse control characters to spaces and trim
edges. A `group` stays one line; a `meaning` wraps under its column up to the design's row cap
(ending in `…`), hard-breaking overlong words by terminal column without splitting on raw control
bytes. Empty or whitespace-only values count as absent. Source: `owner-rulings.md` R1, R2, R7, R8.

#### Scenario: A meaning carrying a newline

- **WHEN** a provider declares the meaning `saved` then a newline then `$99 left`
- **THEN** its `meaning` reads `saved $99 left` without breaking onto a new line at the raw newline

#### Scenario: A group carrying an escape sequence

- **WHEN** a provider declares a group carrying an OSC 52 sequence and a bell
- **THEN** the heading reads the same line with spaces where the control characters were, and no
  escape reaches the terminal

#### Scenario: An empty group

- **WHEN** a provider declares `group: ""` or a group of spaces only
- **THEN** that variable is listed under no heading

#### Scenario: A meaning wider than its column

- **WHEN** a meaning is wider than the `meaning` column and a wide character sits in it
- **THEN** it wraps onto extra lines aligned under the `meaning` column, measured in columns rather
  than clipping

#### Scenario: A 4,000-character meaning with no spaces

- **WHEN** a provider declares a 4,000-character meaning with no spaces
- **THEN** it hard-breaks by terminal column up to the design's meaning row cap, with its last row
  ending in `…`

#### Scenario: An empty meaning

- **WHEN** a variable has an empty meaning
- **THEN** it takes one row in the table

### Requirement: A partly grouped registration lists its ungrouped variables first

Variables with no group MUST come first, in registration order, under no heading. Then each group
MUST appear once, in the order of its first member, gathering all its members in registration order.
Source: `owner-rulings.md` R7, R8; rulings, provider text.

#### Scenario: A partly grouped registration

- **WHEN** a provider registers one ungrouped variable, then two under `Savings`, then another
  ungrouped
- **THEN** the two ungrouped variables come first in registration order, then `Savings` with its two

### Requirement: A form is an indented line under its variable

Each form a variable declares MUST appear as an indented line under that variable's line, carrying
the name a format writes (`$path|relative`) with its own value, and a form's line MUST copy as
written. A variable declaring no form MUST have no form row. Source: `owner-rulings.md` R11;
`michael-orientation.md` §5 point 11.

#### Scenario: A variable's forms

- **WHEN** `path` declares the forms `base`, `absolute` and `relative` and the Variables table draws
  its tab
- **THEN** three indented lines appear under `$path`, reading `$path|base`, `$path|absolute` and
  `$path|relative`, each with its own value

#### Scenario: A variable with no form

- **WHEN** a variable declares no form and the table draws it
- **THEN** it has one line and no indented lines beneath it

### Requirement: The Number column shows the number a number modifier receives

The `number` column MUST show the number a number modifier receives for that variable, never the text
the variable hands out, and MUST show nothing for a Boolean, `null`, `undefined`, a non-finite value
or a composed variable. A form's line MUST show its variable's number. Source: `owner-rulings.md`
R6; `2026-12-01-number-modifiers` R4, R13.

#### Scenario: A variable that carries a number

- **WHEN** a variable hands out the text for 117986 and carries that count as its number
- **THEN** its `shows` line shows the text, and its `number` column shows the number a modifier after
  it receives

#### Scenario: A Boolean

- **WHEN** taiknr's boolean flag `recallRunning` is reported true
- **THEN** its `number` column is blank, because a Boolean is not a number

#### Scenario: A composed variable

- **WHEN** a variable composes its text and carries no number
- **THEN** its `number` column is blank

#### Scenario: A variable that carries no number

- **WHEN** a variable holds text and no number
- **THEN** its `number` column is blank, and no placeholder appears

### Requirement: The Number column writes an integer as it is and rounds any other number

An integer MUST be written as it is. Any other number MUST be rounded for display without `Intl`,
so no binary-float tail shows and a large non-integer never becomes a different integer. A written
number wider than its column MUST clip inside it. Source: `AGENTS.md`; part 1 rulings.

#### Scenario: A sum of tenths

- **WHEN** a variable's number is 0.1 plus 0.2
- **THEN** the `number` column reads `0.3`

#### Scenario: A tiny cost

- **WHEN** a variable's number is 0.000012
- **THEN** the `number` column keeps its significant digits

#### Scenario: A large non-integer

- **WHEN** a variable's number is 1312456.5
- **THEN** the `number` column does not read `1312460`

#### Scenario: A number wider than its column

- **WHEN** a variable's number is 123456789012345
- **THEN** the `number` column clips it inside its width, and every column keeps its width

#### Scenario: A negative fraction

- **WHEN** a variable's number is -0.5
- **THEN** the `number` column reads `-0.5`

### Requirement: Arrows or j and k move the highlight

A highlight MUST move between selectable items with arrow keys or `j` and `k`, skipping blank rows
and group headings, stepping once per variable even when its meaning wraps, including forms in
order, and stepping across Rows' placed instruments in row and written order, wrapping at both ends.
Uppercase letters MUST do nothing. Source: `owner-rulings.md` R2, R9.

#### Scenario: Moving past a heading

- **WHEN** the highlight is on the last variable under a heading and the user presses `j`
- **THEN** the next variable is highlighted, and the blank row and heading between them are skipped

#### Scenario: Moving past a wrapped meaning

- **WHEN** the highlighted variable's meaning wraps onto three rows and the user presses `j`
- **THEN** the next selectable item is highlighted, rather than stepping within the wrapped lines

#### Scenario: Moving back

- **WHEN** the user presses `k` or the up arrow after moving down
- **THEN** the highlight returns to the item it came from, still skipping headings and blank rows

#### Scenario: k on the first line

- **WHEN** the highlight is on the first selectable item and the user presses `k`
- **THEN** the last selectable item is highlighted, because the highlight wraps

#### Scenario: j on the last line

- **WHEN** the highlight is on the last selectable item and the user presses `j`
- **THEN** the first selectable item is highlighted

#### Scenario: An uppercase letter

- **WHEN** the user presses `J`, `V` or `C`
- **THEN** nothing changes, because the overlay matches the lowercase keys alone

### Requirement: Copies run in the order the keys were pressed

Each copy MUST wait for the one before it, so the confirmation never names a text the clipboard does
not hold last. At most one copy MUST wait behind the running one, and a newer key MUST replace the
waiting text. A refused copy MUST still start the one waiting behind it. Source: rulings, the
overlay's lifetime.

#### Scenario: Two quick copies

- **WHEN** the user presses `c` on one line and then `c` on another before the first copy settles
- **THEN** the second name is on the clipboard and in the confirmation

#### Scenario: Three quick copies, then escape

- **WHEN** the user presses `c` on three lines in turn before the first copy settles, then presses
  escape
- **THEN** the first and third names reach the clipboard in that order, the second never does, and
  nothing requests a frame after escape

#### Scenario: A refused copy and the one behind it

- **WHEN** the clipboard refuses the running copy while another waits
- **THEN** the waiting copy still starts

### Requirement: A copy the clipboard refuses shows a message and changes nothing else

A copy the clipboard refuses MUST show the clipboard's message, and a refusal that is not an `Error`
MUST show one fixed message. The overlay MUST stay open and its tables MUST be unchanged. Source:
`owner-rulings.md` R9; `research-chidi.md` §4; rulings, the overlay's lifetime.

#### Scenario: The clipboard refuses

- **WHEN** the clipboard throws while copying
- **THEN** its message shows, the overlay stays open, and its tables are unchanged

#### Scenario: A rejection that is not an Error

- **WHEN** the copy rejects with a string or with `undefined`
- **THEN** one fixed message shows, and nothing is thrown

### Requirement: Escape closes the overlay

Escape MUST close the overlay. After closing, the overlay MUST request no further frames of its own,
and a further key MUST reach pi as it would with no overlay ever opened. Source: `owner-rulings.md`
R9; `research-chidi.md` §1.

#### Scenario: Closing

- **WHEN** the user presses escape
- **THEN** the overlay closes and the transcript returns

#### Scenario: After closing

- **WHEN** the overlay has closed
- **THEN** nothing requests a frame for it and no value it showed is drawn anywhere

### Requirement: The command opens the overlay without awaiting its promise

The `/jefferson` handler MUST open the overlay and MUST NOT await its promise, because pi leaves
that promise pending when it removes the overlay on a reload or a session switch. A rejection MUST
still be handled, never swallowed. Source: rulings, the overlay's lifetime; `research-chidi.md` §1.

#### Scenario: A reload while the overlay is open

- **WHEN** pi removes the overlay on a reload, leaving the promise pending
- **THEN** the command holds nothing waiting on it, and the next `/jefferson` opens the overlay

#### Scenario: A factory that throws

- **WHEN** the overlay's factory throws
- **THEN** the failure is reported, and pi keeps running

### Requirement: Closing disposes the view once and guards every continuation

`dispose()` MUST be idempotent and MUST set a closed flag that every continuation touching the view
checks, so a copy that settles after close MUST change nothing the overlay draws and MUST request no
frame; a copy whose key was pressed before closing still reaches the clipboard. Source: rulings, the
overlay's lifetime.

#### Scenario: A copy that settles after close

- **WHEN** a copy is in flight and the user presses escape before it settles, whether the clipboard
  then takes it or refuses it
- **THEN** it changes nothing the overlay draws, requests no frame, throws nothing, and leaves no
  rejection unhandled

### Requirement: The values update while the overlay is open

A value the overlay shows MUST update while it is open, without a key press: each frame MUST read the
store's latest sample, and every line the overlay draws MUST read that one sample, Rows' values
included. A frame pi draws for any reason MUST redraw the overlay, and every push already requests
one. Source: `owner-rulings.md` R13; rulings, what causes a frame; `footer-setup.ts:30`.

#### Scenario: A report while the overlay is open

- **WHEN** a provider reports a new value while the overlay is open and no key is pressed
- **THEN** the next frame shows it

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** the overlay keeps drawing its frame and tables with every value unknown, and pi keeps
  running

### Requirement: The overlay leaves the store's readings alone

The overlay MUST keep no cache of drawn lines, start no timer or subscription, and never expire or
commit the footer's readings. What Rows draws MUST be read on the bound instrument with no expiry.
The overlay MUST NOT be handed the store, reading only a content function over one sample, the
registry and the installation read. Source: part 1's `owner-rulings.md` R13; part 2's
`michael-orientation.md` traps 1, 18.

#### Scenario: The footer's timed piece

- **WHEN** a footer row holds a timed piece whose time elapses while the overlay is open
- **THEN** the piece hides in the footer as it would with no overlay, because the overlay leaves the
  store's readings alone

#### Scenario: A timed piece Rows shows

- **WHEN** a row places an instrument whose timed piece is showing, and the user opens Rows
- **THEN** building Rows hands the store no instant to expire, because the picture reads each
  instrument without handing the store an instant

#### Scenario: Rows open over a showing timed piece

- **WHEN** Rows is open over a showing `$timed` piece
- **THEN** the picture hands the store no instant, and the footer still hides the piece on time

### Requirement: A provider's variable is contained inside the reference

In Variables, the content builder MUST read each provider variable inside one containment per
variable — its text, each form, its number, a composed variable's select and values — so an escape
from provider code MUST record that variable's own fault and leave every other line drawing. Source:
part 1's council rulings, a provider's throw; `instrument-registration`, "The boundary follows the
variable".

#### Scenario: A then getter that throws

- **WHEN** a provider's variable hands out a result whose `then` getter throws
- **THEN** pi keeps running, that line is unknown, every other line draws, and exactly one warning
  names the extension and the variable

### Requirement: The keys and the highlighted line stay in view

The overlay MUST budget usable rows (never cut from the bottom) in order: hints row (holding any
toast) and the highlighted item's first row; frame edges; menu; tab strip, sentence and header when
present; body floor; breathing rows as one block; header band last. No item draws taller than the
body: table text wraps within body rows ending in `…`; Rows yields below its floor per "Rows keeps
the picked unit together and windows tall pictures". Source: `owner-rulings.md` R1, R2.

#### Scenario: The table is taller than the terminal

- **WHEN** the table is taller than the terminal
- **THEN** every line the overlay draws is on screen, its bottom edge included

#### Scenario: A short terminal

- **WHEN** the overlay renders in a terminal shorter than its table, but at least the smallest framed
  height this change's design names
- **THEN** the key hints stay visible and the highlighted item stays in view, and the body scrolls to
  keep them

#### Scenario: Moving below the last visible line

- **WHEN** the highlight moves past the last visible physical row, including wrapped meaning lines
- **THEN** the body scrolls so every physical line of the highlighted item is shown, with the key
  hints still visible

#### Scenario: Below the smallest height

- **WHEN** the overlay renders below the smallest height that holds the key hints, the highlighted
  item and the frame
- **THEN** the hints and the highlighted item still come first, and what else draws is what this
  change's design states

#### Scenario: Dropping the breathing rows

- **WHEN** the overlay renders just below the height that holds the breathing rows
- **THEN** the breathing rows drop as one block while the menu, tab strip, extension sentence, column
  header, body floor, highlighted item and hints stay

#### Scenario: Dropping the tab strip

- **WHEN** the overlay renders one row below the smallest height that holds the tab strip
- **THEN** the tab strip yields after the breathing rows are already gone, while the menu,
  highlighted item and hints stay

#### Scenario: A highlighted line taller than the body

- **WHEN** the highlighted line's meaning wraps to more rows than the body holds
- **THEN** its marker-and-name row and as many meaning rows as the body holds show, the last
  ending in `…`, and the key hints stay visible

### Requirement: The header shows the sections with their letters

The overlay's header MUST show its sections as flat, space-padded pills separated by two spaces under
the tagline with blank rows around them: `v variables`, `i instruments`, `r rows` and
`m modifiers`. The open pill MUST fill with its section colour and dark ink text; others MUST sit on
dark pills with sand keys. Source: `owner-rulings.md` R2 item 2.

#### Scenario: The menu bar's letters

- **WHEN** the overlay draws its header
- **THEN** `v variables`, `i instruments`, `r rows` and `m modifiers` appear as space-padded pills
  two spaces apart with no cap glyphs, the open pill filled in its section colour and the others on
  dark pills with sand keys

#### Scenario: Where the menu bar sits

- **WHEN** the overlay draws with the header band showing
- **THEN** the menu bar sits below the tagline, with a blank row above it and below it, above the
  source tabs or body

#### Scenario: Moving the mark

- **WHEN** the user presses `i`, and later presses `m`
- **THEN** `i instruments` and then `m modifiers` fills in its own section colour, and `v variables`
  draws as a dark pill

### Requirement: Each section remembers its tab and its highlight

While the overlay is open, each section MUST remember its tab and its highlighted item. A section's
first visit MUST open on its first tab and first selectable item, and a later visit MUST restore what
that section remembered. Source: part 2's `michael-orientation.md` §5 open 8.

#### Scenario: Returning to a section

- **WHEN** the user moves the highlight in Instruments, presses `r`, and then presses `i`
- **THEN** Instruments is in view again, on the tab and the item it was left on

#### Scenario: A first visit to Rows

- **WHEN** the user presses `r` for the first time
- **THEN** Rows is in view from its top, with its first placed instrument highlighted

### Requirement: Each Instruments tab is one table per source

Each Instruments tab MUST be one table with one lowercase header in order: `instrument`,
`in your footer`, label and `default format` (`(draws nothing)` when empty), matching placements by
full identity. Lines copy the written name (never `jefferson.default.` or `jefferson.custom.`).
Columns drop label, then `in your footer`, then `default format`, then name last. Source:
`owner-rulings.md` R2, R4 Q2 B; `michael-orientation.md` T13.

#### Scenario: Jefferson's tab

- **WHEN** the user presses `i`
- **THEN** Jefferson's Instruments table draws one lowercase header (`instrument`, `in your footer`,
  label, `default format`) and one line per shipped instrument in registration order under no
  heading, showing `(draws nothing)` for `spacer`

#### Scenario: A format longer than its column

- **WHEN** an instrument's default format is longer than the width its column has
- **THEN** the format clips with `…`, and the instrument's name still shows whole

#### Scenario: Default label drops first

- **WHEN** the overlay narrows until a column in Instruments must drop
- **THEN** the default label column drops before `in your footer` and `default format`, and the name
  drops last

#### Scenario: Footer placement drops before default format

- **WHEN** the overlay narrows after the default label column has dropped
- **THEN** `in your footer` drops before `default format`, and the instrument name drops last

#### Scenario: Matching placements by full identity

- **WHEN** a row places `jefferson.default.model`
- **THEN** Jefferson's Instruments tab marks `model` as placed in the footer, because matching reads
  the instrument's full identity rather than its row spelling

#### Scenario: Placement states in the footer column

- **WHEN** instruments are placed once, in several rows, only past the tenth, or not placed
- **THEN** `in your footer` marks a single placement `● row N` in teal, lists multiple rows in teal,
  marks past-the-tenth-only placements as not drawn in faint, and marks unplaced ones `○ not placed`
  in faint

### Requirement: Instruments' tabs are the sources that provided instruments, in order

Instruments' tabs MUST be, in this order: Jefferson's; then the file's own when the file in force
defines an instrument; then each extension that registered an instrument this session, in the order
the extensions first registered, as Variables' tabs are; wrapping at both ends. A source with nothing
in the section MUST get no tab, and an extension's tab MUST carry its registered name. Source:
`owner-rulings.md` R3, R4; `michael-orientation.md` §5 point 2.

#### Scenario: An extension that provided an instrument

- **WHEN** an extension has registered an instrument this session
- **THEN** an Instruments tab carries its registered name, and lists what it registered

#### Scenario: An extension that provided no instrument

- **WHEN** an extension registered variables and no instrument, or did not register at all
- **THEN** no Instruments tab names it

#### Scenario: Cycling the tabs

- **WHEN** two extensions have provided instruments and the user presses `tab` three times from
  Jefferson's tab
- **THEN** each tab is shown in that order, and `shift+tab` walks back

#### Scenario: The two orders told apart

- **WHEN** one extension registers variables only, a second registers an instrument, and then the
  first registers an instrument
- **THEN** the first extension's tab comes before the second's, because the order is each
  extension's first registration

#### Scenario: A rejected file

- **WHEN** the configuration file was rejected when the footer was installed
- **THEN** no Instruments tab lists a definition, and the overlay still draws every section

#### Scenario: No file at all

- **WHEN** no configuration file exists
- **THEN** the file's own tab is not offered, and Jefferson's tab is what Instruments opens on

### Requirement: The file's own tab lists the file's own definitions

Where the file in force defines at least one instrument, Instruments MUST have a tab listing those
definitions, labelled for the file they come from, and the definitions MUST be read from the read
that installed the footer, never from the registry. Source: `owner-rulings.md` R3; ADR 0026;
`michael-orientation.md` §5 point 3.

#### Scenario: A file that defines an instrument

- **WHEN** the file in force defines `pomodoro` with a format of its own
- **THEN** the file's own Instruments tab lists `pomodoro` with that format, and its label column is
  blank because a definition carries no label

### Requirement: The file's tab is held by a key no registration can take

The file's own tab MUST be held by a source key apart from its label and containing a dot, which no
extension can register, so no registration takes the file's tab whatever the label reads. Source:
`owner-rulings.md` R3; `michael-orientation.md` trap 11; `registration-listener.ts`, the spellable
check.

#### Scenario: An extension named like the file tab's label

- **WHEN** an extension registers instruments under a name spelled like the file's own tab's label
- **THEN** the file's tab and that extension's tab are each offered, and neither stands in for the
  other

### Requirement: Rows states where the footer comes from, once

Rows MUST state the footer's source once directly under the detail card: `read from <path>` for an
accepted file with rows, or outcome before path (any rejection reason wrapped beneath up to the
design's row cap ending in `…`). It MUST distinguish no file, read with rows, unreadable, rejected
with reason, and accepted with no rows, saying whenever the default row shows. Source:
`owner-rulings.md` R1, R2 item 8; `michael-orientation.md` §2 row 11.

#### Scenario: No file

- **WHEN** no configuration file exists
- **THEN** Rows says so below the detail card, names the path the file would be read from, and says
  the default row is the footer that shows

#### Scenario: A malformed file

- **WHEN** the file cannot be read or parsed
- **THEN** Rows says it could not be read or parsed below the detail card, in the warning's words,
  and says the default row is what shows

#### Scenario: A rejected file

- **WHEN** the configuration file was rejected for one of its instruments' settings
- **THEN** Rows gives the outcome, the path and the wrapped reason below the detail card, and says
  the default row is what shows

#### Scenario: An accepted file that places no rows

- **WHEN** the file was accepted and places no rows
- **THEN** Rows says the file places no rows and the default row is what shows, distinct from no file
  existing

#### Scenario: An accepted file with rows

- **WHEN** an accepted configuration file places rows
- **THEN** Rows shows `read from <path>` below the detail card

#### Scenario: The statement at 76 columns

- **WHEN** the file was rejected and the overlay draws at 76 columns
- **THEN** the outcome words show whole before the path, and the wrapped reason appears beneath

#### Scenario: Each state's own words

- **WHEN** the overlay draws wide enough to show the statement whole
- **THEN** each of the five states is told from the others by its own words below the detail card

### Requirement: One rule decides what a placement says

One rule MUST decide a placement's outcome in order — refused, pending, unknown, source — read by
both the startup warning and Rows' detail card from the registry and the read that installed the
footer, never a sample. Source: `owner-rulings.md` R1; part 2's `michael-orientation.md` traps 3,
12.

#### Scenario: The warning and Rows agree

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** the startup warning and that placement's Rows detail card both say it is not a known
  instrument

#### Scenario: A refusal's own words

- **WHEN** the file's settings for a provided instrument are refused
- **THEN** the warning and that placement's Rows detail card both carry the refusal's own sentence

#### Scenario: A refusal that ends a wait

- **WHEN** a row places `pomodoro`, defined with `$nope.x`, before nope registers, and nope then
  registers without publishing `x`
- **THEN** the detail card says `"pomodoro" names nope, which has not registered` until then, and
  carries the refusal's sentence from the frame after

### Requirement: An instrument in Rows says whose it is, or why it renders the blank instrument

In Rows, each placement's detail card MUST say in `from` whether Jefferson ships it, the file
defines it, or an extension provides it; a placement rendered with `blank` in its place MUST carry
the shared rule's outcome (the warning's words or the refusal's). Source: `owner-rulings.md` R1, R2
item 8.

#### Scenario: One of each source

- **WHEN** a row places an instrument Jefferson ships, one the file defines and one an extension
  provides
- **THEN** each placement's detail card says which of the three it is

#### Scenario: A name no source holds

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** its detail card says it is not a known instrument, in the words the startup warning uses

#### Scenario: An instrument whose extension has not registered

- **WHEN** a row places `taiknr.recallRunning` before taiknr registers, and taiknr then registers it
- **THEN** its detail card says it is not a known instrument until then, and says taiknr provides it
  from the frame after

#### Scenario: A format naming an extension that has not registered

- **WHEN** a row places `model`, configured with `$taiknr.saved`, before taiknr registers
- **THEN** its detail card says `"model" names taiknr, which has not registered` until taiknr does

#### Scenario: A format naming two extensions that have not registered

- **WHEN** a row places `model`, configured with `$taiknr.saved $openrouter.cost`, before either
  extension registers
- **THEN** its detail card carries both sentences in the order the startup warning joins them, and
  after taiknr registers it carries openrouter's alone

#### Scenario: A refusal found at the late join

- **WHEN** a provided instrument's settings are refused because its extension registered after the
  read
- **THEN** its detail card carries that refusal's sentence and the footer picture shows the blank
  instrument's placeholder

#### Scenario: A refusal found as the read ran

- **WHEN** the file's settings for a provided instrument are refused as the read runs
- **THEN** its detail card carries that refusal's sentence and the footer picture shows the blank
  instrument's placeholder

#### Scenario: A definition refused on the instrument's own channel

- **WHEN** the file defines `pomodoro` with the format `$taiknr.x`, and taiknr registers without
  publishing `x`
- **THEN** its detail card carries that refusal's sentence and the footer picture shows the blank
  instrument's placeholder

#### Scenario: A refused blank under the default row

- **WHEN** the file places no rows, and its settings for `blank` are refused
- **THEN** `row 1`'s ten placements each carry that refusal's sentence on their detail cards and the
  footer picture shows the blank instrument's placeholder

#### Scenario: An instrument that resolves

- **WHEN** a row places `spacer`, or `blank` on purpose, or an instrument whose draw is empty
- **THEN** its detail card says whose it is and carries no error outcome

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** every placement's detail card still says whose its instrument is, or why it renders the
  blank instrument

### Requirement: An instrument past the tenth is listed and marked as not drawn

Rows MUST include every instrument a row writes in selection order and mark each placement past its
row's tenth as not drawn. Past-the-tenth placements MUST show no value, call no instrument (so no
provider code runs and no fault is recorded), still say whose they are, and copy the written name.
Source: part 2's `michael-orientation.md` trap 15; `michael-orientation.md` §2 row 10.

#### Scenario: A row of eleven instruments

- **WHEN** a row writes eleven instruments
- **THEN** Rows reaches all eleven in order, and the eleventh is marked as not drawn

#### Scenario: A row within the ceiling

- **WHEN** a row writes ten instruments or fewer
- **THEN** no placement in it is marked as not drawn

#### Scenario: Rows within the ceiling one by one

- **WHEN** the file writes two rows of six instruments each, twelve in all
- **THEN** no placement is marked as not drawn, and every placement renders in the picture

#### Scenario: No live sample

- **WHEN** the footer is released and a row writes eleven instruments
- **THEN** the eleventh is still marked as not drawn

#### Scenario: The eleventh names a provider's variable

- **WHEN** a row writes eleven instruments and the eleventh names a provider's variable whose
  resolver throws
- **THEN** it is marked as not drawn, shows no value, and no warning is recorded

### Requirement: A provided instrument Rows draws is contained

Drawing any placed instrument for Rows whose formats name a provider's variable MUST run inside the
footer's containment boundary, recording one fault per extension (deduplicated with the footer),
leaving its picture slot empty and keeping its format on the card. Source: `michael-orientation.md`
§2 row 10.

#### Scenario: A provider's variable throws

- **WHEN** `model` is configured with `$taiknr.saved` and taiknr's variable returns a value whose
  `then` getter throws, while both the footer and Rows draw it
- **THEN** pi keeps running, its picture slot draws no value and its card format reads
  `$taiknr.saved`, every other placement draws, and exactly one warning reads `an instrument naming
  taiknr's variables failed to render`, naming no instrument

#### Scenario: A file's own instrument naming a provider's variable

- **WHEN** the file defines `pomodoro` with a format naming `$taiknr.saved`, and taiknr's variable
  throws
- **THEN** its picture slot draws no value, every other placement draws, and one warning names taiknr

### Requirement: A provider's or the file's text is drawn as plain, single-line text

Every non-rendered string Instruments or Rows draws from a provider or configuration file (labels,
formats, names, refusal parts, paths and rejection reasons) MUST be collapsed and trimmed before
display, while Rows' footer picture keeps rendered footer styling. Source: `michael-orientation.md`
§2 row 9.

#### Scenario: An OSC 52 sequence in a default label

- **WHEN** a provider's declaration carries an OSC 52 sequence in its `defaultLabel`, and its
  Instruments line draws
- **THEN** the label draws with spaces where the control characters were, and no escape reaches the
  terminal

#### Scenario: A newline in a row's spelling

- **WHEN** a row writes an instrument's name with a newline in it
- **THEN** Rows displays that spelling collapsed on one line in its detail card and outcome

#### Scenario: A rejection reason carrying a C1 sequence

- **WHEN** a rejected file's reason carries a C1 control sequence that `JSON.stringify` left raw
- **THEN** Rows draws it as spaces, and the reason stays free of raw control characters

#### Scenario: A refusal's part and the file's path

- **WHEN** a refusal's part or the file's path carries a control character, and Rows draws it
- **THEN** it draws with spaces where the control characters were, on one line

#### Scenario: A declaration's default format

- **WHEN** a provider's `defaultFormat` carries a control character, and its Instruments line draws
- **THEN** the format draws with spaces where the control characters were, and nothing is executed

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
variable with no hand-applied modifier, keeping its styling with no background or full reset so
resets reopen the selection and `inverse` swaps inside its span. Unregistered or valueless variables
draw empty without throwing. Source: `owner-rulings.md` R1.

#### Scenario: String and attribute examples

- **WHEN** the session holds live data and Modifiers draws
- **THEN** `capitalize`, `upper` and `lower` show the format language's output over a Jefferson
  variable, and `bold`, `dim`, `italic`, `underline`, `inverse` and `strikethrough` draw with their
  theme attributes

#### Scenario: Highlighting a styled example

- **WHEN** a line whose example carries an attribute or a foreground colour is highlighted
- **THEN** no example writes a background code or full reset, every reset inside the row reopens the
  selection after the `✦ ` marker (with pads reset under "A column's text clips in columns, and a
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

`Colours` MUST read the running theme each frame and list its foreground colour names minus
`format.ts`'s modifier names, in fixed code-unit order, holding no quoted colour list and reading no
theme file. Each line's name MUST draw in the row's name role and its example in that colour.
Source: `owner-rulings.md` R1, R2; `michael-orientation.md` §2 row 8.

#### Scenario: Foreground colours without modifier collisions

- **WHEN** Modifiers draws against a theme defining `accent` (foreground), `selectedBg`
  (background) and `dim` (foreground)
- **THEN** `Colours` lists `|accent` with `|accent` in the row's name role and its example drawn in
  `accent`, omits `selectedBg`, and omits `dim` (which stays once under `Text attributes`)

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

Each modifier and colour line MUST copy as `|<name>`, each visual line as `$bar(contextPercent)` or
`$timed(notice, 8)`, and the calculation line as its written `$calc(...)` text, ready to paste
regardless of which columns show, while the written column clips with `…` when short. Source:
`archive/2026-12-07-reference-look/owner-rulings.md` R2 items 4 and 9; `owner-rulings.md` R7.

#### Scenario: Copying a modifier

- **WHEN** the highlight is on `group` in Modifiers and the user presses `enter`
- **THEN** `|group` reaches the clipboard and the confirmation reads `✦ copied |group`

#### Scenario: Copying a theme colour

- **WHEN** the highlight is on `accent` under `Colours` and the user presses `c`
- **THEN** `|accent` reaches the clipboard and the confirmation reads `✦ copied |accent`

#### Scenario: Copying each visual

- **WHEN** the user presses `enter` on the bar line and then `c` on the timed line
- **THEN** `$bar(contextPercent)` and `$timed(notice, 8)` reach the clipboard in turn

#### Scenario: Copying when the written column clips

- **WHEN** the overlay renders at the width this change's design names where the written column
  clips, and the user presses `c` on the highlighted bar line
- **THEN** `$bar(contextPercent)` reaches the clipboard whole, while the written column draws it
  clipped with `…`

#### Scenario: Copying the calculation example

- **WHEN** the highlight is on the `Calculations` line in Modifiers and the user presses `enter` or
  `c`
- **THEN** its written `$calc(...)` text reaches the clipboard whole and the confirmation reads
  `✦ copied ` followed by that written text

### Requirement: Modifiers' columns and widths come from fixed facts

Modifiers MUST be one table with one quieter lowercase three-column header (`write`, `looks like`,
`meaning` — never `Shows` or `shows`), capped example column, empty `Colours` meanings, and widths
from fixed facts. `meaning` MUST wrap when narrow and drop first, `looks like` next, and `write`
last. Source: `owner-rulings.md` R1, R2; `michael-orientation.md` §2 rows 7, 14.

#### Scenario: One table's header

- **WHEN** Modifiers draws at monitor width
- **THEN** one lowercase column header (`write`, `looks like`, `meaning`) sits above the table, and
  no column is headed `Shows` or `shows`

#### Scenario: A live example that changes length

- **WHEN** a Jefferson variable's text grows or shrinks while Modifiers is open
- **THEN** no column appears or drops and every column keeps its width

#### Scenario: The width where the meaning column drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows Modifiers' `meaning` column
- **THEN** `meaning` shows and wider meanings wrap onto extra lines under it

#### Scenario: One column either side of the meaning threshold

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** `meaning` is gone below it and present above it, while `write` and `looks like` stay at
  both

#### Scenario: The width where the example column drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows Modifiers' `looks like` column
- **THEN** `looks like` shows and `meaning` is gone

#### Scenario: One column either side of the example threshold

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** `looks like` is gone below it and present above it, while `write` stays at both

### Requirement: Modifiers draws without a live sample

When the store holds no live sample, Modifiers MUST read no example, leave live examples empty, and
name only the example variables without unmodified values. Its six groups, copy texts, theme colour
names, timed description and meanings MUST draw as with a live sample. Source: `owner-rulings.md` R7;
`reference-overlay/spec.md`, "Modifiers is one page with six group headings".

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no live sample
- **THEN** Modifiers reads no example, leaves modifier and bar examples empty, names only the
  example variables without unmodified values, and draws its six groups, copy texts, theme colour
  names, timed description and meanings as with a live sample

### Requirement: The header frames the approved wordmark

The overlay's header MUST show the hand-drawn `jefferson` wordmark, 72 columns by 6 rows of half
blocks indented two columns, each column coloured along its gradient with the middle stop at 0.41.
The art MUST be the approved one, used as it is, and the header MUST show no version. Source:
`owner-rulings.md` R2, R3; `michael-orientation.md` §2 row 16.

#### Scenario: The header's art

- **WHEN** the overlay renders in a truecolor theme with room for the header band
- **THEN** the art appears below the top breathing band, every position matching the approved grid in
  character and colour, and no version appears anywhere in the overlay

#### Scenario: The art at the minimum whole-art width

- **WHEN** the overlay renders at 78 columns (72-column art, 2-column indent and 4-column frame)
- **THEN** the art is whole, and both frame edges are drawn on all six of its rows

#### Scenario: One column narrower

- **WHEN** the overlay renders at 77 columns
- **THEN** the art clips inside the frame, and both edges are still drawn

#### Scenario: The middle stop

- **WHEN** a column of the art is compared with the wordmark's gradient
- **THEN** its colour is the one the stops give it, with the magenta stop where the second `e`
  begins rather than halfway

### Requirement: The header band shows only when the rows can hold it

The header band (blank row, wordmark, blank row, tagline and blank row) MUST show only when the
usable rows hold it alongside every higher-ranked item under "The keys and the highlighted line stay
in view" and the section's body floor. When they cannot, the header band MUST be omitted whole.
Source: `owner-rulings.md` R2, R3; `michael-orientation.md` §2 row 13.

#### Scenario: At the header band's threshold

- **WHEN** the overlay renders at the smallest height that holds the header band and everything above
  it
- **THEN** the wordmark and tagline header band is drawn whole

#### Scenario: One row below it

- **WHEN** the overlay renders one row shorter than that
- **THEN** no row of the wordmark or tagline is drawn, and the hints and the highlighted item are

#### Scenario: A terminal with no height reported

- **WHEN** `terminal.rows` is undefined or 0
- **THEN** the overlay draws the hints, the highlighted item and the frame, and pi keeps running

### Requirement: The header gives the overlay room to breathe and shows its tagline

A blank band MUST sit above the wordmark, a blank row and the tagline
`✦ a cosmic star dragon's guide to your footer` (with a sand star) MUST sit below it, and blank
rows MUST separate the tagline, section pills, source tabs and table. Source: `owner-rulings.md`
R2 item 1.

#### Scenario: Breathing space around the header

- **WHEN** the overlay draws with the header band showing
- **THEN** blank rows appear above the wordmark, between the wordmark and tagline, between the
  tagline and section pills, and separating the section pills and any source tabs from what follows

#### Scenario: The tagline below the wordmark

- **WHEN** the overlay draws with the header band showing
- **THEN** `✦ a cosmic star dragon's guide to your footer` appears below the wordmark with a sand
  star

### Requirement: Source tabs show markers over an underline

Sections with sources MUST draw a two-row tab strip: `◆` on the open source and `◇` on others
beside `tab ⇥ for more`, over `━` in sand under the open label and `─` in faint across the rest.
On overflow, other labels MUST window around the open label with an overflow mark so the open label
and `tab ⇥ for more` stay visible, clipping the open label only if it alone exceeds the strip.
Source: `owner-rulings.md` R1, R2 item 3.

#### Scenario: Active and inactive source tabs

- **WHEN** Variables or Instruments draws with multiple sources
- **THEN** the open source carries `◆` over a sand `━` underline, the other sources carry `◇` over a
  faint `─` rule, and `tab ⇥ for more` trails the labels

#### Scenario: Tab strip omits on single-page sections

- **WHEN** Rows or Modifiers draws
- **THEN** no `◆`, `◇` or `tab ⇥ for more` tab strip appears

#### Scenario: Overflow keeps the active tab and cycling cue visible

- **WHEN** Variables draws four sources including an extension with a 45-character name at 78
  columns and the user cycles to the last source
- **THEN** the last source's `◆` label, its `━` underline and `tab ⇥ for more` stay visible inside
  the frame, with other labels windowed around it in unchanged cycling order

### Requirement: Group headings stand apart with a star and fading rule

A blank line MUST precede each group heading, drawn as `✦` and its title in the group's colour
followed by a horizontal rule across the row: the group's colour for the first 35%, faint to 70%,
and the tail colour to the end. An extension's declared group MUST draw in one of the eight group
colours chosen by a stable hash of its collapsed title. Source: `owner-rulings.md` R2 item 4;
`michael-orientation.md` §6.

#### Scenario: Blank spacer and fading rule

- **WHEN** Variables or Modifiers draws a titled group
- **THEN** a blank line precedes `✦ <Title>` and a horizontal rule fading from the group's colour
  (first 35%) through faint (to 70%) to the tail colour across the row

#### Scenario: An extension's declared group

- **WHEN** an extension declares a `group` on its variables across frames or alongside another tab
- **THEN** a blank line precedes `✦ <group>` with a fading rule whose colour comes from the same
  stable hash of its collapsed title regardless of group arrival order

### Requirement: Jefferson and Modifiers groups take their painting colours

Jefferson's eight groups MUST take sun (Model), sea (Context), teal (Messages), sand (Tokens, this
session), gold (Tokens, last turn), pink (Cost), magenta (Workspace) and purple (Status), applied
only to Jefferson's tab. Modifiers' six groups MUST take sun (String), sea (Text attributes), sand
(Number), teal (Calculations), magenta (Colours) and purple (Visuals). Source:
`archive/2026-12-07-reference-look/owner-rulings.md` R2 item 4; `owner-rulings.md` R7, R8.

#### Scenario: Variables group colours

- **WHEN** Variables draws Jefferson's tab on a truecolor theme
- **THEN** each of the eight headings draws in its assigned painting colour (R2 item 4 of
  `archive/2026-12-07-reference-look/owner-rulings.md`), and no extension group borrows Jefferson's
  colour by title match

#### Scenario: Modifiers group colours

- **WHEN** Modifiers draws on a truecolor theme
- **THEN** `String`, `Text attributes`, `Number`, `Calculations`, `Colours` and `Visuals` draw in
  sun, sea, sand, teal, magenta and purple (`owner-rulings.md` R7, R8) respectively

### Requirement: Table rows use the painting's palette roles

On dark themes, table rows MUST draw in the painting's roles (`owner-rulings.md` R2 item 5): names
bright, values and default formats sand, numbers and placed marks teal, meanings, forms and labels
lavender, and headers, unplaced marks and quieter text in the quieter or faint role. Format-language
examples MUST keep their own styling, while `Colours` names draw bright. Source:
`michael-orientation.md` §2 row 8.

#### Scenario: Variables row roles

- **WHEN** Variables draws on a dark truecolor theme
- **THEN** unhighlighted variable names render bright, forms lavender, `shows` values sand, `number`
  values teal, `meaning` text lavender, and headers quieter

#### Scenario: Instruments row roles

- **WHEN** Instruments draws on a dark truecolor theme
- **THEN** unhighlighted instrument names render bright, placed marks teal, unplaced marks faint,
  default labels lavender, and default formats sand

#### Scenario: Modifiers row roles

- **WHEN** Modifiers draws on a dark truecolor theme
- **THEN** unhighlighted names (including `Colours` names) render bright, `meaning` text lavender,
  headers quieter, and format-language examples keep their format-language styling

### Requirement: Light themes adapt row text while keeping the painting's furniture

On light themes (`theme.appearance`), readable text (rows, tabs, tagline words, hint labels, toast,
headers, caption, `row N`, card fields, `read from`) MUST use theme text tokens, fading tails and
inactive rules MUST use quiet border tokens, and selection MUST use theme selection background;
frame, wordmark, pills, badges, group headings, card border/pointer and `✦` MUST keep painting
colours. Dark themes MUST use the painting's palette. Source: `owner-rulings.md` R4 Q1 B.

#### Scenario: A light theme

- **WHEN** the overlay draws against a theme whose `appearance` is light
- **THEN** readable text uses theme text tokens, inactive tab rules and heading fade tails use quiet
  border tokens, and selection uses theme selection background, while the frame, wordmark, section
  pills, key badges, group headings, card border, pointer and `✦` stars keep painting colours

#### Scenario: A dark theme

- **WHEN** the overlay draws against a theme whose `appearance` is dark
- **THEN** both the furniture and the table rows draw in the painting's palette

### Requirement: The highlighted item carries the star cursor

In tables, the highlighted item MUST carry a pink `✦ ` marker, pink name and plum selection band
(`owner-rulings.md` R2 item 7) across all its wrapped lines on dark themes (and `✦ ` plus theme
selection styling on light themes). Each section opens on its first item, tab changes reset to the
first, missing items fall back to the first, and unique per-tab IDs keep duplicate names distinct.
Source: `owner-rulings.md` R2, R4, R9.

#### Scenario: The marker

- **WHEN** a table item is highlighted, in any colour mode
- **THEN** it carries the `✦ ` marker, and on a dark theme the plum selection band covers every
  wrapped row of that item while on a light theme it uses the theme's selection styling

#### Scenario: A tab change

- **WHEN** the user changes tabs
- **THEN** the new tab's first selectable item is highlighted

#### Scenario: The highlighted item disappears

- **WHEN** the item the highlight is held by is no longer drawn
- **THEN** the first selectable item is highlighted

#### Scenario: One name placed twice

- **WHEN** a row places one instrument twice and Rows draws that row
- **THEN** `j` moves from the first placement to the second, underlining each in the picture and
  pointing the `✦` and detail card to it in turn

### Requirement: Enter or c copies the highlighted item's name

`enter` or `c` MUST copy the highlighted item's name as written (`$name`, `$name|form`, or each
section's copy text). A copy MUST be confirmed by `✦ copied <name>` (teal star, star-coloured text,
collapsed) until the next key with no timer; a clipboard refusal MUST draw in that row in error
colour without a star until the next key. Source: `owner-rulings.md` R2 item 9, R9;
`michael-orientation.md` §2 row 3.

#### Scenario: Copying a variable

- **WHEN** the highlight is on `$taiknr.contextTokens` and the user presses `enter`
- **THEN** that name reaches the clipboard, and `✦ copied $taiknr.contextTokens` shows until the
  next key

#### Scenario: Copying a form

- **WHEN** the highlight is on `$path|relative` and the user presses `c`
- **THEN** `$path|relative` reaches the clipboard, the `|` included

#### Scenario: Copying an instrument

- **WHEN** the highlight is on taiknr's `recallRunning` line in Instruments and the user presses
  `enter`
- **THEN** `taiknr.recallRunning` reaches the clipboard

#### Scenario: Copying an instrument Jefferson ships

- **WHEN** the highlight is on the `model` line in Jefferson's Instruments tab and the user presses
  `enter`
- **THEN** `model` reaches the clipboard, because a shipped instrument is placed by its bare name

#### Scenario: Copying an instrument the file defines

- **WHEN** the highlight is on the `pomodoro` line in the file's own Instruments tab and the user
  presses `c`
- **THEN** `pomodoro` reaches the clipboard, because a definition is placed by its bare key

#### Scenario: Copying a placement of Rows

- **WHEN** the highlight is on the placement for an instrument its row wrote as `pomodoro` and the
  user presses `c`
- **THEN** `pomodoro` reaches the clipboard, in that spelling

#### Scenario: Copying a placement of the default row

- **WHEN** no configuration file exists, the highlight is on a placement under `row 1`, and the user
  presses `c`
- **THEN** `blank` reaches the clipboard, because the default row's placements are written `blank`

#### Scenario: A copy that settles with no key after it

- **WHEN** the user presses `enter`, and the copy settles while no other key is pressed and no value
  changes
- **THEN** the confirmation shows without another key

#### Scenario: Any key clears the confirmation

- **WHEN** a confirmation is showing and the user presses any key
- **THEN** the confirmation is gone

#### Scenario: Copying a name that carries a control character

- **WHEN** the highlighted item's name carries a control character and the user presses `c`
- **THEN** the clipboard holds the name as written, and the toast draws `✦ copied ` followed by that
  name collapsed

#### Scenario: A refused copy draws in the toast row

- **WHEN** the clipboard refuses a copy
- **THEN** the refusal message draws in the toast row in the theme's error colour without a star
  until the next key

### Requirement: Rows shows the footer picture and walks its placements

Rows MUST be one page with no tabs (`tab` and `shift+tab` do nothing), showing
`this is your footer, just as it sits under the editor` above a framed footer picture labelled
`row 1`…`row N` (with any `rowGap` as unlabelled blank lines). The highlight MUST walk every placed
instrument in row and written order; the default row shows `row 1` with ten `blank` placements.
Source: `owner-rulings.md` R2 item 8; `michael-orientation.md` §2 row 10.

#### Scenario: Rows' page

- **WHEN** the file places `branch` and `spacer` in its first row and `context` in its second
- **THEN** Rows draws the caption above the framed footer picture with `row 1` holding `branch` and
  `spacer` in order and `row 2` holding `context`, and `j` walks through all three in order

#### Scenario: The tab keys in Rows

- **WHEN** Rows is in view and the user presses `tab`, and then `shift+tab`
- **THEN** nothing changes, because Rows is one page

#### Scenario: The name the row wrote

- **WHEN** a row places a shipped instrument by a spelling of its own
- **THEN** its detail card carries that spelling, which is the text copied when highlighted

#### Scenario: The default row's placements

- **WHEN** no configuration file exists
- **THEN** Rows draws `row 1` with ten `blank` placements, each reachable by highlight, told apart by
  where the underline sits, and each saying Jefferson ships it

### Requirement: Rows draws each placed instrument live in the footer picture

Rows' footer picture MUST lay out each row at frame-allowed width like the footer, keeping live
styling and leaving the footer unchanged (reading without expiry under "The overlay leaves the
store's readings alone"). Fallbacks draw `blank`'s placeholder; contained draws leave slots
empty. With no live sample, the picture asks no instrument, so its rows draw empty and no
provider function runs. Source: `owner-rulings.md` R2 item 8; part 1's R13;
`michael-orientation.md` §2 row 9.

#### Scenario: An instrument that draws in colour

- **WHEN** a row places an instrument whose style and format write colours
- **THEN** the footer picture in Rows renders that instrument with its own styling, read without
  expiring the store

#### Scenario: An instrument that draws a bar

- **WHEN** a row places an instrument whose format draws `$bar(...)` and text after it
- **THEN** the footer picture in Rows draws the styled bar and the text after it laid out within the
  row

#### Scenario: Slots clip at a narrow picture width

- **WHEN** the picture lays out at a narrow frame-allowed width
- **THEN** each instrument clips inside its own slot and the row stays one line inside the picture

#### Scenario: The footer's own output stays identical

- **WHEN** Rows draws at widths 78, 100 and 140
- **THEN** the footer's own rendered output before and after Rows draws is unchanged, and an unpicked
  picture row stripped of its label and frame matches the footer rendered at the same width

#### Scenario: A placement drawn with the blank instrument

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** the footer picture shows the blank instrument's placeholder and its detail card shows the
  outcome's words

#### Scenario: An instrument that draws nothing

- **WHEN** a row places `spacer`
- **THEN** the footer picture shows its empty gap and its detail card says Jefferson ships it

#### Scenario: No live sample

- **WHEN** the footer is released and a row places an instrument naming a provider's variable
- **THEN** the picture's rows draw empty, no provider function is called, and no warning is
  recorded

### Requirement: Rows points to the picked instrument with a detail card

Picking a placement MUST underline its drawn text on the band (reopening across resets,
underline-off and background-off) and drop `✦` from its middle—or `row N` with no drawn columns—to
a coloured card naming it, `from`, `where` (row and side) and `format` (or why undrawn), wrapping
fields to the design's cap ending in `…`. Source: `owner-rulings.md` R2 item 8;
`michael-orientation.md` §6.

#### Scenario: Underlined placement and pointer to card

- **WHEN** a drawn placement is highlighted in Rows
- **THEN** its drawn text is underlined on the band and a `✦` pointer drops from its middle to a
  bordered card in that instrument's colour showing its name, `from`, `where` and `format`

#### Scenario: Band and underline reopen inside styled placements

- **WHEN** a picked placement uses `|underline` or sets a `bg` style
- **THEN** the selection band and underline reopen after internal resets, underline-off and
  background-off closes across the rest of its drawn span (an instrument's own `bg` open covers its
  text until its close)

#### Scenario: Long card values wrap inside the card

- **WHEN** a placement's `from` or `format` is wider than the card's interior
- **THEN** the text wraps inside the card up to the design's row cap (ending in `…`) without
  breaking the card or overlay frame

#### Scenario: A placement past the tenth

- **WHEN** the highlight moves to a placement past its row's tenth
- **THEN** nothing is underlined in the picture, the `✦` pointer drops from its `row N` label, and
  the card marks it as not drawn with no format

#### Scenario: An empty draw such as spacer

- **WHEN** the highlight moves to `spacer` or an instrument whose draw is empty
- **THEN** nothing is underlined in the picture, the `✦` pointer drops from its `row N` label, and
  the card gives its `from`, `where` and `format`

#### Scenario: An instrument squeezed to zero columns

- **WHEN** a few-column instrument sits beside an instrument far wider than the row so the host
  allocates it zero columns
- **THEN** nothing is underlined in the picture, the `✦` pointer drops from its `row N` label, and
  the card says why it is not drawn

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** nothing is underlined in the picture, and every placement's `✦` pointer drops from its
  `row N` label, `blank`'s included

#### Scenario: A centre-aligned placement

- **WHEN** a row places an instrument with `align: "center"` and it is highlighted
- **THEN** its detail card's `where` names the row and the design's centre wording

### Requirement: Rows keeps the picked unit together and windows tall pictures

Rows' unit (picked row, pointer, bounded card and source statement) MUST fit Rows' body floor so the
header band drops first; tall pictures window around the picked row inside edges with caption via
`j` or `k`. Below Rows' floor, the picture's other rows drop first, then caption, then edges,
pointer and blank row as one block; the picked picture row, card and statement cut from the bottom,
and the picked picture row never is. Source: `owner-rulings.md` R1, R2 item 8; part 2's R1.

#### Scenario: At Rows' floor

- **WHEN** the overlay renders at Rows' body floor
- **THEN** the header band omits while the caption, windowed picture holding the picked row, pointer,
  card and source statement stay visible inside the frame

#### Scenario: Rejected file with picked placement in row 1

- **WHEN** a rejected six-row footer highlights a placement in `row 1` at Rows' floor
- **THEN** the picture windows `row 1` near its top while the pointer, detail card and rejected
  file's reason beneath the card remain visible

#### Scenario: Below Rows' floor

- **WHEN** Rows' body holds too few rows for the caption, the picture's edges, the pointer, the card
  and the source statement together
- **THEN** they give way in that order, and the picked picture row is always drawn

### Requirement: A Rows placement carries the format in force

In Rows, the detail card for a placement the footer draws MUST carry the format of the state in
force on the frame's sample as written, else the declaration's default; with no live sample or a
contained draw, the top level's. A placement drawn with `blank` in its place or past the tenth MUST
carry no format. Source: `owner-rulings.md` R1, R2 item 8.

#### Scenario: A threshold's format in force

- **WHEN** a threshold puts a format in force on the sample and that placement is highlighted in Rows
- **THEN** its detail card carries that format

#### Scenario: A flag's active text in force

- **WHEN** the file writes `active` and `inactive` for an instrument whose flag is reported true
- **THEN** its detail card carries the `active` text

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** each drawn placement's detail card carries the top level's format

#### Scenario: A placement the footer does not draw

- **WHEN** a row names an instrument nothing provides or defines, or writes an eleventh
- **THEN** its detail card carries no format, because the footer draws the blank instrument there or
  draws no instrument at all

### Requirement: Key hints appear as key badges

When no copy toast or refusal is showing, key hints MUST draw as sand key badges on dark pills in
order: `j k` move, `⏎` copy, `⇥` sources (only in sections with sources), and `esc` close. Source:
`owner-rulings.md` R2 item 9; `michael-orientation.md` §2 row 2.

#### Scenario: Key badges with sources

- **WHEN** Variables or Instruments draws with no toast or refusal showing
- **THEN** the hints row shows `j k` move, `⏎` copy, `⇥` sources, and `esc` close as sand key
  badges on dark pills in that order

#### Scenario: Key badges without sources

- **WHEN** Rows or Modifiers draws with no toast or refusal showing
- **THEN** the hints row shows `j k` move, `⏎` copy, and `esc` close as sand key badges on dark
  pills, omitting `⇥` sources

### Requirement: Modifiers is one page with six group headings

Modifiers MUST be one page with no tabs (`tab` and `shift+tab` do nothing) and six group headings
in order: `String`, `Text attributes`, `Number`, `Calculations`, `Colours` and `Visuals`. Inside its
body, it MUST name once each modifier and colour group's Jefferson variable and unmodified live
text, or only the variables with no sample. Source: `owner-rulings.md` R7, R8.

#### Scenario: Six groups in order

- **WHEN** the user presses `m`
- **THEN** Modifiers draws one table with heading lines `String`, `Text attributes`, `Number`,
  `Calculations`, `Colours` and `Visuals` in that order, with the first selectable line highlighted

#### Scenario: The tab keys in Modifiers

- **WHEN** Modifiers is in view and the user presses `tab`, and then `shift+tab`
- **THEN** nothing changes, because Modifiers is one page

#### Scenario: Headings are skipped

- **WHEN** the highlight moves past the last line under `String` under "Arrows or j and k move the
  highlight"
- **THEN** the heading line `Text attributes` and its spacer sit between them and are skipped, and
  `String`, `Number`, `Calculations`, `Colours` and `Visuals` are skipped the same way

#### Scenario: Statement names the example variables

- **WHEN** the session holds live data and Modifiers draws
- **THEN** Modifiers names once inside its body the Jefferson variable each modifier and colour
  group reads and its unmodified live text

### Requirement: Calculations shows one live example

`Calculations` MUST show one valid `$calc(...)` example whose `looks like` column draws the live
sample's calculated value through the format language and whose written form does not widen
Modifiers' `write` column beyond existing lines. With no live sample or an unknown operand,
`looks like` draws empty without throwing. Source: `owner-rulings.md` R7;
`archive/2026-12-07-reference-look/owner-rulings.md` R2 item 6.

#### Scenario: A live calculation example

- **WHEN** the session holds live data for the example's operands and Modifiers draws
- **THEN** `Calculations` shows one line with its `$calc(...)` expression and the calculated value
  rendered through the format language

#### Scenario: The example parses

- **WHEN** the `Calculations` line's written text is passed to the format parser
- **THEN** it parses with no error

#### Scenario: No live sample or unknown operands

- **WHEN** the footer is released or an operand of the calculation is unknown
- **THEN** the `Calculations` line draws its written text and meaning with an empty `looks like`
  column and does not throw
