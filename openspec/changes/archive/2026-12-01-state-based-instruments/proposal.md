# Proposal

## Why

A provider can tell Jefferson that a value is true or false — taiknr does, with
`recallRunning: "boolean"` — but the words for the two states are the provider's, so Joel's recall
instrument reads `deciding` and `idle` in taiknr's wording. The provider owns the value; the user
should own the words it displays. Joel ruled it so on 2026-11-30 (`owner-rulings.md`, R1).

## What Changes

- **Two new instrument settings.** `active` and `inactive` sit beside `format` in an instrument's
  settings. The most recent value the flag's provider reported picks which one renders: `active` for
  true, `inactive` for false (`owner-rulings.md`, R1, R3).
- **Each is a whole format.** The chosen one renders instead of `format`, so a state may carry its
  own words, colour, bar or timed piece. Text the two states share is written twice, or carried by
  the label (`michael-orientation.md`, §4, reading B).
- **`format` renders while no value has been reported**, because a value nobody reported is not a
  false one (`michael-orientation.md`, §5 point 6).
- **The flag is a Boolean the provider declared.** No key names it: the flag is the Boolean the
  instrument's formats name, recognised from the field declaration `number-modifiers` already reads
  (`owner-rulings.md`, R2; `number-modifiers` R13). taiknr and every other provider stay as they are.
- **Refusals follow the existing channels.** A key on an instrument that names no flag, a second flag
  where the instrument writes either key, and a value that is not a format string are refused as
  every check on a named variable is: the whole document where no format names an extension's
  variable, that instrument alone — its rows `blank`, one warning naming it — where one does, in
  either load order (statusline's “A provider's variable is checked when both are in hand”;
  `michael-orientation.md`, §5 point 8). A fault judged from the parse alone rejects the document for
  one of Jefferson's own instruments and for a definition.
- **A provided instrument takes the two keys by its opt-in**, as it takes `thresholds`, `fill` and
  `formats`, so the offered-options list and the contract's option list widen together
  (`michael-orientation.md`, §5 point 10).
- **A document that writes neither key renders byte for byte as it does today**
  (`michael-orientation.md`, §2).

**Not in this change:** the provider spinner, which is the next consumer of a Boolean
(`extensions-provide-instruments`, 2026-11-15); any change in `/jefferson`; a third format for "not
yet known"; a rule that ages a value out; a setting that names the flag; state formats chosen once
for the whole document instead of per instrument.

The change's deltas ADD requirements only, so it archives whether or not `number-modifiers`, which
it stacks on, has archived (`michael-orientation.md`, trap 3).

## Capabilities

### New Capabilities

None. The behaviour belongs to the capability whose requirements already own an instrument's
settings and what it renders.

### Modified Capabilities

- `statusline`: new requirements for an instrument's `active` and `inactive` formats — which value
  picks, what a pick renders, what a missing value does, which values may be a flag, the refusals,
  the opt-in for a provided instrument and the tie between the offered keys and the contract's option
  list, threshold layering, and the `/jefferson` text that does not change. No existing
  requirement's behaviour changes.

## Impact

- **Code:** the files this belongs in already exist — the format inspector and resolver, the
  instrument binding, the option checks and their refusal channels, the offered-options list, the
  contract's option list, the Boolean classification, and the registration join
  (`michael-orientation.md`, §2; `research-eleanor.md`, §1–§5). No new grouping directory and no new
  dependency.
- **The published contract:** stays types only, and the CI step that pins `exports["./instruments"]`
  stays (`michael-orientation.md`, §2).
- **Providers:** none changes (`owner-rulings.md`, R2). taiknr keeps declaring
  `recallRunning: "boolean"` and its `deciding` / `idle` variable.
- **Tests:** the five `number-modifiers` scenarios `michael-orientation.md` §2 lists must keep
  passing, because this change extends the one Boolean reader and adds no second.
- **Docs, in the docs pass:** `docs/instruments.md` and `docs/extension-authors.md` are the pages that
  tabulate an instrument's options, so they gain the two keys, together with the comment above
  `OFFERED_OPTIONS` and `AGENTS.md`'s sentence about that list; `docs/configuration.md` keeps the
  settings and threshold sections, and `docs/formats.md` gains only a syntax example. An ADR records
  why a flag picks a format and why no value is not false (`michael-orientation.md`, §5, trap 7).

The binding's shape, the route for the join order, the refusal wording and the contract's widening
are the design's (`michael-orientation.md`, §5).
