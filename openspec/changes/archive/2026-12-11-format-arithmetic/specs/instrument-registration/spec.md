# Spec Delta

## REMOVED Requirements

### Requirement: A faulting bar is unknown, and blanks only a drawn bar
**Reason**: A provided numeric reading that throws now counts as no number everywhere, so the bar draws 0 and the instrument keeps its text and label instead of blanking.
**Migration**: Replaced by "A provided numeric reading that throws draws 0".

## MODIFIED Requirements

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

## ADDED Requirements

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
