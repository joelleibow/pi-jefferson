# instrument-registration Specification

## Purpose
An extension that provides instruments — a provider — registers them with Jefferson through a
published contract, declares the fields Jefferson keeps for it, and reports their values. What a
provider must do is the contract's promise to authors, carried by the contract's types and the
extension-author guide; Jefferson's own tests pin what Jefferson does.

## Requirements

### Requirement: An extension registers its instruments over the pi event bus

An extension MUST register the instruments it provides by sending one message on
`jefferson:registration`, whose shape the contract at `pi-jefferson/instruments` states. The message MUST name the providing
extension and give each instrument it provides with its declaration. A name an earlier registration
took MUST keep its instrument, and a later claim MUST be refused. Jefferson MUST register its own
instruments by that same message, and MUST send no third message.

#### Scenario: An instrument a row names

- **WHEN** an extension sends the registration message from its `session_start` handler and a row's
  entry names one of its instruments
- **THEN** that entry renders the extension's instrument, and the row's other entries render theirs

#### Scenario: One message, several instruments

- **WHEN** one registration names two instruments
- **THEN** a row can name and render both, because an extension may provide one instrument or several

#### Scenario: A name already taken

- **WHEN** a second registration claims a name an earlier registration took
- **THEN** the earlier instrument keeps rendering, and the later claim is refused

#### Scenario: Jefferson's own instruments

- **WHEN** a document names a shipped instrument
- **THEN** it renders, because the extension registered it by the same message

### Requirement: A registration carries one declaration per instrument

A registration MUST carry the extension, its fields, and its variables — once for the extension,
each carrying the text it hands out, with, where given, its forms and numeric reading, or a composed
set, and, where given, its colour. It MUST carry one declaration per instrument: the name, the
default format, and optionally a default label, `fills` and its options. A declaration MUST carry no
variables. Source: `owner-rulings.md`, 2026-11-30; S1; `michael-council-rulings.md` M13, M14, M16.

#### Scenario: A format naming a registered variable

- **WHEN** a provider registers the variable `saved` and a user writes `$taiknr.saved` in an
  instrument's format
- **THEN** the row renders the text that variable's resolver returns

#### Scenario: A change made after registering

- **WHEN** a provider mutates its variables or a declaration after the registration is accepted
- **THEN** what Jefferson renders, and what it checks, stay as registered

#### Scenario: A provided bar, form, colour and composed format

- **WHEN** a provider declares a numeric reading, a form, a foreground colour and a composed format
  on its variables
- **THEN** each renders as it does for one of Jefferson's own variables

#### Scenario: A declaration that carries variables

- **WHEN** a registration's instrument declaration carries variables of its own
- **THEN** the registration is refused, one warning names the instrument and the member, and no row
  renders it, because variables are the extension's and are declared once

#### Scenario: A second registration that carries variables

- **WHEN** an extension registers once with variables and later registers again carrying `variables`
- **THEN** the later registration is refused whole with one warning naming the extension, and the
  first registration's variables and instruments keep rendering

#### Scenario: Variables after a first registration without them

- **WHEN** an extension first registers an instrument with no `variables`, then registers again carrying
  `variables`
- **THEN** the later registration is refused whole, with one warning that the extension's variables
  come only with its first registration

#### Scenario: Variables in a new session

- **WHEN** a session shuts down, the next starts, and taiknr registers again carrying `variables`
- **THEN** the registration is accepted, and `$model` and `$taiknr.saved` both render, because an
  extension's variables are fixed per session and Jefferson's outlive every session

#### Scenario: A variable with both text and composed

- **WHEN** a registration declares a variable carrying both `text` and `composed`
- **THEN** the registration is refused with one warning naming the extension, the variable and that it
  must carry exactly one of them

#### Scenario: A composed variable with forms or a number

- **WHEN** a registration declares a variable carrying `composed` and `forms`, or `composed` and
  `number`
- **THEN** the registration is refused with one warning naming the extension, the variable and that a
  composed variable carries no forms or number

#### Scenario: A later registration without variables

- **WHEN** an extension registers once and later registers an instrument without `variables`
- **THEN** the later instrument is accepted under today's rules, and its default format may name the
  earlier variables

#### Scenario: A variable name a format cannot spell

- **WHEN** a registration declares a variable named `tokens.withheld` or `tokens-withheld`
- **THEN** the registration is refused with one warning naming the extension and the name

#### Scenario: A form name a format cannot spell

