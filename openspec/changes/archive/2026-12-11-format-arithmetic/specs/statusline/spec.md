# Spec Delta

## REMOVED Requirements

### Requirement: $bar names the variable it draws
**Reason**: `$bar(...)` now draws either a variable or a calculation, and whitespace between tokens inside its parentheses is allowed.
**Migration**: Replaced by "$bar draws a variable or a calculation".

## MODIFIED Requirements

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

## ADDED Requirements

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
