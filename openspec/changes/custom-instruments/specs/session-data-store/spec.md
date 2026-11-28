# Spec Delta

<!-- Part 2 of two. **This change assumes `shared-variables` (part 1)**: the store's shape, its instants
     and its one pending repaint are this part's whole delta, and part 1 leaves `data/` untouched, so
     each block below is written over the living text. -->

## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: The notice's subscriptions and its timer exist only for a placed cell

**Reason**: The gate no longer follows the cell's instrument name. A placed instrument's formats
decide whether the notice path runs, so both the title and the text no longer hold.

**Migration**: The replacement for the subscriptions is "The notice's subscriptions exist only while a
placed format can name `$notice`" in this delta, and the repaint that hides a timed piece is stated in
"The store requests one repaint at a timed datum's instant".

### Requirement: The store's visible time comes from the composition root

**Reason**: A visible time is now the number a format writes in `$timed(name, seconds)`, so the store
no longer takes it from the composition root.

**Migration**: The replacement is "The store's visible time comes from the format's `$timed`" in this
delta.

### Requirement: A timed datum carries the instant it shows until

**Reason**: A datum now carries the instant its value last changed, and the timed visual adds the
format's seconds to it. The stored shown-until instant is gone.

**Migration**: The replacement is "A timed datum carries the instant its value last changed" in this
delta.