- **WHEN** a registration declares a form named `tokens.withheld`
- **THEN** the registration is refused with one warning naming the extension and the name

#### Scenario: A provided declaration's members

- **WHEN** a provided declaration carries a name, a default format, a default label, `fills` and its
  options
- **THEN** all five are accepted, and a row placing the instrument renders its default label and its
  `fills`

#### Scenario: A composed kind text that does not parse

- **WHEN** a registration declares a composed variable whose `values` holds `secs` and whose kind
  text for `busy` is `$nosecs left`
- **THEN** the registration is refused with one warning naming the extension, the variable and the kind

#### Scenario: A member Jefferson cannot use

- **WHEN** a variable's numeric reading is not a function, or an instrument's default format is not a
  string
- **THEN** the registration is refused, and the warning names the instrument or the variable and the
  member

#### Scenario: An option Jefferson does not implement

- **WHEN** a declaration carries `seconds`
- **THEN** the registration is refused, and the warning names the instrument and the option

#### Scenario: formats without a composed variable

- **WHEN** a declaration's `options` name `formats` and no format of its names a composed variable
- **THEN** the registration is accepted, because the option follows the parsed formats

#### Scenario: A default format that writes its own variable bare

- **WHEN** a provider named `taiknr` declares the variable `tokensWithheld` and its instrument's
  default format is `$tokensWithheld`
- **THEN** the registration is refused, and the warning names the instrument and the variable,
  because a bare name is Jefferson's and a provider spells its own `$taiknr.tokensWithheld`

#### Scenario: A default format naming another extension's variable

- **WHEN** taiknr's instrument's default format is `$other.x`
- **THEN** the registration is refused, and the warning names the instrument and `$other.x`, whether
  or not `other` has registered

### Requirement: A registration declares the fields Jefferson keeps

Fields belong to the extension: every instrument it registers reads them, and two providers' fields
of one name are separate. A field's declaration MUST name it and its type — string, finite number or
boolean — and one field name MUST have one type. Jefferson MUST own the store and a provider MUST
report rather than write it. A field is the input; a variable is the name a format writes, so one
field MAY feed several variables and a variable need not be a field.

#### Scenario: A boolean field

- **WHEN** a provider declares the boolean field `working` and a variable whose resolver returns
  `idle` for `false`, and then reports `false`
- **THEN** the row renders `idle`, and before that report it renders as unknown

#### Scenario: One field with two types

- **WHEN** a later registration from one extension declares a field with a type other than the one an
  earlier registration gave it
- **THEN** the registration is refused, nothing a row renders changes, the fault is reported, and the
  earlier field and instruments keep rendering

#### Scenario: Two providers, one field name

- **WHEN** two providers each declare a field named `saved`
- **THEN** each provider's variables read their own field, and neither reads the other's

#### Scenario: A field's value is not a variable's text

- **WHEN** a provider declares the boolean field `deciding` and a variable that renders `idle` or
  `deciding 3` from it
- **THEN** a format naming that variable shows `deciding 3`, because the field carries the value and
  the variable carries the text

#### Scenario: One field, two variables

- **WHEN** a provider declares one field and two variables reading it
- **THEN** both variables render, each its own text, because a variable is not a field

### Requirement: A provider reports a value for a declared field

After registering, a provider MUST report a value by sending one message on `jefferson:update` that
names the extension, the field and the value; the words are declare and report, never push. Jefferson MUST refuse a report
naming an undeclared field, sent by an extension with no registration, or carrying a value of another
type, NaN and ±Infinity included, and MUST keep the latest value for each field. A report MUST be
visible from the next render.

#### Scenario: A report reaches the row

- **WHEN** a provider reports `saved` as `$4.10` while a row shows that instrument
- **THEN** the entry renders `$4.10` from the next render on, with no other host activity

#### Scenario: Two reports before one render

- **WHEN** a provider reports `saved` and then `omitted` before the next render
- **THEN** that render shows both values

#### Scenario: A report for a field nobody declared

- **WHEN** a provider reports a field its registration did not declare
- **THEN** nothing a row renders changes, and the fault is reported once

### Requirement: A provided instrument's name is namespaced to its extension

Jefferson MUST register a provided instrument as `<extension>.<name>`; the name MAY be any string, and
an extension a format cannot spell (letters, digits and underscores) MUST be refused with one warning.
Every name under `jefferson.` MUST be Jefferson's alone: a registration whose names would fall under
it MUST be refused and reported, the published types MUST fail a provider's type check for it, and
Jefferson MUST accept its own names only from the registration it emitted itself.

