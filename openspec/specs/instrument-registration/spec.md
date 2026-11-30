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

A registration MUST carry the providing extension, the fields it declares with their types, and for
each instrument: its name, the resolvers of its variables and its default format. A declaration MAY
also carry a default label, `variableForms`, `bar`, `fills`, `variableFg`, `composed` and `options`,
as Jefferson's own do, and nothing else. Jefferson MUST check each member's shape when it registers,
copy the plain data, and hold the functions by reference.

#### Scenario: A format naming a registered variable

- **WHEN** a provider registers an instrument carrying the variable `saved` and a user writes `$saved`
  in that instrument's format
- **THEN** the entry renders the text that variable's resolver returns

#### Scenario: A change made after registering

- **WHEN** a provider mutates its declaration after the registration is accepted
- **THEN** what Jefferson renders, and what it checks, stay as registered

#### Scenario: A provided bar, form, colour and composed format

- **WHEN** a provider declares `bar`, `variableForms`, `variableFg` and `composed`
- **THEN** each renders as it does for one of Jefferson's own instruments

#### Scenario: A member Jefferson cannot use

- **WHEN** a declaration carries a non-function `bar` or a non-boolean `fills`
- **THEN** the registration is refused, and the warning names the instrument and the member

#### Scenario: An option Jefferson does not implement

- **WHEN** a declaration carries `seconds`, or `formats` with no `composed`
- **THEN** the registration is refused, and the warning names the instrument and the option

### Requirement: A registration declares the fields Jefferson keeps

Fields belong to the extension, not to one instrument: every instrument a provider registers reads
that provider's fields, and two providers' fields of one name are separate. A field's declaration MUST
name the field and its type, the types MUST be string, finite number and boolean, and one field name
MUST have one type. Jefferson MUST own the store, and a provider MUST report rather than write it.

#### Scenario: A boolean field

- **WHEN** a provider declares the boolean field `working` and a variable whose resolver returns
  `idle` for `false`, and then reports `false`
- **THEN** the entry renders `idle`, and before that report it renders as unknown

#### Scenario: One field with two types

- **WHEN** a later registration from one extension declares a field with a type other than the one an
  earlier registration gave it
- **THEN** the registration is refused, nothing a row renders changes, the fault is reported, and the
  earlier field and instruments keep rendering

#### Scenario: Two providers, one field name

- **WHEN** two providers each declare a field named `saved`
- **THEN** each provider's resolvers read their own field, and neither reads the other's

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

Jefferson MUST register a provided instrument as `<extension>.<name>`, and the extension and the name
MAY each be any string. Every name under `jefferson.` MUST belong to Jefferson alone: its own
`jefferson.default.*`, a later `jefferson.custom.*`, and any other. A registration whose names would
fall under `jefferson.` MUST be refused and reported, the published types MUST fail a provider's type
check for it, and Jefferson MUST accept its own names only from the registration it emitted itself.

#### Scenario: A provided name in a row

- **WHEN** taiknr provides `savings` and a row's entry names `taiknr.savings`
- **THEN** that entry renders taiknr's instrument

#### Scenario: A name of any shape

- **WHEN** an extension named `Taiknr Pro` provides `savings.total` and a row's entry names
  `Taiknr Pro.savings.total`
- **THEN** that entry renders the instrument, because only a name under `jefferson.` is refused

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

A function a provider supplies that throws, or returns a value outside its declared result type, a
promise included, MUST cost only that entry: a resolver or a form blanks it, label included, a select
composes nothing, a composed value renders nothing in its place, and a colour falls back to the
entry's style. Its geometry, the row and every other row MUST render, and pi MUST keep running.
Jefferson MUST wrap a provided instrument, not its own. The next render MUST try again.

#### Scenario: A resolver that throws

- **WHEN** a provider's resolver throws and the host renders the footer
- **THEN** that entry renders nothing, the rest of the row renders as configured, and the footer keeps
  one line per row

#### Scenario: A resolver that returns a promise

- **WHEN** a provider's resolver returns a promise, rejected or not, instead of text
- **THEN** that entry renders nothing, and pi keeps running

#### Scenario: A resolver that returns a number

- **WHEN** a provider's resolver returns a number where its declaration says text
- **THEN** only that entry loses its text, and no row fails

#### Scenario: A resolver that returns nothing

- **WHEN** a provider's resolver returns `undefined`, as a declaration's own type allows
- **THEN** that variable reads as unknown, and no fault is reported

#### Scenario: A bar that returns text

- **WHEN** a provided `bar` returns `"50"` or a non-finite number, and the format in force names
  `$bar`
- **THEN** the entry renders nothing, and the fault is reported once

#### Scenario: A colour the theme does not have

- **WHEN** a provided colour resolver names a token the theme does not have
- **THEN** the variable renders in the entry's style, and the fault is reported once

