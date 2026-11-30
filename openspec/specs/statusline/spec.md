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

The extension MUST implement a `model` instrument declaring the variables `$provider` and `$model`,
with the default label `Model:` and the default format `$provider/$model`, rendering
`Model: anthropic/claude-opus-4`. Configuration MUST be able to place it in a cell and configure its
label, format and style, and the footer MUST render it. Its text MUST be correct when a session is
restored, and MUST change when the host reports a model selection.

#### Scenario: The model changes

- **WHEN** the host reports the provider `anthropic` and the model `claude-opus-4` and nothing
  configures `model`
- **THEN** the cell holding `model` renders `Model: anthropic/claude-opus-4`

#### Scenario: A session is restored

- **WHEN** a session is restored and the host reports no selection
- **THEN** the cell holding `model` renders the label, then the restored session's provider and model
  joined by `/`

#### Scenario: A model the host has not supplied

- **WHEN** the store reads the provider or the model as unknown
- **THEN** the cell holding `model` renders nothing, rather than its label or its format with a hole in
  it

#### Scenario: A format that names one datum

- **WHEN** `model` is configured with the format `$model` and the store reads the provider as unknown
- **THEN** the cell renders `Model: claude-opus-4`

### Requirement: The thinking instrument

The extension MUST implement a `thinking` instrument declaring the variable `$level`, with a default
label that renders, gap included, as `Thinking: ` and the default format `$level|capitalize`.
Configuration MUST be able to place it in a row's cell and to configure its label, format and style,
and the footer MUST render it. Its text MUST be correct when a session is restored, and MUST change
when the host reports a selection.

#### Scenario: The default thinking cell

- **WHEN** the host reports the level `high` and the document configures nothing for `thinking`
- **THEN** the cell holding `thinking` renders `Thinking: High`, exactly as it rendered before this
  change

#### Scenario: The thinking level changes

- **WHEN** the host reports a new thinking level
- **THEN** the cell holding `thinking` renders the new level

#### Scenario: A configured label

- **WHEN** the document configures `thinking` with the label `🤔` and nothing else
- **THEN** the cell renders `🤔`, a one-column gap, then the capitalized level, and the default label
  is not shown

#### Scenario: A session is restored

- **WHEN** a session is restored and the host reports no selection
- **THEN** the cell holding `thinking` renders the restored session's thinking level

#### Scenario: A level the host has not supplied

- **WHEN** the store reads the thinking level as unknown
- **THEN** the cell holding `thinking` renders nothing, and does not claim a level the host never
  reported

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

The extension MUST implement a `path` instrument declaring the variable `$path`, the working directory the host reports, with the default label `Path:` and `$path` as its default format. `$path` declares three forms: `|base`, the basename, which a bare `$path` renders; `|absolute`, the whole directory; and `|relative`, the directory written from `~/` when it is under the home directory, absolute otherwise. It MUST read both from the store.

#### Scenario: The session's directory

- **WHEN** a cell holds `path` in a session whose working directory is `/Users/joelleibow/Projects/pi-jefferson` and nothing configures it
- **THEN** it renders `Path: pi-jefferson`

#### Scenario: The base form is the bare form

- **WHEN** `path` is configured with the format `$path|base` and no label, in the same session
- **THEN** it renders `Path: pi-jefferson`, as the bare `$path` does

#### Scenario: The absolute form

- **WHEN** `path` is configured with the format `$path|absolute` and no label, in the same session
- **THEN** it renders `Path: /Users/joelleibow/Projects/pi-jefferson`

#### Scenario: The relative form under the home directory

- **WHEN** `path` is configured with the format `$path|relative` and no label, and the home directory is `/Users/joelleibow`
- **THEN** it renders `Path: ~/Projects/pi-jefferson`

#### Scenario: The relative form at the home directory

- **WHEN** the working directory is the home directory and the format is `$path|relative`
- **THEN** the variable renders `~`

#### Scenario: The relative form outside the home directory

- **WHEN** the working directory is `/opt/work` and the format is `$path|relative`
- **THEN** the variable renders `/opt/work`, because pi's own footer keeps a path outside home absolute

#### Scenario: A home directory with a trailing separator

- **WHEN** the home directory is `/Users/joelleibow/`, the working directory is `/Users/joelleibow/Projects` and the format is `$path|relative`
- **THEN** the variable renders `~/Projects`, because pi's rule resolves both paths before it compares them

#### Scenario: A directory that only shares the home directory's prefix

- **WHEN** the home directory is `/Users/joelleibow`, the working directory is `/Users/joelleibow2/app` and the format is `$path|relative`
- **THEN** the variable renders `/Users/joelleibow2/app`, because `joelleibow2` is not under `joelleibow`

#### Scenario: A home directory the store does not know

- **WHEN** the store reads the home directory as unknown, as it does for an empty string and the format is `$path|relative`
- **THEN** the variable renders the absolute directory, and the cell is not empty

#### Scenario: A directory the host has not supplied

- **WHEN** the store reads the working directory as unknown, in any form
- **THEN** the cell holding `path` renders nothing

### Requirement: The context instrument

The extension MUST implement a `context` instrument declaring `$tokens`, `$window`, `$percent` and
`$bar`, read from the context usage the host reports, with the default label `Context:` and
`$percent/$window` as its default format. Each variable MUST arrive already formatted — a compact
token count, a percentage — and a null estimate MUST hand out `?`, as the host's own footer does, and
leave `$bar` unfilled and `dim`. With no usage at all, its variables and `$bar` MUST be unknown.

#### Scenario: A session with a known estimate

- **WHEN** the host reports 86,400 estimated tokens of a 200,000-token window
- **THEN** `$percent` hands out `43.2%`, `$window` `200k` and `$tokens` `86.4k`, and a cell holding
  `context` with nothing configured renders `Context: 43.2%/200k`

#### Scenario: An estimate the host has not made yet

- **WHEN** the host reports a context usage whose token estimate is null, as it does after a
  compaction and before the next response
- **THEN** `$percent` and `$tokens` hand out `?` and the cell renders `Context: ?/200k`, never `0%` and
  never a zero it was not given, and a `$bar` in the format draws its whole track unfilled in `dim`

#### Scenario: No usage the host can report

- **WHEN** the host reports no context usage, because no limits model applies
- **THEN** the cell holding `context` renders nothing

#### Scenario: A bar alone with no usage

- **WHEN** `context` is configured with the format `$bar` and the host reports no usage
- **THEN** the cell renders nothing, label included

### Requirement: The tokens instrument

The extension MUST implement a `tokens` instrument declaring `$input`, `$output`, `$cacheRead`, `$cacheWrite` and `$totalTokens`, summed from the session's usage-bearing entries as the host's footer sums them, with the default label `Tokens:` and `$totalTokens` as its default format. `$totalTokens` MUST be `input + output + cacheRead + cacheWrite`, because the host never reads `usage.totalTokens`. The sum MUST cover the whole session, not one branch, and each variable MUST be a compact count.

#### Scenario: A session's totals

