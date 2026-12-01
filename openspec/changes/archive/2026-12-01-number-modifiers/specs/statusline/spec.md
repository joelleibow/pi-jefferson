# Spec Delta

## MODIFIED Requirements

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


### Requirement: An instrument's format is plain text and variables

A `format` MUST be plain text: literal text renders verbatim and `$name` substitutes its value. It
MUST NOT parse Markdown, and formats no number except by a number modifier. `$` begins a variable and
`|` a modifier when a name follows; `\` yields the next character, or itself when none follows.
Whitespace at both ends MUST be trimmed, after control characters become spaces. A bare `$name`
Jefferson does not provide MUST reject the document, naming the instrument and the name.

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

### Requirement: A modifier follows a variable or literal text

A modifier MUST be written `|name` directly after the text it applies to — a variable or literal
text — where a name is a run of letters, digits and underscores and never carries a dot. Modifiers
MUST chain. A modifier on literal text MUST apply to the run of non-whitespace text immediately
before it. A form is a modifier only on the variable that declares it. The bar's own modifier
rejection lives in "$bar names the variable it draws".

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
- **THEN** the document is rejected, as “A modifier on a bar” in “$bar names the variable it draws”
  says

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

## ADDED Requirements

### Requirement: A number modifier formats the number a variable hands out

A number modifier MUST format the number the variable before it carries, never the text that variable
hands out, and MUST NOT parse a number out of text. It MUST format exactly the names the number column
of “Nine of Jefferson's variables carry a number” marks, beside an extension's variable whose
declaration gives it a number. Source: `owner-rulings.md`, R1, R2, R7.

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

Whether a variable is known MUST come from its text alone: a number a variable carries MUST NOT render
where that text is unknown, and a number modifier MUST add no new way for an instrument to go blank.
Source: ADR 0020; ADR 0024.

#### Scenario: A known number beside an unknown text

- **WHEN** taiknr's variable `x` answers no text and the number 5, and a document configures an
  instrument with the format `$taiknr.x|group`
- **THEN** the row renders nothing, label included

#### Scenario: An unknown level

- **WHEN** `thinking` is configured with `label: ""` and the format `$thinking|group`, and the level
  is unknown
- **THEN** the row renders nothing

### Requirement: A Boolean is not a number

A Boolean MUST be no number to a number modifier: its text MUST render, its 1 or 0 MUST NOT be
formatted, and a bar MUST still draw that number. Source: `owner-rulings.md`, R4, R13; "A variable
named for a boolean field counts as a Boolean" says which values are Booleans.

#### Scenario: A flag

- **WHEN** `model` is configured with `label: ""` and the format `$taiknr.recallRunning|round`, and
  taiknr's recall flag reads true, whose text is `deciding` and whose numeric reading is 1
- **THEN** the row renders `deciding`, not `1`

#### Scenario: A bar of a flag

- **WHEN** an instrument's format draws `$bar(taiknr.recallRunning)`
- **THEN** the bar draws the number it draws today, because this change leaves the bar and the
  thresholds alone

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
