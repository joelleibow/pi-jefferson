# Spec Delta

## Purpose

State what the `/jefferson` reference shows as an overlay and how a user moves through it, copies
from it and closes it, so the reference is read in place instead of scrolling away in the
transcript.

## ADDED Requirements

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

### Requirement: The header shows the approved wordmark

The overlay's header MUST show the hand-drawn `jefferson` wordmark, 72 columns by 6 rows of half
blocks, each column coloured along the wordmark's gradient with its middle stop at 0.41. The art
MUST be the approved one, used as it is, and the header MUST show no version. Source:
`owner-rulings.md` R3; `michael-orientation.md` §5 point 6, trap 15.

#### Scenario: The header's art

- **WHEN** the overlay renders in a truecolor theme
- **THEN** the art appears at the top left, every cell matching the approved grid in character and
  colour, and no version appears anywhere in the overlay

#### Scenario: The art at 76 columns

- **WHEN** the overlay renders at 76 columns
- **THEN** the art is whole, and both frame edges are drawn on all six of its rows

#### Scenario: One column narrower

- **WHEN** the overlay renders at 75 columns
- **THEN** the art clips inside the frame, and both edges are still drawn

#### Scenario: The middle stop

- **WHEN** a column of the art is compared with the wordmark's gradient
- **THEN** its colour is the one the stops give it, with the magenta stop where the second `e`
  begins rather than halfway

### Requirement: The frame and the art follow the running theme

The frame's and the art's colours MUST be drawn through the running theme's style, so a terminal
without 24-bit colour renders the mode pi chose rather than raw 24-bit codes. Source:
`research-chidi.md` §7; `michael-orientation.md` §5 point 6.

#### Scenario: A terminal in 256 colours

- **WHEN** the theme's colour mode is 256 colours and the overlay renders
- **THEN** the frame and the art render in the codes that mode gives, and no 24-bit colour code
  appears

### Requirement: A section is chosen by a letter key

The overlay MUST hold its sections, each chosen by a letter key, and MUST open on Variables under
`v`. A letter no section takes MUST do nothing. Source: `owner-rulings.md` R5, R17; rulings, the
sections.

#### Scenario: Opening on Variables

- **WHEN** the overlay opens
- **THEN** the Variables table is in view, and the keys it offers include the one that closes the
  overlay and `v`

#### Scenario: A letter no section takes

- **WHEN** the overlay is open and the user presses a letter no section takes
- **THEN** nothing changes

### Requirement: Each tab is one table with one column header

Each source tab in Variables MUST be one table: its column header appears once at the top, naming
the columns the render width shows: `Variable`, `Shows`, `Number` and `Meaning` when all four fit,
group heading lines sit inside the table, and each variable gets one line. Source:
`owner-rulings.md` R6; `michael-orientation.md` §5 point 14.

#### Scenario: One table's shape

- **WHEN** the Variables section draws a source's tab at a render width that shows all four columns
- **THEN** the four column names appear once above the table, each group's heading appears as a line
  inside it, and every variable has one line

### Requirement: The columns and their widths come from fixed facts

Which columns show, and each column's width, MUST depend only on the overlay's render width and the
tab's fixed facts — its names, forms, meanings and column headers — never on a value the frame
sampled. `Meaning` MUST drop first, `Shows` next, `Number` after it, and `Variable` last. Source: `owner-rulings.md`
R6, R9; rulings, the column plan.

#### Scenario: A value that changes length

- **WHEN** a value's text grows or shrinks by one column while the overlay is open
- **THEN** the columns that show and every column's width are unchanged

#### Scenario: The width where Meaning drops

- **WHEN** the overlay renders at the width this change's design names as the narrowest that still
  shows `Meaning`
- **THEN** `Meaning` shows

#### Scenario: One column either side of it

- **WHEN** the overlay renders one column narrower and one column wider than that width
- **THEN** `Meaning` is gone below it and present above it, and `Variable`, `Shows` and `Number` stay
  at both

### Requirement: A column's text clips in columns, and a pad carries a reset

A column's text MUST be clipped inside the width the plan gives it, measured in terminal columns
rather than characters, and a pad that follows styled text MUST be preceded by a reset. `Variable`
MUST NOT be clipped while the overlay's width holds its longest name. Source: `owner-rulings.md` R9;
`AGENTS.md`, "A pad needs a reset" and "Measure columns, never characters".

