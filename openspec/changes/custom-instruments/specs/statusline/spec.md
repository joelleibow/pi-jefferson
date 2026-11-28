# Spec Delta

<!-- Base: where a requirement below is also modified by `bar-thresholds` (PR #26, approved, lands
     first), this file starts from that change's text, because that is the living requirement when
     this change is read. -->

## ADDED Requirements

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

A variable's name MUST be letters, digits and underscores, optionally followed by one `.` and then a
letter or digit: a dot joins a name only when a letter or digit follows it. A second level MUST
reject the document, and no extension may be named `jefferson`, so `$jefferson.x` MUST be refused as
an unknown variable. Source: `owner-rulings.md`, 2026-11-30; `michael-orientation.md` S2.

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
- **THEN** that instrument is refused, the rows placing it render `blank`, and one warning naming it
  and the namespace arrives once startup has completed

#### Scenario: Two levels

- **WHEN** a format names `$taiknr.a.b`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable, because a variable carries one namespace

#### Scenario: A name under Jefferson's

- **WHEN** a format names `$jefferson.x`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the variable, because no extension may be named `jefferson` and a bare name is the only
  spelling of Jefferson's own

### Requirement: Jefferson's variables are the bare names

Jefferson's own variables MUST be the bare `$provider`, `$model`, `$thinking`, `$contextTokens`,
`$contextWindow`, `$contextPercent`, `$inputTokens`, `$outputTokens`, `$cacheReadTokens`,
`$cacheWriteTokens`, `$totalTokens`, `$cost`, `$sessionName`, `$path`, `$branch`, `$status` and
`$notice`. A name a format wrote before this change that is not one of them MUST be refused as
unknown, because this change keeps no alias. Source: `owner-rulings.md`, 2026-11-30.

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

### Requirement: $bar names the variable it draws

`$bar` MUST write the variable it draws, `$bar(name)`, where `name` is a variable a format may name.
A bare `$bar` MUST reject the document, naming the instrument, as a second width-taking variable
does. The bar MUST draw that variable's number, never the text it hands out, and a variable whose datum
is a number — a count, a percentage, a cost — MUST carry it beside its text. Source:
`owner-rulings.md`, 2026-11-30; S4, T5.

#### Scenario: A bar of a percentage

- **WHEN** `context` is configured with `label: ""` and the format
  `$contextPercent $bar(contextPercent)`, the estimate is 43.2% and the rest of the format takes 6 of
  20 columns
- **THEN** the bar takes the 14 columns left and fills 43.2% of them

#### Scenario: A bare bar

- **WHEN** a document configures `context` with the format `$contextPercent $bar`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `$bar`, because a bar names what it draws

#### Scenario: A bar of a count

- **WHEN** `context` is configured with the format `$bar(contextTokens)` and the host reports 86,400
  tokens
- **THEN** the track draws full, because the number it draws is clamped to 100

#### Scenario: Two bars

- **WHEN** a format names `$bar(contextPercent)` and then `$bar(contextTokens)`
- **THEN** the document is rejected, the default row renders, and the warning names the second

#### Scenario: A modifier on a bar

- **WHEN** a format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

### Requirement: A bar of a value that is no number draws empty

A named variable that is known but carries no number — text alone, `null`, or a value that is not a
finite number — MUST draw an empty track and MUST NOT reject anything. A number below 0 MUST draw
empty and one above 100 full: the number MUST be clamped to 0 to 100 once, and the drawing and the
threshold choice MUST both read the clamped number. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S4, T6.

#### Scenario: A bar of a value that is no number

- **WHEN** a document defines `llm` with the format `$bar(model)` and the store holds `claude-opus-4`
- **THEN** the bar draws its whole track unfilled, the instrument still renders, and no warning is
  drawn, because a known value that is no number is an empty bar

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

### Requirement: A bar's number is what its thresholds watch

An instrument MUST take `thresholds` and `fill` exactly when one of its formats draws a bar — its
top-level format or one of its thresholds' own — and each threshold MUST be chosen by the number
that bar draws. An instrument none of whose formats draws a bar MUST refuse both, rejecting the
document with a warning that says a threshold needs a bar. A provided instrument keeps the opt-in of
`instrument-registration`. Source: `owner-rulings.md`, 2026-11-30 (Q2, *"2 is 1."*); S9.

#### Scenario: A custom instrument's thresholds

- **WHEN** a document defines `llm` with the format `$contextPercent $bar(contextPercent)` and a
  threshold at 90 that sets `"format": "$contextPercent|error $bar(contextPercent)"`
- **THEN** from 90 the percentage renders in the theme's `error` colour, and below it in the state
  above

#### Scenario: Thresholds with no bar

- **WHEN** a document configures `context` with the format `$contextPercent` and a threshold at 90
- **THEN** the document is rejected, the default row renders, and the warning says a threshold needs
  a bar, because no format of that instrument draws one

#### Scenario: A threshold whose own format draws the bar