#### Scenario: A provided name in a row

- **WHEN** taiknr provides `savings` and a row's entry names `taiknr.savings`
- **THEN** that entry renders taiknr's instrument

#### Scenario: A name of any shape

- **WHEN** an extension named `taiknr` provides `savings.total` and a row's entry names
  `taiknr.savings.total`
- **THEN** that entry renders the instrument, because an instrument's own name may be any string

#### Scenario: An extension name a format cannot spell

- **WHEN** an extension named `Taiknr Pro` or `taiknr-pro` registers an instrument
- **THEN** the registration is refused, one warning names the extension and says its name cannot be
  written as a namespace, and a row naming its instruments renders `blank`

#### Scenario: A name under Jefferson's

- **WHEN** an extension registers as `jefferson` or as `jefferson.custom`
- **THEN** Jefferson refuses that registration and reports it, none of its names registers, and
  Jefferson's own instruments render as before

#### Scenario: A name that only looks like Jefferson's

- **WHEN** an extension named `jeffersonfan` registers `jeffersonfan.stats`
- **THEN** the instrument registers, because `jeffersonfan.stats` is not under `jefferson.`

#### Scenario: A later set of names

- **WHEN** a later version registers `jefferson.custom.mine`
- **THEN** the name is free, because no provider could take it

#### Scenario: A provider's type check

- **WHEN** a provider types its registration with the published contract and names the extension
  `jefferson.custom`
- **THEN** its `tsc` fails before it runs

#### Scenario: An unspellable name in a provider's type check

- **WHEN** a provider types its registration with the published contract and names the extension
  `sample-provider`
- **THEN** its `tsc` fails before it runs, and a name typed as a plain `string` compiles and is refused
  at registration instead

### Requirement: A provider's resolver reads only its own declared fields

A resolver a provider supplies MUST receive only that provider's declared fields, each as its declared
type with `false` distinct from unknown, and MUST return the text. It MUST NOT read Jefferson's own
data, and Jefferson's own resolvers MUST read what they read today. Widening what a provider's
resolver sees MUST be additive.

#### Scenario: What a provider's resolver receives

- **WHEN** a provider's resolver runs during a render
- **THEN** the readings it receives hold that provider's declared fields and no other datum

#### Scenario: A field the provider did not declare

- **WHEN** a provider's resolver asks for a datum its registration did not declare
- **THEN** it reads unknown, and the entry renders as it does for any unknown datum

#### Scenario: A field nobody has reported

- **WHEN** a variable a provided instrument's format names resolves to nothing because no value was
  reported
- **THEN** the entry renders nothing, label included, and no fault is reported

### Requirement: Provider code costs one entry and no more

A provider's function that throws or returns a value outside its declared type MUST cost only that
entry: a resolver or a form blanks it, label included; a select composes nothing; a composed value
renders nothing in its place; a colour falls back to the entry's style; a numeric reading does what "A
provided numeric reading that throws draws 0" says. Its geometry, the row and every other row MUST
render, and pi MUST keep running. Source: `archive/2026-11-29-shared-variables/council.md` M1.

#### Scenario: A resolver that throws

- **WHEN** a provider's resolver throws and the host renders the footer
- **THEN** that entry renders nothing, the rest of the row renders as configured, and the footer keeps
  one line per row

#### Scenario: A resolver that returns a promise

- **WHEN** a provider's resolver returns a promise, rejected or not, instead of text
- **THEN** that entry renders nothing, and pi keeps running

#### Scenario: A resolver that returns a number

- **WHEN** a provider's resolver returns a number where its variable says text
- **THEN** only that entry loses its text, and no row fails

#### Scenario: A resolver that returns nothing

- **WHEN** a provider's resolver returns `undefined`, as a declaration's own type allows
- **THEN** that variable reads as unknown, and no fault is reported

#### Scenario: A bar that returns text

- **WHEN** a provider's numeric reading is `"50"` or a non-finite number
- **THEN** the entry draws an empty track, its label and text render, and the fault is reported once

#### Scenario: A numeric reading that throws under a drawn bar

- **WHEN** a provider's numeric reading throws and the format of the state in force draws that bar
- **THEN** the entry renders its text and label, the bar draws an empty track, and the fault is
  reported once

#### Scenario: A numeric reading that throws under a state without the bar

- **WHEN** a provider's numeric reading throws and the format of the state in force does not draw that
  bar
