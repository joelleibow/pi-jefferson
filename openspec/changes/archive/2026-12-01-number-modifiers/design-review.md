# Design Review

## Stage 1: Initial Zoom Out

Lens `council-zoom-out` against `zoom-out-standard.md`, two findings (`design-review-1-zoom-out.md`), recommendation "Revise before approval". Michael triaged both in `dr-s1-resolve.md` and raised two items of his own in the same pass.

**ZO-01 (major): module placement and layer flow.** The design gave `registration.ts` the job of joining registry variables with live field declarations, but named no connection to the `ProviderFields` instance that holds accepted declarations, and left `startup.ts` untouched. Michael's disposition was `propose_fix` and he rejected the reviewer's remedy. Injecting a field-type reader into `createRegistry` at the composition root was not taken; the accepted route is a second live closure the listener hands beside the existing `() => fields.view(extension)` (`registration-listener.ts:308-309`), over the one field store `startup.ts:47` builds. A prototype typechecked and passed the full suite. The settled wording is in Settled Findings.

**ZO-02 (minor): altitude.** D6's option assembly and D7's `toFixed`-to-number helper dropped below design altitude. Disposition `propose_fix`: keep the single formatter entry point, the platform-Intl choice, the composition rules, the rounding semantics and the per-family rounding boundaries; move option assembly and numeric-conversion mechanics to tasks and formatter tests. The rest of the reviewer's recommendation was kept: a leaf `number-format.ts` under `extensions/jefferson/`, one modifier table, the existing refusal and fault channels reused, no cache and no dependency.

**Raised by Michael** (`dr-s1-resolve.md`, both `propose_fix`):
- `michael-01` (major): the spec's `+$…` and `($…)` composing strings contradicted the accounting requirement, because M3's example was measured with a currency style. The "Sign beside accounting" scenario now pins `+5.00` and `(5.00)`, because accounting writes no currency symbol of its own.
- `michael-02` (minor): a risk row left a design choice the code already answers. The row now states the join's measured behaviour.

Assumptions the reviewer verified: the existing compact-count helper is not reusable because it encodes different default-text conventions; the leaf placement needs no speculative directory hierarchy; provider fields and registry variables are independently constructed instances composed in `startup.ts`. Not checked: no files edited, no tests or platform probes run, exact Intl output and numeric edge correctness not remeasured, and task-list completeness outside the review.

## Stage 2: Comprehension Test

Lens `council-comprehension`, doc-only over `design.md` alone, four findings (`design-review-2-comprehension.md`), recommendation "Revise the design to make the key formatting and fallback contracts understandable without consulting inaccessible artifacts."

**What this proposes (naive paraphrase):**

> The design adds eleven modifiers that combine into a single number-formatting specification for each format piece. The binding supplies a guarded numeric reading and an optional document locale, and a new formatter uses Intl to produce text before existing mutations run. Provided variables whose same-named fields are declared Boolean retain their numeric readings for bars and thresholds but are excluded from number formatting.

**How the existing system works, per design.md:**

> Variables can already carry both text and an optional numeric reading; bars and thresholds read the number through a guarded binding path. Format resolution currently uses the text, then applies mutations and styles without reading the number. Provided variables are stored on an extension’s first accepted registration, while field declarations can be added by later registrations.

**Unstated assumptions and undefined terms flagged.** Four findings, triaged in `dr-s2-resolve.md`.

- **C1 (major):** the design named the modifiers but not enough of the user-visible contracts. The percent input convention and its Intl mapping were unstated, and the byte unit ladder and selection rule were undefined. Disposition `propose_fix`: the percent route and the bytes unit rule are now stated in design and spec, and the per-family strings stay in the spec deltas, which the design points to rather than restating.
- **C2 (major):** the duration algorithm emitted only nonzero parts, so zero produced nothing to format or join. Disposition `propose_fix`: zero, the digit count under a duration, and the carry after rounding are now specified in D8 and the spec.
- **C3 (major):** the general behaviour when a number modifier receives no usable number was not stated. Disposition `contest`: the spec pins every absence case, including a throw and a non-finite answer, and whether mutations still run (statusline :256-303, :323-339, :386-391); D3 maps them to one "none", and the design does not restate the spec's strings.
- **C4 (minor):** the `locale` setting's shape was described through validation APIs without stating its type or its rejections. Disposition `contest`: statusline "A top-level locale overrides the machine's" (:934-979) fixes the type, the absence semantics and the rejections; user documentation belongs to the docs pass and never blocks.

