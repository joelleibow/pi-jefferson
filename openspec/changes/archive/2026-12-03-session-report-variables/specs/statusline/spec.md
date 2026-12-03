# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: One table lists the variables and which carry a number`
- TO: `### Requirement: A variable's own requirement says whether it carries a number`

## ADDED Requirements

### Requirement: The message counts are variables

The shared set MUST hold `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls` and
`$toolResults`, each showing the count “The store holds the session's message counts” names, and each
handing out that count as an unrounded number with no word in it, and each MUST write it as a whole
number, as pi's report does. With nothing counted a count hands out `0`. Source: `owner-rulings.md`
R1, R3, R4.

#### Scenario: A session with nothing counted

- **WHEN** a session holds no message entry and a document configures `model` with `label: ""` and
  the format `$totalMessages`
- **THEN** the row renders `0`, because a count of nothing is zero and not unknown

#### Scenario: The noun outside the value

- **WHEN** a document configures `model` with the format `Msgs: $totalMessages` and the session
  counted 7
- **THEN** the row renders `Msgs: 7`, because the format carries the word and the variable the number

#### Scenario: A count past a thousand

- **WHEN** a document configures an instrument with `label: ""` and the format `$totalMessages`, and
  the session counted 12345 messages
- **THEN** the row renders `12345`, the whole count pi's report writes

#### Scenario: A message count's number

- **WHEN** a document configures an instrument with `label: ""` and the format `$totalMessages|group`,
  the session counted 12345 messages, and the locale is en-US
- **THEN** the row renders `12,345`, because each count carries the number it shows

### Requirement: The report's Input, Uncached and cached figures are variables

The shared set MUST hold `$promptTokens`, input plus cache-read plus cache-write; `$uncachedTokens`,
input plus cache-write; and `$cachedPercent`, cache-read over the prompt total on a 0–100 scale, as
pi derives them from the session's token totals, each carrying the number it shows, unrounded. The
two totals MUST be compact counts. The percentage MUST be one decimal and `%`, and unknown while the
prompt total is 0. Source: `owner-rulings.md` R4; `research-chidi.md` Q2.

#### Scenario: pi's Input beside Jefferson's input count

- **WHEN** the session's totals are 78 input, 1,194,559 cache-read and 87,412 cache-write
- **THEN** `$promptTokens` renders `1.3M` and hands out 1282049, and `$inputTokens` renders `78`,
  because pi's Input got the new name and the old name keeps its meaning

#### Scenario: The percentage and its number

- **WHEN** the cache-read total is 1,194,559 and the prompt total is 1,282,049
- **THEN** `$cachedPercent` shows `93.2%` and hands out the same ratio unrounded

#### Scenario: A bar of the hit rate

- **WHEN** a document configures an instrument with the format `$bar(cachedPercent)`
- **THEN** the bar fills with the cached percentage, because the number sits on the 0–100 scale

#### Scenario: Before the first response

- **WHEN** the prompt total is 0 and a row's format names `$cachedPercent` beside a label
- **THEN** the row renders nothing, label included, because a ratio with nothing under it is unknown

#### Scenario: A fresh session

- **WHEN** a session holds no usage and a document configures an instrument with `label: ""` and the
  format `$promptTokens $uncachedTokens`
- **THEN** the row renders `0 0`, because a sum of nothing is zero and only the percentage is unknown

#### Scenario: No cache activity

- **WHEN** the prompt total is above 0 and the cache-read total is 0
- **THEN** `$cachedPercent` renders `0.0%`, because a variable has no hidden state

#### Scenario: A derived figure's instant

- **WHEN** the cache-read total changes and the input and cache-write totals do not
- **THEN** `$promptTokens` and `$cachedPercent` count from that change and `$uncachedTokens` keeps its
  instant, because each counts from the latest of the totals it reads, as `$totalTokens` does

### Requirement: The cache re-billing is variables

The shared set MUST hold `$rebilledCost`, `$rebilledTokens` and `$cacheMisses`, the re-billing
“The store holds the session's cache re-billing” names, each carrying the number it shows,
unrounded. The dollars MUST write `$cost`'s text, the tokens a compact count and the misses a whole
number. A variable has no hidden state, so a session with no miss shows `$0.000`, `0` and `0`.
`$cacheMisses` MAY exceed the notices a user saw. Source: `owner-rulings.md` R1, R4;
`research-chidi.md` Q4.

#### Scenario: A session with no miss

- **WHEN** no turn in the session missed and a document configures `cost` with `label: ""` and the
  format `$rebilledCost $rebilledTokens $cacheMisses`
- **THEN** the row renders `$0.000 0 0`

