# Spec Delta

## MODIFIED Requirements

### Requirement: A command lists every variable and what it shows

`/jefferson` MUST answer whatever argument follows, the argument changing nothing. In pi's terminal
mode it MUST open the reference overlay (`reference-overlay`), which opens on Jefferson's tab. With
no footer installed it MUST answer that none is installed and open no overlay. Every other mode MUST
answer as it does today. Source: `owner-rulings.md` R1, R16; rulings, the extension tab's label.

#### Scenario: Jefferson's table alone

- **WHEN** `/jefferson` runs in the terminal mode and no extension has registered a variable
- **THEN** the overlay's Variables section shows Jefferson's own table, and no extension's tab

#### Scenario: An extension's table

- **WHEN** taiknr has registered `contextTokens`, reporting `125000`, and `/jefferson` runs in the
  terminal mode
- **THEN** taiknr's tab comes after Jefferson's and holds taiknr's own table, because taiknr published
  a variable this session

#### Scenario: The Shows column

- **WHEN** `/jefferson` runs while the model is `claude-opus-4`
- **THEN** the line for `$model` shows `claude-opus-4`, its own text, as "The Shows column is the
  variable's own text" states

#### Scenario: No footer installed

- **WHEN** `/jefferson` runs in the terminal mode and no footer is installed
- **THEN** the user is told that none is installed, and no overlay opens

#### Scenario: RPC, JSON and print

- **WHEN** `/jefferson` runs in RPC, JSON or print mode
- **THEN** the mode answers as it does today — the no-footer line in RPC and nothing in JSON and
  print — and no overlay is attempted

#### Scenario: Whatever argument follows

- **WHEN** `/jefferson` runs with an argument
- **THEN** the same answer comes as with no argument, because the argument changes nothing

## REMOVED Requirements

### Requirement: A flag's Shows line stays the variable's own text

**Reason**:
Its second scenario says each table is headed by its namespace and its two columns, and this change
gives every tab four columns and no heading row above them. That scenario's title would stand false in
the living spec, and a MODIFIED block must carry every scenario the living requirement has.

**Migration**:
The rule that survives moves to "The Shows column is the variable's own text": the column shows the
text the variable hands out, never the words a document writes in `active` or `inactive`, and no
column appears for the two states. The layout it used to state is `reference-overlay`'s "Each tab is
one table with one column header".

## ADDED Requirements

### Requirement: The Shows column is the variable's own text

The `Shows` column MUST keep showing the text the variable hands out, never the words a document
writes in `active` or `inactive`, and an unknown value MUST show as nothing. No table MAY add a
column for the two states. Source: `number-modifiers` R14; `owner-rulings.md` R6; rulings, the
columns.

#### Scenario: The recall flag while it is true

- **WHEN** `/jefferson` runs while taiknr reports true and the document's `active` writes `on call`
- **THEN** the `$taiknr.recallRunning` line's `Shows` shows `deciding`, because a format the user
  wrote changes no variable's text

#### Scenario: No column for the two states

- **WHEN** the overlay draws any variable's table
- **THEN** the `Shows` column shows the variable's own text, and no column appears for `active` or
  `inactive`

#### Scenario: An unknown value

- **WHEN** the overlay draws Jefferson's tab and no notice is held
- **THEN** the `$notice` line's `Shows` is empty, rather than a placeholder
