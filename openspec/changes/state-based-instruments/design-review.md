# Design Review

Four fresh-context stages over `design.md` and its delta specs, with Michael resolving every finding. Stage reports are `design-review-1-zoom-out.md`, `design-review-2-comprehension.md` and `design-review-4-zoom-out.md` in this change directory; the Stage 3 lens reports and every triage are the `dr-s*` files in `.pi/marbleization/state-based-instruments/`. Nothing here is Joel's; the rulings are Michael's and are attributed to him.

## Stage 1: Initial Zoom Out

Source: `design-review-1-zoom-out.md`. **No findings. Stage 1 passed.**

The reviewer read the design and the repository and confirmed that the change solves the ownership problem the proposal states without introducing a parallel selection framework: settings validation stays in `configuration.ts`, Boolean access stays behind the existing `adaptProvidedVariables` adapter, and the per-sample pick joins the binding's existing per-sample outcome rather than adding a service.

Assumptions it verified against the code: the format parser, inspector, threshold layering and per-sample binding supply every mechanism the design relies on; the modifications fit the existing responsibility boundaries (configuration validates settings, the binding adapts variables and renders instruments, the listener owns registration ordering, the variable model exposes capabilities); the provider field store already keeps the latest typed report and separates an unreported value from `false`, so no new storage, polling or dependency is needed; and the current listener visibly runs `registry.accept` before `fields.declare`, so moving the declaration repairs the ordering defect at the boundary that owns it. Previously settled council decisions — the one-shot join, opt-in option widening, documentation deferral and the compile-time option-set tie — were taken as binding and not reopened.

One assumption it could not confirm and left open: the 915-test and clean-typecheck measurements Michael recorded for the registration-order swap (`unverified`). Every later round carried it the same way. It was not re-run by any stage.

Not checked: no test or typecheck was executed; external platform documentation, sibling provider code and the user's live configuration were not inspected; implementation correctness and acceptance-test completeness were left to later stages.

## Stage 2: Comprehension Test

Source: `design-review-2-comprehension.md`. The reviewer read `design.md` alone, with no specification, research, code or ruling available to it, and paraphrased first.

**What this proposes (naive paraphrase):**

> The design adds optional `active` and `inactive` formats to instruments and their threshold states. Each sample chooses a threshold state using the bar’s number, then chooses text using the latest reported value of the one named Boolean field, falling back to `format` when there is no report or matching key. Settings validation identifies that flag once, the binding uses the accepted name, and the registration order changes so the first join sees the field declarations. Existing readers and option lists are extended to account for the new formats.

**How the existing system works, per design.md:**

> Providers can declare Boolean fields, and an adapter exposes whether a variable corresponds to such a field, although that recognition currently depends on the variable having a number. An instrument’s bar number selects a layered state before its text is resolved, and an inspector gathers names and checks bar and composed-variable constraints. Configuration validates settings at read time or when a provider joins, using different refusal channels; the join runs only once. The registration currently accepts variables before declaring fields, so that join cannot see fields from the registration that triggered it.

The reviewer found, in its own words, that "the approach is sound and well cited", and recommended clarifying the validation order, later-registration behavior and project-specific terms before implementation. Four findings:

- **COMP-01 (major), D4–D5, D7.** The walk over the inspector's aggregated `names` does not keep which key a name came from, and neither D4 nor D5 stated the walk's order, so the identity of the "first" and "second" flag was undetermined. Its concrete case: `$a $b` in `active` and `$b $a` in `inactive`.
- **COMP-02 (major), D3–D5 and Risks.** The one-flag rule's meaning after a later registration was unstated: an accepted instrument whose *other* named variable later becomes Boolean.
- **COMP-03 (minor), Context, D4–D5, Observability.** The `own` and `channel` refusal channels were named but not defined, and the observability summary sounded broader than a document-wide refusal allows.
- **COMP-04 (minor), Context, D1, D5, D7.** A composed variable, the `formats` setting and `fills` were used without definition.

All four are resolved in `dr-s2-resolve.md` — three by patch, one declined — and the dispositions are under Michael's Resolutions below.

## Stage 3: Critic Review Loop

`council-critic` and `council-structural` against `feature-spec-standard.md`, with Michael resolving in `dr-s3-rN-resolve.md` and `design.md` patched between rounds. **Three rounds; converged on two consecutive clean rounds** (rounds 2 and 3), with no churn stop and no escalation.