The reviewer's own assumption: the review was limited to `design.md` even though the design refers to other artifacts for observable behaviour. Not checked: the referenced specs, rulings, research, source files and user documentation, and whether the proposed outputs agree with actual behaviour.

## Stage 3: Critic Review Loop

Three rounds against `feature-spec-standard.md`, with `council-critic` and `council-structural` in each round and Michael triaging each round (`dr-s3-r1-resolve.md`, `dr-s3-r2-resolve.md`, `dr-s3-r3-resolve.md`). The loop closed on two consecutive clean rounds, rounds 2 and 3 (streak 2), so it neither reached the five-round cap nor stopped on churn. Round 1 was the only round recorded as not clean.

**Round 1: 10 findings, 9 fixes applied, 1 declined, `round_status: needs_fixes`.**

- Critic: `CR-S3-01` major (the locale crossed a seam that does not exist; `Configuration` is assembled after every row binds), `CR-S3-02` minor (the CI workflow was missing from the placement table and the proposal's Node 26 line was stale), `CR-S3-03` minor (D1's Value column read as Intl option words), `CR-S3-04` minor (the refusal's reach for a first name held as a possible form), `CR-S3-05` minor (the rounding authority was left open; an exponent-string step answers `NaN`), `CR-S3-06` minor (the no-throw, no-`NaN` promise was unproven for Jefferson's own instruments).
- Structural: `STR-1` major (the same locale seam), `STR-2` major (uncited measurements, a wrong bytes pin, and the rounding authority), `STR-3` minor (locale unnamed in scenarios that render locale-specific strings), `STR-4` minor (the CI workflow unplaced).
- Declined: `CR-S3-03`. D1's Value column is the parser's slot vocabulary, not Intl option values; M22's sign displays belong to `tasks.md` under ZO-02, and the spec pins every string a literal misreading would break.

**Round 2: 7 findings, 7 fixes applied, clean, streak 1.**