- **WHEN** a cell holds `tokens` in a session whose entries carry usage and nothing configures it
- **THEN** it renders `Tokens:`, one gap, then the total tokens of those entries, formatted compactly

#### Scenario: What `$totalTokens` adds

- **WHEN** a session's usage-bearing entries carry input, output, cache-read and cache-write counts
- **THEN** `$totalTokens` is the sum of those four, and no `totalTokens` a provider reported is read

#### Scenario: The categories the host counts

- **WHEN** a session holds usage entries, assistant messages, tool-result messages carrying usage, and compaction or branch-summary entries carrying usage
- **THEN** all four are summed, because the host's own footer sums all four and the numbers are meant to match

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** `$totalTokens` hands out `0` and the cell renders `Tokens: 0`

### Requirement: The cost instrument

The extension MUST implement a `cost` instrument declaring `$cost`, the session's total cost summed from the same entries `tokens` sums, with the default label `Cost:` and `$cost` as its default format. It MUST arrive already formatted as the host's own footer formats cost, and MUST NOT be summed a second way that could disagree with `tokens`.

#### Scenario: A session with cost

- **WHEN** a cell holds `cost` in a session whose usage carries a total cost of 0.123 and nothing configures it
- **THEN** it renders `Cost: $0.123`

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** the cell holding `cost` renders `Cost: $0.000`

#### Scenario: Cost and tokens in one render

- **WHEN** one render lays out a cell holding `cost` and a cell holding `tokens`
- **THEN** both read the same scan of the session's entries, taken from that render's sample

### Requirement: An instrument is declared once, and every reader reads that declaration

Each instrument MUST declare its name, its variables, its defaults and its options in one place.
Configuration, validation and rendering MUST read that declaration, and MUST NOT carry their own
copy of a name, a variable or a default. Adding an instrument MUST mean adding one declaration: no
second table of names, and no edit to the configuration reader or the renderer that the new
instrument's own shape does not require.

#### Scenario: Adding an instrument

- **WHEN** a declaration is added for an instrument the extension did not implement
- **THEN** configuration accepts its name in a cell and in the `instruments` section, its variables
  substitute in a format, and its defaults render when the document does not configure it

#### Scenario: A name carried in two places

- **WHEN** the shipped source is inspected
- **THEN** each instrument's name, variables, defaults and options come from its declaration, and
  the name lookup, the validation and the rendering read them rather than restating them

### Requirement: An instrument's configuration lives in the extension's own document

The extension MUST read instrument configuration from a top-level `instruments` object in its
`pi-jefferson.json` document, keyed by instrument name, each value carrying any of that instrument's
declared options. It MUST sit beside `rows`, and a document carrying only `instruments` MUST render
the default row with those instruments configured. A trusted project's document MUST replace the agent
document whole. An entry whose instrument never registers MUST draw no warning, whatever it holds.

#### Scenario: An instrument configured once

- **WHEN** the document configures `model`'s format
- **THEN** every cell holding `model`, in every declared row, renders that format

#### Scenario: An instrument the document does not configure

- **WHEN** the document configures nothing for `context`
- **THEN** the cells holding `context` render its declared defaults

#### Scenario: Configuration and no rows

- **WHEN** the document carries only an `instruments` object
- **THEN** the default row renders, with those instruments configured

#### Scenario: A name the extension does not implement

- **WHEN** the `instruments` object configures a name no instrument registers, with any value, and no
  row's entry names it
- **THEN** the document is accepted, and no warning names it, because its settings are checked only
  once its instrument registers

#### Scenario: A name the block and a row both name

- **WHEN** the `instruments` object configures a name no instrument registers, and a row's entry names
  it too
- **THEN** the document is accepted, and once startup has completed the name is reported once, by the
  row, because only the row's entry renders `blank`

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