| Round | Lens | Findings | Major | Blocking | Outcome |
|---|---|---|---|---|---|
| 1 | `council-critic` | 7 | 1 | 0 | Revise: `CR-01` to `CR-07` |
| 1 | `council-structural` | 3 | 0 | 0 | Pass with three minor text remedies: `STRUCT-R3-01` to `-03` |
| 2 | `council-critic` | 4 | 0 | 0 | Proceed to Stage 4 after four minor fixes: `CR2-01` to `CR2-04` |
| 2 | `council-structural` | 2 | 0 | 0 | Pass with two minor text remedies: `STRUCT-R3-2-01`, `-02` |
| 3 | `council-critic` | 1 | 0 | 0 | Go to Stage 4 after one minor fix: `CR3-01` |
| 3 | `council-structural` | 0 | 0 | 0 | Pass; every round-2 resolution landed |

Seventeen findings were raised; fifteen were fixed in `design.md` and the delta spec and two were declined. Michael also found two defects no reviewer raised, while checking decisions the reviewers had accepted, and one of his own round-earlier remedies was wrong twice over — both corrected by later rounds. Totals: sixteen patches across the three rounds, plus the Stage 2 patches below.

**Round 1.** `CR-01` (major) was the one finding that held the round: `bindState` fixes the label and its gap, the composed choice and its kind texts (`composes`, `plain`), and `fills` per format, and neither D2 nor D7 said so, so a composed variable named only in a state format would render nothing or lose its text while no scenario caught it. Michael measured the failure (`$timed(notice, 8) deciding` rendering `deciding` alone two seconds after a notice; `$notice` rendering nothing) and patched D2 with a "The bound shape" paragraph, D7's heading and table, the binding's placement row, two new spec scenarios and two new tests. The other round-1 findings were minor: the unnamed `settingsFor`→`instrumentBindings` boundary (`CR-02`, settled as `ConfiguredInstrument.flag`); D6's false claim to be the rule's one home, twice (`CR-03`, `STRUCT-R3-01`); D5's wrong precedent for `second-flag`'s channel (`CR-04` — `second-bar` is on `own`); thresholds the reader drops (`CR-05`); the missing home for binding-level tests (`CR-06`, declined); and the unstated `activeAt`/`active` distinction ruling 10 requires (`CR-07`). Structural's `STRUCT-R3-02` corrected a stale ADR-number premise, and `STRUCT-R3-03` settled the order between the value checks and the offered-key check: the value checks run first, inside `values()`, as `fill` and `formats` do today.

**Round 2.** No major or blocking finding. `CR2-01` corrected D8's claim that both load-order tests are shown failing on today's order — only the after-read test can be, and the before-read test is the control. `CR2-03` and `STRUCT-R3-2-02` corrected a false sentence Michael's own round-1 remedy had written: at the bind the two keys are `Parsed` records that `layerThreshold` merges one level, not strings replaced as non-records. `CR2-04` removed a duplicate `ProvidedDeclaration` import from D9's verbatim snippet. `STRUCT-R3-2-01` scoped the delta's no-flag requirement body to the thresholds the reader honours, matching its own new scenario. `CR2-02` was declined. Michael's `michael-02` added D2's statement that the cap of five bound states counts states, so up to fifteen `BoundState` values now exist per instrument and the `BoundState` comment changes to say at most three per state.

**Round 3.** One minor finding, `CR3-01`, and it was about the pattern the design names: `liveProvider()`, which the placement row cited as the model for the second-registration tests, never reads a document, so it never reaches `settingsFor` or the join and cannot show either outcome those scenarios need. Michael measured the harness path and rewrote the row to build every such test through `harness()`, `useTempAgentDir`, `writeAgentDocument` and `afterSessionStart`. `council-structural` reported nothing.

## Stage 4: Intermediate Zoom Out

Source: `design-review-4-zoom-out.md`. **Passed on scope, reuse and responsibility placement, with one minor altitude cleanup.**

The reviewer confirmed that the Stages 2–3 clarifications introduced no new production layer, dependency, source file or speculative mechanism; that the proposed placement follows the existing boundaries and import direction (configuration orchestrates validation, the binding adapts and binds, the listener owns bus ordering, the internal variable model supplies capability types); and that the bound shape and the `Parsed`-record seam now describe the code as it is. It also confirmed the existing configuration reader, format inspector, per-state `bindState` and per-sample outcome cache supply the mechanisms, so nothing parallel was added.

