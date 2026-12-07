# Spec Delta

## MODIFIED Requirements

### Requirement: The Shows column is the variable's own text

The `shows` column MUST keep showing the text the variable hands out, never the words a document
writes in `active` or `inactive`, and an unknown value MUST show as nothing. No Variables table MAY
add a column for the two states; what another section shows of an instrument is no such column.
Source: `number-modifiers` R14; `owner-rulings.md` R2, R6; `michael-orientation.md` §2 row 7;
`reference-overlay`, "Each tab is one table with one column header".

#### Scenario: The recall flag while it is true

- **WHEN** `/jefferson` runs while taiknr reports true and the document's `active` writes `on call`
- **THEN** the `$taiknr.recallRunning` line's `shows` shows `deciding`, because a format the user
  wrote changes no variable's text

#### Scenario: No column for the two states

- **WHEN** the overlay draws any variable's table
- **THEN** the `shows` column shows the variable's own text, and no column appears for `active` or
  `inactive`

#### Scenario: An instrument whose file writes both states

- **WHEN** the file writes `active` and `inactive` for an instrument a row places, and Rows draws
  that row
- **THEN** Rows shows that placement in its footer view, and no Variables table gains a column for
  the two states

#### Scenario: An unknown value

- **WHEN** the overlay draws Jefferson's tab and no notice is held
- **THEN** the `$notice` line's `shows` is empty, rather than a placeholder
