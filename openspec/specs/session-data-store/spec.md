# session-data-store Specification

## Purpose
One place holding the session and system data a cell can display, kept current behind the scenes
so an instrument only reads it.

## Requirements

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

### Requirement: A read is synchronous and total

Every read from the store MUST return synchronously. A read MUST NOT block, await, request a
repaint, or throw — including before the first value has arrived, while a session is being
replaced, and after the session that supplied the data is gone.

#### Scenario: Reading before any data arrives

- **WHEN** a read happens before the store has received any value for that datum
- **THEN** the read returns, synchronously, and does not throw

#### Scenario: Reading while the session is being replaced

- **WHEN** a read happens after the previous session was torn down and before the new one has
  supplied anything
- **THEN** the read returns, synchronously, and does not fail

#### Scenario: Reading after the footer is disposed

- **WHEN** a read happens after the store was released
- **THEN** it returns unknown, synchronously, without touching the released session

### Requirement: Unknown is a distinguished value

A datum the store has no value for MUST read as unknown, distinguishable from an empty string, from
zero and from false. The store MUST NOT substitute an empty string, a zero, a false, or a stale value
for unknown.

#### Scenario: A datum with no value yet

- **WHEN** an instrument reads a datum the store cannot supply
- **THEN** it reads unknown, not an empty string and not zero

#### Scenario: A datum whose value is genuinely empty

- **WHEN** a datum is supplied with an empty value
- **THEN** the read yields that empty value, distinguishable from unknown

#### Scenario: A datum whose value is genuinely false

- **WHEN** a provider reports `false` for a boolean field
- **THEN** the provider's resolver receives false, distinguishable from unknown

### Requirement: Freshness never exceeds the host's delivery

The store MUST state each datum's freshness and MUST NOT claim more than the host delivers. It MUST read the model, thinking level and working directory at session start, the first two again at `model_select` and `thinking_level_select`, and context usage and pi's settings every render. It MUST derive the compaction limit only when its settings, model or window change, and MUST key the entry scan and the compaction count on the session and leaf ids, walking the branch only when they move.

#### Scenario: A session is restored

- **WHEN** the host restores a session and reports no model or thinking-level selection
- **THEN** the store holds the restored session's model and thinking level, because it read them at session start

#### Scenario: A model selection is pushed

- **WHEN** the host reports a model selection through `model_select`
- **THEN** the store holds the newly selected model from that push on, and claims nothing fresher

#### Scenario: A thinking-level selection is pushed

- **WHEN** the host reports a thinking-level selection through `thinking_level_select`
- **THEN** the store holds the newly selected thinking level from that push on, and claims nothing fresher

#### Scenario: A usage-derived datum at sample time

- **WHEN** a render reads the context usage or any datum the entry scan yields
- **THEN** the value is the one the host exposes at the start of that render, the store claims nothing fresher, and a null the host reports stays unknown rather than becoming zero

#### Scenario: A context usage that changes with no append

- **WHEN** the host's context usage changes with nothing appended to the session — a model selection changing the window it reports
- **THEN** the next render's sample reads the changed value, because the usage is read per sample and not frozen between invalidations

#### Scenario: A turn boundary

- **WHEN** the host reports a turn boundary, appending the entries that boundary recorded
- **THEN** the leaf id the host reports has moved, so the next render's scan is recomputed; the boundary is a repaint trigger and not what makes the scan current

#### Scenario: A compaction setting changes with no append

- **WHEN** `/settings` turns automatic compaction off between two renders and back on later, with nothing appended
- **THEN** each sample reads pi's live settings, so the limit reads unknown and then known again, with no reload

#### Scenario: A settings file edited by hand

- **WHEN** `settings.json` is edited while pi runs and pi announces no settings change
- **THEN** every sample reads pi's settings afresh and compares them with the key the limit was derived from, so the edit arrives when pi next reads the file, at `/reload`, which Joel observes

#### Scenario: A model selection moves the override and the window

- **WHEN** the host reports a model selection whose model carries its own `reserveTokens` and whose window differs from the previous model's
- **THEN** the next render's limit uses that override and that window, because both follow the selected model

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

### Requirement: Every read in one render observes one state

