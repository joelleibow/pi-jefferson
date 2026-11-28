# Spec Delta

<!-- Base: where a requirement below is also modified by `bar-thresholds` (PR #26, approved, lands
     first), this file starts from that change's text, because that is the living requirement when
     this change is read. -->

## ADDED Requirements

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

#### Scenario: The level's colour in a custom instrument

- **WHEN** a document defines `llm` with the format `$thinking|capitalize` and the level is `high`
- **THEN** the `High` text takes the colour for the `high` level, because the foreground belongs to the
  variable, not to the `thinking` instrument

#### Scenario: The card's instrument

- **WHEN** a document defines `llm` with the format
  `$model via|dim $provider 🤔 $thinking|capitalize` and the level is `high`
- **THEN** the row renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim and `High` in the
  colour for the `high` level

### Requirement: A variable is shared, and any instrument may name it

The variables a format names MUST be one set, shared by every instrument: Jefferson's own over the
session's data, and each extension's over that extension's own fields. A bare `$name` MUST be
Jefferson's; `$extension.name` MUST be that extension's. An instrument MUST hold no variables of its
own, so any instrument MAY name any variable of the set. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S1.

#### Scenario: One datum, three instruments

- **WHEN** a document defines `llm` with the format
  `$model via|dim $provider 🤔 $thinking|capitalize` and a row places it, and the store holds
  `anthropic`, `claude-opus-4` and the level `high`
- **THEN** the row renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim, because three
  instruments' datums are named in one format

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
reject the document. One regex reads every name, after `$` and inside `$bar(` and `$timed(`. No
extension may be named `jefferson`, so `$jefferson.x` MUST be refused as unknown.
Source: `owner-rulings.md`, 2026-11-30; `michael-orientation.md` S2; `michael-council-rulings.md`
M18.

#### Scenario: A full stop after a name

- **WHEN** a document configures `model` with the format `on $model.` and the store holds
  `claude-opus-4`
- **THEN** the row renders `on claude-opus-4.`, because the dot is followed by no letter or digit

#### Scenario: An escaped dot

- **WHEN** a document configures `model` with the format `$model\.x`
- **THEN** the row renders `claude-opus-4.x`, because the backslash yields the dot as text

#### Scenario: A dot and a name after it

- **WHEN** a document defines `llm` with the format `$model.v2` and no extension named `model`
  registers
- **THEN** that instrument is held, its rows render `blank`, and one warning naming it and the
  namespace arrives once startup has completed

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

Jefferson's own variables MUST be the bare names "Nine of Jefferson's variables carry a number"
lists. A name a format wrote before this change that is not one of them MUST be refused as unknown,
because this change keeps no alias. Source: `owner-rulings.md`, 2026-11-30;
`michael-council-rulings.md` M19.

#### Scenario: A retired name

- **WHEN** a document configures `thinking` with the format `$level|capitalize`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `level`, because the thinking level's variable is `$thinking`

#### Scenario: One shared name for one datum

- **WHEN** a document defines `llm` with the format `$contextPercent` and a row places it beside a row
  placing `context`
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

### Requirement: Nine of Jefferson's variables carry a number

The table's number column MUST be the one home for which names carry a number. Source:
`michael-council-rulings.md` M19.

| Name | Carries a number |
|---|---|
| `$contextTokens`, `$contextWindow`, `$contextPercent`, `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens`, `$cost` | yes, unrounded |
| `$provider`, `$model`, `$thinking`, `$sessionName`, `$path`, `$branch`, `$status`, `$notice` | no |

#### Scenario: A bar of a cost

- **WHEN** a document defines `llm` with the format `$bar(cost)` and the session's cost is 0.42
- **THEN** the track draws 0.42% full, because `$cost` carries its number in dollars and the bar
  clamps the number to 0–100

### Requirement: $bar names the variable it draws

