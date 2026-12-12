# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
