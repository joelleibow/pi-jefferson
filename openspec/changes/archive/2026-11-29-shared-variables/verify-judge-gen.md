# Verification Report: shared-variables

Verifier: judge-gen, verification pass. Read-only: nothing in the repository was edited.

Using change: `shared-variables` (schema `marbleization`), branch `shared-variables`, head `8b8903fdd0de8c7e04c7582cc5aae4965326fb80`, compared with its base `bar-thresholds`. The `custom-instruments` change directory is part 2 and was ignored. Task 7.1 is Joel's live observation and is expected unticked.

## Summary

| Dimension | Status |
|---|---|
| Completeness | 32/33 tasks. The one open task is 7.1, which is expected. All 62 requirements in the three deltas are covered: 61 ADDED or MODIFIED and 3 REMOVED. All 341 scenario headers have a row in the proof map (the proof-map script prints nothing). |
| Correctness | 61/61 ADDED or MODIFIED requirements have implementation evidence. The 3 REMOVED requirements are confirmed gone from the code. Every checked scenario is implemented or tested, with no uncovered one found. |
| Coherence | Design followed, with no contradiction found among the decisions checked (D1–D9, D12, D13, D15, D17, D18, D20). The code follows the project's patterns. Two suggestions, no warnings. |

### Commands run

| Command | Result |
|---|---|
| `pnpm typecheck` | Clean. |
| `pnpm test` | 775 tests, 775 pass, 0 fail. |
| `openspec validate shared-variables --strict` | Valid. It prints exactly the two INFO "Archive would refuse this delta" lines that task 6.3 and the Migration Plan expect before PR #26 archives. |
| `openspec validate --specs --strict` | 4 of 4 specs pass. |
| Proof-map script from `tasks.md`, run from the repo root | Prints nothing and exits 0. |
| Task 2.3's packed-provider checks (`pnpm pack`, then `tsc` on the packed provider fixture) | Run on the finished head. `tsconfig.json` exits 0. `tsconfig.reserved.json` exits 1, with the TS2344 "a name under jefferson. belongs to Jefferson" line counted once. |

I also drove the real configuration reader through 10 ad-hoc documents in a scratch directory outside the repo, since removed. They covered every row below except the last, which comes from the dependency run above. The behaviour matched the specs in every case:

| Document or case | Result |
|---|---|
| `$jefferson.model` | Rejected with "Jefferson does not provide". |
| `$model $notice` and `$bar(notice)` in `model` | Both rejected with the `notice-outside` sentence. |
| A bar on a provider's `number` in `model`, with a threshold and no opt-in | Accepted and draws (design D19). |
| Two composed variables in one instrument | Refused alone, on the ledger, with `second-composed`. |
| A modifier on a bar | Refused. |
| `fill` on `path` | Refused with "fill needs a bar". |
| `$bar(thinking)` | Draws an unfilled track with no warning. |
| `$bar(taiknr.<composed>)` | The document is accepted and the cell renders empty. Neither the spec nor the design pins this answer, so it is neither a divergence nor a finding. |

## Completeness

### Task completion
- 33 tasks, 32 complete, 1 remaining: **7.1**, Joel's live observation. This is expected and not an issue.
- The deleted numbers (1.x, 2.11, 2.12, 2.18, 3.x, 4.2, 4.6, 5.2, 5.5) belong to part 2 or are intentionally unused, as `tasks.md` states. No orphaned references were found.

### Spec coverage
- **extension-source-layout** (5 MODIFIED). The variables home exists and the bar keeps its own file. One file per datum group sits under `components/variables/`, and `shipped.ts` is the only importer of an instrument's file. `compact-count.ts` moved to `components/variables/`. The import-direction pins are in `tests/jefferson.test.ts`.
- **instrument-registration** (2 ADDED, 10 MODIFIED).
  - Registration-level `variables` is copied at arrival.
  - Retired members are refused: `RETIRED` in `registration-listener.ts:48`.
  - `variables-after-first`, unspellable names, `foreign-namespace` and `notice-outside` are checked in the vet.
  - `adaptProvidedVariables` guards each provider call and records faults under `variable:<ext>.<name>`.
  - `containProvided` is scoped by namespaces.
  - A provider's `number` has the three outcomes: a throw gives unknown, a non-number gives 0 with one fault, and a returned null or undefined gives 0 with no fault.
- **statusline** (14 ADDED, 41 MODIFIED, 3 REMOVED).
  - The 17-name set is in place and the nine renames are done.
  - Nine names carry a number: `contextTokens`, `contextWindow`, `contextPercent`, the four token categories, `totalTokens` and `cost`. This matches the spec's table exactly.
  - `$bar(name)` has its grammar and refusals. `percentDrawn` is the one clamp, and `stateAt` takes the normalised number.
  - The key policy follows the parse (`OFFERED_OPTIONS`), the join and the delayed provider check exist, and D20 is enforced by `namesJeffersonComposed`.
- **REMOVED**, behaviour confirmed gone:
  - "A notice's text is a format with declared variables": no declaration holds a composed set, and the kind texts live in `variables/notice.ts`.
  - "The thinking level takes the color of the input box's thinking rules": the colour is now `$thinking`'s own foreground.
  - "A shipped declaration that can draw a bar declares the two options": `BAR_OPTIONS` has no hit in `extensions/` or `tests/`. Every shipped declaration lists `OFFERED_OPTIONS`.