- **THEN** the entry renders its text and label, and the fault is reported once

#### Scenario: A numeric reading that returns null

- **WHEN** a provider's numeric reading returns `null` or `undefined` and its variable's text is known
- **THEN** the bar draws 0 and no fault is recorded

#### Scenario: A colour the theme does not have

- **WHEN** a provider's colour resolver names a token the theme does not have
- **THEN** the variable renders in the entry's style, and the fault is reported once

#### Scenario: A bar below zero

- **WHEN** a provider's numeric reading is a negative number
- **THEN** the track draws unfilled, and no fault is reported

### Requirement: A provider's fault is reported once per session

Every provider fault MUST be a warning on the path configuration warnings take, naming the claimed
extension, the instrument, field or variable, and the fault: a refused registration, a refused report,
a refused setting, and a resolver fault. Each MUST fire once per scope and fault kind per session.
None MUST be raised inside a render: one found there is queued and delivered after it, and one found
before startup completes joins the batch that follows the unknown-name warnings.

#### Scenario: A resolver that always throws

- **WHEN** taiknr's variable `saved` throws on every render of a session, and a placed instrument names
  `$taiknr.saved`
- **THEN** exactly one warning names taiknr's variable `saved` and the fault, and no warning names the
  instrument

#### Scenario: A fault found before startup completes

- **WHEN** a provider's registration is refused before startup completes
- **THEN** its warning comes after the unknown-name warnings, in the order the fault arrived

### Requirement: A registration is heard in its session

Jefferson MUST hold a registration and a report from the moment its own factory runs, so one that
arrives before its `session_start` is heard, and MUST keep its own registrations for the factory's
life. It MUST accept a provider's registration again after a session shuts down, rather than refuse it
as a second claim. A registration sent from a provider's `session_start` handler MUST be in hand
before Jefferson warns about unknown names.

#### Scenario: A provider whose handler runs first

- **WHEN** a provider's `session_start` handler runs before Jefferson's
- **THEN** Jefferson registers it in that session, and no warning calls its name unknown

#### Scenario: A registration from a factory

- **WHEN** a provider registers from its extension factory, before any session starts
- **THEN** the registration is heard only if Jefferson's own factory ran first, so the guide directs
  providers to their `session_start` handler

#### Scenario: Registering again after a shutdown

- **WHEN** a provider registers in the session after a shutdown
- **THEN** the registration is accepted, not refused as a second claim

### Requirement: Jefferson reads both messages tolerantly

Jefferson MUST read a registration carrying a key it never knew, and ignore it. A message missing
required content, or carrying it with the wrong type, MUST be refused and MUST change nothing a row
renders. A member this change moves off the declaration — `variables`, `variableForms`, `variableFg`,
`composed`, `bar` — MUST be refused with one warning naming the instrument and the member, never
ignored. Source: `michael-council-rulings.md` M15.

#### Scenario: A key this Jefferson does not know

- **WHEN** a registration carries a key Jefferson has never read
- **THEN** the key is ignored and the registration is accepted

#### Scenario: A message missing what it must carry

- **WHEN** a registration omits a member Jefferson requires
- **THEN** the registration is refused, and the warning names the member

#### Scenario: A retired member

- **WHEN** a registration's declaration carries `variables`, `variableForms`, `variableFg`, `composed`
  or `bar`
- **THEN** the registration is refused with one warning naming the instrument and the member

#### Scenario: A retired member in a later registration

- **WHEN** a later registration carries a retired member
- **THEN** that registration is refused whole, and the earlier registration keeps rendering

#### Scenario: A registration in the old shape

- **WHEN** a registration's declarations carry `variables`, one of them carries `bar`, and its default
  format writes a bare `$contextInTurn` and `$bar`, as taiknr's does today
- **THEN** the registration is refused with one warning naming the first declaration and `variables`,
  and not its default format, because a retired member is checked before the format

### Requirement: A provider's default format is checked against the theme

A provider's default format MUST be checked as any format is, and a foreground colour it names MUST
register and render as a document's would. A default refused today for any reason other than a
foreground colour or a calculation MUST be refused still, in either registration order. A bare name
MUST be Jefferson's, so a provider spells its own with its namespace. Source: `owner-rulings.md` R6;
`archive/2026-11-16-extensions-provide-instruments/owner-rulings.md`.

#### Scenario: A default format naming a colour

