# Spec Delta

## MODIFIED Requirements

### Requirement: A variable declaration may carry a group and a meaning

A provider's variable declaration MAY carry `group`, the heading it is listed under, and `meaning`,
one line saying what it shows. Both MUST be optional strings, and a composed variable MAY carry them
too. Source: `owner-rulings.md` R8; part 1 rulings; `reference-look` R2; `reference-overlay`,
"Each tab is one table with one column header".

#### Scenario: A declared group and meaning

- **WHEN** taiknr declares the variable `saved` with the group `Savings` and the meaning `what this
  session has saved so far`
- **THEN** taiknr's tab lists `$taiknr.saved` under a `Savings` heading, with that meaning in its
  `meaning` column

#### Scenario: A composed variable carrying them

- **WHEN** a provider declares a composed variable carrying a group and a meaning
- **THEN** its tab shows the heading and the meaning, because a composed variable takes both keys

#### Scenario: A meaning that is not a string

- **WHEN** a declaration carries `meaning: 42`
- **THEN** the registration is refused as "Jefferson reads both messages tolerantly" refuses any
  member of the wrong type: one warning names the extension, the variable and the member, and none of
  that registration's instruments renders
