# Spec Delta

## MODIFIED Requirements

### Requirement: The source tree has the ruled homes

`format.ts`, `shipped.ts`, `startup.ts`, `configuration.ts`, `footer-setup.ts` and the published
contract MUST sit directly under `extensions/jefferson/`. The grouping directories MUST be the ones
"The grouping directories are the ruled ones" lists, and no other. A top-level `visuals/` MUST NOT
exist. Source: `council.md`; this change's design.

#### Scenario: Looking for the format language or the shipped table

- **WHEN** a reader looks for the logic every instrument shares, or for the list of shipped instruments
- **THEN** `format.ts` and `shipped.ts` are directly under `extensions/jefferson/`

#### Scenario: Looking for the row

- **WHEN** a reader looks for the row's types, width plan or renderer
- **THEN** all three are in `components/row/` and no other source file is

#### Scenario: The old directory

- **WHEN** the source tree is listed
- **THEN** no `extensions/jefferson/visuals/` directory exists

### Requirement: A grouping directory this change adds has a stated rule

A grouping directory this change adds MUST hold one responsibility's files, import only its own
directory, the types of `data/`, the published contract's types and host packages, and MUST NOT import
the entry, `format.ts`, `shipped.ts` or another home's file. Its design MUST state its contents and
imports. `components/variables/` MUST hold the variable model, one datum group's names per file, never
an instrument, the text formatters the datum groups share, and the headings they share.

#### Scenario: A new grouping directory

- **WHEN** the change adds a directory to group files
- **THEN** every file in it belongs to that one responsibility

#### Scenario: A file in a new grouping directory

- **WHEN** the local imports of a file in that directory are listed
- **THEN** each names its own directory, a type of `data/`, a type of the published contract or a host
  package

## ADDED Requirements

### Requirement: The grouping directories are the ruled ones

The grouping directories MUST be `components/instruments/` (`instrument.ts`, `instrument-binding.ts`,
one file per instrument), `components/variables/` (`variable.ts`, one file per datum group, shared
formatters, and the headings the datum groups share), `components/row/` (`row.ts`, `width-plan.ts`,
`row-renderer.ts`), `components/visuals/` (`bar.ts`, `timed.ts`) and `components/reference/` (the
overlay's drawing). Source: `council.md`; this change's design.

#### Scenario: Looking for the reference

- **WHEN** a reader looks for the overlay's drawing
- **THEN** it is in `components/reference/`

#### Scenario: A sixth grouping directory

- **WHEN** the source tree is listed
- **THEN** the directories that group one part's own files are those five, and no sixth groups them

### Requirement: The reference's content builder sits directly under extensions/jefferson/

The reference's content builder MUST sit directly under `extensions/jefferson/`, where the report it
replaces sat, because it is the reference's per-frame flow and "A grouping directory this change adds
has a stated rule" bars `components/reference/` from importing `format.ts` and the registry. Source:
this change's design; ADR 0009.

#### Scenario: Looking for what builds the reference's rows

- **WHEN** a reader looks for what builds the rows the overlay draws
- **THEN** it is directly under `extensions/jefferson/`, and no file in `components/reference/` builds
  them

### Requirement: The approved wordmark ships as a source file

The approved wordmark MUST ship as a TypeScript source file inside the load root, because
`tsconfig.json` sets no `resolveJsonModule`, and its exports MUST join the export-surface pin. It MAY
export the art and MUST NOT export any way to supply or replace an instrument's content. Source:
`michael-orientation.md` §3 trap 7; `instrument-registration`, "The export surface offers
registration and no other way to contribute cell content".

#### Scenario: Listing the art's exports

- **WHEN** the art source file's exported keys are read beside the pin
- **THEN** they are the approved art's rows and its stops, the pin names them, and no export supplies
  an instrument's content

#### Scenario: Packing the package

- **WHEN** the tarball is produced
- **THEN** the art source file is under `extensions/`, and its exports are the ones the pin asserts
