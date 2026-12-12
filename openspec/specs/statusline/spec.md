# statusline Specification

## Purpose
The statusline pi-jefferson renders: the rows a user declares in configuration, and the cells each
row sizes by the width their content needs.

## Requirements

### Requirement: The statusline renders the declared rows

In TUI mode the extension MUST install the rows its configuration declares as the footer — one
footer line per row, in declaration order — replacing the host's built-in footer. Outside TUI
mode it MUST NOT install a footer, and loading MUST NOT fail.

#### Scenario: TUI mode with declared rows

- **WHEN** the extension loads in TUI mode and the configuration declares two rows
- **THEN** the footer renders those two rows, one line each, in the declared order, each built from
  that row's cells, with the space between them that the footer's space requirements give

#### Scenario: A mode without terminal rendering

- **WHEN** the extension loads in print, JSON, or RPC mode
- **THEN** no footer is installed and loading does not fail

### Requirement: A row is one line tall

Each row MUST render as exactly one line: whatever an instrument returns, its cell MUST keep one
line and clip it to the cell's width, so each declared row adds one line to the footer. Any vertical
space between rows MUST come from the footer's stack, never from a row's or a cell's line, and the
footer's height is its rows' lines plus the space between them. The one-line guarantee MUST belong to the cell:
configuration validation MUST NOT police a format's text to keep it.

#### Scenario: Content wider than its cell

- **WHEN** a cell's content is wider than the cell it renders in
- **THEN** the row still renders one line, clipped to the cell width

#### Scenario: Content that would span more than one line

- **WHEN** an instrument returns text carrying a line break or another control character, because a
  format declared one or a datum contains one
- **THEN** its cell still renders exactly one line, clipped to the cell's width, and the footer's
  height is unchanged

#### Scenario: The footer's height

- **WHEN** a configuration declares three rows and sets no `rowGap`
- **THEN** the footer renders five lines: three row lines with one empty line between each pair, and
  no line other than those three is a row's

#### Scenario: Space between rows is not a row's line

- **WHEN** the footer renders with space between its rows
- **THEN** each row, taken alone, is one line, and the space lies in the footer's stack, between row
  lines, not in any row or cell

### Requirement: The configuration surface is extension-owned

The extension MUST own the configuration surface it reads: it MUST NOT rely on a host-provided
per-extension settings block, because none exists.

#### Scenario: Resolving the configuration

- **WHEN** the extension resolves the rows it renders
- **THEN** it reads a configuration surface it owns

#### Scenario: An inherited settings block

- **WHEN** the extension's configuration reading is inspected
- **THEN** no host-provided per-extension settings block supplies the rows

### Requirement: An instrument resolves a cell's text by reading the store

An instrument that displays a datum MUST resolve it by reading the store, synchronously, and MUST
hand its format each variable the format names, already formatted. An instrument that displays no datum
— `blank` — is outside that duty. An instrument MUST NOT subscribe to host events, poll, cache host
data itself, read the terminal, run a command, or derive data the store can hold. A datum an
instrument needs that the store does not hold MUST be added to the store, not acquired by the
instrument.

#### Scenario: Resolving the text of a cell that displays a datum

- **WHEN** a cell holds an instrument that displays a datum
- **THEN** its instrument reads that datum from the store and hands its format the variable already
  formatted, without awaiting, blocking, or subscribing

#### Scenario: Resolving the text of a cell that displays no datum

- **WHEN** a cell holds `blank`
- **THEN** it resolves its constant text without reading a datum from the store

#### Scenario: An instrument needing a datum the store does not hold

- **WHEN** an instrument would need data the store does not hold
- **THEN** the data is added to the store, and the instrument still only reads

#### Scenario: A datum the host does not expose

- **WHEN** an instrument would need a datum pi does not hold — a dirty working tree, or a branch's
  ahead and behind counts
- **THEN** it is not implemented, because getting it would mean reading the terminal or running a
  command, and pi is the source of truth

### Requirement: The model instrument

The extension MUST implement a `model` instrument whose formats name the shared variables
`$provider` and `$model`, with the default label `Model:` and the default format `$provider/$model`,
rendering `Model: anthropic/claude-opus-4`. Configuration MUST be able to place it in a row and
configure its label, format and style, and the footer MUST render it. Its text MUST be correct when
a session is restored, and MUST change when the host reports a model selection.

#### Scenario: The model changes

- **WHEN** the host reports the provider `anthropic` and the model `claude-opus-4` and nothing
  configures `model`
- **THEN** the row renders `Model: anthropic/claude-opus-4` where it places `model`

#### Scenario: A session is restored

- **WHEN** a session is restored and the host reports no selection
- **THEN** the row renders the label, then the restored session's provider and model joined by `/`

#### Scenario: A model the host has not supplied

- **WHEN** the store reads the provider or the model as unknown
- **THEN** `model` renders nothing, rather than its label or its format with a hole in it

#### Scenario: A format that names one datum

- **WHEN** `model` is configured with the format `$model` and the store reads the provider as unknown
- **THEN** the row renders `Model: claude-opus-4`

### Requirement: The thinking instrument

The extension MUST implement a `thinking` instrument whose formats name the shared variable
`$thinking`, with a default label that renders, gap included, as `Thinking: ` and the default format
`$thinking|capitalize`. Configuration MUST be able to place it in a row and to configure its label,
format and style, and the footer MUST render it. Its text MUST be correct when a session is restored,
and MUST change when the host reports a selection.

#### Scenario: The default thinking cell

- **WHEN** the host reports the level `high` and the document configures nothing for `thinking`
- **THEN** the row renders `Thinking: High`, exactly as it rendered before this change

#### Scenario: The thinking level changes

- **WHEN** the host reports a new thinking level
- **THEN** `thinking` renders the new level

#### Scenario: A configured label

- **WHEN** the document configures `thinking` with the label `🤔` and nothing else
- **THEN** the row renders `🤔`, a one-column gap, then the capitalized level, and the default label
  is not shown

#### Scenario: A session is restored

- **WHEN** a session is restored and the host reports no selection
- **THEN** `thinking` renders the restored session's thinking level

#### Scenario: A level the host has not supplied

- **WHEN** the store reads the thinking level as unknown
- **THEN** `thinking` renders nothing, and does not claim a level the host never reported

### Requirement: Instrument text is bound by the row's geometry

The text an instrument renders MUST be clipped at its end, with the ellipsis the row already uses, and
never wrapped, so a row stays one line of exactly the row's width, even when its cells need more
columns than the row has or grow between renders. Every cell MUST be eligible to give up columns; no
promise says which loses first or by what ratio. `align` in a cell with no spare columns changes nothing.

#### Scenario: An instrument's text is wider than its cell

- **WHEN** an instrument resolves to text wider than its cell
- **THEN** the text is clipped to the cell width and the row stays one line

#### Scenario: Content that needs more than the row

- **WHEN** a row of three cells, each holding text 40 columns wide, renders at 80 columns
- **THEN** the footer shows one line for that row, 80 columns wide, no cell's text carries a line
  break, and each cell's text is whole or clipped at its end with the ellipsis

#### Scenario: A cell's content grows

- **WHEN** an instrument's text grows from a short value to a long one between two renders at the same
  width
- **THEN** the row is still one line of that width

#### Scenario: A right-aligned last cell at a width that does not divide evenly

- **WHEN** a row of ten `blank` cells renders at 132 columns with `align` `right` on its last cell
- **THEN** its text ends at its own cell's right edge, which is the row's right edge — at 132 columns
  the last cell occupies 13 columns and its text ends at the window's edge

#### Scenario: A row of instruments at a width that does not divide evenly

- **WHEN** a row of 3 instrument cells renders at 100 columns
- **THEN** the row spans all 100 columns with nothing blank at the right edge, and the cells that are
  not filling occupy only their text's width

#### Scenario: An align in a cell with no spare columns

- **WHEN** a content-sized cell declares `align` `right` or `center` and its width is its text's width
- **THEN** it renders the same columns as `align` `left`

### Requirement: A cell's alignment is the padding side inside it

A row's entry MAY declare `align`, whose value MUST be `left`, `right` or `center`; an absent `align`
MUST mean `left`. Clipping stays at the text's end with the ellipsis the row already uses, and the
space the text leaves in its cell, whether or not clipping occurred, MUST become padding that puts
the text against the side `align` names — `center` splits it across both sides. The pad MUST be
measured in visible terminal columns, after clipping, never in code units.

#### Scenario: A cell that declares no align

- **WHEN** a cell declares no `align`
- **THEN** its text is clipped at its end and the space it leaves is padding to its right, so the
  text starts at the cell's left edge

#### Scenario: A right-aligned cell narrower than its cell

- **WHEN** a cell declaring `align` `right` holds text narrower than the cell
- **THEN** the pad sits to the text's left, so the text ends at the cell's right edge

#### Scenario: A centred cell narrower than its cell

- **WHEN** a cell declaring `align` `center` holds text narrower than the cell
- **THEN** the pad is split across both sides of the text, `floor(pad / 2)` columns to its left and
  the remainder to its right, so an odd pad leaves its extra column on the right and the text sits
  half a column left of exact centre

#### Scenario: Text wider than the cell, under any alignment

- **WHEN** a cell's text is wider than the cell, whichever `align` it declares
- **THEN** clipping consumes the cell's whole width, no pad remains, and every alignment renders the
  same columns

#### Scenario: An align outside the three

- **WHEN** a cell declares an `align` other than `left`, `right` or `center` — `"middle"`,
  `"Center"`, or a value that is not a string such as `4`
- **THEN** the configuration is rejected, the default row renders, and the warning names the align
  value

#### Scenario: A wide glyph at the clip boundary

- **WHEN** a cell's text is clipped where a wide glyph straddles the cut, so the glyph is dropped and
  the text is narrower than its cell by more than an ASCII clip would leave
- **THEN** the pad it leaves sits to the text's left under `right` and to the text's right under
  `left`, and the cell still occupies the columns its row gave it

#### Scenario: An emoji in a cell

- **WHEN** a cell's text carries an emoji and clips narrower than its cell
- **THEN** the pad sits to the text's left under `right` and to the text's right under `left`, with
  the emoji measured the way the host measures it

#### Scenario: ANSI styling in a cell

- **WHEN** a cell's text carries ANSI styling and clips narrower than its cell
- **THEN** the pad sits to the text's left under `right` and to the text's right under `left`, the
  pad carries none of that styling — which the renderer may achieve with a style reset before the
  pad — and the host's line-end style reset is untouched

#### Scenario: A combining mark in a cell

- **WHEN** a cell's text carries a combining mark and clips narrower than its cell
- **THEN** the pad sits to the text's left under `right` and to the text's right under `left`, with
  the mark measured the way the host measures it

### Requirement: The footer's tree is built once and reads the current render's sample

The footer MUST build its tree once, when installed: a `VStack` holding one `HStack` per declared row,
each holding that row's cells. Every render MUST lay out that tree, and every cell MUST read the sample
taken at the start of its render. A row MUST re-lay out when a cell's width changes, not only the
window's; entry options are re-seated through the stack's public typed route, keeping every component.
Cached text MUST NOT survive into a later render, and MUST be dropped on `invalidate()`.

#### Scenario: Two renders

- **WHEN** the footer renders twice
- **THEN** both renders lay out the tree built when the footer was installed, and the second reads
  the sample taken at its own start

#### Scenario: A push between two renders

- **WHEN** the store receives a change that alters displayed data between two renders
- **THEN** the second render shows it, and no text the first render produced survives into it

#### Scenario: The host invalidates the footer

- **WHEN** the host calls the footer's `invalidate()`, as it does when the theme changes
- **THEN** what the footer cached is dropped and the next render rebuilds it

#### Scenario: A resize re-seats the entry options

- **WHEN** the footer renders at a width other than the one before it
- **THEN** each row re-seats its cells' entry options for the new width by clearing the row's stack
  and adding the same cell components back, reaching no entry list the host keeps protected and
  importing no layout symbol the host does not export

#### Scenario: A cell's content changes width

- **WHEN** the `thinking` text changes from `High` to `Max` between two renders at the same width
- **THEN** the second render lays the row out for the new text: the `thinking` text still ends at the
  row's right edge and the `model` text ends one column before it starts

### Requirement: The path instrument

The extension MUST implement a `path` instrument whose formats name the shared `$path`, the working
directory the host reports, with the default label `Path:` and `$path` as its default format. The
`$path` variable declares three forms: `|base`, the basename, which a bare `$path` renders;
`|absolute`, the whole directory; and `|relative`, the directory written from `~/` when it is under
the home directory, absolute otherwise. It MUST read both from the store.

#### Scenario: The session's directory

- **WHEN** a row places `path` in a session whose working directory is
  `/Users/joelleibow/Projects/pi-jefferson` and nothing configures it
- **THEN** it renders `Path: pi-jefferson`

#### Scenario: The base form is the bare form

- **WHEN** `path` is configured with the format `$path|base` and no label, in the same session
- **THEN** it renders `Path: pi-jefferson`, as the bare `$path` does

#### Scenario: The absolute form

- **WHEN** `path` is configured with the format `$path|absolute` and no label, in the same session
- **THEN** it renders `Path: /Users/joelleibow/Projects/pi-jefferson`

#### Scenario: The relative form under the home directory

- **WHEN** `path` is configured with the format `$path|relative` and no label, and the home directory
  is `/Users/joelleibow`
- **THEN** it renders `Path: ~/Projects/pi-jefferson`

#### Scenario: The relative form at the home directory

- **WHEN** the working directory is the home directory and the format is `$path|relative`
- **THEN** the variable renders `~`

#### Scenario: The relative form outside the home directory

- **WHEN** the working directory is `/opt/work` and the format is `$path|relative`
- **THEN** the variable renders `/opt/work`, because pi's own footer keeps a path outside home
  absolute

#### Scenario: A home directory with a trailing separator

- **WHEN** the home directory is `/Users/joelleibow/`, the working directory is
  `/Users/joelleibow/Projects` and the format is `$path|relative`
- **THEN** the variable renders `~/Projects`, because pi's rule resolves both paths before it
  compares them

#### Scenario: A directory that only shares the home directory's prefix

- **WHEN** the home directory is `/Users/joelleibow`, the working directory is
  `/Users/joelleibow2/app` and the format is `$path|relative`
- **THEN** the variable renders `/Users/joelleibow2/app`, because `joelleibow2` is not under
  `joelleibow`

#### Scenario: A home directory the store does not know

- **WHEN** the store reads the home directory as unknown, as it does for an empty string and the
  format is `$path|relative`
- **THEN** the variable renders the absolute directory, and the row is not empty

#### Scenario: A directory the host has not supplied

- **WHEN** the store reads the working directory as unknown, in any form
- **THEN** `path` renders nothing

### Requirement: The context instrument

The extension MUST implement a `context` instrument whose formats name the shared `$contextTokens`,
`$contextWindow` and `$contextPercent`, read from the context usage the host reports, with the
default label `Context:` and default format `$contextPercent/$contextWindow`. Each MUST arrive
formatted — a compact count, a percentage — and carry the number it shows, unrounded. A null estimate
MUST hand out `?`. With no usage at all, its variables MUST be unknown.

#### Scenario: A session with a known estimate

- **WHEN** the host reports 86,400 estimated tokens of a 200,000-token window
- **THEN** `$contextPercent` hands out `43.2%`, `$contextWindow` `200k` and `$contextTokens` `86.4k`,
  and a row placing `context` with nothing configured renders `Context: 43.2%/200k`

#### Scenario: An estimate the host has not made yet

- **WHEN** the host reports a context usage whose token estimate is null, as it does after a
  compaction and before the next response
- **THEN** `$contextPercent` and `$contextTokens` hand out `?` and the row renders `Context: ?/200k`,
  never `0%` and never a zero it was not given, and a `$bar(contextPercent)` in the format draws its
  whole track unfilled in `dim`

#### Scenario: No usage the host can report

- **WHEN** the host reports no context usage, because no limits model applies
- **THEN** `context` renders nothing

#### Scenario: A bar alone with no usage

- **WHEN** `context` is configured with the format `$bar(contextPercent)` and the host reports no
  usage
- **THEN** the row renders nothing, label included

#### Scenario: The bar's number beside the text

- **WHEN** the host reports 86,400 of 200,000 tokens and a document configures `model` with
  `label: ""` and the format `$bar(contextPercent)`
- **THEN** the bar fills 43.2% of its columns, because the percentage variable carries 43.2 and not
  the text `43.2%`

### Requirement: The tokens instrument

The extension MUST implement a `tokens` instrument whose formats name the shared `$inputTokens`,
`$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` and `$totalTokens`, summed from the
session's usage-bearing entries, with the default label `Tokens:` and `$totalTokens` as its default
format. `$totalTokens` MUST be the sum of the other four. The sum MUST cover the whole session, not
one branch, and each variable MUST be a compact count and carry the number it shows, unrounded.

#### Scenario: A session's totals

- **WHEN** a row places `tokens` in a session whose entries carry usage and nothing configures it
- **THEN** it renders `Tokens:`, one gap, then the total tokens of those entries, formatted compactly

#### Scenario: What `$totalTokens` adds

- **WHEN** a session's usage-bearing entries carry input, output, cache-read and cache-write counts
- **THEN** `$totalTokens` is the sum of those four, and no `totalTokens` a provider reported is read

#### Scenario: The categories the host counts

- **WHEN** a session holds usage entries, assistant messages, tool-result messages carrying usage,
  and compaction or branch-summary entries carrying usage
- **THEN** all four are summed, because the host's own footer sums all four and the numbers are meant
  to match

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** `$totalTokens` hands out `0` and the row renders `Tokens: 0`

#### Scenario: A retired name

- **WHEN** a document configures `tokens` with the format `↑$input ↓$output`
- **THEN** the document is rejected, and the warning names the instrument and `input`, because the
  input count's variable is `$inputTokens`

### Requirement: The cost instrument

The extension MUST implement a `cost` instrument whose formats name the shared `$cost`, the
session's total cost summed from the same entries `tokens` sums, with the default label `Cost:` and
`$cost` as its default format. It MUST arrive already formatted as the host's own footer formats
cost, carry the number it shows in dollars, unrounded, and MUST NOT be summed a second way that
could disagree with `tokens`.

#### Scenario: A session with cost

- **WHEN** a row places `cost` in a session whose usage carries a total cost of 0.123 and nothing
  configures it
- **THEN** it renders `Cost: $0.123`

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** the row placing `cost` renders `Cost: $0.000`

#### Scenario: Cost and tokens in one render

- **WHEN** one render lays out a row placing `cost` and a row placing `tokens`
- **THEN** both read the same scan of the session's entries, taken from that render's sample

### Requirement: An instrument is declared once, and every reader reads that declaration

Each instrument MUST be one declaration of its name, its default format, its default label and its
options; its variables are the shared set's, and it declares none. Configuration, validation and
rendering MUST read that declaration, and MUST NOT carry their own copy of a name, a variable or a
default. Adding an instrument MUST mean adding one declaration: no second table of names, and no edit
the new instrument's own shape does not require.

#### Scenario: Adding an instrument

- **WHEN** a declaration is added for an instrument the extension did not implement
- **THEN** configuration accepts its name in a row and in the `instruments` section, any variable of
  the shared set substitutes in its format, and its defaults render when the document does not
  configure it

#### Scenario: A name carried in two places

- **WHEN** the shipped source is inspected
- **THEN** each instrument's name, default format, default label and options come from its
  declaration, the name lookup, the validation and the rendering read them rather than restating
  them, and no declaration carries a variable

### Requirement: An instrument's configuration lives in the extension's own document

The extension MUST read instrument configuration from a top-level `instruments` object in its
`pi-jefferson.json` document, keyed by instrument name, each value carrying any of that instrument's
declared options. It MUST sit beside `rows`, and a document carrying only `instruments` MUST render
the default row with those instruments configured. An entry under a dotted name whose instrument
never registers MUST draw no warning, whatever it holds.

#### Scenario: An instrument configured once

- **WHEN** the document configures `model`'s format
- **THEN** every row placing `model`, in every declared row, renders that format

#### Scenario: An instrument the document does not configure

- **WHEN** the document configures nothing for `context`
- **THEN** the rows placing `context` render its declared defaults

#### Scenario: Configuration and no rows

- **WHEN** the document carries only an `instruments` object
- **THEN** the default row renders, with those instruments configured

#### Scenario: A name the extension does not implement

- **WHEN** the `instruments` object configures `taiknr.savings` with any value, no row's entry names
  it, and no extension named `taiknr` registers
- **THEN** the document is accepted, and no warning names it, because its settings are checked only
  once its instrument registers

#### Scenario: A name the block and a row both name

- **WHEN** the `instruments` object configures `taiknr.savings`, a row's entry names it too, and no
  extension named `taiknr` registers
- **THEN** the document is accepted, and once startup has completed the name is reported once, by
  the row, because only the row's placement renders `blank`

#### Scenario: An option the instrument does not declare

- **WHEN** the `instruments` object gives one of Jefferson's own instruments a key its declaration
  does not have — a misspelling such as `frmát`, or the declined `width`
- **THEN** the document is rejected, the default row renders, and the warning names the key

#### Scenario: Both spellings of one instrument

- **WHEN** the `instruments` object configures both `path` and `jefferson.default.path`
- **THEN** the document is rejected, the default row renders, and the warning quotes both keys as
  written

#### Scenario: A trusted project's document

- **WHEN** a trusted project's document and the agent document both configure instruments
- **THEN** the project's document replaces the agent's whole, and only its configuration applies

### Requirement: An instrument's format is plain text and variables