Every read the store serves during one `render(width)` MUST observe store state as of the start of
that render, and an update the store receives MUST become visible no earlier than the next render.
No cell may observe a half-applied update, and two cells reading one datum in one render MUST agree.

#### Scenario: A render begins

- **WHEN** a render starts and lays out a row's cells
- **THEN** every read in that render observes the store as of the start of that render, and an
  update that arrives afterwards becomes visible no earlier than the next render

#### Scenario: Two cells, one datum

- **WHEN** two cells in the same render read the same datum
- **THEN** they read the same value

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

### Requirement: Every subscription is released when the footer is disposed

The store MUST release every subscription and callback it holds when the footer is disposed, which
the host does when it replaces or clears the footer. After disposal no callback of the store may
run, and the store MUST NOT request a repaint.

#### Scenario: The footer is disposed

- **WHEN** the host disposes the footer the store belongs to
- **THEN** the store holds no subscription and requests no repaint

#### Scenario: A reload

- **WHEN** the extension reloads and the host clears the footer
- **THEN** every subscription the store took is released rather than left running

### Requirement: A new datum enters the store and the feed, never an instrument

A datum the host provides and no instrument yet displays MUST enter through the store's reading and the feed's wiring: the feed seeds it, pushes it or supplies the reader the store samples. An instrument MUST NOT read host state, subscribe to a host event or hold the datum itself. Every subscription the feed takes for it MUST be released with the others. A host value that means none, a null branch, an unnamed session or an empty status set, MUST reach the store as unknown.

#### Scenario: An instrument added for a new datum

- **WHEN** an instrument is added for a datum the store did not hold
- **THEN** the store holds the datum, the feed supplies it, and the instrument's resolver reads it from the store alone

#### Scenario: A subscription for the new datum

- **WHEN** the feed subscribes to a host event for a new datum and the footer is disposed
- **THEN** that subscription is released with the feed's others and no callback for it runs afterwards

### Requirement: The git branch is seeded once and pushed on change

The store MUST hold the git branch the host reports, read once when the footer is installed and replaced when the host announces a branch change. A read of the store MUST NOT ask the host for the branch. A `null` branch MUST be held as unknown, and `detached` as the text `detached`. A change MUST request a repaint only when the branch differs from the held one.

#### Scenario: The footer installs

- **WHEN** the footer is installed and the host reports `main`
- **THEN** the store holds `main` before the first render, and no later sample asks the host for the branch

#### Scenario: The branch changes

- **WHEN** the host announces a branch change and now reports `feature/x`
- **THEN** the store holds `feature/x` and a repaint is requested

#### Scenario: A change to the same branch

- **WHEN** the host announces a branch change and reports the branch the store already holds
- **THEN** no repaint is requested

#### Scenario: Outside a repository

- **WHEN** the host reports `null`
- **THEN** the store holds the branch as unknown

#### Scenario: The footer is disposed

- **WHEN** the footer is disposed and the host later announces a branch change
- **THEN** no callback of the store runs, and no repaint is requested

### Requirement: The session name is seeded and pushed on change

The store MUST hold the session's name, read when the session starts and replaced when the host reports `session_info_changed`, using the name that event carries. A session with no name, or an event whose name is undefined, MUST leave the datum unknown. A change MUST request a repaint only when the name differs from the held one.

#### Scenario: A session starts with a name

- **WHEN** a session starts that already has the name `refactor footer`
- **THEN** the store holds `refactor footer`

#### Scenario: The session is named

- **WHEN** the host reports `session_info_changed` with the name `docs`
- **THEN** the store holds `docs` and a repaint is requested

#### Scenario: The name is cleared

- **WHEN** the host reports `session_info_changed` with an undefined name
- **THEN** the store holds the name as unknown and a repaint is requested

#### Scenario: A session is replaced

- **WHEN** the host replaces the session with an unnamed one
- **THEN** the store does not hold the previous session's name

### Requirement: Extension statuses are read once per render sample

The store MUST read the host's extension statuses once per render sample and hold them as the host reports them, raw. An empty set MUST read as unknown. The store MUST claim no freshness beyond the last render the host requested, and MUST NOT poll.

#### Scenario: A status is set between two renders

- **WHEN** an extension sets a status and the host requests a render
- **THEN** that render's sample holds the new status