#### Scenario: A wide glyph at the clip boundary

- **WHEN** a `Meaning` is clipped where a wide character straddles the cut
- **THEN** the pad is computed from the clipped text's own width, and the column still occupies the
  width the plan gave it

#### Scenario: A pad after styled text

- **WHEN** a column's text ends in an open style and a pad follows it
- **THEN** a reset precedes the pad, and the pad carries none of that style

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

The source list MUST be read from the registry on every frame, the same read the values use. The
selected tab MUST be held by its source's name, never by its position, and MUST fall back to
Jefferson's tab when that source disappears. Jefferson MUST be found by its own extension name.
Source: `owner-rulings.md` R13; rulings, tabs and the highlight.

#### Scenario: An extension registers while the overlay is open

- **WHEN** an extension publishes a variable while the overlay is open
- **THEN** its tab appears on the next frame

#### Scenario: The selected extension disappears

- **WHEN** the selected extension's variables are cleared while its tab is in view
- **THEN** Jefferson's tab is shown, and the overlay draws

### Requirement: An extension's tab lists only what it published

An extension's tab MUST list only the variables that extension's registration published this
session, labelled with the extension's registered name and opened by one sentence saying they come
from that extension and are written `$<name>.<variable>`. The sentence MUST say how a name is
written before where it comes from, so a clipped sentence keeps `$<name>.<variable>`. Every name
MUST be written in full, and Jefferson MUST infer no group and no meaning. Source:
`owner-rulings.md` R7, R8.

#### Scenario: An extension that published one variable

- **WHEN** taiknr registered the variable `contextTokens`, reported `125000`, and the user opens
  taiknr's tab
- **THEN** the tab is labelled `taiknr`, opens with the sentence naming it, and lists
  `$taiknr.contextTokens` with `125000` beside it

#### Scenario: The sentence at the narrowest whole-art render

- **WHEN** taiknr's tab is drawn at a render width of 76
- **THEN** its sentence shows whole on one line, `$taiknr.<variable>` included

#### Scenario: A long extension name

- **WHEN** an extension whose name is 45 characters long has its tab drawn at a render width of 76
- **THEN** `$<name>.<variable>` shows whole, and only the rest of the sentence clips

#### Scenario: Jefferson's own tab

- **WHEN** the overlay opens
- **THEN** Jefferson's tab is labelled `Jefferson`

#### Scenario: An extension that published no group and no meaning

- **WHEN** an extension's variables carry neither a group nor a meaning
- **THEN** its tab lists them in registration order under no heading, with a blank `Meaning`

#### Scenario: An extension that never registered

- **WHEN** an extension is installed but published no variable this session
- **THEN** no tab names it and none of its names is listed

### Requirement: A group and a meaning are drawn as plain, single-line text

A `group` or `meaning` a provider declares MUST be drawn on one line, its control characters
collapsed to spaces and its edges trimmed, so no escape sequence reaches the terminal. An empty or
whitespace-only value MUST count as absent. Source: `owner-rulings.md` R7, R8; rulings, provider
text.

#### Scenario: A meaning carrying a newline

- **WHEN** a provider declares the meaning `saved` then a newline then `$99 left`
- **THEN** its `Meaning` reads `saved $99 left` on one line

#### Scenario: A group carrying an escape sequence

- **WHEN** a provider declares a group carrying an OSC 52 sequence and a bell
- **THEN** the heading reads the same line with spaces where the control characters were, and no
  escape reaches the terminal

#### Scenario: An empty group

- **WHEN** a provider declares `group: ""` or a group of spaces only
- **THEN** that variable is listed under no heading

#### Scenario: A meaning wider than its column

- **WHEN** a meaning is wider than the `Meaning` column and a wide character sits in it
- **THEN** it clips inside the column, and the table keeps one line for that variable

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

The `Number` column MUST show the number a number modifier receives for that variable, never the
text the variable hands out, and MUST show nothing for a Boolean, `null`, `undefined`, a non-finite
value or a composed variable. A form's line MUST show its variable's number. Source:
`owner-rulings.md` R6; `2026-12-01-number-modifiers` R4, R13; rulings, the Number column.

#### Scenario: A variable that carries a number