- Critic: `CR-R2-01` (the read-back's conditions — en-US, grouping off — were dropped), `CR-R2-02` (the walk never exercised the absent-locale branch), `CR-R2-03` (Rollback fact 1 was false for the change's motivating format), `CR-R2-04` (the spec's refusal reach had no home for a document-configured provided instrument), `CR-R2-05` (the notation path rounded twice), `CR-R2-06` (the guard the design relied on belongs to the adapter, not the binding).
- Structural: `S-R2-01` ("no existing call site changes" was false for `normalizeDocument`'s call).
- All seven `propose_fix`; the triage records `round_status: clean`.

**Round 3: 8 findings, 5 fixes applied, 3 declined; `round_status: needs_fixes`, while the stage log records the round clean (streak 2).**

- Critic: `CR-R3-01` (the timed piece's number route was unnamed), `CR-R3-02` (a provider's form named like a modifier wins the first position), `CR-R3-03` (a CI matrix renames the `check` status), `CR-R3-04` (D7's "never disagrees on any input" sentence was false), `CR-R3-05` (no test proves a legal chain is not refused).
- Structural: `S3R3-01` (D13's walk has no named test home), `S3R3-02` (the same timed-piece route), `S3R3-03` (M13's `registration.ts` clause was unreconciled).
- Applied: `CR-R3-01`, `CR-R3-03` (graded major by Michael against the live ruleset), `S3R3-02`, plus `CR-R3-04`'s sentence narrowing and `S3R3-03`'s in-place ruling-revision clauses. The last two are recorded in the round's settled findings rather than as separate triage entries.
- Declined: `CR-R3-02` (ADR 0021's lookup order, already documented and unchanged), `CR-R3-05` and `S3R3-01` (mapping every spec requirement to a test and naming a test's file belong to Stage 5; the accepted count under M3's rules is 156, measured).

Record note: round 3's triage labels the round `needs_fixes` because `CR-R3-03` was graded major, and its five fixes were applied in the same patch; the stage log labels the round clean. The two records differ in label only, and no round 4 ran.

## Stage 4: Intermediate Zoom Out

Lens `council-zoom-out` auditing the Stage 2 and Stage 3 edits (`design-review-4-zoom-out.md`), one finding. Its recommendation: "The design remains appropriately scoped and introduces no unnecessary architectural layers. One minor altitude issue remains."

**ZO4-01 (minor):** D7 still specifies the helper's carry-promotion and readback procedure — obtaining a rounded magnitude through Intl output, reading back its numeric value, checking the next boundary, advancing the unit — rather than only the formatting contract. Recommendation: keep the Intl-rounding and post-rounding promotion requirements and the representative boundary examples in D7, and move the numeric-readback procedure and helper sequencing to implementation notes or tests. No additional abstraction.

The reviewer verified the module responsibilities and inward dependency direction, the reuse of the format interpreter, the variable metadata path and the provider-field registration path, and that the old compact-count helper has two consumers and can be removed after their migration. No triage artifact for Stage 4 exists among the files reviewed here, so ZO4-01 is recorded as open. It covers the same ground as ZO-02's standing ruling that helper mechanics belong in tasks and tests; D7 still exceeds that ruling, and the item is carried as a note for task drafting.

Not checked: no implementation changes or executable tests were run, and Intl behaviour was assessed from the supplied research rather than independently executed.

## Michael's Resolutions

Dispositions follow `michael-resolver.schema.json`; each triage's `owner_decisions` array is empty.

- **Stage 1:** 2 `propose_fix` (`ZO-01`, `ZO-02`), plus 2 items Michael raised in the same pass, both `propose_fix` (`michael-01`, `michael-02`). No `contest`, `decline` or `escalate`.
- **Stage 2:** 2 `propose_fix` (`C1`, `C2`), 2 `contest` (`C3`, `C4`).
- **Stage 3 round 1:** 9 `propose_fix`, 1 `decline`.
- **Stage 3 round 2:** 7 `propose_fix`.
- **Stage 3 round 3:** 5 fixes applied (3 recorded as `propose_fix`, 2 recorded in the round's settled findings), 3 `decline`.
- **Totals:** 27 `propose_fix`, 2 `contest`, 4 `decline`, 0 `escalate`. No item was disposed `prototype`; prototypes were evidence inside `propose_fix` items, and each such item states whether it ran.
- **Applied to:** `design.md` throughout, plus the statusline and instrument-registration spec deltas and `proposal.md`'s Impact lines. Each triage entry names its target artifact and locations.
- **Contested, settled on evidence:** `C3` (the spec's absence cases and D3's one "none") and `C4` (the spec's locale requirement and the docs pass's non-blocking hand-off).
- **Declined nits:** `CR-S3-03`, `CR-R3-02`, `CR-R3-05`, `S3R3-01`.
- **No escalation reached Joel.** The one owner question raised, in round 3, asked whether the ruleset requires a status check named `check`. Michael answered it by reading the live ruleset (`gh api repos/joelleibow/pi-jefferson/rulesets/26326019`), and the fix keeps one job named `check` with both Node versions as steps, so no ruleset edit is needed.

## Settled Findings

Each item is closed; where the triage states a reopening condition, it is quoted. Sources are the triage files' settled-finding lists.

- **ZO-01 route.** The Boolean answer reaches the format layer through the adapter, on a second live closure the listener hands beside the existing `() => fields.view(extension)` (`registration-listener.ts:308-309`), over the one field store `startup.ts:47` builds. Injecting a field reader into `createRegistry` at the composition root is the alternative not taken, for the reasons D4 records. Reopen only if D4's mechanism changes.
- **ZO-02 placement.** `number-format.ts` is a leaf directly under `extensions/jefferson/`, with one modifier table, the existing refusal and fault channels reused, and no cache and no dependency. Only D6's and D7's mechanics moved out of the design. The rounding authority D7 names — the platform's bound, read back as a number, written in en-US with grouping off — is a decision, not an expression.
- **Late registration.** A `|name` held as a form while its namespace is pending is re-read through the whole lookup order at the join (`configuration.ts:798-804` → `settingsFor` → `parseFormat` at `:319`), measured with `|upper`. Number modifiers need no change to that path.
- **C3 absence contract.** What renders when a number modifier finds no usable number (missing, `null`, not finite, a throw, a Boolean, literal text), and that mutations still run, is pinned in the spec (statusline :256-303, :323-339, :386-391) and mapped to one "none" in D3 and the Risks row. Reopen only if D3 or those requirements change.
- **C4 locale setting.** The `locale` setting's type (a canonicalised string), its absence and its rejections are pinned in statusline "A top-level locale overrides the machine's" (:934-979). User documentation belongs to the docs pass and never blocks.
- **C1 representative outputs.** The strings for each modifier family live in the spec deltas, and `design.md` points to them rather than restating them, by ZO-02's ruling.
- **CR-S3-03 Value column.** D1's Value column is the parser's slot vocabulary, not Intl option values. M22 measures the sign displays, which belong to `tasks.md` by ZO-02, and the spec pins every string a literal misreading would break. Reopen only if D1's table or D7's percent route changes.
- **Node 22 viability and CI shape.** `pnpm install --frozen-lockfile`, `pnpm typecheck` and the whole `pnpm test` suite pass on Node 22.22.0 with pnpm 12.17.0. One install serves both versions: an install under 26.13.1 tested under 22.22.0, and an install under 22.22.0 tested under 26.13.1, each pass 861/861. `main`'s ruleset "main-line contribution" requires the status check `check` with strict policy on, and a matrix would report `check (22)` and `check (26)`, so the one `check` job runs both versions as steps. Node 22.19 itself stays unmeasured, as the Migration Plan says. Reopen only if the ruleset or the workflow's job layout changes.
- **CR-R2-05 notation rounding.** Under a notation, the two-decimal step applies only where the notation alone would write a third decimal, which measured exactly as a number below 0.1 in magnitude with no digit count written, across 14.4M samples, six locales and both Node versions. Everywhere else a step would round twice: 0.54% of four-decimal inputs in [0, 1000), and `round|compact` 1499.5 → `2K`. This revises M6's mechanism and keeps its contract. Reopen only if D6/D7's notation text or the platform's compact defaults change.
- **CR-R2-06 and CR-R3-01 number route.** The resolver reads a plain piece's number from the variable its `values` loop looked up, and a timed piece's from the answer `timedPiece` looked up, only while the piece shows. The formatted text feeds the mutation reduce and never `arrived`, so the colour reads the text the variable handed out. A stand-in prototype measured this and the full suite passed. Reopen only if D3 changes.
- **CR-R2-03 rollback.** After a revert, a number modifier written first after a provider's variable is held as a form and refuses that instrument alone as `unknown-provider-name`, at the read or at the join. Anywhere else it draws the unknown-modifier refusal, which rejects the document for Jefferson's own instruments and refuses a provided instrument alone. Measured on today's code.
- **CR-R3-02 provider form.** A provider's form named like a number modifier wins the first position after its variable. That is ADR 0021's lookup order, which the proposal keeps untouched and `docs/formats.md:97` already documents. No format that renders today changes. Reopen only if the lookup order changes.
- **CR-R3-05 and S3R3-01.** Testing that no legal chain is refused, and naming the test file of D13's walk, belong to Stage 5's mapping of tasks to the spec ("Everything else composes"). The accepted count under M3's rules is 156, measured. Reopen only if D13's walk or the clash requirement changes.
- **Ruling revisions.** A design decision that departs from one of Michael's council rulings says so in place, as D7 does for M6. The revisions to record are M3 (refusal timing, and the sign/accounting example), M7 (unit rule), M9 (seconds step), M13 (`registration.ts`) and M28 (the divide). The list comes from a search of every design-review resolution against the ruling it touched.

**Deliberately not done.** The change adds no cache and no new dependency to the formatter (ZO-02); it injects no field reader into `createRegistry` and leaves `startup.ts` untouched (ZO-01, D4); it restates no spec string in `design.md` (C1, C3, C4, ZO-02); it ships no user documentation in this change (C4); it changes no workflow job name and needs no ruleset edit (CR-R3-03); and it leaves the late-registration path as it is.

## Owner Decisions Required

None. Every triage's `owner_decisions` array is empty, and the one owner question raised — in round 3, whether the ruleset requires a status check named `check` — was answered by measurement against the live ruleset, so nothing escalated to Joel. The fix keeps a single job named `check`, which means no ruleset change is needed to merge this change.
