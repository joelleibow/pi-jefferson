# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: The reference's content builder sits directly under extensions/jefferson/`
- TO: `### Requirement: The reference's content builders sit directly under extensions/jefferson/`

## MODIFIED Requirements

### Requirement: The reference's content builders sit directly under extensions/jefferson/

The reference's content builders MUST sit directly under `extensions/jefferson/`, where the report
they replace sat, because each is the reference's per-frame flow and "A grouping directory this
change adds has a stated rule" bars `components/reference/` from importing `format.ts`, the registry
and the configuration. Source: ADR 0009; `michael-orientation.md` §5 open 14.

#### Scenario: Looking for what builds the reference's rows

- **WHEN** a reader looks for what builds the lines a section draws
- **THEN** it is directly under `extensions/jefferson/`, and no file in `components/reference/`
  builds them

#### Scenario: What a file in components/reference/ may import

- **WHEN** the local imports of a file in `components/reference/` are listed
- **THEN** none of them names `format.ts`, the registry or the configuration
