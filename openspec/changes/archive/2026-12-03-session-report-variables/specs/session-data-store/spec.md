# Spec Delta

## ADDED Requirements

### Requirement: The store holds the session's message counts

The store MUST hold the session's total, user, assistant, tool-call and tool-result counts, by pi's
rule: the total counts every message entry whatever its role, each role count counts that role, and a
tool call is a tool-call block in an assistant message. They come from the entry scan the token totals
use, under the same key, and take no subscription. A count reads `0` when nothing is counted.
Source: `owner-rulings.md` R1, R3; `research-chidi.md` Q1; `michael-orientation.md` S4, S8, T5.

#### Scenario: A message whose role no count names

- **WHEN** the session file holds a `message` entry whose role is none of `user`, `assistant` and
  `toolResult`, as the host's own system and `!command` messages are
- **THEN** the total counts it and no role count does, so the total is larger than the three role
  counts added together

#### Scenario: A message on another branch

- **WHEN** the session file holds a message entry off the current branch
- **THEN** the total and its role count include it, because the scan reads the whole file

#### Scenario: A custom message

- **WHEN** the session file holds a `custom_message` entry
- **THEN** no count includes it, because the host's own total counts entries of type `message` alone

#### Scenario: A tool call on an aborted response

- **WHEN** an assistant message whose stop reason is `aborted` carries tool-call blocks in its
  content
- **THEN** the tool-call count includes them, because the host counts them on every assistant message

#### Scenario: An assistant message whose content is not a list

- **WHEN** an assistant message's content is not a list of blocks
- **THEN** it adds no tool call, and the assistant and total counts still include it

#### Scenario: A session with nothing to count

- **WHEN** the session holds no message entry
- **THEN** every count reads `0`, distinguishable from unknown

#### Scenario: No subscription for the counts

- **WHEN** the only placed formats name message counts and re-billing figures
- **THEN** the feed holds the subscriptions it holds when no format names them, and no `message_end`

### Requirement: A cache miss is the miss pi's own rule names

The store MUST count a cache miss where pi's own scan does, over the session's entries in append order
on every branch: a turn's prompt against the previous request, an assistant message or a cache-warm
usage entry, with pi's noise floor, its resets at a compaction and a branch summary, and its price,
the message's own cache-read rate or, when it read none, its model's. Each constant MUST be named once
beside pi's file and line. Source: `research-chidi.md` Q3; `michael-orientation.md` T1.

#### Scenario: A partly cached turn

- **WHEN** the previous request's prompt was 50,000 tokens, and the turn reads 30,000 tokens from
  cache for $0.009, sends 2,000 as input for $0.006 and writes 18,000 to cache for $0.0675
- **THEN** it misses 20,000 tokens, priced at its own paid rate less its own cache-read rate: $0.0675

#### Scenario: A past miss's own price

- **WHEN** a missed message read nothing from cache, and the provider and model it names are known
- **THEN** its price uses that model's cache-read rate, not the rate of the model selected now

#### Scenario: A model the registry does not know

- **WHEN** a missed message read nothing from cache, and no model the host knows has the provider and
  model it names
- **THEN** its cache-read rate is `0`, as pi's own rule reads it, so the miss is priced at its paid
  rate, and the tokens and the count include it as usual

#### Scenario: An assistant message carrying no usage

- **WHEN** an assistant message in the session carries no usage
- **THEN** no miss is counted for it, the previous request stays as it was, and the read does not
  throw, where pi's own scan would

### Requirement: The store holds the session's cache re-billing

The store MUST hold the session's cache re-billing pi's report shows, as dollars, tokens and a count,
summed over every miss “A cache miss is the miss pi's own rule names” counts, from the entry scan the
token totals use, under the same key. Source: `owner-rulings.md` R1, R3; `research-chidi.md` Q3, Q4;
`michael-orientation.md` T2.

#### Scenario: A miss the notice never showed

