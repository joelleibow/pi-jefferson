# Design Review

Four stages over `design.md`, with Michael as retained Oracle for every round's triage: Stage 1
(`design-review-1-zoom-out.md`), Stage 2 (`design-review-2-comprehension.md`, resolved in
`.pi/marbleization/turn-token-variables/dr-s2-resolve.md`), Stage 3 (three rounds of
`dr-s3-r*-council-critic.md` and `dr-s3-r*-council-structural.md`, resolved in `dr-s3-r1-resolve.md`
and `dr-s3-r2-resolve.md`), and Stage 4 (`design-review-4-zoom-out.md`). The stage log records one
Stage 1 finding, four Stage 2 findings, six and then four Stage 3 findings across two patched rounds,
a clean third round and a clean Stage 4.

## Stage 1: Initial Zoom Out

`council-zoom-out` against `zoom-out-standard.md`. Its recommendation: pass with one minor
correction.

| Finding | Severity | Where | What it said | Michael |
|---|---|---|---|---|
| ZO-1 | minor | Module & File Placement, `shipped.ts` row | The row told the implementer to make `shipped.ts`'s count read eighteen, but seventeen existing names plus five new names is twenty-two, so following the row would replace one false count with another. The lens measured the seventeen from `shipped.ts:31-46` and `tests/configuration.test.ts:2241-2250`, and the five from `proposal.md`, which retires none. | `propose_fix`, applied in Stage 3 round 1 (see CRIT-D2) |

The lens marked four assumptions verified: the existing entry scan and its `(sessionId, leafId)`
cache can own session totals and latest-response usage without a second scan or cache; `tokens.ts`
already supplies the compact text, raw number and derived-total changed-at pattern; the shared-set
assembly and the variables report enumerate new declarations without implementation change; and the
feed already subscribes to `turn_end` while `message_end` stays notice-gated, so the scan-derived
reading needs no new subscription.

It did not check, and said so: runtime correctness, typechecking and tests, because no implementation
exists in its scope; live repaint timing during long-running tools, which the design defers; and the
behavior of malformed usage objects written by pi releases before the researched versions.

## Stage 2: Comprehension Test

`council-comprehension`, doc-only over `design.md` alone. Both paraphrases are quoted verbatim as
that lens wrote them.

**What this proposes (naive paraphrase):**

> The design adds five variables for the latest assistant response’s token usage, using the existing session-record scan and cache. The value remains visible until a later response replaces it; missing usage is unknown, while an all-zero response is a real value. The store will compare this usage at turn boundaries for repainting and track change times for its four counts.

**How the existing system works, per design.md:**

> Jefferson currently derives session-wide usage totals by walking persisted session records and caches the result by session and leaf. Components consume the store’s readings, and the shared variable set determines the order shown by /jefferson. Turn boundaries trigger repaint checks, while the session totals and their change times supply the existing token variables.

Unstated assumptions and undefined terms it flagged:

| Finding | Severity | Where | What it said | Michael |
|---|---|---|---|---|
| C1 | major | D3, D4, D7 | The five variable names and the four instant names were never spelled out, though the spelling reaches configuration, `/jefferson` output and tests, so an implementer adding the cache-read variable had nothing to copy. | `propose_fix`: D7 gains a table that is the design's one home for what each turn variable reads, its instant and the order both lists take. The names themselves stay in `statusline`'s ADDED requirement, which the table cites as their home. |
| C2 | major | D6, D8 | The design did not say whether a change to one count stamps only that count's instant or all four. D6 read as one predicate over the whole reading; D8 described the total's changed-at as the latest of four. | `propose_fix`: D6 hands stamping to D8, D8 states per-count stamping against `session-data-store.ts:198-205` and `:188-197` with a mixed changed/unchanged example, and the `statusline` scenario "A turn total timed" is replaced with the one that pins a changed output against an unchanged input. Michael measured that spec edit in a temporary copy: `validate --strict` passes, `archive -y` applies, `validate --all --strict` then passes all four specs. |
| C3 | major | Module & File Placement, documentation paragraph; Migration Plan step 1 | The post-merge documentation edits pointed at exact sentences in other artifacts that the design did not reproduce, so the design alone did not hold the complete intended documentation change. | `propose_fix` in part: the closing paragraph becomes the docs pass's one checklist, by line and what becomes false in it, with the search that produced it; D10's ADR path becomes `NNNN` because 0029 is the spacer ADR; Migration Plan step 1 points at the checklist; the proposal's Impact bullet points there too. Michael **declined** the reviewer's ask for the complete replacement wording, because the docs pass writes that after the implementation is approved and wording written now would be a second home for it. |
| C4 | minor | Migration Plan step 2 | The live check named a scratch directory and a format but not the setup or where to read the response's four persisted counts. | `propose_fix`: the check becomes a `pi -a` run in a `mktemp -d` project holding its own `.pi/pi-jefferson.json`, with observation 2 naming `/session`'s Tokens Total as the figure Joel compares, and the first Open Question corrected because observation 1 is read before any response. |