#### Scenario: Statuses cleared on a session switch

- **WHEN** the host clears every status while replacing the session
- **THEN** the next sample reads the statuses as unknown

#### Scenario: Two cells, one render

- **WHEN** two cells read the statuses in one render
- **THEN** the host is asked once and both cells read the same text

### Requirement: The home directory is held beside the working directory

The store MUST hold the home directory of the user pi runs as, read once when the session starts from the host process, and MUST NOT run a command or read the terminal to get it. When the process reports an empty string, or the lookup throws, the store MUST hold it as unknown. A consumer MUST NOT read the environment itself.

#### Scenario: The home directory is read at session start

- **WHEN** a session starts
- **THEN** the store holds the home directory the host process reports, and takes no subscription for it

#### Scenario: No home directory

- **WHEN** the host process reports an empty string as the home directory, or the lookup throws
- **THEN** the store holds it as unknown, the session still starts, and a read does not throw

### Requirement: The footer's host data is attached once and released with the feed

The footer-only host data, the branch and the extension statuses, reaches the store through one attachment the feed offers when the footer is built, because that data exists only inside the footer's construction. The attachment MUST seed the branch, subscribe to branch changes and supply the statuses reader. Its subscription MUST be released with the feed's others, and an attachment after the release MUST take none. A second attachment MUST release the first's.

#### Scenario: The footer is built

- **WHEN** the host builds the footer with its footer data
- **THEN** the store holds the branch, a branch change repaints, and the statuses are read each sample

#### Scenario: The footer is built after the release

- **WHEN** the feed was released and a footer is then built
- **THEN** no branch subscription is taken and no repaint is requested

#### Scenario: The footer is built twice

- **WHEN** the host builds the footer a second time without a release between
- **THEN** the first build's branch subscription is released and only the second's runs

#### Scenario: No footer data

- **WHEN** no footer has been built
- **THEN** the branch and the statuses read as unknown

### Requirement: The store holds the notice a notice instrument shows

The store MUST hold the notice the extension shows, its kind, the values its format's variables show
and the instant it last changed. It MUST read the notice as unknown, not as an empty string, before a
notice arrives and after the session is replaced. A notice MUST arrive from a host event the feed
subscribes to, never from a read the store makes on its own. Any instrument whose format names
`$notice` MAY read it.

#### Scenario: A notice arrives

- **WHEN** the host reports an event that carries a notice
- **THEN** the store holds that notice's kind, values and last-change instant before the next render,
  requests a repaint for the arrival, and any instrument whose format names `$notice` reads them from
  the store alone

#### Scenario: No notice is showing

- **WHEN** no notice has arrived, or the session was replaced
- **THEN** the store reads the notice as unknown, distinguishable from an empty notice, and a notice
  whose instant has passed stays held

### Requirement: A notice comes from the event that carries its kind

The feed MUST take each notice from the host event that carries it: a cache miss and dropped
thinking blocks from `message_end`, compaction usage from `session_compact`, branch-summary usage
from `session_tree`. Each subscription MUST be released with the feed's others, and no notice MUST
come from a read the store schedules.

#### Scenario: A miss on an assistant message

- **WHEN** `message_end` reports an assistant message that paid for a cache miss
- **THEN** the notice the store holds is a cache miss

#### Scenario: A message that carries no notice

- **WHEN** `message_end` reports a user, tool-result or custom message, or an assistant message whose
  stop reason is `aborted` or `error`
- **THEN** the store takes no notice from it, as pi's own notice takes none

#### Scenario: A compaction ends

- **WHEN** `session_compact` reports a compaction entry carrying usage
- **THEN** the store holds a compaction notice carrying that usage

#### Scenario: A branch summary ends

- **WHEN** `session_tree` reports a branch-summary entry carrying usage
- **THEN** the store holds a branch-summary notice carrying that usage

#### Scenario: A cache warm completes

- **WHEN** a cache warm completes
- **THEN** the store takes no notice for it, because no extension event carries a completed warm and
  this change does not show a warm

### Requirement: One notice shows at a time and a newer replaces it

The store MUST hold one notice at a time. A notice that arrives while another is held MUST replace it,
MUST carry its own last-change instant from its own arrival, and MUST leave no repaint for the replaced
notice surviving the render its arrival requests. When one `message_end` carries a dropped-thinking
notice and a cache miss, the cache miss MUST be the one that stays and the dropped-thinking notice is
lost.