- **WHEN** a variable hands out the text for 117986 and carries that count as its number
- **THEN** its `Shows` line shows the text, and its `Number` column shows the number a modifier after
  it receives

#### Scenario: A Boolean

- **WHEN** taiknr's boolean flag `recallRunning` is reported true
- **THEN** its `Number` column is blank, because a Boolean is not a number

#### Scenario: A composed variable

- **WHEN** a variable composes its text and carries no number
- **THEN** its `Number` column is blank

#### Scenario: A variable that carries no number

- **WHEN** a variable holds text and no number
- **THEN** its `Number` column is blank, and no placeholder appears

### Requirement: The Number column writes an integer as it is and rounds any other number

An integer MUST be written as it is. Any other number MUST be rounded for display without `Intl`,
so no binary-float tail ever shows and a large non-integer never becomes a different integer. A
written number wider than its column MUST clip inside it, like any text. Source: rulings, the Number
column; `AGENTS.md`, CI on Node 22 and Node 26.

#### Scenario: A sum of tenths

- **WHEN** a variable's number is 0.1 plus 0.2
- **THEN** the `Number` column reads `0.3`

#### Scenario: A tiny cost

- **WHEN** a variable's number is 0.000012
- **THEN** the `Number` column keeps its significant digits

#### Scenario: A large non-integer

- **WHEN** a variable's number is 1312456.5
- **THEN** the `Number` column does not read `1312460`

#### Scenario: A number wider than its column

- **WHEN** a variable's number is 123456789012345
- **THEN** the `Number` column clips it inside its width, and every column keeps its width

#### Scenario: A negative fraction

- **WHEN** a variable's number is -0.5
- **THEN** the `Number` column reads `-0.5`

### Requirement: Arrows or j and k move the highlight

A highlight MUST move from line to line with the arrow keys or `j` and `k`, skipping heading lines
and including each form's line in the order it appears, wrapping at both ends. `j` and `k` MUST move
as the down and up arrows do, and an uppercase letter MUST do nothing. Source: `owner-rulings.md`
R9; rulings, tabs and the highlight.

#### Scenario: Moving past a heading

- **WHEN** the highlight is on the last variable under a heading and the user presses `j`
- **THEN** the next variable is highlighted, and the heading between them is skipped

#### Scenario: Moving back

- **WHEN** the user presses `k` or the up arrow after moving down
- **THEN** the highlight returns to the line it came from, still skipping heading lines

#### Scenario: k on the first line

- **WHEN** the highlight is on the first selectable line and the user presses `k`
- **THEN** the last selectable line is highlighted, because the highlight wraps

#### Scenario: j on the last line

- **WHEN** the highlight is on the last selectable line and the user presses `j`
- **THEN** the first selectable line is highlighted

#### Scenario: An uppercase letter

- **WHEN** the user presses `J`, `V` or `C`
- **THEN** nothing changes, because the overlay matches the lowercase keys alone

### Requirement: The highlighted line is marked as pi's select list marks its own

The highlighted line MUST carry a `→ ` marker and the theme's selection style. The overlay MUST open
with the first selectable line of Jefferson's tab highlighted, and a tab change MUST move the
highlight to that tab's first selectable line. A highlight whose line disappears MUST fall back to
the first. Source: `owner-rulings.md` R9; rulings, tabs and the highlight.

#### Scenario: The marker

- **WHEN** a line is highlighted, in any colour mode
- **THEN** it carries the `→ ` marker and the theme's selection style

#### Scenario: A tab change

- **WHEN** the user changes tabs
- **THEN** the new tab's first selectable line is highlighted

#### Scenario: The highlighted line disappears

- **WHEN** the line the highlight is held by is no longer drawn
- **THEN** the first selectable line is highlighted

### Requirement: Enter or c copies the highlighted line's name

`enter` or `c` MUST copy the highlighted line's name as written: a variable's line copies `$name`,
and a form's line copies `$name|form` with its `|`. A copy MUST be confirmed by a message naming the
text it copied, which lasts until the next key. Source: `owner-rulings.md` R9, R11;
`michael-orientation.md` §5 point 12.

#### Scenario: Copying a variable

- **WHEN** the highlight is on `$taiknr.contextTokens` and the user presses `enter`
- **THEN** that name reaches the clipboard, and a message naming it shows until the next key

#### Scenario: Copying a form

