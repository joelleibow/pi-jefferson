I measured how openspec counts requirement text, ran every option on a scratch copy, and verified the full replacement delta, which is in the ruling below. The runtime saves this response to `openspec/changes/session-report-variables/michael-ruling-variable-table.md`. I edited nothing in the project, and both scratch copies are gone.

# Ruling: where Jefferson's variable list and its number fact live

Michael, 2026-12-01. One ruling, for the conductor's question on the number table in the statusline delta. It approves nothing else, and every gate still runs.

## The ruling

**No single requirement can hold the list, so the one home moves to each variable's own requirement.** A variable's name, and whether it carries a number, live once, in the one requirement that gives that variable to the shared set.

- **The table requirement is renamed, not removed.** It becomes "A variable's own requirement says whether it carries a number". Its body states that rule, plus the default: a variable whose requirement gives it no number carries none.
- **Two living requirements gain one clause each** for the numbers they never stated: "The tokens instrument" and "The cost instrument".
- **The two citing requirements point at the renamed one:** "Jefferson's variables are the bare names" and "A number modifier formats the number a variable hands out".
- **No list remains anywhere in the spec.** The next change that adds variables reopens only its own requirements.

This is not a question for Joel. It decides only how the spec is laid out. What a user sees does not change: `/jefferson`, the docs table and configuration behaviour all stay as they are.

## Decisions in play

| Decision | Where | Effect here |
|---|---|---|
| The number fact has one home: "This list lives once, in the 17-name table" | My M19, `archive/2026-11-29-shared-variables/michael-council-rulings.md` (dispute RDY-11) | **Revised:** the one-home principle stays; where it lives moves. |
| "The table MUST be the one home of both", measured then at 496 characters | My M12, `archive/2026-12-01-turn-token-variables/michael-council-rulings.md` | **Revised** the same way. |
| The eleven names; `$promptTokens` for pi's Input | `owner-rulings.md` R4 | Untouched. |
| Numbers are raw and unrounded; `percent` reads 0–100; `/jefferson` shows no number column | number-modifiers NM-R1, R8, R14 | Kept, word for word, in the new clauses. |
| Fix, never hack. Refused as hacks: moving the table into a scenario, dropping the no-number names, accepting the warning | Workspace `AGENTS.md`; the conductor's brief | Rules out hiding the table from the count (see Options). |
| In code, a variable's number lives in its own group's source file | `AGENTS.md` "Adding an instrument" step 1; ADR 0024:35 | The new spec shape matches the code. |

No ruling of Joel's touches this.

## How openspec measures, and what each option costs

Source is openspec 2.1.1:
- The limit is `MAX_REQUIREMENT_TEXT_LENGTH = 500` (`dist/core/validation/constants.js:9`).
- The validator checks it in three places:
  - `validator.js:275` for an ADDED requirement;
  - `validator.js:678-688` for a MODIFIED requirement, which warns only when the text is over 500 **and** longer than the current text;
  - `validator.js:758-765` for a living spec, which warns at anything over 500. So `validate --all --strict` fails after archive.
- `extractRequirementBody` (`dist/core/parsers/requirement-text.js`) builds the text from every body line up to the first header. It skips only blank lines and lines inside a code fence, trims each line, and joins them with newlines. **Table rows count.**

I measured with that same function, on a copy under `mktemp -d`:

| Shape | Requirement text | Result |
|---|---|---|
| The delta as it stands (MODIFIED table, 33 names) | 688 | warns. The brief had 678; this is the validator's own reader over the delta. |
| The living table today | 495 | passes |
| One name per table row (`` | `$x` | yes | `` for all 33) | 949 | fails |
| The 33 names alone, backticked and comma-joined, nothing else | 549 | fails |
| Split by number: the "yes" requirement alone (25 names, table and one MUST line) | 588 | fails today |

**Options weighed:**
- **One row per name.** Rejected: rows count, so it is the longest of all.
- **Two requirements, one for names with a number and one for names without.** Rejected: the "yes" half already fails, and it grows with every numeric variable.
- **A table per datum group.** Each table would pass. Rejected because:
  - every name would then be written twice: in the requirement that gives it, and in its group's table;
  - the citing sentences would need a list of group requirements that grows with each new group;
  - each new ADDED requirement needs a scenario (`validator.js:282-285`);
  - it keeps the duplicates that already exist (next section).