#### Scenario: A bar below zero

- **WHEN** a provided `bar` returns a negative fraction
- **THEN** the track draws unfilled, and no fault is reported

### Requirement: A provider's fault is reported once per session

Every provider fault MUST be a warning on the path configuration warnings take, naming the claimed
extension, the instrument or field, and the fault: a refused registration, a refused report, a refused
setting, and a resolver fault. Each MUST fire once per name or extension and fault kind per session.
None MUST be raised inside a render: one found there is queued and delivered after it, and one found
before startup completes joins the batch that follows the unknown-name warnings.

#### Scenario: A resolver that always throws

- **WHEN** a resolver throws on every render of a session
- **THEN** exactly one warning names that instrument and the fault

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

Jefferson MUST read a key it knows and ignore one it does not, so the channels grow by adding and no
version field is needed. A message missing required content, or carrying it with the wrong type, MUST
be refused and MUST change nothing a row renders. A breaking change takes a new channel name, and a
provider built against a newer contract keeps everything an older Jefferson understands.

#### Scenario: A key this Jefferson does not know

- **WHEN** a registration carries a key this Jefferson does not read
- **THEN** the instruments register, and the key changes nothing

#### Scenario: A message missing what it must carry

- **WHEN** a registration omits an instrument's name
- **THEN** the message is refused, nothing a row renders changes, and the fault is reported

### Requirement: A provider's default format is checked against the theme

A provider's default format MUST be checked as any format is (`statusline`, "A foreground colour of the
theme is a modifier"), when it registers. A foreground colour of the theme it names MUST register and
render as a document's format would. A default format refused today for any reason other than a
foreground colour MUST be refused still, whether or not a document names the instrument. The outcome
MUST NOT depend on the order in which extensions register.

#### Scenario: A default format naming a colour

- **WHEN** a provider's default format carries `$saved|toolDiffAdded`
- **THEN** the instrument registers, and its text renders in that colour as a document's own format
  would, whether the provider's handler runs before or after Jefferson's, and when a row places the
  instrument and the `instruments` block does not configure it

#### Scenario: A default format naming a name the theme does not have

- **WHEN** a provider's default format carries `$saved|notacolour`
- **THEN** the registration is refused as it is today, with its sibling instruments, its fields and its
  later reports, one warning names the instrument and `|notacolour`, the outcome is the same in both
  load orders and with no configuration file, and a row that names the instrument renders it as an
  unknown name, as it does for any refused registration today

#### Scenario: A default format that is not a format

- **WHEN** a provider's default format names a variable its declaration does not carry, or writes a
  modifier where none may go
- **THEN** the refusal stands as it does today, and the warning names the instrument

### Requirement: A held message is judged as it was posted

Jefferson MUST judge a message it holds as it was posted: a change the provider makes afterwards to
an object it posted MUST reach nothing Jefferson checks or renders.

#### Scenario: A change made while a message waits

- **WHEN** a provider posts a registration and a report before Jefferson's `session_start`, then changes
  the objects it posted before that session starts
- **THEN** Jefferson checks and renders what was posted, as it does when the provider posts after
  Jefferson's `session_start`

### Requirement: A faulting bar is unknown, and blanks only a drawn bar

A provided `bar` that throws, returns a promise, or returns a non-finite number or a non-number MUST
be unknown, MUST be reported once per session, and MUST count as 0 when a threshold's state is
chosen. The entry MUST blank, label included, only when the format of the state in force names
`$bar`; otherwise that state MUST render. Source: `owner-rulings.md`, 2026-11-25 ("unknown is always
0"); ADR 0020; `council.md`.

#### Scenario: A bar that faults where no bar is drawn

- **WHEN** a provider that opted in has a `bar` returning `"50"`, its settings carry a threshold whose
  state at 0 gives the format `$saved`, and `saved` is reported
- **THEN** the entry renders `$saved`, and the fault is reported once

#### Scenario: A throwing bar counts as 0

- **WHEN** a provided `bar` throws, the settings carry thresholds at 0 and 50, and the state at 0
  gives a format naming no `$bar`
- **THEN** the state at 0 applies, the entry renders it, and the fault is reported once

### Requirement: A state is chosen inside a provided instrument's boundary

A throw that escapes a provided instrument's adapter while its state is chosen MUST cost only that
entry: the entry MUST render nothing in the top-level settings' geometry, one fault MUST be reported,
and the row, every other row and pi MUST keep rendering. Source: `council.md`, the containment row;
statusline, "A threshold's format decides whether the instrument fills".

#### Scenario: A throw that escapes while the state is chosen

- **WHEN** a provided `bar`'s result has a `then` getter that throws, under thresholds that change the
  format
- **THEN** every placement of that instrument renders nothing for that sample, takes the top-level
  settings' geometry, one fault is reported, every row renders, and the next sample tries again