- **WHEN** `context`'s top-level format is `$contextPercent` and a threshold at 70 gives
  `$contextPercent $bar(contextPercent)`
- **THEN** the document is accepted, and from 70 the instrument fills the row's spare columns

#### Scenario: A bar with no list written

- **WHEN** a document draws `$bar(contextPercent)` and writes no thresholds
- **THEN** the defaults at 70 and 90 colour the fill, because they are the list in force for every
  bar

### Requirement: A document defines a custom instrument

A document's `instruments` block MUST define a custom instrument under a bare name no shipped
instrument has, and that entry MUST write a `format`; an entry writing none MUST reject the document.
A custom instrument is a name, a format and a label like any other, MAY be placed in any row of that
document, and MUST NOT outlive the read that defined it. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S5, T11.

#### Scenario: The card's instrument

- **WHEN** a document carries
  `{"instruments": {"llm": {"label": "", "format": "$model via|dim $provider 🤔 $thinking|capitalize"}}}`
  and a row places `llm`
- **THEN** the row renders `claude-opus-4 via anthropic 🤔 High`, with `via` dim

#### Scenario: A definition with no format

- **WHEN** the `instruments` block carries `{"modle": {"label": ""}}` and no row places it
- **THEN** the document is rejected, the default row renders, and the warning names the entry and its
  missing `format`, because a bare name is a definition or a shipped instrument and neither is a
  label alone

#### Scenario: One definition, two rows

- **WHEN** two rows place `llm` and the document defines it once
- **THEN** both rows render it as configured, because a definition is one instrument

#### Scenario: A definition does not outlive its document

- **WHEN** one read defines `llm` and the next read's document writes a row placing `llm` and no
  definition
- **THEN** that row renders `blank` and one warning names `llm` once startup has completed, because a
  custom instrument belongs to the document that defines it

#### Scenario: A name a shipped instrument has

- **WHEN** the `instruments` block carries `{"model": {"format": "$model"}}`
- **THEN** it configures the shipped `model` instrument and defines nothing, because a shipped name
  cannot collide

#### Scenario: A dotted key

- **WHEN** the `instruments` block carries `{"taiknr.savings": {"format": "$saved"}}`
- **THEN** the document defines no instrument, because a dotted key is an extension's instrument as
  it always was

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

The extension MUST implement a `notice` instrument whose formats name `$notice`, the notice the
store holds — a shared variable any format may name — with the default label `Notice:` and `$notice`
as its default format. Its text MUST stay on one line and MUST NOT depend on the width. The
instrument MUST declare the reading that carries the notice's shown-until instant, and while the
notice is unknown or that instant has passed the instrument MUST render nothing, label included.

#### Scenario: The default notice cell

- **WHEN** a row places `notice`, nothing configures it, and the store holds
  `Cache miss: 125k tokens re-billed`
- **THEN** the row renders `Notice: Cache miss: 125k tokens re-billed`

#### Scenario: No notice to show

- **WHEN** no notice has arrived, or the one the store holds has passed its shown-until instant
- **THEN** the row renders nothing, with no `Notice:` label and no gap, because the timed visual
  hands out nothing and an unknown datum suppresses the label

#### Scenario: The same text at any width

- **WHEN** the instrument hands out its text at width 0 and again at width 200
- **THEN** both are the same text, because a notice's text does not depend on the width

#### Scenario: A cell narrower than the notice

- **WHEN** the notice's text is wider than the row given to it
- **THEN** the row stays one line and clips the text at its end, as it clips any instrument's

#### Scenario: A notice beside a fill cell

- **WHEN** a notice arrives in a row that also holds a `blank` or a bar
- **THEN** the row re-seats at the notice's width, the fill instrument gives up those columns, and it
  takes them back when the timed visual stops showing the notice

#### Scenario: A custom instrument naming the notice

- **WHEN** a document defines `llm` with the format `$notice` and the store holds a notice
- **THEN** that row shows the notice, because `$notice` is a shared variable and not the `notice`
  instrument's own

### Requirement: The thinking level takes the color of the input box's thinking rules