#### Scenario: A newer notice replaces the shown one

- **WHEN** a second notice arrives while a first is held
- **THEN** the store holds the second with its own instant, and no repaint for the replaced notice
  survives the render the second's arrival requests

#### Scenario: The newer notice runs its full time

- **WHEN** a second notice arrives 8 seconds into a first notice's 10 seconds
- **THEN** the second shows for its whole 10 seconds, counted from its own arrival

#### Scenario: One message that carries two notices

- **WHEN** one `message_end` yields a dropped-thinking notice and a cache miss
- **THEN** the store holds the cache miss, and no thinking notice shows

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

### Requirement: A cache-miss notice carries the variant pi gives it

A cache-miss notice MUST carry the variant pi gives it: a model change, an idle of at least pi's
five-minute TTL, or neither. A model change MUST take precedence over an idle.

#### Scenario: A miss after a model switch

- **WHEN** a miss lands on the first turn after a model change
- **THEN** the notice's variant is the model change

#### Scenario: A miss after an idle

- **WHEN** a miss lands after at least pi's five-minute TTL with no model change
- **THEN** the notice's variant is the idle, in whole minutes

#### Scenario: A miss after both

- **WHEN** a miss lands after a model change and after an idle longer than pi's TTL
- **THEN** the notice's variant is the model change

### Requirement: A dropped-thinking notice shows only when its count rises

A dropped-thinking notice MUST show only when the count pi derives for the message exceeds the count on
the branch's previous assistant message, so a later turn that repeats the same count MUST NOT show it
again. The notice MUST carry that count as a bare number, and its kind MUST name the noun.

#### Scenario: The count rises

- **WHEN** a message drops two thinking blocks and the previous assistant message dropped none
- **THEN** the store holds a dropped-thinking notice for two blocks

#### Scenario: The count repeats

- **WHEN** a message drops the same count as the previous assistant message
- **THEN** the store holds no dropped-thinking notice

#### Scenario: A count of one

- **WHEN** a message drops exactly one thinking block and the branch's previous assistant message
  dropped none
- **THEN** the store holds a `thinkingOne` notice whose `$blocks` value is `1`

### Requirement: The store requests one repaint at a timed datum's instant

The store MUST request exactly one repaint at the earliest instant at which a showing
`$timed(name, seconds)` piece's time runs out, for any variable the piece names. It MUST re-arm for the
time left when its callback fires early, and MUST NOT poll. It asks the host nothing to do it, so the
repaint makes no datum fresher than the host delivered. While no piece shows it holds no pending
repaint: the empty set requests nothing.

#### Scenario: One repaint at the instant

- **WHEN** the store schedules the repaint for a notice and the clock reaches its instant
- **THEN** exactly one repaint is requested

#### Scenario: An early fire

- **WHEN** the scheduled callback fires before the instant
- **THEN** the store re-arms for the time left and requests no repaint

#### Scenario: Nothing is asked of the host

- **WHEN** the store schedules or fires the repaint
- **THEN** it reads nothing from the host to do it, and the repaint makes no datum fresher than the
  host delivered

#### Scenario: No timed datum, no timer

- **WHEN** no timed piece is showing, so no timed datum's instant is pending
- **THEN** the store holds no pending repaint, because the empty set requests nothing

#### Scenario: A sample outside a render keeps the pending repaint

- **WHEN** a timed piece shows, a turn then ends with no change to the totals, and the clock reaches
  the piece's instant
- **THEN** exactly one repaint is requested, because only a render changes the pending repaint

#### Scenario: A timed piece over a datum other than the notice

- **WHEN** the only placed format is `$timed(model, 5)`, no placed format names `$notice`, and the
  model changes
- **THEN** no notice event is subscribed, one repaint is requested at the instant five seconds after
  the change, and in that render the piece renders nothing

### Requirement: A pending repaint is cleared with the release

The store MUST hold no pending repaint after the footer is disposed, and the extension MUST run that
same release when the session shuts down, because the host does not dispose the footer on every
reload. After the release no scheduled callback MUST request a repaint or touch a context the host has
invalidated.