- Retired symbols (`ContractDeclaration`, `ComposedFormat`, `option-without-bar`, `formats-without-composed`, `no-resolvers`) have no hits in `extensions/` or `tests/`. The retired-member names appear only in the refusal list and in the tests that assert the refusal.

## Correctness

### Requirement implementation mapping
Every ADDED or MODIFIED requirement has code and a passing test. The sentences in design D13's fault table were each searched in source (24 of the table's, plus the key-policy sentences):

- All of them are present.
- The "thresholds need a bar" and "fill needs a bar" sentences are built by interpolation at `configuration.ts:~420`, so a literal search finds no line. Their output was confirmed with the `path` / `fill` probe.

### Scenario coverage
- All 341 scenario headers have a row in the proof map. The map's own script is clean, so every cited `test(...)` title exists.
- The full suite passes, so every row's test passes.
- I did not independently re-walk each row's assertions against its THEN clause. That is task 6.2's walk, which is ticked in `tasks.md`.
- I spot-checked these and found each assertion holds its scenario:
  - "A bar of a value that is no number" (unfilled track, no warning)
  - "The bar's number beside the text" (34 of 80 columns for 43.2%)
  - "A threshold whose own format draws the bar"
  - The `$notice` refusal rows
  - The two-bar and two-composed refusals
  - The packed-provider spelling check

## Coherence

### Design adherence
No contradiction found. The decisions checked, each against code:

- **D1/D9**: the lookup is passed in, and `registry.variable` is the one answer. The set is fixed at an extension's first registration, and own keys only are answered. Jefferson's payload is `SHIPPED = { extension, variables, instruments }` and is posted by startup.
- **D3/D4**: `InternalVariable` is `DistributiveOmit<ContractVariable<Readings>, "foreground">`. The published types are exactly the ones the Exports section lists.
- **D6/D7**: the bar variable is found at bind by `inspectFormats` over all states. `instrument-binding.ts` reads the slot once per sample and normalises once. Both readers take that number, and `drawBar` never sees `NaN`.
- **D8**: formats are parsed before the keys are checked. The offer is checked first, then support.
- **D12/D13**: the join and `watchExtension` exist, and fault scope and kind strings match.
- **D15**: the channel is unchanged, and retired members are refused.
- **D17/D18**: three new ADRs (0023, 0024, 0025). The amended records are 0010, 0012, 0017, 0020, 0021 and 0022. The notice's kinds and values live in `variables/notice.ts`.
- **D20**: `namesJeffersonComposed` is the one predicate, called from the read and the vet.
- **Migration Plan**: the "two INFO lines before #26 archives" expectation is met.

### Code pattern consistency
- File naming, directory structure and the erasable-TypeScript rule (relative imports with `.ts`) are all followed.
- The vocabulary rule holds in user-facing text. The docs say "instrument" and "row", and no user-facing sentence introduces "cell", "module" or "widget". The README, `docs/formats.md`, `docs/instruments.md`, `docs/configuration.md` and `docs/extension-authors.md` were all updated. No retired variable spelling remains in the docs outside the documented upgrade table and the ADRs.
- `AGENTS.md` and `ARCHITECTURE.md` describe the new model, including the notice-kind step now pointing at `components/variables/notice.ts`.

## Issues by Priority

### CRITICAL
None.

### WARNING
None. The two INFO lines above are a known, planned condition, not a defect of this branch (see the third suggestion).

### SUGGESTION
1. **ADR 0021 still carries `$level` in its prose** (`docs/adr/0021-a-foreground-colour-of-the-theme-is-a-modifier.md:28`, the "Folding a colour into the merged style" alternative). Design D17 lists "`$level` in its prose" as the reason 0021 is amended. The status line got the amendment, but the body's `$level` stayed. Recommendation: either change `$level` to `$thinking` there, or add a half-sentence noting it was renamed. This is cosmetic, because the decision stands.
2. **Several commits are unsigned**, with messages ending "(unsigned: 1Password agent error)" (`8b8903f`, `fa617ee`, `e82462b`, `88cb730`, `412fae4`, `43ffca2`). Recommendation: re-sign or squash before merge if the repository's merge rules expect signed commits.
3. **The delta's MODIFIED blocks "A faulting bar is unknown, and blanks only a drawn bar" and "A threshold compares the bar's own reading" have no baseline in `openspec/specs/` yet.** They come from `bar-thresholds`, which is unmerged and unarchived. `openspec validate` reports them as INFO, and task 6.3 and the Migration Plan record this. Recommendation: after #26 archives, run the Migration Plan's rebase and re-diff gate and confirm the INFO lines are gone. Until then `openspec archive` of this change will refuse those two blocks.

## Final assessment

No critical issues found. No warnings. 3 suggestions to consider. Ready for archive, after task 7.1 (Joel's live observation) is ticked on his report and the Migration Plan's order is followed (#26 archives, rebase, re-diff gate).

Not verified in this pass: I did not re-walk each proof-map row's assertions against its THEN clause (task 6.2's walk, already ticked), and I did not observe the change running in Joel's own pi (task 7.1).
