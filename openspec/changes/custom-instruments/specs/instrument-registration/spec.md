# Spec Delta

## MODIFIED Requirements

### Requirement: A registration carries one declaration per instrument

A registration MUST carry the providing extension, its fields, and the variables it provides — once
for the extension, each with the text it hands out and, where given, its forms, foreground colour and
numeric reading. It MUST carry one declaration per instrument: the name, the default format and the
options it takes. A declaration MUST carry no variables, because a variable belongs to the extension.
Source: `owner-rulings.md`, 2026-11-30; S1.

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

#### Scenario: A member Jefferson cannot use

- **WHEN** a variable's numeric reading is not a number, or an instrument's default format is not a
  string
- **THEN** the registration is refused, and the warning names the instrument or the variable and the
  member

#### Scenario: An option Jefferson does not implement

- **WHEN** a declaration carries `seconds`, or `formats` with no composed format
- **THEN** the registration is refused, and the warning names the instrument and the option

#### Scenario: A default format that writes its own variable bare

- **WHEN** a provider named `taiknr` declares the variable `tokensWithheld` and its instrument's
  default format is `$tokensWithheld`
- **THEN** the registration is refused, and the warning names the instrument and the variable,
  because a bare name is Jefferson's and a provider spells its own `$taiknr.tokensWithheld`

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

### Requirement: A provided instrument's name is namespaced to its extension

Jefferson MUST register a provided instrument as `<extension>.<name>`, and an instrument's name MAY
be any string. The extension's name MUST be one a format can spell — letters, digits and underscores,
with no dot — and another MUST be refused with one warning saying so. Every name under `jefferson.`
MUST belong to Jefferson alone: its own `jefferson.default.*`, a later `jefferson.custom.*`, and any
other. A registration whose names would fall under `jefferson.` MUST be refused and reported.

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

### Requirement: Provider code costs one entry and no more

A function a provider supplies that throws, or returns a value outside its declared type, a promise
included, MUST cost only that entry: a resolver, a form or a number a bar draws blanks it, label
included, a select composes nothing and a colour falls back to the entry's style. Every row MUST
still render and pi MUST keep running. Jefferson MUST wrap any instrument whose format names a
provider's variable, whoever registered it, and the next render MUST try again.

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
- **THEN** the entry draws an empty track, and the fault is reported once

#### Scenario: A colour the theme does not have

- **WHEN** a provider's colour resolver names a token the theme does not have
- **THEN** the variable renders in the entry's style, and the fault is reported once

#### Scenario: A bar below zero

- **WHEN** a provider's numeric reading is a negative number
- **THEN** the track draws unfilled, and no fault is reported

#### Scenario: A document's own instrument naming a provider's variable

- **WHEN** a document defines `llm` with the format `$taiknr.saved`, taiknr's resolver throws, and a
  row places `llm` beside a row placing `path`
- **THEN** `llm` renders nothing, the row placing `path` renders, and pi keeps running, because the
  boundary follows the variable and not who registered the instrument
