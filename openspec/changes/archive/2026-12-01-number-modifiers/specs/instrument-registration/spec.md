# Spec Delta

## ADDED Requirements

### Requirement: A variable named for a boolean field counts as a Boolean

A variable whose name is one of its extension's fields declared boolean MUST count as a Boolean, and
its numeric reading MUST be no number a number modifier formats; statusline's "A Boolean is not a
number" says what that leaves. The answer MUST follow the fields the extension holds when the
instrument renders, so a field a later registration declares MUST apply from the next render. No
provider MUST change for it. Source: `owner-rulings.md`, R13.

#### Scenario: The recall flag

- **WHEN** taiknr declares the boolean field `recallRunning` and a variable of that name whose text is
  `deciding` and whose numeric reading is 1
- **THEN** the variable counts as a Boolean, and statusline's “A flag” says what a number modifier
  after it renders, taiknr having changed nothing

#### Scenario: A declared number is no Boolean

- **WHEN** taiknr declares the number field `pendingArchive`, declares a variable of that name reading
  it, and reports `1200`, and a document writes `|group` after that variable
- **THEN** the row renders `1,200`, because only a field declared boolean makes a variable a Boolean

#### Scenario: A variable that is no field

- **WHEN** a registration declares a variable that is no field of the extension, gives it a numeric
  reading of 1200, and a document writes `|group` after it
- **THEN** the row renders `1,200`, because a variable need not be a field and a name is a Boolean only
  where a declared boolean field has it

#### Scenario: A boolean field a later registration declares

- **WHEN** an extension's first registration declares the variable `archiving` with the number 1200,
  its second registration declares the boolean field `archiving`, and a document writes `|group` after
  that variable
- **THEN** the row renders the variable's text from the next render on, because the answer follows the
  fields the extension holds when the instrument renders
