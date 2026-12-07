# Spec Delta

## MODIFIED Requirements

### Requirement: A section is chosen by a letter key

The overlay MUST hold its sections, each chosen by a letter key, and MUST open on Variables under
`v`: Instruments under `i` and Rows under `r`. A letter no section and no other key takes MUST do
nothing, and pressing the letter of the section already open MUST change nothing. The key hints MUST
name the keys the open section offers, and no section's letter MUST appear among them. Source:
`owner-rulings.md` R3, R5; `michael-orientation.md` §5 settled 1 and 11, open 7.

#### Scenario: Opening on Variables

- **WHEN** the overlay opens
- **THEN** the Variables table is in view, the menu bar marks `v variables` as the open section, and
  the hints name the key that closes the overlay and no section's letter

#### Scenario: Each section's own letter

- **WHEN** the user presses `i`, and then `r`
- **THEN** Instruments is in view with its own table, and then Rows, and the section that was open
  is no longer drawn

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

### Requirement: The highlighted line is marked as pi's select list marks its own

The highlighted line MUST carry a `→ ` marker and the theme's selection style. The overlay MUST open
with the first selectable line of Jefferson's tab highlighted, and a tab change MUST move the
highlight to that tab's first selectable line. The highlight MUST be held by an identity unique
within its tab, so two lines carrying one name are each reachable, and MUST fall back to the first
line when that identity is gone. Source: `owner-rulings.md` R9; `michael-orientation.md` trap 4.

#### Scenario: The marker

- **WHEN** a line is highlighted, in any colour mode
- **THEN** it carries the `→ ` marker and the theme's selection style

#### Scenario: A tab change

- **WHEN** the user changes tabs
- **THEN** the new tab's first selectable line is highlighted

#### Scenario: The highlighted line disappears

- **WHEN** the line the highlight is held by is no longer drawn
- **THEN** the first selectable line is highlighted

#### Scenario: One name placed twice

- **WHEN** a row places one instrument twice and Rows draws that row
- **THEN** `j` moves from the first of those lines to the second, and each carries the `→ ` marker
  in turn

### Requirement: Enter or c copies the highlighted line's name

`enter` or `c` MUST copy the highlighted line's name as written: a variable's line copies `$name`,
and a form's line copies `$name|form` with its `|`. A line of another section MUST copy the text that
section's requirement names. A copy MUST be confirmed by a message naming the text it copied, which
lasts until the next key and draws that text collapsed. Source: `owner-rulings.md` R9;
`michael-orientation.md` §5 point 5; `michael-council-rulings.md` ruling 6.

#### Scenario: Copying a variable

- **WHEN** the highlight is on `$taiknr.contextTokens` and the user presses `enter`
- **THEN** that name reaches the clipboard, and a message naming it shows until the next key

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

#### Scenario: Copying a line of Rows

- **WHEN** the highlight is on the line for an instrument its row wrote as `pomodoro` and the user
  presses `c`
- **THEN** `pomodoro` reaches the clipboard, in that spelling

#### Scenario: Copying a line of the default row

- **WHEN** no configuration file exists, the highlight is on a line under `Row 1`, and the user
  presses `c`
- **THEN** `blank` reaches the clipboard, because the default row's lines are written `blank`

#### Scenario: A copy that settles with no key after it

- **WHEN** the user presses `enter`, and the copy settles while no other key is pressed and no value
  changes
- **THEN** the confirmation shows without another key

#### Scenario: Any key clears the confirmation

- **WHEN** a confirmation is showing and the user presses any key
- **THEN** the confirmation is gone

#### Scenario: Copying a name that carries a control character

- **WHEN** the highlighted line's name carries a control character and the user presses `c`
- **THEN** the clipboard holds the name as written, and the confirmation draws it collapsed

### Requirement: The overlay leaves the store's readings alone