- **WHEN** a provider's default format carries `$taiknr.saved|toolDiffAdded`
- **THEN** the instrument registers, and its text renders in that colour as a document's own format
  would, whether the provider's handler runs before or after Jefferson's, and when a row places the
  instrument and the `instruments` block does not configure it

#### Scenario: A default format naming a name the theme does not have

- **WHEN** a provider's default format carries `$taiknr.saved|notacolour`
- **THEN** the registration is refused as it is today, with its sibling instruments, its fields and its
  later reports, one warning names the instrument and `|notacolour`, the outcome is the same in both
  load orders and with no configuration file, and a row that names the instrument renders it as an
  unknown name, as it does for any refused registration today

#### Scenario: A default format that is not a format

- **WHEN** a provider's default format names a variable of its own extension that the registration does
  not declare, or writes a modifier where none may go
- **THEN** the refusal stands as it does today, and the warning names the instrument

#### Scenario: A default format naming its own variable bare

- **WHEN** a provider's default format carries `$saved`
- **THEN** the registration is refused, because a bare name is Jefferson's

#### Scenario: A default format naming a calculation

- **WHEN** a provider's default format carries `$taiknr.saved $calc(taiknr.saved * 2)` and taiknr
  registers before or after Jefferson's `session_start`
- **THEN** the registration is accepted in both orders, and the instrument renders its text beside the
  calculated number, because anything a Jefferson instrument can write a provider may write

### Requirement: A held message is judged as it was posted

Jefferson MUST judge a message it holds as it was posted: a change the provider makes afterwards to
an object it posted MUST reach nothing Jefferson checks or renders.

#### Scenario: A change made while a message waits

- **WHEN** a provider posts a registration and a report before Jefferson's `session_start`, then changes
  the objects it posted before that session starts
- **THEN** Jefferson checks and renders what was posted, as it does when the provider posts after
  Jefferson's `session_start`

### Requirement: A state is chosen inside a provided instrument's boundary

A throw that escapes a provided instrument's adapter while its state is chosen MUST cost only that
entry: the instrument renders nothing in the top-level settings' geometry, one fault is reported, and
the row, every other row and pi MUST keep rendering. Which instruments the boundary covers lives in
"The boundary follows the variable". Source: `michael-council-rulings.md` M1, M30.

#### Scenario: A throw that escapes while the state is chosen

- **WHEN** a provided numeric reading's result has a `then` getter that throws, under thresholds
- **THEN** every placement of that instrument renders nothing for that sample, takes the top-level
  settings' geometry, one fault is reported, and the next sample tries again

### Requirement: The boundary follows the variable

Jefferson MUST wrap any instrument whose format names a provider's variable, whoever registered it,
and the next render MUST try again. Source: `michael-council-rulings.md` M1, M30.

#### Scenario: Another instrument naming a provider's variable

- **WHEN** `model` is configured with the format `$taiknr.saved`, taiknr's resolver throws, and a row
  places `model` beside a row placing `path`
- **THEN** `model` renders nothing, the row placing `path` renders, and pi keeps running, because the
  boundary follows the variable and not who registered the instrument

#### Scenario: A then getter that throws in a shipped instrument

- **WHEN** `thinking` is configured with `$thinking $taiknr.saved`, and taiknr's resolver returns an
  object whose `then` getter throws
- **THEN** `thinking` renders nothing, every other row renders, one fault naming taiknr is reported,
  and pi keeps running

#### Scenario: Two instruments and one escaping variable

- **WHEN** `thinking` is configured with `$thinking $taiknr.saved`, `model` with `$taiknr.saved`, and
  taiknr's resolver returns an object whose `then` getter throws
- **THEN** both render nothing, every other row renders, and one warning reads `an instrument naming
  taiknr's variables failed to render`

### Requirement: A provider variable's fault is reported for the variable

A provider variable's fault — a throw, a wrong type, a promise or a bad colour, from its text, a form,
its colour, its number, its select or a composed value — MUST be one warning per session for each
extension, variable and fault kind, naming the extension and the variable however many instruments
name it, and no warning MUST name those instruments. Source: `michael-council-rulings.md` M12;
design D13.

#### Scenario: Two instruments and one throwing variable

- **WHEN** `thinking` is configured with `$thinking $taiknr.saved`, `model` with the format
  `$taiknr.saved`, and taiknr's variable `saved` throws on every render
- **THEN** both render nothing, every other row renders, and exactly one warning reads
  `taiknr's variable saved threw`

#### Scenario: Two instruments and one throwing select

