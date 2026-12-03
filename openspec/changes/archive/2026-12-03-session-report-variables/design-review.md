# Design Review

Four fresh-context stages reviewed `design.md` before `tasks.md` was drafted: Zoom Out (Stage 1), the
comprehension test (Stage 2), the critic loop with Michael resolving (Stage 3, four rounds), and a
second Zoom Out over the edits the middle stages made (Stage 4). The sources are
`design-review-1-zoom-out.md`, `design-review-2-comprehension.md`, `design-review-4-zoom-out.md` and,
under `.pi/marbleization/session-report-variables/`, `dr-s2-resolve.md` and `dr-s3-r1` to `dr-s3-r4`,
each round a `council-critic` report, a `council-structural` report and a resolve record.

Forty-six findings were raised. Forty carried a `propose_fix` disposition and were applied, two were
declined, and two were contested and settled by Michael. Stage 1's single finding was re-raised and
closed inside Stage 3 round 1, and Stage 4's single finding passed without triage. Nothing was escalated
to Joel, so this review closes with no owner decision outstanding.

## Stage 1: Initial Zoom Out

`council-zoom-out` against `zoom-out-standard.md`, read-only. Its recommendation was to pass with one
minor specification follow-through item: the design reaches the missing report figures through the
seams the extension already has (store, feed, variable groups, shipped composition), shares the
cache-miss rule without conflating notice presentation with accounting, and introduces no speculative
subscription, persistence or caching mechanism.

It verified four assumptions: the existing store/feed/variables/shipped separation is the structure to
extend rather than replace with new layer directories; the store caches whole-session derivations by
session and leaf while the notice reads entries independently at `message_end`; `number-format.ts`
implements locale-sensitive modifiers, not the fixed three-decimal dollar and one-decimal percentage
texts this change needs; and the installed pi algorithms are unreachable through the supported
extension API, so sharing Jefferson's existing copy is necessary rather than importing an upstream
helper.

One finding, minor:

- **ZO-1**, the missing layout delta block. The design selects `number-text.ts` and says the
  extension-source-layout delta gains a MODIFIED "The source tree has the ruled homes" block, but the
  delta held only "A grouping directory this change adds has a stated rule", so archiving it as it
  stood would have left the living source-tree requirement naming `compact-count.ts` as the directory's
  only shared formatter.

ZO-1 had no resolution record of its own; it was carried into Stage 3 and closed there by that round's
`structural-ST-1` and `critic-CR-R5` remedies (see "Michael's Resolutions"), and the Stage 4 lens
confirmed the block present in `specs/extension-source-layout/spec.md`.

## Stage 2: Comprehension Test

`council-comprehension`, strictly on `design.md` alone.

**What this proposes (naive paraphrase):**

> The design adds eleven session-report variables by extending the cached session readings and registering new variable groups, while deriving three token figures from existing totals. It moves the cache-miss calculation into a shared module used by both the store and the notice, and supplies both with a shared cache-read price lookup. It preserves the existing notice behavior, subscriptions, defaults, and provider contract, then schedules documentation and archival work after implementation.

**How the existing system works, per design.md:**

> According to the document, pi's session report calculates its figures from all session entries, including entries on other branches, and the extension must reproduce those calculations because pi does not export them. Jefferson already caches session usage and the latest response usage by session and leaf, while its notice independently scans fresh entries and contains a copy of pi's cache-miss rule. The notice is active only when a placed instrument can reference it; the store refreshes its cached derivation during rendering.

Five findings, each flagging an unstated contract or an inconsistency inside the document. Michael
applied all five as fixes (`dr-s2-resolve.md`):

- **C1** (major) — the design named neither all eleven variable names nor the mapping from the five
  message-count fields to their names, so the public API could not be enumerated from the document. The
  fix named each instant for the one variable that reads it, mapped the two reading groups' fields to
  their names in D4, and pointed at the statusline requirements as the names' one home, adding no list
  of eleven.
