# Design Review

The four-stage fresh-context review ran over `design.md` while the change was being drafted. Stage 1 and Stage 4 used `council-zoom-out` against `zoom-out-standard.md`; Stage 2 used `council-comprehension`, doc-only, over `design.md` alone; Stage 3 looped `council-critic` and `council-structural` against `feature-spec-standard.md` with Michael as Resolver until two consecutive clean rounds. Michael resolved every finding except Stage 4's. The design is approved: Stage 3 closed at round 3 with two clean rounds behind it, and nothing escalated to Joel.

## Stage 1: Initial Zoom Out

`council-zoom-out` over `design.md` (`design-review-stage1-zoom-out.md`). One finding, minor. The lens's recommendation: "Pass Stage 1 with one minor placement correction." Its reasoning: the two-variable scope meets the stated need without new instruments, subscriptions, configuration or a parallel settings resolution, and the feed-composes-adapter, store-owns-sampling, variables-own-presentation split matches the repository's existing boundaries.

**ZO-S1-1 (minor, applied).** The `## Module & File Placement` Changed table sent the registration edit to `extensions/jefferson/components/variables/shipped.ts`, a file that does not exist. The composition module is `extensions/jefferson/shipped.ts`. The lens's concrete case: an implementer creates a second registration file that nothing imports, `pnpm typecheck` still passes, and the real `SHIPPED.variables` never gains either name, so no format can resolve one and the reference cannot list either. Michael applied the fix and named where the spread goes, so the implementer is left no placement choice (`michael-stage1.md`).

Michael raised two findings of his own in this stage, both minor and both applied (`michael-stage1.md`):

- **M-S1-1.** The STRUCT-06 row quoted live character counts that were already wrong, naming 461 for the limit's body when the measured body was 448 and the count's 462. The row now cites the cap `openspec validate --strict` enforces instead of a number.
- **M-S1-2.** `## Context` said Jefferson uses compaction in "exactly two places". Eleanor's cited section names three: the notice's `compaction` kind, the cache-stats walk's reset, and the entry scan's usage totals. The citation also misspelled that heading's "behavior".

The lens verified four assumptions: the settled scope decisions were not reopened; the feed already supplies `readBranch` and the store already keys scans and instants; the new files fit the repository's layout without a new layer; and the shared `compactCount` formatter carries the presentation. It ran no tests, typecheck, benchmarks or live probes.

## Stage 2: Comprehension Test

`council-comprehension`, doc-only, over `design.md` alone (`design-review-stage2-comprehension.md`).

**What this proposes (naive paraphrase):**

> The design adds two shared variables: a limit derived from pi’s compaction settings and context window, and a count of compactions on the current branch. Jefferson will read settings on each render sample, cache the limit derivation by its inputs, and count branch entries when the existing scan key changes. The change also updates formatting, documentation, tests, and a live check without adding a default instrument or host subscription.

**How the existing system works, per design.md:**

> Jefferson currently samples context usage into a store, but does not read compaction settings. It already encounters compaction through notices, cache-stat resets, and usage totals, and its feed supplies host readers to the store. Pi resolves compaction settings for the selected model and triggers automatic compaction when context tokens exceed the window minus the reserve.

Ten findings, seven of them major. The lens's recommendation: "Revise the design to make the limit’s unknown cases, host-data assumptions, compatibility boundary, and live check independently actionable before implementation."

- **COMP-1 (major).** The design promised four unknown cases and named three, without their input conditions.
- **COMP-2 (major).** The boundary between building the in-memory settings manager and resolving the limit was unstated, so a reader could not tell which malformed input becomes unknown and which throws.
- **COMP-3 (major).** The compatibility text discussed 0.74–0.87 only, leaving 0.88–0.98 and everything earlier unclassified under a wildcard peer range.
- **COMP-4 (major).** The live check placed no ratio instrument yet asked Joel to watch a ratio read `?`.
- **COMP-5 (major).** The live check gave no usable settings or document example, named no models or reserves, and restored nothing it wrote.
- **COMP-6 (major).** The design keyed the branch count on `(sessionId, leafId)` without stating the host guarantee that makes that sound.
- **COMP-7 (major).** A risk claimed the registry-refresh case was reflected on the next sample while saying the store holds the model pair, without naming a per-sample read.
- **COMP-8 (minor).** Instrument, the shared set, the reference and the instant `$timed(...)` counts from were used without introduction.
- **COMP-9 (minor).** "The context tokens at which pi compacts" implied compaction at equality, and bar and ratio behaviour for zero, negative and missing inputs was undefined.
- **COMP-10 (minor).** "Compared by value" did not define equality for a cloned settings object.