#### Scenario: The footer is disposed mid-notice

- **WHEN** the host disposes the footer while a notice is held
- **THEN** no scheduled callback survives and no repaint follows

#### Scenario: A shutdown that disposes no footer

- **WHEN** the session shuts down without the host clearing the footer, as `ctx.reload()` does
- **THEN** the release runs then, so no callback fires into the invalidated session

### Requirement: A declared provider field is store data

A field a registration declares MUST be store data: it enters by that provider's report and by nothing
else, it reads unknown until it is reported, a report that changes it MUST request one repaint, a
report of the same value MUST request none, and it MUST NOT survive a session replacement. Source:
`owner-rulings.md` (2026-11-15, Jefferson owns the store); `council.md`.

#### Scenario: A report while the footer is idle

- **WHEN** a provider reports a new value and no other host activity follows
- **THEN** the next render shows it, because the report asked for that render

#### Scenario: A report of the same value

- **WHEN** a provider reports the value it already reported
- **THEN** no repaint is requested

#### Scenario: A field before any report

- **WHEN** a registration declares a field nobody has reported
- **THEN** it reads unknown, not an empty string, not zero and not false

#### Scenario: A session replacement

- **WHEN** the session is replaced and the provider reports again in the new one
- **THEN** only the new value is read, and nothing the previous session reported survives

### Requirement: The notice's subscriptions exist only while a placed format can name `$notice`

The feed MUST subscribe to the notice events only while a placed instrument's formats can name
`$notice` — its top level, a threshold's own, or its default — from the moment one is bound until the
feed's release. With no such format it MUST NOT subscribe, scan entries for a notice, or take visible
time from the root. The store's pending repaint is separate: "The store requests one repaint at a timed
datum's instant" holds it. Source: `michael-council-rulings.md` M3.

#### Scenario: No placed format names the notice

- **WHEN** no placed instrument's formats name `$notice`
- **THEN** no notice event is subscribed and no session entry is scanned for a notice

#### Scenario: A custom instrument names the notice

- **WHEN** a document defines `llm` with a format naming `$notice` and a row places it
- **THEN** the feed subscribes to `message_end`, `session_compact` and `session_tree` for it

#### Scenario: A threshold's own format names the notice

- **WHEN** a placed instrument's top-level format does not name `$notice` and a threshold's own format
  does
- **THEN** the feed subscribes to the notice events, because the placed instrument's formats can name
  the notice

#### Scenario: A document the configuration rejects

- **WHEN** the configuration rejects the document, so the default row renders
- **THEN** no placed format names `$notice`, the extension takes no visible time, and no notice event
  is subscribed

#### Scenario: A held instrument binds later

- **WHEN** a document defines `llm` with the format `$timed(notice, 8) $taiknr.saved`, taiknr registers
  after the read, and then a notice arrives
- **THEN** the feed subscribed when `llm` bound, and `llm` shows the notice

#### Scenario: A held instrument that never binds

- **WHEN** a document defines `llm` with the format `$timed(notice, 8) $taiknr.saved`, no other placed
  format names `$notice`, and taiknr's registration is refused
- **THEN** no notice event is subscribed and no session entry is scanned for a notice, because `llm`
  never binds

#### Scenario: An unplaced instrument binds later

- **WHEN** the `instruments` block configures `taiknr.savings` with the format `$timed(notice, 8)`, no
  row places it and no other placed format names `$notice`, and taiknr registers after the read
- **THEN** no notice event is subscribed and no session entry is scanned for a notice, because the
  instrument that bound is placed in no row

### Requirement: The store's visible time comes from the format's `$timed`

The store MUST take a timed datum's visible time from the number the format writes in
`$timed(name, seconds)`, not from a document's `notice` declaration. A document's `seconds` no longer
reaches the store. The data home MUST NOT read configuration. Source: `michael-council-rulings.md`
M3; Joel's 2026-11-30 answer.

#### Scenario: A format's `$timed` number

- **WHEN** a placed instrument's format writes `$timed(notice, 8)` and a notice arrives
- **THEN** the timed piece shows the notice for eight seconds, counted from the notice's last change

#### Scenario: No `seconds` option

