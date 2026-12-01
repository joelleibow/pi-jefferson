# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Nine of Jefferson's variables carry a number`
- TO: `### Requirement: One table lists the variables and which carry a number`

## ADDED Requirements

### Requirement: Five turn versions of the token totals

Jefferson MUST provide `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens` and `$turnTotalTokens`: the four counts of the latest response, as `session-data-store`'s “The store holds the latest response's usage” defines it, each carrying its count as a number, and `$turnTotalTokens` their sum. The session totals, and the tokens instrument's default, stay as they are. Source: `owner-rulings.md` R1, R2, R5.

#### Scenario: A turn's counts

- **WHEN** a row places an instrument whose format names the five turn variables, and the store holds
  a latest response with 4,000 input, 1,200 output, 22,000 cache-read and 800 cache-write counts
- **THEN** each variable hands out its own count, compactly, and `$turnTotalTokens` hands out their
  sum, 28,000, compactly, as the session totals hand out the session's

#### Scenario: The session totals stay

- **WHEN** the session's entries hold usage beyond the latest response and a format names
  `$totalTokens`
- **THEN** it hands out the sum over every usage-bearing entry, as it does today, and the turn
  variables do not change it

#### Scenario: Before the session's first response

- **WHEN** the store reads the latest response's usage as unknown and a placed instrument's format
  names `$turnTotalTokens`
- **THEN** that instrument renders nothing, label included, because only a variable the format names
  can blank it

#### Scenario: A turn total timed

- **WHEN** a document defines instruments with the formats `$timed(turnTotalTokens, 5)` and
  `$timed(turnInputTokens, 5)`, and a later response changes the output count while the other three
  stay
- **THEN** the first shows the new total for five seconds from that change, because the sum counts
  from the latest change among the four counts it adds, and the second does not show again, because
  its own count did not change

## MODIFIED Requirements

### Requirement: One table lists the variables and which carry a number

The table MUST be the one home of both. Source: `michael-council-rulings.md` M19.

| Name | Number |
|---|---|
| `$contextTokens`, `$contextWindow`, `$contextPercent`, `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens`, `$turnInputTokens`, `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`, `$cost` | yes, unrounded |
| `$provider`, `$model`, `$thinking`, `$sessionName`, `$path`, `$branch`, `$status`, `$notice` | no |

#### Scenario: A bar of a cost

- **WHEN** `cost` is configured with the format `$bar(cost)` and the session's cost is 0.42
- **THEN** the track draws 0.42% full, because `$cost` carries its number in dollars and the bar
  clamps the number to 0–100

#### Scenario: A turn count's number

- **WHEN** `tokens` is configured with `label: ""` and the format `$turnTotalTokens|group`, the
  latest response's four counts sum to 117986, and the locale is en-US
- **THEN** the row renders `117,986`, because the turn total is a name the table marks

### Requirement: Jefferson's variables are the bare names

Jefferson's own variables MUST be the bare names "One table lists the variables and which carry a
number" lists. A name a format wrote before this change that is not one of them MUST be refused as
unknown, because this change keeps no alias. Source: `owner-rulings.md`, 2026-11-30;
`michael-council-rulings.md` M19.

#### Scenario: A retired name

- **WHEN** a document configures `thinking` with the format `$level|capitalize`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `level`, because the thinking level's variable is `$thinking`

#### Scenario: One shared name for one datum

- **WHEN** a document configures `model` with `label: ""` and the format `$contextPercent`, and a row
  places `model` beside a row placing `context`
- **THEN** both rows show the same percentage, because one datum has one name

#### Scenario: A name an instrument used to own

- **WHEN** a document configures `session` with the format `$name` or `tokens` with `$input`
- **THEN** the document is rejected, and the warning names the instrument and the name it wrote

#### Scenario: A notice kind's own values stay local

- **WHEN** a document writes `$tokens` in a notice kind's text and `$inputTokens` in an instrument's
  format
- **THEN** the kind's text shows the notice's own count and the format shows the session's input
  tokens, because a kind's values are local to its kinds' texts

#### Scenario: A name with two meanings

- **WHEN** a document writes `$cost` in an instrument's format and `$cost` in a notice kind's text
- **THEN** the format shows the session's cost and the kind's text shows the notice's cost, as
  ADR 0012 allows for the two variable sets

### Requirement: A number modifier formats the number a variable hands out

A number modifier MUST format the number the variable before it carries, never the text that variable
hands out, and MUST NOT parse a number out of text. It MUST format exactly the names the number column
of “One table lists the variables and which carry a number” marks, beside an extension's variable
whose declaration gives it a number. Source: `owner-rulings.md`, R1, R2, R7.

#### Scenario: A count, formatted

- **WHEN** `tokens` is configured with `label: ""` and the format `$totalTokens|group`, and the
  session's total is 117986, and the locale is en-US
- **THEN** the row renders `117,986`

#### Scenario: The number, not the text

- **WHEN** `cost` is configured with `label: ""` and the format `$cost|decimal`, and the session's
  cost is 0.0973, which the variable's own text writes `$0.097`, and the locale is en-US
- **THEN** the row renders `0.10`, because the modifier formats the number and not the text

#### Scenario: A percentage the variable already writes as text

- **WHEN** `context` is configured with `label: ""` and the format `$contextPercent|round`, and the
  estimate is 43.2%, which the variable's own text writes `43.2%`
- **THEN** the row renders `43`

#### Scenario: A form whose variable carries a number

- **WHEN** taiknr declares `saved` with a `short` form writing `$4` and the number 4.10, and a
  document configures an instrument with the format `$taiknr.saved|short|decimal`, and the locale is
  en-US
- **THEN** the row renders `4.10`, because the number modifier formats the number that variable
  carries

#### Scenario: A form on a variable whose number is absent

- **WHEN** `path` is configured with `label: ""` and the format `$path|relative|group`, the directory
  is `/a/b` and the home directory is `/a`
- **THEN** the row renders `~/b`, the form's own text, because the variable carries no number

#### Scenario: A form written after a number modifier

- **WHEN** `path` is configured with the format `$path|group|relative`
- **THEN** the document is rejected, the default row renders, and the warning names the instrument
  and `|relative`, because a form is read only as the first name after its variable, although `path`
  declares `relative`