A `format` MUST be plain text: literal text renders verbatim, `$name` substitutes its value, and it
formats no number but by a modifier or a calculation. `+`, `-`, `*` and `/` outside `$calc` and
`$bar` are text. `$` begins a variable, `$bar`, `$timed` or `$calc`; `|` a modifier when a name
follows; `\` yields the next character, or itself at the end. Whitespace at both ends is trimmed after
controls become spaces, and a bare name Jefferson does not provide MUST reject.

#### Scenario: Literal text among variables

- **WHEN** `model` is configured with `label: ""`, the format `🧠: $model from $provider` and the
  store holds `anthropic` and `claude-opus-4`
- **THEN** the row renders `🧠: claude-opus-4 from anthropic`

#### Scenario: A number the format does not format

- **WHEN** `tokens` is configured with the format `↑$inputTokens ↓$outputTokens`
- **THEN** each variable renders exactly as the store formatted it, and the format adds no digit,
  group separator or unit of its own

#### Scenario: Operator characters outside a calculation

- **WHEN** a format writes `$contextPercent/$contextWindow`, `$contextTokens / $contextWindow * 100`, or `$cost-$cost` outside `$calc(...)` and `$bar(...)`
- **THEN** `+`, `-`, `*` and `/` render verbatim as literal text and no calculation runs

#### Scenario: A literal dollar sign

- **WHEN** a format carries `\$`
- **THEN** the row renders a literal `$` and names no variable

#### Scenario: Brackets are text

- **WHEN** a format carries `[a](b)`
- **THEN** the row renders `[a](b)`, because the extension parses no group syntax

#### Scenario: Markdown is text

- **WHEN** a format, or a value substituted into it, carries `**bold**`
- **THEN** the row renders the characters `**bold**` and no Markdown is parsed

#### Scenario: A variable the instrument does not declare

- **WHEN** an instrument's format names a bare `$frmat` and Jefferson provides no variable by that
  name
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable

#### Scenario: A pipe no name follows

- **WHEN** `model` is configured with `label: ""`, the format `$model | $provider` and the store
  holds `anthropic` and `claude-opus-4`
- **THEN** the row renders `claude-opus-4 | anthropic`, because the `|` is followed by a space and not
  by a name, so it is the character it is

#### Scenario: A literal pipe beside a name

- **WHEN** a format writes `\|` where the next character is one a name may hold
- **THEN** the row renders a `|` and starts no modifier

#### Scenario: A backslash before a letter

- **WHEN** a format carries `$model\m` and the store holds `claude-opus-4`
- **THEN** the row renders `claude-opus-4m` with no space between them, because `\` escapes the `m`
  and the name `$modelm` is not what the format asks for

#### Scenario: A backslash before any other character

- **WHEN** a format carries `a\b`
- **THEN** the row renders `ab`, because a backslash yields the character after it

#### Scenario: A backslash with nothing after it

- **WHEN** a format ends in `\`, so no character follows it
- **THEN** the row renders a `\`, because a backslash escapes only a character that follows it

#### Scenario: Space at the front or back of a format

- **WHEN** `model` is configured with `label: ""`, the format `  $model  ` and the store holds
  `claude-opus-4`
- **THEN** the row renders `claude-opus-4`, as if the format had no leading or trailing space

#### Scenario: Control characters at the edge of a format

- **WHEN** a format ends in a newline, which collapses to a space
- **THEN** that space is removed with the rest of the trailing whitespace, and the row renders on one
  line

#### Scenario: Space inside a format

- **WHEN** a format is `$contextPercent $bar(contextPercent)`
- **THEN** the space between the two renders as written; only the format's front and back are trimmed

### Requirement: An instrument's style is pi's ThemeStyle

A `style` MUST be pi's `ThemeStyle`, applied with `theme.style()`: `fg` and `bg` as theme tokens or
colors pi's parser accepts, plus `bold`, `dim`, `italic`, `underline`, `inverse` and
`strikethrough`. The extension MUST add no style vocabulary of its own: a modifier's attributes and
its colours are pi's names. A style MUST be resolved against the theme current at render time, and
any styled text the extension caches MUST be rebuilt when the host invalidates the footer.

#### Scenario: A theme color token

- **WHEN** an instrument is configured with the style `{"fg": "accent"}`
- **THEN** its cell's text is styled with the theme's `accent` foreground, through `theme.style()`

#### Scenario: A text attribute

- **WHEN** an instrument is configured with the style `{"bold": true}`
- **THEN** its cell's text renders bold and no other attribute of it changes

#### Scenario: A style pi's ThemeStyle does not allow

- **WHEN** a style carries a key `ThemeStyle` does not have, an `fg` that is neither a theme token
  nor a color pi's parser accepts, or an attribute whose value is not a boolean
- **THEN** the document is rejected, the default row renders, and the warning names the offender

#### Scenario: The theme changes

- **WHEN** the host switches theme and invalidates the footer
- **THEN** the next render styles the cell with the new theme's colors, and nothing cached from the
  old theme survives

#### Scenario: Style and the pad

- **WHEN** a styled cell's text is narrower than its cell
- **THEN** the pad carries none of that style, exactly as it does for text carrying ANSI today

#### Scenario: One vocabulary for styling

- **WHEN** a format applies a style modifier
- **THEN** the name it writes is one of `ThemeStyle`'s six booleans or a foreground colour of the
  theme, and the extension carries no styling name of its own

### Requirement: An instrument's style is validated when its document is read

A `style` MUST be validated when its document is read, against the live theme the host hands the
extension at `session_start`: a string `fg` MUST name a foreground-slot token of that theme, a
string `bg` a background-slot token, and a color string or number naming no token MUST go through
pi-tui's `parseColor()` there and be kept as a `Color`, because `theme.style()` throws at render
time on a raw color string and on a wrong-slot token. The host's token list MUST NOT be copied.

#### Scenario: A color that is no token

- **WHEN** an instrument is configured with the style `{"fg": "#bf5700"}`
- **THEN** the reader parses it into a `Color` when it reads the document, and the cell renders that
  color through `theme.style()` instead of throwing at render time

#### Scenario: A token in the wrong slot

- **WHEN** an instrument's style names a background-slot token as its `fg`, or a foreground-slot
  token as its `bg`
- **THEN** the document is rejected when it is read and the warning names the token, because the
  theme accepts a token only in its own slot

#### Scenario: The theme the check reads

- **WHEN** the shipped source is inspected
- **THEN** the token check reads the live theme the host hands the extension, and no copy of the
  host's token list is in it

### Requirement: $bar takes the width the rest of the format leaves

A format MAY place `$bar(name)`. It MUST take the columns the rest of the format leaves, MUST shrink
to nothing when nothing is left, and a format MUST carry at most one `$bar(...)`, counted by call
whatever variable it names; a second MUST reject the document, naming it. The bar MUST be drawn from
block characters in theme colours, with no dependency the package does not already declare. Source:
`owner-rulings.md`, 2026-11-25.

#### Scenario: A bar in a cell with room

- **WHEN** `context` is configured with `label: ""` and the format
  `$contextPercent $bar(contextPercent)`, the row gives it 20 columns, and the rest of the format
  takes 6 of them
- **THEN** the bar occupies the 14 columns the format left

#### Scenario: A bar with no room

- **WHEN** the rest of the format fills the columns the row gives it
- **THEN** the bar occupies nothing, and the format's own text is what the row clips

#### Scenario: A bar among prose

- **WHEN** a format places `$bar(contextPercent)` between literal text and a variable
- **THEN** the bar sits where the format put it and takes the width the rest of the format leaves

#### Scenario: Two width-taking variables

- **WHEN** a format writes `$bar(contextPercent) $bar(contextTokens)` or
  `$bar(contextPercent) $bar(contextPercent)`
- **THEN** the document is rejected, the default row renders, and the warning names the second

#### Scenario: The pressure a bar shows

- **WHEN** the fraction a bar shows reaches a threshold's percentage
- **THEN** the filled portion takes the colour the state in force gives the fill, and the empty
  portion is drawn `dim`

#### Scenario: A bar with no estimate to show

- **WHEN** the variable the bar draws carries no number, because the host knows the window and has no
  estimate for its usage
- **THEN** the bar draws its whole track unfilled in `dim`, and the row still shows `?` and the
  window

#### Scenario: No new dependency

- **WHEN** a row renders a bar
- **THEN** it is drawn from block characters and theme colours, and the package's declared
  dependencies are unchanged

### Requirement: A modifier follows a variable or literal text

A modifier MUST be written `|name` directly after the text it applies to — a variable, `$calc(...)`
or literal text — where a name is a run of letters, digits and underscores and never carries a dot.
Modifiers MUST chain. A modifier on literal text MUST apply to the run of non-whitespace text
immediately before it. A form is a modifier only on the variable that declares it. A bar's own
modifier rejection lives in "$bar draws a variable or a calculation".

#### Scenario: A modifier on a variable

- **WHEN** `model` is configured with `label: ""`, the format `$model|bold` and the store holds
  `claude-opus-4`
- **THEN** the row renders `claude-opus-4` bold, and the format looks up a variable named `model`

#### Scenario: A modifier on literal text

- **WHEN** `model` is configured with `label: ""`, the format `🧠 $model via|dim $provider` and the
  store holds `anthropic` and `claude-opus-4`
- **THEN** the row renders `🧠 claude-opus-4 via anthropic`, with `dim` applied to `via` and to no
  other text

#### Scenario: A chain on literal text

- **WHEN** `model` is configured with `label: ""`, the format `$model via|dim|bold $provider` and the
  store holds `anthropic` and `claude-opus-4`
- **THEN** the row renders `claude-opus-4 via anthropic` with `via` both dim and bold, and no other
  text carrying either attribute

#### Scenario: Chained modifiers

- **WHEN** a format carries `$provider|bold|underline`
- **THEN** the value renders bold and underlined, and each modifier applies as its kind requires

#### Scenario: A modifier on a value the store does not know

- **WHEN** `thinking` is configured with the format `$thinking|capitalize` and the level is unknown
- **THEN** the row renders nothing, exactly as it does with no modifier, because a modifier cannot
  turn an unknown value into text

#### Scenario: A dot after a modifier

- **WHEN** `model` is configured with `label: ""` and the format `$model|dim.v2`, and the store holds
  `claude-opus-4`
- **THEN** the row renders `claude-opus-4.v2` in `dim`, because a modifier's name ends at the dot and
  the dot is then text

#### Scenario: A name carried in two places

- **WHEN** the shipped source is inspected
- **THEN** the style, string and number modifier names that parsing, validation and rendering read
  come from one table, and a form's names come from the declaration of the variable that owns it,
  read by all three alike

#### Scenario: A modifier with nothing before it

- **WHEN** `model` is configured with the format `🧠 |dim $model` and the store holds
  `claude-opus-4`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier, because no variable and no non-whitespace text precedes the pipe

#### Scenario: A number modifier with nothing before it

- **WHEN** `model` is configured with `label: ""` and the format `🧠 |round $model`, and the store
  holds `claude-opus-4`
- **THEN** the document is rejected as the scenario above says, because literal text that carries no
  number is a different case from no text before the pipe

#### Scenario: A modifier on the width-taking variable

- **WHEN** an instrument's format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, as "A modifier on a bar" in "$bar draws a variable or a
  calculation" says

### Requirement: The string modifiers are capitalize, upper and lower

A string modifier MUST be one of `capitalize`, `upper` and `lower`; a number modifier is the other
kind that changes text ("A number modifier formats the number a variable hands out"). `capitalize`
MUST upper-case the first character and leave the rest as it is; `upper` MUST upper-case the whole
value and `lower` MUST lower-case it. The mutation MUST come from the package's declared runtime
dependency. Source: the archived `2026-11-29-shared-variables` change, M9.

#### Scenario: Capitalizing a value

- **WHEN** a format carries `$thinking|capitalize` and the level is `high`
- **THEN** the row's instrument renders `High`

#### Scenario: Capitalizing a value whose first letter is already uppercase

- **WHEN** a format carries `$thinking|capitalize` and the level is `HIGH`
- **THEN** the row's instrument renders `HIGH`, because only the first character changes

#### Scenario: Upper and lower

- **WHEN** a format carries `$thinking|upper` for `high` and another carries `$thinking|lower` for
  `HIGH`
- **THEN** the first renders `HIGH` and the second `high`

#### Scenario: A mutation that changes the value's width

- **WHEN** a format carries `$model|upper` and the model's value carries `ß`
- **THEN** the row's instrument renders the upper-cased value, with the width the mutation gives it

#### Scenario: A value the format does not mutate

- **WHEN** a format carries no string modifier
- **THEN** the value renders character for character

#### Scenario: No mutation written here

- **WHEN** the shipped source is inspected
- **THEN** every string mutation a modifier performs is a call into the declared dependency

#### Scenario: The dependency pi installs

- **WHEN** the package's manifest is inspected
- **THEN** the dependency the string mutations come from is `lodash-es`, and the manifest declares no
  dependency this change adds

### Requirement: An unknown modifier rejects the document when it is read

A modifier the extension does not implement MUST reject the document when it is read, naming the
instrument and the modifier, the way a variable Jefferson does not provide does. The rejection MUST
happen at read time, not at render time, so a misspelling never renders as literal text.

#### Scenario: A modifier the extension does not implement

- **WHEN** an instrument's format carries `|bd` and the extension implements no modifier by that
  name
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

#### Scenario: Nothing renders before the rejection

- **WHEN** a document whose format carries an unknown modifier is read
- **THEN** the rejection happens there, so that instrument never renders those characters as literal
  text

### Requirement: An instrument's label is placed in front of its format

Every instrument MUST accept a string `label` option, rendered as literal text in front of its format.
Whitespace at the front and back MUST be removed, after control characters collapse to spaces. When
both are non-empty, a one-column gap MUST separate them. A configured label empty after the trim MUST
replace the default label with none. Source: `michael-council-rulings.md` M9.

#### Scenario: A label with no trailing whitespace gets a gap

- **WHEN** `model` is configured with the label `ctx` and the format `$model`, and the model is known
- **THEN** the row's instrument renders `ctx`, one blank column, then the model id

#### Scenario: A label in front of a configured format

- **WHEN** `model` is configured with the label `🧠` and the format `$model`
- **THEN** the row's instrument renders `🧠`, one gap, then the model id

#### Scenario: Every instrument that has a label gets the gap

- **WHEN** any instrument is configured with a non-empty label, its data are known and its format is
  non-empty
- **THEN** one blank column lies between the label and the content, whichever instrument it is

#### Scenario: A label that ends in a space gets one gap

- **WHEN** `model` is configured with the label `🧠 ` and the format `$model`, and likewise `🤔 ` and
  `🔋 ` on their instruments
- **THEN** each row's instrument renders its label, one gap, then the content, never two blank columns

#### Scenario: The default thinking label keeps its text

- **WHEN** `thinking` is configured with nothing and the level is `high`
- **THEN** the row's instrument renders `Thinking: High`, with one gap between the colon and the level

#### Scenario: A label that ends in a control character

- **WHEN** an instrument's label ends in a newline, which collapses to a space, and its format is
  `$model`
- **THEN** that space is removed as trailing whitespace and the row's instrument renders the label,
  one gap, then the content

#### Scenario: An empty label replaces the default label

- **WHEN** `thinking` is configured with `label: ""` and the default format, and the level is `high`
- **THEN** the row's instrument renders only the styled `High`, with no `Thinking:` and no leading gap

#### Scenario: A whitespace-only label replaces the default label

- **WHEN** `thinking` is configured with `label: "   "` and the default format, and the level is `high`
- **THEN** the row's instrument renders only the styled `High`, with no `Thinking:` and no leading gap

#### Scenario: A label in front of the default format

- **WHEN** an instrument is configured with a label and no format
- **THEN** the row's instrument renders the label, a gap, then that instrument's default format

#### Scenario: An unknown datum suppresses the label

- **WHEN** an instrument holds a label and the store reads a datum its format names as unknown
- **THEN** the row's instrument renders nothing, with no label and no gap

#### Scenario: An empty format leaves the label alone

- **WHEN** a datum is known, the instrument is configured with the label `🤔` and the format `""`
- **THEN** the row's instrument renders `🤔` and nothing after it, no gap included

#### Scenario: A whitespace-only format counts as empty

- **WHEN** a datum is known, the instrument is configured with the label `🤔` and the format `"   "`
- **THEN** the row's instrument renders `🤔` and nothing after it, no gap included

#### Scenario: A dollar sign in a label

- **WHEN** an instrument's label is `$thinking` and its format is non-empty
- **THEN** the row's instrument renders the characters `$thinking`, a one-column gap, then the content,
  and substitutes no variable

#### Scenario: Control characters in a label

- **WHEN** an instrument's label carries a newline and a C1 control character between other text
- **THEN** the row's instrument renders on one line, each control character replaced by one space

#### Scenario: The label takes the instrument's style

- **WHEN** an instrument is configured with the label `Q` and the style `{"fg": "accent"}`
- **THEN** the label is styled with the theme's `accent` foreground, as the format's own text is

#### Scenario: The gap takes the label's style

- **WHEN** an instrument is configured with the label `Q`, the format `$contextPercent` and the style
  `{"bg": "selectedBg"}` (or `{"underline": true}`), and its data are known
- **THEN** the background (or underline) runs unbroken from the label across the gap

#### Scenario: The label takes width from a bar

- **WHEN** `context` is configured with the label `ab` and the format
  `$contextPercent $bar(contextPercent)` in a row 20 columns wide
- **THEN** the bar takes the width the label, the gap and the format leave

#### Scenario: A narrow cell clips the gap with the rest

- **WHEN** a row is narrower than the label, the gap and the content together
- **THEN** the row renders no more columns than it was given, clipped at its end as any text is

#### Scenario: The label is not a variable

- **WHEN** a format names `$label`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the variable

#### Scenario: A label that is not a string

- **WHEN** an instrument's `label` is a number or an object
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the option

### Requirement: A shipped instrument's default label renders as a configured label does

Every shipped instrument that displays a datum MUST declare a default label and render it as literal
text in front of the format that binds, configured or default, with the one gap, so `format: ""`
renders the label alone. `blank` MUST declare no default label. A configured `label` replaces it and
`""` removes it, as "An instrument's label is placed in front of its format" states.

#### Scenario: The default label in front of the default format

- **WHEN** a shipped instrument declares a default label, nothing configures it, and its data are known
- **THEN** the cell renders the default label, one gap, then the default format's text

#### Scenario: The default label in front of a configured format

- **WHEN** `path` is configured with the format `$path!` and no label, and its data are known
- **THEN** the cell renders `Path:`, one gap, then `pi-jefferson!`

#### Scenario: An empty format leaves the default label alone

- **WHEN** `context` is configured with `format: ""` and no label, and its data are known
- **THEN** the cell renders `Context:` and nothing else

#### Scenario: No label over an absent datum

- **WHEN** an instrument declares a default label and a datum, its format names that datum, and the
  store reads it as unknown
- **THEN** the cell renders nothing, with no default label and no gap

#### Scenario: The thinking default is the template

- **WHEN** `thinking` is configured with nothing and the level is `high`
- **THEN** the cell renders `Thinking: High`, the default label `Thinking:`, one gap, then the level

#### Scenario: blank has no default label

- **WHEN** a cell holds `blank` and nothing configures its label
- **THEN** the cell renders `blank`'s placeholder text with no label, and `blank` configured with the
  format `""` and no label renders nothing, not a lone label

#### Scenario: Every datum-showing instrument has a default label

- **WHEN** the shipped instruments are inspected
- **THEN** each one that displays a datum declares a default label, so a new instrument added for a
  datum arrives with one

### Requirement: Two neighbouring instruments can read as one at the row's right edge

A row MUST be able to place two instruments so that only the joint separates their text, the second
one's text ends at the row's right edge, and another instrument's text starts at the row's left edge.
The space between the two MUST NOT grow with the row's width. The joint is one column, between two
non-empty content-sized cells with no spare room between them; there is none beside a fill cell, nor
where an absorbing cell's spare columns land.

#### Scenario: A working directory at the left, two instruments together at the right

- **WHEN** a row of `path`, `model` and `thinking` renders at 132 columns, with `model` and `thinking`
  right-aligned and neighbouring
- **THEN** the `path` text starts at the row's first column, the `thinking` text ends at column 132,
  and the `model` text ends one column before the `thinking` text starts

#### Scenario: The row is narrower

- **WHEN** the same row renders at 80 columns and the `path` text still fits
- **THEN** the `thinking` text ends at column 80 and the `model` text still ends one column before the
  `thinking` text starts

### Requirement: A row spans the full width however its cells are sized

Every column of a row's line MUST be allocated, at any width and whatever its cells hold: a
right-aligned last cell's text MUST end at the window's edge. Composition and allocation of the row's
columns MUST stay pi-tui's, and the extension MUST NOT pad the composed line itself.

#### Scenario: Content narrower than the row

- **WHEN** a row whose cells hold short text renders at 100 columns
- **THEN** the line is 100 columns wide, nothing at its right edge is left unallocated, and a
  right-aligned last cell's text ends at column 100

#### Scenario: The terminal is resized

- **WHEN** the same row renders again at 90 columns
- **THEN** the line is 90 columns wide, spanning the new width

### Requirement: A width-taking bar stays accounted for in a row's geometry

An instrument's `$bar(name)` MUST keep taking exactly the columns the rest of its format leaves in the
row, and MUST shrink to nothing when none are left. The row's width MUST NOT be derived from the bar's
own output, and a row holding a bar MUST still span the full width in one line. Source:
`michael-council-rulings.md` M9.

#### Scenario: A bar in a row with other cells

- **WHEN** a row of a left-aligned `path` and a `context` whose format is
  `$contextPercent $bar(contextPercent)` renders at 80 columns
- **THEN** the line is one line of 80 columns, and the bar fills only the columns its own row leaves
  after the rest of the format

#### Scenario: A bar with no room

- **WHEN** the instrument holding `$bar(name)` has no columns left after the rest of its format
- **THEN** the bar draws nothing and the row is still one line spanning the full width

### Requirement: Cell widths are measured in terminal columns

Any width a row derives from a cell's content MUST be the visible terminal columns of that content,
unclipped and unpadded, label and gap included, never code units, so that a wide glyph or an escape
sequence neither moves a neighbour nor makes a cell overrun.

#### Scenario: A wide-glyph label

- **WHEN** a cell's label is the emoji `🧠`, which occupies two columns, followed by its gap and its text
- **THEN** a neighbouring cell's text starts after all of those visible columns

#### Scenario: Styled text

- **WHEN** a cell's text carries style escape sequences
- **THEN** the position of a neighbouring cell's text is the same as it would be with unstyled text of
  the same visible width

### Requirement: The footer has space between its rows and none above the first

By default the footer MUST render one empty line between each pair of rows and none above its first
row. Each empty line MUST be an unstyled empty string, in the footer's stack and in no row or cell. A
footer of one row MUST render that row alone, one line.

#### Scenario: Two rows

- **WHEN** the configuration declares two rows and sets no `rowGap`
- **THEN** the footer renders row one, an empty line, row two, three lines, and the empty line is
  `""` with none of a row's framing

#### Scenario: One row

- **WHEN** the configuration declares one row, or none and the default row renders, and sets no
  `rowGap`
- **THEN** the footer renders that row alone, one line, with no empty line above it

### Requirement: A variable can declare forms

A variable MAY declare forms: named ways of showing its datum. The bare variable hands out its own
value, which MAY also be named as a form. A form MUST be written `|name` directly after its variable,
before any other modifier, once, and anywhere that variable is named. Elsewhere the order in "A
foreground colour of the theme is a modifier" decides it, and the name is refused there. A form
selects a value, not text.

#### Scenario: A form with another modifier after it

- **WHEN** `path` is configured with the format `$path|relative|bold`
- **THEN** the variable renders its relative form, bold

#### Scenario: A form after literal text

- **WHEN** an instrument's format carries `hello|base`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `|base`

#### Scenario: A form on a variable that does not declare it

- **WHEN** `model` is configured with the format `$model|base`
- **THEN** the document is rejected, the default row renders, and the warning names `model` and
  `|base`

#### Scenario: A form after another modifier

- **WHEN** `path` is configured with the format `$path|bold|absolute`
- **THEN** the document is rejected, and the warning names `path` and `|absolute`

#### Scenario: A form after a colour

- **WHEN** `path` is configured with the format `$path|accent|relative`
- **THEN** the document is rejected, and the warning names `path` and `|relative`, because a colour is
  a modifier and a form comes before any modifier

#### Scenario: Two forms on one variable

- **WHEN** `path` is configured with the format `$path|base|absolute`
- **THEN** the document is rejected, and the warning names `path` and `|absolute`

#### Scenario: An extension's variable in another instrument

- **WHEN** taiknr declares the form `compact` on its variable `tokensWithheld` and a document
  configures `model` with the format `$taiknr.tokensWithheld|compact`
- **THEN** the row renders that form, because a form belongs to the variable that declares it

### Requirement: The branch instrument

The extension MUST implement a `branch` instrument whose formats name the shared `$branch`, the git
branch the host reports, with the default label `Branch:` and `$branch` as its default format. A
detached HEAD renders as the host reports it, `detached`. A directory that is not a repository is
unknown.

#### Scenario: A named branch

- **WHEN** a row places `branch`, nothing configures it and the store holds `main`
- **THEN** it renders `Branch: main`

#### Scenario: A detached HEAD

- **WHEN** the store holds `detached`
- **THEN** the row renders `Branch: detached`

#### Scenario: Not a repository

- **WHEN** the host reports no branch, `null`, and a row places `branch`
- **THEN** the row renders nothing, with no `Branch:` label and no gap

### Requirement: The session instrument

The extension MUST implement a `session` instrument whose formats name the shared `$sessionName`,
the session's name, with the default label `Session:` and `$sessionName` as its default format. A
session with no name, or whose name was cleared, is unknown.

#### Scenario: A named session

- **WHEN** a row places `session`, nothing configures it and the store holds `refactor footer`
- **THEN** it renders `Session: refactor footer`

#### Scenario: An unnamed session

- **WHEN** the host reports no session name and a row places `session`
- **THEN** the row renders nothing, with no `Session:` label and no gap

#### Scenario: A cleared name

- **WHEN** a session's name is cleared and the host reports it as undefined
- **THEN** the row placing `session` renders nothing from the next render

#### Scenario: A retired name

- **WHEN** a document configures `session` with the format `$name`
- **THEN** the document is rejected, and the warning names the instrument and `name`, because the
  session's name is `$sessionName`

### Requirement: The status instrument

The extension MUST implement a `status` instrument whose formats name the shared `$status`, the
footer text other extensions set, with the default label `Status:` and `$status` as its default
format. The resolver MUST order statuses by key, collapse each one's whitespace and newlines to one
space, drop those left empty and join the rest by one space.

A status's own terminal sequences are stripped; the instrument's style colours it. No statuses left
is unknown.

#### Scenario: Several statuses

- **WHEN** the host holds the statuses `b: "idle"` and `a: "3 tasks"` and a row places `status`
- **THEN** it renders `Status: 3 tasks idle`

#### Scenario: A status with a newline

- **WHEN** a status's text is `building\n  3 files`
- **THEN** the row renders `Status: building 3 files` on one line

#### Scenario: No statuses

- **WHEN** the host holds no statuses and a row places `status`
- **THEN** the row renders nothing, with no `Status:` label and no gap

#### Scenario: A status that collapses to nothing

- **WHEN** the only status's text is whitespace and newlines
- **THEN** the row renders nothing, as with no statuses

### Requirement: The notice instrument

The extension MUST implement a `notice` instrument whose formats name the shared `$notice`, with the
default label `Notice:` and the default format `$timed(notice, 10)`, the default this change inherits.
Its text MUST stay on one line and MUST NOT depend on the width. It MUST declare no `seconds` option.
Its default renders nothing, label included, while the notice is unknown or past its time, because the
timed piece is that format's whole content ("A hidden piece takes nothing with it").

#### Scenario: The default notice cell

- **WHEN** a row places `notice`, nothing configures it, and the store holds
  `Cache miss: 125k tokens re-billed`
- **THEN** the row renders `Notice: Cache miss: 125k tokens re-billed`, and it keeps rendering it for
  ten seconds, the number the default format writes

#### Scenario: No notice to show

- **WHEN** no notice has arrived, or the session was replaced
- **THEN** the row renders nothing, with no `Notice:` label and no gap, because the timed piece hands
  out nothing and nothing else of the format renders

#### Scenario: The same text at any width

- **WHEN** the instrument hands out its text at width 0 and again at width 200
- **THEN** both are the same text, because a notice's text does not depend on the width

#### Scenario: A cell narrower than the notice

- **WHEN** the notice's text is wider than the row given to it
- **THEN** the row stays one line and clips the text at its end, as it clips any instrument's

#### Scenario: A notice beside a fill cell

- **WHEN** a notice arrives in a row that also holds a `blank` or a bar
- **THEN** the row re-seats at the notice's width, the fill instrument gives up those columns, and it
  takes them back when the timed piece stops showing the notice

#### Scenario: A document's own visible time

- **WHEN** the document configures `notice` with the format `$timed(notice, 3)`
- **THEN** the notice shows for three seconds, because the visible time is the number in the format

#### Scenario: The retired option

- **WHEN** the document gives `notice` `seconds: 8`
- **THEN** the document is rejected, the default row renders, and the warning names `notice` and
  `seconds`, because the instrument declares no such option

#### Scenario: A custom instrument naming the notice

- **WHEN** a document defines `llm` with the format `$model $timed(notice, 8)` and the store holds a
  notice
- **THEN** that row shows the model and the notice, because `$notice` is a shared variable and not the
  `notice` instrument's own

#### Scenario: A custom instrument alone hides the notice

- **WHEN** a document defines `llm` with the format `$timed(notice, 8)`, a row places `llm` and no row
  places `notice`, a notice arrives, and the render's instant is eight seconds past it
- **THEN** the row renders nothing, and one repaint showed the hide, because the feed ran for the
  placed format that named `$notice`, and the piece's own expiry requested the repaint

#### Scenario: Two instruments hide the notice in one render

- **WHEN** a row places `notice` and another places `llm` with the format `$timed(notice, 8)`, and the
  instant both pass
- **THEN** both rows render nothing in the same render, because the instant belongs to the datum

#### Scenario: A notice format with no timed piece

- **WHEN** the document configures `notice` with the format `$notice`, a notice arrives, and ten
  seconds pass
- **THEN** the row still renders the notice, because only a timed piece has a visible time

### Requirement: A timed visual shows and hides a datum

A visual under `components/visuals/` MUST show a datum's text while the render's instant is before its
last-change instant plus the format's seconds, and MUST hand out nothing — `undefined`, not an empty
string — at or after it, or when the datum or an instant is missing. It MUST import no source file of
this package and MUST NOT hold time, read a clock, subscribe to an event or keep configuration. A
format places it as "$timed names the variable it shows and for how long" says.

#### Scenario: Before the instant

- **WHEN** the render's instant is one millisecond before the instant a piece's seconds run out
- **THEN** the visual hands out the datum's text unchanged, and the row renders it

#### Scenario: At the instant

- **WHEN** the render's instant is the instant the piece's seconds run out
- **THEN** the visual hands out nothing, so the piece renders nothing

#### Scenario: An instant the reading does not carry

- **WHEN** the datum carries no last-change instant, or the render has no instant
- **THEN** the visual hands out nothing, and the piece renders nothing

#### Scenario: A value that changes restarts the count

- **WHEN** the datum's value changes four seconds into a ten-second piece
- **THEN** the piece shows for ten more seconds, counted from the change, because the count starts at
  the datum's last change

#### Scenario: The instrument mixes it in

- **WHEN** the `notice` instrument renders while its notice's seconds have not run out
- **THEN** the row renders the notice, and once they have run out the same row renders nothing, because
  the instrument's format is the one piece that showed it

#### Scenario: The visual imports nothing

- **WHEN** the imports of the timed visual under `components/visuals/` are listed
- **THEN** none names another source file of this package

### Requirement: The default text is pi's text for its kind

Unconfigured, each kind's default format MUST render exactly the text pi's transcript notice draws for
that kind, in pi's wording, with the count pi's `formatTokens` draws and the cost suffix pi appends.
That default MUST NOT come from the formatter the cells share, which keeps one decimal up to 100,000
where pi rounds to a whole thousand from 10,000 up.

#### Scenario: A cache miss with a cost

- **WHEN** a miss re-bills 125,300 tokens at a cost of $0.38
- **THEN** the cell renders `Notice: Cache miss: 125k tokens re-billed (~$0.38)`

#### Scenario: A miss too cheap for the suffix

- **WHEN** the same miss costs less than a cent
- **THEN** the notice reads `Cache miss: 125k tokens re-billed`, with no cost suffix

#### Scenario: A miss in the ten-thousands

- **WHEN** a miss re-bills 20,000 tokens
- **THEN** the notice reads `Cache miss: 20k tokens re-billed`, because pi rounds to whole thousands
  from 10,000 up

#### Scenario: A miss after a model switch

- **WHEN** the notice's variant is a model change
- **THEN** the notice reads `Cache miss after model switch: 125k tokens re-billed`

#### Scenario: A miss after an idle

- **WHEN** the notice's variant is an idle of six minutes
- **THEN** the notice reads `Cache miss after 6m idle: 125k tokens re-billed`, because the default
  writes `$idle\m` and `\` escapes the `m` after the bare minutes

#### Scenario: A compaction's usage

- **WHEN** the store holds 125,300 billed tokens at a cost of $0.38 for a compaction
- **THEN** the cell renders `Notice: Compaction: 125k tokens billed (~$0.38)`

#### Scenario: A branch summary's usage

- **WHEN** the store holds 125,300 billed tokens for a branch summary
- **THEN** the cell renders `Notice: Branch summary: 125k tokens billed`

#### Scenario: Dropped thinking blocks

- **WHEN** two thinking blocks were dropped during provider recovery
- **THEN** the cell renders `Notice: Anthropic dropped 2 thinking blocks (details in session)`, and the
  notice's kind is `thinking`

#### Scenario: One dropped thinking block

- **WHEN** one thinking block was dropped during provider recovery
- **THEN** the cell renders `Notice: Anthropic dropped 1 thinking block (details in session)`, because
  pi chooses the noun by the count and the count of one is its own kind, `thinkingOne`

#### Scenario: The kind carries the number and the text carries the noun

- **WHEN** two thinking blocks were dropped and the notice's kind is `thinking`
- **THEN** the value `$blocks` is `2`, and the default text supplies `thinking blocks`

### Requirement: A notice takes the colour pi gives its kind

A notice's text MUST take the theme's `warning` foreground, the colour pi gives every kind this change
ships, unless the instrument's format names a colour for `$notice`, and MUST NOT change colour, text
or columns while the notice shows.

#### Scenario: A cache-miss notice

- **WHEN** the store holds a cache-miss notice
- **THEN** the cell's text renders in the theme's `warning` foreground

#### Scenario: Any other kind

- **WHEN** the store holds a compaction, branch-summary or dropped-thinking notice
- **THEN** its text renders in `warning` too, because pi colours every kind this change ships so

#### Scenario: A colour in the format

- **WHEN** the document configures `notice` with the format `$notice|accent` and the store holds a
  cache-miss notice
- **THEN** the notice's text renders in `accent`, and its text and columns are as they are without a
  colour

### Requirement: A rows list is the only way to declare rows

The configuration document MAY carry a top-level `rows` list, the only way to declare rows; each
member MUST be a row written as a list of entries, and a member written as an object MUST be
rejected. A top-level `cells`, `id` or `distribution` MUST be rejected with or without `rows`, and
the message MUST show the `rows` form. A document with neither `rows` nor one of those keys MUST
render the default row.

#### Scenario: Rows in a list

- **WHEN** the configuration carries a `rows` list of row lists
- **THEN** parsing yields one row per member, in the order given

#### Scenario: A row written as an object

- **WHEN** a member of `rows` is an object rather than a list — a row the way it was written before
  this change, or a flat list of entries written one bracket short
- **THEN** the configuration is rejected, the default row renders, and the warning says each row is
  a list and shows the whole form `{"rows": [[{"instrument": "model"}]]}`

#### Scenario: A lone `distribution`

- **WHEN** the document carries a top-level `distribution` and no `rows`, which 0.12.0 read as a
  one-row document
- **THEN** the configuration is rejected, the default row renders, and one warning shows the `rows`
  form and says to drop the top-level `id` or `distribution` it carries

#### Scenario: A lone `id`

- **WHEN** the document carries a top-level `id` and no `rows`
- **THEN** the configuration is rejected, the default row renders, and the warning shows the `rows`
  form and says to drop the top-level `id` or `distribution` it carries

#### Scenario: A lone `cells`

- **WHEN** the document carries a top-level `cells` and no `rows`
- **THEN** the configuration is rejected, the default row renders, and the warning shows the `rows`
  form, so the user sees the shape that replaces the key

#### Scenario: A top-level `cells` beside `rows`

- **WHEN** the document carries a top-level `cells` and a `rows` list together
- **THEN** the configuration is rejected, the default row renders, and the warning shows the `rows`
  form

#### Scenario: One message for every retired key

- **WHEN** the document carries more than one retired top-level key, such as `cells` beside a
  top-level `id`
- **THEN** the configuration is rejected, and a single warning serves them all — the `rows` form it
  shows replaces the retired row key, and it says to drop the top-level `id` or `distribution` — so
  a user fixes every retired key in one edit

#### Scenario: rows is not a list

- **WHEN** the document's `rows` value is not a list — an object, a string, a number or null
- **THEN** the configuration is rejected, the default row renders, and the warning names `rows` and
  the reason

#### Scenario: An empty rows list

- **WHEN** the document's `rows` list is empty, alone or beside settings
- **THEN** the document is accepted with no warning, and the default row renders

#### Scenario: No rows declared

- **WHEN** the document carries no `rows` and no retired key — nothing at all, only `instruments`,
  only `rowGap`, or both
- **THEN** the default row renders

### Requirement: A row's entries are its cells and their places

A row MUST be a list of entries, and the first ten of them MUST be the row's cells, in their order.
An entry MUST be an object whose `instrument` is a non-empty string, and MAY carry `align`; a key it
carries that the extension does not recognise MUST be rejected, naming that key. An empty row MUST
be rejected. A list longer than ten MUST be truncated to ten, not rejected, and every entry in it
MUST still be validated.

#### Scenario: A row of three entries

- **WHEN** a declared row places 3 entry objects in its list
- **THEN** the row renders 3 cells, each holding the instrument its entry names

#### Scenario: A row above the ceiling

- **WHEN** a declared row places 12 entry objects in its list
- **THEN** the row renders the first 10 cells and the configuration is accepted

#### Scenario: An empty row

- **WHEN** a declared row is an empty list
- **THEN** the configuration is rejected, the default row renders, and the warning says the row is
  empty

#### Scenario: An entry that is not an object

- **WHEN** a declared row carries an entry that is not an object — a string, a number, an array or
  null
- **THEN** the configuration is rejected, the default row renders, and the warning says the entry is
  not an object and names the spelling to write, `{"instrument": "model"}`

#### Scenario: Entries past the ceiling are still validated

- **WHEN** a declared row carries more than ten entries and an entry past the tenth is malformed, or
  names an instrument the extension does not implement
- **THEN** the ceiling applies to the list's length only: a malformed entry is still rejected, and an
  unknown instrument name still warns though its cell does not render

#### Scenario: An entry that carries no instrument

- **WHEN** a declared row carries an entry object with no `instrument` key
- **THEN** the configuration is rejected, the default row renders, and the warning says no
  `instrument` is named

#### Scenario: An instrument that is not a name

- **WHEN** a declared row carries an entry whose `instrument` is not a string, or is an empty string
- **THEN** the configuration is rejected, the default row renders, and the warning names the reason

#### Scenario: An entry with a key the extension does not recognise

- **WHEN** a declared row carries an entry with a key the extension does not recognise — the retired
  `distribution`, the declined `width`, or a misspelling such as `aling`
- **THEN** the configuration is rejected, the default row renders, and the warning names the key

### Requirement: An entry names the instrument its cell renders

A row's keys are in instrument order. The `instrument` of a key MUST name the instrument its row
renders, as the document configures that name or with its declared defaults, and the extension MUST
NOT take an instrument from any other source. A name the document neither defines nor an instrument
has registered MUST render `blank` and MUST get its warning only after startup completes, because an
instrument may still register; the warning MUST name it. The row's other keys MUST render theirs.

#### Scenario: A row that names its instruments

- **WHEN** a declared row's list holds key objects
- **THEN** each renders the instrument its key names, in the order given

#### Scenario: An instrument the extension does not implement

- **WHEN** a declared row's entry names `taiknr.savings`, which no extension has registered
- **THEN** the document is accepted, the warning reads `row 3: "taiknr.savings" is not a known
  instrument` after startup has completed, placed by its row and never by the entry's position, and
  that entry renders `blank` while the row's other entries render theirs

#### Scenario: One unknown name in two rows

- **WHEN** two rows each carry an entry naming `taiknr.savings`
- **THEN** the document is accepted, and the name is reported once for each row, in row order

#### Scenario: One unknown name twice in one row

- **WHEN** one row carries `taiknr.savings` at two positions, and nothing else names it
- **THEN** the document is accepted, and the name is reported once for that row

#### Scenario: One configuration, two cells holding it

- **WHEN** the document configures an instrument once and two rows each name it
- **THEN** both render it as configured, because an instrument's configuration comes from its name and
  not from the key that names it

#### Scenario: A name that registers during the session

- **WHEN** an entry names an instrument no extension has registered when the footer is installed, and
  an extension registers it before the session ends
- **THEN** that entry renders the instrument from the next render on with the instrument's own width
  behaviour, the registration requests the one repaint that shows it, and no restart is needed

#### Scenario: A name the document defines

- **WHEN** a declared row's entry names `llm` and the document defines it
- **THEN** that entry renders the definition and no warning names it, because the document provides
  that name

### Requirement: A rejection locates its offender by row and position

A message that rejects one entry MUST place it by its row and by its position in that row, written
`row 1, instrument 2`. A message that rejects a row rather than one entry MUST place it by its row
alone, written `row 3`. Both numbers MUST count from 1, so the first row is row 1 and its first
entry is instrument 1.

#### Scenario: The first row and its first entry

- **WHEN** the first entry of the first row is malformed
- **THEN** the warning carries the placement `row 1, instrument 1:`

#### Scenario: A later row and a later entry

- **WHEN** the second entry of the third row is malformed
- **THEN** the warning carries the placement `row 3, instrument 2:`

#### Scenario: An entry past the tenth

- **WHEN** the twelfth entry of the second row is malformed
- **THEN** the warning carries the placement `row 2, instrument 12:`, because the position counts
  every entry in the list

#### Scenario: A row with no one entry to blame

- **WHEN** a row is malformed as a whole, because it is an empty list or not a list
- **THEN** the warning carries the placement `row 2:` for the second row, and names no entry

### Requirement: Cell text is the instrument its entry names

Every cell MUST hold an instrument, and a cell's content MUST be what its instrument renders: its
format with its variables substituted. `blank` is an instrument whose default format is the fixed
placeholder text; it is what the default row's ten cells hold. A cell's instrument MAY be one
Jefferson implements or one an extension registers.

#### Scenario: Rendering a row

- **WHEN** a row renders
- **THEN** every cell in it holds an instrument and contains the text that instrument resolves to

#### Scenario: Contributing cell content

- **WHEN** an extension supplies the text a row's entry shows
- **THEN** it registers an instrument, and the document names that instrument

### Requirement: A cell takes the width its content needs

By default a row's instrument MUST take the width its content needs, except a `blank`, a `spacer` or
a `$bar(name)` instrument, which MUST fill and share the spare columns, the remainder to the earliest.
With none, they go to the last left-aligned non-empty instrument, else the first non-empty one, else
the first, even when empty; an empty instrument MUST otherwise take none. The joint MUST give way
before any content does. Source: `2026-11-29-shared-variables` M9; `owner-rulings.md` R15.

#### Scenario: The default gives each cell what its content needs

- **WHEN** a row of `path`, `model` and `thinking` renders at 132 columns, `path` left-aligned and
  the other two right-aligned
- **THEN** `model` and `thinking` each occupy the width of their text, and `path` takes every other
  column except the one between `model` and `thinking`

#### Scenario: Joel's second row keeps its thirds

- **WHEN** a row of two `blank` instruments and a right-aligned `context` holding
  `$bar(contextPercent)` renders at 100 columns
- **THEN** the instruments occupy 34, 33 and 33 columns, and the bar fills the width its own third
  leaves

#### Scenario: A blank cell and a bar cell fill

- **WHEN** a row of a `blank` instrument, a `model` instrument and a `$bar(contextPercent)` instrument
  renders at 90 columns
- **THEN** the `model` occupies only its text's width, and the `blank` and the bar instrument share
  every other column, differing by at most one

#### Scenario: An empty cell takes no column

- **WHEN** a row of a left-aligned `path`, a right-aligned `model` and a last left-aligned instrument
  whose text renders nothing is rendered at 80 columns
- **THEN** the empty instrument occupies 0 columns, and the spare columns go to the `path`, so the
  empty instrument's presence does not change where any text sits

#### Scenario: A row whose cells all render nothing

- **WHEN** a row of `model` and `thinking` instruments, with no fill instrument, renders at 80
  columns before either datum is known
- **THEN** the first instrument, though empty, takes the spare columns, and the row renders one line
  80 columns wide

#### Scenario: No joint beside an absorbing cell

- **WHEN** a left-aligned `path` absorbs the spare columns beside a right-aligned `model`
- **THEN** only those spare columns separate their texts, and the `model` occupies exactly its text's
  width

#### Scenario: No joint beside a fill cell

- **WHEN** a row of a `model`, a `blank` and a `thinking` renders at a width equal to the sum of the
  two texts' widths
- **THEN** the two texts abut, no joint is added beside the `blank`, and neither text is shortened

#### Scenario: A joint beside an absorbing cell at the margin

- **WHEN** a row of a left-aligned `path`, a right-aligned `model` and a right-aligned `thinking`
  renders at one column more than its three texts' widths
- **THEN** the `thinking` text keeps its joint, the `path` text abuts the `model`, and no text is
  shortened

#### Scenario: The joints collapse together

- **WHEN** the same row renders at exactly its three texts' widths
- **THEN** no joint remains anywhere in it, no text is shortened, and the row is one line

#### Scenario: The joint collapses before content does

- **WHEN** two adjacent content-sized instruments have text that fits the row only without the one
  column between them
- **THEN** the row is one line, the joint is gone, and neither text is shortened

#### Scenario: The terminal is resized

- **WHEN** the same row renders again at a different width
- **THEN** its instruments take the widths that rule gives at the new width, and none keeps a width
  it was given at the previous one

#### Scenario: Composition and allocation are the host's

- **WHEN** a row's instruments are composed into a line
- **THEN** the composition, the child iteration and the allocation of the columns are pi-tui's, and
  the extension pads nothing onto the composed line

### Requirement: rowGap sets the space between declared rows

The configuration document MAY carry a top-level `rowGap` beside `rows`, whose value MUST be a whole
number from 0 to 3 and sets the empty lines between each pair of rows and nothing above row one;
absent leaves the default space. `rowGap: 0` MUST render no empty line between rows. Any other
value MUST reject the document, name `rowGap` and the value in the warning, and render the default
row.

#### Scenario: A larger gap

- **WHEN** the document sets `rowGap` to `2` and declares two rows
- **THEN** the footer renders row one, two empty lines, row two, four lines

#### Scenario: The largest gap

- **WHEN** the document sets `rowGap` to `3` and declares two rows
- **THEN** the configuration is accepted and the footer renders three empty lines between the rows
  and none above row one

#### Scenario: A gap of zero

- **WHEN** the document sets `rowGap` to `0` and declares two rows, or one
- **THEN** the footer renders the rows and no empty line between them, and nothing above row one

#### Scenario: A gap that is not a whole number from 0 to 3

- **WHEN** the document sets `rowGap` to `-1`, `1.5`, `"1"`, `null`, `4` or `1e21`
- **THEN** the configuration is rejected, the default row renders, and the warning names `rowGap`
  and the value

#### Scenario: A misspelt key

- **WHEN** the document carries `rowgap` or another key the reader does not know
- **THEN** it is ignored without a warning, as every unknown document key is, and the default space
  renders

### Requirement: A bare name means the default instrument of that name

In a row's entry and in the `instruments` block, a bare name MUST mean the instrument of that name
Jefferson provides: the document's own definition when it makes one, else the `jefferson.default.*`
instrument of that name. A provided instrument MUST have no bare shorthand, so a bare name MUST NOT
reach a name an extension registered.

#### Scenario: A bare name in a row

- **WHEN** a row's entry names `path`
- **THEN** the row renders the instrument registered as `jefferson.default.path`

#### Scenario: A bare name the document defines

- **WHEN** the document defines `llm` and a row's entry names `llm`
- **THEN** the row renders the definition, and no registered instrument answers to that name

#### Scenario: A bare name in the instruments block

- **WHEN** the `instruments` block configures `path` and a row's entry names
  `jefferson.default.path`
- **THEN** the one configuration applies, because both spellings name one instrument

#### Scenario: One instrument in two spellings, two rows

- **WHEN** one row's entry names `notice` and another row's entry names `jefferson.default.notice`
- **THEN** both rows render that one instrument with its one configuration, one visible time and one
  expiry, because both spellings name one instrument

#### Scenario: No shorthand for a provided instrument

- **WHEN** a row's entry names `savings` and the only registered `savings` belongs to taiknr
- **THEN** the entry renders as a name nothing provides does

### Requirement: A provided instrument takes only the options Jefferson implements

A provided declaration MAY name `defaultLabel`, `fills`, `options` and `defaultFormat`. A provided
instrument takes `thresholds`, `fill` or `formats` only when its declaration names it in `options` and
its formats support it: a drawn bar for the first two, a composed variable for `formats`. `seconds`
MUST stay unoffered, and a key it does not take, under its name in the `instruments` block, MUST
refuse that instrument alone. Source: `michael-council-rulings.md` M7, M13, M16.

#### Scenario: An option a provided instrument does not take

- **WHEN** the `instruments` block gives a provided instrument an option its declaration does not name
- **THEN** only that instrument is refused, its rows render `blank`, and one warning names the
  instrument and the option

#### Scenario: A provided instrument's formats

- **WHEN** a provided declaration names `formats` and its format names a composed variable
- **THEN** the option is accepted and the document's kind texts apply

#### Scenario: A provided instrument's thresholds

- **WHEN** a provided instrument's format draws `$bar(taiknr.pct)`, its declaration names
  `options: ["thresholds", "fill"]`, and the `instruments` block gives it a threshold at 50 setting a
  fill
- **THEN** from 50 that fill colours the bar, and the rest of the threshold rules hold as they do for
  Jefferson's own instrument

#### Scenario: A provider that names thresholds alone

- **WHEN** a provided instrument whose format draws `$bar(taiknr.pct)` declares
  `options: ["thresholds"]`, and the block gives it a threshold at 50 setting a label
- **THEN** that label applies from 50, and no default colour reaches the fill at any reading, because
  a configured list replaces the defaults whole whether or not the provider names `fill`; the fill
  takes only what the state's effective `style` gives it

#### Scenario: A provider that names fill alone

- **WHEN** a provided instrument whose format draws `$bar(taiknr.pct)` declares `options: ["fill"]`,
  and the block gives it `"fill": {"fg": "muted"}`
- **THEN** the fill is muted below every threshold, and the defaults colour it from 70

#### Scenario: A provider that names neither

- **WHEN** a provided instrument's format draws `$bar(taiknr.pct)`, its declaration names no `options`,
  and the `instruments` block gives it a `fill`
- **THEN** only that instrument is refused: its rows render `blank`, one warning names the instrument
  and `fill`, and every other instrument renders as configured

#### Scenario: A provided instrument without a bar

- **WHEN** a provided declaration names `thresholds`, its formats draw no bar, and the `instruments`
  block gives it a `thresholds` list beside a sibling instrument
- **THEN** only that instrument is refused, with the sentence that a threshold needs a bar, in either
  load order; its rows render `blank`, and the sibling renders as configured

### Requirement: A provided instrument's settings are checked once both are in hand

Jefferson MUST check everything under a provided name's key in the `instruments` block — shape,
format, label, option, formats, variable, modifier, style, fill and thresholds — once both the
document and that registration are in hand, whichever comes second, whether or not a row places the
name. A fault MUST refuse that instrument alone: its entries render `blank`, a warning names it and
the fault, and the rest of the document renders as configured. Source: `council.md`, the check-list
row.

#### Scenario: A variable the registration does not declare

- **WHEN** the `instruments` block gives a provided instrument a format naming a variable its
  registration does not carry
- **THEN** only that instrument is refused: its entries render `blank`, a warning names the instrument
  and the variable, and every other entry renders as configured

#### Scenario: A value that is not an object

- **WHEN** the `instruments` block gives a provided name a value that is not an object
- **THEN** only that instrument is refused, and the rest of the document renders as configured

#### Scenario: A name only the block configures

- **WHEN** the `instruments` block configures a provided name no row places, and its provider registers
  after the document is read
- **THEN** its settings are checked when it registers, and a fault refuses only that instrument

#### Scenario: A formats kind the instrument does not carry

- **WHEN** the `instruments` block gives a provided instrument a `formats` kind its registration does
  not carry
- **THEN** only that instrument is refused, its entries render `blank`, and the warning names the
  instrument and the kind

#### Scenario: A provider that registered before the document was read

- **WHEN** the provider's `session_start` handler runs before Jefferson's, so its registration is in
  hand before the document is read
- **THEN** the same rule applies: a fault refuses only that instrument

#### Scenario: A threshold fault under a provided name

- **WHEN** the `instruments` block gives a provided instrument, which opted in, a threshold whose
  `activeAt` is a decimal
- **THEN** only that instrument is refused, and the warning names it, `thresholds` and the position

### Requirement: Only a variable the format names can blank an instrument

An instrument MUST resolve only the variables its format names: a variable the format leaves out MUST
NOT be resolved and MUST have no effect. A named variable that is unknown MUST render the instrument
as nothing, label included, so a format that names no variable is never blanked. A variable named only
inside `$timed(...)` MUST NOT blank the instrument; "A hidden piece takes nothing with it" says what
that piece does. Every instrument, shipped, custom or provided, MUST follow this rule.

#### Scenario: A variable the format leaves out

- **WHEN** taiknr provides `$taiknr.saved` and `$taiknr.stubs`, the format is `$taiknr.saved`,
  `saved` is reported and `stubs` is not
- **THEN** the instrument renders its label and the saved value, and `$taiknr.stubs` is never
  resolved

#### Scenario: A named variable that is unknown

- **WHEN** `model`'s default format binds and the store reads the provider as unknown
- **THEN** the row renders nothing, label included

#### Scenario: A format that names no variable

- **WHEN** `thinking` is configured with the label `🤔` and the format `""`, and the level is unknown
- **THEN** the row renders `🤔`

#### Scenario: A composed variable the format leaves out

- **WHEN** taiknr provides `$taiknr.saved` and a composed `$taiknr.state`, the format is
  `$taiknr.saved`, `saved` is reported, and the composed set's `select` has no answer
- **THEN** the instrument renders the saved value, because a composed variable with nothing to
  compose blanks only a format that names it

#### Scenario: A named bar with no usage

- **WHEN** a format names `$bar(contextPercent)` and the host reports no context usage
- **THEN** the row renders nothing, label included, because the variable the bar draws is unknown

#### Scenario: A timed piece whose variable is unknown

- **WHEN** a document defines `llm` with the label `LLM:` and the format `$model $timed(notice, 8)`,
  and no notice has arrived
- **THEN** the row renders `LLM: claude-opus-4`, because a timed piece whose variable is unknown
  renders nothing on its own, as an expired one does

#### Scenario: A known variable that carries no number

- **WHEN** a format names `$bar(model)` and the store holds `claude-opus-4`
- **THEN** the row renders the instrument, with an empty track where the bar is, because the variable
  is known

### Requirement: A style modifier only adds an attribute

The six `ThemeStyle` booleans are the format's style modifiers. Each MUST only set its attribute
on, and MUST add to the instrument's `style` rather than replace it, so a modifier applies even
where the instrument's `style` sets the same attribute off. A style modifier MUST NOT switch an
attribute off, and `bg` MUST NOT be a modifier. A foreground colour is the other kind of modifier
("A foreground colour of the theme is a modifier").

#### Scenario: A modifier over an attribute set off

- **WHEN** an instrument is configured with the style `{"bold": false}` and its format carries
  `$model|bold`
- **THEN** the cell renders the model's value bold, because a style modifier adds an attribute and
  cannot take one away

#### Scenario: A colour sets no attribute

- **WHEN** a format carries `|accent`
- **THEN** the text takes the theme's `accent` foreground and no attribute changes, because a colour
  is not one of the six style attributes and the extension adds no style name of its own

#### Scenario: A colour leaves an attribute set off

- **WHEN** an instrument is configured with the style `{"bold": false}` and its format carries
  `|accent`
- **THEN** the text takes the theme's `accent` foreground and renders unbold, because a colour sets no
  attribute and clears none

### Requirement: A foreground colour of the theme is a modifier

A `|name` MAY be a foreground colour of the theme. The colour MUST set the piece's foreground and
nothing the extension chooses; a theme that renders that colour faint renders it faint. A name after
`|` is read in one order: a form, directly after its variable and once (ADR 0010), then Jefferson's
own names, then a foreground colour of the theme; anything else is refused. A name Jefferson already
gives meaning keeps it on a variable that declares no form by that name.

#### Scenario: A colour on a variable

- **WHEN** `model` is configured with `label: ""` and the format `$model|toolDiffRemoved`, and the
  store holds `claude-opus-4`
- **THEN** that value renders in the theme's `toolDiffRemoved` foreground, and nothing else in the
  format changes

#### Scenario: A colour on literal text

- **WHEN** `model` is configured with `label: ""` and the format `$model via|muted $provider`, and the
  store holds `anthropic` and `claude-opus-4`
- **THEN** the word `via` renders in the theme's `muted` foreground, and the two values render as they
  do with no colour

#### Scenario: A colour after a form

- **WHEN** `path` is configured with the format `$path|relative|accent` and no label
- **THEN** the relative form renders in the theme's `accent` foreground, because the form is read
  first and the colour comes after it

#### Scenario: A form named like a colour

- **WHEN** taiknr declares the form `accent` on its variable `price` and a format carries
  `$taiknr.price|accent`
- **THEN** the form renders, because a form is read first, directly after the variable that declares it

#### Scenario: That name after another modifier

- **WHEN** taiknr declares the form `accent` on its variable `price` and a format carries
  `$taiknr.price|bold|accent`
- **THEN** the value renders bold in the theme's `accent` foreground, because a form is read only
  directly after its own variable

#### Scenario: A colour and an attribute on one piece

- **WHEN** one format carries `$provider|accent|bold` and another `$provider|bold|accent`
- **THEN** both render the value in `accent` and bold

#### Scenario: A background colour

- **WHEN** a format carries `$model|selectedBg`
- **THEN** the document is rejected when it is read, the default row renders, and the warning names
  the instrument and the modifier, because only a foreground colour is a modifier

#### Scenario: A name the theme does not have

- **WHEN** a format carries `$model|acccent`
- **THEN** the document is rejected when it is read, the default row renders, and the warning names
  the instrument and the modifier, as for any name the extension does not implement

#### Scenario: A provided instrument's format names a colour the theme does not have

- **WHEN** a document configures a provided instrument with the format `$taiknr.saved|acccent`
- **THEN** that instrument alone is refused, one warning names the instrument and `|acccent`, and the
  rest of the document renders

#### Scenario: dim is the attribute

- **WHEN** a format carries `$model|dim` and the theme carries a `dim` colour too
- **THEN** the text renders faint, and the theme's `dim` colour is reached through the instrument's
  `style` foreground

### Requirement: The colour a format names is the strongest colour

A piece's foreground MUST be the first of these that applies: the last colour its chain names; then
the variable's own colour, consulted only when the chain names no colour; then the instrument's
`style`. With no colour in the format the other two apply as they do today. A label has no format, so
only the `style` colours it. Two colours on one piece apply in the order written, so the later one
wins.

#### Scenario: Two colours on one piece

- **WHEN** a format carries `$provider|accent|warning`
- **THEN** the value renders in `warning`, the colour written later, because the chain applies in the
  order written

#### Scenario: A colour over the style

- **WHEN** an instrument is configured with the style `{"fg": "accent"}` and the format
  `$model|warning via`
- **THEN** the value renders in `warning`, the colour written in the format, and the word `via`
  renders in `accent`, the `style`'s foreground

#### Scenario: A label keeps the style

- **WHEN** `model` is configured with the label `Model:` and the format `$model|accent`
- **THEN** the value renders in `accent`, and the label keeps the instrument's style

#### Scenario: A colour function the format covers

- **WHEN** taiknr's variable `saved` has a colour function that throws, and an instrument's format is
  `$taiknr.saved|accent`
- **THEN** the value renders in `accent` and no warning is drawn, because the variable's own colour is
  consulted only for a piece the format does not colour

### Requirement: A colour's name is the theme's own

A colour name MUST be a foreground-slot name of the theme, spelled as pi spells it, so a name
differing only in case is another name. The name MUST be asked of the theme the host hands the
extension: the shipped source MUST hold no copy of the set of names a format may write as a colour,
MUST read no theme file, and MUST NOT compensate for a theme that renders a colour faint. The text
MUST be drawn with the colour the theme current at render time gives that name.

#### Scenario: A case-different name

- **WHEN** a format carries `$model|Accent` and the theme's name is `accent`
- **THEN** the document is rejected when it is read, because a colour's name is pi's spelling and
  case is part of it

#### Scenario: A faint colour

- **WHEN** the theme renders a foreground colour faint, as pi's system theme does for `muted`
- **THEN** the text renders faint, exactly as the same colour renders through the instrument's `style`,
  and the extension compensates for nothing

#### Scenario: The theme changes

- **WHEN** the host switches theme and invalidates the footer
- **THEN** the next render draws the text in the new theme's colour for that name, and nothing cached
  from the old theme survives

#### Scenario: The names are the theme's, not a copy

- **WHEN** a format carries a colour name against a theme that carries a name pi does not have, and
  against a theme that lacks a name pi has
- **THEN** the name the theme carries is a colour and the name it lacks is refused, because the
  extension holds no copy of the set of names a format may write as a colour

### Requirement: A threshold sets the instrument's state at a percentage

An instrument that takes `thresholds` MUST accept a list whose entries each carry an integer
`activeAt` and any option the instrument declares, `thresholds` excepted. The entry with the highest
`activeAt` at or below the bar's reading MUST set the state for that render, and the top-level
settings MUST apply when none does. Source: `owner-rulings.md`, 2026-11-25; `council.md`, "A fifth
threshold".

#### Scenario: A threshold reached

- **WHEN** an instrument carrying a bar is configured with a threshold at `activeAt` 70 giving a
  format and a style, and its bar reads 72
- **THEN** the instrument renders that threshold's format in the effective style, the threshold's
  layered on the top level's

#### Scenario: Below every threshold

- **WHEN** the lowest `activeAt` an instrument's settings carry is 70, and its bar reads 50
- **THEN** the instrument renders the top-level settings, as it does with no threshold written

#### Scenario: A threshold at its own percentage

- **WHEN** an instrument's bar reads exactly the `activeAt` of the highest threshold at or below it
- **THEN** that threshold's state applies, because a threshold applies at its own number

#### Scenario: Two thresholds below the reading

- **WHEN** an instrument's settings carry thresholds at 30 and 60, and its bar reads 80
- **THEN** the state at 60 applies, and no setting of the one at 30 reaches it

### Requirement: The default thresholds are 70 and 90

Settings with no thresholds MUST use 70 and 90. At 70 the fill takes the theme's `warning` colour; at
90 it takes `error`. Each is a threshold like any other, so it layers on the top-level `fill`, changes
no other key, never colours text, and reaches every bar, Jefferson's own or a provider's, opted in or
not. Source: `bar-thresholds` DEC-3; `michael-council-rulings.md` M8.

#### Scenario: Exactly 70

- **WHEN** a bar renders with no threshold configured and the bar's reading is 70
- **THEN** its filled portion takes the theme's `warning` colour

#### Scenario: Exactly 90

- **WHEN** a bar renders with no threshold configured and the bar's reading is 90
- **THEN** its filled portion takes the theme's `error` colour

#### Scenario: Below the first default

- **WHEN** a bar renders with no threshold configured and the bar's reading is 69.9
- **THEN** its fill takes neither colour, and only the top-level `fill` or `style` colours it

#### Scenario: A default colours the fill and no text

- **WHEN** a bar renders past 90 with no threshold configured, in an instrument whose format places
  text beside the bar
- **THEN** the filled portion is `error` coloured and the text keeps the instrument's style

#### Scenario: A default over a top-level fill colour

- **WHEN** an instrument's settings give `"fill": {"fg": "muted"}` and no `thresholds`, and its bar
  reads 75
- **THEN** the fill is the theme's `warning`, and below 70 that same fill is muted

#### Scenario: A default keeps another fill key

- **WHEN** an instrument's settings give `"fill": {"bold": true}` and no `thresholds`, and its bar
  reads 75
- **THEN** the fill is the theme's `warning` and still bold

#### Scenario: A default reaches a provider's bar that did not opt in

- **WHEN** a provided instrument's format draws `$bar(taiknr.pct)`, its declaration names no
  `options`, its settings carry no new key, and its bar reads 70
- **THEN** its fill is the theme's `warning`, because the defaults are the list in force for every bar

#### Scenario: A default fills a provider's bar with no list written

- **WHEN** a provided instrument's format draws `$bar(taiknr.pct)`, its declaration names
  `options: ["thresholds"]`, and the `instruments` block gives it no list
- **THEN** its fill takes the default colours, because the defaults are the list in force

### Requirement: A configured list replaces the defaults

A `thresholds` list MUST replace the defaults whole: a configured entry MUST NOT be joined by a
default entry, and an empty list MUST apply no threshold at all, so nothing colours the fill at any
percentage. Source: `owner-rulings.md`, 2026-11-25 ("#1", replace).

#### Scenario: One threshold and no default

- **WHEN** an instrument's settings carry one threshold at 90 and its bar reads 75
- **THEN** no default `warning` colour reaches the fill

#### Scenario: An empty list

- **WHEN** an instrument's settings carry `"thresholds": []` and its bar reads 95
- **THEN** no threshold applies and the fill takes only what the top-level `fill` or `style` gives it

### Requirement: A threshold's state changes only the keys it names

A threshold MUST NOT depend on another: a key it leaves out MUST come from the top-level settings,
and otherwise from the declaration's default, never from another threshold. An object-valued option
MUST layer key by key, and `formats` MUST layer kind by kind, so a kind a threshold leaves out is
the top level's. Source: `owner-rulings.md`, 2026-11-25 ("replaces only the keys it names");
`council.md`, the `formats` row.

#### Scenario: A key one threshold leaves out

- **WHEN** the top-level settings give an instrument a label and a threshold at 70 sets only a style
- **THEN** the label renders at 70, because the key the threshold leaves out comes from the top level

#### Scenario: The top level's keys stay

- **WHEN** the top-level `fill` is `{"bold": true}` and a threshold reached sets
  `"fill": {"fg": "warning"}`
- **THEN** the fill is the theme's `warning` colour and still bold

#### Scenario: A second threshold inherits nothing from the first

- **WHEN** a threshold at 30 sets a background and a threshold at 60 sets only a foreground
- **THEN** at 60 the background is the top level's, and not the one the threshold at 30 set

#### Scenario: A formats kind a threshold leaves out

- **WHEN** the top-level settings set the formats `busy` and `idle`, and a threshold at 70 sets only
  `busy`
- **THEN** at 70 `busy` is the threshold's text and `idle` is the top level's, never another
  threshold's

### Requirement: The style, the fill and the track layer in one order

The state in force MUST be one settings object: each option the threshold's value layered on the top
level's. The fill MUST take that object's `style` with its `fill` on top, the track MUST take its
`style` plus `dim`, and text MUST take its `style` under the colours the format and the declaration
name. A threshold's `style` MUST NOT override a `fill`. Source: `council.md`, the layering-order row;
`owner-rulings.md`, 2026-11-25.

#### Scenario: A threshold's style colours the text and not the fill

- **WHEN** the top-level `fill` is `{"fg": "muted"}`, a threshold at 70 sets only
  `"style": {"fg": "error"}`, and the bar reads 75
- **THEN** the fill is muted and the text is `error` coloured

### Requirement: `fill` styles the bar's fill and nothing else

`fill` MUST take `style`'s shape and MUST be valid at the top level and inside a threshold. It MUST
style the bar's fill and no other column: `style` MUST still cover the whole instrument, `fill` MUST
override the `style` keys it names on the fill, and it MUST never reach the track. It MUST be
checked as a `style` is. Source: `owner-rulings.md`, 2026-11-25 (the `fill` rulings).

#### Scenario: A top-level fill before any threshold

- **WHEN** an instrument's settings give `"fill": {"fg": "muted"}` and no threshold applies
- **THEN** the bar's filled portion is muted, and the instrument's label keeps the `style`

#### Scenario: Style still covers the whole instrument

- **WHEN** an instrument's settings give a `style` and no `fill`, its bar reads below 70 or its
  `thresholds` is `[]`, and a bar renders within it
- **THEN** the filled portion and the label take that style, and the unfilled track takes it plus
  `dim`, because no threshold changes it

#### Scenario: A fill no style allows

- **WHEN** `fill` carries a key `style` does not have, or a colour or attribute `style` refuses
- **THEN** the settings are rejected as they are for such a `style`, and the warning names the
  instrument and `fill`, and, for a `fill` inside a threshold, that threshold's position

#### Scenario: A fill inside a threshold

- **WHEN** a threshold reached sets `"fill": {"fg": "accent"}` and the top-level `style` is bold
- **THEN** the filled portion is `accent` and bold, and the rest of the instrument is bold

### Requirement: Each honoured state is bound as an instrument is

Each honoured state MUST be bound once, when the instrument is bound, as a whole instrument is: its
own segments, from its format, else the top level's, else the declaration's default; its own label and
gap; its own composed choice and kind formats; its own `fills`; and its effective style and fill. An
instrument MUST hold at most five bound states. Source: `owner-rulings.md`, 2026-11-25 (a state is
anything in the settings); `bar-thresholds` DEC-5; ADR 0020.

#### Scenario: A threshold's state binds its own format

- **WHEN** a threshold reached gives a format and a label
- **THEN** that state renders its own format and label, and the top-level settings' format is not used

#### Scenario: A threshold's state binds its own formats

- **WHEN** a threshold reached gives a `formats` object
- **THEN** its `formats` merge key by key over the top level's

#### Scenario: A threshold that drops the label

- **WHEN** a threshold reached sets `"label": ""`
- **THEN** from that percentage on the instrument renders its text with no label and no gap

#### Scenario: A threshold that adds a bar after a label

- **WHEN** a threshold's format places `$bar(contextPercent)` after a label, and that threshold's
  state is in force
- **THEN** the label has one gap before the bar's text, and the instrument fills from that percentage

#### Scenario: A threshold whose format drops the composed variable

- **WHEN** a threshold's format leaves the composed variable out, and that threshold's state is in
  force
- **THEN** its set's `select` never runs, as ADR 0020 says for a variable the format leaves out

### Requirement: Only the four lowest thresholds are honoured

The settings MUST be read in one order: check every entry; warn when more than four were written;
drop each entry above 100; sort ascending; keep the four lowest. Only those four MAY decide the
state, and an ignored entry MUST play no part when the instrument renders. Source:
`owner-rulings.md`, 2026-11-25 ("4 is the max"); `council.md`, the over-four row.

#### Scenario: A fifth threshold

- **WHEN** an instrument's settings carry thresholds at 10, 20, 30, 40 and 50, and its bar reads 55
- **THEN** the state at 40 applies, the one at 50 never does, and one warning names the instrument and
  says more than four were written

#### Scenario: The four lowest apply

- **WHEN** an instrument's settings carry five thresholds and the four lowest `activeAt` values are
  10, 20, 30 and 40
- **THEN** those four decide the state, and the fifth never does

#### Scenario: A malformed fifth threshold

- **WHEN** the fifth entry's `activeAt` is a string or a decimal
- **THEN** the settings are rejected, because every entry is checked before the four are honoured

#### Scenario: Four with one above 100

- **WHEN** an instrument's settings carry thresholds at 10, 20, 30, 40 and 101
- **THEN** the settings load with one warning, and 10 to 40 decide the state, because the written
  count was five

#### Scenario: Three with two above 100

- **WHEN** an instrument's settings carry thresholds at 10, 20, 30, 101 and 102
- **THEN** the settings load with one warning, and 10, 20 and 30 decide the state

#### Scenario: The boundaries

- **WHEN** an instrument's settings carry thresholds at exactly 0 and exactly 100
- **THEN** both load, apply at their own percentages, and raise no warning

### Requirement: The over-four warning is composed once and reported once

More than four thresholds MUST be reported once per instrument per session, as one sentence naming
the instrument, saying more than the maximum were defined, and saying entries past the four lowest
are ignored. Neither a rejected document nor a refused provided instrument MUST report such a
warning, and the sentence MUST be the same whichever side of the document's read the registration
happens. Source: `council.md`, the warning-path row; `owner-rulings.md`, 2026-11-25.

#### Scenario: A rejected document stays silent

- **WHEN** a document gives one of Jefferson's own instruments five well-formed thresholds, and a row
  the configuration read rejects
- **THEN** the document is rejected, and no over-four warning is reported beside the rejection

#### Scenario: A refused provided instrument says nothing of the count

- **WHEN** a provided instrument, which opted in, is given thresholds at 10, 20, 30, 40 and 101, and
  the one at 101 sets a `fill` the theme does not have
- **THEN** only the refusal is reported, naming the instrument, `fill` and position 5, and no
  over-four warning is reported, because the threshold the reader drops is still checked

#### Scenario: A provider that registers after the read

- **WHEN** a provided instrument's settings carry five thresholds and its provider registers after
  the document is read
- **THEN** one sentence names the instrument, exactly as when it registers before the read

### Requirement: A malformed threshold rejects the settings

`activeAt` MUST be judged on the parsed number: it MUST be a number, a whole one, and at or above 0.
A missing or non-numeric `activeAt`, a decimal, a negative one, or two thresholds at one number MUST
reject the settings: the whole document for Jefferson's own instrument, that instrument alone for a
provider's. `-0` MUST be the threshold at 0, and a whole number above 100 MUST load and raise no
warning. Source: `owner-rulings.md`, 2026-11-25 ("int only").

#### Scenario: A threshold that is no whole number

- **WHEN** one of Jefferson's own instruments is given a threshold whose `activeAt` is `-5`, `70.5`,
  `"70"` or absent
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the threshold by its position in the list

#### Scenario: A number JSON writes another way

- **WHEN** an entry writes `activeAt` as `70.0` or `7e1`
- **THEN** each is the threshold at 70, because the parsed number is judged and not its spelling

#### Scenario: A number that parses to no whole number

- **WHEN** an entry writes `activeAt` as `1e400`
- **THEN** the settings are rejected, because the parsed number is not a whole one

#### Scenario: Two thresholds at one number

- **WHEN** a document gives an instrument two thresholds whose `activeAt` is 70
- **THEN** the document is rejected, and the warning names the instrument and the repeated number

#### Scenario: Two thresholds at one number above 100

- **WHEN** the settings carry two thresholds whose `activeAt` is 110
- **THEN** the settings are rejected, because the duplicate rule holds whatever the number, and the
  warning names the instrument and the repeated number

#### Scenario: A negative zero

- **WHEN** one threshold's `activeAt` is `-0` and another's is 0
- **THEN** the settings are rejected as a duplicate, because `-0` is the threshold at 0

#### Scenario: A percentage above 100

- **WHEN** an instrument's settings carry a threshold whose `activeAt` is 101 beside one at 50
- **THEN** the settings are accepted, the threshold at 50 decides, and the one above 100 never applies
  and raises no warning

#### Scenario: A provider's malformed threshold

- **WHEN** the `instruments` block gives a provided instrument a threshold whose `activeAt` is a
  decimal
- **THEN** only that instrument is refused, a warning names it and the threshold, and every other
  entry renders as configured

### Requirement: Every value inside a threshold is checked as a top-level value is

Every value inside every threshold written, honoured or not, MUST be checked exactly as the same value
at the top level is, and a `thresholds` value that is not a list, or an entry that is not an object,
MUST be a fault of its own. Each fault MUST reject the whole document for Jefferson's own instrument
and only that instrument for a provider's. Source: `owner-rulings.md`, 2026-11-25 ("The meanings need to stay the same");
`council.md`, the malformed-input row.

#### Scenario: A fault in a threshold above 100

- **WHEN** thresholds are written at 10, 20, 30, 40 and 101, and the one at 101 carries a `fill`
  colour the theme does not have
- **THEN** the settings are rejected as this requirement says, and the warning names the instrument,
  `fill` and position 5

#### Scenario: A fault past the fourth

- **WHEN** thresholds are written at 10, 20, 30, 40 and 50, and the one at 50 carries a format that
  does not parse
- **THEN** the settings are rejected as this requirement says, and the warning names the instrument,
  the format and position 5

#### Scenario: A position counted before the sort

- **WHEN** thresholds are written at 90 and then 10, and the one at 10 carries a format that does not
  parse
- **THEN** the warning names position 2, the place it was written, though that threshold sorts first

#### Scenario: A thresholds value that is not a list

- **WHEN** the `instruments` block gives an instrument `"thresholds"` as `{}`, `null` or `70`
- **THEN** the settings are rejected and the warning names the instrument and `thresholds`

#### Scenario: An entry that is not an object

- **WHEN** a threshold entry is `70` rather than an object carrying `activeAt`
- **THEN** the settings are rejected, and the warning names the instrument and the entry's position

#### Scenario: A format inside an entry that does not parse

- **WHEN** a threshold's format names a variable the declaration does not carry, or writes a
  modifier where none may go
- **THEN** the settings are rejected, and the warning names the instrument, the format and the
  position

#### Scenario: A provider's faulty entry

- **WHEN** the `instruments` block gives a provided instrument a threshold whose format does not
  parse, beside a sibling entry under another name
- **THEN** only that instrument is refused, the warning names it and the position, and the sibling
  entry renders as configured

### Requirement: A threshold fault names its place

A fault inside a threshold MUST be reported naming the instrument, the option as the user wrote it,
so a `fill` fault never reads as a `style` one, and that threshold's 1-based position in the list as
written. Source: `council.md`, the refusal-kind and malformed-input rows; ADR 0015.

#### Scenario: The warning names the option as written

- **WHEN** a threshold's `fill` carries a colour the theme does not have
- **THEN** the warning names the instrument, `fill` and the threshold's position, and never the
  instrument's `style`

#### Scenario: A fault in the third entry

- **WHEN** the faulty threshold is third in the list as written
- **THEN** the warning says `3`, whether or not an entry above 100 sits before it

### Requirement: A key a threshold does not take is refused

A key a threshold's declaration does not offer it, `thresholds` itself included, MUST be refused by
the same unknown-option rule that guards the top level, so no second list of a state's options
exists. Source: `council.md`, the options-a-threshold-may-carry row; statusline, "An option the
instrument does not declare".

#### Scenario: An unknown key in an entry

- **WHEN** a threshold carries `"width": 5`
- **THEN** the settings are rejected, and the warning names the instrument and `width`

#### Scenario: A nested thresholds

- **WHEN** a threshold carries its own `thresholds` list
- **THEN** the settings are rejected, because a threshold's keys are the declaration's options
  minus `thresholds`

#### Scenario: A provider's threshold with an unknown key

- **WHEN** the `instruments` block gives a provided instrument, which opted in, a threshold carrying
  a key its declaration does not have
- **THEN** only that instrument is refused, and a sibling entry renders as configured

### Requirement: A threshold compares the bar's own reading

A threshold MUST be chosen by the number the bar draws. It MUST read the clamped number "A bar of
a value that is no number draws empty" defines, so an unreported reading counts as 0. The state MUST
be chosen from that number alone, and whether an operand's text is known MUST then be judged against
the format of the state in force. Source:
`archive/2026-11-29-shared-variables/`: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S4, T6; `council.md` M26.

#### Scenario: An unknown percentage

- **WHEN** a bar's variable is unknown, because the host reports no usage, and the settings carry a
  threshold at 0
- **THEN** the threshold at 0 applies, and with no threshold at 0 the top-level settings do

#### Scenario: A reading between two printed values

- **WHEN** the bar's number is 69.99, `$contextPercent` prints `70.0`, and the settings carry a
  threshold at 70
- **THEN** the threshold at 70 does not apply, because the number is compared and not the text

#### Scenario: A negative reading

- **WHEN** a bar's variable carries -1 and the settings carry a threshold at 0
- **THEN** the threshold at 0 applies and the track draws empty, because the number is clamped before
  the state is chosen

#### Scenario: A count of zero with nothing to fill

- **WHEN** the bar's variable hands out `?` because the host knows the window and has no estimate,
  and the settings carry a threshold at 0
- **THEN** the state at 0 applies, and the bar still draws its whole track unfilled in `dim`, because
  there is no fraction to fill

#### Scenario: A state at 0 that drops the bar

- **WHEN** the host reports no usage, the top-level format is `no estimate $bar(contextPercent)`, and
  a threshold at 0 gives `no estimate`
- **THEN** the state at 0 applies and the instrument renders `no estimate` after its label, because
  that state's format names no `$bar` and no variable. The top-level format alone renders nothing

#### Scenario: A state at 0 that names the bar

- **WHEN** the host reports no usage, the top-level format is `no estimate`, and a threshold at 0
  gives `no estimate $bar(contextPercent)`
- **THEN** the instrument renders nothing, label included, because the state's format names `$bar`.
  The top-level format alone renders `no estimate`

#### Scenario: A threshold on a calculated bar

- **WHEN** the format is `$bar(contextTokens / contextWindow * 100)`, the host reports 150,000 of a
  200,000 window, and the settings carry a threshold at 70
- **THEN** the threshold at 70 applies, because the number compared is the one the calculation draws

#### Scenario: A provider number beside an unknown text

- **WHEN** taiknr's variable `pct` answers no text and the number 95, an instrument configured with
  `label: ""` draws `$bar(taiknr.pct)`, and a threshold at 90 gives the format `hot`
- **THEN** the threshold at 90 applies and the row renders `hot`, because the state is chosen from
  the number alone and that state's format names no unknown text

### Requirement: A threshold's format decides whether the instrument fills

A declaration's `fills` MUST make the instrument fill at every reading. Otherwise the format of the
state in force MUST decide: a `$bar(name)` in it fills, and one that drops it MUST end the fill. The
state MUST NOT depend on the width, and MUST be chosen once per instrument per sample, from one
reading. A threshold's own format MAY draw the bar. Source: `bar-thresholds` DEC-7;
`owner-rulings.md`, 2026-11-25; `michael-council-rulings.md` M8.

#### Scenario: A declared fill

- **WHEN** a declaration sets `fills: true` and its format names no bar
- **THEN** the instrument fills at every reading

#### Scenario: A format without a bar does not fill

- **WHEN** the format of the state in force names no `$bar(name)` and the declaration does not set
  `fills`
- **THEN** the instrument takes only the width its text needs

#### Scenario: A declared fill outlasts the state

- **WHEN** a provided instrument declares `fills: true`, its top-level format is
  `$taiknr.pct $bar(taiknr.pct)`, and a threshold at 90 gives `$taiknr.pct`
- **THEN** it still fills at 90 and above

#### Scenario: A threshold that shows the bar

- **WHEN** an instrument's top-level format is `$contextPercent` and a threshold at 70 gives
  `$contextPercent $bar(contextPercent)`
- **THEN** below 70 the instrument takes the width its text needs, and at 70 or above it fills the
  row's spare columns

#### Scenario: A threshold that hides the bar

- **WHEN** an instrument's top-level format is `$contextPercent $bar(contextPercent)` and a threshold
  at 90 gives `$contextPercent`
- **THEN** below 90 the instrument fills, and at 90 or above it stops filling and the row reflows

#### Scenario: The state at two widths

- **WHEN** an instrument renders at width 0 and again at width 200 with the same reading
- **THEN** the same threshold's state is in force both times, because the state comes from the
  reading and never from the width

#### Scenario: One reading a sample

- **WHEN** one sample renders an instrument placed twice in one row and once in another, for each
  placement's `fills`, at width 0 and at its own width
- **THEN** the bar is read once, and every placement renders the state that reading chose

### Requirement: The bar is read only when its reading can change what renders

The bar's argument — a variable or a calculation — MUST be evaluated once per sample, operands
included, and only when its number can change what renders: a format in force names `$bar(...)`, or
an honoured threshold changes a key other than `fill`. That number feeds the drawing and the state
choice. An instrument drawing no bar reads no number. The defaults and a user's list follow that rule
alike. Source: `bar-thresholds` DEC-8;
`archive/2026-11-29-shared-variables/council.md` M6, M8.

#### Scenario: A bar never read for a format without one

- **WHEN** no thresholds are written, no format of the instrument draws a bar, and its format names
  `$taiknr.pct`, whose numeric reading would throw
- **THEN** the instrument renders the text, and no fault is reported, because no number is read

#### Scenario: A threshold changes a key other than fill

- **WHEN** the top-level format names no bar and an honoured threshold's own format draws
  `$bar(contextPercent)`
- **THEN** the bar's variable is read, because its number chooses the state

#### Scenario: A format that draws the bar

- **WHEN** a format in force names `$bar(contextPercent)`
- **THEN** the bar's variable is read once for that sample

#### Scenario: A calculated bar's operands

- **WHEN** a format in force names `$bar(contextTokens / contextWindow * 100)` and one instrument is
  placed twice in one row
- **THEN** each operand's number is read once for that sample, and both placements draw the one
  number the state was chosen by

#### Scenario: A format that leaves the bar out

- **WHEN** an instrument's top-level format is `$contextPercent`, a threshold sets a label, and no
  format of the instrument draws a bar
- **THEN** the document is rejected, as "Thresholds with no bar" says, so no bar is read

#### Scenario: A list that changes only the fill

- **WHEN** the format names no `$bar(...)` and every threshold the settings carry sets only a `fill`
- **THEN** the document is rejected, as "Thresholds with no bar" says, because a threshold that sets
  only a fill keeps a format that draws no bar

### Requirement: A registration naming an option Jefferson cannot honour is refused

A registration MUST be refused with one warning when it names an option Jefferson does not implement
for a provided instrument. Naming `thresholds` or `fill` without a format that draws a bar MUST NOT be
refused: the options follow the parsed formats. Source: `bar-thresholds` DEC-9;
`michael-council-rulings.md` M7, M8.

#### Scenario: An option outside the accepted set

- **WHEN** a registration declares `seconds`
- **THEN** the registration is refused, and the warning says Jefferson does not implement that option

#### Scenario: An option named without a bar

- **WHEN** a registration declares `options: ["thresholds"]` and its declaration's formats draw no bar
- **THEN** the registration is accepted, and the instrument's settings are refused only when the
  document writes `thresholds`

### Requirement: The thinking level's colour follows the variable

Every `$thinking` segment MUST be coloured with the colour pi gives the thinking rules on the input
box for that level. The colour MUST replace a configured `fg`, unless the format names a colour for
`$thinking`; a configured `bg` and the boolean attributes MUST remain. Nothing cached from an
earlier level or theme MAY survive a change of either. The same ownership applies to `$notice`'s
`warning` colour. Source: `michael-council-rulings.md` M22; ADR 0021.

#### Scenario: The level changes

- **WHEN** the host reports a new thinking level
- **THEN** the `$thinking` segment renders in the color the input box's rule takes for that level

#### Scenario: Every level has its color

- **WHEN** the level is any of `off`, `minimal`, `low`, `medium`, `high`, `xhigh` or `max`
- **THEN** the `$thinking` segment renders in the color the input box's rule takes for that level, and
  `off` is a level like the others

#### Scenario: The theme changes

- **WHEN** the host switches theme and invalidates the footer
- **THEN** the next render colors the `$thinking` segment from the new theme, and the input box's rule
  and the segment still match

#### Scenario: A configured foreground

- **WHEN** `thinking` is configured with the style `{"fg": "accent"}` and the level is `high`
- **THEN** the `$thinking` segment renders in the color the input box's rule takes for `high`, not
  `accent`

#### Scenario: A configured background and attributes

- **WHEN** `thinking` is configured with the style `{"bg": "selectedBg", "bold": true}` and the
  level is `high`
- **THEN** the `$thinking` segment renders in the `high` color, on `selectedBg`, in bold

#### Scenario: Text outside the level

- **WHEN** a `thinking` format carries literal text beside `$thinking`
- **THEN** only the `$thinking` segment takes the level's color, and the literal text keeps the
  instrument's own style

#### Scenario: A level outside the seven

- **WHEN** the host reports a thinking level that is none of the seven
- **THEN** the row renders the level, and the `$thinking` segment keeps the instrument's own style
  with no `thinking*` token

#### Scenario: A colour in the format

- **WHEN** `thinking` is configured with the format `$thinking|accent` and the level is `high`
- **THEN** the `$thinking` segment renders in `accent`, not in the color the input box's rule takes
  for `high`, because the colour written in the format is the strongest colour

#### Scenario: The level's colour in another instrument

- **WHEN** `model` is configured with `label: ""` and the format `$model $thinking|capitalize`, and
  the level is `high`
- **THEN** the `High` text takes the colour for the `high` level, because the foreground belongs to
  the variable, not to the `thinking` instrument

### Requirement: A variable is shared, and any instrument may name it

The variables a format names MUST be one set, shared by every instrument: Jefferson's own over the
session's data, each extension's over its own fields. A bare `$name` MUST be Jefferson's;
`$extension.name` MUST be that extension's. An instrument MUST hold no variables of its own, so any
instrument MAY name any variable of the set. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S1.

#### Scenario: One datum, three instruments

- **WHEN** a document configures `model` with `label: ""` and the format
  `$model via|dim $provider 🤔 $thinking|capitalize`, and the store holds `anthropic`,
  `claude-opus-4` and the level `high`
- **THEN** the row placing `model` renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim,
  because three instruments' datums are named in one format

#### Scenario: Another provider's variable

- **WHEN** a document configures `thinking` with the format `$thinking $taiknr.tokensWithheld`
- **THEN** the row renders the level and taiknr's value, because Jefferson's own instrument may name
  an extension's variable

#### Scenario: An instrument's own variables

- **WHEN** the shipped source is inspected
- **THEN** no instrument's declaration carries a variable, and every variable a format may name comes
  from the shared set

### Requirement: A variable's name carries at most one namespace

A name MUST be a run of letters, digits and underscores, optionally followed by one `.` and a second
run that begins with a letter or digit. A `.` and name after that second run is a second level and MUST
reject the document. One regex reads every name, after `$` and inside a visual's parentheses. No
extension may be named `jefferson`, so `$jefferson.x` MUST be refused as unknown.
Source: `owner-rulings.md`, 2026-11-30; `michael-orientation.md` S2; `michael-council-rulings.md`
M18.

#### Scenario: A full stop after a name

- **WHEN** a document configures `model` with the format `on $model.` and the store holds
  `claude-opus-4`
- **THEN** the row renders `on claude-opus-4.`, because the dot is followed by no letter or digit

#### Scenario: An escaped dot

- **WHEN** `model` is configured with the format `$model\.x`
- **THEN** the row renders `claude-opus-4.x`, because the backslash yields the dot as text

#### Scenario: A dot and a name after it

- **WHEN** a document configures `model` with the format `$model.v2` and no extension named `model`
  registers
- **THEN** `model` is held, its rows render `blank`, and one warning naming it and the namespace
  arrives once startup has completed

#### Scenario: Two levels

- **WHEN** a format names `$taiknr.a.b`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable, because a variable carries one namespace

#### Scenario: A name under Jefferson's

- **WHEN** a format names `$jefferson.x`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable, because no extension may be named `jefferson` and a bare name is the only
  spelling of Jefferson's own

#### Scenario: The name run reads past the dot

- **WHEN** `$taiknr.tokensWithheld|warning` is parsed
- **THEN** the name is the single `taiknr.tokensWithheld`, and `warning` is read as the modifier

### Requirement: Jefferson's variables are the bare names

Jefferson's own variables MUST be the bare names given to the shared set as “A variable's own
requirement says whether it carries a number” sets out. A name a format wrote before this change that
is not one of them MUST be refused as unknown, because this change keeps no alias. Source:
`owner-rulings.md`, 2026-11-30; `michael-council-rulings.md` M19.

#### Scenario: A retired name

- **WHEN** a document configures `thinking` with the format `$level|capitalize`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `level`, because the thinking level's variable is `$thinking`

#### Scenario: One shared name for one datum

- **WHEN** a document configures `model` with `label: ""` and the format `$contextPercent`, and a row
  places `model` beside a row placing `context`
- **THEN** both rows show the same percentage, because one datum has one name

#### Scenario: A name an instrument used to own

- **WHEN** a document configures `session` with the format `$name` or `tokens` with `$input`
- **THEN** the document is rejected, and the warning names the instrument and the name it wrote

#### Scenario: A notice kind's own values stay local

- **WHEN** a document writes `$tokens` in a notice kind's text and `$inputTokens` in an instrument's
  format
- **THEN** the kind's text shows the notice's own count and the format shows the session's input
  tokens, because a kind's values are local to its kinds' texts

#### Scenario: A name with two meanings

- **WHEN** a document writes `$cost` in an instrument's format and `$cost` in a notice kind's text
- **THEN** the format shows the session's cost and the kind's text shows the notice's cost, as
  ADR 0012 allows for the two variable sets

### Requirement: A variable's own requirement says whether it carries a number

Each of Jefferson's variables MUST be given to the shared set by one requirement of this spec, and
that requirement MUST be the one home of its name and of whether it carries a number. A variable
whose requirement gives it no number MUST carry none. Source: `michael-council-rulings.md` M19;
`michael-ruling-variable-table.md`.

#### Scenario: A bar of a cost

- **WHEN** `cost` is configured with the format `$bar(cost)` and the session's cost is 0.42
- **THEN** the track draws 0.42% full, because `$cost` carries its number in dollars and the bar
  clamps the number to 0–100

#### Scenario: A turn count's number

- **WHEN** `tokens` is configured with `label: ""` and the format `$turnTotalTokens|group`, the
  latest response's four counts sum to 117986, and the locale is en-US
- **THEN** the row renders `117,986`, because the turn total's own requirement gives it a number

### Requirement: A bar of a value that is no number draws empty

A bar draws its argument's number whatever its operands' texts say; those texts, a composed
variable's being its kind text, decide only whether it is known. A number that is `null`, missing,
not a number or not finite MUST draw 0: the track unfilled in `dim`, with no rejection. One function
clamps it for both readers: below 0 to 0, above 100 to 100. Source:
`archive/2026-11-29-shared-variables/`: `owner-rulings.md`, 2026-11-30; `michael-orientation.md` S4, T6;
`council.md` M2, M26.

#### Scenario: A bar of a value that is no number

- **WHEN** a document configures `model` with the format `$bar(model)` and the store holds
  `claude-opus-4`
- **THEN** the bar draws its whole track unfilled in `dim`, the instrument's text renders, and no
  warning is drawn, because a known value that is no number is an empty bar

#### Scenario: A bar of a composed variable

- **WHEN** `notice` is configured with `label: ""` and the format `$bar(notice)`, and a cache-miss
  notice is shown
- **THEN** the bar draws its whole track unfilled in `dim`, and while no notice is shown the
  instrument renders nothing, because a composed variable is known while it composes a text and
  carries no number

#### Scenario: A calculated bar naming a composed variable

- **WHEN** `notice` is configured with `label: ""` and the format `$bar(notice + 1)`, and a
  cache-miss notice is shown
- **THEN** the bar draws its whole track unfilled in `dim`, and while no notice is shown the
  instrument renders nothing, because the operand is known by the kind text it composes and carries
  no number

#### Scenario: A number the store holds

- **WHEN** the host reports 45.2% of the context window and an instrument draws
  `$bar(contextPercent)`
- **THEN** the bar fills 45.2% of its track, because the number comes from the store and not from the
  text `45.2%`

#### Scenario: A number above 100

- **WHEN** a bar's variable carries 150 and the instrument's settings carry a threshold at 100
- **THEN** the track draws full and the threshold at 100's state applies, because both read the
  clamped number

#### Scenario: A number below 0

- **WHEN** a bar's variable carries -5 and the instrument's settings carry a threshold at 0
- **THEN** the track draws empty and the state at 0 applies, because the clamp has one home

#### Scenario: A calculated number above 100

- **WHEN** an instrument draws `$bar(contextWindow - contextTokens)` for 200,000 tokens of window
  and 86,400 in use
- **THEN** the track draws full, because 113,600 is clamped to 100

#### Scenario: A calculated number below 0

- **WHEN** an instrument draws `$bar(0 - contextTokens)` and the settings carry a threshold at 0
- **THEN** the track draws empty and the state at 0 applies, because the calculation's number is
  clamped and read like any other

#### Scenario: A NaN reading

- **WHEN** a bar's variable carries `NaN` and the instrument's settings carry a threshold at 0
- **THEN** the track draws its whole width unfilled and the state at 0 applies, because the one
  function normalises `NaN` to 0 before the drawing and the state choice read it

#### Scenario: A null reading with a known text

- **WHEN** a bar's variable carries `null` beside a known text and the settings carry a threshold at 0
- **THEN** the track draws empty and the state at 0 applies, and no fault is recorded

#### Scenario: A reading that throws in a calculated bar

- **WHEN** taiknr's numeric reading for `saved` throws, its text is known, an instrument draws
  `$bar(taiknr.saved * 2)`, and the settings carry a threshold at 0
- **THEN** the track draws empty, the state at 0 applies, the instrument keeps its text and label,
  and one fault is reported

#### Scenario: A calculation with an unknown operand in a bar

- **WHEN** an instrument draws `$bar(thinking / 2)` and `thinking` is unknown
- **THEN** the instrument renders nothing, label included, because an operand's text is unknown and no
  number is drawn

### Requirement: A bar's name is the one its thresholds watch

An instrument MUST name at most one distinct bar argument across the top level and every threshold,
each state's `format`, `active` and `inactive` included. Whitespace makes no second bar; a second MUST
reject the document, or refuse that instrument alone, quoting it as written. Each threshold MUST be
chosen by its number at bind, not from the state in force. Source:
`archive/2026-11-29-shared-variables/`: `owner-rulings.md` Q2, `council.md` M6,
`michael-orientation.md` S9; this change's R6.

#### Scenario: Thresholds on another instrument's bar

- **WHEN** a document configures `model` with `label: ""`, the format
  `$contextPercent $bar(contextPercent)` and a threshold at 90 that sets
  `"format": "$contextPercent|error $bar(contextPercent)"`
- **THEN** from 90 the percentage renders in the theme's `error` colour, and below it in the state
  above

#### Scenario: A threshold whose own format draws the bar

- **WHEN** `context`'s top-level format is `$contextPercent` and a threshold at 70 gives
  `$contextPercent $bar(contextPercent)`
- **THEN** the document is accepted, and from 70 the instrument fills the row's spare columns

#### Scenario: A bar with no list written

- **WHEN** a document draws `$bar(contextPercent)` and writes no thresholds
- **THEN** the defaults at 70 and 90 colour the fill, because they are the list in force for every
  bar

#### Scenario: Two distinct bar arguments across states

- **WHEN** a document's top-level format draws `$bar(contextPercent)` and a threshold's own draws
  `$bar(contextTokens)`
- **THEN** the document is rejected, and the warning names the instrument and the second argument

#### Scenario: A top level with no bar and a threshold that draws one

- **WHEN** `context`'s top-level format is `$contextPercent` and a threshold at 70 gives
  `$contextPercent $bar(contextPercent)`
- **THEN** the document is accepted, and `contextPercent` chooses the state at every reading

#### Scenario: Thresholds watch a calculated bar

- **WHEN** `context` is configured with `$bar(contextTokens / contextWindow * 100)` and thresholds at
  70 and 90, and `contextTokens` is 150,000 of a 200,000 window
- **THEN** the calculated number is 75 and the threshold at 70 applies

#### Scenario: One calculation spaced two ways

- **WHEN** the top level draws `$bar(contextTokens/contextWindow*100)` and a threshold's `active`
  draws `$bar( contextTokens / contextWindow * 100 )`
- **THEN** the document is accepted, because whitespace alone does not make a second bar

#### Scenario: Two calculations that differ

- **WHEN** the top level draws `$bar(contextTokens / contextWindow * 100)` and a threshold's own
  draws `$bar(100 * contextTokens / contextWindow)`
- **THEN** the document is rejected, and the warning names the instrument and quotes the second
  argument as it was written

### Requirement: An instrument takes thresholds and fill only when a format draws a bar

A shipped instrument MUST take `thresholds` and `fill` exactly when one of its formats draws a bar; a
provided instrument takes them as "A provided instrument takes only the options Jefferson implements"
says. A document that writes either for an instrument none of whose formats draws a bar MUST be
refused, with a warning that says the key it wrote needs a bar. Source:
`michael-council-rulings.md` M7.

#### Scenario: Thresholds with no bar

- **WHEN** a document configures `context` with the format `$contextPercent` and a threshold at 90
- **THEN** the document is rejected, the default row renders, and the warning says a threshold needs
  a bar, because no format of that instrument draws one

### Requirement: formats belongs to the instrument whose formats name a composed variable

An instrument whose formats name a composed variable MUST take `formats`, keyed by kind; one naming
none MUST refuse it: the document is rejected, or that instrument alone for a provided one or one
naming an extension's variable ("A provider's variable is checked when both are in hand"). Its
formats, top level and thresholds alike, MUST name at most one composed variable; a second is that
same fault. A provided one takes `formats` by its opt-in. Source: `michael-council-rulings.md` M5.

#### Scenario: formats on an instrument with no composed variable

- **WHEN** a document gives `path` a `formats` object
- **THEN** the document is rejected, and the warning names the instrument and `formats`

#### Scenario: A written format that drops the default's composed variable

- **WHEN** the document configures `notice` with the format `!` and `formats: {"miss": ""}`
- **THEN** the document is rejected, the default row renders, and the warning says `notice`'s formats
  need a composed variable, because a written format replaces the default (design D8)

#### Scenario: A provided instrument's formats over Jefferson's variables

- **WHEN** taiknr's declaration names `formats` in `options`, the document configures `taiknr.savings`
  with the format `$model` and a `formats` object, and taiknr registers before or after the read
- **THEN** in both orders `taiknr.savings` alone is refused with the sentence that its formats need a
  composed variable, its rows render `blank`, and the rest of the document renders

### Requirement: A provider's variable is checked when both are in hand

One rule covers every instrument whose formats name `$ext.x`, a `|name` after it or `$bar(ext.x)`,
and every rule that turns on whether a name is composed: `formats`' support, its kinds and kind
texts, and a second composed variable. The check that depends on `ext` MUST run once the document and
every registration it depends on are in hand, whichever arrives last. A fault MUST refuse that
instrument alone. Source: `michael-council-rulings.md` M11.

#### Scenario: The extension registered before the read

- **WHEN** taiknr is registered and a document's format names `$taiknr.nosuch`
- **THEN** that instrument is refused, its rows render `blank`, and one warning names the instrument,
  the extension and the name

#### Scenario: The extension not yet registered

- **WHEN** a document's format names `$taiknr.saved` and taiknr has not registered
- **THEN** that instrument is held, its rows render `blank`, and its format waits for taiknr

#### Scenario: The extension registers later

- **WHEN** a held instrument names `$taiknr.saved` and taiknr registers after startup
- **THEN** the check runs, the instrument binds if it passes, and one repaint shows it with no
  restart

#### Scenario: Still unregistered at startup

- **WHEN** startup completes and a placed instrument names `$taiknr.saved`
- **THEN** one warning names the instrument and the namespace, and the instrument still recovers if
  taiknr registers later

#### Scenario: The extension's registration is refused

- **WHEN** taiknr's registration is refused and a placed instrument names `$taiknr.saved`
- **THEN** the startup warning applies beside the refusal's own warning, and the instrument stays
  `blank`

#### Scenario: A fault that needs no provider

- **WHEN** a document configures one of Jefferson's own instruments with a format naming a bare
  unknown variable, and no provider is involved
- **THEN** the whole document is rejected, as it is today

#### Scenario: Two extensions, in either order

- **WHEN** a document configures `model` with `label: ""` and the format `$a.x $b.y`, and `a` and `b`
  register after the read, in either order
- **THEN** `model` renders `blank` until the second registers, then renders both values with no
  warning and no restart, and if only `a` registers, the startup warning names `model` and `b`

#### Scenario: A provided instrument's own variable's form, registered late

- **WHEN** the document configures `taiknr.savings` with the format `$taiknr.saved|short`, and taiknr,
  which declares the form `short` on `saved`, registers after the read
- **THEN** the instrument renders the `short` form, exactly as it does when taiknr registered before
  the read

#### Scenario: A provider's composed variable, in either order

- **WHEN** a document configures `model` with `label: ""`, the format `$taiknr.state` and
  `formats: {"busy": "working $secs"}`, taiknr's `state` is composed with the kind `busy` and the
  value `secs`, and taiknr registers before or after the read
- **THEN** the document is accepted in both orders, and once `state` selects `busy` and `secs` hands
  out `12`, `model` renders `working 12`

#### Scenario: A second composed variable from a provider

- **WHEN** a document configures `notice` with the format `$notice $taiknr.state`, and taiknr, whose
  `state` is composed, registers before or after the read
- **THEN** in both orders `notice` alone is refused, its rows render `blank`, one warning names
  `notice` and `$taiknr.state`, and the rest of the document renders

#### Scenario: formats over a provider's variable that is not composed

- **WHEN** a document configures `model` with the format `$taiknr.saved` and a `formats` object, and
  taiknr registers before or after the read
- **THEN** in both orders `model` alone is refused with the sentence that its formats need a composed
  variable, and the rest of the document renders

### Requirement: A notice kind's text is a plain format with the notice's own values

Each notice kind's text MUST be a format the user can configure, and its values MUST be the notice's
own, local to the kinds' texts and shared by no instrument. A value MUST carry the quantity and no
English word, and a unit or a noun belongs in the kind's text. A kind's text MUST be plain: a
`|name` in it, a colour included, MUST reject the document (ADR 0012). A value's numeral rendering
MUST keep pi's formatting, and Jefferson MUST ship no translations.

#### Scenario: A configured format

- **WHEN** the document writes a notice kind's text in its own words around the values the notice
  carries
- **THEN** the row renders those words, with the notice's values in place of the names

#### Scenario: A value keeps pi's formatting

- **WHEN** a configured format shows a count for a notice of 20,000 tokens
- **THEN** the value reads `20k`, because pi's formatting belongs to the value and not to the words

#### Scenario: A value with no word in it

- **WHEN** a user writes `Anthropic a supprimé $blocks` for a notice of two dropped blocks
- **THEN** the value is `2`, and the user's own words supply the noun pi would have written

#### Scenario: An empty kind text silences it

- **WHEN** the document sets `formats.miss: ""`, the instrument's format names `$notice`, and the
  store holds a miss
- **THEN** the row renders nothing, with no `Notice:` label and no gap, because `$notice` has no text
  while that kind would show

#### Scenario: A value is not the shared name

- **WHEN** the document's kind text names `$cost` and the session's total cost differs from the
  notice's
- **THEN** the kind's text shows the notice's cost, because a kind's values are its own and are not
  the shared set's

#### Scenario: A backslash before a letter in a kind's text

- **WHEN** a kind's text carries `$idle\m` and the notice's idle is six minutes
- **THEN** the row renders `6m` with no space between them, because the backslash escapes the `m`

#### Scenario: A bar in a kind's text

- **WHEN** a document writes `formats.miss: "$bar(contextPercent)"`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the kind, because a kind's text is plain

### Requirement: $timed names the variable it shows and for how long

A format MAY write `$timed(name, seconds)`: one name, one comma, one space, then the seconds as one or
two digits, no leading zero, 1 to 60. Any other shape, a name no variable has, or a name in an
extension's namespace MUST reject the document, naming the instrument and what it wrote; so MUST
`$timed` in a kind's text (ADR 0012). A chain after `)` MUST read as one written directly after the
variable it names. Source: `owner-rulings.md`, 2026-11-30; ADR 0013; ADR 0021.

#### Scenario: The shape the language accepts

- **WHEN** a document defines `llm` with the format `$model $timed(notice, 8)` and a row places `llm`
- **THEN** the document is accepted, because a visual names the variable it shows as `$bar(name)` does

#### Scenario: A bare visual

- **WHEN** a document configures `model` with the format `$model $timed`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `$timed`, because a timed piece names what it shows

#### Scenario: No arguments

- **WHEN** a format writes `$timed()`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument

#### Scenario: No closing parenthesis

- **WHEN** a format writes `$timed(notice, 8`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument,
  because the text is never rendered with the parenthesis as literal characters

#### Scenario: A space before the comma

- **WHEN** a format writes `$timed(notice , 8)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument

#### Scenario: No space after the comma

- **WHEN** a format writes `$timed(notice,8)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  what it wrote

#### Scenario: A second argument

- **WHEN** a format writes `$timed(notice, 8, 2)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument

#### Scenario: Seconds outside the bounds

- **WHEN** a format writes `$timed(notice, 0)`, `$timed(notice, 61)` or `$timed(notice, 1.5)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the number, which is the range the retired `seconds` option checked

#### Scenario: A leading zero

- **WHEN** a format writes `$timed(notice, 08)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  what it wrote, because seconds are written with no leading zero

#### Scenario: A name no variable has

- **WHEN** a format writes `$timed(nosuch, 5)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the variable, as a bare unknown name does

#### Scenario: A provider's variable timed

- **WHEN** a document defines `llm` with the format `$timed(taiknr.saved, 5)`, whether or not taiknr
  has registered
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  what it wrote, because an extension's variable carries no change for the piece to count from

#### Scenario: A chain after it

- **WHEN** a document configures `notice` with the format `$timed(notice, 8)|accent` and a notice
  arrives
- **THEN** the row renders the notice in the theme's `accent` foreground, and renders nothing once
  eight seconds have passed, because a chain after `)` is read as one after `$notice` and the colour
  the format names is the strongest colour

#### Scenario: A form after it

- **WHEN** a document defines `llm` with the format `$timed(path, 5)|base` in a session whose working
  directory is `/Users/joelleibow/Projects/pi-jefferson`, within five seconds of the store's creation
- **THEN** the row renders `pi-jefferson`, because a form after `)` is the form of the variable the
  piece names

#### Scenario: In a notice kind's text

- **WHEN** a document writes `formats.miss: "$timed(notice, 8)"`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the kind, because a kind's text is plain

### Requirement: A hidden piece takes nothing with it

The piece alone MUST render nothing when its seconds run out or its variable is unknown or carries no
instant; the rest of the format and the label render as written. Whitespace a hidden piece leaves at
the content's edges MUST NOT render; between two pieces that render it MUST stay. When every piece of
the content that is not whitespace is a timed piece that hid, the label MUST NOT render either; an
empty format keeps its label. Source: `owner-rulings.md`, 2026-11-30; ADR 0006; ADR 0020.

#### Scenario: The rest of the format and the label stay

- **WHEN** a document defines `llm` with the label `LLM:` and the format `$model $timed(notice, 8)`,
  a notice arrives, and the render's instant is eight seconds past it
- **THEN** the row renders `LLM: claude-opus-4`, the model and the label untouched, because only that
  piece hid

#### Scenario: The label of a format whose only content hid

- **WHEN** a row places `notice` with nothing configured, a notice arrives, and its ten seconds pass
- **THEN** the row renders nothing, with no `Notice:` label and no gap, because the timed piece was the
  format's whole content

#### Scenario: A known empty value keeps the label

- **WHEN** a row places `path` with nothing configured, in a session whose working directory is `/`
- **THEN** the row renders `Path:` and its gap, as it does today, because `$path` is known and empty and
  no timed piece hid

#### Scenario: A shown piece before its time

- **WHEN** a row places `notice` with nothing configured and renders four seconds after a notice
  arrived
- **THEN** it renders `Notice: Cache miss: 125k tokens re-billed`, because the piece still shows

#### Scenario: The columns come back

- **WHEN** a row holding a fill instrument beside `$timed(notice, 8)` loses the notice's text to the
  time running out
- **THEN** the fill instrument takes the columns the piece held, in the render the piece hides in

#### Scenario: A hidden piece at the front

- **WHEN** `llm` has the label `LLM:` and the format `$timed(notice, 8) $model`, and the render's
  instant is eight seconds past a notice
- **THEN** the row renders `LLM: claude-opus-4`, because the space the piece left at the content's edge
  does not render

#### Scenario: A hidden piece between two that show

- **WHEN** `llm` has the label `LLM:` and the format `$model $timed(notice, 8) $provider`, and the
  render's instant is eight seconds past a notice
- **THEN** the row renders `LLM: claude-opus-4  anthropic`, the two spaces as written, because only
  the piece hid

### Requirement: A document defines a custom instrument

A document's `instruments` block MUST define a custom instrument under a key with no dot that is not
a shipped instrument's name, and that key MUST write a `format`; a key writing none MUST reject
the document. A custom instrument's full name MUST be `jefferson.custom.<name>`, and a row MAY place
either spelling. It has no default label. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S5, T11; `michael-council-rulings.md` M21.

#### Scenario: The card's instrument

- **WHEN** a document carries
  `{"instruments": {"llm": {"label": "", "format": "$model via|dim $provider 🤔 $thinking|capitalize"}}}`
  and a row places `llm`
- **THEN** the row renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim

#### Scenario: A definition with no format

- **WHEN** the `instruments` block carries `{"modle": {"label": ""}}` and no row places it
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  its missing `format`, because a bare name is a definition or a shipped instrument and neither is a
  label alone

#### Scenario: One definition, two rows

- **WHEN** two rows place `llm` and the document defines it once
- **THEN** both rows render it as configured, because a definition is one instrument

#### Scenario: A name a shipped instrument has

- **WHEN** the `instruments` block carries `{"model": {"format": "$model"}}`
- **THEN** it configures the shipped `model` instrument and defines nothing, because a shipped name
  cannot collide

#### Scenario: A dotted key

- **WHEN** the `instruments` block carries `{"taiknr.savings": {"format": "$taiknr.saved"}}`
- **THEN** the document defines no instrument, because a dotted key is an extension's instrument as
  it always was

#### Scenario: Both spellings of one definition

- **WHEN** a document defines `llm` and also configures `jefferson.custom.llm`
- **THEN** the document is rejected, and the warning names both spellings, as two spellings of one
  instrument already do

#### Scenario: One definition, one configuration

- **WHEN** a document defines `llm` once and places it in a row and configures it in the block
- **THEN** both resolve to one instrument with one configuration, and neither path warns

### Requirement: A custom instrument's definition does not outlive the read

The read MUST build the document's definitions before anything resolves. A row's key and the
`instruments` block both consult them before the registry, and the definitions MUST NOT outlive the
read. Source: `michael-council-rulings.md` M21.

#### Scenario: A definition does not outlive its document

- **WHEN** one read defines `llm` and the next read's document places `llm` and defines nothing
- **THEN** the next read renders the row's instrument as unknown and warns once, because the
  definition ended with the read that carried it

### Requirement: A custom instrument is held, contained and configured as a shipped one is

A custom instrument MUST take the options a shipped instrument takes, and MUST be held, contained and
refused alone as a shipped instrument naming a provider's variable is. Source:
`michael-council-rulings.md` M7, M11, M21, M30.

#### Scenario: A custom instrument's thresholds

- **WHEN** a document defines `llm` with the label `""`, the format
  `$contextPercent $bar(contextPercent)` and a threshold at 90 that sets
  `"format": "$contextPercent|error $bar(contextPercent)"`
- **THEN** from 90 the percentage renders in the theme's `error` colour, and below it in the state
  above

#### Scenario: A custom instrument words its own notice kinds

- **WHEN** a document defines `llm` with the format `$timed(notice, 8)` and its own `formats` for
  each kind
- **THEN** each kind's text is the one `llm` wrote, and `notice`'s own wording is unaffected

#### Scenario: A then getter that throws in a custom instrument

- **WHEN** a document defines `llm` naming `$taiknr.saved`, and taiknr's resolver returns an object
  whose `then` getter throws
- **THEN** `llm` renders nothing, every other row renders, one fault naming taiknr is reported, and pi
  keeps running

#### Scenario: A custom instrument naming an unregistered extension's variable

- **WHEN** a document defines `llm` with the format `$taiknr.saved` while `taiknr` is pending, a row
  places it, and taiknr then registers and reports `$4.10`
- **THEN** the row renders `blank` while taiknr is pending, and `$4.10` once it registers and reports

#### Scenario: A definition refused for a provider's fault

- **WHEN** taiknr is registered and a document defines `llm` with the format `$taiknr.nosuch`
- **THEN** `llm` alone is refused, its rows render `blank`, and one warning names `llm` and the
  variable taiknr does not provide

### Requirement: A command lists every variable and what it shows

`/jefferson` MUST answer whatever argument follows, the argument changing nothing. In pi's terminal
mode it MUST open the reference overlay (`reference-overlay`), which opens on Jefferson's tab. With
no footer installed it MUST answer that none is installed and open no overlay. Every other mode MUST
answer as it does today. Source: `owner-rulings.md` R1, R16; rulings, the extension tab's label.

#### Scenario: Jefferson's table alone

- **WHEN** `/jefferson` runs in the terminal mode and no extension has registered a variable
- **THEN** the overlay's Variables section shows Jefferson's own table, and no extension's tab

#### Scenario: An extension's table

- **WHEN** taiknr has registered `contextTokens`, reporting `125000`, and `/jefferson` runs in the
  terminal mode
- **THEN** taiknr's tab comes after Jefferson's and holds taiknr's own table, because taiknr published
  a variable this session

#### Scenario: The Shows column

- **WHEN** `/jefferson` runs while the model is `claude-opus-4`
- **THEN** the line for `$model` shows `claude-opus-4`, its own text, as "The Shows column is the
  variable's own text" states

#### Scenario: No footer installed

- **WHEN** `/jefferson` runs in the terminal mode and no footer is installed
- **THEN** the user is told that none is installed, and no overlay opens

#### Scenario: RPC, JSON and print

- **WHEN** `/jefferson` runs in RPC, JSON or print mode
- **THEN** the mode answers as it does today — the no-footer line in RPC and nothing in JSON and
  print — and no overlay is attempted

#### Scenario: Whatever argument follows

- **WHEN** `/jefferson` runs with an argument
- **THEN** the same answer comes as with no argument, because the argument changes nothing

### Requirement: A number modifier formats the number a variable hands out

A number modifier MUST format the number the variable before it carries, never the text that variable
hands out, and MUST NOT parse a number out of text. It MUST format exactly Jefferson's variables whose
own requirement gives them a number, as “A variable's own requirement says whether it carries a
number” sets out, beside an extension's variable whose declaration gives it a number. Source:
`owner-rulings.md`, R1, R2, R7.

#### Scenario: A count, formatted

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|group`, and the
  session's total is 117986, and the locale is en-US