`$bar(` MUST be followed by exactly one variable name in the name grammar, then `)`. Nothing else
goes inside: no whitespace, no comma, no second name. Every other shape MUST reject the document,
naming the instrument and what it wrote. The bar MUST draw that variable's number, never its text.
The width rule lives in "$bar takes the width the rest of the format leaves". Source:
`owner-rulings.md`, 2026-11-30; S4, T5; `michael-council-rulings.md` M17, M26.

#### Scenario: A bar of a percentage

- **WHEN** `context` is configured with `label: ""` and the format
  `$contextPercent $bar(contextPercent)`, the estimate is 43.2% and the rest of the format takes 6 of
  20 columns
- **THEN** the bar takes the 14 columns left and fills 43.2% of them

#### Scenario: A bare bar

- **WHEN** a document configures `context` with the format `$contextPercent $bar`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `$bar`, because a bar names what it draws

#### Scenario: An empty argument

- **WHEN** a format writes `$bar()`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument

#### Scenario: An unclosed argument

- **WHEN** a format writes `$bar(contextPercent`
- **THEN** the document is rejected, and the text is never rendered with the parenthesis as a
  literal character

#### Scenario: A space inside the argument

- **WHEN** a format writes `$bar( contextPercent )` or `$bar (contextPercent)`
- **THEN** the document is rejected, and the warning names the instrument and what it wrote

#### Scenario: Two arguments

- **WHEN** a format writes `$bar(a,b)`
- **THEN** the document is rejected, and the warning names the instrument

#### Scenario: An escaped bar

- **WHEN** a format writes `\$bar(contextPercent)`
- **THEN** the row renders the literal text `$bar(contextPercent)`, because the backslash escapes the
  dollar sign

#### Scenario: A provider's variable inside the bar

- **WHEN** a format writes `$bar(taiknr.saved)` and taiknr has not registered
- **THEN** that instrument is held rather than refused, and the check on `taiknr.saved` runs when
  taiknr registers

#### Scenario: A bar of a count

- **WHEN** `context` is configured with the format `$bar(contextTokens)` and the host reports 86,400
  tokens
- **THEN** the track draws full, because the number it draws is clamped to 100

#### Scenario: A modifier on a bar

- **WHEN** a format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

### Requirement: A bar of a value that is no number draws empty

A variable is known when its text answers something. A known variable whose number is `null`,
missing, not a number or not finite MUST draw 0: the whole track unfilled in `dim`, with no
rejection. One function turns the reading into the clamped number — `NaN` and non-numbers to 0, below
0 to 0, above 100 to 100 — and both readers read it. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S4, T6; `michael-council-rulings.md` M2, M26.

#### Scenario: A bar of a value that is no number

- **WHEN** a document defines `llm` with the format `$bar(model)` and the store holds `claude-opus-4`
- **THEN** the bar draws its whole track unfilled in `dim`, the instrument's text renders, and no
  warning is drawn, because a known value that is no number is an empty bar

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

#### Scenario: A NaN reading

- **WHEN** a bar's variable carries `NaN` and the instrument's settings carry a threshold at 0
- **THEN** the track draws its whole width unfilled and the state at 0 applies, because the one
  function normalises `NaN` to 0 before the drawing and the state choice read it

#### Scenario: A null reading with a known text

- **WHEN** a bar's variable carries `null` beside a known text and the settings carry a threshold at 0
- **THEN** the track draws empty and the state at 0 applies, and no fault is recorded

### Requirement: A bar's name is the one its thresholds watch

An instrument MUST have at most one bar variable: its formats name at most one distinct `$bar(x)`
argument across the top level and every threshold's own. A second distinct argument MUST reject the
document, or refuse that provided instrument alone. Each threshold MUST be chosen by the number that
bar's variable draws. The argument is found from all its formats at bind, never from the state in
force. Source: `owner-rulings.md`, 2026-11-30 (Q2, *"2 is 1."*); S9; `michael-council-rulings.md`
M6.

