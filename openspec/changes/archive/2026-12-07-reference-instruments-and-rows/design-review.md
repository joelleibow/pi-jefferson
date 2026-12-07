# Design Review

Four stages over `design.md`, run fresh-context per stage. Stage 1 and Stage 2 ran once each.
Stage 3 ran `council-critic` and `council-structural` in parallel for five rounds, with Michael
resolving each round. Stage 4 audited the edits Stages 2 and 3 made. Every remedy Michael accepted
was measured before it was applied: extraction and type changes were run in throwaway `mktemp -d`
clones (typecheck plus the full `node --test tests/` suite, 1119 of 1119 passing at every checkpoint),
and arithmetic tables were recomputed by script from the rules as written. Nothing was edited in this
repository to produce that evidence.

## Stage 1: Initial Zoom Out

`council-zoom-out` against `zoom-out-standard.md`. Recommendation: revise before implementation — the
scope, the reuse of the existing binding, and the repository-specific file homes held; three
contract-level defects did not. No owner questions.

| Finding | Severity | Substance |
|---|---|---|
| ZO-1 | major | D3 gave the warning-composition rule to both `startup.ts` and `configuration.ts`, and its "prefix each sentence with `row N: `" rule would have added a row prefix to pending-namespace sentences that have none today (`configuration.ts:953–965`), breaking the change's promise that no warning text moves. |
| ZO-2 | major | D7 blanked the format whenever there was no live sample. The requirement (`specs/reference-overlay/spec.md:489–509`) requires the top-level format with no live sample, and D4 already keeps written formats, so the static fact needs no state selection and no provider call. |
| ZO-3 | minor | Keeping `plainText` in `reference-content.ts` made the dispatcher both the section composer and a runtime dependency of the builders it imports — an avoidable cycle and a second reason to change the seam. |

Michael's Stage 1 resolutions (`dr-s1-resolve.md`): all three `propose_fix`, each widened beyond what
the lens measured. ZO-1 became one composer (`acceptedWarning`) whose envelope, ordering, prefixes and
multiplicity stay byte-identical, with `placement.ts` owning only the sentences and the two completion
predicates, plus one named composer for the file-state warnings. ZO-2 became the static `topLevelFormat`
on the bound instrument, carried by a new `DrawnInstrument` interface, and removed two unread fields
(`Configuration.formats`, `ReferenceTab.widestFormat`). ZO-3 became a move of `plainText` into
`format.ts` beside `collapse`.

## Stage 2: Comprehension Test

`council-comprehension`, doc-only over `design.md` alone: no source, specs, research or rulings were
read, and only `design.md` was available to it. Recommendation: clarify the placement outcome and
display rules; the proposal and the existing architecture were otherwise understandable from the
document. Three findings, no owner questions.

**What this proposes (naive paraphrase):**

> The design adds Instruments and Rows sections to the existing reference overlay, with a menu for switching among them while preserving each section’s selection. Instruments lists declarations by source; Rows explains each configured placement, including its source or reason for fallback, current drawing and format. It extends the configuration read and existing instrument bindings so Rows can report this information without changing store timing or creating a second binding.

**How the existing system works, per design.md:**

> The existing reference overlay opens on Variables and displays live values in a table for each source. A configuration read selects and normalizes one file, binds its row placements to holders and supplies warning information, while a registry tracks accepted extensions’ variables and instruments. The footer renders through bound instruments with provider failures contained, and the overlay uses a height budget and fixed-fact column widths.

Findings: **C1** (major) — the outcome function listed four outcomes but never said how a per-name fact
is matched to a placement, or which outcome wins when facts overlap. **C2** (major) — the tenth-entry
cutoff's scope was unstated; with several footer rows flattened into one placements list, a per-row and
a global reading both fit the text and they give different holders, different provider calls and
different "not drawn" lines. **C3** (minor) — the no-sample rule ("no line draws a value") and the
"not drawn" mark had no stated precedence.