- **WHEN** the highlight is on `$path|relative` and the user presses `c`
- **THEN** `$path|relative` reaches the clipboard, the `|` included

#### Scenario: A copy that settles with no key after it

- **WHEN** the user presses `enter`, and the copy settles while no other key is pressed and no value
  changes
- **THEN** the confirmation shows without another key

#### Scenario: Any key clears the confirmation

- **WHEN** a confirmation is showing and the user presses any key
- **THEN** the confirmation is gone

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

A value the tables show MUST update while the overlay is open, without a key press: each frame MUST
read the store's latest sample, and every row MUST read that one sample. A frame pi draws for any
reason MUST redraw the overlay, and every push already requests one. Source: `owner-rulings.md` R13;
rulings, what causes a frame; `footer-setup.ts:30`.

#### Scenario: A report while the overlay is open

- **WHEN** a provider reports a new value while the overlay is open and no key is pressed
- **THEN** the next frame shows it

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** the overlay keeps drawing its frame and tables with every value unknown, and pi keeps
  running

### Requirement: The overlay leaves the store's readings alone

The overlay MUST keep no cache of drawn lines, MUST start no timer or subscription of its own, and
MUST NOT expire or commit the footer's readings. It MUST NOT be handed the store: its values arrive
through a content function built over one sample and the registry. Source: `owner-rulings.md` R13;
rulings, the store's readings.

#### Scenario: The footer's timed piece

- **WHEN** a footer row holds a timed piece whose time elapses while the overlay is open
- **THEN** the piece hides in the footer as it would with no overlay, because the overlay leaves the
  store's readings alone

### Requirement: A provider's variable is contained inside the reference

The content builder MUST read each provider variable inside one containment per variable — its text,
each form, its number, a composed variable's select and values — so an escape from provider code
MUST record that variable's own fault and leave every other line drawing. Source: rulings, a
provider's throw; `instrument-registration`, "The boundary follows the variable".

#### Scenario: A then getter that throws

- **WHEN** a provider's variable hands out a result whose `then` getter throws
- **THEN** pi keeps running, that line is unknown, every other line draws, and exactly one warning
  names the extension and the variable

### Requirement: The keys and the highlighted line stay in view

The overlay MUST budget its own lines from the rows pi lets it occupy (the terminal's rows less the
overlay's top and bottom margins), read once per render, and MUST NOT be cut from the bottom. The
key hints and the highlighted line MUST be budgeted first, then the frame edges, the tab strip, the
extension sentence and the column header, then the table body; the body MUST hold the design's row
floor until the wordmark draws. Source: `owner-rulings.md` R9; rulings, the height budget.

#### Scenario: The table is taller than the terminal

- **WHEN** the table is taller than the terminal
- **THEN** every line the overlay draws is on screen, its bottom edge included

#### Scenario: A short terminal

- **WHEN** the overlay renders in a terminal shorter than its table, but at least the smallest framed
  height this change's design names
- **THEN** the key hints stay visible and the highlight stays in view, and the table scrolls to keep
  them

#### Scenario: Moving below the last visible line

- **WHEN** the highlight moves past the last line on screen
- **THEN** the table scrolls so the highlighted line is shown, with the key hints still visible

#### Scenario: Below the smallest height

- **WHEN** the overlay renders below the smallest height that holds the key hints, the highlighted
  line and the frame
- **THEN** the hints and the highlighted line still come first, and what else draws is what this
  change's design states

### Requirement: The wordmark shows only when the rows can hold it

The wordmark MUST show only when the rows can hold it as well as the key hints, the highlighted
line, the frame, the tab strip, the extension sentence, the column header and the body's floor this
change's design names. When they cannot, it MUST be left out whole, never clipped row by row.
Source: `owner-rulings.md` R3, R4, R9; rulings, the height budget.

#### Scenario: At the art's threshold

- **WHEN** the overlay renders at the smallest height that holds the art and everything above it
- **THEN** the art is drawn whole

#### Scenario: One row below it

- **WHEN** the overlay renders one row shorter than that
- **THEN** no row of the art is drawn, and the hints and the highlighted line are

#### Scenario: A terminal with no height reported

- **WHEN** `terminal.rows` is undefined or 0
- **THEN** the overlay draws the hints, the highlighted line and the frame, and pi keeps running