The overlay MUST keep no cache of drawn lines, MUST start no timer or subscription of its own, and
MUST NOT expire or commit the footer's readings. What Rows shows of a placed instrument MUST be read
on the bound instrument with no expiry. The overlay MUST NOT be handed the store: its values arrive
through a content function built over one sample, the registry and the read that installed the
footer. Source: `owner-rulings.md` R13; `michael-orientation.md` traps 1 and 18.

#### Scenario: The footer's timed piece

- **WHEN** a footer row holds a timed piece whose time elapses while the overlay is open
- **THEN** the piece hides in the footer as it would with no overlay, because the overlay leaves the
  store's readings alone

#### Scenario: A timed piece Rows shows

- **WHEN** a row places an instrument whose timed piece is showing, and the user opens Rows
- **THEN** building Rows hands the store no instant to expire, because Rows never asks an instrument
  to render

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

### Requirement: The columns and their widths come from fixed facts

Which columns show, and each column's width, MUST depend only on the overlay's render width and that
tab's fixed facts — its names as its lines show them, a form's indent included, and its column
headers — never on a value the frame sampled or a state that changes while the overlay is open.
Variables MUST keep its four columns, and `Meaning` MUST drop first, `Shows` next, `Number` after it
and `Variable` last. Source: `owner-rulings.md` R6, R9; rulings, the column plan.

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

### Requirement: The keys and the highlighted line stay in view