The assumptions section records what the doc-only brief left unchecked: references to the sibling
change, the rulings and the specs were not verified by this lens.

Michael's Stage 2 resolutions (`dr-s2-resolve.md`): all three `propose_fix`. C1 settled matching by the
placement's full name (never by a spelling), the order refused → pending → unknown → source, and the
discovery — measured — that a definition whose extension never registers is pending and never refused,
correcting a paragraph, a risk row and a spec scenario. C2 settled the ceiling as `MAX_CELLS` counted
per row, with a 6/6/11 fixture measured to produce `[6, 6, 10]` cells. C3 settled `not drawn` as the
read's mark rather than a value, and raised `Draws`' floor from 8 to 11 so the nine-column mark fits
whole at the 76-column minimum, which also corrected the plan table's 62-column row and D8's premise.

## Stage 3: Critic Review Loop

`council-critic` and `council-structural` ran together each round; Michael resolved each round's
findings (`dr-s3-rN-resolve.md`); the accepted fixes were patched into `design.md`, `specs/` and
`proposal.md`. Convergence: two consecutive clean rounds (4 and 5), so the loop stopped inside the
five-round cap — not at the cap and not by churn.

| Round | Findings | Fixed | Declined | Round status |
|---|---|---|---|---|
| 1 | 14 (7 critic, 7 structural) | 13 | 1 | needs fixes |
| 2 | 10 (3 critic, 7 structural) | 10 | 0 | needs fixes |
| 3 | 10 (5 critic, 5 structural) | 8 | 2 | needs fixes |
| 4 | 9 (3 critic, 6 structural) | 9 | 0 | clean (streak 1) |
| 5 | 8 (4 critic, 4 structural) | 8 | 0 | clean (streak 2) |

What each round raised, in short:

- **Round 1.** Critic: the Rows plan starved the reason column (spare width went to `Format` and
  `Draws` before `From`, defeating R1 and inverting part 1's own rule); the binding had nowhere to keep
  each state's written format; the singular-to-plural requirement rename was planned as an edit to the
  sibling change's approved delta instead of a `## RENAMED Requirements` block; a bar's trailing text
  was lost to the fixed 32-column draw width; a contained draw blanked the format as well as the value;
  the no-styling-theme alternative was never weighed; and no sentence said how a fault in the new
  per-frame code surfaces. Structural: `refusals` had no field; `SectionFacts` and the line's shape had
  no home; `unknownNames` had no stated reason to exist beside `placements`; the home-relative rule had
  a second copy; the unreadable-file phrase had two homes; the three-version `stripTerminalSequences`
  measurement was uncited; and two scenario calibrations were wrong.
- **Round 2.** The `ColumnSpec`/`columnWidths` descriptor engine could not reproduce the three pinned
  plans, whose spare-column orders are incompatible; the copy confirmation had no plain-text carrier
  for a name holding a control character (measured: 13 terminal lines for a 12-row budget); the design
  claimed `startup.ts` hands the builders a home directory it never reads; the return types of
  `containProvided` and `BindInstrument` disagreed with D4, and `BoundState` kept no written format;
  the one `GAP` had no home; and pressing a section's letter did not reset the scroll offset.
- **Round 3.** The two-row source statement had one seam field and no view rule for the tab strip's row;
  the columns embedding the file's own strings were not routed through `plainText`; `Definition` had no
  full name although the rule matches by it; Jefferson's tab label would have had two homes; and one
  scenario's WHEN was garbled. Michael also corrected his own ruling 8 in the refusal case: the default
  row's placements go through the outcome rule like any other, measured on an accepted file that places
  no rows.
- **Round 4.** The registry's new read had no name, signature or return shape, which left D14's
  "exhaustive by structure" claim to the implementer; D4 cited a `layerThreshold` mechanism that copies
  whole when it merges one level deep; a risk row described a state the read cannot produce; `render`
  and `drawn` had no stated shared resolver; two test expectations sat outside every named list; the
  fixed-facts requirement named formats no plan reads; `plainText` was written out twice in the value
  path; three calibration slips; and two literals had no named home.
- **Round 5.** The seam's `sample` input was untyped and unplaced; `placement.ts` was listed as
  type-imports-only although branch 4 compares against `OWN_EXTENSION` at runtime; `ReferenceTab.source`
  being a required string made D10's "always `undefined`" false; and D6's "first 8 columns" of format
  ignored that `Format` is the last column and never carries a gap.

Michael declined one finding per round 1 and round 3, both recorded below.

## Stage 4: Intermediate Zoom Out

`council-zoom-out` audited the edits Stages 2 and 3 made. Recommendation: architecturally sound — no new
overlay, binding, cache, subscription, dependency or speculative layer was introduced; the accepted
fixes are honoured. The lens re-verified, as assumptions, that `acceptedWarning` is still the sole
accepted-file composer with the original prefix rules, that the no-sample path reads a static
`topLevelFormat` without state selection or provider execution, that `plainText` moved to `format.ts`
with builders importing only types back from the dispatcher, and that the new module homes fit the
inspected repository.

One finding: **ZO4-1** (minor) — D4 and the changed-files inventory still prescribe the private
`resolveAt` helper's name, closure placement, return shape and step order, below high-level design
altitude under `zoom-out-standard.md` §4. Its recommendation is to keep `drawn`'s contract, the static
format guarantee, the one shared resolution path and containment in the design, and to move the helper
internals into `tasks.md`.

**Status of that finding.** No resolver triage exists for Stage 4, and the prescription is still in
`design.md` (D4's Decision and the `instrument-binding.ts` changed-files bullet). It is treated as an
open documentation cleanup handed to `tasks.md`, not a blocker: the architectural content the lens asked
to keep is present, and the surplus detail makes no false claim. Writing `tasks.md` is where the helper's
signature belongs.

## Michael's Resolutions

44 findings across Stages 1–3 at 38 distinct ids (plus one Stage 4 lens finding, untriaged). 40 were
`propose_fix` and were applied by patch; 3 were declined with reasons; 2 were closed by a sibling
finding's fix rather than by an edit of their own (`structural-S3R2-2` and `structural-S3R2-4`). No
finding was contested with a contrary measurement, and none was escalated.

- **Applied, and the remedy was measured before it landed.** The renames and extractions
  (`plainText` into `format.ts`, `homeRelative` out of `relativeToHome`, `sourceLabel` into
  `registration.ts`, `UNREADABLE` out of `configuration.ts`, `Parsed.written`, the registry's one
  store with `instrumentSets()` and `instrumentExtension()`, the `resolveAt` extraction, the
  `ReferenceTab` optional fields) each went through typecheck plus the full suite in a scratch clone
  at `3a0cc31`; each is behaviour-neutral as measured. The archive-order dry run (part 1 archive →
  validate → this change's archive → `openspec validate --specs --strict`) was run with openspec 2.1.1
  and passes with the two new MODIFIED blocks at 490 and 403 characters.
- **Applied, from measurement rather than from argument.** The registry store earned its shape from a
  probe (registration order `jefferson,a,b`, cleared by `clearProvided`); the refusal-inside-the-default-
  row case from a fixture that produced the refusal fault; the 13-line overflow of a copied name from
  pressing `c` on a line holding a newline; the strip-then-`plainText` order and the value's clipping
  from render measurements.
- **Declined — `critic-CR-6` (minor).** Asked for the no-styling-theme alternative to be added to D5's
  Rejected list. Declined: the strip is chosen on measured evidence (identical body in pi-tui 1.4.0,
  1.7.0 and 1.8.0), `status.ts:2` already imports it at runtime, and a fake theme would still need
  `collapse` for untrusted bytes. The useful half was taken under `structural-S3-6` as the citation.
- **Declined — `critic-CR3-2` (minor).** Asked to cap the `Instrument` column. Declined on arithmetic:
  the offending line's own reason begins with the same long quoted name, so a 32-column cap still
  leaves it showing only that name at 76 columns, while clipping the text a line copies — which ruling
  15 ranks last to give way.
- **Declined — `critic-CR3-5` (minor).** Asked for an unspellable label for the file's tab. Declined:
  ruling 21 allowed a spellable label with a test proving the two tabs distinct, the spec carries that
  scenario, and an unspellable label would make it unbuildable.
- **Michael's own corrections, recorded as such.** Ruling 8's "says Jefferson ships it" was narrowed to
  the no-refusal case; ruling 21 was upheld on the `Configuration` label; ruling 19's "the design states
  where" was satisfied by `Parsed.written` after the critic showed the binding had no carrier.

## Settled Findings

Settled items carry a do-not-reopen condition. Each is stated once in `design.md` or in the delta it
governs; the pointer here is where the decision lives, not a second copy of it.

**Warnings and the read's facts**

- One composer for the accepted file's warning. `acceptedWarning` keeps the envelope `pi-jefferson:
  <path> `, unknown parts before pending parts, `row N: ` on unknown parts and none on pending parts,
  and the read's own multiplicity. `placement.ts` owns the sentences and the still-unknown and
  still-pending predicates only. Reopen only if D2 or D3 changes.
- `unknownNames` is kept, not derived from `placements`, because it is the read's record of the
  warning's once-per-row, first-spelling multiplicity. Same condition.
- Every per-name fact is matched by the placement's full name; pending entries carry `normalized`; the
  order is refused → still pending → still unknown → source. Refused comes first because a refusal is
  final and earlier pending entries stay in the list. A definition whose extension never registers is
  pending and never refused. Reopen only if D3 changes.
- `refusals` is empty on the no-file, unreadable and rejected paths, and holds the block's refusals for
  an accepted file that places no rows; the default row's ten placements go through the outcome rule
  like any other, so a refused `blank` makes all ten carry the refusal. Same condition, D2 or D3.
- The ceiling is `MAX_CELLS` per row, a placement's holder is its own cell's holder, and `not drawn`
  is the read's mark (no holder) rather than a value — it shows with or without a live sample. Reopen
  only if D2, D6 or D7 changes.

**The registry**

- One store, `Map<full, { extension, declaration }>`, read by `instrument()`, `instrumentSets()` (in
  first-registration order, each entry carrying `spelling` and its `declaration`) and
  `instrumentExtension()`. `stillUnknownName` tests `instrumentExtension(name) === undefined`, and
  `placementOutcome` reads that answer once for branches 3–4. This is what makes D3's four branches
  exhaustive by structure. Reopen only if D3 or D14 changes.

**The bound instrument**

- `drawn` and `render` share one closure-local `resolveAt`; `render` forwards its expiries and `drawn`
  drops them, so Rows neither calls `expireAt` nor `rendered`. `BoundInstrument extends
  DrawnInstrument`; `containProvided` and `BindInstrument` return `DrawnInstrument`; holders and the
  `holders` map are `{ current: DrawnInstrument }`, and `Placement.holder` is a readonly-typed
  reference to the same object. Reopen only if D4 changes.
- Each state's written format travels on `Parsed.written`, set in `parseFormat`'s one return, and
  `BoundState` gains `written` because `bindState` keeps only segments, style and fill. The guarantee
  holds because `Parsed` carries every key and `layerThreshold` merges one level deep — not because the
  parse is copied whole — and `written` stays required for that reason. Same condition.
- With no live sample, a line the footer draws carries its top-level written format from the static
  `topLevelFormat`; no `drawn` call is made and no value is drawn. A contained draw keeps that top-level
  format and draws no value. Reopen only if D4 or D7 changes.
- Rows renders each value once at `DRAWN_TEXT` (30), the widest `Draws` text; a filling value's tail
  clips at narrower widths, which ruling 10 accepts. The strip is chosen over a no-styling theme on
  measured evidence. Reopen only if D5 or D6 changes.

**The Rows plan and its literals**

- Spare columns go to `From` up to 50 before `Draws` grows to 32 and `Format` to 24, with the remainder
  to `From`; floors and gates are unchanged by the reordering. `Instrument` has no cap, because a cap
  clips the copied name and does not rescue the offending line's reason at 76 columns. `Format` is the
  last column and takes no gap, so it has 10 text columns from a render of 66 through 117. Reopen only
  if D6's columns change.
- `NOT_DRAWN` lives in `reference-sections.ts`, and `Draws`' floor is `visibleWidth(NOT_DRAWN) + GAP`,
  with the gates written as sums of the named floors. The one `GAP` lives there too and `DRAWN_COLUMNS`
  is private to that file. Reopen only if D1, D5, D6 or D7 changes.

**The seam and the view**

- Each `SECTIONS` entry carries its own headers and its own width rule; there is no `ColumnSpec` engine
  and no `columnWidths`, because the three pinned plans fill spare columns in incompatible orders.
  Reopen only if D1 changes.
- `ReferenceInputs` types the seam with `sample: Readings` — a value, built in the content closure on
  each call — so one frame reads one sample; E7 gains its Rows case. Reopen only if D1 or the seam
  changes.
- `ReferenceTab` keeps part 1's `sentence` and gains `lead`; `hasSources` picks the tab strip's row and
  the hints literal; `content` is `(section, source)`; `source` and `label` are `string | undefined`,
  undefined exactly for a section with no sources, so Rows' remembered source is `undefined` by
  construction. Reopen only if D1, D10, D13 or D14 changes.
- In Instruments and Rows `texts[0]` is `shownName`, and Rows' `From` is `plainText(outcome.text) ??
  ""`; `SectionFacts` measures `texts[0]` in every section. The clipboard gets `name` as written and
  the confirmation draws `shownName`. Reopen only if D1 or D9 changes.
- `placement.ts` imports `OWN_EXTENSION` at runtime and branch 4 compares `owner === OWN_EXTENSION`.
  Pressing a section's letter resets the scroll offset; tab and highlight are remembered per section,
  the offset is not. `Definition` carries its full `name` beside its bare `key`. Jefferson's tab label
  has one home, `registration.ts`'s `sourceLabel`, which both builders call. Same conditions as the
  decisions they support.
- A path under home is written by `homeRelative(configuration.path, sample.home)` from the store's
  guarded reading, not by a prefix replacement; with the released sample the path draws as printed.
  Reopen only if D13 changes.

**Spec and archive**

- The singular-to-plural requirement title is a `## RENAMED Requirements` block inside this change, and
  the sibling change's approved delta is not edited. The archive order is dry-run in a scratch copy
  because a header mismatch and a >500-character strict warning only appear once the sibling change
  archives — both were measured.
- "An extension's tab lists only what it published" and "A provider's variable is contained inside the
  reference" are MODIFIED to begin "In Variables", carrying part 1's scenarios word for word, at 490
  and 403 characters. The Source lines name settled and open points explicitly (`§5 settled 1 and 11,
  open 7`, `§5 open 9, adopted here`, `§5 open 12`, `§5 open 14`), and "One rule decides what a
  placement says" keeps its `traps 3 and 12` citation.

## Owner Decisions Required

None. Every finding across Stages 1–3 was resolved by Michael with `propose_fix` or `decline`, and every
lens reported `owner_questions: []`. No finding was escalated to Joel, so nothing waits on his ruling
before `tasks.md` begins.

One item is open by design rather than by ruling: the Stage 4 cleanup (`ZO4-1`) is deferred into
`tasks.md`, where the private resolver's signature and step order belong.
