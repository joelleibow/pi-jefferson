# Spec Delta

<!-- Part 2 of two. **This change assumes `shared-variables` (part 1)**, which merges first. Five blocks
     below are written over part 1's text and are re-diffed against part 1's archived spec text once it
     lands:
       - A variable is shared, and any instrument may name it
       - The notice instrument
       - Only a variable the format names can blank an instrument
       - extension-source-layout's The bar has its own file
       - extension-source-layout's Imports between the homes run one way
     The others are written over the living text, which part 1 leaves alone. -->

## ADDED Requirements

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

`/jefferson` MUST list every variable a format may name and the text each shows now, as plain text,
whatever argument follows. Jefferson's own come first under a `Jefferson` title, then the wording
that says how to write an extension's, then one table per extension, headed `$<name>`, in
registration order. Each table MUST head its columns `Variable` and `Shows`, an unknown value MUST
show as nothing, and no footer MUST answer that none is installed. Source: `owner-rulings.md`,
2026-11-30.

#### Scenario: Jefferson's table alone

- **WHEN** `/jefferson` runs and no extension has registered a variable
- **THEN** Jefferson's own table is the whole report — a `Jefferson` title, a `Variable` and `Shows`
  header, and one line per variable — with no wording for extensions' variables and no second title

#### Scenario: An extension's table

- **WHEN** taiknr has registered `contextTokens`, reporting `125000`, and `/jefferson` runs
- **THEN** the wording for extensions' variables follows Jefferson's table, and taiknr's own table
  comes after it, headed `$taiknr`, its header row over a line reading `$taiknr.contextTokens` with
  `125000` beside it

#### Scenario: The Shows column

- **WHEN** `/jefferson` runs while the model is `claude-opus-4` and no notice is held
- **THEN** the line for `$model` shows `claude-opus-4`, and the line for `$notice` shows nothing at
  all, rather than a placeholder

## MODIFIED Requirements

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

## REMOVED Requirements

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

### Requirement: `$notice` is shown only by the notice instrument

**Reason**: part 1 refused `$notice` in any instrument but `notice`, because without a timed piece a
shared `$notice` in another instrument is either silently always-unknown or shows past its time.
`$timed(name, seconds)` lifts both: any instrument may show the notice and hide only that piece, so the
refusal is retired (`owner-rulings.md`, 2026-11-30, the timed visual; M3). The replacements are "$timed
names the variable it shows and for how long", "A hidden piece takes nothing with it" and the notice
instrument's own block in this delta.

**Migration**: Nothing to migrate. A document that never named `$notice` outside `notice` is unchanged,
and one that part 1 refused is accepted once this part lands.