- **C2** (major) — pi's counting classification and miss detection were named but not defined, and no
  spec requirement was cited as their home. Michael declined the requested summary and required
  precise pointers instead: the rules have one home in the session-data-store delta, and a second copy
  in the design would drift.
- **C3** (major) — the three derived token figures had no formulas and D8 restated every text rule
  while claiming it restated none. The fix replaced D8's copy with pointers to the statusline
  requirements and moved the arithmetic itself into D4.
- **C4** (minor) — "the one entry scan" and "the walk runs once per render" read as one physical
  traversal, while D2 requires two walks over one read inside one cached derivation, plus the notice's
  fresh walk at `message_end`. The fix defined the term in D2 and stated the one-read constraint the
  existing read-counting tests impose.
- **C5** (major) — the live check contradicted itself ("Nothing is done until Joel watches" beside "if
  the check waits for a merged install, only the archive waits"), and its setup named a scratch agent
  directory. The fix replaced both paragraphs with one ordered section on the change's branch, using a
  trusted `mktemp -d` project run under `pi -a`, and recorded that it revises the method sentence of
  `michael-council-rulings.md` ruling 19(d) while that ruling's substance stands.

## Stage 3: Critic Review Loop

`council-critic` and `council-structural` against `feature-spec-standard.md`, each round with Michael
resolving. The loop met its exit condition at two consecutive clean rounds, inside the five-round cap,
without a churn stop.

| Round | critic | structural | Majors | Applied | Declined | Contested | Round status |
|---|---|---|---|---|---|---|---|
| 1 | CR-R1–R6 (6) | ST-1–ST-9 (9) | 3 | 12 | 2 | 1 | needs fixes |
| 2 | CR2-1–CR2-6 (6) | ST-R2-1–ST-R2-5 (5) | 2 | 10 | 0 | 1 | needs fixes |
| 3 | CR3-1–CR3-3 (3) | ST-R3-1, -2, -2b, -3, -4 (5) | 0 | 8 | 0 | 0 | clean (streak 1) |
| 4 | CR4-1, CR4-2 (2) | ST-R4-1, -2, -3 (3) | 0 | 5 | 0 | 0 | clean (streak 2) |

**Round 1.** The critic's two majors were boundary shapes the design left open rather than chose:
`messageEnded`, `missNotice` and `messageNotice` lost the numeric rate with no replacement contract
stated, and the live check could pass with no cache miss, so the moved rule and the new rate reader
might never run on the real host. Its four minors: the cache key inside D5's compared value, an
unguarded tool-call count on the render path, the layout delta block ZO-1 already reported, and Open
Question 1 overstating that the failure-path `turn_end` changed nothing. The structural lens reported
the same layout gap as its own major and, in eight minors, a stale pin pointer in `number-format.ts`, a
second copy of the disposal rule in the statusline delta, an undecided `INSTANT_NAMES` order, the
undecided `messageEnded` signature, a design sentence that amended a binding ruling by assertion,
unscoped restructure-only layout requirements, two hand-counted test strings, and two uncounted ADR
lines.

**Round 2.** The two majors were a missing export contract and a dropped release step. The rule's new
home named one export, yet the notice judges a message the entries do not hold yet, so it needs pi's
per-message detection, and ruling 2's usage-less guard for that message had no home or test. The
migration plan claimed to follow `turn-token-variables`' order but omitted its `release:minor` step, so
the feature would have published as a patch. Nine minors covered the notice path never being watched
live, a rollback that contradicted its own mechanism and hid that a revert publishes, a false claim
about when the store's cache refreshes, no operating view of drift, two stale conditionals left in the
proposal, a design sentence restating a spec observable, an unquantified "rare" in the scan-cost risk,
a "question" in Open Questions that was already settled, and a provenance gap where the delta dropped
text two binding rulings carried.

**Round 3.** All eight were minors: no planned test reached the unknown-model fallback where it lives,
the live check's notice observation could pass with nothing drawn, D9's ordering rule gave the three
token figures no written order, a third hand-counted test name, D5's by-value comparison with no stated
shape, a proposal sentence still describing one shared scan function, an ambiguous "both walks", and D12
restating the Non-Goals and the Context.

**Round 4.** Five minors, all lagging detail: the notice's `shortcut:` list omitted the TTL, the abort
step in the live check could not fail, two pointers cited an orientation note that lists one call site
fewer than the repository has, one D9 phrase gave a false reason for the placement, and the design
carried fixture recipes that belong to `tasks.md`.

## Stage 4: Intermediate Zoom Out

`council-zoom-out` over the edits Stages 2 and 3 made. Its recommendation was to pass with one minor
altitude-cleanup item: the design preserves the existing responsibility boundaries, adds no speculative
layer or mechanism, and supplies the layout delta Stage 1 found missing; review clarifications had added
some task-level detail, but no architectural bloat. It also verified that module placement keeps
dependencies pointing inward and that the fixed dollar and percentage texts are not a second copy of
`number-format.ts`'s mechanism.

- **ZO4-1** (minor, passed without triage) — "Test files this change touches" drops from
  architectural contracts into implementation instructions: it specified replacement test-name and
  assertion-message strings, constant-reader arguments, and entry order in a notice-test fixture. The
  recommendation was to keep the affected test surfaces and required observable proofs in `design.md`
  and leave exact strings, callback arguments and fixture order to `tasks.md`.

Stage 4 goes to Michael only for a finding above minor, so ZO4-1 carries no ruling. The fixture
material came out of the design in Stage 3 round 4 (`structural-ST-R4-3`), which moved compositions,
expected figures, helper line references and mutation results to the tasks while keeping the three
exact replacement strings. A tasks writer may take ZO4-1's advice on those strings and on constant-reader
arguments without changing anything `design.md` requires; the design stays as Stage 3 round 4 left it.

## Michael's Resolutions

Michael resolved every round of Stages 2 and 3, and answered the Stage 1 finding inside Stage 3 round 1.
The tally: 40 `propose_fix`, 2 `contest`, 2 `decline`, no `escalate`.

**Where the fixes landed.**

- `design.md` took the great majority: the two new exports and their result shapes, the usage-less guard
  in the private steps, the reader's contract, D5's `isDeepStrictEqual` over datums held apart from the
  cache key, the ordered migration plan with the live check, the label, the rollback and the operating
  paragraph, D9's written order for the three token figures, the per-file `shortcut:` lines, and the
  removal of D12 and of the settled "open question". Each fix's text is in the round's resolve record,
  not here.
- `proposal.md` took four corrections so it stopped stating as open or false what the design had
  settled: the `AGENTS.md` line, the "Left to the design" pointer, the single shared scan function, and
  the call-site pointer.
- `specs/extension-source-layout/spec.md` gained the MODIFIED "The source tree has the ruled homes"
  block, closing ZO-1, with the proposal's Impact and Modified Capabilities bullets changed from
  conditional to written.
- `specs/statusline/spec.md` lost the disposal clause and the "After the footer is disposed" scenario
  from "The message counts are variables", as a second copy of the living "Reading after the footer is
  disposed".

**Evidence class.** Michael did not rule from the reports alone. He measured several fixes in clones
under `mktemp -d` at `87ca0b3`: the reshaped rate signatures (typecheck clean, 1011 of 1011 with no
expected value edited), the layout block (validated, archived, 498 characters against the living 499),
the rule's two exports with its guards (typecheck clean, 1013 of 1013), the feed-level unknown-model
case (fails on a dropped `?? 0` and on `find(...)!`), the turn-end comparator (every turn-boundary test
green), and the host's failure-path `turn_end` in both pi versions, which closed the design's open
question about it.

**Contested, settled by Michael's evidence.**

- **ST-6** — the design's sentence revising ruling 19(d)'s method sentence. The revision is Michael's
  own Stage 2 ruling, and the rulings file stays a dated record that later rulings supersede without
  being rewritten. The design's sentence therefore stays visible.
- **ST-R2-5** — the statusline delta's dropped disposal clause and scenario, which two binding
  artifacts' validated text carries. Michael ruled the removal in round 1 under ruling 16(d)'s one-home
  reasoning, and reaffirmed it: the dated records are not rewritten, and nothing is unobservable
  because the living store requirement binds every datum.

**Declined.**

- **CR-R3** — naming the cache key in D5. D5's "it takes only datums" already excludes it, and an
  existing test that a leaf move alone does not repaint fails any comparison that includes the leaf.
- **CR-R4** — a guard for a non-object element in an assistant message's content. The host types
  content as typed blocks, pi's own count reads `c.type` with no element guard, and the design matches
  pi rather than inventing defence.

**Refused inside an applied finding.** CR-R2's accompanying suggestion of `$rebilledCost|decimal`: pi
writes the re-billed dollars to three decimals, which the bare variable already writes.

## Settled Findings

Closed items no later round may re-open. Each names the record that settled it.

1. **The rules and formulas stay in the specs.** `design.md` points at the requirements holding the
   message-counting rule, pi's miss rule with the worked example "A partly cached turn", the three
   derived formulas and every new variable's text, and restates none of them.
2. **Two walks over one read.** The store's session walk and the rule's walk take one `readEntries()`
   per `(sessionId, leafId)` inside one cached derivation; the notice's walk at `message_end` takes a
   read of its own. Approved at Stage 1 and reaffirmed in rounds 1 and 2.
3. **D5's comparator.** `node:util`'s `isDeepStrictEqual` over the scan's datums, held apart from the
   `(sessionId, leafId)` key; measured green against every turn-boundary test.
4. **No invented guard on content elements.** Jefferson counts tool calls as pi's report does.
5. **Ruling 19(d)'s method sentence** is revised by the trusted-project live check; the ruling's
   substance (Joel's file never edited, the check marked his) stands.
6. **No number modifier on `$rebilledCost`**, because pi writes three decimals and the bare variable
   matches it.
7. **The disposal rule has one home**, the living "Reading after the footer is disposed"; the
   statusline counts requirement carries no copy.
8. **The usage-less ended message gets no test of its own.** The host's type requires its usage, and it
   passes through the same private guard as the walk; the notice-path case with a usage-less entry in
   the session proves that guard (mutating either guard fails it).
9. **The rule's exports carry pi's names**, `computeCacheWaste` and `detectCacheMiss`, so a pin bump
   compares the copy with pi's file name for name; the store translates the result into its own
   `cacheRebilling` at its boundary.
10. **The unknown-model fallback is proven once, in the feed.** The `?? 0` and the division live only in
    the feed's reader, so one feed-level case owns the scenario and the store's tests keep readers of
    their own.
11. **The design holds ownership, the tasks hold fixtures.** `design.md` says which test file owns each
    scenario, why, and which harness reaches the branch with a real input; fixture compositions,
    expected figures, helper line references and mutation results belong to `tasks.md`.
12. **The three derived token figures sit after every name `tokens.ts` already holds**, in pi's Input,
    Cached, Uncached order, so `/jefferson`'s existing rows keep their places.
13. **The live check's abort step** aborts a prompt sent to a model of the same provider the session has
    not used yet, after the model-switch line has drawn, so the aborted reply carries a counted miss
    above the display gate. An idle wait is not an alternative, because pi's cache warming can keep the
    cache alive.

## Owner Decisions Required

None. Every resolution was `propose_fix`, `contest` or `decline`; nothing was escalated to Joel. The
one finding with no ruling, Stage 4's ZO4-1, is minor and by the workflow's rule does not go to Michael,
let alone to Joel.
