# Spec Delta

<!-- Part 2 of two. **This change assumes `shared-variables` (part 1).** Both blocks below are written
     over part 1's text, which merged first, and are re-diffed against part 1's archived spec text once
     it lands. -->

## MODIFIED Requirements

### Requirement: The bar has its own file

Each visual under `components/visuals/` MUST live in its own file and import no file of this package.
A visual MUST be mixed into an instrument by the format placing it, never by a declaration member. Any
component file and `format.ts` MAY import a visual. The bar's drawing MUST live in `bar.ts`, and
`format.ts` MUST parse `$bar(name)`. The timed visual MUST live in `timed.ts`, and `format.ts` MUST
parse `$timed(name, seconds)`. Source: `michael-council-rulings.md` M25; Joel's 2026-11-30 answer.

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

#### Scenario: A user places the timed visual

- **WHEN** a format places `$timed(notice, 8)`
- **THEN** `format.ts` parses the name and the seconds, and `components/visuals/timed.ts` decides
  whether the piece shows

#### Scenario: A visual's imports

- **WHEN** the imports of any file under `components/visuals/` are listed
- **THEN** none names a file of this package, and a `components/` file or `format.ts` that imports the
  visual conforms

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
  reads what has registered and the notice gate reads the parsed formats
