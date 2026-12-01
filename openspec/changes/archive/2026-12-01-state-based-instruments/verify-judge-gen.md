# Verification Report: state-based-instruments

Using change: `state-based-instruments`, archived at `openspec/changes/archive/2026-12-01-state-based-instruments`. The branch is `state-based-instruments`, compared against `main` (`f559154`, which already carries `number-modifiers`). I read `proposal.md`, `specs/statusline/spec.md`, `design.md` and `tasks.md`, then the diff against `main`. I edited nothing.

## Summary

| Dimension | Status |
|---|---|
| Completeness | 38/38 checkbox tasks ticked; 16/16 ADDED requirements present in the merged living spec and implemented |
| Correctness | 16/16 ADDED requirements covered; every scenario has a passing test; 0 MODIFIED, 0 REMOVED, 0 RENAMED |
| Coherence | Design followed, with no contradictions found; one suggestion on the live-check record |

**Evidence that ran:**
- `pnpm typecheck` is clean.
- `pnpm test` gives 989 tests, 989 pass, 0 fail, 0 skipped.
- `openspec validate --specs --strict` passes for all four specs (`statusline` included).
- The `git diff main --name-only` paths under `extensions/` and `tests/` match tasks.md's File Boundary exactly: 7 source files and 5 test files, with none of the "explicitly untouched" files changed.

## Completeness