Two assumptions were flagged unverified, and each is the premise of a finding: COMP-6's branch guarantee and COMP-7's registry refresh. COMP-8 covers the missing term list. The lens read no code, spec, research or ruling, and ran no live check.

Michael resolved all ten `propose_fix` (`michael-stage2.md`, round status `needs_fixes`). The design now states each unknown case with the input that sets it; construction is measured to validate nothing on either version, so the catch stays narrow around the one call that refuses a setting; npm holds no release between 0.87.1 and 0.99.0, so every published version is classified; and the live check was rewritten with both scratch files, the expected arithmetic on what `Window:` displays, and a restore of everything it writes.

## Stage 3: Critic Review Loop

Three rounds against `feature-spec-standard.md`, resolved by Michael in `michael-stage3-r1.md`, `-r2.md` and `-r3.md`. Convergence was two consecutive clean rounds, reached at round 3. The round-12 cap was never near, and churn did not stop the loop.

| Round | Critic | Structural | Michael | Streak |
| --- | --- | --- | --- | --- |
| 1 | CRIT-1 (major), CRIT-2 … CRIT-6 (minor) | STRUCT-S1 (major), STRUCT-S2 … S6 (minor) | 12 `propose_fix`, `needs_fixes` | 0 |
| 2 | CRIT-1 … CRIT-5 (minor) | none | 5 `propose_fix`, `clean` | 1 |
| 3 | none | none | none | 2, approved |

Round 1's recommendation was "Revise, then proceed". Round 2's critic recommended proceeding after minor fixes, and its structural lens found "no new blocking, major, or minor structural findings". Round 3's lenses returned `findings: []`, and Michael re-checked every round-2 location himself before recording no resolutions.

**The two majors** were the seam and the invariant. The critic found that the new store boundary had no stated contract: no option names, no resolver or reader types, no exported function name, and nothing saying whether the store or the resolver stringifies the `compaction` section. Both the derivation-count test and the shipped-export pin depend on those names. The structural lens found that the limit's keyed settings derivation and the count's branch read falsify `ARCHITECTURE.md`'s Store paragraph, "No datum is derived from a second read under another key, so no two of them can disagree", while the design routed that edit "as C7 details" although C7 carries no `ARCHITECTURE.md` work.

**The minors, as the lenses made them:**

- the catch also swallowing pi API drift;
- a window-instrument remedy that cannot work when there is no context usage at all;
- `dispose()` cited as the released literal, and `:820` mischaracterised as pinning `INSTANT_NAMES` when it pins the file's export keys;
- a live check whose settings-write inventory did not match pi 1.9.1, and whose models and compaction state were unbounded;
- no rule for what a key-hit sample reads after case (1) wrote unknown;
- `turnEnded` listed as a site needing an edit it does not need, with a stale site count beside it;
- no alternative weighing pi's own exported `shouldCompact`;
- a residual stated as "a sample would throw" where the source reads as pi exiting;
- an expectation placed after the eight-second window it describes;
- a `File Boundary` cross-reference to a section that does not exist;
- a `branch.ts` premise that conflated the git branch with the session branch.

**Churn.** Rounds 1 and 2 each drew findings in places the previous round had patched, and each repeated a gap that round's own remedy opened: the held derivation record without an instant rule, the C8 split that left "four" stale, and the `/settings` bullet placed ahead of the expectation (`michael-stage3-r2.md`). Round 3's check found no finding in a round-2 location and no round-2 patch reopening an earlier one (`michael-stage3-r3.md`).

## Stage 4: Intermediate Zoom Out

`council-zoom-out` audited the Stages 2–3 edits (`design-review-stage4-zoom-out.md`). One finding, minor; no major. Its recommendation: "Pass Stage 4 with one minor altitude correction." The lens confirmed that the clarifications added no architectural layer, runtime dependency, subscription, configuration knob, private formatter or neighbouring feature, and that the Stage 1 registration path now reuses `extensions/jefferson/shipped.ts`.

**ZO-S4-1 (minor, open).** `## Decisions` → "The reading" → "The seam" prescribes implementation mechanics rather than contracts: the private cache record's complete shape, the `!==` compare-and-store sequence for pulled readings, and an inline conditional that builds the resolver's argument. The lens's point is altitude. The decisions that matter are the derivation key, the separation of the cached derivation from the last-observed reading, and value-based change stamps, and the lens notes that none of them needs the private representation or the sample's call expression spelled out; `session-data-store.ts`:237-248 and :310-319 already supply the pulled-reading precedent.

The stage log records this finding and no patch for it, and the current `design.md` still carries all three mechanics it names. Nothing in the lens's own rationale makes a contract depend on them, so this is an altitude correction for the next editor of the design, not a missing decision.

