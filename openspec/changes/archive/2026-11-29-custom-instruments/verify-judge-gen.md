# Verification Report: custom-instruments

Reviewed at head `8bf9f2d` on branch `custom-instruments`, against its base `shared-variables`. Schema: `marbleization`. Nothing was edited. Artifacts read: `proposal.md`, the three delta specs (`statusline`, `session-data-store`, `extension-source-layout`), `design.md` and `tasks.md`.

## Summary

| Dimension    | Status |
|--------------|--------|
| Completeness | 21/22 tasks ticked; the one open task is 7.1, Joel's live observation, as expected. 20 ADDED/MODIFIED requirements in the deltas, each with implementation evidence. |
| Correctness  | 20/20 ADDED/MODIFIED requirements covered. Every non-REMOVED scenario has a proof-map row, and the map's check script prints nothing and exits 0. 5 removals confirmed gone. |
| Coherence    | Design followed. No contradictions found. Code follows the repository's patterns. |

Checks that ran:
- `pnpm typecheck` is clean.
- `pnpm test` ran twice, 854 pass and 0 fail both times.
- `openspec validate custom-instruments --strict` is valid.
- `openspec validate --specs --strict` passes 4 of 4.

## Completeness

**Tasks.** 22 checkboxes, 21 ticked. The unticked one is 7.1, "Joel's observation", which is his to tick and expected open. Task numbers jump from group 3 to 6, but the tasks file says part 1's numbers stay unused, so this is not a gap.

**The tasks' own mechanical checks.** I re-ran each one and it holds:
- The 3.9 grep for `shownUntil|noticeSeconds|NOTICE_SECONDS|NOTICE_GATE|noticeGate|\bTimed\b|declaredSeconds|seconds must be` prints exactly three lines. All sit in `tests/registration.test.ts` (a provider's `shownUntil` is ignored, lines 2822, 2823 and 2829), as the task says.
- The 3.3 grep for `notice-outside|namesJeffersonComposed|only the notice instrument shows|\bD20\b` over `extensions` and `tests` prints nothing.
- The 3.9 grep over `configuration.ts` for `noticeGate|noticeSeconds|declaredSeconds|\bseconds\b` prints nothing.
- The grep for a cell literal with `name:` beside `holder` prints nothing, and the grep for the migrated bare keys (`nope`, `other`) prints nothing.
- Every `resolveFormat(` call reads `.text` or destructures `{ text, expiries }`.
- `openspec validate` prints one "Archive would refuse this delta" line. It names "A variable is shared, and any instrument may name it". That requirement is not in `openspec/specs`. It is in `openspec/changes/shared-variables/specs/statusline/spec.md:76`, so 6.3's rule is met.
- The proof-map script from `tasks.md` prints nothing and exits 0. A separate pass, which I wrote to check that every non-REMOVED `#### Scenario:` title has a row, also found none missing.

**Spec coverage.** Every ADDED or MODIFIED requirement has implementation evidence.

| Requirement | Evidence |
|---|---|
| `$timed` names the variable and the seconds | `format.ts` grammar and `timedError`. It uses the shared `NAME` regex, accepts only `, [1-9][0-9]?` and enforces 1 to 60. Extension names are refused whether or not the extension has registered. A chain after `)` is read as one after the variable, and `parsePlain` refuses it in a kind's text. |
| A hidden piece takes nothing with it | `format.ts` `timedPiece`, `trimEdge` and the `onlyHidden` rule. `labelCount` keeps the label out of both rules, and `instrument-binding.ts` supplies it. |
| A document defines a custom instrument, and it does not outlive the read | `configuration.ts` `definitionOf`, `definitionName` and `reading.definitions`, a per-read map that never enters the registry. Both spellings collapse to `jefferson.custom.<name>`. A shipped name configures the shipped instrument, and a dotted key defines nothing. |
| A custom instrument is held, contained and configured as a shipped one | A definition takes `OFFERED_OPTIONS`, and `source.resolve` is replaced by the definition's lookup at both the block and the row. The join's lookup (`reading.definitions.get(name)`) covers a held definition. |
| Modified: shared variable, notice instrument, timed visual, blank rule, block configuration, bare name, entry | `notice.ts` default `$timed(notice, 10)` with the `seconds` option and `shownUntil` gone. `timed.ts` exports `expiresAt` and `timed`, and imports nothing. `variable.ts` has `changedAt` and every Jefferson variable carries one. |
| Notice subscriptions follow placed formats | `BoundInstrument.names`, the read's `namesNotice`, `feed.openNotice` (idempotent, released with the rest) and `noticeNamed`, late-bound in `startup.ts`. It fires only for a placed instrument (a holder exists). |
| Visible time from `$timed`, and the last-change instant | `Readings.instants` (17 keys, `INSTANT_NAMES`) is stamped per D11. Pushes stamp on change, pulled readings are compared against the store's own copy by value, and the notice stamps on every arrival. |
| The one repaint | `store.expireAt` and `store.rendered`. `footer-setup.ts` calls `rendered()` after `footer.render(width)` returns, not in a `finally`. `armRendered` re-arms when it fires early. Dispose cancels it. |
| extension-source-layout (2 blocks) | `timed.ts` has no package imports. The import-rule tests pass, and `shipped.ts` is the only importer of the instrument files. |

**Removed requirements.** None of the five is still implemented. The behaviour behind each is gone, and I searched for that behaviour rather than the title:
- `statusline`, `$notice` is shown only by the `notice` instrument: `namesJeffersonComposed`, `notice-outside` and the `settingsFor` branch are all gone.
- `statusline`, the notice's visible time is the `seconds` option: the `seconds` branch in `configuration.ts` is gone, and a `seconds` key is refused as an undeclared option.
- `session-data-store`, the notice's subscriptions and its timer exist only for a placed cell: the name-keyed gate (`noticeGate`, the cell's `name`) is gone, replaced by the parsed-format gate.
- `session-data-store`, the store's visible time comes from the composition root: `noticeSeconds` is gone from the store's options, the feed and `startup.ts`.
- `session-data-store`, a timed datum carries the instant it shows until: `Timed` and `shownUntil` are gone, replaced by `instants`.

