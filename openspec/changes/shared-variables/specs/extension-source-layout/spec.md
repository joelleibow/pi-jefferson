# Spec Delta

<!-- Part 1 of two, split from `custom-instruments` on 2026-11-30 by
     `.pi/marbleization/custom-instruments/split-plan.md`. The timed visual's own file is unchanged in
     this part, so both of these blocks are re-diffed against part 1's text by part 2. -->

<!-- Base: PR #26's text. -->

## MODIFIED Requirements

### Requirement: The bar has its own file

Each visual under `components/visuals/` MUST live in its own file and import no file of this package.
A visual MUST be mixed into an instrument by a declaration field naming the reading it needs, or by
the format placing it. Any component file and `format.ts` MAY import a visual. The bar's drawing and
its one normaliser MUST live in `bar.ts`, and `format.ts` MUST parse `$bar(name)`. Source:
`michael-council-rulings.md` M25; Joel's bar ruling as extended on 2026-11-10.

#### Scenario: Looking for the bar

- **WHEN** a reader looks for how the bar is drawn or for the percentage it changes colour at
- **THEN** `components/visuals/bar.ts` holds the drawing and the one normaliser and no threshold,
  `format.ts` holds neither, and handed a fill style the drawing applies it unchanged at every
  percentage, so no percentage-to-colour choice is the visual's

#### Scenario: The bar renders as before

- **WHEN** a format containing `$bar(name)` is resolved at any width and percentage, and the fill style
  is the one the state in force gives it
- **THEN** the filled columns and the `dim` track are the ones the drawing produced before this change,
  and only the fill's style comes from the settings: its `fg`, its `bg` and its attributes

#### Scenario: A user places the bar

- **WHEN** a format places `$bar(name)` among prose
- **THEN** it parses and draws, and a bare `$bar` rejects the document

#### Scenario: Looking for the timed visual

- **WHEN** a reader looks for what decides a datum's visibility on the clock
- **THEN** `components/visuals/timed.ts` holds it, and neither the notice instrument nor the store
  decides visibility

#### Scenario: A visual's imports

- **WHEN** the imports of any file under `components/visuals/` are listed
- **THEN** none names a file of this package, and a `components/` file or `format.ts` that imports the
  visual conforms

### Requirement: Each shipped instrument has its own source file

Each shipped instrument MUST be declared in its own source file under `components/instruments/` and
registered by the extension itself. An instrument's file MUST hold that declaration only: a variable's
text is produced in its datum group's file under `components/variables/`. Adding an instrument MUST add
one source file and one registration, and MUST NOT edit another instrument's file. Source:
`owner-rulings.md` (2026-11-10, "One file per instrument"); `council.md`, Joel's tree.

#### Scenario: Looking for an instrument

- **WHEN** a reader looks for where an instrument's text is produced
- **THEN** one source file named for that instrument holds its declaration and no other instrument's,
  and the names its formats write are produced in `components/variables/`

#### Scenario: Resolving every shipped instrument

- **WHEN** a row's entry names each shipped instrument
- **THEN** each entry renders that instrument, and the set of names is the set the extension shipped
  before this change

#### Scenario: Adding an instrument

- **WHEN** a new instrument is added by the same pattern
- **THEN** one new source file declares it, the shipped set gains one registration, and no other
  instrument's file changes

### Requirement: The source tree has the ruled homes

`format.ts`, `shipped.ts`, `startup.ts`, `configuration.ts`, `footer-setup.ts` and the published
contract MUST sit directly under `extensions/jefferson/`. The grouping directories MUST be
`components/instruments/` (`instrument.ts`, `instrument-binding.ts`, one file per instrument),
`components/variables/` (`variable.ts`, one file per datum group, `compact-count.ts`) and
`components/row/` (`row.ts`, `width-plan.ts`, `row-renderer.ts`). A top-level `visuals/` MUST NOT
exist. Source: `council.md`.

#### Scenario: Looking for the format language or the shipped table

- **WHEN** a reader looks for the logic every instrument shares, or for the list of shipped instruments
- **THEN** `format.ts` and `shipped.ts` are directly under `extensions/jefferson/`

#### Scenario: Looking for the row

- **WHEN** a reader looks for the row's types, width plan or renderer
- **THEN** all three are in `components/row/` and no other source file is

#### Scenario: The old directory

- **WHEN** the source tree is listed
- **THEN** no `extensions/jefferson/visuals/` directory exists

### Requirement: Imports between the homes run one way

`data/` MUST import no source file outside itself. A file in `components/row/` MAY import its own
directory, the types of `data/` and the type `instrument.ts` defines. An instrument's file ("Each
shipped instrument has its own source file") MUST import no file of this package but `instrument.ts`
and the types of `data/`, and `shipped.ts` MUST import every instrument's file. Source:
`owner-rulings.md` (2026-11-06, imports).

#### Scenario: An instrument file imports

- **WHEN** the local imports of one instrument's file are listed
- **THEN** each names `instrument.ts` or a type of `data/`, and none names `shipped.ts`, `format.ts`,
  `components/row/`, `compact-count.ts` or another instrument

#### Scenario: A row file imports

- **WHEN** the imports of a file in `components/row/` are listed
- **THEN** none names `format.ts`, `shipped.ts` or an instrument's file

#### Scenario: Who names the instruments

- **WHEN** the importers of an instrument's file are listed
- **THEN** only the file holding the shipped set and the tests appear, because the fallback `blank`
  and the notice gate read what has registered rather than naming an instrument's file

### Requirement: A grouping directory this change adds has a stated rule

A grouping directory this change adds MUST hold one responsibility's files, import only its own
directory, the types of `data/`, the published contract's types and host packages, and MUST NOT import
the entry, `format.ts`, `shipped.ts` or another home's file. Its design MUST state its contents and
imports. `components/variables/` MUST hold the variable model, one datum group's names per file, never
an instrument, and the count formatter two of them share.

#### Scenario: A new grouping directory

- **WHEN** the change adds a directory to group files
- **THEN** every file in it belongs to that one responsibility

#### Scenario: A file in a new grouping directory

- **WHEN** the local imports of a file in that directory are listed
- **THEN** each names its own directory, a type of `data/`, a type of the published contract or a host
  package
