# Spec Delta

## ADDED Requirements

### Requirement: The compaction limit is a variable

The shared set MUST hold `$compactionLimit`, showing the limit “The store holds the compaction limit” defines as a compact count, as `$contextWindow` writes one, and handing it out as an unrounded number. While it is unknown, an instrument naming it MUST follow “Only a variable the format names can blank an instrument”, and the limit MUST NOT render as `?` or as the window. Source: `owner-rulings.md` R2, R5; `michael-orientation.md` S1, S2, T8.

#### Scenario: The limit's own text

- **WHEN** the host reports a 1,000,000-token window, pi resolves a 600,000-token reserve, and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `400k`, the compact count `$contextWindow` writes for 400,000

#### Scenario: A negative limit's own text

- **WHEN** pi resolves a 600,000-token reserve for a 200,000-token window and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `-400k`, a hyphen-minus before the compact magnitude, never `-400000`

#### Scenario: Context measured against the limit

- **WHEN** `context` is configured with `label: ""` and `$bar(contextTokens / compactionLimit * 100)`, 200,000 tokens of a 400,000-token limit are in use, and the row is 20 columns wide
- **THEN** the bar fills ten of the columns, because the limit carries the number the calculation divides by

#### Scenario: A reserve past the window

- **WHEN** pi resolves a 600,000-token reserve for a 200,000-token window, 100,000 tokens are in use, and a format writes `$calc(contextTokens / compactionLimit * 100)` in `en-US`
- **THEN** the piece renders `-25`, because the limit carries −400,000 and is not clamped

#### Scenario: A negative limit against the bar

- **WHEN** the limit carries −400,000, 100,000 tokens are in use, and a format writes `$bar(contextTokens / compactionLimit * 100)`
- **THEN** the bar draws an empty track and keeps its label, because the visual clamps a negative share to empty while the piece itself is known

#### Scenario: A limit of exactly zero

- **WHEN** pi resolves a 200,000-token reserve for a 200,000-token window and a document configures an instrument with `label: ""` and the format `$compactionLimit`
- **THEN** the row renders `0`, a known limit, never nothing

#### Scenario: A zero limit against the ratio

- **WHEN** the limit carries 0, 100,000 tokens are in use, and a format writes `$calc(contextTokens / compactionLimit * 100)`
- **THEN** the piece renders `?` and the instrument stays, because the operands are known and a zero divisor has no number

#### Scenario: A zero limit against the bar

- **WHEN** the limit carries 0 and a format writes `$bar(contextTokens / compactionLimit * 100)`
- **THEN** the bar draws an empty track and keeps its label, because the piece is known while its share is not

#### Scenario: After a compaction

- **WHEN** pi reports a null token count with a known window, as it does after a compaction
- **THEN** `$compactionLimit` still renders, `$calc(contextTokens / compactionLimit * 100)` writes `?`, and `$bar(contextTokens / compactionLimit * 100)` draws an empty track with its label, because the limit is known and only the usage is missing

#### Scenario: Automatic compaction off

- **WHEN** pi reports automatic compaction disabled and a row places an instrument whose format names `$compactionLimit` beside a label
- **THEN** the instrument renders nothing, label included, because the limit is unknown

#### Scenario: No context usage

- **WHEN** the host reports no context usage
- **THEN** the instrument naming `$compactionLimit` renders nothing, label included, never `?` and never the window, because a trigger point the host cannot state is unknown and not a guess

#### Scenario: A neighbour stays

- **WHEN** a row places an instrument naming `$compactionLimit` beside one naming `$contextWindow`, and automatic compaction is off
- **THEN** only the limit's instrument renders nothing, and the window instrument still renders, because only the variable a format names can blank an instrument

### Requirement: The compaction count is a variable

The shared set MUST hold `$compactions`, showing the count “The store holds the branch's compaction count” defines as a whole number, as `$totalMessages` does, and handing it out as an unrounded number. With no compaction it MUST show `0`. Its last-change instant MUST be the count's, so `$timed(compactions, 8)` shows when the count changes, and a change that leaves the count equal shows nothing. Source: `owner-rulings.md` R1; `michael-orientation.md` S1, S3.

#### Scenario: A branch's count

- **WHEN** the current branch holds two `compaction` entries and a document configures an instrument with `label: ""` and the format `$compactions`
- **THEN** the row renders `2`, the whole count and no unit

#### Scenario: A session with no compaction

- **WHEN** the session holds no `compaction` entry and a row names `$compactions`
- **THEN** the row renders `0`, because a count of nothing is zero and not unknown

#### Scenario: A count timed

- **WHEN** a document defines an instrument with the format `$timed(compactions, 8)` and a compaction then lands
- **THEN** the piece shows the new count for eight seconds and then renders nothing, because the piece counts from the count's change

#### Scenario: A first render is timed

- **WHEN** a session is restored with two compactions on its branch and nothing has changed yet
- **THEN** the piece shows `2` for eight seconds, because the first sample is the value's first change

#### Scenario: A leaf move that lowers the count is timed

- **WHEN** `/tree` moves the leaf to a branch holding one compaction
- **THEN** the piece shows `1` for eight seconds, even though no compaction landed, because the count changed

#### Scenario: An equal count does not restart it

- **WHEN** a compaction lands and a later sample reads the same count, including after a leaf move that leaves it equal
- **THEN** the piece keeps counting from the earlier change and shows nothing new, because an unchanged count is not a change

### Requirement: The two compaction names sit under the Context heading

Each of `$compactionLimit` and `$compactions` MUST carry the `Context` heading and a one-line meaning, as every one of Jefferson's variables carries one of the eight headings. The change MUST add no heading and MUST gather neither name under another. Source: `michael-orientation.md` S4, B13, T11; `reference-overlay`, “Jefferson's variables are gathered under eight headings”.

#### Scenario: The Variables table

- **WHEN** `/jefferson` draws Jefferson's Variables tab
- **THEN** both names appear under `Context`, in the sea colour that heading draws, and the eight headings are the eight

### Requirement: Publishing the two names changes no instrument

No shipped instrument MUST be added, renamed or changed, and no default MUST change: `context`'s default format MUST stay `$contextPercent/$contextWindow`. Neither name MUST appear in a row unless a format writes it, so every document accepted before this change renders as it rendered. Source: `owner-rulings.md` R2, R4; `michael-orientation.md` S5, B2, B15.

#### Scenario: The shipped instruments

- **WHEN** the shipped instruments are inspected
- **THEN** none names either compaction name, and `context`'s default format is
  `$contextPercent/$contextWindow`

#### Scenario: A document written before this change

- **WHEN** a document configures nothing for the two names
- **THEN** its rows render as they rendered before, because a name no format writes resolves nothing