## Correctness

No requirement diverges from its spec text. Spot checks beyond the proof map:

- **Hidden edges.** Whitespace is trimmed at the content's edges only. Between two shown pieces it stays. A format whose content is only hidden timed pieces drops the label, and a format naming no timed piece keeps every byte, so `Path: ` at `/` survives.
- **A timed piece never blanks the instrument.** The first-pass loop over `values` skips `timed` segments. The unknown-variable case therefore renders `LLM: claude-opus-4`.
- **Expiries.** `expiries` is empty whenever the text is `""`, so a blank instrument never arms a repaint (spec "A blank instrument hands no hide instant").
- **One repaint.** A sample outside a render, such as `turnEnded` or the footer's construction, cannot touch the pending repaint, because only `rendered()` changes it.
- **Notice gate.** It follows the bound formats' names, thresholds' own formats included. An unplaced instrument that binds late has no holder, so it does not open the path. A held or provided instrument that is placed does open it.

Scenario coverage: every scenario's proof-map title is a `test(...)` title in the named file, and all 854 tests pass.

## Coherence

**Design adherence.** The implementation follows each decision I checked.
- **D3, D8, D10, D11, D12, D13, D14 and D20's retirement** are as the design states, including the ordering in D14 (a non-object or non-string `format` is judged before `no-format`).
- **D17's two ADRs** exist as `0026-a-document-defines-the-instruments-its-rows-place.md` and `0027-a-timed-piece-names-its-variable-in-the-format.md`. They carry the supersedes notes for ADR 0019's clause and for ADR 0013.
- **Files the design says stay untouched** (`row-renderer.ts`, `width-plan.ts`) are untouched.
- **Docs and records** (`AGENTS.md`, `ARCHITECTURE.md`, `docs/formats.md`, `docs/notices.md`, `docs/configuration.md`, `docs/instruments.md`, `docs/extension-authors.md`, `README.md`) are updated. The stale-term search for `seconds`, `shownUntil`, `D20` and `notice-outside` found only intentional references: migration notes, the ADRs and the provider-ignored-member test.

**Code pattern consistency.** New files follow the repository's layout. The visual is its own file under `components/visuals/` and imports nothing. The helpers in `tests/` (`clock.ts`, `hidden-edges.ts`) are reused. The code is erasable TypeScript with `.ts` imports. No "cell", "entry", "module" or "widget" appears in a user-facing sentence in the new messages.

## Issues by priority

### CRITICAL
None.

### WARNING
None.

### SUGGESTION
1. **Re-diff gate is still ahead.** Five blocks are written over part 1's text and are re-diffed once `shared-variables` archives (Migration Plan step 3). They are the three `statusline` blocks and the two `extension-source-layout` blocks. Until then, `openspec validate` prints the expected "Archive would refuse this delta" line for "A variable is shared, and any instrument may name it". Recommendation: after the rebase, re-run `openspec validate custom-instruments --strict` and expect zero such lines, which is design step 4. This is a sequencing note, not a defect.
2. **Gate is computed from a list that grows.** `configuration.ts` (`names.includes(NOTICE_VARIABLE)`) reads a `names` array that late binds also append to. The late-bind path correctly goes through `noticeNamed`, so the behaviour is right. A short comment at the `namesNotice` computation, stating that it is a snapshot taken after the rows bind, would stop a later reader from taking the array for the live answer.

## Final Assessment

No critical issues or warnings in the checks that ran, and 2 suggestions to consider.

Not verified: the owner's live observation (task 7.1), which is expected open and is Joel's. The re-diff against part 1's archived spec text can only run after `shared-variables` archives and this branch rebases. I did not exercise the change in a real pi footer, so the repaint timing (one callback at the instant, one repaint) is verified only through the injected-clock and recording-scheduler tests, plus the one real `setTimeout` and `clearTimeout` session test in `tests/jefferson.test.ts`.
