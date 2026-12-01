# Council Synthesis

## Question and Scope

**The question.** Jefferson's five token variables are session totals, and Joel wants a turn version
of each. What is a turn, what does its figure count, and how do the store, the specs and the shared
variable set take the new reading without disturbing the session totals, the notice path, the
provider contract or `/jefferson`?

**What the change is.** `proposal.md` states it: five new shared variables under exactly Joel's
names; a turn is pi's turn; a turn counts the main model's one response alone; the store gains the
latest response's usage as a datum; the turn-boundary repaint comparison widens to cover it; the
store's first requirement counts its holdings over Jefferson's shared variables instead of the
shipped instruments' defaults; and the number table loses the count in its title and gains the five
names. Deliberately absent: a turn cost, a new instrument, a change to the tokens instrument's
default, a provider or contract change, a taiknr change, and any new host subscription.

**Constraints in play.**

- Joel's rulings in `owner-rulings.md`: R1's five names with the session totals unchanged; R2, turn
  means turn in pi's sense; R3, the counts arrive on the model's response and no provider changes;
  R5, a turn counts the main model's response alone, never usage a tool reports; and R4, the
  instruction to start the change.
- `michael-orientation.md`'s settled model and traps: the reading is the latest response's usage held
  until the next response replaces it (S1, T2); it comes from the same keyed entry scan the totals
  use, never from an event payload (T9); no new subscription and no parallel scan (T9, 11-03); the
  store's visible-time and freshness requirements apply to every datum it holds; and the prose
  counts this change falsifies (T4, T12).
- The living specs the deltas must not contradict: `session-data-store`'s "Unknown is a
  distinguished value", "Freshness never exceeds the host's delivery", "Expensive derivations are
  bounded and invalidated by name", "A pushed change that alters displayed data results in a
  repaint" and "Store data does not survive a session replacement"; `statusline`'s number table and
  "Only a variable the format names can blank an instrument"; and `extension-source-layout`'s
  "the count formatter two of them share".
- ADR 0015's vocabulary for anything a user reads: "row" and "instrument", never "cell". A spec's
  internal scenario body is a developer artifact, so `session-data-store`'s scenarios keep the word
  its living siblings use (M3).