## Stage 3: Critic Review Loop

Three rounds. `council-critic` and `council-structural` reviewed against `feature-spec-standard.md`;
Michael triaged each round and Bambadjan patched `design.md`.

**Round 1 — six findings, five fixes.**

- `council-critic` raised three. **CRIT-D1** (major): the Migration Plan listed the docs pass, Joel's
  live check and the archive as steps that can only happen after the pull request merges, but every
  push to `main` publishes to npm under `latest`, so that order would release the five variables
  before Joel had watched them work, and a post-merge live check would never become the
  Joel-observed task `implementation-readiness-standard.md` §3 requires. **CRIT-D2** (minor): the
  `shipped.ts` row still said eighteen names, twenty-two being the set's size after the change.
  **CRIT-D3** (minor): the live check left the "scratch agent directory" method without citing the
  ruling it departed from, and attached the 2026-11-06 citation to a sentence about where pi loads
  Jefferson from.
- `council-structural` raised three. **STR-1** (minor): the `statusline` delta's scenario "A turn
  count's number" was recorded in no ruling, council row, proposal bullet or design decision, and the
  lens read it as re-proving the existing "A count, formatted" with only the name swapped. **STR-2**
  (minor): the placement table named `tests/fixtures/hidden-edges.ts`, but the file is
  `tests/hidden-edges.ts`. **STR-3** (minor): observation 2 claimed pi's cache warm fires "no sooner
  than nine-tenths" of the cache lifetime, which is false for lifetimes between 10 and 100 seconds
  because pi takes `min(0.9·ttl, ttl − 10s)`.

Michael's round 1 triage: five `propose_fix`, applied — the Migration Plan re-headed as the order on
the branch with the live check placed after Validate approval, `tasks.md` pointing here for its setup
rather than restating it, a new step for the `release:minor` label and a closing "after the merge,
nothing remains" line; twenty-two in the `shipped.ts` row; the live check citing Joel's own words and
naming the method it replaces; `tests/hidden-edges.ts`; and the cache-warm sentence corrected to
`min(0.9·ttl, ttl − 10s)` counted from the request, citing `cache-warmer.js:15-20`. **STR-1 was
contested** and stands as settled.

**Round 2 — four findings, four fixes, clean after the patch.**

- `council-critic` raised two, both minor. **CRIT-R2-1**: D7's trade-off against appending the
  instants after `notice` was backwards — appending shifts no expectation, and only the chosen
  placement shifts the two. **CRIT-R2-2**: the `tests/registration.test.ts` row scoped the file's
  change to two message lines and left out the two hand-written arrays those messages count.
- `council-structural` raised the same registration finding independently as **STR-R2-1**, and
  **STR-R2-2**: D1 grounded "`getEntries()` is file order across branches" in `research-chidi.md` §5,
  which is the lifecycle-events table and states no order; the fact's home is
  `michael-orientation.md` T6.

Michael's round 2 triage: all four `propose_fix`, with STR-R2-1 recorded as a duplicate of
CRIT-R2-2 that one edit closes. D7's sentence now gives the measured trade-off — appending shifts no
expectation but breaks the span of `INSTANT_NAMES` from `contextTokens` to `cost`, which follows the
set's order. The registration row now names the pinned list of the set's names and the list of names
carrying a number beside the two messages. D1 cites T6 and pi 1.4.0's own `session-manager.js` lines.
He marked the round clean at streak 1.

**Round 3 — no findings.** Both lenses approved. `council-critic` re-checked the mechanism against
live code and pi 1.4.0 — the same scan and cache entry, the cache entry captured before `sample()`,
per-count stamping, observation 2's `/session` sum and the cache-warm timing, and the `release:minor`
convention — and found no defect in trust boundaries, concurrency, partial failure, timeouts or cost.
`council-structural` verified every structural claim it could reach, including the eight test files
holding `Readings` literals and the docs checklist's line references. Streak 2, so the loop closed on
two consecutive clean rounds.

## Stage 4: Intermediate Zoom Out

`council-zoom-out` again, auditing the Stage 2 and 3 edits for bloat or altitude drops. It passed with
no findings: the fixes added contract precision and release-validation detail, not new mechanisms or
layers, and the Stage 1 count correction is incorporated.

