# Spec Delta

## ADDED Requirements

### Requirement: The notice's subscriptions and its timer exist only while a placed format can name `$notice`

The feed MUST subscribe to the notice events, and the store MUST hold a timed datum's repaint, only
while some placed instrument's formats can name `$notice`. That covers its top-level format and every
threshold's own, for a shipped, custom or provided instrument. With no such format the extension MUST
NOT subscribe to those events, MUST NOT scan session entries for a notice, MUST NOT hold a timer, and
MUST take no visible time from the composition root. Source: `michael-council-rulings.md` M3.

#### Scenario: No placed format names the notice

- **WHEN** no placed instrument's formats name `$notice`
- **THEN** no notice event is subscribed, no session entry is scanned for a notice, and no notice timer
  is held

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
- **THEN** the document is rejected, because the instrument no longer takes the option

### Requirement: A timed datum carries the instant its value last changed

The store MUST hold each datum's last-change instant, stamped once from the clock the composition
root supplies. The store MUST NOT hide the datum: it holds it until a newer one replaces it or the
session is replaced. Every sample MUST carry `sampledAt`, read once per render and unknown after
disposal. The data home MUST NOT reach for a clock itself. Source: `michael-council-rulings.md` M3.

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

## REMOVED Requirements

### Requirement: The notice's subscriptions and its timer exist only for a placed cell

**Reason**: The gate no longer follows the cell's instrument name. A placed instrument's formats
decide whether the notice path runs, so both the title and the text no longer hold.

**Migration**: The replacement is "The notice's subscriptions and its timer exist only while a placed
format can name `$notice`" in this delta.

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
