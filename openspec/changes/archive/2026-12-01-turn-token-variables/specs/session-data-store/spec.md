# Spec Delta

## ADDED Requirements

### Requirement: The store holds the latest response's usage

The store MUST hold the four token counts of the session's latest response, the assistant message last in append order on any branch, derived by the entry scan the token totals use and held until a later response replaces them. It MUST NOT add usage a tool result, a `usage` entry, a compaction or a branch summary carries. With no assistant message, or a latest one carrying no usage, it reads unknown, never zero or an earlier response's counts. Source: `owner-rulings.md` R2, R3, R5.

#### Scenario: A session's first response

- **WHEN** the session's entries hold one assistant message carrying usage and no other
- **THEN** the store holds that message's input, output, cache-read and cache-write counts

#### Scenario: Before any response

- **WHEN** a session holds no assistant message, as a new session does
- **THEN** the store reads the latest response's usage as unknown, distinguishable from four zeros

#### Scenario: A later response replaces it

- **WHEN** a second assistant message is appended after the one the store holds
- **THEN** the store holds the second's counts and not the first's

#### Scenario: A latest response carrying no usage

- **WHEN** the assistant message last in append order carries no usage and an earlier one does
- **THEN** the store reads the latest response's usage as unknown, not the earlier one's counts, and
  the read does not throw

#### Scenario: Between two turns

- **WHEN** a turn runs and its response has not arrived, after an earlier response was appended
- **THEN** the store still holds the earlier response's counts, because the latest response the session holds is still that one

#### Scenario: A tool result carrying usage

- **WHEN** after the response a tool result, a `usage` entry, a compaction and a branch summary are
  appended, each carrying usage
- **THEN** the store still holds the response's four counts alone, because the session totals are
  what count those

#### Scenario: A turn that reports zeros

- **WHEN** a turn ends aborted or in error and the host appends an assistant message whose usage is
  all zeros
- **THEN** the store holds four zeros, so the figures replace the previous response's rather than keep
  them

#### Scenario: A session replacement

- **WHEN** the host starts a session after resume, fork or reload whose last assistant message is
  followed by a tool result and a compaction
- **THEN** the store holds that message's counts, because it re-seeds its usage-derived datums from
  the session's entries

#### Scenario: A branch move

- **WHEN** the host moves the leaf with `/tree` and appends no message
- **THEN** the store keeps the counts it held, because the latest response is the last assistant
  message in append order, whichever branch the leaf is on

## MODIFIED Requirements

### Requirement: The store holds the data its instruments display

The store MUST hold the data the extension's instruments display, and any datum a displayed form is derived from, as distinct datums rather than composed values. Every requirement in this spec binds only the datums the store holds: a datum enters when a variable shows it or derives from it, and leaves when none does. A datum an instrument needs MUST be added to the store, not to the instrument. Source: `owner-rulings.md` R1; 2026-11-30's ruling that any instrument may name any variable.

#### Scenario: The datums the shipped instruments display

- **WHEN** the shipped instruments and the store are inspected together
- **THEN** every datum a shipped instrument displays or derives a form from is one the store holds

#### Scenario: The datums the variables use

- **WHEN** Jefferson's shared variables and the store are inspected together
- **THEN** every datum a variable shows or derives its text or a form from is one the store holds, and
  the store holds no datum that no variable uses

#### Scenario: A datum an instrument displays

- **WHEN** an instrument displays a datum
- **THEN** the store holds that datum and keeps it current

#### Scenario: A datum no instrument displays

- **WHEN** the host exposes a datum that no variable uses, such as the provider count or the active
  tools
- **THEN** the store does not hold it, and takes no subscription for it

#### Scenario: An instrument needs a datum the store does not hold

- **WHEN** a new instrument would display a datum the store does not hold
- **THEN** that datum is added to the store, and the instrument still only reads

### Requirement: A pushed change that alters displayed data results in a repaint

When a change the store receives alters a datum the store holds, the store MUST request a repaint itself; a repaint MUST NOT depend on the consumer noticing the change. When the change alters no datum the store holds, no repaint is requested. A change the store learns of only by reading the host — a turn boundary that alters one of the token and cost totals or the latest response's usage — MUST likewise request a repaint, and MUST NOT rely on the host repainting for its own reasons.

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

#### Scenario: No held datum changes

- **WHEN** the store receives an update that alters no datum the store holds
- **THEN** no repaint is requested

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

- **WHEN** a render reads the context usage, the token totals, the cost total or the latest
  response's usage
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

- **WHEN** the host appends a `usage`, compaction or branch-summary entry, which moves the leaf id
  it reports and fires no turn boundary
- **THEN** the next render's scan sees it, because the scan is keyed on the leaf and not on the
  boundary

#### Scenario: Two renders over one session's entries

- **WHEN** two renders read the token totals and the latest response's usage with neither the session
  id nor the leaf id moved between them
- **THEN** the host's entries are scanned once, and both renders read the same totals and the same
  latest response's usage