- The validator's 500-character ceiling on a requirement's text, which `--strict` fails on
  (`michael-council-rulings.md` M12's measurement).

**Evidence inputs.** The seven lens reports (`council-zoom-out.md`, `council-critic.md`,
`council-structural.md`, `council-readiness.md`, `council-codebase.md`, `council-comprehension.md`,
`council-catalyst.md`), `michael-council-rulings.md`'s nineteen rulings, `michael-orientation.md`,
`owner-rulings.md`, `proposal.md`, and the two delta specs under `specs/`.

## Lens Findings & Trade-offs

### Necessity and economics — zoom-out and catalyst

- **Zoom-out: no findings.** It recommends proceeding, and prefers folding the reading into the
  existing totals walk over a parallel scan, a second cache, a new subscription or a new datum group.
- **Catalyst: no findings**, no false compromise. One assumption unverified: that the existing
  implementation carries these extensions without a competing concession.

### Structure and duplication — structural

- **STR-1 (major).** The store's rewritten entry rule drops the derived-from case, so `home` — held
  only because `$path` derives from it — falls outside the rule.
- **STR-2 (major).** The widened repaint clause tests held datums while its sibling sentence tests
  displayed ones; the turn reading is the first datum no shipped default names, so both fire.
- **STR-3 (minor).** The number table's body and column header were reworded beyond the settled
  change.
- **STR-4 (minor).** "For the latest turn" is not the settled vocabulary.
- **STR-5 (minor).** No scenario pins an aborted response carrying partial non-zero counts.

### Migration and readiness — readiness

- **RDY-1 (major).** The exclusions list four sources; the scenarios test two.
- **RDY-2 (major).** The repaint scenario covers counts to zeros, not unknown to zeros.
- **RDY-3 (major).** Nothing pins that the reading comes from the entry scan rather than a
  subscription.
- **RDY-4 (major).** The new datum's freshness, scan-once and replacement/disposal behaviour is
  unstated.
- **RDY-5 (major).** A latest message with no usage, or a malformed one, has no rule.
- **RDY-6 (minor).** The number table's header and body drift.
- **RDY-7 (minor).** "Set order" is claimed without fixing where the five names sit.
- **RDY-8 (minor).** The "datums the instruments display" scenario is checkable only by inspection.
- **RDY-9 (minor).** The proposal lumps code prose and Markdown together.
- **RDY-10 (minor).** A mixed format blanks whole before the first response; readiness put a
  question to Joel.
- **RDY-11 (minor).** "Nothing breaks" omits rollback.

### Codebase fit — codebase

- **CB-1 (major).** The number table's body loses what its column is the one home of.
- **CB-2 (major).** `Readings` and `INSTANT_NAMES` are in neither the Impact nor a delta, though the
  timed scenario needs four new instants.
- **CB-3 (major).** `cost.ts:6` and `shipped.ts:32-33` become false and sit in no boundary.
- **CB-4 (major).** The ordered key list and the `unreadable()` guard are test consequences the
  fixture list misses.
- **CB-5 (minor).** The report's code does not change, only its pinned text; "set order" is
  undefined.
- **CB-6 (minor).** The previous reading must be captured before `sample()`, or the comparison is a
  no-op.
- **CB-7 (minor).** The first datum designed to disagree with the session totals has no fault
  surface and no stated live check.
- **CB-8 (minor).** The kept scenario name still says "the shipped instruments display" while its
  body counts variables.
- **CB-9 (minor).** The re-seed scenario's WHEN narrows away the append-order rule.

### UX and comprehension — comprehension

- **C1 (major).** Missing or partial usage is unspecified.
- **C2 (major).** The repaint rule forbids and mandates the same repaint.
- **C3 (major).** The entry rule's naming prerequisite contradicts the derived-from obligation.
- **C4 (minor).** No mixed-format example for a turn variable beside a known one.

### Contradictions across lenses

- **CB-8 against CRIT-1, STR-1 and C3.** Both are about the store's first requirement. The rule is
  fixed (M1) but the scenario is not renamed: openspec 2.1.1 refuses a MODIFIED block that drops a
  living scenario name, measured (M1). CB-8's rename is contested; a new scenario carries the
  variables rule.
- **CRIT-4 and STR-4 against the delta's own text.** Both find "latest turn" false under R5; M10
  replaces the body.
- **The critic's unverified assumption against the orientation.** The critic says Joel has not ruled
  that the 2026-11-30 model amends the 2026-11-03 rule. M2 finds two of Joel's rulings settle it and
  asks him nothing.
- **Readiness's owner question against Joel's existing rulings.** RDY-10 and C4 want Joel to choose
  between a blank instrument and a zero before the first response. M16 finds ADR 0020 and Joel's
  2026-11-16 ruling already answer it, and declines the scenario.
- **RDY-3 and RDY-4 against the ADDED body's source sentence.** Readiness wants a subscription
  scenario and `/new` and disposal scenarios; M5 declines both, with the store's keyed scan and
  per-session construction given as the reasons.

## Synthesis & Recommendation

**Recommended direction.** Proceed to design. Extend the existing cached usage derivation in
`data/session-data-store.ts`, declare the five names in `components/variables/tokens.ts`, and reuse
the shared registration, `compactCount`, the number modifiers and the report's enumeration. The
datum's meaning lives once in `session-data-store`; `statusline` cites it and owns the names and the
sum.

**Why.** Seven lenses converge: this is a model extension, not a subsystem. No lens asks for an
instrument, a provider change, a subscription or a new datum group; the seams that carry it — the
entry scan, its `(sessionId, leafId)` key, the turn-boundary comparison, the shared set, `/jefferson`
— all exist. The risk was in words, not structure: an entry rule that evicted a held datum, a repaint
rule with two operative tests, a datum with no freshness or source, and a table body that lost its
object. Michael's nineteen rulings close each one, and every fix fits the 500-character ceiling the
validator enforces.

**What the design must still decide.**

- The name and type of the required `Readings` field, four counts or `undefined`, and the fixture
  list `pnpm typecheck` reports once it is required (M14).
- The placement in `tokens.ts` and in `INSTANT_NAMES`, fixed by M13 but written into the file
  boundary.
- The comparison's shape: the cached entry captured before `sample()`, so unknown stays
  distinguishable from never-sampled (M4, CB-6).
- The test for "The datums the variables use" (M19) and the live check's four observations (M17).

## Accepted & Rejected Feedback

### Accepted

| Finding | What was adopted | Where |
|---|---|---|
| CRIT-1, STR-1, C3 | The entry rule counts what a variable shows or derives from, and the datums rule gets its own scenario | M1; `session-data-store` "The store holds the data its instruments display" |
| The critic's unverified amendment | The amendment stands on Joel's 2026-11-30 model and R1; no question to Joel | M2 |
| STR-2, C2 | The repaint test is what the store holds; both sentences reworded and the scenario's word aligned | M3; `session-data-store` "A pushed change that alters displayed data results in a repaint" |
| CRIT-3, RDY-2, CB-6 | Unknown to a value is a change; a scenario pins it; the cached entry is captured before `sample()` | M4 |
| CRIT-2, RDY-3, RDY-4, zoom-out | The reading comes from the existing keyed entry scan, never a payload; freshness and scan-once requirements amended | M5 |
| C1, CRIT-7, RDY-5 | Missing usage reads unknown, never an earlier response; a scenario pins it | M6 |
| RDY-1 | One scenario proves all four exclusions | M7 |
| CB-9 | The re-seed WHEN tests append order where it can fail | M8 |
| CRIT-4, STR-4 | The statusline body names the latest response and cites the store requirement; the proposal's bullet matches | M10 |
| CRIT-5 | The proposal states what the session totals additionally count | M11 |
| CB-1, CRIT-6, STR-3, RDY-6 | The table's body says what it is the one home of, within the character ceiling; the five names join in set order | M12 |
| RDY-7, CB-5, CB-2 | The order is fixed: declaration order in `tokens.ts`, instants after `cacheWriteTokens` | M13 |
| CB-2, CB-4 | The reading is a required `Readings` field; the ordered key list, the `unreadable()` literal and the disposed-store test are named | M14 |
| CB-3, RDY-9 | Code comments and test strings go to tasks; Markdown goes to the docs pass | M15 |
| RDY-10, C4 | No new rule: a named unknown variable blanks its instrument, and Joel's rulings already say so | M16 |
| CB-7 | The live check states four observations and names `/jefferson` as the triage route | M17 |
| RDY-11 | The proposal says "nothing breaks on upgrade"; the rollback effect is the Migration Plan's | M18 |
| RDY-8 | The datums scenario gets a real test over a Proxy that records each key read | M19 |

### Rejected or set aside

| Finding | What was set aside | Why |
|---|---|---|
| CB-8's scenario rename | The old scenario keeps its name and covers only what that name says | M1: openspec 2.1.1 refuses a MODIFIED block that drops a living scenario name, measured |
| CRIT-6, STR-3, RDY-6's verbatim restore and header revert | The body keeps `Number` and a shorter sentence | M12: the restore measures 545 characters against the enforced 500 |
| RDY-3's no-new-subscription scenario | No scenario added | M5: the body's source sentence rules out a payload, and the feed's four unconditional subscriptions are already pinned by a test that deep-equals them |
| RDY-4's `/new` and disposal scenarios | No scenarios added | M5: the store is built per session start, so `/new` is "Before any response", and disposal is already "Reading after the footer is disposed" |
| CRIT-7's partial or non-finite counts | No rule | M6: no writer produces them, and the session total on the same entry has the same exposure |
| STR-5's partial-counts scenario | No scenario added | M9: "A turn that reports zeros" already fails any stop-reason filter |
| C4's mixed-format scenario | No scenario added | M16: the living "A named variable that is unknown" is already the mixed case |
| RDY-10's owner question | Not put to Joel | M16: ADR 0020 and Joel's 2026-11-16 ruling decide it |

## Michael's Rulings

Each row is one open dispute from `michael-council-rulings.md`, its ruling, what decided it, and
where it landed in this change's artifacts. All nineteen are settled; none is Joel's.

| # | Dispute | Ruling | Decided by | Where it landed |
|---|---|---|---|---|
| M1 | The store's entry rule drops the derived-from case | Settled: the rule counts what a variable shows or derives from; the old scenario keeps its name and narrows to the instruments' case; a new scenario carries the variables rule; "A datum no instrument displays" asks what no variable uses | The living "The home directory is held beside the working directory" and "A declared provider field is store data"; R1 | `session-data-store` MODIFIED "The store holds the data its instruments display": body, the kept scenario's THEN, the new "The datums the variables use", and that scenario's WHEN |
| M2 | Whether this change may amend the 2026-11-03 rule | Settled: it stands, and Joel need not be asked | The 11-03 ruling's own "Don't invent what we don't have to"; Joel's 11-30 model of variables; R1 | `proposal.md`'s bullet on the store's first requirement, unchanged and now sourced; the MODIFIED body above |
| M3 | Whether the repaint compares held datums or displayed ones | Settled: the test is what the store holds; both sentences reworded; the new scenario says "cell" like its siblings | The store's options carry no placement; the living "No held datum changes"; the notice gate is the feed's alone | `session-data-store` MODIFIED "A pushed change that alters displayed data results in a repaint": the first two sentences and the new scenario's THEN |
| M4 | Unknown to zeros at a turn boundary | Settled: unknown to a value is a change, so it repaints | The living "Unknown is a distinguished value"; T3 | Same requirement: added "A turn boundary brings the session's first response". The comparison's shape is `design.md`'s |
| M5 | Freshness and the reading's source | Settled: the reading comes from the existing entry scan, folded into the same walk and the same cache entry, never from a payload; the freshness and scan-once requirements are amended. RDY-3's and RDY-4's scenarios contested | The living "Freshness never exceeds the host's delivery" and "Expensive derivations are bounded and invalidated by name"; R3 | `session-data-store` ADDED body; new MODIFIED "Freshness never exceeds the host's delivery" and "Expensive derivations are bounded and invalidated by name"; `proposal.md` Modified Capabilities |
| M6 | A latest assistant message with no usage, or malformed counts | Settled for missing usage (unknown, never an earlier response, never a throw); declined for partial or non-finite counts | The living "Unknown is a distinguished value" and "A read is synchronous and total" | `session-data-store` ADDED body's last sentence, and the added "A latest response carrying no usage" |
| M7 | RDY-1: two exclusions have no scenario | Settled: every exclusion the body names gets one test | The body's own list of four exclusions, R5 | `session-data-store`: the rewritten WHEN of "A tool result carrying usage" |
| M8 | CB-9: the re-seed scenario narrows the append-order rule away | Settled: the WHEN names a tool result and a compaction after the latest assistant message | The body's "last in append order"; the living "Re-seeding from the new session" | `session-data-store`: "A session replacement" |
| M9 | STR-5: no scenario for partial counts on an aborted response | Declined: no change | "A turn that reports zeros" and S3 | No edit; the reason is in the Rejected table |
| M10 | The statusline ADDED body's wording | Settled: the body names the latest response, cites the store requirement, and does not restate the exclusions | R5; T2 | `statusline` ADDED "Five turn versions of the token totals"; `proposal.md` What Changes' first bullet |
| M11 | The proposal's "differ by what the tools spend" | Settled: the sentence is false; the store requirement is the one home of what a turn excludes | `scanTotals`, the living definition of the session totals | `proposal.md` What Changes' third bullet |
| M12 | The number table's body and header | Settled for the body: `Number` stays and the body says what the table is the one home of; the header revert is contested | The 500-character ceiling, measured at 496 against 545 for a verbatim restore; the living one-home rule | `statusline` MODIFIED "One table lists the variables and which carry a number": body, header and the five names in set order. The body keeps its `M19` citation, which names the archived ruling that made the table the home |
| M13 | Where the five names sit in the set and in `INSTANT_NAMES` | Settled: after `totalTokens` in the session totals' own order, and the four instants after `cacheWriteTokens`; the report's code does not change | Declaration order is set order; the living table lists names in set order | `proposal.md` Impact's `/jefferson` bullet stands true; the placement is written into `design.md`'s file boundary and tasks |
| M14 | The `Readings` shape and the store declarations the Impact leaves out | Settled: a required field of four counts or `undefined`; the ordered key list, the `unreadable()` literal, the disposed-store test and every full `Readings` literal are named | The local convention that every datum but `notice` is required and may be `undefined` | `proposal.md` Impact's Code bullet; the field's name and the fixture list are `design.md`'s |
| M15 | Which comments the change makes false | Settled: code comments and test strings are code and get implementation tasks; Markdown goes to the docs pass | Workspace `AGENTS.md`'s "Own the whole change"; the implementation gate | `proposal.md` Impact, split into code prose and Markdown |
| M16 | Whether a turn variable should blank its instrument before the first response | Settled, and not Joel's question: a named unknown variable blanks its instrument, and a turn that has not happened is unknown, never 0. C4's scenario declined | Joel's 2026-11-16 ruling; ADR 0020; the living "Only a variable the format names can blank an instrument" | No spec change; the behaviour is the live check's first observation in `design.md` |
| M17 | CB-7: no fault surface and no stated live check | Settled: the design records the live check, four observations in R5's terms, with `/jefferson` as the triage route and no log added | Workspace `AGENTS.md`; the 2026-11-06 configuration ruling; R5 | `design.md`'s live check; `proposal.md`'s Live check bullet stands |
| M18 | RDY-11: "nothing breaks" omits rollback | Settled: under an earlier Jefferson a document naming a turn variable is rejected and the default row renders | The living "Jefferson's variables are the bare names" and its "A retired name" scenario | `proposal.md` "nothing breaks on upgrade"; the rollback effect is `design.md`'s Migration Plan |
| M19 | RDY-8: the datums scenario is checkable only by inspection | Settled: a real test in `tests/instrument.test.ts` runs every shipped variable over a `Readings` behind a Proxy and asserts every key but `sampledAt` is read | The implementation-readiness standard; the local `unreadable()` convention | `design.md` names the test; the scenario it proves is `session-data-store`'s "The datums the variables use" |

## Owner Decisions Required

**None.** Nothing is open, and no question is Joel's. The one owner question this council raised —
readiness's RDY-10, seconded by comprehension's C4: before a session's first response, does a format
naming a turn variable blank its whole instrument, or show the turn figure as 0 or a dash — is
answered by Joel's own rulings. His 2026-11-16 ruling says a named variable that is unknown blanks
its instrument, label included, and his "unknown is never zero" contract gives a turn that has not
happened no other value. Michael settled it on those two (M16) and declined the scenario, so nothing
goes back to Joel.

No open owner decision remains before drafting `design.md`.