Five assumptions verified: the existing scan and cache own the datum without a second scan, cache or
subscription; `tokens.ts` already provides the text, number and derived-total pattern the five names
reuse; the shared-set assembly and variables report need no implementation change; the design now
resolves Stage 1's count with twenty-two and answers the comprehension review through explicit names,
per-count instant semantics, a documentation checklist and live-check prerequisites; and the expanded
migration procedure stays operational validation of the requested feature, adding no runtime
component, configuration key, dependency or observability mechanism.

It did not check: any source edit, typecheck, test or OpenSpec validation, its pass being read-only;
the earlier revisions through a version-control diff, which it read from the persisted Stage 1 and
Stage 2 artifacts instead; the host platform claims about package resolution, trusted project
configuration, cache-warming timing and release behavior; and live repaint timing and malformed usage
from older host releases, both of which the design defers itself.

## Michael's Resolutions

| Round | Findings | `propose_fix`, applied | `contest` | `escalate` | `decline` | Outcome |
|---|---|---|---|---|---|---|
| Stage 2 | 4 | 4, with C3's wording ask declined inside its fix | 0 | 0 | part of C3 | patched |
| Stage 3 round 1 | 6 | 5 | 1 (STR-1) | 0 | 0 | patched |
| Stage 3 round 2 | 4 | 4, with STR-R2-1 merged into CRIT-R2-2 | 0 | 0 | 0 | clean, streak 1 |
| Stage 3 round 3 | 0 | 0 | 0 | 0 | 0 | clean, streak 2 |
| Stage 4 | 0 | 0 | 0 | 0 | 0 | passed |

Every fix landed in `design.md` except two: C2's replacement of the `statusline` scenario "A turn
total timed", which Michael measured in a temporary copy, and C3's pointer in `proposal.md`'s Impact
bullet. No `escalate` decision was taken in any round, so nothing was held for Joel.

Michael settled one owner question himself rather than escalating it. CRIT-D3's critic asked whether
a `pi -a` run in a `mktemp -d` project may stand in for the recorded "scratch agent directory" method
of running a live check. He answered from Joel's own words of 2026-11-06, which ask only that
`~/.pi/agent/pi-jefferson.json` be restored after validation, and treated "a scratch agent directory"
as a method later summaries recorded, not Joel's wording. See Settled Findings.

## Settled Findings

| Item | Raised by | Disposition | Why it is closed, and where its home is |
|---|---|---|---|
| Complete replacement wording for the documentation | comprehension C3 | `decline`, within a `propose_fix` | The docs pass writes that wording after the implementation is approved (`implementation-readiness-standard.md` §4). `design.md` holds the checklist of lines and what becomes false in them, and nothing more. Reopen only if the docs-pass process changes. |
| The five variable names living in D7's table as well as in `statusline` | comprehension C1 | settled at resolution | The names' home is `statusline`'s ADDED "Five turn versions of the token totals". D7's table uses them as keys and states only what the design owns: the field each reads, its instant and the order. Reopen only if the table starts restating a spec rule. |
| The `statusline` scenario "A turn count's number" | council-structural STR-1 | `contest` | The scenario belongs to MODIFIED "One table lists the variables and which carry a number" (`specs/statusline/spec.md:61-65`), not to "A number modifier formats the number a variable hands out", and it is the only proof that a turn variable carries its count as a number, which the ADDED body requires. It reads a different field from "A count, formatted". Its provenance is NM-R1 in `michael-orientation.md` §1 and design D8. Reopen only if that requirement or D8 changes. |
| The live check's setup, against the "scratch agent directory" method | council-critic CRIT-D3 | settled at resolution, not escalated | Joel's 2026-11-06 words ask only that his agent configuration file be preserved, and a trusted project's document, which Jefferson reads in place of the agent's (`extensions/jefferson/configuration.ts:912-913`), is never read or edited by the check. The number-modifiers live check ran in his own footer. Reopen only if the setup changes. |
| The four turn instants sitting after `cacheWriteTokens` rather than at the end of `INSTANT_NAMES` | council-critic CRIT-R2-1, against M13 | settled at resolution | Appending shifts no index-keyed expectation, but it breaks the span of `INSTANT_NAMES` from `contextTokens` to `cost`, which follows the set's order (`session-data-store.ts:23-27`; `shipped.ts:35-46`). The chosen placement keeps that span and costs the two expectations Risks names. Reopen only if the set's order or `INSTANT_NAMES` changes. |
| The duplicated registration finding | council-critic CRIT-R2-2 and council-structural STR-R2-1 | merged | Both lenses found the same row and the same two arrays independently; one edit in the `tests/registration.test.ts` row closed both. |

## Owner Decisions Required

None. No round carried an `escalate` disposition, and every resolve file records an empty owner
decision list. The one owner question any lens raised, in Stage 3 round 1, was answered from Joel's
own recorded words, as Settled Findings sets out.