- **THEN** the row renders `117,986`

#### Scenario: The number, not the text

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|decimal`, and the session's
  cost is 0.0973, which the variable's own text writes `$0.097`, and the locale is en-US
- **THEN** the row renders `0.10`, because the modifier formats the number and not the text

#### Scenario: A percentage the variable already writes as text

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|round`, and the
  estimate is 43.2%, which the variable's own text writes `43.2%`
- **THEN** the row renders `43`

#### Scenario: A form whose variable carries a number

- **WHEN** taiknr declares `saved` with a `short` form writing `$4` and the number 4.10, and a
  document configures an instrument with the format `$taiknr.saved|short|decimal`, and the locale is
  en-US
- **THEN** the row renders `4.10`, because the number modifier formats the number that variable
  carries

#### Scenario: A form on a variable whose number is absent

- **WHEN** `path` is configured with `label: ""` and the format `$path|relative|group`, the directory
  is `/a/b` and the home directory is `/a`
- **THEN** the row renders `~/b`, the form's own text, because the variable carries no number

#### Scenario: A form written after a number modifier

- **WHEN** `path` is configured with the format `$path|group|relative`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `|relative`, because a form is read only as the first name after its variable, although `path`
  declares `relative`

### Requirement: A number modifier on a value that has no number is ignored