#### Scenario: A custom instrument's thresholds

- **WHEN** a document defines `llm` with the format `$contextPercent $bar(contextPercent)` and a
  threshold at 90 that sets `"format": "$contextPercent|error $bar(contextPercent)"`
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

### Requirement: An instrument takes thresholds and fill only when a format draws a bar

A shipped or custom instrument MUST take `thresholds` and `fill` exactly when one of its formats draws
a bar; a provided instrument takes them as "A provided instrument takes only the options Jefferson
implements" says. A document that writes either for an instrument none of whose formats draws a bar
MUST be refused, with a warning that says the key it wrote needs a bar. Source:
`michael-council-rulings.md` M7.

#### Scenario: Thresholds with no bar

- **WHEN** a document configures `context` with the format `$contextPercent` and a threshold at 90
- **THEN** the document is rejected, the default row renders, and the warning says a threshold needs
  a bar, because no format of that instrument draws one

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

### Requirement: formats belongs to the instrument whose formats name a composed variable

An instrument whose formats name a composed variable MUST take `formats`, keyed by kind; one naming
none MUST refuse it: the document is rejected, or that instrument alone for a provided one or one
naming an extension's variable ("A provider's variable is checked when both are in hand"). Its
formats, top level and thresholds alike, MUST name at most one composed variable; a second is that
same fault. A provided one takes `formats` by its opt-in. Source: `michael-council-rulings.md` M5.

#### Scenario: A custom instrument words its own notice kinds

- **WHEN** a document defines `llm` with the format `$timed(notice, 8)` and its own `formats` for
  each kind
- **THEN** each kind's text is the one `llm` wrote, and `notice`'s own wording is unaffected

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

One rule covers every instrument, shipped, custom or provided, whose formats name `$ext.x`, a
`|name` after it or `$bar(ext.x)`, and, for it, every rule that turns on whether a name is composed:
`formats`' support, its kinds and kind texts, and a second composed variable. The check that depends
on `ext` MUST run once the document and every registration it depends on are in hand, whichever
arrives last. A fault MUST refuse that instrument alone. Source: `michael-council-rulings.md` M11.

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

- **WHEN** a document's own instrument names a bare unknown variable and no provider is involved
- **THEN** the whole document is rejected, as it is today

#### Scenario: Two extensions, in either order

- **WHEN** a document defines `llm` with the format `$a.x $b.y`, and `a` and `b` register after the
  read, in either order
- **THEN** `llm` renders `blank` until the second registers, then renders both values with no warning
  and no restart, and if only `a` registers, the startup warning names `llm` and `b`

#### Scenario: A provided instrument's own variable's form, registered late

- **WHEN** the document configures `taiknr.savings` with the format `$taiknr.saved|short`, and taiknr,
  which declares the form `short` on `saved`, registers after the read
- **THEN** the instrument renders the `short` form, exactly as it does when taiknr registered before
  the read

#### Scenario: A provider's composed variable, in either order

- **WHEN** a document defines `llm` with the format `$taiknr.state` and
  `formats: {"busy": "working $secs"}`, taiknr's `state` is composed with the kind `busy` and the
  value `secs`, and taiknr registers before or after the read
- **THEN** the document is accepted in both orders, and once `state` selects `busy` and `secs` hands
  out `12`, `llm` renders `working 12`

#### Scenario: A second composed variable from a provider

- **WHEN** a document defines `llm` with the format `$notice $taiknr.state`, and taiknr, whose `state`
  is composed, registers before or after the read
- **THEN** in both orders `llm` alone is refused, its rows render `blank`, one warning names `llm` and
  `$taiknr.state`, and the rest of the document renders

#### Scenario: formats over a provider's variable that is not composed

- **WHEN** a document defines `llm` with the format `$taiknr.saved` and a `formats` object, and taiknr
  registers before or after the read