The `$thinking` segment of the `thinking` instrument MUST be colored with the color pi gives the
thinking rules on the input box for that level, one per level pi reports, resolved against the theme
current at render time. On that segment the color MUST replace a configured `fg`, unless the format
names a colour for `$thinking`, and a configured `bg` and the boolean attributes MUST remain. Nothing
cached from an earlier level or theme MAY survive a change of either.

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
that variable hands out. `$` starts a variable and `|` a modifier when a name follows it; `\` yields
the character after it, or itself when nothing follows. Front and back whitespace MUST be trimmed,
after control characters collapse to spaces. A bare `$name` Jefferson does not provide MUST reject
the document, naming the instrument and the name.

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

- **WHEN** a format carries `$idle\m` and the notice's idle is six minutes
- **THEN** the row renders `6m` with no space between them, because `\` escapes the `m` and the name
  `$idlem` is not what the format asks for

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
to the run of non-whitespace text immediately before it. `$bar` MUST NOT carry a modifier. A form is
a modifier only on the variable that declares it.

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

#### Scenario: A modifier on the width-taking variable

- **WHEN** an instrument's format writes a modifier directly after `$bar(contextPercent)`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier

#### Scenario: A modifier with nothing before it

- **WHEN** `model` is configured with the format `🧠 |dim $model` and the store holds
  `claude-opus-4`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and the modifier, because no variable and no non-whitespace text precedes the pipe

### Requirement: $bar takes the width the rest of the format leaves

A format MAY place `$bar(name)`. It MUST take the columns the rest of the format leaves, MUST shrink
to nothing when nothing is left, and a format MUST carry at most one width-taking variable — a
second MUST reject the document, naming it. The bar MUST be drawn from block characters in theme
colours, and a bar whose variable carries no number MUST draw its whole track unfilled in `dim`.
Source: `owner-rulings.md`, 2026-11-25.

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

- **WHEN** a format names two width-taking variables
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

An instrument MUST resolve only the variables its format names: a variable the format leaves out
MUST NOT be resolved and MUST have no effect. A named variable that is unknown MUST render the
instrument as nothing, label included, so a format that names no variable is never blanked; a bar
whose variable is known and carries no number draws empty instead. Jefferson's own instruments, a
document's own and provided ones MUST follow the same rule.

#### Scenario: A variable the format leaves out

- **WHEN** taiknr provides `$saved` and `$stubs`, the format is `$saved`, `saved` is reported and
  `stubs` is not
- **THEN** the instrument renders its label and the saved value, and `$stubs` is never resolved

#### Scenario: A named variable that is unknown

- **WHEN** `model`'s default format binds and the store reads the provider as unknown
- **THEN** the row renders nothing, label included

#### Scenario: A format that names no variable

- **WHEN** `thinking` is configured with the label `🤔` and the format `""`, and the level is unknown
- **THEN** the row renders `🤔`

#### Scenario: A composed variable the format leaves out

- **WHEN** taiknr provides `$saved` and a composed `$state`, the format is `$saved`, `saved` is
  reported, and the composed set's `select` has no answer
- **THEN** the instrument renders the saved value, because a composed variable with nothing to
  compose blanks only a format that names it

#### Scenario: A named bar with no usage

- **WHEN** a format names `$bar(contextPercent)` and the host reports no context usage
- **THEN** the row renders nothing, label included, because the variable the bar draws is unknown

#### Scenario: A known variable that carries no number

- **WHEN** a format names `$bar(model)` and the store holds `claude-opus-4`
- **THEN** the row renders the instrument, with an empty track where the bar is, because the variable
  is known

### Requirement: A threshold compares the bar's own reading

A threshold MUST be chosen by the number the bar draws, from the variable its `$bar(name)` names,
clamped to 0 to 100 once: a reading the host has not reported, or has no estimate for, MUST count as
0, and so MUST a number below 0. A value above 100 MUST count as 100. Blanking MUST then be judged
against the format of the state in force. Source: `owner-rulings.md`, 2026-11-30;
`michael-orientation.md` S4, T6.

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

A row's entries are in cell order. The `instrument` of an entry MUST name the instrument its row
renders, as the document configures that name or with its declared defaults, and the extension MUST
NOT take an instrument from any other source. A name the document neither defines nor an instrument
has registered MUST render `blank` and MUST get its warning only after startup completes, because an
instrument may still register; the warning MUST name it. The row's other entries MUST render theirs.

#### Scenario: A row that names its instruments

- **WHEN** a declared row's list holds entry objects
- **THEN** each renders the instrument its entry names, in the order given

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

- **WHEN** the document configures an instrument once and two entries in two rows name it
- **THEN** both render it as configured, because a row takes its instrument's configuration from the
  instrument's name and not from the entry that names it

#### Scenario: A name that registers during the session

- **WHEN** an entry names an instrument no extension has registered when the footer is installed, and
  an extension registers it before the session ends
- **THEN** that entry renders the instrument from the next render on with the instrument's own width
  behaviour, the registration requests the one repaint that shows it, and no restart is needed

#### Scenario: A name the document defines

- **WHEN** a declared row's entry names `llm` and the document defines it
- **THEN** that entry renders the definition and no warning names it, because the document provides
  that name

### Requirement: A notice's text is a format with declared variables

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

#### Scenario: An empty kind text under a format that leaves out `$notice`

- **WHEN** the document sets `formats.miss: ""`, the instrument's format is `!`, and the store holds
  a miss
- **THEN** the row renders `Notice: !`, because a variable the format does not name has no effect

#### Scenario: A value is not the shared name

- **WHEN** the document's kind text names `$cost` and the session's total cost differs from the
  notice's
- **THEN** the kind's text shows the notice's cost, because a kind's values are its own and are not
  the shared set's