- **WHEN** a document writes `seconds` on the `notice` instrument
- **THEN** no visible time reaches the store, because `statusline`'s “The retired option” refuses the
  document and the data home reads no configuration

### Requirement: A timed datum carries the instant its value last changed

The store MUST hold each reading's last-change instant, stamped from the clock the composition root
supplies when it first holds that value, and each Jefferson variable carries the instant of the reading
it shows. The store MUST NOT hide the datum: it holds it until a newer one replaces it. Every sample
MUST carry `sampledAt`, read once per render and unknown after disposal. The data home MUST NOT reach
for a clock itself. Source: `michael-council-rulings.md` M3.

#### Scenario: The instant passes

- **WHEN** a render's `sampledAt` is at or after a notice's last-change instant plus the format's
  seconds
- **THEN** the store still holds the notice with its instant, and the timed visual is what stops
  showing it

#### Scenario: One instant per render

- **WHEN** two timed pieces read the sample in one render
- **THEN** both read the same `sampledAt`

#### Scenario: A value changes

- **WHEN** a notice arrives and replaces an earlier one
- **THEN** the store stamps the new instant from the new arrival, and the timed piece counts from it

#### Scenario: A value present when the session starts

- **WHEN** the only placed format is `$timed(model, 5)` and the store is created holding
  `claude-opus-4`
- **THEN** the piece shows for five seconds from the store's creation and then renders nothing, because
  the seed is the value's first change

#### Scenario: A pulled value read again unchanged

- **WHEN** `$timed(contextTokens, 5)` is placed and later samples read the same token count
- **THEN** the piece renders nothing from five seconds after the count first arrived, because a value
  read again unchanged keeps its instant

#### Scenario: One number of a reading changes

- **WHEN** the context usage's token count changes and its window does not
- **THEN** `$timed(contextTokens, 5)` shows again for five seconds, and `$timed(contextWindow, 5)` does
  not

#### Scenario: A status changed in place

- **WHEN** `$timed(status, 5)` is placed, an extension's status `job` reads `running` when the store is
  created, and a minute later the extension sets it to `done` in the same host map
- **THEN** the piece shows `done` for five seconds from the first sample that reads it, because the
  store compares against its own copy of the statuses and never against the host's object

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

### Requirement: The store holds the compaction limit

The store MUST hold pi's automatic-compaction trigger point for the selected model: the context window the host reports minus the reserve pi resolves for it. It MUST NOT be clamped, so a reserve at or above the window leaves zero or below. It MUST read unknown with no context usage, with automatic compaction off, when pi refuses a setting, and after release. A refused setting MUST NOT throw. Source: `michael-orientation.md` S2, S6, S9; `research-chidi.md` Q1, Q3.

#### Scenario: The reserve in force

- **WHEN** the selected model carries its own `reserveTokens` override, a second model names only the ordinary setting, and a third names neither
- **THEN** each limit is that model's window minus that reserve, because pi resolves an override before the setting and the setting before its default

#### Scenario: A reserve at or above the window

- **WHEN** pi resolves a 400,000-token reserve for a 200,000-token window
- **THEN** the limit carries −200,000 and reads as known, because pi clamps no reserve and compacts at every check past a limit at or below zero

#### Scenario: A reserve equal to the window

- **WHEN** pi resolves a 200,000-token reserve for a 200,000-token window
- **THEN** the limit carries 0 and reads as known, never unknown, because pi compacts at every check

#### Scenario: No context usage

- **WHEN** the host reports no context usage, because no limits model applies
- **THEN** the limit reads unknown, not zero and not the window

#### Scenario: Automatic compaction off

- **WHEN** pi reports automatic compaction disabled
- **THEN** the limit reads unknown, not zero and not the window, because a trigger that never fires has no point

#### Scenario: Settings pi refuses

- **WHEN** an ordinary reserve is −1, `"x"` or 1.5, a `keepRecentTokens` is 1.5, or the selected model's `modelOverrides` entry is not an object or is invalid
- **THEN** the limit reads unknown, and the read does not throw, because pi's own resolution validates every field it reads

#### Scenario: An entry under another model

- **WHEN** a `modelOverrides` entry is invalid for a model that is not selected
- **THEN** the limit reads known, because pi validates only the selected model's key

#### Scenario: A render with nothing moved does not derive it again