A number modifier MUST do nothing where there is no number: a variable whose number is missing,
`null`, not finite, or the answer a numeric reading that fails gives, and literal text, which carries
no number. The text MUST render as it does with no modifier, the document MUST NOT be rejected, and
no warning MUST name the modifier. Source: `owner-rulings.md`, R3; ADR 0020.

#### Scenario: A variable that carries no number

- **WHEN** `model` is configured with `label: ""` and the format `$model|group`, and the store holds
  `claude-opus-4`
- **THEN** the row renders `claude-opus-4`, and the document loads as it does with no modifier

#### Scenario: A number the store has not reported

- **WHEN** `context` is configured with `label: ""` and the format `$contextTokens|group`, and the
  host's estimate is null
- **THEN** the row renders `?`, the variable's own text

#### Scenario: Literal text

- **WHEN** `model` is configured with `label: ""` and the format `via|round $model`, and the store
  holds `claude-opus-4`
- **THEN** the row renders `via claude-opus-4`

#### Scenario: Literal digits

- **WHEN** a format carries the literal text `1234|group`
- **THEN** the row renders `1234`, because no number is parsed out of text

#### Scenario: A provider's variable with no number

- **WHEN** `model` is configured with `label: ""` and the format `$taiknr.note|group`, taiknr
  registers `note` with a text and no numeric reading, and it reports `$4.10`
