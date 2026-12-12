# Proposal

## Why

Joel runs a low compaction reserve so that summaries cover less, and he wants his context reading
measured against the point where pi compacts rather than against the whole window
(`owner-rulings.md` R2). Neither number is reachable today: pi hands an extension its compaction
settings and its context usage, Jefferson publishes neither a limit nor a count of compactions, and
a format cannot build the limit itself because `$calc` has no parentheses
(`michael-orientation.md` T2).

## What Changes

- `$compactionLimit` and `$compactions` join Jefferson's shared set under the `Context` heading it
  already has, so no ninth heading and no new painting colour (`michael-orientation.md` S1, S4,
  T11). A document's format and an extension's declaration name them wherever they name a Jefferson
  variable.
- `$compactionLimit` is pi's trigger point: the context window the host reports minus the reserve
  pi resolves for the selected model, the model's override, then the setting, then pi's default
  (`michael-orientation.md` S2, S6, S9). It is not clamped, so a reserve at or above the window
  leaves zero or a negative, which is the arithmetic by which pi compacts at every check (T7). A
  negative limit writes compactly behind a hyphen-minus (`-400k`, and the example ratio writes
  `-25` in `en-US`), and at a limit of exactly zero the limit writes `0`, the ratio reads `?`, and
  a bar draws an empty track with its label (council.md, Michael's rulings 3 and 4).
- The limit is unknown in four cases: no context usage, automatic compaction off by pi's own
  truthiness test, settings pi's resolution refuses, and a released store
  (`michael-orientation.md` S2, T4, T5). It is held as unknown rather than guessed at, so it is
  never shown as the window.
- An unknown named variable blanks its instrument, label included, as it does today, so an
  instrument showing only the limit disappears while automatic compaction is off
  (`michael-orientation.md` T8; `statusline`, "Only a variable the format names can blank an
  instrument"). A neighbour in the same row still renders. The docs name the three pi-owned
  reasons. For automatic compaction off and a refused setting, the remedy is a window-based
  instrument beside it; with no context usage, the window blanks too while `$compactions` still
  reads (S2; council.md, Michael's ruling 10).
- `$compactions` counts the `compaction` entries on the current branch, never the session's entries
  across branches, so `/tree` moves it; with no compaction it reads `0`
  (`michael-orientation.md` S3). `$timed(compactions, 8)` shows when the count changes: after a
  compaction, at a session's first render, and on a leaf move that changes it. A move and a
  compaction that leave the count equal show nothing (council.md, Michael's ruling 8). No
  last-compaction time is published: no statusline in the research shows one, and a time-ago text
  would need a wall clock and a repaint cadence (S1; Chidi Q7).
- Users get numbers, not a percentage: `$bar(contextTokens / compactionLimit * 100)` and
  `$calc(contextTokens / compactionLimit * 100)` are the user's own formats, which is what R5 asks
  for and what the earlier arithmetic change made possible (`owner-rulings.md` R5;
  `michael-orientation.md` B7).
- pi's resolution is reached, not copied: Jefferson asks pi's own resolver over the settings pi
  hands it, because pi exports that resolver and its extension loader resolves the package to the
  running pi (`michael-orientation.md` T3). The resolver is reached by name, with no feature check
  and no fifth unknown case, and the catch wraps only the call to pi's resolver, whose every
  measured throw is pi's refusal of a setting, so a wiring fault in Jefferson's own reads throws
  in a test instead of reading unknown (council.md, Michael's ruling 6). The one rule that is
  copied is the trigger, a disabled compaction has no limit and otherwise the window minus the
  reserve, with one `shortcut:` comment pinned to pi 1.4.0 (S6, S10; repository `AGENTS.md`,
  "pi's rules, copied").
- Refresh adds no subscription. Every render reads the context usage and pi's live settings, and the
  limit is derived again only when its key moves: the `compaction` value, the selected model's
  provider and id, or the reported window (`michael-orientation.md` S7; `session-data-store`,
  "Freshness never exceeds the host's delivery"). The count is read every render, and the branch is
  walked only when `(sessionId, leafId)` moves. A `/settings` toggle shows at the next render, a
  model switch through `model_select`'s existing repaint, a `/tree` move at the host's own next
  draw, which nothing here requests, and a hand-edited `settings.json` after `/reload`.
- Jefferson never writes pi's settings, and an invalid setting is pi's to report: it reads as
  unknown here, with no warning from Jefferson (`owner-rulings.md` R1;
  `michael-orientation.md` S8, B10).
- **Not in this change:** the reserve, keep-recent, an "enabled" or "compacting now" flag, the
  compaction's reason, its `tokensBefore`, and the compaction's own cost, each for the reason S1
  states. No new instrument and no changed default, `context`'s `$contextPercent/$contextWindow`
  included (S5, B15). No provider-contract change, and taiknr changes not at all
  (`owner-rulings.md` R3).
- **BREAKING:** none. No name changes meaning, a document written before this change renders as it
  renders today, and the `*` peer range stays (council.md, Michael's ruling 6).

## Capabilities

### New Capabilities

None. This change adds no capability the extension does not already have.

### Modified Capabilities

- `session-data-store`: the store gains the compaction limit and the branch's compaction count, and
  "Freshness never exceeds the host's delivery" says when each is read.
- `statusline`: the shared set gains `$compactionLimit` and `$compactions` under the `Context`
  heading, and a requirement states that no instrument and no default changes.

## Impact

- **The store and the feed.** The context usage and pi's settings are read once per render sample;
  the limit is derived again only when its key moves, and the count is read every render while the
  branch is walked only when its key moves. Neither subscribes (`michael-orientation.md` S7, B20;
  council.md, Michael's rulings 5 and 14).
- **pi's settings.** Jefferson gains a read of pi's settings and keeps its existing refusal to write
  them: `docs/notices.md`:22's "never reads or writes" narrows to the write half, and an ADR records
  why the read goes through pi's own resolver (`michael-orientation.md` S11, T13, B10). The read
  uses a named import of `SettingsManager`, catches only the resolver call, whose every measured
  throw is pi's refusal of a setting, and relies on `pi.getSettings`, which arrived in 0.99.0,
  verified on 1.4.0 and 1.9.1 (council.md, Michael's ruling 6). The residual is named in the
  design: a pi between 0.74 and 0.87, which predates Jefferson, would exit at its first
  footer render.
- **Copied rules.** The repository's live counts go from four copied pi rules to five, so
  `AGENTS.md`'s paragraph and its "five hits" line move with it (`michael-orientation.md` T13, B21).
- **Tests.** The resolver is real, because the dev dependency's pi runs under `node --test`; the
  `pi` object is faked at its boundary. `fakePi` gains `getSettings`, and the harness gains a
  `settings` option, a `branchEntries` option that defaults to the session's entries, and counters
  for both reads (`michael-orientation.md` T14; council.md, Michael's ruling 7). The settings type
  is `ReturnType<ExtensionAPI["getSettings"]>`, because `Settings` is not a root export of 1.4.0. Two
  new required store options make typecheck refuse every `createSessionDataStore(` site until each
  passes them; design.md's "Sites the change makes false" lists those sites and every other one
  this change makes false, by path.
- **Left open.** Where the code lives and the reading's shape (O1), where the branch walk sits (O3)
  and the live-check steps (O5) belong to the design and `tasks.md`. O2's negative text and O4's
  requirement split are settled in `council.md` and the deltas; the design records O4's one-line
  rationale.
- **Untouched.** The provider contract and `exports["./instruments"]`
  (`owner-rulings.md` R3); taiknr; every shipped instrument and default; `$contextPercent` and
  `$contextWindow`; `$calc`'s grammar; the eight headings and their colours; the four existing
  copied-rule pins (`michael-orientation.md` §2).
- **Delivery.** The `format-arithmetic` archive is committed first, and this change rides PR #34
  with no merge, no release and no release label until Joel says so (`owner-rulings.md` R6;
  `michael-orientation.md` T1, S12).