A `format` MUST be plain text: literal characters render verbatim, and `$name` substitutes the value
the instrument hands out. It MUST NOT format a number or parse Markdown. `$` starts a variable and
`|` a modifier when a name follows it; `\` yields the character after it, or itself when nothing
follows. Whitespace at the front and back MUST be removed, after control characters collapse to
spaces. An undeclared `$name` MUST reject the document, naming the instrument and the variable.

#### Scenario: Literal text among variables

- **WHEN** `model` is configured with `label: ""`, the format `🧠: $model from $provider` and the store holds
  `anthropic` and `claude-opus-4`
- **THEN** the cell renders `🧠: claude-opus-4 from anthropic`

#### Scenario: A number the format does not format

- **WHEN** `tokens` is configured with the format `↑$input ↓$output`
- **THEN** each variable renders exactly as the instrument formatted it, and the format adds no
  digit, group separator or unit of its own

#### Scenario: A literal dollar sign

- **WHEN** a format carries `\$`
- **THEN** the cell renders a literal `$` and names no variable

#### Scenario: Brackets are text

- **WHEN** a format carries `[a](b)`
- **THEN** the cell renders `[a](b)`, because the extension parses no group syntax

#### Scenario: Markdown is text

- **WHEN** a format, or a value substituted into it, carries `**bold**`
- **THEN** the cell renders the characters `**bold**` and no Markdown is parsed

#### Scenario: A variable the instrument does not declare

- **WHEN** an instrument's format names a variable its declaration does not have
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable

#### Scenario: A pipe no name follows

- **WHEN** `model` is configured with `label: ""`, the format `$model | $provider` and the store holds
  `anthropic` and `claude-opus-4`
- **THEN** the cell renders `claude-opus-4 | anthropic`, because the `|` is followed by a space and
  not by a name, so it is the character it is

#### Scenario: A literal pipe beside a name

- **WHEN** a format writes `\|` where the next character is one a name may hold
- **THEN** the cell renders a `|` and starts no modifier

#### Scenario: A backslash before a letter

- **WHEN** a format carries `$idle\m` and the notice's idle is six minutes
- **THEN** the cell renders `6m` with no space between them, because `\` escapes the `m` and the name
  `$idlem` is not what the format asks for

#### Scenario: A backslash before any other character

- **WHEN** a format carries `a\b`
- **THEN** the cell renders `ab`, because a backslash yields the character after it

#### Scenario: A backslash with nothing after it

- **WHEN** a format ends in `\`, so no character follows it
- **THEN** the cell renders a `\`, because a backslash escapes only a character that follows it

#### Scenario: Space at the front or back of a format

- **WHEN** `model` is configured with `label: ""`, the format `  $model  ` and the store holds `claude-opus-4`
- **THEN** the cell renders `claude-opus-4`, as if the format had no leading or trailing space

#### Scenario: Control characters at the edge of a format

- **WHEN** a format ends in a newline, which collapses to a space
- **THEN** that space is removed with the rest of the trailing whitespace, and the cell renders on one
  line

#### Scenario: Space inside a format

- **WHEN** a format is `$percent $bar`
- **THEN** the space between the two variables renders as written; only the format's front and back are
  trimmed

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

An instrument MAY declare `$bar`. It MUST take the columns the rest of the format leaves in the
cell, MUST shrink to nothing when nothing is left, and a format MUST hold at most one width-taking
variable — a second MUST reject the document, naming it. The bar MUST be drawn from block characters
in theme colors, with no dependency the package does not already declare, and with no estimate MUST
draw its whole track unfilled in `dim`. Source: `owner-rulings.md`, 2026-11-25 (">=", `fill`).

#### Scenario: A bar in a cell with room

- **WHEN** `context` is configured with `label: ""` and the format `$percent $bar` in a cell 20 columns wide, and
  the rest of the format takes 6 of them
- **THEN** the bar occupies the 14 columns the format left

#### Scenario: A bar with no room

- **WHEN** the rest of the format fills the cell
- **THEN** the bar occupies nothing, and the format's own text is what the cell clips

#### Scenario: A bar among prose

- **WHEN** a format places `$bar` between literal text and a variable
- **THEN** the bar sits where the format put it and takes the width the rest of the format leaves

#### Scenario: Two width-taking variables

- **WHEN** a format names two width-taking variables
- **THEN** the document is rejected, the default row renders, and the warning names the second

#### Scenario: The pressure a bar shows

- **WHEN** the fraction a bar shows reaches a threshold's percentage
- **THEN** the filled portion takes the colour the state in force gives the fill, and the empty
  portion is drawn `dim`

#### Scenario: A bar with no estimate to show

- **WHEN** the instrument holding `$bar` has a null estimate, so there is no fraction to fill
- **THEN** the bar draws its whole track unfilled in `dim`, and the cell still shows `?/<window>`

#### Scenario: No new dependency

- **WHEN** a cell renders a bar
- **THEN** it is drawn from block characters and theme colors, and the package's declared
  dependencies are unchanged

### Requirement: A modifier follows a variable or literal text

A modifier MUST be written `|name` directly after the text it applies to — a variable or literal
text — where a name is a run of the characters a variable name may hold. Modifiers MUST chain, each
applying in the order the format writes them. A modifier on literal text MUST apply to the run of
non-whitespace text immediately before it. `$bar` MUST NOT carry a modifier. A form is a modifier
only on the variable that declares it.

#### Scenario: A modifier on a variable

- **WHEN** `model` is configured with `label: ""`, the format `$model|bold` and the store holds `claude-opus-4`
- **THEN** the cell renders `claude-opus-4` bold, and the format looks up a variable named `model`

#### Scenario: A modifier on literal text

- **WHEN** `model` is configured with `label: ""`, the format `🧠 $model via|dim $provider` and the store holds
  `anthropic` and `claude-opus-4`
- **THEN** the cell renders `🧠 claude-opus-4 via anthropic`, with `dim` applied to `via` and to no
  other text

#### Scenario: A chain on literal text

- **WHEN** `model` is configured with `label: ""`, the format `$model via|dim|bold $provider` and the store holds
  `anthropic` and `claude-opus-4`
- **THEN** the cell renders `claude-opus-4 via anthropic` with `via` both dim and bold, and no other
  text carrying either attribute

#### Scenario: Chained modifiers

- **WHEN** a format carries `$provider|bold|underline`
- **THEN** the value renders bold and underlined, and each modifier applied in the order written

#### Scenario: A modifier on a value the store does not know

- **WHEN** `thinking` is configured with the format `$level|capitalize` and the level is unknown
- **THEN** the cell renders nothing, exactly as it does with no modifier, because a modifier cannot
  turn an unknown value into text

#### Scenario: A name carried in two places

- **WHEN** the shipped source is inspected
- **THEN** the style and string modifier names that parsing, validation and rendering read come from
  one table, and a form's names come from the declaration of the variable that owns it, read by all
  three alike

#### Scenario: A modifier on the width-taking variable

- **WHEN** an instrument's format writes a modifier directly after `$bar`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

#### Scenario: A modifier with nothing before it

- **WHEN** `model` is configured with the format `🧠 |dim $model` and the store holds
  `claude-opus-4`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier, because no variable and no non-whitespace text precedes the pipe

### Requirement: The string modifiers are capitalize, upper and lower

A modifier that changes a value's text MUST be one of `capitalize`, `upper` and `lower`.
`capitalize` MUST upper-case the first character and leave the rest of the value as it is; `upper`
MUST upper-case the whole value and `lower` MUST lower-case it. The mutation MUST come from the
library the package declares as a runtime dependency, and the extension MUST NOT carry a string
mutation of its own.

#### Scenario: Capitalizing a value

- **WHEN** a format carries `$level|capitalize` and the level is `high`
- **THEN** the cell renders `High`

#### Scenario: Capitalizing a value whose first letter is already uppercase

- **WHEN** a format carries `$level|capitalize` and the level is `HIGH`
- **THEN** the cell renders `HIGH`, because only the first character changes and the rest is left
  as it was

#### Scenario: Upper and lower

- **WHEN** a format carries `$level|upper` for `high` and another carries `$level|lower` for `HIGH`
- **THEN** the first cell renders `HIGH` and the second `high`

#### Scenario: A mutation that changes the value's width

- **WHEN** a format carries `$model|upper` and the model's value carries `ß`
- **THEN** the cell renders the value with `SS` where the `ß` was

#### Scenario: A value the format does not mutate

- **WHEN** a format carries no string modifier
- **THEN** each value renders exactly as the instrument handed it out, character for character

#### Scenario: No mutation written here

- **WHEN** the shipped source is inspected
- **THEN** every string mutation a modifier performs is a call into the declared dependency, and the
  extension implements none of them

#### Scenario: The dependency pi installs

- **WHEN** the package's manifest is read
- **THEN** the library the mutations come from is declared in `dependencies`, so pi installs it with
  the package

### Requirement: An unknown modifier rejects the document when it is read

A modifier the extension does not implement MUST reject the document when it is read, naming the
instrument and the modifier, the way an undeclared `$name` does. The rejection MUST happen at read
time, not at render time, so a misspelling never renders as literal text.

#### Scenario: A modifier the extension does not implement

- **WHEN** an instrument's format carries `|bd` and the extension implements no modifier by that
  name
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

#### Scenario: Nothing renders before the rejection

- **WHEN** a document whose format carries an unknown modifier is read
- **THEN** the rejection happens there, so the cell never renders those characters as literal text

### Requirement: An instrument's label is placed in front of its format

Every instrument MUST accept a string `label` option, rendered as literal text in front of its format
text. Whitespace at the front and back of a label MUST be removed, after control characters collapse
to spaces. When the label and the format, so trimmed, are both non-empty, a one-column gap MUST
separate them, always, with no option, setting or opt-out, whatever the format renders. A configured
label empty after the trim MUST replace the default label with none, and no gap renders.

#### Scenario: A label with no trailing whitespace gets a gap

- **WHEN** `model` is configured with the label `ctx` and the format `$model`, and the model is known
- **THEN** the cell renders `ctx`, one blank column, then the model id

#### Scenario: A label in front of a configured format

- **WHEN** `model` is configured with the label `🧠` and the format `$model`
- **THEN** the cell renders `🧠`, a one-column gap, then the model id

#### Scenario: Every instrument that has a label gets the gap

- **WHEN** any instrument is configured with a non-empty label, its data are known and its format is
  non-empty
- **THEN** one blank column lies between the label and the content, whichever instrument it is

#### Scenario: A label that ends in a space gets one gap

- **WHEN** `model` is configured with the label `🧠 ` and the format `$model`, and likewise `🤔 ` and
  `🔋 ` on their instruments
- **THEN** each cell renders its label, one gap, then the content, never two blank columns

#### Scenario: The default thinking label keeps its text

- **WHEN** `thinking` is configured with nothing and the level is `high`
- **THEN** the cell renders `Thinking: High`, with one gap between the colon and the level

#### Scenario: A label that ends in a control character

- **WHEN** an instrument's label ends in a newline, which collapses to a space, and its format is
  `$model`
- **THEN** that space is removed as trailing whitespace and the cell renders the label, one gap, then
  the content

#### Scenario: An empty label replaces the default label

- **WHEN** `thinking` is configured with `label: ""` and the default format, and the level is `high`
- **THEN** the cell renders only the styled `High`, with no `Thinking:` and no leading gap

#### Scenario: A whitespace-only label replaces the default label

- **WHEN** `thinking` is configured with `label: "   "` and the default format, and the level is `high`
- **THEN** the cell renders only the styled `High`, with no `Thinking:` and no leading gap

#### Scenario: A label in front of the default format

- **WHEN** an instrument is configured with a label and no format
- **THEN** the cell renders the label, a gap, then that instrument's default format

#### Scenario: An unknown datum suppresses the label

- **WHEN** an instrument holds a label and the store reads a datum its format names as unknown
- **THEN** the cell renders nothing, with no label and no gap

#### Scenario: An empty format leaves the label alone

- **WHEN** a datum is known, the instrument is configured with the label `🤔` and the format `""`
- **THEN** the cell renders `🤔` and nothing after it, no gap included

#### Scenario: A whitespace-only format counts as empty

- **WHEN** a datum is known, the instrument is configured with the label `🤔` and the format `"   "`
- **THEN** the cell renders `🤔` and nothing after it, no gap included

#### Scenario: A dollar sign in a label

- **WHEN** an instrument's label is `$level` and its format is non-empty
- **THEN** the cell renders the characters `$level`, a one-column gap, then the content, and
  substitutes no variable

#### Scenario: Control characters in a label

- **WHEN** an instrument's label carries a newline and a C1 control character between other text
- **THEN** the cell renders on one line, each control character replaced by one space, as in the
  format's own literal text, and the gap keeps the cell on that one line

#### Scenario: The label takes the instrument's style

- **WHEN** an instrument is configured with the label `Q` and the style `{"fg": "accent"}`
- **THEN** the label is styled with the theme's `accent` foreground, as the format's own text is

#### Scenario: The gap takes the label's style

- **WHEN** an instrument is configured with the label `Q`, the format `$percent` and the style
  `{"bg": "selectedBg"}` (or `{"underline": true}`), and its data are known
- **THEN** the background (or underline) runs unbroken from the label across the gap, with no unstyled
  column between `Q` and the value, and the row's colors are clean past the cell's end

#### Scenario: The label takes width from a bar

- **WHEN** `context` is configured with the label `ab` (2 columns) and the format `$percent $bar` in a
  cell 20 columns wide, and the rest of the format takes 6 of them
- **THEN** the bar occupies 11 columns, the width the label, the gap and the format together leave, and
  the cell is exactly 20 columns wide

#### Scenario: A narrow cell clips the gap with the rest

- **WHEN** a cell is narrower than the label, the gap and the content together
- **THEN** the cell renders no more columns than it was given, clipped at its end as any text is, and no
  rule of its own truncates the label or the gap

#### Scenario: The label is not a variable

- **WHEN** a format names `$label`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the variable, as for any variable the instrument does not declare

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
- **THEN** each one other than `blank` declares a default label, so a new instrument added for a datum
  arrives with one

### Requirement: The thinking level takes the color of the input box's thinking rules

The `$level` segment of the `thinking` instrument MUST be colored with the color pi gives the thinking
rules on the input box for that level, one per level pi reports, resolved against the theme current at
render time. On that segment the color MUST replace a configured `fg`, unless the format names a
colour for `$level`, and a configured `bg` and the boolean attributes MUST remain. Nothing cached from
an earlier level or theme MAY survive a change of either.

#### Scenario: The level changes

- **WHEN** the host reports a new thinking level
- **THEN** the `$level` segment renders in the color the input box's rule takes for that level

#### Scenario: Every level has its color

- **WHEN** the level is any of `off`, `minimal`, `low`, `medium`, `high`, `xhigh` or `max`
- **THEN** the `$level` segment renders in the color the input box's rule takes for that level, and
  `off` is a level like the others

#### Scenario: The theme changes

- **WHEN** the host switches theme and invalidates the footer
- **THEN** the next render colors the `$level` segment from the new theme, and the input box's rule and
  the segment still match

#### Scenario: A configured foreground

- **WHEN** `thinking` is configured with the style `{"fg": "accent"}` and the level is `high`
- **THEN** the `$level` segment renders in the color the input box's rule takes for `high`, not `accent`

#### Scenario: A configured background and attributes

- **WHEN** `thinking` is configured with the style `{"bg": "selectedBg", "bold": true}` and the level is
  `high`
- **THEN** the `$level` segment renders in the `high` color, on `selectedBg`, in bold

#### Scenario: Text outside the level

- **WHEN** a `thinking` format carries literal text beside `$level`
- **THEN** only the `$level` segment takes the level's color, and the literal text keeps the
  instrument's own style

#### Scenario: A level outside the seven

- **WHEN** the host reports a thinking level that is none of the seven
- **THEN** the cell renders the level, and the `$level` segment keeps the instrument's own style with
  no `thinking*` token

#### Scenario: A colour in the format

- **WHEN** `thinking` is configured with the format `$level|accent` and the level is `high`
- **THEN** the `$level` segment renders in `accent`, not in the color the input box's rule takes for
  `high`, because the colour written in the format is the strongest colour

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

An instrument's `$bar` MUST keep taking exactly the columns the rest of its format leaves in the cell it
is given, and MUST shrink to nothing when none are left. The cell's width MUST NOT be derived from the
bar's own output, and a row holding a bar MUST still span the full width in one line.

#### Scenario: A bar in a row with other cells

- **WHEN** a row of a left-aligned `path` cell and a `context` cell whose format is `$percent $bar`
  renders at 80 columns
- **THEN** the line is one line of 80 columns, and the bar's block characters fill only the columns its
  own cell leaves after the rest of the format

#### Scenario: A bar with no room

- **WHEN** the cell holding `$bar` has no columns left after the rest of its format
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

An instrument MAY declare forms for a variable: named ways of showing one datum. The bare variable
hands out its `variables` entry, which may also be named as a form. A form MUST be written `|name`
directly after its variable, before any other modifier, once. Anywhere else the name is no form, and
the order in "A foreground colour of the theme is a modifier" decides it: a name that order refuses
rejects the document, naming the instrument and the modifier. A form selects a value, not text.

#### Scenario: A form with another modifier after it

- **WHEN** `path` is configured with the format `$path|relative|bold`
- **THEN** the variable renders its relative form, bold

#### Scenario: A form after literal text

- **WHEN** an instrument's format carries `hello|base`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and `|base`

#### Scenario: A form on a variable that does not declare it

- **WHEN** `model` is configured with the format `$model|base`
- **THEN** the document is rejected, the default row renders, and the warning names `model` and `|base`

#### Scenario: A form after another modifier

- **WHEN** `path` is configured with the format `$path|bold|absolute`
- **THEN** the document is rejected, and the warning names `path` and `|absolute`

#### Scenario: A form after a colour

- **WHEN** `path` is configured with the format `$path|accent|relative`
- **THEN** the document is rejected, and the warning names `path` and `|relative`, because a colour is a
  modifier and a form comes before any modifier

#### Scenario: Two forms on one variable

- **WHEN** `path` is configured with the format `$path|base|absolute`
- **THEN** the document is rejected, and the warning names `path` and `|absolute`

### Requirement: The branch instrument

The extension MUST implement a `branch` instrument declaring the variable `$branch`, the git branch
the host reports, with the default label `Branch:` and `$branch` as its default format. A detached
HEAD renders as the host reports it, `detached`. A directory that is not a repository is unknown.

#### Scenario: A named branch

- **WHEN** a cell holds `branch`, nothing configures it and the store holds `main`
- **THEN** it renders `Branch: main`

#### Scenario: A detached HEAD

- **WHEN** the store holds `detached`
- **THEN** the cell renders `Branch: detached`

#### Scenario: Not a repository

- **WHEN** the host reports no branch, `null`, and a cell holds `branch`
- **THEN** the cell renders nothing, with no `Branch:` label and no gap

### Requirement: The session instrument

The extension MUST implement a `session` instrument declaring the variable `$name`, the session's
name, with the default label `Session:` and `$name` as its default format. A session with no name, or
whose name was cleared, is unknown.

#### Scenario: A named session

- **WHEN** a cell holds `session`, nothing configures it and the store holds `refactor footer`
- **THEN** it renders `Session: refactor footer`

#### Scenario: An unnamed session

- **WHEN** the host reports no session name and a cell holds `session`
- **THEN** the cell renders nothing, with no `Session:` label and no gap

#### Scenario: A cleared name

- **WHEN** a session's name is cleared and the host reports it as undefined
- **THEN** the cell holding `session` renders nothing from the next render

### Requirement: The status instrument

The extension MUST implement a `status` instrument declaring the variable `$status`, the footer text
other extensions set, with the default label `Status:` and `$status` as its default format. The
resolver MUST order statuses by key, collapse each one's whitespace and newlines to one space, drop
those left empty and join the rest by one space.

A status's own terminal sequences are stripped; the cell's style colours it. No statuses left is
unknown.

#### Scenario: Several statuses

- **WHEN** the host holds the statuses `b: "idle"` and `a: "3 tasks"` and a cell holds `status`
- **THEN** it renders `Status: 3 tasks idle`

#### Scenario: A status with a newline

- **WHEN** a status's text is `building\n  3 files`
- **THEN** the cell renders `Status: building 3 files` on one line

#### Scenario: No statuses

- **WHEN** the host holds no statuses and a cell holds `status`
- **THEN** the cell renders nothing, with no `Status:` label and no gap

#### Scenario: A status that collapses to nothing

- **WHEN** the only status's text is whitespace and newlines
- **THEN** the cell renders nothing, as with no statuses

### Requirement: The notice instrument

The extension MUST implement a `notice` instrument declaring `$notice`, the notice the store holds,
with the default label `Notice:` and `$notice` as its default format. Its text MUST stay on one line
and MUST NOT depend on the cell's width. The instrument MUST declare the reading that carries the
notice's shown-until instant, and while the notice is unknown or that instant has passed the cell MUST
render nothing, label included.

#### Scenario: The default notice cell

- **WHEN** a cell holds `notice`, nothing configures it, and the store holds
  `Cache miss: 125k tokens re-billed`
- **THEN** the cell renders `Notice: Cache miss: 125k tokens re-billed`

#### Scenario: No notice to show

- **WHEN** no notice has arrived, or the one the store holds has passed its shown-until instant
- **THEN** the cell renders nothing, with no `Notice:` label and no gap, because the timed visual
  hands out nothing and an unknown datum suppresses the label

#### Scenario: The same text at any width

- **WHEN** the instrument hands out its text at width 0 and again at width 200
- **THEN** both are the same text, because a notice's text does not depend on the width

#### Scenario: A cell narrower than the notice

- **WHEN** the notice's text is wider than the cell
- **THEN** the row stays one line and clips the text at its end, as it clips any cell's

#### Scenario: A notice beside a fill cell

- **WHEN** a notice arrives in a row that also holds a `blank` or `$bar` cell
- **THEN** the row re-seats at the notice's width, the fill cell gives up those columns, and it takes
  them back when the timed visual stops showing the notice

### Requirement: A timed visual shows and hides a datum

A visual under `components/visuals/` MUST show a datum's text while the render's instant is before the
datum's shown-until instant, and MUST hand out nothing — `undefined`, not an empty string — at or
after it, or when either instant is missing. It MUST import no source file of this package and MUST
NOT hold time, read a clock, subscribe to an event or keep configuration. An instrument MUST mix it in
by declaring the reading that carries the instant.

#### Scenario: Before the instant

- **WHEN** the render's instant is one millisecond before the datum's shown-until instant
- **THEN** the visual hands out the datum's text unchanged, and the cell renders it

#### Scenario: At the instant

- **WHEN** the render's instant is the shown-until instant
- **THEN** the visual hands out nothing, so the cell renders nothing, label included

#### Scenario: An instant the reading does not carry

- **WHEN** a timed instrument's reading yields no shown-until instant, or the render has no instant
- **THEN** the visual hands out nothing, and the cell renders nothing

#### Scenario: The instrument mixes it in

- **WHEN** the `notice` instrument renders while its notice's shown-until instant is in the future
- **THEN** the cell renders the notice, and after that instant the same cell renders nothing

#### Scenario: The visual imports nothing

- **WHEN** the imports of `components/visuals/timed.ts` are listed
- **THEN** none names another source file of this package

### Requirement: A notice's text is a format with declared variables

Each notice kind's text MUST be a format the user can configure, and its values MUST be variables the
declaration carries. A value MUST carry the quantity and no English word — `$idle` is the minutes,
`$blocks` the count — and a unit or a noun belongs in the kind's text. A kind's text MUST be plain: a
`|name` in it, a colour included, MUST reject the document (ADR 0012). A variable's numeral rendering
MUST keep pi's formatting, and Jefferson MUST ship no translations.

#### Scenario: A configured format

- **WHEN** the document writes a notice kind's text in its own words around the declared variables
- **THEN** the cell renders those words, with the notice's values in place of the variables

#### Scenario: A value keeps pi's formatting

- **WHEN** a configured format shows a count for a notice of 20,000 tokens
- **THEN** the value reads `20k`, because pi's formatting belongs to the value and not to the words

#### Scenario: A value with no word in it

- **WHEN** a user writes `Anthropic a supprimé $blocks` for a notice of two dropped blocks
- **THEN** the value is `2`, and the user's own words supply the noun pi would have written

#### Scenario: An empty kind text silences it

- **WHEN** the document sets `formats.miss: ""`, the cell's format names `$notice`, and the store holds a miss
- **THEN** the cell renders nothing, with no `Notice:` label and no gap, because `$notice` has no text while that kind would show

#### Scenario: An empty kind text under a format that leaves out `$notice`

- **WHEN** the document sets `formats.miss: ""`, the cell's format is `!`, and the store holds a miss
- **THEN** the cell renders `Notice: !`, because a variable the format does not name has no effect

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

### Requirement: The notice's visible time is the `seconds` option

The `notice` instrument MUST declare a `seconds` option: a whole number of seconds from 1 to 60,
default 10, checked the way the document-level `rowGap` is. An absent value MUST leave the default. A
value that is not a whole number, or lies outside 1 to 60, MUST reject the document, naming the option
and the value, and the default row MUST render. The duration belongs to the instrument's datum: the
composition root hands it to the store, and the visual keeps no configuration.

#### Scenario: A visible time inside the bounds

- **WHEN** the document sets `seconds` to 30
- **THEN** the document is accepted and a notice shows for 30 seconds

#### Scenario: No visible time configured

- **WHEN** the document sets no `seconds`
- **THEN** a notice shows for 10 seconds, the declared default

#### Scenario: A visible time outside the bounds

- **WHEN** the document sets `seconds` to 0, 61, 1.5, `"10"` or null
- **THEN** the document is rejected, the default row renders, and the warning names the option and the
  value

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

A row's entries are in cell order. The `instrument` of an entry MUST name the instrument its cell
renders, as the document configures that name or with its declared defaults, and the extension MUST
NOT take a cell's instrument from any other source. A name no instrument has registered MUST render
that cell `blank` and MUST get its warning only after startup completes, because an instrument may
still register; the warning MUST name it. The row's other cells MUST render theirs.

#### Scenario: A row that names its instruments

- **WHEN** a declared row's list holds entry objects
- **THEN** each cell renders the instrument its entry names, in the order given

#### Scenario: An instrument the extension does not implement

- **WHEN** a declared row's entry names `taiknr.savings`, which no extension has registered
- **THEN** the document is accepted, the warning reads `row 3: "taiknr.savings" is not a known
  instrument` after startup has completed, placed by its row and never by the entry's position, and
  that cell renders `blank` while the row's other cells render theirs

#### Scenario: One unknown name in two rows

- **WHEN** two rows each carry an entry naming `taiknr.savings`
- **THEN** the document is accepted, and the name is reported once for each row, in row order

#### Scenario: One unknown name twice in one row

- **WHEN** one row carries `taiknr.savings` at two positions, and nothing else names it
- **THEN** the document is accepted, and the name is reported once for that row

#### Scenario: One configuration, two cells holding it

- **WHEN** the document configures an instrument once and two entries in two rows name it
- **THEN** both cells render it as configured, because a cell takes its instrument's configuration
  from the instrument's name and not from the entry that names it

#### Scenario: A name that registers during the session

- **WHEN** an entry names an instrument no extension has registered when the footer is installed, and
  an extension registers it before the session ends
- **THEN** that entry renders the instrument from the next render on with the instrument's own width
  behaviour, the registration requests the one repaint that shows it, and no restart is needed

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

By default a cell MUST take the width its content needs, except a `blank` or `$bar` cell, which MUST
fill and share the spare columns, the remainder to the earliest. With none, they go to the last
left-aligned non-empty cell, else the first non-empty one, else the first cell, even when empty; an
empty cell MUST otherwise take none. The joint MUST give way before any content does.

#### Scenario: The default gives each cell what its content needs

- **WHEN** a row of `path`, `model` and `thinking` renders at 132 columns, `path` left-aligned and
  the other two right-aligned
- **THEN** `model` and `thinking` each occupy the width of their text, and `path` takes every other
  column except the one between `model` and `thinking`

#### Scenario: Joel's second row keeps its thirds

- **WHEN** a row of two `blank` cells and a right-aligned `context` cell holding `$bar` renders at
  100 columns
- **THEN** the cells occupy 34, 33 and 33 columns, and the bar fills the width its own third leaves

#### Scenario: A blank cell and a bar cell fill

- **WHEN** a row of a `blank` cell, a `model` cell and a `$bar` cell renders at 90 columns
- **THEN** the `model` cell occupies only its text's width, and the `blank` and `$bar` cells share
  every other column, differing by at most one

#### Scenario: An empty cell takes no column

- **WHEN** a row of a left-aligned `path` cell, a right-aligned `model` cell and a last left-aligned
  cell whose instrument renders nothing is rendered at 80 columns
- **THEN** the empty cell occupies 0 columns, and the spare columns go to the `path` cell, the last
  left-aligned non-empty cell, so the empty cell's presence does not change where any text sits

#### Scenario: A row whose cells all render nothing

- **WHEN** a row of `model` and `thinking` cells, with no fill cell, renders at 80 columns before
  either datum is known
- **THEN** the first cell, though empty, takes the spare columns, and the row renders one line 80
  columns wide

#### Scenario: No joint beside an absorbing cell

- **WHEN** a left-aligned `path` cell absorbs the spare columns beside a right-aligned `model` cell
- **THEN** only those spare columns separate their texts, and the `model` cell occupies exactly its
  text's width

#### Scenario: No joint beside a fill cell

- **WHEN** a row of a `model` cell, a `blank` cell and a `thinking` cell renders at a width equal to
  the sum of the two texts' widths
- **THEN** the two texts abut, no joint is added beside the `blank` cell, and neither text is
  shortened

#### Scenario: A joint beside an absorbing cell at the margin

- **WHEN** a row of a left-aligned `path`, a right-aligned `model` and a right-aligned `thinking`
  renders at one column more than its three texts' widths
- **THEN** the `thinking` text keeps its joint, the `path` text abuts the `model` text, and no text
  is shortened

#### Scenario: The joints collapse together

- **WHEN** the same row renders at exactly its three texts' widths
- **THEN** no joint remains anywhere in it, no text is shortened, and the row is one line

#### Scenario: The joint collapses before content does

- **WHEN** two adjacent content-sized cells have text that fits the row only without the one column
  between them
- **THEN** the row is one line, the joint is gone, and neither cell's text is shortened for it

#### Scenario: The terminal is resized

- **WHEN** the same row renders again at a different width
- **THEN** its cells take the widths that rule gives at the new width, and no cell keeps a width it
  was given at the previous one

#### Scenario: Composition and allocation are the host's

- **WHEN** a row's cells are composed into a line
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

In a row's entry and in the `instruments` block, a bare name MUST mean the `jefferson.default.*`
instrument of that name, so the two spellings name one instrument. A provided instrument MUST have no
bare shorthand, so a bare name MUST NOT reach a name an extension registered.

#### Scenario: A bare name in a row

- **WHEN** a row's entry names `path`
- **THEN** the entry renders the instrument registered as `jefferson.default.path`

#### Scenario: A bare name in the instruments block

- **WHEN** the `instruments` block configures `path` and a row's entry names `jefferson.default.path`
- **THEN** the one configuration applies, because both spellings name one instrument

#### Scenario: One instrument in two spellings, two rows

- **WHEN** one row's entry names `notice` and another row's entry names `jefferson.default.notice`
- **THEN** both entries render that one instrument with its one configuration, one visible time and
  one expiry, because both spellings name one instrument

#### Scenario: No shorthand for a provided instrument

- **WHEN** a row's entry names `savings` and the only registered `savings` belongs to taiknr
- **THEN** the entry renders as a name no instrument has registered does

### Requirement: A provided instrument takes only the options Jefferson implements

A provided instrument takes a format, a style and a label, `formats` when it declares
`options: ["formats"]` with a `composed` format set, and `thresholds` or `fill` when its declaration
carries `bar` and names that option in `options`, each one a separate opt-in. `seconds` is not
offered. A key beyond those under its name in the `instruments` block MUST be refused as an option it
does not take. Source: `owner-rulings.md`, 2026-11-25 ("That's exactly it").

#### Scenario: An option a provided instrument does not take

- **WHEN** the `instruments` block gives a provided instrument `width`
- **THEN** only that instrument is refused: its entries render `blank`, and a warning names the
  instrument and the option

#### Scenario: A provided instrument's formats

- **WHEN** a provided instrument declares `options: ["formats"]` and a `composed` format set, and the
  `instruments` block gives it `formats: { "busy": "Working on $count" }`
- **THEN** the cell renders the selected `busy` text as the user wrote it

#### Scenario: A provided instrument's thresholds

- **WHEN** a provided instrument declares `bar` and `options: ["thresholds", "fill"]`, and the
  `instruments` block gives it a threshold at 50 setting a fill
- **THEN** from 50 that fill colours the bar, and the rest of the threshold rules hold as they do for
  Jefferson's own instrument

#### Scenario: A provider that names thresholds alone

- **WHEN** a provided instrument declares `bar` and `options: ["thresholds"]`, and the block gives it
  a threshold at 50 setting a label
- **THEN** that label applies from 50, and no default colour reaches the fill at any reading, because
  a configured list replaces the defaults whole whether or not the provider names `fill`; the fill
  takes only what the state's effective `style` gives it

#### Scenario: A provider that names fill alone

- **WHEN** a provided instrument declares `bar` and `options: ["fill"]`, and the block gives it
  `"fill": {"fg": "muted"}`
- **THEN** the fill is muted below every threshold, and the defaults colour it from 70

#### Scenario: A provider that names neither

- **WHEN** a provided instrument declares `bar` and no `options`, and the `instruments` block gives
  it a `fill`
- **THEN** only that instrument is refused: its entries render `blank`, one warning names the
  instrument and `fill`, and every other entry renders as configured

#### Scenario: A provided instrument without a bar

- **WHEN** the `instruments` block gives a provided instrument that carries no bar a `thresholds`
  list, beside a sibling entry
- **THEN** only that instrument is refused, its entries render `blank`, one warning names it and
  `thresholds`, and the sibling entry renders as configured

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

An instrument MUST resolve only the variables its format names: a declared variable the format leaves
out MUST NOT be resolved and MUST have no effect. A named variable that is unknown, `$bar` included,
MUST render the instrument as nothing, label included, so a format that names no variable is never
blanked. Jefferson's own instruments and provided ones MUST follow the same rule. Source:
`owner-rulings.md`, 2026-11-16 and 2026-11-25; `council.md`.

#### Scenario: A variable the format leaves out

- **WHEN** taiknr declares `$saved` and `$stubs`, the format is `$saved`, `saved` is reported and
  `stubs` is not
- **THEN** the instrument renders its label and the saved value, and `$stubs` is never resolved

#### Scenario: A named variable that is unknown

- **WHEN** `model`'s default format binds and the store reads the provider as unknown
- **THEN** the cell renders nothing, label included

#### Scenario: A format that names no variable

- **WHEN** `thinking` is configured with the label `🤔` and the format `""`, and the level is unknown
- **THEN** the cell renders `🤔`

#### Scenario: A composed variable the format leaves out

- **WHEN** taiknr declares `$saved` and a composed `$state`, the format is `$saved`, `saved` is reported, and the composed set's `select` has no answer
- **THEN** the instrument renders the saved value, because a composed variable with nothing to compose blanks only a format that names it

#### Scenario: A named bar with no usage

- **WHEN** the format in force names `$bar` and the instrument's bar value is unknown
- **THEN** the instrument renders nothing, label included, as it does today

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

- **WHEN** a variable declares the form `accent` and a format carries `$price|accent`
- **THEN** the form renders, because a form is read first, directly after the variable that declares it

#### Scenario: That name after another modifier

- **WHEN** a variable declares the form `accent` and a format carries `$price|bold|accent`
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

- **WHEN** a document configures a provided instrument with the format `$saved|acccent`
- **THEN** that instrument alone is refused, one warning names the instrument and `|acccent`, and the
  rest of the document renders

#### Scenario: dim is the attribute

- **WHEN** a format carries `$model|dim` and the theme carries a `dim` colour too
- **THEN** the text renders faint, and the theme's `dim` colour is reached through the instrument's
  `style` foreground

### Requirement: The colour a format names is the strongest colour

A piece's foreground MUST be the first of these that applies: the last colour its chain names; then
the instrument's built-in colour for that variable, consulted only when the chain names no colour;
then the instrument's `style`. With no colour in the format the other two apply as they do today. A
label has no format, so only the `style` colours it. Two colours on one piece apply in the order
written, so the later one wins.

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

- **WHEN** a provided instrument's colour function for `$saved` throws, and the document configures
  that instrument with the format `$saved|accent`
- **THEN** the value renders in `accent` and no warning is drawn, because the built-in colour is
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

Settings carrying no `thresholds` MUST apply two defaults: `activeAt` 70 setting `fill` to the
theme's `warning`, and `activeAt` 90 setting it to `error`. Each is a threshold like any other, so
it layers on the top-level `fill`, changes no other key, never colours text, and reaches every bar,
Jefferson's own or a provider's, opted in or not. Source: `owner-rulings.md`, 2026-11-25 ("Those are
sensible defaults", ">="); `council.md`, the defaults rows.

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

- **WHEN** a provided instrument declares `bar` and no `options`, its settings carry no new key, and
  its bar reads 70
- **THEN** its fill is the theme's `warning`, because the defaults are the list in force for every bar

#### Scenario: A default fills a provider's bar with no list written

- **WHEN** a provided instrument declares `bar` and `options: ["thresholds"]`, and the
  `instruments` block gives it no list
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
own segments, from its format, else the top level's, else the declaration's default; its own label
and gap; its own composed choice and kind formats; its own `fills`; and its effective style and fill.
An instrument MUST hold at most five bound states. Source: `owner-rulings.md`, 2026-11-25 (a state is
anything in the settings); ADR 0020.

#### Scenario: A threshold that drops the label

- **WHEN** a threshold reached sets `"label": ""`
- **THEN** from that percentage on the instrument renders its text with no label and no gap

#### Scenario: A threshold that adds a bar after a label

- **WHEN** a threshold's format places `$bar` after a label, and that threshold's state is in force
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

A threshold MUST be chosen by the reading the bar's declaration gives: a reading the host has not
reported, or has no estimate for, MUST count as 0; a negative one MUST sit below every threshold; and
it MUST NOT be compared as the rounded text `$percent` prints. Blanking MUST then be judged against
the format of the state in force. Source: `owner-rulings.md`, 2026-11-25 ("unknown is always 0");
`council.md`, the reading rows.

#### Scenario: An unknown percentage

- **WHEN** a bar's reading is unknown, because the host reports no usage, and the settings carry a
  threshold at 0
- **THEN** the threshold at 0 applies, and with no threshold at 0 the top-level settings do

#### Scenario: A reading between two printed values

- **WHEN** the bar's reading is 69.99, `$percent` prints `70.0`, and the settings carry a threshold
  at 70
- **THEN** the threshold at 70 does not apply, because the reading is compared and not the text

#### Scenario: A negative reading

- **WHEN** a provided bar reports `-1` and the settings carry a threshold at 0
- **THEN** no threshold applies, and the top-level settings do

#### Scenario: A count of zero with nothing to fill

- **WHEN** the bar's reading is null, because the host knows the window and has no estimate, and the
  settings carry a threshold at 0
- **THEN** the state at 0 applies, and the bar still draws its whole track unfilled in `dim`, because
  there is no fraction to fill

#### Scenario: A state at 0 that drops the bar

- **WHEN** the host reports no usage, the top-level format is `no estimate $bar`, and a threshold at
  0 gives `no estimate`
- **THEN** the state at 0 applies and the instrument renders `no estimate` after its label, because
  that state's format names no `$bar` and no variable. The top-level format alone renders nothing

#### Scenario: A state at 0 that names the bar

- **WHEN** the host reports no usage, the top-level format is `no estimate`, and a threshold at 0
  gives `no estimate $bar`
- **THEN** the instrument renders nothing, label included, because the state's format names `$bar`.
  The top-level format alone renders `no estimate`

### Requirement: A threshold's format decides whether the instrument fills

A declaration with `fills: true` MUST fill at every reading, because `fills` is the declaration's,
not a threshold's. Otherwise the state in force MUST decide the width: a threshold whose format adds
`$bar` MUST fill from that percentage, and one that drops it MUST end the fill. The state MUST NOT
depend on the width, and MUST be chosen once per instrument per sample, from one reading.
Source: `owner-rulings.md`, 2026-11-25; instrument-registration; `council.md`, the one-reading row.

#### Scenario: A declared fill outlasts the state

- **WHEN** a provided instrument declares `bar` and `fills: true`, its top-level format is
  `$percent $bar`, and a threshold at 90 gives `$percent`
- **THEN** it still fills at 90 and above

#### Scenario: A threshold that shows the bar

- **WHEN** an instrument's top-level format is `$percent` and a threshold at 70 gives `$percent $bar`
- **THEN** below 70 the instrument takes the width its text needs, and at 70 or above it fills the
  row's spare columns

#### Scenario: A threshold that hides the bar

- **WHEN** an instrument's top-level format is `$percent $bar` and a threshold at 90 gives `$percent`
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

The bar's reading MUST be taken to choose a state only when the state can change what renders: when
the format in force names `$bar`, or when an honoured threshold sets an option other than `fill`. The
defaults and a user's list MUST follow that rule, so neither records who wrote the list. Source:
ADR 0020; `owner-rulings.md`, 2026-11-25 (the defaults set only the fill); `council.md`, the
when-the-bar-is-read row.

#### Scenario: A format that leaves the bar out

- **WHEN** an instrument's top-level format is `$percent` and a threshold sets a label, or a format
  that names no `$bar`
- **THEN** the state is chosen from the bar's reading and the instrument renders, with `$bar` never
  resolved

#### Scenario: A list that changes only the fill

- **WHEN** the format names no `$bar` and every threshold the settings carry sets only a `fill`
- **THEN** the bar is never read, because no state can change what that format renders

#### Scenario: A bar never read for a format without one

- **WHEN** no thresholds are written, the format names no `$bar`, and a provided bar would throw
- **THEN** the entry renders and no fault is reported, because the bar is never read

### Requirement: A shipped declaration that can draw a bar declares the two options

A shipped declaration that carries `bar` MUST list `thresholds` and `fill` among its options, and one
that carries no `bar` MUST list neither, so a document writing either for it is refused by the
unknown-option rule. A provided declaration opts in by name instead, as its own requirement says.
Source: `owner-rulings.md`, 2026-11-25 ("any instrument that Jefferson owns that can include a bar");
statusline, "An instrument is declared once".

#### Scenario: A shipped instrument with a bar

- **WHEN** the shipped declarations are inspected
- **THEN** every declaration that carries `bar` lists `thresholds` and `fill`, and none that carries
  no `bar` lists either, the expectation derived from each declaration's own `bar`

#### Scenario: A Jefferson instrument without a bar

- **WHEN** a document gives one of Jefferson's own instruments that carries no bar a `thresholds`
  list or a `fill`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument and
  the key

#### Scenario: An option a bar-capable instrument takes

- **WHEN** a document gives an instrument that carries a bar a `fill` and a `thresholds` list
- **THEN** the document is accepted and the settings apply as these requirements say

### Requirement: A registration naming an option Jefferson cannot honour is refused

A registration declaring an option Jefferson does not implement for a provided instrument, `seconds`
included, MUST be refused with a warning that says so. A registration naming `thresholds` or `fill` on
a declaration that carries no `bar` MUST be refused with a refusal of its own kind, whose warning says
the declaration named that option without a bar. Source: `council.md`, the refusal-kind row;
`owner-rulings.md`, 2026-11-25.

#### Scenario: An option named without a bar

- **WHEN** a registration declares `options: ["thresholds"]` and carries no `bar`
- **THEN** the registration is refused, one warning names the instrument and `thresholds` and says it
  was named without a bar, and a row naming the instrument renders it as an unknown name

#### Scenario: An option outside the accepted set

- **WHEN** a registration declares `seconds`
- **THEN** the registration is refused, and the warning says Jefferson does not implement that option