#### Scenario: A figure pi's report would hide

- **WHEN** the session's misses come to less than $0.0001 in dollars
- **THEN** `$rebilledCost` renders `$0.000`, because pi hides the dollar part of its report there and
  a variable has no hidden state

#### Scenario: A miss the notice never showed

- **WHEN** the session's misses cleared pi's noise floor but not the notice's display gate
- **THEN** `$cacheMisses` counts them and no notice showed for them

#### Scenario: A dollar figure formatted by a number modifier

- **WHEN** a format writes `$rebilledCost|decimal` and the session's misses come to 0.0512 dollars
- **THEN** the row renders `0.05`, because the modifier formats the number and not the text `$cost`
  writes

## MODIFIED Requirements

### Requirement: A variable's own requirement says whether it carries a number

Each of Jefferson's variables MUST be given to the shared set by one requirement of this spec, and
that requirement MUST be the one home of its name and of whether it carries a number. A variable
whose requirement gives it no number MUST carry none. Source: `michael-council-rulings.md` M19;
`michael-ruling-variable-table.md`.

#### Scenario: A bar of a cost

- **WHEN** `cost` is configured with the format `$bar(cost)` and the session's cost is 0.42
- **THEN** the track draws 0.42% full, because `$cost` carries its number in dollars and the bar
  clamps the number to 0–100

#### Scenario: A turn count's number

- **WHEN** `tokens` is configured with `label: ""` and the format `$turnTotalTokens|group`, the
  latest response's four counts sum to 117986, and the locale is en-US
- **THEN** the row renders `117,986`, because the turn total's own requirement gives it a number

### Requirement: Jefferson's variables are the bare names

Jefferson's own variables MUST be the bare names given to the shared set as “A variable's own
requirement says whether it carries a number” sets out. A name a format wrote before this change that
is not one of them MUST be refused as unknown, because this change keeps no alias. Source:
`owner-rulings.md`, 2026-11-30; `michael-council-rulings.md` M19.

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
hands out, and MUST NOT parse a number out of text. It MUST format exactly Jefferson's variables whose
own requirement gives them a number, as “A variable's own requirement says whether it carries a
number” sets out, beside an extension's variable whose declaration gives it a number. Source:
`owner-rulings.md`, R1, R2, R7.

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

### Requirement: The tokens instrument

The extension MUST implement a `tokens` instrument whose formats name the shared `$inputTokens`,
`$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` and `$totalTokens`, summed from the
session's usage-bearing entries, with the default label `Tokens:` and `$totalTokens` as its default
format. `$totalTokens` MUST be the sum of the other four. The sum MUST cover the whole session, not
one branch, and each variable MUST be a compact count and carry the number it shows, unrounded.

#### Scenario: A session's totals

- **WHEN** a row places `tokens` in a session whose entries carry usage and nothing configures it
- **THEN** it renders `Tokens:`, one gap, then the total tokens of those entries, formatted compactly

#### Scenario: What `$totalTokens` adds

- **WHEN** a session's usage-bearing entries carry input, output, cache-read and cache-write counts
- **THEN** `$totalTokens` is the sum of those four, and no `totalTokens` a provider reported is read

#### Scenario: The categories the host counts

- **WHEN** a session holds usage entries, assistant messages, tool-result messages carrying usage,
  and compaction or branch-summary entries carrying usage
- **THEN** all four are summed, because the host's own footer sums all four and the numbers are meant
  to match

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** `$totalTokens` hands out `0` and the row renders `Tokens: 0`

#### Scenario: A retired name

- **WHEN** a document configures `tokens` with the format `↑$input ↓$output`
- **THEN** the document is rejected, and the warning names the instrument and `input`, because the
  input count's variable is `$inputTokens`

### Requirement: The cost instrument

The extension MUST implement a `cost` instrument whose formats name the shared `$cost`, the
session's total cost summed from the same entries `tokens` sums, with the default label `Cost:` and
`$cost` as its default format. It MUST arrive already formatted as the host's own footer formats
cost, carry the number it shows in dollars, unrounded, and MUST NOT be summed a second way that
could disagree with `tokens`.

#### Scenario: A session with cost

- **WHEN** a row places `cost` in a session whose usage carries a total cost of 0.123 and nothing
  configures it
- **THEN** it renders `Cost: $0.123`

#### Scenario: A fresh session

- **WHEN** a session holds no usage at all
- **THEN** the row placing `cost` renders `Cost: $0.000`

#### Scenario: Cost and tokens in one render

- **WHEN** one render lays out a row placing `cost` and a row placing `tokens`
- **THEN** both read the same scan of the session's entries, taken from that render's sample