Its one finding, **ZO4-01 (minor)**: the `tests/registration.test.ts` and `tests/configuration.test.ts` rows of Module & File Placement had become an implementation recipe rather than a mapping of responsibility — naming fixture helpers, lifecycle callbacks, copied registration shapes, exact test names and assertion instants (`useTempAgentDir`, `writeAgentDocument`, `harness`, `line`, `readWithProvider`, `sampledAt` 4_000 and 8_000). Its recommendation: keep each row's ownership and the required behavioural proof, including that document reading is exercised through the real registration boundary, and move fixture assembly into `tasks.md` or the tests, without changing settled behaviour or expanding the test framework.

No Stage 4 triage was recorded, so this finding has no Michael resolution. It does not change anything Derek builds: the rows' required proofs stand, and the fixture detail it names is what `tasks.md` will state. **The tasks stage carries it.**

## Michael's Resolutions

Triage across `dr-s2-resolve.md` and `dr-s3-r1-resolve.md`, `-r2-resolve.md`, `-r3-resolve.md`. Every stage resolve records `owner_decisions: []`.

**Applied to `design.md` and the delta spec (Stage 2).**

- `COMP-01` — patched. D4 states the walk's order once (the top level, then each honoured threshold by ascending `activeAt`; within each state `format`, `active`, `inactive`; within each format the names in written order, each kept at its first place). A second flag gets its own kind, `second-flag`, so no key provenance is needed. The same patch corrected a false premise: the warning prints only each fault's `part`, so every sentence names the instrument or the threshold's place itself, and the fault-kind table was rewritten to say so.
- `COMP-02` — patched. Beyond the reviewer's ask, Michael recorded the case in D4, in a Risks row and in a new spec scenario where `connected` is written *first* on purpose, so a binding that re-derived the flag live would fail it.
- `COMP-03` — patched. The Context bullet now defines `own` and `channel` and what a refusal on each does at the read and at the join; D5 step 4 and step 1 cite the right lines; and Observability no longer claims the rest of the document renders for every refused instrument.
- `COMP-04` — **declined.** A composed variable, the `formats` setting and `fills` are this repository's own vocabulary, already defined for Derek at `AGENTS.md:27` and `:36-38` and in ADR 0012, which D1 cites. Restating them would give each fact a second home.
- `michael-01` — patched, and Michael found it himself while checking D7. Widening `topLevelFills` to span every state would have made a blank instrument take every spare column, because its only reader is the fallback used when choosing the state throws. He measured the regression and narrowed the change: `topLevelFills` stays the top level's `format`'s.

**Applied in Stage 3 round 1** — `CR-01` (the bound shape, as above), `CR-02` (`ConfiguredInstrument` gains `active`, `inactive` and `flag`; `InstrumentSettings` omits `flag`; the read does not copy the top level's two keys into a threshold), `CR-03`/`STRUCT-R3-01` (D6 points to the spec requirement as the rule's one home and keeps only the mechanism), `CR-04` (`second-flag` cites `second-composed` and `formats` without a composed variable; `second-bar` stays on `own`), `CR-05` (the key rules read only the thresholds the reader honours; values are still checked in every threshold written), `CR-07` (`activeAt` is taken off an entry before its settings are read), `STRUCT-R3-02` (the ADR is the next free number when the docs pass writes it, which is 0030 at `78ce638`), `STRUCT-R3-03` (the value checks run inside `values()`, before the offered-key check). **Declined:** `CR-06` — which test proves which scenario is `tasks.md`'s to say, per implementation-readiness §3, and Stage 5 enforces it.