- **THEN** in both orders `llm` alone is refused with the sentence that its formats need a composed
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

## MODIFIED Requirements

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

- **WHEN** the host reports 86,400 of 200,000 tokens and a document defines `llm` with the format
  `$bar(contextPercent)`
- **THEN** the bar fills 43.2% of its columns, because the percentage variable carries 43.2 and not
  the text `43.2%`

### Requirement: The tokens instrument

The extension MUST implement a `tokens` instrument whose formats name the shared `$inputTokens`,
`$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` and `$totalTokens`, summed from the
session's usage-bearing entries, with the default label `Tokens:` and `$totalTokens` as its default
format. `$totalTokens` MUST be the sum of the other four. The sum MUST cover the whole session, not
one branch, and each variable MUST be a compact count.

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
cost, and MUST NOT be summed a second way that could disagree with `tokens`.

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

### Requirement: An instrument's format is plain text and variables

A `format` MUST be plain text: literal characters render verbatim, and `$name` substitutes the value
that variable hands out. It MUST NOT format a number or parse Markdown. `$` starts a variable and `|`
a modifier when a name follows it; `\` yields the character after it, or itself when nothing follows.
Front and back whitespace MUST be trimmed, after control characters collapse to spaces. A bare
`$name` Jefferson does not provide MUST reject the document, naming the instrument and the name.

#### Scenario: Literal text among variables

- **WHEN** `model` is configured with `label: ""`, the format `🧠: $model from $provider` and the
  store holds `anthropic` and `claude-opus-4`
- **THEN** the row renders `🧠: claude-opus-4 from anthropic`

#### Scenario: A number the format does not format

- **WHEN** `tokens` is configured with the format `↑$inputTokens ↓$outputTokens`
- **THEN** each variable renders exactly as the store formatted it, and the format adds no digit,
  group separator or unit of its own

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

- **WHEN** taiknr declares the form `compact` on `$tokensWithheld` and a document defines `llm` with
  the format `$taiknr.tokensWithheld|compact`
- **THEN** the row renders that form, because a form belongs to the variable that declares it

### Requirement: A modifier follows a variable or literal text

A modifier MUST be written `|name` directly after the text it applies to — a variable or literal
text — where a name is a run of letters, digits and underscores and never carries a dot. Modifiers
MUST chain, each applying in the order the format writes them. A modifier on literal text MUST apply
to the run of non-whitespace text immediately before it. A form is a modifier only on the variable
that declares it. The bar's own modifier rejection lives in "$bar names the variable it draws".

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
- **THEN** the value renders bold and underlined, and each modifier applied in the order written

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
- **THEN** the style and string modifier names that parsing, validation and rendering read come from
  one table, and a form's names come from the declaration of the variable that owns it, read by all
  three alike

#### Scenario: A modifier with nothing before it

- **WHEN** `model` is configured with the format `🧠 |dim $model` and the store holds
  `claude-opus-4`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier, because no variable and no non-whitespace text precedes the pipe

#### Scenario: A modifier on the width-taking variable

- **WHEN** an instrument's format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, as “A modifier on a bar” in “$bar names the variable it draws”
  says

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

### Requirement: A threshold compares the bar's own reading

A threshold MUST be chosen by the number the bar draws, from the variable its `$bar(name)` names. It
MUST read the clamped number that "A bar of a value that is no number draws empty" defines, so a
reading the host has not reported, or has no estimate for, counts as 0. Blanking MUST then be judged
against the format of the state in force. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S4, T6; `michael-council-rulings.md` M26.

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

An instrument's one bar variable MUST be read once per sample, and only when its number can change
what renders: a format in force names `$bar(name)`, or an honoured threshold changes a key other than
`fill`. An instrument none of whose formats draws a bar has no bar variable and reads no number, so a
numeric reading that would throw is never called. The defaults and a user's list follow that rule
alike. Source: `bar-thresholds` DEC-8; `michael-council-rulings.md` M6, M8.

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
- **THEN** the registration is refused, and the warning says Jefferson does not implement that option,
  because the notice's visible time is a format's `$timed(...)`

#### Scenario: An option named without a bar

- **WHEN** a registration declares `options: ["thresholds"]` and its declaration's formats draw no bar
- **THEN** the registration is accepted, and the instrument's settings are refused only when the
  document writes `thresholds`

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

### Requirement: The string modifiers are capitalize, upper and lower

A modifier that changes a value's text MUST be one of `capitalize`, `upper` and `lower`. `capitalize`
MUST upper-case the first character and leave the rest as it is; `upper` MUST upper-case the whole
value and `lower` MUST lower-case it. The mutation MUST come from the library the package declares as
a runtime dependency. Source: `michael-council-rulings.md` M9.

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
- **THEN** the declared runtime dependency is the one the string mutations come from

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

### Requirement: A cell takes the width its content needs

By default a row's instrument MUST take the width its content needs, except a `blank` or a
`$bar(name)` instrument, which MUST fill and share the spare columns, the remainder to the earliest.
With none, they go to the last left-aligned non-empty instrument, else the first non-empty one, else
the first, even when empty; an empty instrument MUST otherwise take none. The joint MUST give way
before any content does. Source: `michael-council-rulings.md` M9.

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

## REMOVED Requirements

### Requirement: A notice's text is a format with declared variables

**Reason**: `formats` now belongs to an instrument whose formats name a composed variable, so a
document that gives an instrument a `formats` object while its format names none is rejected
(`michael-council-rulings.md` M5; design D8). The retired requirement's scenario “An empty kind text
under a format that leaves out `$notice`” stated the opposite, that the row renders `Notice: !`,
because it was written when `notice` owned the composed set. The replacement is “A notice kind's
text is a plain format with the notice's own values” in this delta.

**Migration**: Nothing to migrate. A document that configures a kind's text keeps working,
`formats` on an instrument whose formats name a composed variable applies as before, and a document
that writes `formats` on one whose formats name none is now refused with a warning naming the
instrument and the option.

### Requirement: The thinking level takes the color of the input box's thinking rules

**Reason**: The requirement named the `thinking` instrument, but the colour belongs to the
`$thinking` variable, so any instrument whose format names it takes the level's colour
(`michael-council-rulings.md` M22). The replacement is "The thinking level's colour follows the
variable" in this delta.

**Migration**: Nothing to migrate. A document that configures `thinking`'s style keeps working; a
custom instrument's format now takes the level's colour on its `$thinking` segment too.

### Requirement: A shipped declaration that can draw a bar declares the two options

**Reason**: Options now follow the parsed formats. A declaration no longer carries a `bar` member, so
an option cannot be derived from it; a shipped or custom instrument takes `thresholds` and `fill`
exactly when one of its formats draws a bar (`michael-council-rulings.md` M7, M8).

**Migration**: Nothing to migrate. A shipped instrument's declaration keeps its format and its
`fills`; a user's document is unchanged.

### Requirement: The notice's visible time is the `seconds` option

**Reason**: `seconds` leaves the `notice` instrument. A visible time belongs to the piece that shows
and hides on the clock, so it is now the number a format writes in `$timed(name, seconds)`, and any
instrument may show the notice (`owner-rulings.md`, 2026-11-30; `michael-council-rulings.md`, the
ruling on where a notice's visible time is set). One option on one instrument cannot state a time for
every format that names `$notice`.

**Migration**: write the time into the instrument's format — `format: "$timed(notice, 8)"` — in
place of `seconds: 8`, keeping any chain the format wrote after `$notice`: `$notice|accent` becomes
`$timed(notice, 8)|accent`. The shipped default is `$timed(notice, 10)`, so a document that configures
nothing keeps today's ten seconds. A document that keeps `seconds` is refused for an option the
instrument does not declare, and the warning names it.