- **WHEN** a turn's miss clears pi's noise floor but not the notice's display gate
- **THEN** the count, the tokens and the dollars include it, and the store holds no notice for it

#### Scenario: A miss on an aborted response

- **WHEN** an assistant message whose stop reason is `aborted` reports a miss
- **THEN** the figures include it, because the rule counts it and only the notice skips the response

#### Scenario: A session with no miss

- **WHEN** no turn in the session missed
- **THEN** the dollars and the tokens read `0` and the count reads `0`

#### Scenario: A price that changes with no append

- **WHEN** a past miss read nothing from cache, and the host's cache-read rate for its model changes
  while nothing is appended
- **THEN** the dollars keep the rate the last scan read until an append moves the leaf, because the
  host announces no price change

## MODIFIED Requirements

### Requirement: A cache-miss notice is the miss pi's own notice names

The store MUST hold a cache-miss notice for the turns pi's transcript notice would flag and for no
others: a miss “A cache miss is the miss pi's own rule names” counts that also clears pi's display
gate, with its five-minute TTL measured from one request to the next. Each constant MUST be named once
beside pi's file and line.

#### Scenario: A miss under the display gate

- **WHEN** a turn's miss clears pi's noise floor but not its display gate
- **THEN** the store holds no cache-miss notice for it

#### Scenario: A cache-warm entry before the turn

- **WHEN** the previous request in the session is a cache-warm usage entry
- **THEN** the miss rule measures the turn against that entry, so the turn is not read as the first of
  a session, though no warm notice shows for it

#### Scenario: A turn with no miss to count

- **WHEN** a turn is the first of a session, follows a reset, or reports no cache activity in a
  session that never reported any before
- **THEN** no miss is counted for it

#### Scenario: A compaction between two turns

- **WHEN** a compaction or a branch summary sits between two turns
- **THEN** no miss is counted across it, because pi's own scan resets there

#### Scenario: A previous request taken as the message ends

- **WHEN** a cache-warm entry or a compaction is appended and the next assistant message ends before
  any render
- **THEN** the notice measures that message against the entries as they stand when it ends, not
  against the entries the last render read

### Requirement: Freshness never exceeds the host's delivery

For every datum it holds, the store MUST state how current that value is, and MUST NOT claim
freshness greater than the host's own delivery. The model, the thinking level and the working
directory MUST be read at session start, and the model and thinking level updated from the host's
`model_select` and `thinking_level_select` pushes. The context usage MUST be read once per render
sample; the entry scan MUST be keyed on the session and leaf ids the host reports, which every
append moves.

#### Scenario: A session is restored

- **WHEN** the host restores a session and reports no model or thinking-level selection
- **THEN** the store holds the restored session's model and thinking level, because it read them at
  session start

#### Scenario: A model selection is pushed

- **WHEN** the host reports a model selection through `model_select`
- **THEN** the store holds the newly selected model from that push on, and claims nothing fresher

#### Scenario: A thinking-level selection is pushed

- **WHEN** the host reports a thinking-level selection through `thinking_level_select`
- **THEN** the store holds the newly selected thinking level from that push on, and claims nothing
  fresher

#### Scenario: A usage-derived datum at sample time

- **WHEN** a render reads the context usage or any datum the entry scan yields
- **THEN** the value is the one the host exposes at the start of that render, the store claims
  nothing fresher, and a null the host reports stays unknown rather than becoming zero

#### Scenario: A context usage that changes with no append

- **WHEN** the host's context usage changes with nothing appended to the session — a model selection
  changing the window it reports
- **THEN** the next render's sample reads the changed value, because the usage is read per sample
  and not frozen between invalidations

#### Scenario: A turn boundary

- **WHEN** the host reports a turn boundary, appending the entries that boundary recorded
- **THEN** the leaf id the host reports has moved, so the next render's scan is recomputed; the
  boundary is a repaint trigger and not what makes the scan current

### Requirement: Expensive derivations are bounded and invalidated by name