**Applied in Stage 3 round 2** — `CR2-01` (only the after-read test is shown failing on today's order; the before-read test is the control, because `session_start` drains held registrations before the read), `CR2-03`/`STRUCT-R3-2-02` (the `Parsed`-record seam, with the all-keys-required invariant as what makes the merge equal whole replacement), `CR2-04` (the tie adds no import declaration), `STRUCT-R3-2-01` (the no-flag requirement body scoped to honoured thresholds, and D4's `flag` wording pointed at D5's step 4), `michael-02` (the cap of five counts states; the `BoundState` comment changes). **Declined:** `CR2-02` — a provider variable misnamed in `active` or `inactive` keeps today's `unknown-provider-name` sentence, which names the instrument, the extension and the name as the living requirement asks and is already today's wording for a threshold's format; carrying the key into `providerNameFault` would add mechanism no ruling asks for, and consistency would then reach outside this change.

**Applied in Stage 3 round 3** — `CR3-01` (every test proving the settings check reads a document runs through `harness()`, `useTempAgentDir`, `writeAgentDocument`, with registrations arriving after the read emitted from `afterSessionStart`; `liveProvider()` is cited for a registration's shape only), and the matching sentence in D8.

**Two rulings Michael revised with his own measurements.** Ruling 6's list of readers that span every state named `topLevelFills`; `michael-01` measured that it must not (`dr-s2-resolve.md`). Ruling 14's mechanism sentence said the two keys are strings that `layerThreshold` replaces whole; `CR2-03` measured that at the bind they are `Parsed` records merged one level, with the rule safe because every `Parsed` key is always present (`dr-s3-r2-resolve.md`). Both rulings' conclusions stand — nothing is added to `thresholds.ts` — and only their recorded reasons changed.

## Settled Findings

Closed across the rounds; each is listed with where it was settled.

- **`COMP-04`, declined.** The repository's own vocabulary stays defined in `AGENTS.md` and ADR 0012, not restated in `design.md`. Reopen only if D1, D5 or D7 changes how it uses those terms.
- **The flag is settled once, and a later registration never re-runs the check** (ADR 0019; ruling 4; D4; `COMP-02`'s fix only records and tests the case). An accepted instrument keeps the flag it was accepted with, even if a later registration makes another of its variables Boolean.
- **`topLevelFills` is the throwing-state fallback and stays the top level's `format`'s** (`michael-01`, measured). Reopen only if `topLevelFills` itself changes.
- **`CR-06`, declined.** Which test proves which spec scenario is `tasks.md`'s to state; the design's placement table names the test files.
- **The value checks precede the offered-key check** (`STRUCT-R3-03`, measured on `fill` and `formats`): an unoffered `fill` the theme cannot use reports `settings-fill`, and a usable one reports `settings-option`.
- **A threshold the reader drops plays no part in the key rules, and its values are still checked** (`CR-05`, measured on `formats`; stated by the living "Only the four lowest thresholds are honoured" and "Every value inside a threshold is checked as a top-level value is"). `STRUCT-R3-2-01` only aligned the requirement body and D4's wording with it.
- **`second-flag` is on `channel`, and `second-bar` stays on `own`** (ruling 1; `configuration.ts:428`, `:470`, `:487`).
- **`CR2-02`, declined.** A provider variable misnamed in `active` or `inactive` keeps the `unknown-provider-name` sentence, which names the instrument, the extension and the name.
- **At the bind the two keys are `Parsed`, merged one level, equal to whole replacement because every `Parsed` key is required** (`exactOptionalPropertyTypes`; `format.ts:30-40`; measured). No layering rule and no read-side copy of the keys is added.
- **Only the after-read load-order test can fail on today's statement order.** `session_start` drains held registrations through `receiveTheme` (`startup.ts:141`) before the read (`:149`), so the before-read test is the control.
- **The `D9` tie adds no import declaration**: `FOUNDATIONAL_OPTIONS` and `OFFERED_OPTIONS` join the existing `instrument.ts` import in `tests/registration.test.ts` as inline type specifiers (measured: clean typecheck, 191 tests, TS2322 on either one-sided edit).
- **Tests that prove the settings check read a document and run through the harness** (`CR3-01`, measured). `liveProvider()` is cited for a registration's shape only.

Accepted risk carried, not closed: the 915-test and clean-typecheck measurements for the registration-order swap were never re-run by any stage. Every reviewer that used them labelled them `unverified`, and the tasks stage's own test evidence is the first independent check.

## Owner Decisions Required

None. No Stage 2 or Stage 3 resolution was disposed `escalate`, and each stage resolve records an empty `owner_decisions`. One item is open but is not Joel's: Stage 4's `ZO4-01`, whose remedy — move fixture assembly out of the test-placement rows and into `tasks.md` — is the tasks stage's to carry, with the rows' ownership and required proofs unchanged.