- **THEN** the row renders `$4.10`

#### Scenario: A numeric reading that throws

- **WHEN** taiknr reports `contextTokens` through a numeric reading that throws, and a document
  configures an instrument with the format `$taiknr.contextTokens|group`
- **THEN** the row renders the text taiknr hands out, and the fault is recorded once under that
  variable's scope as it is today

#### Scenario: A numeric reading that is not a number

- **WHEN** taiknr's numeric reading for `saved` answers `NaN`, and a document configures an
  instrument with the format `$taiknr.saved|group`
- **THEN** the row renders `$4.10`, the text, and one fault is recorded for that variable

### Requirement: A number modifier cannot make known what the text leaves unknown

Whether a variable is known MUST come from its text alone: a number a variable carries MUST NOT
render where that text is unknown, and a number modifier or a calculation MUST add no new way for an
instrument to go blank; only an operand whose text is unknown blanks it. Source: ADR 0020; ADR 0024.

#### Scenario: A known number beside an unknown text

- **WHEN** taiknr's variable `x` answers no text and the number 5, and a document configures an
  instrument with the format `$taiknr.x|group`
- **THEN** the row renders nothing, label included

#### Scenario: An unknown level

- **WHEN** `thinking` is configured with `label: ""` and the format `$thinking|group`, and the level
  is unknown