- **WHEN** two renders sample with the same compaction settings, the same selected model and the same reported window
- **THEN** the limit is not derived again and both renders read the same number, because the settings are compared on every sample and the derivation runs only when its key moves

#### Scenario: A change derives it once

- **WHEN** the compaction settings, the selected model or the reported window changes between samples
- **THEN** the next sample derives the limit once from the new key, and the sample after it derives nothing

#### Scenario: Usage that returns at an unchanged key

- **WHEN** the host reports no context usage for one sample and then the same window again, with the same compaction settings and the same selected model
- **THEN** the limit reads unknown and then known at its earlier value, its last-change instant moves at each of those two samples, and it is not derived again, because a sample with no usage leaves the held derivation and its key untouched while unknown is a value of the reading

#### Scenario: After a compaction

- **WHEN** pi reports a null token count and a known window after a compaction
- **THEN** the limit stays known, because the window and the reserve are both known, and only the usage is missing

#### Scenario: Release

- **WHEN** the store is released and a reading is taken
- **THEN** the limit reads unknown and pi's settings are not read

### Requirement: The reserve is the one pi resolves

The reserve and `enabled` MUST be what pi's own resolution gives from the settings pi holds at that sample, `enabled` after pi's `?? true` default: a value pi accepts reads as pi reads it, and a refusal draws no warning. The trigger they feed, a disabled compaction has no limit and otherwise the window minus the reserve, copies pi's `shouldCompact` and is named beside pi's file, lines and version (1.4.0). Source: `michael-orientation.md` S6, S8, S9; `research-chidi.md` Q1, Q3.

#### Scenario: A truthy value stays on

- **WHEN** `compaction.enabled` is `"no"`
- **THEN** the limit reads known at the window minus the reserve, because `"no"` is truthy after pi's `?? true` default and pi keeps automatic compaction on

#### Scenario: A falsy value reads off

- **WHEN** `compaction.enabled` is `0` or `""`
- **THEN** the limit reads unknown, because pi's truthiness test reads both as off

#### Scenario: A null value reads on

- **WHEN** `compaction.enabled` is `null` or absent
- **THEN** the limit reads known at the window minus the reserve, because pi's `?? true` default resolves it to on

#### Scenario: No warning for a refused setting

- **WHEN** pi's resolution refuses a setting
- **THEN** the store holds the limit as unknown and the harness records no fault in `notified`, because pi reports its own error at its next compaction check and no warning from Jefferson reaches `ctx.ui.notify`

### Requirement: The store holds the branch's compaction count

The store MUST hold the number of `compaction` entries on the current branch, from the host's branch walk and never from the session-wide entries, as a whole number. With none, and with a null leaf and no entries, it reads `0`. It MUST read unknown only after release, and then no host reader is called. It MUST move with every leaf move the host reports, `/tree` included, and MUST take no subscription. Source: `michael-orientation.md` S3, S7; `research-chidi.md` Q5.

#### Scenario: A branch's compactions

- **WHEN** the current branch holds two `compaction` entries and the session holds a third on an abandoned branch
- **THEN** the count reads `2`, because a compaction off the branch never shaped the context the token figures measure

#### Scenario: A session with no compaction

- **WHEN** the session holds no `compaction` entry
- **THEN** the count reads `0`, distinguishable from unknown

#### Scenario: An empty session

- **WHEN** the host reports a null leaf and the session holds no entries
- **THEN** the count reads `0`, distinguishable from unknown, because a count of nothing is zero

#### Scenario: A leaf move

- **WHEN** the host moves the leaf with `/tree` to a branch holding one compaction, and later moves it back
- **THEN** the count reads `1` in the host's next render and `2` in the one after it, because the count moves with the leaf like every scan datum and nothing here requests a repaint

#### Scenario: An append no turn boundary announces

- **WHEN** pi appends a `compaction` entry and the host draws a render
- **THEN** that render's sample counts it, because the leaf id the host reports has moved

#### Scenario: No subscription for the count

- **WHEN** the only placed formats name the compaction count
- **THEN** the feed holds the subscriptions it holds when no format names it, and no `session_compact`

#### Scenario: Release

- **WHEN** the store is released and a reading is taken
- **THEN** the count reads unknown and the branch is not walked