**Task completion.** 38 `- [x]` and 0 `- [ ]` (sections 1–7 hold 4, 5, 11, 10, 3, 4 and 1). Task 7.1 (Joel's live check) is ticked with his observation in his own words, as the design required.

**Spec coverage.** The delta has 16 ADDED requirements, no MODIFIED, REMOVED or RENAMED entries.
- All 16 requirement blocks appear verbatim in `openspec/specs/statusline/spec.md`. I checked this by string comparison, with 0 missing.
- The main-spec cross-references the delta relies on all exist: "A variable named for a boolean field counts as a Boolean" in instrument-registration, and in statusline "A provider's variable is checked when both are in hand", "Only the four lowest thresholds are honoured", "A bar's name is the one its thresholds watch", "A threshold's format decides whether the instrument fills", "A threshold sets the instrument's state at a percentage", "A custom instrument is held, contained and configured as a shipped one is" and "Every value inside a threshold is checked as a top-level value is".

## Correctness

**Requirement-to-code mapping.**

| Requirement | Evidence |
|---|---|
| Takes `active` and `inactive` | `OFFERED_OPTIONS` at `instrument.ts:41`; `flagFormat` in `configuration.ts` (about lines 360-383) parses each key as a format; `ConfiguredInstrument.active/inactive` in `instrument-binding.ts`. |
| Latest reported value picks | `pick()` in `instrument-binding.ts` (about lines 455-466) reads `variable.booleanValue?.()`, which is the field-store view and never the variable's text or number. `adaptProvidedVariables` sets it at about lines 291-300. |
| Chosen format is the whole text | `render` and `fills` read `outcome.state`, which is the picked `BoundState`, so label, gap, style and the blanking judgement all follow the picked format. |
| No report is not false | `pick` falls through to `bound.format` when `reported` is `undefined`. `isBoolean` suppresses the number branch in `format.ts:683`, so a number never stands in for a report. |
| One key alone is enough | `pick` checks each key separately, with no check that both are present, and the document read raises no warning for a missing key. |
| Flag is a declared Boolean | `isBoolean: () => declaredType(name) === "boolean"` is set outside the `number` branch (a flag with no number works). Composed variables still leave the adapter walk at its `continue`. |
| No-flag refusal | `configuration.ts` about lines 576-590, on `channel` (document or instrument), judged only on honoured states through `statesWithKeys`. |
| One flag | The same block: `flags.length > 1` gives `second-flag`. It runs only where a key is written. |
| Value is a format string | `flagFormat` refuses non-strings and parse faults on `own`, with per-key kinds `settings-active` and `settings-inactive`. |
| Both keys take every format rule | The same `parseFormat` with the same foreground check; `readsBar`, `drawsBar`, `namespaces`, `pending` and `providerNameFault` all walk `stateFormats(...)`; `inspectFormats` counts second bars and second composed variables across states. |
| One state per sample | `pick` is called inside `atSample` on both branches (no-bar and bar), and the picked `BoundState` joins the sample cache that `fills` and `render` share. |
| Threshold layering | `StateFormats` per state; `settingsFor` does not copy the top level's keys into a threshold, so `layerThreshold` supplies them. `thresholds.ts` is untouched. |
| Provided instrument opt-in | The contract's `options` union gains the two names (`instrument-contract.ts:58`), and `OFFERED_OPTIONS` carries them too. |
| Offered keys equal the contract's keys | The compile-time `Same<Offered, Declared>` tie in `tests/registration.test.ts` runs under `pnpm typecheck`. |
| Check waits for field declarations | `registration-listener.ts:544-548`: `fields.declare` now runs before `registry.accept`. `ConfiguredInstrument.flag` is settled once and the binding reads it, never re-deriving it. |
| Shows line unchanged | `variables-report.ts` is untouched, and the P1/P2 test in `tests/jefferson.test.ts` pins it. |

**Scenario coverage.** I ran a title scan of the tests for every label in the tasks.md coverage table: A1–A4, B1–B4, C1–C5, D1–D3, E1–E3, F2–F6, G1–G6, H1–H5, I1–I4, J1–J8, K1–K3, L1–L4, M1–M2, O1–O5, P1 and Q4–Q6. Each has a test titled with its label (R-N is the typecheck tie, and F1 is covered by A1). All 989 tests pass.

I found no implementation that diverges from a requirement.

## Coherence

**Design adherence.** The code matches each decision I checked.
- **D1:** state formats are parsed with the same call and foreground check as `format`.
- **D2:** `bindFormats` binds each of a state's three formats as its own `BoundState`, and the `BoundState` comment was updated to "at most three per state".
- **D3:** a single `isBoolean?: () => boolean` member (the `Readings` parameter is dropped) and `booleanValue`, both set by the adapter only. `format.ts` and `configuration.ts` read neither `data/` nor the field store.
- **D4:** `stateFormats` and `StateFormats<F>` are exported from `format.ts`, and every instrument-wide reader flattens through it. `topLevelFills` stays the top level's `format.fills`. `InstrumentSettings` omits `flag`.
- **D5:** the check order and the `second-flag` kind follow the design.
- **D6:** `thresholds.ts` is unchanged.
- **D7:** every reader in the table spans the three formats.
- **D8:** the single-statement swap in the listener.
- **D9:** the compile-time tie is in place, and the hard-coded `"formats" | "thresholds" | "fill"` copy is gone from the test.
- **D10:** ADR 0030 exists, and the docs pass was done (`AGENTS.md`, `ARCHITECTURE.md` and the four docs pages carry the keys, the contract tie, the version-skew sentence and the anchor `configuration.md#active-and-inactive`, which resolves).

**Code pattern consistency.** No new files and no new directories. Names, the `.ts` import extensions and the erasable-TypeScript rule are followed. The AGENTS.md vocabulary rule holds in the user-facing docs I read (instrument and row, not cell). No deviations worth reporting.

## Issues by priority

**CRITICAL:** none.

**WARNING:** none.

**SUGGESTION:**
1. **Live-check record departs from the design's precaution.** Task 7.1 and the design's Migration Plan say the check runs "From a scratch agent directory, never by editing `~/.pi/agent/pi-jefferson.json`". The recorded observation says it was seen "in Joel's own `pi-jefferson.json`", on an instrument `taiknrActivity` (an icon for `active`, empty `inactive`), not the `recallState` words. The observation is real and exercises both states and the unreported default. If the precaution still matters, note in a follow-up that the scratch-directory route was waived. This is a record-keeping point, not an implementation gap.
2. **Docs/ADR date.** ADR 0030 is dated 2026-11-30 while the change archives as 2026-12-01. This is consistent with the rulings' date but may confuse a reader of the archive directory name.

## Final assessment

No critical issues or warnings. 2 suggestions to consider. All checks ran against code, tests and docs; nothing was skipped. Ready for archive (with noted improvements).

Not verified (limits of this report): I did not re-run the mutation experiments in tasks.md (for example, reverting 5.2 to confirm O1 fails); I took those as recorded. I did not exercise `/jefferson` or a taiknr session live, and Joel's 7.1 observation is taken as recorded. I did not read the council, research or red-green files, because they are not verification inputs here.
