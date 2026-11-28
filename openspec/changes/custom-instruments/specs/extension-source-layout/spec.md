# Spec Delta

<!-- Base: PR #26's text. The design's answer to open question O1 adds the source-tree
requirements this change's shared variable set needs: "The source tree has the ruled homes",
"A grouping directory this change adds has a stated rule" and "Each shipped instrument has its own
source file". Until the design names the home, only the bar requirement below is stated here. -->

## MODIFIED Requirements

### Requirement: The bar has its own file

Each visual under `components/visuals/` MUST live in its own file and import no file of this package.
A visual MUST be mixed into an instrument by the format placing it, never by a declaration member.
The bar's drawing MUST live in `bar.ts`, and `format.ts` MUST parse `$bar(name)`. The timed visual
MUST live in `timed.ts`, and `format.ts` MUST parse `$timed(name, seconds)`. Source:
`michael-council-rulings.md` M25; Joel's 2026-11-30 answer.

#### Scenario: Looking for the bar

- **WHEN** a reader looks for how the bar is drawn or when it turns warning or error colored
- **THEN** `components/visuals/bar.ts` holds the drawing and the thresholds, and `format.ts` holds neither

#### Scenario: The bar renders as before

- **WHEN** a format containing `$bar(name)` is resolved at any width and percent
- **THEN** the filled columns and the `dim` track are the ones the drawing produced before this change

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
