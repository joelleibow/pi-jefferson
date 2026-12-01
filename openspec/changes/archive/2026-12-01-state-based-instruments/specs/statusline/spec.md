# Spec Delta

## ADDED Requirements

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

Which value the two formats answer to MUST be a Boolean some format of the instrument names, with or
without a number. Which variables are Booleans is instrument-registration's "A variable named for a
boolean field counts as a Boolean"; a composed variable and every variable Jefferson provides name
none. A format names a flag wherever it names the variable, `$bar(...)` included. Source:
`number-modifiers` R13; `michael-orientation.md` §5 point 4.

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

### Requirement: A flag's Shows line stays the variable's own text

The `Shows` column MUST keep showing the text the variable hands out, never the words a document
writes in `active` or `inactive`, and the tables MUST keep the layout ruled on 2026-11-30. Source:
`number-modifiers` R14; `michael-orientation.md` §5 point 12.

#### Scenario: The recall flag while it is true

- **WHEN** `/jefferson` runs while taiknr reports true and the document's `active` writes `on call`
- **THEN** the `$taiknr.recallRunning` line shows `deciding`, because a format the user wrote changes
  no variable's text

#### Scenario: The tables keep their layout

- **WHEN** `/jefferson` runs after this change
- **THEN** each table is headed by its namespace and its `Variable` and `Shows` columns, with no
  column for the two states
