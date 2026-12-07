# Spec Delta

## MODIFIED Requirements

### Requirement: The Shows column is the variable's own text

The `Shows` column MUST keep showing the text the variable hands out, never the words a document
writes in `active` or `inactive`, and an unknown value MUST show as nothing. No Variables table MAY
add a column for the two states; what another section shows of an instrument is no such column.
Source: `number-modifiers` R14; `owner-rulings.md` R6; `michael-orientation.md` trap 10.

#### Scenario: The recall flag while it is true

- **WHEN** `/jefferson` runs while taiknr reports true and the document's `active` writes `on call`
- **THEN** the `$taiknr.recallRunning` line's `Shows` shows `deciding`, because a format the user
  wrote changes no variable's text

#### Scenario: No column for the two states

- **WHEN** the overlay draws any variable's table
- **THEN** the `Shows` column shows the variable's own text, and no column appears for `active` or
  `inactive`

#### Scenario: An instrument whose file writes both states

- **WHEN** the file writes `active` and `inactive` for an instrument a row places, and Rows draws
  that row
- **THEN** Rows draws a line for that instrument, and no Variables table gains a column for the two
  states

#### Scenario: An unknown value

- **WHEN** the overlay draws Jefferson's tab and no notice is held
- **THEN** the `$notice` line's `Shows` is empty, rather than a placeholder
