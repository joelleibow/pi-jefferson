# Spec Delta

## MODIFIED Requirements

### Requirement: A grouping directory this change adds has a stated rule

A grouping directory this change adds MUST hold one responsibility's files, import only its own
directory, the types of `data/`, the published contract's types and host packages, and MUST NOT import
the entry, `format.ts`, `shipped.ts` or another home's file. Its design MUST state its contents and
imports. `components/variables/` MUST hold the variable model, one datum group's names per file, never
an instrument, and the text formatters the datum groups share.

#### Scenario: A new grouping directory

- **WHEN** the change adds a directory to group files
- **THEN** every file in it belongs to that one responsibility

#### Scenario: A file in a new grouping directory

- **WHEN** the local imports of a file in that directory are listed
- **THEN** each names its own directory, a type of `data/`, a type of the published contract or a host
  package

### Requirement: The source tree has the ruled homes

`format.ts`, `shipped.ts`, `startup.ts`, `configuration.ts`, `footer-setup.ts` and the published
contract MUST sit directly under `extensions/jefferson/`. The grouping directories MUST be
`components/instruments/` (`instrument.ts`, `instrument-binding.ts`, one file per instrument),
`components/variables/` (`variable.ts`, one file per datum group, shared formatters) and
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