- **THEN** the row renders nothing

#### Scenario: A calculation with an unknown operand

- **WHEN** `context` is configured with `$calc(thinking + contextWindow)` and `thinking` is unknown
  while `contextWindow` is known
- **THEN** the instrument renders nothing, label included, because a named operand's text is unknown

#### Scenario: A calculation whose operand has known text and no number

- **WHEN** the host reports a null context token estimate (`?`) of a 200,000-token window and
  `context` uses `$calc(contextTokens / contextWindow * 100)`
- **THEN** the instrument is not blanked and renders `Context: ?`

### Requirement: A Boolean is not a number

A Boolean MUST be no number to a number modifier, to a calculation operand and to a bar: its text
renders, and its 1 or 0 MUST never be formatted or drawn. Source:
`archive/2026-12-01-number-modifiers/owner-rulings.md`, R4, R13; "A variable named for a boolean
field counts as a Boolean" says which values are Booleans.

#### Scenario: A flag

- **WHEN** `model` is configured with `label: ""` and the format `$taiknr.recallRunning|round`, and
  taiknr's recall flag reads true, whose text is `deciding` and whose numeric reading is 1
- **THEN** the row renders `deciding`, not `1`

#### Scenario: A bar of a flag

- **WHEN** an instrument's format draws `$bar(taiknr.recallRunning)` and the flag reads true
- **THEN** the bar draws an empty track and the state is chosen at 0, because a Boolean is no number

#### Scenario: A flag written as an operand

- **WHEN** one instrument draws `$bar(taiknr.recallRunning * 1)` and another draws
  `$calc(taiknr.recallRunning * 100)`, and the flag reads true
- **THEN** the bar draws the same empty track at 0 and the text piece renders `?`, because the flag is
  no number however it is written

### Requirement: A chain applies its modifiers by kind, not as written

A number modifier MUST be writable anywhere in a variable's chain, and a chain's number modifiers MUST
combine into one formatting of the number, so the order they are written in MUST NOT be visible. The
written order MUST decide only among text mutations and among colours; styles MUST merge in any order,
and number formatting MUST apply before any text mutation. Source: `owner-rulings.md`, R6; ADR 0021.

#### Scenario: Two number modifiers in either order

- **WHEN** one format writes `$contextPercent|percent|sign` and another `$contextPercent|sign|percent`,
  and the estimate is 43.2, and the locale is en-US
- **THEN** both rows render `+43.2%`

#### Scenario: A colour written before a number modifier

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|accent|group`, and the
  total is 117986, and the locale is en-US
- **THEN** the row renders `117,986` in the theme's `accent` foreground

#### Scenario: A style written before a number modifier

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|bold|group`, and the
  total is 117986, and the locale is en-US
- **THEN** the row renders `117,986` bold

#### Scenario: A mutation after a short compaction

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|compact|upper`, and
  the total is 117986, and the locale is en-US
- **THEN** the row renders `118K`, because the number is formatted before the mutation runs and the
  notation's `K` is already upper case

#### Scenario: A mutation after a long compaction

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|long|upper`, and the
  total is 117986, and the locale is en-US
- **THEN** the row renders `118 THOUSAND`, because the notation writes `118 thousand` first and the
  mutation upper-cases it

#### Scenario: Two mutations keep the order written

- **WHEN** `thinking` is configured with `label: ""` and the format `$thinking|upper|lower`, and the
  level is `high`
- **THEN** the row renders `high`, because among text mutations the last one written decides

#### Scenario: A number modifier that does nothing beside a mutation

- **WHEN** `model` is configured with `label: ""` and the format `$model|upper|group`, and the store
  holds `claude-opus-4`
- **THEN** the row renders `CLAUDE-OPUS-4`, because `group` found no number and the mutation still
  applies

### Requirement: Two number formattings that cannot both apply are refused

A chain MUST be refused if it asks for two number formattings that cannot both apply, as an unknown
modifier name is; when and how far, "A refused chain names its instrument and its two modifiers" says.
At most one style among `currency`, `percent`, `bytes` and `duration`; one notation, none beside `bytes`
or `duration`; one of `round` and `decimal`; `accounting` only beside `currency` or no style, never
beside a notation. Everything else composes. Source: AGENTS.md; `owner-rulings.md`, R3.

#### Scenario: Two styles in one chain

- **WHEN** a document configures `cost` with the format `$cost|percent|currency`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument,
  `percent` and `currency`

#### Scenario: A style and a notation

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|currency|compact`, and the
  cost is 117986, and the locale is en-US
- **THEN** the row renders `$118K`, because a style and a notation compose

#### Scenario: A notation beside a unit

- **WHEN** `tokens` is configured with the format `$totalTokens|bytes|compact`
- **THEN** the document is rejected, because `bytes` scales its own number and compact would scale it
  again

#### Scenario: Two digit counts in one chain

- **WHEN** `cost` is configured with the format `$cost|round|decimal`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument,
  `round` and `decimal`

#### Scenario: A digit count and a style

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|decimal|percent`, and the cost
  is 43.2, and the locale is en-US
- **THEN** the row renders `43.20%`, because a digit count and a style compose

#### Scenario: Accounting beside a notation

- **WHEN** `cost` is configured with the format `$cost|accounting|compact`
- **THEN** the document is rejected, because the platform writes no parentheses beside a notation

#### Scenario: Sign beside accounting

- **WHEN** one format writes `$cost|sign|accounting` for 5 and another for -5, and the locale is en-US
- **THEN** the first row renders `+5.00` and the second `(5.00)`, because the two compose and
  `accounting` writes no currency symbol of its own

#### Scenario: A name written twice

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|round|round`, and the cost is
  43.2
- **THEN** the row renders `43`, because a name written twice is no clash

### Requirement: A refused chain names its instrument and its two modifiers

A chain MUST be refused when its instrument's settings are checked:

- Jefferson's own instruments: the whole document;
- a provided instrument, in either of its formats: that instrument alone (“A provided instrument's
  settings are checked once both are in hand”);
- a form held until `ext` registers: that instrument alone once it does.

The warning MUST name the instrument and both modifiers, whatever its subject, so
`$model|percent|currency` MUST be refused although `$model` carries no number.

#### Scenario: A document refused whole

- **WHEN** a document configures `cost` with the format `$cost|bytes|duration`
- **THEN** the document is rejected, the default row renders, and one warning names `cost`, `bytes`
  and `duration`

#### Scenario: One instrument refused alone

- **WHEN** taiknr's declaration has the default format `$taiknr.saved|percent|currency`
- **THEN** only taiknr's instrument is refused, its rows render `blank`, and one warning names the
  instrument and the two modifiers

#### Scenario: A provided instrument the document configures

- **WHEN** taiknr has registered and a document configures `taiknr.savings` with the format
  `$cost|round|decimal`
- **THEN** the document loads, only `taiknr.savings` is refused, its rows render `blank`, and one
  warning names `taiknr.savings`, `round` and `decimal`

#### Scenario: A clash found when the extension registers

- **WHEN** a document configures `cost` with the format `$taiknr.saved|bytes|compact` while taiknr has
  not registered, and taiknr then registers `saved` with no form named `bytes`
- **THEN** the document loads, `cost` alone is refused once taiknr registers, its rows render `blank`,
  and one warning names `cost`, `bytes` and `compact`

### Requirement: A number modifier after a timed piece formats its number

A number modifier written after `$timed(name, seconds)` MUST format that variable's number as it would
directly after the variable, and the piece MUST still hide at its own instant. Source: ADR 0027;
`owner-rulings.md`, R6.

#### Scenario: A rounded timed piece

- **WHEN** a document defines `llm` with the format `$timed(contextPercent, 5)|round`, the estimate is
  43.2 and the piece still shows
- **THEN** the row renders `43`

#### Scenario: A timed piece hides as it does today

- **WHEN** the same format's five seconds have passed
- **THEN** the piece renders nothing and the rest of the format and the label stay

### Requirement: group writes the locale's group separators

`group` MUST write the locale's group separators in the number. Without it a number MUST carry none:
no modifier except a notation MAY add one of its own. Source: `research-chidi.md` §1;
`michael-orientation.md` trap 2.

#### Scenario: A count grouped

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|group`, the total is
  117986 and the locale is en-US
- **THEN** the row renders `117,986`

#### Scenario: A locale's own separators

- **WHEN** the same format renders on a machine whose locale is de-DE
- **THEN** the row renders `117.986`

#### Scenario: No other modifier groups

- **WHEN** one format writes `$totalTokens|round` for 117986.6 and another writes
  `$contextTokens|compact` for 117986 in en-US
- **THEN** the first row renders `117987` and the second `118K`, neither carrying a separator

#### Scenario: A notation grouped on request

- **WHEN** the number is 1234, the locale is de-DE, and the format writes `$totalTokens|compact|group`
- **THEN** the row renders `1.234`, because `group` forces the separators the notation leaves off

### Requirement: compact writes the platform's short form

`compact` MUST write the platform's short compact notation for the locale — `118K`, `1M`, `1.2M` in
en-US — and MUST NOT add a space or a form of its own. Source: `owner-rulings.md`, R10;
`research-chidi.md` §1.

#### Scenario: A count, compacted

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|compact`, the total is
  117986 and the locale is en-US
- **THEN** the row renders `118K`, with no space after the number

#### Scenario: A fraction below a thousand

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|compact`, and the
  estimate is 43.2 in en-US
- **THEN** the row renders `43`, because the notation alone rounds to two significant digits and no
  step precedes it

#### Scenario: A locale whose short form writes a space

- **WHEN** the number is 1000000, the format writes `$totalTokens|compact`, and the locale is de-DE
- **THEN** the row renders `1 Mio.`, the space between the number and the word being U+00A0

#### Scenario: A locale that abbreviates no thousands

- **WHEN** the number is 117986, the format writes `$totalTokens|compact`, and the locale is de-DE
- **THEN** the row renders `117.986`, the dot being U+002E, because German's short form abbreviates no
  thousands and writes that locale's own grouping

### Requirement: A number shows at most two of its decimals

A number modifier MUST show at most two of the number's decimals, dropping a trailing zero: `group` on
0.0973 MUST render `0.1`. A style that writes money MUST write both decimals; a notation MUST keep its
own rounding wherever that shows no more than two decimals, and where it would show a third, the number
MUST be rounded to two decimals first; money's two give way to a notation, and a written digit count
sets the notated number's decimals. Source: `owner-rulings.md`, R11, R10.

#### Scenario: A long fraction

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|percent`, and the
  reading is 11.798599999999999, and the locale is en-US
- **THEN** the row renders `11.8%`, because no more than two decimals are shown and a trailing zero is
  dropped

#### Scenario: Money keeps both decimals

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|accounting`, and the cost is
  0.0973, and the locale is en-US
- **THEN** the row renders `0.10`

#### Scenario: A fraction a compact notation rounds

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|compact`, the cost is 0.0973
  and the locale is en-US
- **THEN** the row renders `0.1`, because the notation alone would write `0.097`, a third decimal, so
  the number is rounded to two decimals first

#### Scenario: A fraction the notation keeps

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|compact`, the cost is 1.2451
  and the locale is en-US
- **THEN** the row renders `1.2`, because the notation's own rounding shows no third decimal and the
  number is rounded once

#### Scenario: A digit count under a notation

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|round|compact`, the cost is
  1499.5 and the locale is en-US
- **THEN** the row renders `1K`, because the whole-number rounding applies to the notated number,
  1.4995 thousand

#### Scenario: Money under a notation

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|currency|compact`, the cost is
  117986 and the locale is en-US
- **THEN** the row renders `$118K`, because the notation's rounding takes the two decimals money
  otherwise writes

### Requirement: decimal writes two decimals

`decimal` MUST write exactly two decimal places, zeroes included: 5 MUST render `5.00` and -0.0973
`-0.10`. It MUST take no argument, so a name carrying a digit count MUST be refused as a name the
extension does not implement. Source: `owner-rulings.md`, R7.

#### Scenario: A whole number

- **WHEN** `context` is configured with `label: ""` and the format `$contextWindow|decimal`, and the
  window is 200000, whose own text is `200k`, and the locale is en-US
- **THEN** the row renders `200000.00`, the zeroes written and no separator, because `group` is not
  written

#### Scenario: A negative fraction

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|decimal`, and the cost is
  -0.0973, and the locale is en-US
- **THEN** the row renders `-0.10`

#### Scenario: A digit count in the name

- **WHEN** a document configures `cost` with the format `$cost|decimal2`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier, because `decimal` takes no argument

### Requirement: percent reads the number on the 0–100 scale

`percent` MUST read its number on the 0–100 scale and write the locale's per-cent pattern: 43.2 MUST
render `43.2%` and 0.5 `0.5%`, so no provider changes. Source: `owner-rulings.md`, R8;
`research-chidi.md` §1.

#### Scenario: A percentage

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|percent`, the
  estimate is 43.2 and the locale is en-US
- **THEN** the row renders `43.2%`, the same text the variable writes without a modifier

#### Scenario: A fraction of one percent

- **WHEN** the reading is 0.5, and the locale is en-US
- **THEN** the row renders `0.5%`, not `50%`

#### Scenario: A locale's own per-cent pattern

- **WHEN** the same format renders on a machine whose locale is de-DE
- **THEN** the row renders `43,2 %`, the space before the `%` being U+00A0

### Requirement: currency writes US dollars

`currency` MUST write the number as US dollars: the numbers providers hand Jefferson are dollars, and
no setting changes that. The locale MUST decide the symbol's place and the separators. Source:
`michael-orientation.md` §5; `research-chidi.md` §2.

#### Scenario: A cost

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|currency`, the cost is 0.42 and
  the locale is en-US
- **THEN** the row renders `$0.42`

#### Scenario: A count of dollars

- **WHEN** a session's cost is 117986, the format is `$cost|currency` and the locale is en-US
- **THEN** the row renders `$117986.00`, because a dollar's minor unit takes two decimals and `group`
  is not written

#### Scenario: A locale that puts the symbol last

- **WHEN** the cost is 0.42 and the same format renders on a machine whose locale is de-DE
- **THEN** the row renders `0,42 $`, the space before the symbol being U+00A0

### Requirement: accounting writes a negative in the locale's pattern

`accounting` MUST write a negative as the locale's own accounting pattern does: parentheses in place
of the minus in en-US, so -0.0973 MUST render `(0.10)`. It MUST add no currency symbol, and with no
`currency` it MUST drop the currency part and any part beside it that holds only whitespace. Source:
`owner-rulings.md`, R12; `research-chidi.md` §1.

#### Scenario: A negative cost

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|accounting`, the cost is
  -0.0973 and the locale is en-US
- **THEN** the row renders `(0.10)`, with no minus sign inside the parentheses

#### Scenario: A positive cost

- **WHEN** the cost is 0.0973, and the locale is en-US
- **THEN** the row renders `0.10`, with no parentheses

#### Scenario: Beside currency

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|currency|accounting`, the cost
  is -0.0973 and the locale is en-US
- **THEN** the row renders `($0.10)`

#### Scenario: A locale with no accounting pattern

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|accounting`, the cost is
  -0.0973 and the locale is de-DE
- **THEN** the row renders `-0,10`, the minus its own accounting pattern writes

#### Scenario: A locale whose brackets sit beside the number

- **WHEN** the same format renders on a machine whose locale is nl-NL
- **THEN** the row renders `(0,10)`, with no space inside the brackets, because the part the dropped
  symbol left behind held only whitespace

### Requirement: sign writes a plus and no sign on zero

`sign` MUST write a plus on a positive number, a minus on a negative one and nothing on zero: 5 MUST
render `+5`, -5 `-5` and 0 `0`. Source: `michael-orientation.md` §5; `research-chidi.md` §1.

#### Scenario: A positive number

- **WHEN** a format writes `$cost|sign` and the cost is 5
- **THEN** the row renders `+5`

#### Scenario: A negative number

- **WHEN** the cost is -5
- **THEN** the row renders `-5`

#### Scenario: Zero

- **WHEN** the cost is 0
- **THEN** the row renders `0`, with no sign

### Requirement: round writes the nearest whole number