A value the store derives — from its datums or a synchronous host read at sample time — MUST be
derived at most once per render, reused by every read in that render, and recomputed only on one of
the store's named invalidations, each named for its cause. The entry scan MUST be keyed on the
session and leaf ids the host reports, which every append moves, and dropped on a session
replacement; a turn boundary MUST NOT be its key, since usage, compaction and branch-summary appends
fire none.

#### Scenario: Two reads of a derived datum in one render

- **WHEN** two cells read the same derived datum during one render
- **THEN** it is derived once, and both reads return the same value

#### Scenario: A named invalidation

- **WHEN** a datum change the derivation is named after occurs
- **THEN** the derived value is recomputed on the next read, once

#### Scenario: A render with no invalidation

- **WHEN** a render happens and no named invalidation has occurred since the previous render
- **THEN** no derived value is recomputed

#### Scenario: An append no turn boundary announces

- **WHEN** the host appends a `usage`, compaction, branch-summary or `!command` entry, which moves the
  leaf id it reports and fires no turn boundary
- **THEN** the next render's scan sees it, because the scan is keyed on the leaf and not on the
  boundary

#### Scenario: Two renders over one session's entries

- **WHEN** two renders read every datum the entry scan yields with neither the session id nor the
  leaf id moved between them
- **THEN** the host's entries are scanned once, and both renders read the same value for every one
  of those datums

### Requirement: Store data does not survive a session replacement

After a session replacement — new, resume, fork, or reload — the store MUST hold nothing from the
previous session, and MUST re-seed the datums it holds from the current session. A derived value
MUST be dropped with it. A read MUST NOT touch a context captured from an earlier session, which the
host invalidates when it replaces the session.

#### Scenario: A new session starts

- **WHEN** the host replaces the session and the store is read
- **THEN** nothing from the previous session is read, and no read throws

#### Scenario: Re-seeding from the new session

- **WHEN** the host starts a session after a replacement
- **THEN** the store holds that session's provider, model, thinking level and working directory,
  and every datum the entry scan yields from that session's entries, and none of the previous
  session's values

#### Scenario: A derived total from the previous session

- **WHEN** the host replaces the session and a render reads the token totals or the cost total
- **THEN** nothing the previous session's entries contributed is in them

### Requirement: A pushed change that alters displayed data results in a repaint

When a change the store receives alters a datum it holds, the store MUST request a repaint itself, and
MUST NOT depend on the consumer noticing the change. A change that alters no held datum MUST request
none. A change it learns of only by reading the host — a turn boundary after which any datum the entry
scan yields differs from what the store last read — MUST likewise request one, and MUST NOT rely on the
host repainting for its own reasons.

#### Scenario: A displayed datum is pushed

- **WHEN** `model_select` or `thinking_level_select` reports a value a displayed instrument shows
- **THEN** a repaint is requested without the instrument or the cell asking for one

#### Scenario: A turn boundary alters a displayed total

- **WHEN** the host reports a turn boundary and the token and cost totals differ from what the store
  last read
- **THEN** a repaint is requested without the instrument or the cell asking for one

#### Scenario: A turn boundary alters only the latest response's usage

- **WHEN** the host reports a turn boundary and the response it appended reports all-zero usage, so
  the token and cost totals are what the store last read and the latest response's counts are not
- **THEN** a repaint is requested without the instrument or the cell asking for one

#### Scenario: A turn boundary brings the session's first response

- **WHEN** the store read the latest response's usage as unknown, and the host reports a turn boundary
  whose appended response reports all-zero usage, so the token and cost totals are what the store
  last read
- **THEN** a repaint is requested, because unknown to a value is a change

#### Scenario: A turn boundary after a second failed prompt

- **WHEN** a prompt fails, the host appends an assistant message reporting all-zero usage, a second
  prompt fails the same way, and the token and cost totals are what the store last read
- **THEN** a repaint is requested, because the user and assistant counts differ

#### Scenario: No held datum changes

- **WHEN** the store receives an update that alters no datum the store holds
- **THEN** no repaint is requested