- **A code fence, or a deeper header, to keep the table out of the count.** Refused: it gets around the measure instead of meeting it, the same class as accepting the warning.
- **A section outside `## Requirements`, or a docs page.** Rejected: a delta has only ADDED, MODIFIED, REMOVED and RENAMED Requirements (the CLI's own "Next steps" output says so), so no later change could add a name through archive. And docs are not normative.

## Why each variable's own requirement is the right home

**1. The table was never the only home.** In the living spec, the number fact is already stated in two other places:
- "The context instrument" (`openspec/specs/statusline/spec.md:381-382`) says "carry the number it shows, unrounded", and has since shared-variables (archived spec :702-703).
- "Five turn versions of the token totals" (:4968) says "each carrying its count as a number".

This change's "The message counts are variables" adds a third. Each name's existence is likewise already stated by the one requirement that gives it ("whose formats name the shared `$x`", "Jefferson MUST provide", "The shared set MUST hold"). The table was the second copy of both facts.

**2. The new shape holds, checked after archive in the scratch copy:**
- The spec gives exactly 33 distinct names.
- Each name is given by exactly one requirement.
- The 25 that carry a number each have that stated in their own requirement: context 3, tokens 5, cost 1, turn 5, messages 5, the report figures 3, re-billing 3.
- The 8 that carry none say nothing about a number: model (2), thinking, path, branch, session, status, notice.
- That is the same 25/8 split as today's table.

**3. It cannot outgrow the limit.** A new variable states its number in the requirement it has to write anyway. Nothing central grows.

## The replacement: the whole statusline delta

Replace `specs/statusline/spec.md` in this change with the text below. It is the exact file I validated.

What changed against the current delta:
- **RENAMED block:** new.
- **Two ADDED bodies rewritten** to state their number. Every fact in them is kept.
  - The report-figures body now puts "unknown while the prompt total is 0" under the MUST that its scenario already pins.
  - The re-billing body shortens "MAY be larger than the number of notices a user saw" to "MAY exceed the notices a user saw".
- **"A message count's number" moves** into "The message counts are variables", because that requirement is now the home of the fact it proves. The two older scenarios stay where they are in the living spec.
- **Four living requirements are copied with only their body changed.** Every scenario is verbatim, except one reworded THEN in "A turn count's number".

```markdown
# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: One table lists the variables and which carry a number`
- TO: `### Requirement: A variable's own requirement says whether it carries a number`

## ADDED Requirements

### Requirement: The message counts are variables

The shared set MUST hold `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls` and
`$toolResults`, each showing the count “The store holds the session's message counts” names, and each
handing out that count as an unrounded number with no word in it. With nothing counted a count hands
out `0`; after the footer is disposed it reads unknown. The form of a count's text is left open in
`michael-orientation.md` §5. Source: `owner-rulings.md` R1, R3, R4.

#### Scenario: A session with nothing counted

- **WHEN** a session holds no message entry and a document configures `model` with `label: ""` and
  the format `$totalMessages`
- **THEN** the row renders `0`, because a count of nothing is zero and not unknown

#### Scenario: The noun outside the value

- **WHEN** a document configures `model` with the format `Msgs: $totalMessages` and the session
  counted 7
- **THEN** the row renders `Msgs: 7`, because the format carries the word and the variable the number

#### Scenario: After the footer is disposed

- **WHEN** the footer is disposed and a render reads a message count
- **THEN** it reads unknown, not `0`

#### Scenario: A message count's number

- **WHEN** a document configures an instrument with `label: ""` and the format `$totalMessages|group`,
  the session counted 12345 messages, and the locale is en-US
- **THEN** the row renders `12,345`, because each count carries the number it shows

### Requirement: The report's Input, Uncached and cached figures are variables

The shared set MUST hold `$promptTokens`, input plus cache-read plus cache-write; `$uncachedTokens`,
input plus cache-write; and `$cachedPercent`, cache-read over the prompt total on a 0–100 scale, as
pi derives them from the session's token totals, each carrying the number it shows, unrounded. The
two totals MUST be compact counts and the percentage one decimal and `%`, unknown while the prompt
total is 0. Source: `owner-rulings.md` R4; `research-chidi.md` Q2.

#### Scenario: pi's Input beside Jefferson's input count

- **WHEN** the session's totals are 78 input, 1,194,559 cache-read and 87,412 cache-write
- **THEN** `$promptTokens` shows 1,282,049 and `$inputTokens` shows 78, because pi's Input got the new
  name and the old name keeps its meaning

#### Scenario: The percentage and its number

- **WHEN** the cache-read total is 1,194,559 and the prompt total is 1,282,049
- **THEN** `$cachedPercent` shows `93.2%` and hands out the same ratio unrounded

#### Scenario: A bar of the hit rate

- **WHEN** a document configures an instrument with the format `$bar(cachedPercent)`
- **THEN** the bar fills with the cached percentage, because the number sits on the 0–100 scale

#### Scenario: Before the first response

- **WHEN** the prompt total is 0 and a row's format names `$cachedPercent` beside a label
- **THEN** the row renders nothing, label included, because a ratio with nothing under it is unknown

#### Scenario: A derived figure's instant

- **WHEN** the cache-read total changes and the input total does not
- **THEN** `$promptTokens` and `$uncachedTokens` count from that change, as `$totalTokens` counts
  from the latest of the totals it adds

### Requirement: The cache re-billing is variables

The shared set MUST hold `$rebilledCost`, `$rebilledTokens` and `$cacheMisses`, the re-billing
“The store holds the session's cache re-billing” names, each carrying the number it shows,
unrounded. The dollars MUST write `$cost`'s text, the tokens a compact count and the misses a bare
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
```

**Body lengths**, by openspec's own reader:

| Requirement | Before | After |
|---|---|---|
| Renamed requirement | — | 327 |
| Bare names | 315 | 352 |
| Number modifier | 379 | 426 |
| Tokens instrument | 444 | 485 |
| Cost instrument | 365 | 414 |
| Message counts | 468 | 468 (unchanged) |
| Report's figures | 488 | 465 |
| Re-billing | 478 | 488 |

**Against the living spec, after archive**, the only removed lines are:
- the tokens and cost clauses;
- the two citing bodies;
- the old table requirement's heading, body and table;
- the old "A turn count's number" THEN.

Every other living scenario is byte-identical.

## Edits outside the delta

I found these with `rg -n -i "statusline table|variables table|the table (marks|lists)|number column|One table lists|number table"` across the repository, excluding the archive. The list is complete for that search.

| Place | Now | Replace with |
|---|---|---|
| `extensions/jefferson/components/variables/cost.ts:6` | `// (statusline, "One table lists the variables and which carry a number").` | `// (statusline, "The cost instrument").` |
| `tests/format.test.ts:1004` (assertion message; the brief did not list it) | `"the sum is a name the number table marks"` | `"the sum carries the number it shows"` |
| `tests/format.test.ts:1009-1010` | `(design D4; statusline "One table lists the variables and` / `// which carry a number").` | `(design D4; statusline "The tokens instrument" and "Five turn` / `// versions of the token totals").` |
| `tests/registration.test.ts:3129` (the brief did not list it) | `"the twenty-two names of the statusline table"` | `"every name a statusline requirement gives the shared set"` |
| `tests/registration.test.ts:3140` | `"the fourteen names that carry a number, and no others"` | `"the names whose own requirement gives them a number, and no others"` |
| `proposal.md:55-56` | `` - `statusline`: the shared set gains the eleven names, and the one number table lists them (`michael-orientation.md` S7, S13). `` | `` - `statusline`: the shared set gains the eleven names, and the requirement that gives each variable becomes the one home of whether it carries a number, so the number table retires (`michael-ruling-variable-table.md`). `` |

**The registration test's two lists need tasks of their own.** Its `names` and `numbered` lists at `tests/registration.test.ts:3121-3135` must also gain this change's eleven names, all eleven in `numbered`. The orientation's T9 and T10 did not name this test.

**I ran the four code edits.** In a clone under `mktemp -d`, after `pnpm install --frozen-lockfile`, `pnpm typecheck` is clean and `pnpm test` passes 1011 of 1011.

**This ruling replaces two lines of my orientation:** S7's last bullet ("join the 'yes, unrounded' row of the one number table") and S13's statusline "MODIFIED: the number table". The orientation is a dated record and stays as it is.

## How the replacement was verified

All on a scratch copy of `openspec/` under `mktemp -d`, now removed. The project checkout is unchanged (`git status` shows only the change's own untracked directory).

1. **Validated the change.** `openspec validate session-report-variables --strict` reports "Change 'session-report-variables' is valid", and `openspec validate --all --strict` passes 5 of 5.
2. **Archived it.** `openspec archive session-report-variables -y` applies to statusline: + 3 added, ~ 5 modified, → 1 renamed. The session-data-store delta applies unchanged.
3. **Validated the specs after archive.** `openspec validate --all --strict` passes 4 of 4.
4. **Checked the archived spec.** No `One table lists` or `the table marks` remains, and the 33-name, one-home and 25/8 check above passes.

## Minor (docs pass; does not block)

- **An ADR for the retired rule.** The reason this shape exists outlives the change: a single list over a growing set cannot fit openspec's limit on requirement text. `AGENTS.md` ("Where decisions live") puts a retired rule's reason in an ADR. The pass should add one, or a line to ADR 0023, saying a variable's own requirement is the spec's home of its name and number.
- **Stale counts already on `main`.** ADR 0023:20 ("Nine of the seventeen") and ADR 0024:35 ("Nine of the shared names") were already out of date before this change. The live counts in the docs are already on the orientation's T9.

## What later gates must check, and what this pass did not cover

**Later gates:**
- **The design** records this as a decision citing this ruling and adds no mechanism.
- **The tasks** list every row of "Edits outside the delta", plus the registration test's two lists.
- **The implementation gate** checks that the 25 named variables have a `number` member and the 8 do not.

**Not covered by this pass:**
- the session-data-store delta (it passed validation, but I did not review it);
- the substance of the three ADDED requirements beyond their number clause;
- the message counts' text form, which is still open (`michael-orientation.md` §5).