`round` MUST write the whole number nearest the value, a half going away from zero: 43.2 MUST render
`43` and 0.5 `1`. Source: `research-chidi.md` §1 (the platform's default rounding);
`owner-rulings.md`, R2.

#### Scenario: A percentage rounded down

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|round`, and the
  estimate is 43.2
- **THEN** the row renders `43`

#### Scenario: A half

- **WHEN** the reading is 0.5
- **THEN** the row renders `1`

#### Scenario: Rounding a small negative to nothing

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|round`, and the cost is
  -0.0973
- **THEN** the row renders `0`, as "No number renders as negative zero" says

### Requirement: No number renders as negative zero

A number MUST NOT render as `-0`: a value that rounds to zero MUST render with no sign, whatever
modifier wrote it. Source: `michael-orientation.md` trap 4; `research-chidi.md` §1.

#### Scenario: A rounded negative

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|round`, and the cost is
  -0.001
- **THEN** the row renders `0`

#### Scenario: A negative that keeps decimals

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|decimal`, and the cost is
  -0.001, in en-US
- **THEN** the row renders `0.00`

#### Scenario: Accounting on a value that rounds to zero

- **WHEN** the cost is -0.001 and the format is `$cost|accounting`, in en-US
- **THEN** the row renders `0.00`, with no parentheses and no minus

#### Scenario: Currency on a value that rounds to zero

- **WHEN** the cost is -0.001 and the format is `$cost|currency`, in en-US
- **THEN** the row renders `$0.00`

#### Scenario: A notation on a value that rounds to zero

- **WHEN** the cost is -0.0001 and the format is `$cost|compact`, in en-US
- **THEN** the row renders `0`

#### Scenario: Sign on a value that rounds to zero

- **WHEN** the cost is -0.001 and the format is `$cost|sign`, in en-US
- **THEN** the row renders `0`

#### Scenario: Duration on a value that rounds to zero

- **WHEN** the cost is -0.001 and the format is `$cost|duration`, in en-US
- **THEN** the row renders `0s`

#### Scenario: A provider's negative zero

- **WHEN** taiknr's numeric reading for `saved` answers `-0` and the format is `$taiknr.saved|group`
- **THEN** the row renders `0`

### Requirement: duration reads its number as seconds

`duration` MUST read its number as seconds, split it into days, hours, minutes and seconds, and write
nonzero parts in the locale's narrow unit, joined by its list. Its number MUST be rounded as it will be
shown (whole under `round`, else two decimals) before the split, so rounding MUST carry into the next
unit; a digit count sets the seconds part's decimals alone. A negative MUST keep the platform's minus on
the first part. Source: `owner-rulings.md`, R5, R2; `research-chidi.md` §4.

#### Scenario: A minute and six seconds

- **WHEN** a format writes `|duration` after a variable whose number is 66, and the locale is en-US
- **THEN** the row renders `1m 6s`

#### Scenario: Hours, minutes and seconds

- **WHEN** the variable's number is 3725 and the locale is en-US
- **THEN** the row renders `1h 2m 5s`

#### Scenario: Less than a minute

- **WHEN** the variable's number is 45, and the locale is en-US
- **THEN** the row renders `45s`, with no minute part

#### Scenario: A locale's own units

- **WHEN** the variable's number is 66 and the locale is de-DE
- **THEN** the row renders `1 Min., 6 Sek.`

#### Scenario: Zero

- **WHEN** the variable's number is 0, and the locale is en-US
- **THEN** the row renders `0s`

#### Scenario: A day or more

- **WHEN** the variable's number is 90000, and the locale is en-US
- **THEN** the row renders `1d 1h`, the day written rather than 25 hours

#### Scenario: A fraction of a second

- **WHEN** the variable's number is 66.75, and the locale is en-US
- **THEN** the row renders `1m 6.75s`, with no more than two decimals

#### Scenario: Two decimals on the seconds

- **WHEN** a format writes `|duration|decimal` after a variable whose number is 66, and the locale is
  en-US
- **THEN** the row renders `1m 6.00s`, because the digit count sets the seconds part's decimals alone

#### Scenario: A value that rounds up a unit

- **WHEN** the variable's number is 59.999, and the locale is en-US
- **THEN** the row renders `1m`, because the seconds round to 60 and carry

#### Scenario: A rounded duration carries

- **WHEN** a format writes `|duration|round` after a variable whose number is 59.6, and the locale is
  en-US
- **THEN** the row renders `1m`, because the number is rounded to whole seconds before the split

#### Scenario: A negative duration

- **WHEN** the variable's number is -66, and the locale is en-US
- **THEN** the row renders `-1m 6s`

### Requirement: bytes scales its number by 1000

`bytes` MUST scale the number by 1000, moving up one unit from the byte to at most the petabyte for as
long as the number, rounded as it will be shown, is 1000 or more, and write the platform's short unit
for the locale: 1200000 MUST render `1.2 MB`, 1337 `1.34 kB` and 999999 `1 MB`. Base 1000 MUST be
fixed, never a setting, and a negative MUST keep its sign. Source: `owner-rulings.md`, R2, R11;
`research-chidi.md` §5.

#### Scenario: A megabyte

- **WHEN** a format writes `|bytes` after a variable whose number is 1200000, and the locale is en-US
- **THEN** the row renders `1.2 MB`

#### Scenario: A kilobyte

- **WHEN** the variable's number is 1337 and the locale is en-US
- **THEN** the row renders `1.34 kB`, because the base is 1000 and the number keeps two decimals

#### Scenario: Below a kilobyte

- **WHEN** the variable's number is 512 and the locale is en-US
- **THEN** the row renders `512 byte`, the platform's own short unit

#### Scenario: A locale's own unit

- **WHEN** the variable's number is 1337 and the format renders on a machine whose locale is de-DE
- **THEN** the row renders `1,34 kB`, with the comma that locale writes

#### Scenario: Rounding to the next unit

- **WHEN** the variable's number is 999999, and the locale is en-US
- **THEN** the row renders `1 MB`, because the unit is chosen after the rounding, and 999.999 renders
  `1 kB` for the same reason

#### Scenario: Just below the next unit

- **WHEN** the variable's number is 999994 and the locale is en-US
- **THEN** the row renders `999.99 kB`

#### Scenario: Well below the next unit

- **WHEN** the variable's number is 995000 and the locale is en-US
- **THEN** the row renders `995 kB`, because the unit moves up only when the rounded number reaches
  1000

#### Scenario: A rounded count of bytes

- **WHEN** a format writes `|bytes|round` after a variable whose number is 999600, and the locale is
  en-US
- **THEN** the row renders `1 MB`, because the unit is chosen from the number as it will be shown

#### Scenario: Zero and a fraction of a byte

- **WHEN** the variable's number is 0, and another format's variable carries 0.4, and the locale is
  en-US
- **THEN** the rows render `0 byte` and `0.4 byte`

#### Scenario: A negative count of bytes

- **WHEN** the variable's number is -1337 and the locale is en-US
- **THEN** the row renders `-1.34 kB`, because the magnitude is scaled and the sign kept

#### Scenario: The largest unit

- **WHEN** the variable's number is 1e18, and the locale is en-US
- **THEN** the row renders `1000 PB`, because the platform's largest byte unit is the petabyte

### Requirement: long writes the platform's long notation

`long` MUST write the platform's long compact notation for the locale: `118 thousand` in en-US and
`118 Tausend` in German, where the short form abbreviates no thousands. It MUST follow the locale as
`compact` does, and it MUST round as a notation does. Source: `owner-rulings.md`, R2, R10;
`research-chidi.md` §1.

#### Scenario: The long form in English

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|long`, the total is
  117986 and the locale is en-US
- **THEN** the row renders `118 thousand`, the space being U+0020

#### Scenario: The long form in German

- **WHEN** the same format renders on a machine whose locale is de-DE
- **THEN** the row renders `118 Tausend`, the space being U+0020

### Requirement: Number modifiers follow the machine's locale

Every number modifier MUST use the locale the platform resolves from the environment pi started with,
when the document sets none, and MUST never be refused for the environment it finds. Changing a locale
variable after pi starts MUST NOT change a number. Jefferson's own default texts MUST keep their own
rules. Source: `owner-rulings.md`, R5; `research-chidi.md` §3; `michael-orientation.md` trap 10.

#### Scenario: A German machine

- **WHEN** the machine sets `LANG=de_DE.UTF-8` and no `locale` in the document, and a format writes
  `$totalTokens|group` for 117986
- **THEN** the row renders `117.986`

#### Scenario: A locale variable the platform ignores

- **WHEN** the machine sets `LC_NUMERIC=de_DE.UTF-8` and no other locale variable
- **THEN** the number renders as en-US does, because the platform reads no `LC_NUMERIC`

#### Scenario: `LC_ALL` over `LANG`

- **WHEN** the machine sets `LC_ALL=C` beside `LANG=de_DE.UTF-8`
- **THEN** the number renders as en-US does, because `C` resolves to en-US

#### Scenario: A C locale with a codeset

- **WHEN** the machine sets `LANG=C.UTF-8`
- **THEN** the number renders as en-US does

#### Scenario: A POSIX locale carrying a modifier

- **WHEN** the machine sets `LANG=de_DE.UTF-8@euro`
- **THEN** numbers render as German does, and nothing faults

#### Scenario: A machine with no locale

- **WHEN** the environment sets no locale at all
- **THEN** the number renders as en-US does

### Requirement: A top-level locale overrides the machine's

The document MAY carry a top-level `locale`: a string `Intl.getCanonicalLocales` accepts and
`Intl.NumberFormat.supportedLocalesOf` answers, used in its canonical form, which MUST set the locale
every number modifier writes. Any other value MUST reject the document, and the warning MUST name
`locale` and the expected form `en-US`. A project document's `locale` MUST replace the agent
document's. Source: `owner-rulings.md`, R5; `michael-orientation.md` §5; `research-chidi.md` §3.

#### Scenario: An override

- **WHEN** the document sets `"locale": "de-DE"` and a format writes `$totalTokens|group` for 117986
- **THEN** the row renders `117.986`, whatever the machine's own locale is

#### Scenario: A POSIX spelling

- **WHEN** the document sets `"locale": "en_US.UTF-8"`
- **THEN** the document is rejected, the default row renders, and the warning names `locale` and the
  expected form `en-US`

#### Scenario: A tag the platform does not support

- **WHEN** the document sets `"locale": "xx"`
- **THEN** the document is rejected rather than falling back silently, because no locale data answers
  to that tag

#### Scenario: A locale that is not a string

- **WHEN** the document sets `"locale": 5`
- **THEN** the document is rejected, the default row renders, and the warning names `locale`

#### Scenario: A tag written in lower case

- **WHEN** the document sets `"locale": "en-us"`
- **THEN** the document is accepted, and numbers render as `en-US` does, because the tag is used in
  its canonical form

#### Scenario: A project's document

- **WHEN** the agent document sets `locale` to `en-US` and a trusted project's document sets it to
  `de-DE`
- **THEN** numbers render as de-DE does, because a project's document replaces the agent's whole

#### Scenario: No override

- **WHEN** the document carries no `locale`
- **THEN** numbers follow the machine's locale, as "Number modifiers follow the machine's locale" says

### Requirement: A number modifier changes the value's text alone

A number modifier MUST change only the text its piece renders. The variable's own colour MUST read the
text the variable handed out, a bar or a threshold MUST read the number it reads today, and a form's
text MUST stay the text the variable handed out. Source: `michael-orientation.md` trap 12, §5;
ADR 0020.

#### Scenario: A variable's own colour

- **WHEN** taiknr's variable `saved` carries 4.10, writes the text `$4.10` and colours that text, and a
  format writes `$taiknr.saved|group`, and the locale is en-US
- **THEN** the row renders `4.1` in that colour, because the colour read `$4.10`, the text the
  variable handed out, and a number modifier never changes what the colour receives

#### Scenario: A bar beside a formatted number

- **WHEN** `context` is configured with the format `$contextPercent|percent $bar(contextPercent)`, and
  the estimate is 43.2
- **THEN** the text reads `43.2%` and the bar fills 43.2% of its track, the number it read before this
  change

#### Scenario: A form's text decides blanking

- **WHEN** taiknr declares `saved` with a `short` form and hands out no text at all, its number is
  4.10, and a document writes `$taiknr.saved|short|group`
- **THEN** the row renders nothing, label included, because the form's text is still the text the
  variable handed out and a number cannot rescue it

### Requirement: Jefferson ships spacer, an instrument that fills and draws nothing

Jefferson MUST ship an instrument named `spacer`, registered as `jefferson.default.spacer`, with no
default label, an empty default format and `fills` set, so it takes the row's spare columns at every
reading and draws no text. It MUST read no datum. `blank` MUST keep its placeholder text and stay the
instrument an unknown or refused name renders. Source: `owner-rulings.md` R15.

#### Scenario: A spacer between two instruments

- **WHEN** a row of `model`, `spacer` and `thinking`, each left-aligned, renders at 80 columns
- **THEN** `model` sits at the left edge, `thinking` ends at the right edge, and every column between
  them is empty

#### Scenario: A spacer reads nothing

- **WHEN** `spacer` renders over readings where every datum is unknown or throws when read
- **THEN** it renders empty text and still fills

#### Scenario: A mistyped name still shows

- **WHEN** a row names an instrument nothing registers
- **THEN** that entry renders `blank`'s placeholder text, not the spacer's empty text

### Requirement: An instrument takes an active format and an inactive format

An instrument's settings MUST accept `active` and `inactive` beside `format`, each a format string,
and MUST accept either alone. They MUST be that instrument's own settings, and MUST NOT be kinds
inside `formats`. A document's definition MUST still write a `format`. Source: `owner-rulings.md`, R1,
R3; ADR 0026.

#### Scenario: Joel's recall flag

- **WHEN** a document configures the instrument `recallState` with the label `Recall:`, the format
  `$taiknr.recallRunning`, `active: "deciding"` and `inactive: "idle"`, and taiknr reports true
- **THEN** a row placing `recallState` renders `Recall: deciding`

#### Scenario: A document that writes neither key

- **WHEN** a document configures an instrument and writes neither `active` nor `inactive`
- **THEN** every row placing it renders exactly what it renders today, because the two keys change
  nothing until one is written

#### Scenario: A definition still writes a format

- **WHEN** a document defines `recall` with `active` and `inactive` and no `format`, and no row places
  it
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and its missing `format`, because a definition still writes one

#### Scenario: One setting, two rows

- **WHEN** two rows place the instrument the document configured with both keys
- **THEN** both show the same words in the same state, because the settings belong to the instrument's
  name and not to a row

### Requirement: The latest value the provider reported picks the format

The most recent value a provider reported for the flag MUST pick which of the two renders: `active`
while it is true, `inactive` while it is false. The pick MUST follow that value and MUST NOT read the
text or the number the flag's variable hands out. Source: `owner-rulings.md`, R1, R3;
`michael-orientation.md` traps 4–5.

#### Scenario: A flag that starts and stops

- **WHEN** taiknr reports true and later reports false, and the instrument writes both keys
- **THEN** the row renders `active`'s text from the render after the first report, and `inactive`'s
  from the render after the second

#### Scenario: A provider's own wording is not what picks

- **WHEN** taiknr's variable words false as `idle` and the document's `inactive` writes `round over`
- **THEN** the row renders `round over` while the report is false, because the pick follows the
  reported value and not the variable's text

#### Scenario: A value once reported stays in force

- **WHEN** taiknr reports true and then the instrument renders several times with no further report
- **THEN** every one of those renders shows `active`'s text, because the latest value the provider
  gave stays in force

#### Scenario: The provider's own text is not consulted

- **WHEN** taiknr reports true, its variable's text resolver would throw, and `active` names no
  variable
- **THEN** the row renders `active`'s text and no fault is recorded, because the pick reads the value
  the provider reported and runs none of its code

### Requirement: The chosen format is the instrument's whole text

Whichever format the flag picks MUST render instead of `format`, as the instrument's whole text: no
part of `format` renders beside it. The label, its gap, the instrument's `style` and every other
setting MUST apply to the chosen text as they do to `format`. Source: `owner-rulings.md`, R3;
`michael-orientation.md` §4, reading B.

#### Scenario: The whole text replaces the format

- **WHEN** the format is `$taiknr.recallRunning · $taiknr.recallIds ids`, `active` is `deciding`, and
  taiknr reports true
- **THEN** the row renders `Recall: deciding`, and the ids are gone, because the chosen format is the
  whole text

#### Scenario: An unavailable variable the chosen format does not name

- **WHEN** the format is `$taiknr.recallRunning · $taiknr.recallIds ids`, `active` is `deciding`, the
  flag is true and `recallIds` is unreported
- **THEN** the row renders `Recall: deciding`, because only the variables the picked format names can
  blank the instrument

#### Scenario: An unavailable variable the chosen format names

- **WHEN** `active` names a variable that is unknown at that render and the flag is true
- **THEN** the instrument renders nothing, its label included, because blanking is judged against the
  format of the state in force

#### Scenario: Text the two states share

- **WHEN** the user wants the ids shown while recall runs
- **THEN** they write them in `active`, as `deciding · $taiknr.recallIds ids`, because no part of the
  top-level format renders beside the chosen one

#### Scenario: The label still goes in front

- **WHEN** the instrument's label is `Recall:` and the flag is false, so `inactive` is the text
- **THEN** the row renders `Recall: idle`, with the one gap between them

#### Scenario: The style covers the chosen text

- **WHEN** the instrument's style sets a background and the flag picks `active`
- **THEN** the chosen text renders on that background, and the label with it, as `format`'s text does

### Requirement: A flag with no reported value is not false

Before a provider has reported the flag, it MUST have no value: neither key's text MUST render, and
the instrument MUST render the format of the state in force, as it does with the two keys absent. The
state in force is the one "Inside a threshold the two keys layer as format does" describes. An
unreported value MUST NOT be read as false, and a number the flag's variable carries MUST NOT stand in
for one. Source: `michael-orientation.md` §5 point 6; `number-modifiers` R4.

#### Scenario: Before the provider's first report

- **WHEN** a row places the instrument before taiknr's own session start has reported the flag
- **THEN** the row renders as it renders with neither key written, which is nothing at all where the
  state in force's format names only the flag, because the flag is unknown

#### Scenario: A provider that never reports

- **WHEN** a provider declares the boolean field and a variable of that name and reports no value for
  it
- **THEN** the instrument renders the format of the state in force, never `inactive`'s

#### Scenario: A number is no value

- **WHEN** the flag has no reported value and its variable's numeric reading answers 0
- **THEN** the row renders the format of the state in force, because a number does not stand in for a
  reported value

### Requirement: One of the two formats written alone is enough

Writing one key without the other MUST be accepted, and the state whose key the document leaves out
MUST render the format of the state in force, as it does with no reported value. The state in force
is the one "Inside a threshold the two keys layer as format does" describes. The instrument MUST NOT
be refused for the missing key. Source: `michael-orientation.md` §5 point 7.

#### Scenario: Only active written

- **WHEN** the document writes `active` and not `inactive`, and the flag is true and then false
- **THEN** the row renders `active`'s text while true, and the format of the state in force while
  false

#### Scenario: Only inactive written

- **WHEN** the document writes `inactive` and not `active`, and the flag is false and then true
- **THEN** the row renders `inactive`'s text while false, and the format of the state in force while
  true

#### Scenario: No warning for the missing key

- **WHEN** a document writes one of the two and is read
- **THEN** the document is accepted and no warning names the key it left out

### Requirement: The flag is the Boolean a provider's field declares

A flag MUST be a Boolean some format of the instrument names, with or without a number. Which
variables are Booleans is instrument-registration's "A variable named for a boolean field counts as a
Boolean"; a composed variable and Jefferson's own name none. A format names a flag wherever it
names the variable, `$bar(...)` included, and as an operand of a calculation. Source:
`number-modifiers` R13; `archive/2026-12-01-state-based-instruments/michael-orientation.md` §5 point 4.

#### Scenario: taiknr's recall flag

- **WHEN** taiknr declares the boolean field `recallRunning` and a variable of that name, and a
  document writes both keys for an instrument whose format names `$taiknr.recallRunning`
- **THEN** the value taiknr reports for that field picks the format, taiknr having changed nothing

#### Scenario: A flag a provider gives no number

- **WHEN** a provider declares the boolean field `working` and a variable of that name with a text and
  no numeric reading, and a document writes both keys around `$ext.working`
- **THEN** the two states render, because a provider may drop the number and the variable is a
  Boolean either way

#### Scenario: A bar of a flag

- **WHEN** the format is `$bar(taiknr.recallRunning)`, `active` is `busy`, and taiknr declares
  `recallRunning` boolean
- **THEN** the instrument is accepted, and while the flag is true the row renders `busy`, because a
  bar names its variable as a format does

#### Scenario: A number field is no flag

- **WHEN** taiknr declares `pendingArchive` as a number and a variable of that name, and a document
  writes `active` for an instrument whose only format names `$taiknr.pendingArchive`
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and `active`,
  and the rest of the document renders, in either load order, because only a field declared boolean
  makes a variable a flag

#### Scenario: A composed variable names no flag

- **WHEN** a document's definition writes `active` for an instrument whose formats name `$notice` and
  no other variable
- **THEN** the document is rejected, because a composed variable is no flag

#### Scenario: A field another name reads

- **WHEN** a provider declares the boolean field `recallRunning` and a variable named `state` reading
  it, and a document writes `active` for an instrument naming `$ext.state`
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and `active`,
  and the rest of the document renders, because no format names the variable that carries the field's
  name

### Requirement: An instrument that names no flag refuses the two keys

A key an instrument writes at the top level or in a threshold it honours MUST be refused when none of
its formats, honoured thresholds included, names a flag. It takes the channel every check on a named
variable takes — the whole document where no format names an extension's variable, that instrument
alone where one does, per "A provider's variable is checked when both are in hand" — with one warning
naming the instrument and the key. Source: `michael-orientation.md` §5 point 8.

#### Scenario: One of Jefferson's own instruments

- **WHEN** a document gives `path` an `active` format and no format of `path` names an extension's
  variable
- **THEN** the document is rejected, the default row renders, and the warning names `path` and
  `active`

#### Scenario: A document's own definition

- **WHEN** a document defines `llm` with the format `$model` and the setting `"active": "working"`
- **THEN** the document is rejected, the default row renders, and the warning names `llm` and `active`

#### Scenario: A provided instrument

- **WHEN** a provided instrument that opted in names no flag in its formats and the `instruments`
  block gives it an `inactive` format
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and
  `inactive`, and the rest of the document renders

#### Scenario: A key written beside a variable that is no flag

- **WHEN** a document writes `inactive` for an instrument whose only named variable is `$model`
- **THEN** the document is refused, because no format names a Boolean at all

#### Scenario: A definition held for a provider's registration

- **WHEN** a document defines `recall` with the format `$taiknr.pendingArchive` and
  `"active": "working"`, and taiknr registers before the read in one run and after it in the other
- **THEN** both runs refuse `recall` alone, its rows render `blank`, one warning names it and `active`,
  and the rest of the document renders, because the check waits on taiknr's field declarations either
  way

#### Scenario: A key in a threshold the reader drops

- **WHEN** a document gives `context` the format `$contextPercent $bar(contextPercent)` and
  `thresholds: [{"activeAt": 150, "active": "hot"}]`
- **THEN** the document is accepted, no warning names `active`, and `hot` never renders, because a
  threshold the reader drops plays no part ("Only the four lowest thresholds are honoured")

### Requirement: An instrument answers to one flag

An instrument that writes `active` or `inactive`, at the top level or in a threshold it honours, MUST
name at most one flag across `format`, both keys and every honoured threshold's formats, from the
declarations the check judges ("The check waits for the flag's field declarations"). A second flag MUST
be refused on the channel the no-flag refusal takes, with a warning naming it. Source:
`michael-orientation.md` §5 point 8; statusline's "A bar's name is the one its thresholds watch".

#### Scenario: Two flags in one instrument

- **WHEN** `format` names `$taiknr.recallRunning` and `active` names `$taiknr.archiving`, and taiknr
  declares both fields boolean
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and the
  second flag, and the rest of the document renders, in either load order

#### Scenario: A second flag named in a bar

- **WHEN** `format` names `$taiknr.recallRunning` and `active` is `$bar(taiknr.otherFlag)`, and taiknr
  declares both fields boolean
- **THEN** only that instrument is refused, its rows render `blank`, and one warning names it and
  `taiknr.otherFlag`, because a bar names its variable as a format does

#### Scenario: A threshold's own key names another flag

- **WHEN** the top-level format names one flag and a threshold's own `inactive` names another, both
  declared boolean
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and the
  second flag, and the rest of the document renders

#### Scenario: One flag named twice

- **WHEN** `format` and `active` both name `$taiknr.recallRunning`
- **THEN** the document is accepted, because the instrument answers to one flag however many of its
  formats name it

#### Scenario: Two flags and neither key written

- **WHEN** a document's definition has the format `$ext.working · $ext.connected`, both fields are
  declared boolean, and neither key is written
- **THEN** the document is accepted and the row renders both texts, because the limit answers only
  which flag picks

### Requirement: Each key's value is a format string

Each key's value MUST be a format string, not a settings object, read by every rule a `format` is read
by, so a bad value takes the fault a bad format takes from the parse alone. A value that is not a
string MUST be refused. Source: `michael-orientation.md` §5 point 3.

#### Scenario: A settings object where a format belongs

- **WHEN** a document gives one of Jefferson's own instruments `"active": {"fg": "warning"}`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `active`

#### Scenario: A format naming no variable

- **WHEN** a document writes `"inactive": "idle · $recallIds"` on one of Jefferson's own instruments,
  and Jefferson provides no variable named `recallIds`
- **THEN** the document is rejected, and the warning names the instrument and the variable, as a bad
  `format` is refused

#### Scenario: A bad value on a provided instrument

- **WHEN** the `instruments` block gives a provided instrument that opted in
  `"inactive": {"fg": "warning"}`
- **THEN** only that instrument is refused, its rows render `blank`, and one warning names it and
  `inactive`, as a bad `format` on a provided instrument is refused

#### Scenario: An empty string

- **WHEN** a document writes `"inactive": ""` and the instrument carries a label, and the flag is
  false
- **THEN** the row renders the label alone, as an empty `format` leaves its label alone

### Requirement: Both keys are formats and take every rule a format takes

Each key MUST be a format in the language's sense: it MUST take the modifiers, a theme colour,
`$bar`, `$timed`, the trimming and the unknown-variable rule that `format` takes, and MUST join the
checks a format joins, the one-bar and one-composed checks among them. A state's colour MUST be
written in that state's format. Source: `michael-orientation.md` §4, trap 6; ADR 0021.

#### Scenario: A colour per state

- **WHEN** `active` is `deciding|warning` and `inactive` is `idle`, and the flag is true and then
  false
- **THEN** the first text renders in the theme's `warning` foreground and the second keeps the
  instrument's own style, because each state's colour is written in its own format

#### Scenario: A bar in one state

- **WHEN** `active` places `$bar(taiknr.pct)`, `format` places none, `taiknr.pct` reads 60 and the flag
  is true
- **THEN** the bar draws where that format puts it with 60% of its columns filled, not an empty track
  and not an empty instrument, and the instrument takes the width its text needs while the flag is
  false

#### Scenario: Thresholds a state's bar makes acceptable

- **WHEN** the format is `$taiknr.recallRunning`, `active` is `$bar(taiknr.pct) deciding`, and
  `thresholds` is `[{"activeAt": 50, "inactive": "idle, busy"}]`
- **THEN** the document is accepted, and with the flag false the row renders `idle, busy` where `pct`
  reads 60 and the top-level format where it reads 40, because a bar in a state is a format drawing a
  bar

#### Scenario: A timed piece in a state

- **WHEN** the format is `$taiknr.recallRunning`, `active` is `$timed(notice, 8) deciding`, the flag
  is true and a notice is posted
- **THEN** for eight seconds the row renders the notice's text and then `deciding`, and from eight
  seconds on `deciding` alone, as the same piece behaves in a `format`

#### Scenario: Whitespace at a key's edges

- **WHEN** `inactive` is written `  idle  `
- **THEN** the row renders `idle`, because a key's text is trimmed as a format's is

#### Scenario: A second bar across the two states

- **WHEN** `format` draws `$bar(contextPercent)` and `active` draws `$bar(contextTokens)`
- **THEN** the document is rejected and the warning names the second, because the instrument has one
  bar variable whatever state names it

#### Scenario: A second composed variable across the two states

- **WHEN** `format` names `$notice` and `active` names `$taiknr.state`, which is composed
- **THEN** only that instrument is refused, its rows render `blank`, one warning names it and the
  second composed variable, and the rest of the document renders, in either load order, as a second
  composed variable from a provider is refused today

#### Scenario: A composed variable a state names

- **WHEN** taiknr declares the boolean field `working` and a variable of that name, and a composed
  variable `state` that selects `busy` while `working` is true, with the kind text `Working on $saved`;
  the format is `$taiknr.working` and `active` is `$taiknr.state`; and taiknr reports `working` true and
  `saved` `3`
- **THEN** the row renders `Working on 3`, because a state's format composes the composed variable it
  names

### Requirement: The flag picks one state per sample

The pick MUST be made once for a sample, so every placement in that sample renders the same text and
the fill agrees with it. The format the flag picks MUST decide whether the instrument fills, as a
threshold's format does, and the pick MUST NOT depend on the width. Source: `michael-orientation.md`
trap 9; statusline's "A threshold's format decides whether the instrument fills".

#### Scenario: A fill that comes and goes with the flag

- **WHEN** `format` is `$taiknr.recallRunning` and `active` is
  `$taiknr.recallRunning $bar(taiknr.pct)`
- **THEN** the instrument fills the row's spare columns while the flag is true and stops filling
  while it is false, and the row reflows as a threshold's own format makes it

#### Scenario: The state at two widths

- **WHEN** the instrument renders at width 0 and again at width 200 with the same report
- **THEN** the same state is in force both times, because the state comes from the report and never
  from the width

#### Scenario: One instrument twice in a row

- **WHEN** one row places the instrument at two positions and the flag is true
- **THEN** both positions render `active`'s text, because the sample made one pick

### Requirement: Inside a threshold the two keys layer as format does

Both keys MUST be accepted in a threshold, and one a threshold leaves out MUST come from the top
level, never another threshold. This qualifies "A threshold sets the instrument's state at a
percentage": the bar's number chooses and layers the state, then the flag's latest value picks that
state's `active` or `inactive` where it carries that key, and its `format` otherwise — before any
report, or for a value it has no key. Source: `michael-orientation.md` trap 8; 2026-11-25.

#### Scenario: A threshold that writes only a format

- **WHEN** the top level writes both keys, a threshold at 90 writes only a `format`, and the flag is
  true at 95
- **THEN** the row renders the top-level `active`, because the threshold inherits both keys and the
  flag picks before its own `format` is consulted

#### Scenario: A threshold's format where the top level writes one key

- **WHEN** the top level writes only `active`, a threshold at 90 writes only a `format`, the bar reads
  95 and the flag is false
- **THEN** the row renders that threshold's `format`, because the state in force carries no `inactive`
  for the reported value

#### Scenario: A threshold's own two keys

- **WHEN** a threshold at 70 writes its own `active` and `inactive`, and the flag is true at 75
- **THEN** the row renders that threshold's `active`

#### Scenario: A key the threshold leaves out

- **WHEN** a threshold writes `active` only and the top level writes `inactive`, and the flag is
  false in that threshold's state
- **THEN** the row renders the top-level `inactive`, because the key the threshold leaves out comes
  from the top level

### Requirement: A provided instrument takes the two keys by its opt-in

A provided instrument MUST take `active` and `inactive` only when its declaration names them in
`options`, as it takes `thresholds`, `fill` and `formats`. A key it does not take MUST refuse that
instrument alone. No provider MUST change. Source: `owner-rulings.md`, R2; `michael-orientation.md` §5
point 10.

#### Scenario: A declaration that opts in

- **WHEN** a provided declaration names the two keys in `options`, its default format names its own
  flag, and the `instruments` block writes both keys
- **THEN** the instrument renders the format the flag picks

#### Scenario: A declaration that does not opt in

- **WHEN** a provided instrument's declaration names no options and the `instruments` block gives it
  an `active` format
- **THEN** only that instrument is refused, its rows render `blank`, and one warning names it and
  `active`

#### Scenario: taiknr changes nothing

- **WHEN** taiknr declares the boolean field `recallRunning` and no instrument, and a document's own
  instrument names `$taiknr.recallRunning` beside both keys
- **THEN** the two states render with taiknr changed not at all, because a document's own instrument
  reaches a provider's flag

### Requirement: The offered keys and the contract's option list name the same keys

The keys `OFFERED_OPTIONS` carries and the contract's `options` union MUST be one set, and neither
MUST widen without the other. The test that proves it MUST fail when either list changes alone and
MUST run where `pnpm typecheck` runs. Source: `michael-orientation.md` trap 7;
`michael-council-rulings.md`, the widening row.

#### Scenario: One list widened alone

- **WHEN** a key is added to `OFFERED_OPTIONS` and not to the contract's `options`, or to the contract
  and not to `OFFERED_OPTIONS`
- **THEN** `pnpm typecheck` fails, because one assertion compares the two sets

### Requirement: The check waits for the flag's field declarations

Whether an instrument names a flag, and which one, MUST be decided once the provider's field
declarations are in hand, whichever registration arrives first. No instrument MUST be refused for
either key because the provider's first registration arrived after the read. The flag the check
accepted MUST be the flag the pick reads, decided from the same declarations, and both load orders
MUST render the two states alike. Source: `michael-orientation.md` trap 1, §5 point 11.

#### Scenario: The provider's first registration arrives after the read

- **WHEN** a document writes both keys around `$taiknr.recallRunning`, the document is read before
  taiknr's first registration, and that registration declares `recallRunning` boolean
- **THEN** the document loads, and from taiknr's first report the row renders the text `active` writes,
  not the variable's own `deciding`, because the check's flag is the pick's

#### Scenario: The provider's first registration arrives before the read

- **WHEN** the same document is read after taiknr has registered
- **THEN** it loads and renders the same states, because the check waits for the same declarations
  either way

#### Scenario: A boolean field a later registration declares

- **WHEN** the document is read first, an extension's first registration declares the variable
  `working` and no field, its second registration declares `working: "boolean"`, and the document
  writes `active` around `$ext.working`
- **THEN** that instrument is refused alone at the join, its rows render `blank`, and one warning
  names it and `active`, because the check judges the declarations in hand and runs once

#### Scenario: A second flag a later registration declares

- **WHEN** an extension's first registration declares the variables `connected` and `working` and the
  field `working: "boolean"`, a document writes `active: "busy"` for an instrument whose format is
  `$ext.connected $ext.working`, and the extension's second registration declares
  `connected: "boolean"`
- **THEN** the instrument stays accepted and no warning names it, and `busy` renders exactly while
  `working`'s latest report is true, whatever `connected` reports, because the check judged the
  declarations in hand once and the pick reads the flag the check accepted

#### Scenario: A provider that never registers

- **WHEN** an instrument names `$taiknr.recallRunning` and taiknr never registers
- **THEN** the instrument is held and its rows render `blank`, one warning naming it and the namespace
  arriving once startup has completed, as "A provider's variable is checked when both are in hand"
  and "A custom instrument is held, contained and configured as a shipped one is" say

### Requirement: Five turn versions of the token totals

Jefferson MUST provide `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens` and `$turnTotalTokens`: the four counts of the latest response, as `session-data-store`'s “The store holds the latest response's usage” defines it, each carrying its count as a number, and `$turnTotalTokens` their sum. The session totals, and the tokens instrument's default, stay as they are. Source: `owner-rulings.md` R1, R2, R5.

#### Scenario: A turn's counts

- **WHEN** a row places an instrument whose format names the five turn variables, and the store holds
  a latest response with 4,000 input, 1,200 output, 22,000 cache-read and 800 cache-write counts
- **THEN** each variable hands out its own count, compactly, and `$turnTotalTokens` hands out their
  sum, 28,000, compactly, as the session totals hand out the session's

#### Scenario: The session totals stay

- **WHEN** the session's entries hold usage beyond the latest response and a format names
  `$totalTokens`
- **THEN** it hands out the sum over every usage-bearing entry, as it does today, and the turn
  variables do not change it

#### Scenario: Before the session's first response

- **WHEN** the store reads the latest response's usage as unknown and a placed instrument's format
  names `$turnTotalTokens`
- **THEN** that instrument renders nothing, label included, because only a variable the format names
  can blank it

#### Scenario: A turn total timed

- **WHEN** a document defines instruments with the formats `$timed(turnTotalTokens, 5)` and
  `$timed(turnInputTokens, 5)`, and a later response changes the output count while the other three
  stay
- **THEN** the first shows the new total for five seconds from that change, because the sum counts
  from the latest change among the four counts it adds, and the second does not show again, because
  its own count did not change

### Requirement: The message counts are variables

The shared set MUST hold `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls` and
`$toolResults`, each showing the count “The store holds the session's message counts” names, and each
handing out that count as an unrounded number with no word in it, and each MUST write it as a whole
number, as pi's report does. With nothing counted a count hands out `0`. Source: `owner-rulings.md`
R1, R3, R4.

#### Scenario: A session with nothing counted

- **WHEN** a session holds no message entry and a document configures `model` with `label: ""` and
  the format `$totalMessages`
- **THEN** the row renders `0`, because a count of nothing is zero and not unknown

#### Scenario: The noun outside the value

- **WHEN** a document configures `model` with the format `Msgs: $totalMessages` and the session
  counted 7
- **THEN** the row renders `Msgs: 7`, because the format carries the word and the variable the number

#### Scenario: A count past a thousand

- **WHEN** a document configures an instrument with `label: ""` and the format `$totalMessages`, and
  the session counted 12345 messages
- **THEN** the row renders `12345`, the whole count pi's report writes

#### Scenario: A message count's number

- **WHEN** a document configures an instrument with `label: ""` and the format `$totalMessages|group`,
  the session counted 12345 messages, and the locale is en-US
- **THEN** the row renders `12,345`, because each count carries the number it shows

### Requirement: The report's Input, Uncached and cached figures are variables

The shared set MUST hold `$promptTokens`, input plus cache-read plus cache-write; `$uncachedTokens`,
input plus cache-write; and `$cachedPercent`, cache-read over the prompt total on a 0–100 scale, as
pi derives them from the session's token totals, each carrying the number it shows, unrounded. The
two totals MUST be compact counts. The percentage MUST be one decimal and `%`, and unknown while the
prompt total is 0. Source: `owner-rulings.md` R4; `research-chidi.md` Q2.

#### Scenario: pi's Input beside Jefferson's input count

- **WHEN** the session's totals are 78 input, 1,194,559 cache-read and 87,412 cache-write
- **THEN** `$promptTokens` renders `1.3M` and hands out 1282049, and `$inputTokens` renders `78`,
  because pi's Input got the new name and the old name keeps its meaning

#### Scenario: The percentage and its number

- **WHEN** the cache-read total is 1,194,559 and the prompt total is 1,282,049
- **THEN** `$cachedPercent` shows `93.2%` and hands out the same ratio unrounded

#### Scenario: A bar of the hit rate

- **WHEN** a document configures an instrument with the format `$bar(cachedPercent)`
- **THEN** the bar fills with the cached percentage, because the number sits on the 0–100 scale

#### Scenario: Before the first response

- **WHEN** the prompt total is 0 and a row's format names `$cachedPercent` beside a label
- **THEN** the row renders nothing, label included, because a ratio with nothing under it is unknown

#### Scenario: A fresh session

- **WHEN** a session holds no usage and a document configures an instrument with `label: ""` and the
  format `$promptTokens $uncachedTokens`
- **THEN** the row renders `0 0`, because a sum of nothing is zero and only the percentage is unknown

#### Scenario: No cache activity

- **WHEN** the prompt total is above 0 and the cache-read total is 0
- **THEN** `$cachedPercent` renders `0.0%`, because a variable has no hidden state

#### Scenario: A derived figure's instant

- **WHEN** the cache-read total changes and the input and cache-write totals do not
- **THEN** `$promptTokens` and `$cachedPercent` count from that change and `$uncachedTokens` keeps its
  instant, because each counts from the latest of the totals it reads, as `$totalTokens` does

### Requirement: The cache re-billing is variables

The shared set MUST hold `$rebilledCost`, `$rebilledTokens` and `$cacheMisses`, the re-billing
“The store holds the session's cache re-billing” names, each carrying the number it shows,
unrounded. The dollars MUST write `$cost`'s text, the tokens a compact count and the misses a whole
number. A variable has no hidden state, so a session with no miss shows `$0.000`, `0` and `0`.
`$cacheMisses` MAY exceed the notices a user saw. Source: `owner-rulings.md` R1, R4;
`research-chidi.md` Q4.

#### Scenario: A session with no miss

- **WHEN** no turn in the session missed and a document configures `cost` with `label: ""` and the
  format `$rebilledCost $rebilledTokens $cacheMisses`
- **THEN** the row renders `$0.000 0 0`

#### Scenario: A figure pi's report would hide

- **WHEN** the session's misses come to less than $0.0001 in dollars
- **THEN** `$rebilledCost` renders `$0.000`, because pi hides the dollar part of its report there and
  a variable has no hidden state

#### Scenario: A miss the notice never showed

- **WHEN** the session's misses cleared pi's noise floor but not the notice's display gate
- **THEN** `$cacheMisses` counts them and no notice showed for them

#### Scenario: A dollar figure formatted by a number modifier

- **WHEN** a format writes `$rebilledCost|decimal` and the session's misses come to 0.0512 dollars
- **THEN** the row renders `0.05`, because the modifier formats the number and not the text `$cost`
  writes

### Requirement: The Shows column is the variable's own text

The `shows` column MUST keep showing the text the variable hands out, never the words a document
writes in `active` or `inactive`, and an unknown value MUST show as nothing. No Variables table MAY
add a column for the two states; what another section shows of an instrument is no such column.
Source: `number-modifiers` R14; `owner-rulings.md` R2, R6; `michael-orientation.md` §2 row 7;
`reference-overlay`, "Each tab is one table with one column header".

#### Scenario: The recall flag while it is true

- **WHEN** `/jefferson` runs while taiknr reports true and the document's `active` writes `on call`
- **THEN** the `$taiknr.recallRunning` line's `shows` shows `deciding`, because a format the user
  wrote changes no variable's text

#### Scenario: No column for the two states

- **WHEN** the overlay draws any variable's table
- **THEN** the `shows` column shows the variable's own text, and no column appears for `active` or
  `inactive`

#### Scenario: An instrument whose file writes both states

- **WHEN** the file writes `active` and `inactive` for an instrument a row places, and Rows draws
  that row
- **THEN** Rows shows that placement in its footer view, and no Variables table gains a column for
  the two states

#### Scenario: An unknown value

- **WHEN** the overlay draws Jefferson's tab and no notice is held
- **THEN** the `$notice` line's `shows` is empty, rather than a placeholder

### Requirement: $bar draws a variable or a calculation

`$bar(...)` MUST hold one variable name in the name grammar or a calculation in the calculation
grammar. A lone name is a calculation of one operand, read by the same rule. An expression's number
is drawn, never its text. A modifier written directly after `$bar(...)` MUST reject the document,
naming the instrument and the modifier. Any other shape MUST reject the document, naming the
instrument and what it wrote. Source: `owner-rulings.md` R6; `michael-orientation.md` S17.

#### Scenario: A bar of a percentage

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent $bar(contextPercent)`, the estimate is 43.2% and the rest of the format takes 6 of 20 columns
- **THEN** the bar takes the 14 columns left and fills 43.2% of them

#### Scenario: A bar of a calculation

- **WHEN** `context` is configured with `label: ""` and the format `$bar(contextTokens / contextWindow * 100)`, with 86,400 of 200,000 tokens in a 20-column row
- **THEN** the bar fills 43.2% of the 20 columns

#### Scenario: A bar of a number literal

- **WHEN** a format writes `$bar(50)` in a 20-column row
- **THEN** the track draws ten columns filled, because a number literal is a calculation of one operand

#### Scenario: A bar of a decimal that also names a variable

- **WHEN** a provider names extension `1` and variable `5`, and a format writes `$bar(1.5)`
- **THEN** the bar draws 1.5%, because the argument is read as a number before it is read as a name

#### Scenario: A bare bar

- **WHEN** a document configures `context` with the format `$contextPercent $bar`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and `$bar`

#### Scenario: An empty argument

- **WHEN** a format writes `$bar()`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument

#### Scenario: An unclosed argument

- **WHEN** a format writes `$bar(contextPercent`
- **THEN** the document is rejected, and the text is never rendered with the parenthesis as a literal character

#### Scenario: Whitespace inside the parentheses

- **WHEN** a format writes `$bar( contextPercent )`
- **THEN** the document is accepted and the bar renders as `$bar(contextPercent)`

#### Scenario: A space before the opening parenthesis

- **WHEN** a format writes `$bar (contextPercent)`
- **THEN** the document is rejected, and the warning names the instrument and what it wrote

#### Scenario: Two arguments

- **WHEN** a format writes `$bar(a,b)`
- **THEN** the document is rejected, and the warning names the instrument

#### Scenario: A malformed calculation inside the bar

- **WHEN** a format writes `$bar(contextTokens +)`
- **THEN** the document is rejected, and the warning names the instrument and quotes `$bar(contextTokens +)`

#### Scenario: An escaped bar

- **WHEN** a format writes `\$bar(contextPercent)`
- **THEN** the row renders the literal text `$bar(contextPercent)`, because the backslash escapes the dollar sign

#### Scenario: A provider's variable inside the bar

- **WHEN** a format writes `$bar(taiknr.saved)` and taiknr has not registered
- **THEN** that instrument is held rather than refused, and the check on `taiknr.saved` runs when taiknr registers

#### Scenario: A bar of a count

- **WHEN** `context` is configured with the format `$bar(contextTokens)` and the host reports 86,400 tokens
- **THEN** the track draws full, because the number it draws is clamped to 100

#### Scenario: A modifier on a bar

- **WHEN** a format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and the modifier

### Requirement: A format calculation computes with + - * /

A `$calc(...)` piece MUST hold number literals and variable names without `$`, joined by binary `+`,
`-`, `*` and `/`, with free whitespace between tokens; an operand with no operator after it is a
calculation of one operand. `*` and `/` MUST bind before `+` and `-`, left to right. No unary
operator, `^`, `%` or nested `()` is allowed. Source: `owner-rulings.md` R1, R3, R6;
`michael-orientation.md` S2–S5.

#### Scenario: Operator precedence and left associativity

- **WHEN** an instrument renders `$calc(2 + 3 * 4)`, `$calc(10 - 3 - 2)` and `$calc(8 / 4 / 2)`
- **THEN** the results are `14`, `5` and `1`

#### Scenario: Whitespace between tokens is free

- **WHEN** one format writes `$calc(2+2)` and another writes `$calc( 2 + 2 )`
- **THEN** both render `4`

#### Scenario: A calculation made only of literals

- **WHEN** an instrument with no variable operands writes `$calc(2 + 2)`
- **THEN** the document loads, renders `4`, and never blanks for lack of variables

#### Scenario: A calculation of one operand

- **WHEN** an instrument writes `$calc(contextTokens)` for 86,400 tokens, and another writes `$calc(5)`
- **THEN** they render `86400` and `5`, because an operand with no operator is a calculation of one

### Requirement: A calculation token is a number or a variable name

Inside `$calc(...)` and `$bar(...)` a token MUST be read by the one name grammar and classified once:
a match of digits with at most one `.` and digits is a number, and any other match is a name, read as
every name is. A provider variable whose extension name and variable name are both all digits can be
neither an operand nor a bar argument; `$1.5` still names it in text. Source: `owner-rulings.md` R6;
`michael-orientation.md` Trap 3; `archive/2026-11-29-shared-variables/owner-rulings.md`.

#### Scenario: A decimal literal

- **WHEN** an instrument writes `$calc(1.5 * 2)`
- **THEN** it renders `3`, because `1.5` is a number and not a name

#### Scenario: A digit-led token that is no number

- **WHEN** a format writes `$calc(2x)`, `$calc(1e3)` or `$calc(0x10)`
- **THEN** the document is rejected, and the warning names the instrument and the name Jefferson does
  not provide

#### Scenario: A digit-led name that pends

- **WHEN** a format writes `$calc(1.5x)` and extension `1` has not registered
- **THEN** the instrument is held rather than refused, exactly as `$1.5x` in text leaves it

#### Scenario: A name more than one namespace deep

- **WHEN** a format writes `$calc(1.5.3 + 1)`
- **THEN** the document is rejected, as `$1.5.3` is, because a name carries one dot

#### Scenario: A decimal mark with no digit beside it

- **WHEN** a format writes `$calc(.5)` or `$calc(5.)`
- **THEN** the document is rejected, and the warning names the instrument and quotes what was written

#### Scenario: A provider variable of all digits

- **WHEN** a provider registers extension `12` with variable `34`, so `$12.34` names it in text, and a
  format writes `$calc(12.34 + 1)`
- **THEN** the token is the number 12.34, and that variable cannot be written as an operand at all

### Requirement: A calculation that cannot be read is refused

A calculation MUST be refused when it cannot be read. Each refusal MUST name the instrument — the
kind, for a kind's text — and quote what was written, from `$` to the first `)`, or to the format's
end when none follows. A `)` after a closed piece is literal text, as it is after `$bar(...)`.
Source: `~/Projects/AGENTS.md`, "Strict and loud at contract boundaries"; `michael-orientation.md`
O6.

#### Scenario: Unsupported operators and malformed shapes

- **WHEN** a format writes `$calc()`, `$calc (2 + 2)`, `$calc(2 ^ 3)`, `$calc(5 % 2)`, `$calc((1 + 2))`, `$calc(-1 + 2)`, `$calc(1 +)`, `$calc(1 + * 2)`, `$calc(1 2)`, `$calc(a b)`, `$calc(1, 2)`, `$calc(* 2)`, `$calc($contextTokens)`, or a backslash inside `$calc(...)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  quotes the piece as it was written

#### Scenario: A calculation with no closing parenthesis

- **WHEN** a format writes `$calc(1 + 2` and nothing follows it
- **THEN** the document is rejected, and the warning names the instrument and quotes to the format's
  end

#### Scenario: A bare calculation

- **WHEN** a format writes `$calc`
- **THEN** the document is rejected, and the warning names the instrument and `$calc`

#### Scenario: A zero divisor written as a number

- **WHEN** a format writes `$calc(contextTokens / 0)` or `$calc(contextTokens / 0.0)`
- **THEN** the document is rejected when it loads, and the warning names the instrument and quotes the
  piece, because a literal zero divisor is always a configuration error

#### Scenario: A literal too large to calculate with

- **WHEN** a format writes `$calc(contextTokens * ` followed by a `2`, 308 zeros and `)`
- **THEN** the document is rejected when it loads, and the warning names the instrument and quotes
  the piece, because the literal has no finite value

#### Scenario: A parenthesis after the piece

- **WHEN** a format writes `$calc(2 + 2))`
- **THEN** the row renders `4)`, because the piece ends at the first `)` and the second is text

### Requirement: A calculation's variable operands read numeric values

Each variable operand MUST be a name in the shared name grammar without `$`, form or modifier, and it
joins the names the format writes for every reader of them. Its value is that variable's numeric
reading, and a Boolean or a non-finite value has no number. An operand whose variable carries no
numeric reading MUST NOT reject at load. Source: `owner-rulings.md` R1, R4; `number-modifiers` R4.

#### Scenario: Calculating with Jefferson variables

- **WHEN** `context` is configured with `$calc(contextTokens / contextWindow * 100)` and the host reports 86,400 of 200,000 tokens
- **THEN** the piece renders `43.2`

#### Scenario: Calculating with a provider variable

- **WHEN** an instrument configures `$calc(taiknr.saved * 2)` before taiknr registers, and taiknr later registers and reports 4.10
- **THEN** the instrument stays blank until taiknr registers, then renders `8.2`

#### Scenario: An operand whose variable carries no number

- **WHEN** a format configures `$calc(model + 1)`
- **THEN** the document is accepted without load warning, and renders `?`

#### Scenario: A Boolean operand

- **WHEN** a format configures `$calc(taiknr.recallRunning * 100)` and taiknr's boolean flag is true
- **THEN** the flag counts as having no number and the piece renders `?`, not `100`

#### Scenario: Form, modifier, or unknown variable inside a calculation

- **WHEN** a format writes `$calc(path|relative)`, `$calc(contextTokens|group)`, or `$calc(nosuch + 1)`
- **THEN** the document is rejected, the two `|` cases quoting the calculation as written, while
  `$calc(nosuch + 1)` gets the unknown-name refusal that names the instrument and `nosuch`

#### Scenario: A Boolean operand beside a state format

- **WHEN** a format writes `$calc(taiknr.recallRunning * 100)` and the settings write `active: "busy"`
- **THEN** the document loads, the flag picks the state, and the piece renders `?`, because a Boolean
  operand names the flag as any format naming it does

#### Scenario: Two flags in one calculation

- **WHEN** a format writes `$calc(taiknr.a + taiknr.b)`, both are flags, and the settings write `active`
- **THEN** the document is rejected, because an instrument answers to one flag and a calculation names
  two

#### Scenario: A composed operand

- **WHEN** a format writes `$calc(notice + 1)` and the settings write `formats`
- **THEN** `notice` is the instrument's composed variable, as naming `$notice` makes it, because an
  operand is one of the names the format writes

#### Scenario: An operand the provider does not provide

- **WHEN** taiknr is registered and a format writes `$calc(taiknr.nosuch + 1)` or
  `$bar(taiknr.nosuch / 2)`
- **THEN** that instrument alone is refused, and one warning names it and `$taiknr.nosuch`

#### Scenario: A provider default naming another namespace

- **WHEN** a provider's default format writes `$calc(other.x + 1)`
- **THEN** the registration is refused, because a provider spells its own names with its namespace

### Requirement: An unmodified calculation formats its finite result

When a calculation yields a finite number and no number modifier follows `)`, `$calc(...)` MUST
format it in the active locale with no group separators, as "A number shows at most two of its
decimals" and "No number renders as negative zero" say. Source: `number-modifiers` R5, R11.

#### Scenario: Repeating decimals, binary floats, and ungrouped totals

- **WHEN** an instrument renders `$calc(10 / 3)`, `$calc(0.1 + 0.2)` and `$calc(1234567 + 0.891)` in `en-US`
- **THEN** they render `3.33`, `0.3` and `1234567.89`

#### Scenario: Active locale override

- **WHEN** the configuration sets `"locale": "de-DE"` and an instrument renders `$calc(10 / 3)`
- **THEN** the decimal mark is a comma, `3,33`

#### Scenario: Small negative rounding to zero

- **WHEN** an instrument renders `$calc(0 - 0.001)`
- **THEN** it renders `0`, not `-0`

#### Scenario: A negative result

- **WHEN** an instrument renders `$calc(1 - 3)` in `en-US`
- **THEN** it renders `-2`, because a negative number is written as any other

#### Scenario: A very large finite result

- **WHEN** an instrument renders `$calc(1000000000000000000000 * 1)` in `en-US`
- **THEN** it renders `1000000000000000000000`, with no exponent and no grouping

### Requirement: A calculation with no number renders ? and draws 0

A calculation has no number when an operand has none, a divisor reads 0, a reading throws, or the
result is not finite. `$calc(...)` MUST then render `?`, with any number modifier ignored, while the
rest of the instrument renders. The bar's side of this rule lives in "A bar of a value that is no
number draws empty". Source: `michael-orientation.md` S8; `components/variables/context.ts:11,27`;
`archive/2026-11-29-bar-thresholds/owner-rulings.md`, 2026-11-25.

#### Scenario: Division by zero in text and in a bar

- **WHEN** one format writes `$calc(taiknr.saved / taiknr.zero)|percent` and another writes `$bar(taiknr.saved / taiknr.zero)`, with a threshold at 0 and a provider variable that reads 0
- **THEN** the first renders `?`, and the bar draws empty under the state at 0, as "A bar of a value
  that is no number draws empty" says

#### Scenario: A zero divided by zero at runtime

- **WHEN** an instrument renders `$calc(taiknr.zero / taiknr.zero)`
- **THEN** it renders `?`, because the result is not a finite number

#### Scenario: Overflow to non-finite

- **WHEN** taiknr reports a variable `big` carrying `1e308` and an instrument writes `$calc(taiknr.big * 10)`
- **THEN** text renders `?`, because the result is not finite

#### Scenario: Missing numeric reading on an operand

- **WHEN** `contextTokens` is null (`?` text) of a 200,000-token window
- **THEN** `$calc(contextTokens / contextWindow * 100)` renders `?`

#### Scenario: A reading that throws

- **WHEN** taiknr's numeric reading for `saved` throws, its text is known, and an instrument writes
  `$calc(taiknr.saved * 2)`
- **THEN** the piece renders `?`, the instrument keeps its text and label, and one fault is reported

### Requirement: Modifiers after a calculation apply as after a variable

Modifiers written after `$calc(...)` MUST apply as after a variable: number modifiers format the
calculated finite result, and string mutations, text attributes and foreground colours apply to the
formatted text. No variable form applies after `$calc(...)`. Source: `owner-rulings.md` R6;
`number-modifiers` R1, R6.

#### Scenario: Formatting a calculated percentage

- **WHEN** `context` configures `$calc(contextTokens / contextWindow * 100)|percent` for 86,400 of 200,000 tokens in `en-US`
- **THEN** it renders `43.2%`

#### Scenario: Styling and mutating a calculated value

- **WHEN** an instrument configures `$calc(2 + 2)|accent|bold`
- **THEN** `4` renders in the theme's `accent` foreground and bold

#### Scenario: A variable form after a calculation is rejected

- **WHEN** taiknr declares `saved` with form `short` and number `4.10`, and an instrument configures `$calc(taiknr.saved * 2)|short` where `short` is neither a modifier nor a foreground colour
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `|short`, because no form applies after `)` and so no provider is needed to find the fault

### Requirement: Calculations work in every state and are refused in a plain format

A calculation MUST be accepted in every state's `format`, `active` and `inactive`, and in a provider's
default format. A plain format MUST refuse one — a composed variable's kind text, a notice kind's or
a provider's — naming the kind and quoting what was written, whatever values the set carries; a bare
`$calc` with no `(` stays a value name there. Source: ADR 0012; `michael-orientation.md` S12;
`statusline/spec.md:895-897`, `:999`.

#### Scenario: Calculations in thresholds, active, inactive, and provider defaults

- **WHEN** a calculation appears in a threshold's `format`, `active`, `inactive`, or a provider's `defaultFormat`
- **THEN** it is accepted and evaluates in that state or instrument

#### Scenario: A calculation in a notice kind's plain text

- **WHEN** a configuration writes `formats.miss: "$calc(1 + 1)"`
- **THEN** the document is rejected, and the warning names the kind and quotes `$calc(1 + 1)`

#### Scenario: A bare calc in a notice kind's plain text

- **WHEN** a configuration writes `formats.miss: "$calc"` and the kind carries no value named `calc`
- **THEN** the document is rejected as naming a value the kind does not carry, and not with a
  calculation's refusal, because `$calc` with no `(` is a value name there

### Requirement: The compaction limit is a variable

The shared set MUST hold `$compactionLimit`, showing the limit “The store holds the compaction limit” defines as a compact count, as `$contextWindow` writes one, and handing it out as an unrounded number. While it is unknown, an instrument naming it MUST follow “Only a variable the format names can blank an instrument”, and the limit MUST NOT render as `?` or as the window. Source: `owner-rulings.md` R2, R5; `michael-orientation.md` S1, S2, T8.

#### Scenario: The limit's own text

- **WHEN** the host reports a 1,000,000-token window, pi resolves a 600,000-token reserve, and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `400k`, the compact count `$contextWindow` writes for 400,000

#### Scenario: A negative limit's own text

- **WHEN** pi resolves a 600,000-token reserve for a 200,000-token window and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `-400k`, a hyphen-minus before the compact magnitude, never `-400000`

#### Scenario: Context measured against the limit

- **WHEN** `context` is configured with `label: ""` and `$bar(contextTokens / compactionLimit * 100)`, 200,000 tokens of a 400,000-token limit are in use, and the row is 20 columns wide
- **THEN** the bar fills ten of the columns, because the limit carries the number the calculation divides by

#### Scenario: A reserve past the window

- **WHEN** pi resolves a 600,000-token reserve for a 200,000-token window, 100,000 tokens are in use, and a format writes `$calc(contextTokens / compactionLimit * 100)` in `en-US`
- **THEN** the piece renders `-25`, because the limit carries −400,000 and is not clamped

#### Scenario: A negative limit against the bar

- **WHEN** the limit carries −400,000, 100,000 tokens are in use, and a format writes `$bar(contextTokens / compactionLimit * 100)`
- **THEN** the bar draws an empty track and keeps its label, because the visual clamps a negative share to empty while the piece itself is known

#### Scenario: A limit of exactly zero

- **WHEN** pi resolves a 200,000-token reserve for a 200,000-token window and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `0`, a known limit, never nothing

#### Scenario: A zero limit against the ratio

- **WHEN** the limit carries 0, 100,000 tokens are in use, and a format writes `$calc(contextTokens / compactionLimit * 100)`
- **THEN** the piece renders `?` and the instrument stays, because the operands are known and a zero divisor has no number

#### Scenario: A zero limit against the bar

- **WHEN** the limit carries 0 and a format writes `$bar(contextTokens / compactionLimit * 100)`
- **THEN** the bar draws an empty track and keeps its label, because the piece is known while its share is not

#### Scenario: After a compaction

- **WHEN** pi reports a null token count with a known window, as it does after a compaction
- **THEN** `$compactionLimit` still renders, `$calc(contextTokens / compactionLimit * 100)` writes `?`, and `$bar(contextTokens / compactionLimit * 100)` draws an empty track with its label, because the limit is known and only the usage is missing

#### Scenario: Automatic compaction off

- **WHEN** pi reports automatic compaction disabled and a row places an instrument whose format names `$compactionLimit` beside a label
- **THEN** the instrument renders nothing, label included, because the limit is unknown

#### Scenario: No context usage

- **WHEN** the host reports no context usage
- **THEN** the instrument naming `$compactionLimit` renders nothing, label included, never `?` and never the window, because a trigger point the host cannot state is unknown and not a guess

#### Scenario: A neighbour stays

- **WHEN** a row places an instrument naming `$compactionLimit` beside one naming `$contextWindow`, and automatic compaction is off
- **THEN** only the limit's instrument renders nothing, and the window instrument still renders, because only the variable a format names can blank an instrument

### Requirement: The compaction count is a variable

The shared set MUST hold `$compactions`, showing the count “The store holds the branch's compaction count” defines as a whole number, as `$totalMessages` does, and handing it out as an unrounded number. With no compaction it MUST show `0`. Its last-change instant MUST be the count's, so `$timed(compactions, 8)` shows when the count changes, and a change that leaves the count equal shows nothing. Source: `owner-rulings.md` R1; `michael-orientation.md` S1, S3.

#### Scenario: A branch's count

- **WHEN** the current branch holds two `compaction` entries and a document configures an instrument with `label: ""` and the format `$compactions`
- **THEN** the row renders `2`, the whole count and no unit

#### Scenario: A session with no compaction

- **WHEN** the session holds no `compaction` entry and a row names `$compactions`
- **THEN** the row renders `0`, because a count of nothing is zero and not unknown

#### Scenario: A count timed

- **WHEN** a document defines an instrument with the format `$timed(compactions, 8)` and a compaction then lands
- **THEN** the piece shows the new count for eight seconds and then renders nothing, because the piece counts from the count's change

#### Scenario: A first render is timed

- **WHEN** a session is restored with two compactions on its branch and nothing has changed yet
- **THEN** the piece shows `2` for eight seconds, because the first sample is the value's first change

#### Scenario: A leaf move that lowers the count is timed

- **WHEN** `/tree` moves the leaf to a branch holding one compaction
- **THEN** the piece shows `1` for eight seconds, even though no compaction landed, because the count changed

#### Scenario: An equal count does not restart it

- **WHEN** a compaction lands and a later sample reads the same count, including after a leaf move that leaves it equal
- **THEN** the piece keeps counting from the earlier change and shows nothing new, because an unchanged count is not a change

### Requirement: The two compaction names sit under the Context heading

Each of `$compactionLimit` and `$compactions` MUST carry the `Context` heading and a one-line meaning, as every one of Jefferson's variables carries one of the eight headings. The change MUST add no heading and MUST gather neither name under another. Source: `michael-orientation.md` S4, B13, T11; `reference-overlay`, “Jefferson's variables are gathered under eight headings”.

#### Scenario: The Variables table

- **WHEN** `/jefferson` draws Jefferson's Variables tab
- **THEN** both names appear under `Context`, in the sea colour that heading draws, and the eight headings are the eight

### Requirement: Publishing the two names changes no instrument

No shipped instrument MUST be added, renamed or changed, and no default MUST change: `context`'s default format MUST stay `$contextPercent/$contextWindow`. Neither name MUST appear in a row unless a format writes it, so every document accepted before this change renders as it rendered. Source: `owner-rulings.md` R2, R4; `michael-orientation.md` S5, B2, B15.

#### Scenario: The shipped instruments

- **WHEN** the shipped instruments are inspected
- **THEN** none names either compaction name, and `context`'s default format is
  `$contextPercent/$contextWindow`

#### Scenario: A document written before this change

- **WHEN** a document configures nothing for the two names
- **THEN** its rows render as they rendered before, because a name no format writes resolves nothing
