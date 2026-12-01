# PR review: pull request 30, "Let a provider's Boolean pick an instrument's active or inactive format"

Head commit reviewed: `971d24aba5aaf6eca7042e345e80bc187f1266d8` (branch `state-based-instruments`, base `main`). I confirmed the PR head had not moved at the end.

Read: the PR description and diff, `proposal.md`, the spec delta under `specs/statusline/`, and the code the diff touches (`configuration.ts`, `instrument-binding.ts`, `format.ts`, `registration.ts`, `registration-listener.ts`, `data/provider-fields.ts`, `session-data-store.ts`). I did not read `design.md`, `tasks.md`, `council*.md`, review or research files.

I ran `pnpm typecheck` (clean) and `pnpm test` (989 pass). I also reverted one line on purpose to see if the tests notice (see the end). I put the line back, and the tree is clean apart from a `verify-judge-gen.md` file that another run left in the change directory.

Assumed load: one person's terminal footer, one session, a repaint per keystroke or provider report. No scale problem is possible here, so I judged correctness, spec fit and tests.

## What this change does

An instrument can now carry two more settings, `active` and `inactive`. Each is a whole format string. The last true or false value a provider reported for a Boolean field picks which one renders. With no report yet, or no key for that value, the instrument renders `format`. The settings check decides which variable is the "flag" once, when the configuration is read or when the provider registers. The render reads that same name, so the check and the pick cannot disagree.

## Must fix

None found.

## Should fix

1. **The docs say the wrong thing about the time before the first report** (`docs/configuration.md`, the "Active and inactive" example)
   - **What this is:** The example ends: "…and `Recall: deciding` or `Recall: idle` before taiknr's first report."
   - **Problem:** The spec says the opposite. Scenario "Before the provider's first report" says the row renders nothing when the format names only the flag, "because the flag is unknown". The code agrees. With no report, `format` renders. `format` is `$taiknr.recallRunning`, and a variable whose field has no value is unknown, so the whole instrument blanks, label included. Whether taiknr's text resolver happens to answer `idle` for an unreported field is taiknr's code, which is not in this repo. The docs promise it anyway.
   - **Fix:** Say "and nothing until taiknr's first report, because `format` names the flag and an unreported flag is unknown". Or drop the clause.
   - **If we skip it:** A user sees a blank footer slot at startup, reads the docs, and files a bug.

## Nice to have

2. **Three copies of the same "check it is a string, parse it, refuse on error" block** (`configuration.ts`, `values()`: the `format` block at about L322-L333 and the new `flagFormat` at about L360-L380)
   - **What this is:** `format`, `active` and `inactive` are all "a format string, read by every rule a format is". `format` has its own inline block. The two new keys share a new helper. The helper is near-identical to the inline block, apart from the fault kind (`settings-parse` for `format`, `settings-${key}` for the others) and the error prefix.
   - **Problem:** They must change together, because the spec says the keys "take every rule a format takes". Today a change to one block (a new refusal kind, a new sentence) has to be repeated in another place. The two blocks already differ: `format` parse faults use kind `settings-parse`, flag faults use `settings-active`/`settings-inactive`.
   - **Fix:** Run one loop over `["format", "active", "inactive"]` that uses the `format` block's behaviour. Keep the key-specific sentence through `notAFormatSentence(place, key)`, which already exists.
   - **If we skip it:** A later change to format parsing in settings can miss one of the three keys.

3. **The bar's number is read every sample, even when the picked format draws no bar** (`instrument-binding.ts`, `readsBar` and `atSample`)
   - **What this is:** `readsBar` is now true when any of the formats the flag can pick draws a bar, for example only `active`. `atSample` then calls the provider's `number()` on every sample, including samples where the flag is false and `inactive` (no bar) renders.
   - **Problem:** Case: `format: "$taiknr.recallRunning"`, `active: "$bar(taiknr.pct) busy"`, no thresholds written, and the provider's `pct` throws while the flag is false. `atSample` records `thrown`. `fills` and `render` rethrow it, `containProvided` blanks the instrument and records a `render-threw` fault. The text that should show (`format`) uses no `pct`. The comment says this is deliberate ("still needs its number"). That holds when a threshold picks the state. It does not hold when no threshold sets a non-`fill` key, where the number only matters if the picked format draws the bar. This is narrow: a provider's number must throw.
   - **Fix:** Skip reading the number when no honoured threshold sets a key other than `fill`. Read it when the picked format draws a bar. This needs the pick to run first, so only do it if the case matters to you. Otherwise record it as a known limit next to the comment.
   - **If we skip it:** A flaky provider number blanks an instrument in the state that does not use it, and the warning blames that provider.

## Things I checked and found sound

- **One flag, decided once.** `settingsFor` finds the flag from `inspected.names` (every name the formats walk, including `$bar(...)` and `$timed(...)` names). It stores the flag's full name in `ConfiguredInstrument.flag`. `pick()` looks up that name and reads `booleanValue()` from the provider field store, so the pick never runs the provider's text or number resolver. This matches the spec's "The provider's own text is not consulted" and "check's flag is the pick's".
- **No report is not false.** `booleanValue` returns `undefined` unless the stored value is a `boolean`. The pick falls back to `format` for `undefined`, and for a key a state leaves out.
- **Threshold layering.** The reader stores each threshold's own `active`/`inactive` and `layerThreshold` supplies the top-level ones. Cases traced: a threshold with only `format` inherits both top keys; a threshold with only `format` where the top writes only `active` renders the threshold's `format` when the flag is false. Both match the spec scenarios.
- **Threshold the reader drops.** `statesWithKeys` is built from honoured thresholds only, so a key written in a dropped threshold draws no refusal.
- **Per-sample pick.** `store.sample()` returns a fresh object each render, and the binding caches by that object. The flag is read live from the field store, but the store is single threaded, so every placement in one sample sees one value. Fill and text come from the same cached state.
- **`isBoolean` signature change** (`(readings)` to `()`). I grepped every caller: `format.ts` and the new check in `configuration.ts` are the only two. `isBoolean` now exists on every adapted provider variable, not only those with a `number`. That is what the spec's "A flag a provider gives no number" scenario needs, and it does not change the number path because `resolveFormat` still skips `number` for a Boolean.
- **Registration order.** `fields.declare` now runs before `registry.accept`, so the join the registry triggers sees the new field types. `registry.accept` never refuses, so there is no new failure order. The tests notice a revert (below).
- **The contract and the offered keys.** `OFFERED_OPTIONS` and the contract's `options` union both gained `active`/`inactive`. `tests/registration.test.ts` L2394 compares them at type level, so `pnpm typecheck` fails if one list widens alone. This is what the spec's last-but-two requirement asks.
- **Tests.** About 1,600 new lines cover both load orders, second flag, number-is-no-flag, field-another-name-reads, bar in a state, timed piece in a state and the opt-in. They are proportionate to the logic added.

## Verdict

Verdict: fix 1 first (a docs sentence); 2 and 3 are optional.

Lean: -10 lines possible (finding 2).

Not checked: taiknr's own text resolver for an unreported `recallRunning` (it is not in this repo), so I could not tell whether finding 1's sentence is true for taiknr; and Joel's live footer check described in the PR body. One mutation check (reverting the `fields.declare` order) made two tests fail, `O1` and `H1`, so the reorder is covered. I did not mutate `pick()` or the threshold layering.