- **WHEN** taiknr's composed variable `state` has a `select` that throws on every render, `thinking`
  is configured with `$thinking $taiknr.state`, and `model` with the format `$taiknr.state`
- **THEN** both render nothing, every other row renders, and exactly one warning reads
  `taiknr's variable state's select threw`, naming no instrument

### Requirement: A variable named for a boolean field counts as a Boolean

A variable whose name is one of its extension's fields declared boolean MUST count as a Boolean, and
its numeric reading MUST be no number a number modifier formats; statusline's "A Boolean is not a
number" says what that leaves. The answer MUST follow the fields the extension holds when the
instrument renders, so a field a later registration declares MUST apply from the next render. No
provider MUST change for it. Source: `owner-rulings.md`, R13.

#### Scenario: The recall flag

- **WHEN** taiknr declares the boolean field `recallRunning` and a variable of that name whose text is
  `deciding` and whose numeric reading is 1
- **THEN** the variable counts as a Boolean, and statusline's “A flag” says what a number modifier
  after it renders, taiknr having changed nothing

#### Scenario: A declared number is no Boolean

- **WHEN** taiknr declares the number field `pendingArchive`, declares a variable of that name reading
  it, and reports `1200`, and a document writes `|group` after that variable
- **THEN** the row renders `1,200`, because only a field declared boolean makes a variable a Boolean

#### Scenario: A variable that is no field

- **WHEN** a registration declares a variable that is no field of the extension, gives it a numeric
  reading of 1200, and a document writes `|group` after it
- **THEN** the row renders `1,200`, because a variable need not be a field and a name is a Boolean only
  where a declared boolean field has it

#### Scenario: A boolean field a later registration declares

- **WHEN** an extension's first registration declares the variable `archiving` with the number 1200,
  its second registration declares the boolean field `archiving`, and a document writes `|group` after
  that variable
- **THEN** the row renders the variable's text from the next render on, because the answer follows the
  fields the extension holds when the instrument renders

### Requirement: A variable declaration may carry a group and a meaning

A provider's variable declaration MAY carry `group`, the heading it is listed under, and `meaning`,
one line saying what it shows. Both MUST be optional strings, and a composed variable MAY carry them
too. Source: `owner-rulings.md` R8; part 1 rulings; `reference-look` R2; `reference-overlay`,
"Each tab is one table with one column header".

#### Scenario: A declared group and meaning

- **WHEN** taiknr declares the variable `saved` with the group `Savings` and the meaning `what this
  session has saved so far`
- **THEN** taiknr's tab lists `$taiknr.saved` under a `Savings` heading, with that meaning in its
  `meaning` column

#### Scenario: A composed variable carrying them

- **WHEN** a provider declares a composed variable carrying a group and a meaning
- **THEN** its tab shows the heading and the meaning, because a composed variable takes both keys

#### Scenario: A meaning that is not a string

- **WHEN** a declaration carries `meaning: 42`
- **THEN** the registration is refused as "Jefferson reads both messages tolerantly" refuses any
  member of the wrong type: one warning names the extension, the variable and the member, and none of
  that registration's instruments renders

### Requirement: A provided numeric reading that throws draws 0

A provided numeric reading that throws MUST count as no number: the bar draws 0, the state is chosen
at 0, and the instrument keeps its text and label. A reading that returns no finite number draws 0
too. The fault MUST be reported once per session, and a returned `null` or `undefined` beside a known
text records none. Source: `owner-rulings.md` R6;
`archive/2026-11-29-shared-variables/owner-rulings.md`, 2026-11-30; `michael-orientation.md` S8.

#### Scenario: A throwing bar counts as 0

- **WHEN** a provided numeric reading throws, the top-level format draws `$bar(taiknr.pct)`, the
  settings carry thresholds at 0 and 50, and the state at 0 gives a format that draws no bar
- **THEN** the state at 0 applies, the instrument renders its text and label, and one fault is reported

#### Scenario: A returned non-number

- **WHEN** a provided numeric reading returns a boolean
- **THEN** the bar draws 0, the instrument keeps its text and label, and one fault is reported

#### Scenario: A bar that faults where no bar is drawn

- **WHEN** a provider that opted in, whose top-level format draws `$bar(taiknr.pct)`, has a numeric
  reading for `pct` returning `"50"`, its settings carry a threshold whose state at 0 gives the format
  `$taiknr.saved`, and `saved` is reported
- **THEN** the instrument renders `$taiknr.saved`'s text, and one fault is reported