The overlay MUST budget its own lines from the rows pi lets it occupy (the terminal's rows less the
overlay's margins), read once per render, and MUST NOT be cut from the bottom. The key hints and the
highlighted line MUST be budgeted first, then the frame edges, the menu bar, the tab strip, the
source statement and the column header, then the table body; the body MUST hold the design's row
floor until the wordmark draws. Source: `owner-rulings.md` R3, R9; `michael-orientation.md` trap 6.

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
line, the frame, the menu bar, the tab strip, the source statement, the column header and the
body's floor the design names. When they cannot, it MUST be left out whole, never clipped row by
row. Source: `owner-rulings.md` R3, R4, R9; `michael-orientation.md` trap 6.

#### Scenario: At the art's threshold

- **WHEN** the overlay renders at the smallest height that holds the art and everything above it
- **THEN** the art is drawn whole

#### Scenario: One row below it

- **WHEN** the overlay renders one row shorter than that
- **THEN** no row of the art is drawn, and the hints and the highlighted line are

#### Scenario: A terminal of 24 rows

- **WHEN** the overlay renders in a terminal of 24 rows
- **THEN** the art is drawn whole, and the table has body rows beneath it

#### Scenario: A terminal with no height reported

- **WHEN** `terminal.rows` is undefined or 0
- **THEN** the overlay draws the hints, the highlighted line and the frame, and pi keeps running

### Requirement: An extension's tab lists only what it published

In Variables, an extension's tab MUST list only the variables its registration published this
session, labelled with its registered name and opened by one sentence saying they come from that
extension and are written `$<name>.<variable>`. The sentence MUST say how a name is written before
where it comes from, so a clipped sentence keeps `$<name>.<variable>`. Every name MUST be written in
full, and Jefferson MUST infer no group and no meaning. Source: `owner-rulings.md` R4; part 1's R8.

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

## ADDED Requirements

### Requirement: The header shows the sections with their letters

The overlay's header MUST show its sections with their letters, like a menu bar: `v` variables, `i`
instruments and `r` rows. The open section MUST be marked as the open one, and the menu bar MUST
take one row, under the art and above the tab strip. Source: `owner-rulings.md` R3;
`michael-orientation.md` §5 settled 11, open 6.

#### Scenario: The menu bar's letters

- **WHEN** the overlay draws its header
- **THEN** `v variables`, `i instruments` and `r rows` appear on one row, and the open section is
  marked as the open one

#### Scenario: Where the menu bar sits

- **WHEN** the overlay draws with the art showing
- **THEN** the menu bar is the row under the art and above the tab strip

#### Scenario: Moving the mark

- **WHEN** the user presses `i`
- **THEN** `i instruments` is marked as the open section's and `v variables` is not

### Requirement: Each section remembers its tab and its highlight

While the overlay is open, each section MUST remember its tab and its highlighted line. A section's
first visit MUST open on its first tab and its first selectable line, and a later visit MUST restore
what that section remembered. Source: `michael-orientation.md` §5 open 8, adopted here.

#### Scenario: Returning to a section

- **WHEN** the user moves the highlight in Instruments, presses `r`, and then presses `i`
- **THEN** Instruments is in view again, on the tab and the line it was left on

#### Scenario: A first visit to Rows

- **WHEN** the user presses `r` for the first time
- **THEN** Rows is in view from its top, with its first selectable line highlighted

### Requirement: Each Instruments tab is one table per source

Each source's Instruments tab MUST be one table with one column header, and a line MUST carry the
name a row writes for the instrument, the default label its declaration gives and the default format
it draws with. That name MUST be what the line copies: a shipped instrument's bare name, a
definition's bare key, or `<extension>.<name>`, never `jefferson.default.` or `jefferson.custom.`.
The name MUST give way last. Source: `owner-rulings.md` R2, R3; `michael-orientation.md` §5 points 4
and 5.

#### Scenario: Jefferson's tab

- **WHEN** the user presses `i`
- **THEN** Jefferson's Instruments table draws one column header and one line per shipped
  instrument, in registration order and under no heading, each line carrying its name, its default
  label and its default format

#### Scenario: A format longer than its column

- **WHEN** an instrument's default format is longer than the width its column has
- **THEN** the format clips with `…`, and the instrument's name still shows whole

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

### Requirement: Rows lists each footer row and the instruments it places

Rows MUST be one page with no tabs: one heading line for each footer row, `Row N` counted from 1, and
under it one selectable line for every instrument the row writes, in the row's order. `tab` and
`shift+tab` MUST do nothing there. Where the default row shows, Rows MUST list it as `Row 1` with
ten lines, each written `blank`. Source: `owner-rulings.md` R1, R3, R4; `michael-orientation.md` §5
point 6.

#### Scenario: Rows' page

- **WHEN** the file places `branch` and `spacer` in its first row and `context` in its second
- **THEN** Rows draws `Row 1` with a line for `branch` and one for `spacer` in that order, then
  `Row 2` with a line for `context`

#### Scenario: The tab keys in Rows

- **WHEN** Rows is in view and the user presses `tab`, and then `shift+tab`
- **THEN** nothing changes, because Rows is one page

#### Scenario: The name the row wrote

- **WHEN** a row places a shipped instrument by a spelling of its own
- **THEN** its Rows line carries that spelling, which is the text its line copies

#### Scenario: The default row's lines

- **WHEN** no configuration file exists
- **THEN** Rows draws `Row 1` with ten lines, each written `blank` and each saying Jefferson ships it

### Requirement: Rows states where the footer comes from, once

Rows MUST state the footer's source once, in two rows clipped by columns: the outcome and then the
file's path, so a clip keeps the outcome, and the reason on the row beneath. It MUST tell apart: no
file; a file that was read; a file that could not be read or parsed; a rejected file, with the
reason; and an accepted file that places no rows. Wherever the default row shows, it MUST say so.
Source: `owner-rulings.md` R1; `michael-orientation.md` traps 8 and 14; part 1 design D3.

#### Scenario: No file

- **WHEN** no configuration file exists
- **THEN** Rows says so, names the path the file would be read from, and says the default row is the
  footer that shows

#### Scenario: A malformed file

- **WHEN** the file cannot be read or parsed
- **THEN** Rows says it could not be read or parsed, in the warning's words, and says the default row
  is what shows

#### Scenario: A rejected file

- **WHEN** the configuration file was rejected for one of its instruments' settings
- **THEN** Rows gives the outcome, the path and the reason, and says the default row is what shows

#### Scenario: An accepted file that places no rows

- **WHEN** the file was accepted and places no rows
- **THEN** Rows says the file places no rows and the default row is what shows, which is not the
  same statement as no file existing

#### Scenario: The statement at 76 columns

- **WHEN** the file was rejected and the overlay draws at 76 columns
- **THEN** the outcome words show whole in the first row, and only the reason clips in the second

#### Scenario: Each state's own words

- **WHEN** the overlay draws wide enough to show the statement whole
- **THEN** each of the five states is told from the others by its own words, and the statement takes
  the same two rows in every state, so the table starts on the same row whatever the state

### Requirement: A Rows line carries the format in force

A Rows line the footer draws MUST carry the format of the state in force on the frame's sample, as the
file wrote it, or the declaration's default where that state writes none; with no live sample or a
contained draw, the top level's. A line drawn with the blank instrument in its place, or past the
tenth, MUST carry no format.
Source: `owner-rulings.md` R1; `michael-orientation.md` §5 open 5, adopted here;
`instrument-registration`, "A state is chosen inside a provided instrument's boundary".

#### Scenario: A threshold's format in force

- **WHEN** a threshold puts a format in force on the sample and Rows draws that row
- **THEN** the line carries that format

#### Scenario: A flag's active text in force

- **WHEN** the file writes `active` and `inactive` for an instrument whose flag is reported true
- **THEN** the line carries the `active` text

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** each line the footer draws carries the top level's format

#### Scenario: A line the footer does not draw

- **WHEN** a row names an instrument nothing provides or defines, or writes an eleventh
- **THEN** its line carries no format, because the footer draws the blank instrument there or draws no
  instrument at all

### Requirement: Rows' columns and their widths come from its fixed facts

Rows MUST be one table with one column header, showing the instrument as written, whose it is or why
it renders the blank instrument, what it draws now, and its format. Which columns show, and each
column's width, MUST depend only on the render width and fixed facts — the names as written and the
headers — so neither a value nor a reason changing moves a column. The name MUST give way last.
Source: `michael-orientation.md` §5 open 9, adopted here; `owner-rulings.md` R1.

#### Scenario: A value that changes length

- **WHEN** what an instrument draws grows by three columns while Rows is open
- **THEN** every column keeps its width, because the value takes the width the plan gives it

#### Scenario: A reason that changes

- **WHEN** an extension registers and the reason on a line Rows already draws changes
- **THEN** every column keeps its width, because the reason takes the width the plan gives it

### Requirement: One rule decides what a placement says

One rule MUST decide a placement's outcome, checked in this order, the first that holds winning:
refused, then pending, then unknown, then whose the instrument is. The startup warning and Rows MUST
both read it, so Rows never disagrees with the warning the user saw, and it MUST read the registry and
the read that installed the footer, never a sample. Source: `owner-rulings.md` R1;
`michael-orientation.md` traps 3 and 12; `startup.ts:84-92`.

#### Scenario: The warning and Rows agree

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** the startup warning and that placement's Rows line both say it is not a known instrument

#### Scenario: A refusal's own words

- **WHEN** the file's settings for a provided instrument are refused
- **THEN** the warning and that placement's Rows line both carry the refusal's own sentence

#### Scenario: A refusal that ends a wait

- **WHEN** a row places `pomodoro`, defined with `$nope.x`, before nope registers, and nope then
  registers without publishing `x`
- **THEN** the line says `"pomodoro" names nope, which has not registered` until then, and carries
  the refusal's sentence from the frame after

### Requirement: An instrument in Rows says whose it is, or why it renders the blank instrument

Each line in Rows MUST say whether Jefferson ships that instrument, the file defines it, or an
extension provides it. A placement the footer draws with the blank instrument in its place MUST
instead carry the outcome the shared rule gives it: the startup warning's own words, or the refusal's
own words where its settings were refused. Source: `owner-rulings.md` R1; `michael-orientation.md`
traps 3 and 13.

#### Scenario: One of each source

- **WHEN** a row places an instrument Jefferson ships, one the file defines and one an extension
  provides
- **THEN** each of their Rows lines says which of the three it is

#### Scenario: A name no source holds

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** its Rows line says it is not a known instrument, in the words the startup warning uses

#### Scenario: An instrument whose extension has not registered

- **WHEN** a row places `taiknr.recallRunning` before taiknr registers, and taiknr then registers it
- **THEN** the line says it is not a known instrument until then, and says taiknr provides it from
  the frame after

#### Scenario: A format naming an extension that has not registered

- **WHEN** a row places `model`, configured with `$taiknr.saved`, before taiknr registers
- **THEN** the line says `"model" names taiknr, which has not registered` until taiknr does

#### Scenario: A format naming two extensions that have not registered

- **WHEN** a row places `model`, configured with `$taiknr.saved $openrouter.cost`, before either
  extension registers
- **THEN** its line carries both sentences in the order the startup warning joins them, and after
  taiknr registers it carries openrouter's alone

#### Scenario: A refusal found at the late join

- **WHEN** a provided instrument's settings are refused because its extension registered after the
  read
- **THEN** its Rows line carries that refusal's sentence and shows the blank instrument's
  placeholder

#### Scenario: A refusal found as the read ran

- **WHEN** the file's settings for a provided instrument are refused as the read runs
- **THEN** its Rows line carries that refusal's sentence and shows the blank instrument's
  placeholder

#### Scenario: A definition refused on the instrument's own channel

- **WHEN** the file defines `pomodoro` with the format `$taiknr.x`, and taiknr registers without
  publishing `x`
- **THEN** its Rows line carries that refusal's sentence and shows the blank instrument's placeholder

#### Scenario: A refused blank under the default row

- **WHEN** the file places no rows, and its settings for `blank` are refused
- **THEN** `Row 1`'s ten lines each carry that refusal's sentence and show the blank instrument's
  placeholder

#### Scenario: An instrument that resolves

- **WHEN** a row places `spacer`, or `blank` on purpose, or an instrument whose draw is empty
- **THEN** its Rows line says whose it is and carries no outcome

#### Scenario: No live sample

- **WHEN** the footer is released and the store holds no sample
- **THEN** every line still says whose its instrument is, or why it renders the blank instrument

### Requirement: Rows shows what each placed instrument draws now

Each line the footer draws MUST show what its placed instrument draws on the frame's sample, as plain
text in the default foreground with no escape sequence, read on the bound instrument with no expiry.
A placement drawn with the blank instrument in its place MUST show that instrument's placeholder,
clipped, and a draw that was contained MUST leave no value. Source: `owner-rulings.md` R13; part 1
design D10; `michael-orientation.md` §5 settled 9, trap 19.

#### Scenario: An instrument that draws in colour

- **WHEN** a row places an instrument whose style and format write colours
- **THEN** its Rows line carries no escape byte and draws in the default foreground

#### Scenario: An instrument that draws a bar

- **WHEN** a row places an instrument whose format draws `$bar(...)` and text after it, and the overlay
  draws where the value column is at its widest
- **THEN** its line shows the bar and the text after it whole, with no escape byte

#### Scenario: A value wider than its column

- **WHEN** what an instrument draws is wider than the column that shows it
- **THEN** it clips inside that column, and Rows keeps one line for that instrument

#### Scenario: A placement drawn with the blank instrument

- **WHEN** a row names an instrument nothing provides or defines
- **THEN** its line shows the blank instrument's placeholder beside the outcome's words

#### Scenario: An instrument that draws nothing

- **WHEN** a row places `spacer`
- **THEN** its line shows an empty value and says Jefferson ships it

### Requirement: An instrument past the tenth is listed and marked as not drawn

Rows MUST list every instrument a row writes, including those the footer does not draw, and MUST mark
each instrument past its row's tenth as not drawn. Such a line MUST show no value and call no
instrument, so no provider code runs and no fault is recorded for an instrument the footer never
draws, and it MUST still say whose it is and copy the name the row wrote.
Source: `michael-orientation.md` trap 15, §5 open 12; `statusline`, "A row's entries are its cells and
their places".

#### Scenario: A row of eleven instruments

- **WHEN** a row writes eleven instruments
- **THEN** Rows lists all eleven under that row's heading, and the eleventh is marked as not drawn

#### Scenario: A row within the ceiling

- **WHEN** a row writes ten instruments or fewer
- **THEN** no line under it is marked as not drawn

#### Scenario: Rows within the ceiling one by one

- **WHEN** the file writes two rows of six instruments each, twelve in all
- **THEN** no line is marked as not drawn, and every line shows what it draws

#### Scenario: No live sample

- **WHEN** the footer is released and a row writes eleven instruments
- **THEN** the eleventh is still marked as not drawn

#### Scenario: The eleventh names a provider's variable

- **WHEN** a row writes eleven instruments and the eleventh names a provider's variable whose
  resolver throws
- **THEN** its line is listed and marked as not drawn, shows no value, and no warning is recorded

### Requirement: A provided instrument Rows draws is contained

Drawing any instrument for Rows whose formats name a provider's variable MUST go through the boundary
the footer's render is wrapped in, whoever declared it. A throw MUST record that boundary's own fault,
once for each extension its formats name and deduplicated with the footer's record, leave that line
with no value and the rest drawing, and add no fault kind and no warning. Source:
`michael-orientation.md` §5 settled 10; `instrument-registration`, "The boundary follows the
variable".

#### Scenario: A provider's variable throws

- **WHEN** `model` is configured with `$taiknr.saved` and taiknr's variable returns a value whose
  `then` getter throws, while both the footer and Rows draw it
- **THEN** pi keeps running, that line draws no value and its format reads `$taiknr.saved`, every
  other line draws, and exactly one warning reads `an instrument naming taiknr's variables failed to
  render`, naming no instrument

#### Scenario: A file's own instrument naming a provider's variable

- **WHEN** the file defines `pomodoro` with a format naming `$taiknr.saved`, and taiknr's variable
  throws
- **THEN** its Rows line draws no value, every other line draws, and one warning names taiknr

### Requirement: A provider's or the file's text is drawn as plain, single-line text

Every string Instruments or Rows draws that came from a provider or the configuration file MUST be
collapsed and trimmed before the view draws it, through the one helper a variable's group and a
meaning already go through, so no escape sequence and no second line reaches the terminal. Source:
"A group and a meaning are drawn as plain, single-line text", part 1 design D9;
`michael-orientation.md` traps 8 and 19.

#### Scenario: An OSC 52 sequence in a default label

- **WHEN** a provider's declaration carries an OSC 52 sequence in its `defaultLabel`, and its
  Instruments line draws
- **THEN** the label draws with spaces where the control characters were, and no escape reaches the
  terminal

#### Scenario: A newline in a row's spelling

- **WHEN** a row writes an instrument's name with a newline in it
- **THEN** Rows keeps one line for that instrument

#### Scenario: A rejection reason carrying a C1 sequence

- **WHEN** a rejected file's reason carries a C1 control sequence that `JSON.stringify` left raw
- **THEN** Rows draws it as spaces, and the reason stays on one row

#### Scenario: A refusal's part and the file's path

- **WHEN** a refusal's part or the file's path carries a control character, and Rows draws it
- **THEN** it draws with spaces where the control characters were, on one line

#### Scenario: A declaration's default format

- **WHEN** a provider's `defaultFormat` carries a control character, and its Instruments line draws
- **THEN** the format draws with spaces where the control characters were, and nothing is executed