## Michael's Resolutions

Thirty `propose_fix` dispositions across the four stages, with no `contest`, `decline`, `escalate` or `prototype`:

| Stage | Resolved | Where the fixes landed |
| --- | --- | --- |
| 1 | 3 (ZO-S1-1, M-S1-1, M-S1-2) | `design.md`; M-S1-2 also annotates `plan-context.md` through the conductor |
| 2 | 10 (COMP-1 … COMP-10) | `design.md` |
| 3, round 1 | 12 (CRIT-1 … CRIT-6, STRUCT-S1 … S6) | `design.md`, plus `proposal.md`, `council.md` and `specs/session-data-store/spec.md` |
| 3, round 2 | 5 (CRIT-1 … CRIT-5) | `design.md`, plus `proposal.md` and `specs/session-data-store/spec.md` |
| 3, round 3 | 0 | none |

Each resolution's required change names its locations by section, and each fix's rationale says what it rests on, so the trace runs from an ID to a section without a second description here.

Two rulings departed from the remedy the reviewer offered, and each states why:

- **CRIT-2, round 1.** The critic offered two ways out: narrow the catch to pi's `Invalid compaction.` message prefix and rethrow anything else, or keep the broad catch and name the drift. Michael kept the catch where ruling 6 put it. Narrowing would copy a second pi fact, its error wording, under a pin, and a reworded message would then throw a user's invalid setting out of `sample()`, which the living "A read is synchronous and total" forbids. The structural guard already exists: the call is typed against the dev dependency, so the pin bump that meets a rename fails `pnpm typecheck`.
- **CRIT-4, round 2.** The critic suggested restating the residual and, if the unconditional read stayed, justifying it against the notice's `namesNotice` gate. Michael restated it at its real size and refused the gate: the store's other pulled reads are unconditional per sample, and clone plus stringify of Joel's real 3.7 KB settings measured 6.51 µs.

Where a claim was checkable, the resolutions measure rather than argue. They record runs in `mktemp -d` copies, with the checkout untouched, for the seam's types and TS2379, the type probe's TS2339, the reading sequence `170000 → undefined → 170000` at one derivation, the instants under a mutation that left the readings and the derivation count unchanged, the settings clone cost, `shouldCompact` at a window of 0, pi 0.87.1's footer throw reaching `uncaughtException`, and a scratch document checked through the real extension with nothing in `notified`.

## Settled Findings

Each item is closed. None reopens unless the artifact it names changes.

1. **The catch stays around the `getCompactionSettings(model)` call and is not narrowed to pi's message text** (round 1, CRIT-2). A pi that renames or removes the method makes the limit read unknown, and the pin bump's typecheck catches the rename with TS2339. `## Risks / Trade-offs` carries the residual and ADR 0040 names the two methods a pin bump re-checks. Do not reopen unless the catch or that Risks bullet changes.
2. **A window at or below 0 leaves the limit unknown, and Jefferson invents no window** (round 1, CRIT-3). pi reports no context usage there, so case (1) answers. The window-instrument remedy covers automatic compaction off and a refused setting only; with no context usage the window blanks too and `$compactions` is the reading that still moves. Do not reopen unless case (1) changes.
3. **The live check restores `~/.pi/agent/settings.json` by copying the whole file aside in step 1 and back in step 8** (round 1, CRIT-5), not by an inventory of keys. Models are chosen with Enter, which is session-only in pi 1.9.1 (`interactive-mode.js`:4711).
4. **No guard and no peer-range change for pi 0.74.0–0.87.1** (round 2, CRIT-4; ruling 6). The settings read stays unconditional on every sample and is not gated on a placed `$compactionLimit`. The store's other pulled reads are unconditional too.
5. **The 0.74.0–0.87.1 residual's premise is measured, not assumed** (round 3's re-check). pi 0.87.1's own `loadExtensions` loaded Jefferson's `extensions/jefferson.ts` with `errors: []`, registering `resources_discover`, `session_shutdown` and `session_start`, even though that release has no `getSettings` and its pi-tui has no `parseColor` or `backgroundAnsi`. With the round-2 measurement of a footer throw reaching `uncaughtException` and `process.exit(1)`, that supports the design's "pi exits at the first footer render".
6. **No extra correction touches product behaviour, the user-facing contract, scope or cost** (rounds 2 and 3). The two round-1 additions outside a finding's own text, and the round-2 set, were checked by word diff against `f3ef683` and by mtime: every edit lands inside a location that round had listed.

## Owner Decisions Required

None. Every stage artifact's `owner_decisions` is empty, no resolution carries `escalate` or `joel`, and no lens filed an owner question.
