# Council Synthesis

## Question and Scope

**The design question.** How does Jefferson put the eleven numbers pi's `/session` report shows into a
row, without a second accounting path, a new subscription, or any change to a shipped instrument, a
default or the provider contract?

**What binds the change.** Joel's rulings R1–R4 in `owner-rulings.md`: eleven missing figures, three
not in scope, no instrument or default changes, and the variable names. The binding variable-table
ruling in `michael-ruling-variable-table.md`, which gives each variable's requirement its statement of
whether the variable carries a number. The work it joins: the store's one entry scan, the shared
variable set, and the notice's one slot. ADR 0015's user-facing words — "row" and "instrument" — for
anything a user reads.

**Evidence the lenses had.** `proposal.md` and the two deltas (`specs/session-data-store/spec.md`,
`specs/statusline/spec.md`) as they stood before this round; `research-chidi.md` on pi's rules;
`research-eleanor.md` on the codebase; `michael-orientation.md` on what the change may not touch; and
the living specs the deltas modify.

**What this pass is not.** It is a review of two planning artifacts before `design.md` exists. No lens
read `design.md` or `tasks.md`, because neither existed. Two lenses, Comprehension and Catalyst, had
no way to list a directory and worked from the proposal's capability list, so
`extension-source-layout` was invisible to them until Structural and Codebase found its requirements
by source-import search.

## Lens Findings & Trade-offs

### Zoom Out — `council-zoom-out.md`

No findings. Five assumptions, four verified and one not: that the pi 1.4.0 to 1.7.0 parity and the
taiknr non-overlap in the research are accurate was not rechecked in that pass.

Its reuse case: extend the store's existing scan and the shared set rather than introduce a report
service, a parallel aggregate or a new subscription. Prefer a narrowly scoped pure cache-rule file
under `extensions/jefferson/data/` so that session accounting does not depend on notice presentation;
keep the host price lookup in `session-data-feed.ts` and text formatting under
`components/variables/`; reuse `tokens.ts`, `compact-count.ts` and `shipped.ts`. Resolve the remaining
file and formatter choices in the design, with a justification for each new file.

### Critic — `council-critic.md`

Four gaps to fix before the design is approved, and one cost verdict.

- **CR-1 (major).** The re-billing says "the misses pi's rule names", but pi's rule reads
  `message.usage.input` with no guard. Moving that copy from `messageEnded` into the scan that
  `sample()` runs puts an unguarded read on every render, and the living "A latest response carrying
  no usage" plus the `doesNotThrow` test at `tests/session-data-store.test.ts:255` say such an entry
  must not throw. One malformed entry would take the totals down with the new figures.
- **CR-2 (major).** The scenario "A derived figure's instant" moves `$uncachedTokens` when only the
  cache-read total changes, though its formula is input plus cache-write; `$cachedPercent`'s instant
  is stated nowhere.
- **CR-3 (major).** "Freshness never exceeds the host's delivery" is a fourth hand list of the scan's
  outputs that the delta leaves stale, and two new stalenesses are stated nowhere a user can see: a
  `!command` appends a message with no event after it, and a past miss's price is the registry's at
  the scan.
- **CR-4 (major).** The counts' text is left open inside a normative requirement, and the pointer that
  says so is a path into the change directory, which breaks when the change is archived.
- **CR-5, CR-6 (minor).** The repaint requirement fixes a mechanism ("comparing that whole result by
  value") that could compare scan state no user sees; and the re-billing cites a notice requirement as
  the one statement of the counting rule, then subtracts two parts of it.

Its cost verdict: the scan is already O(n) once per leaf move; the added work per assistant message is
arithmetic plus a rare synchronous registry `find`. "No question goes to Joel."

### Structural — `council-structural.md`

- **S-1.** The proposal's "no extension-source-layout delta" is nearly foreclosed by the statusline
  delta itself: `$rebilledTokens` must be a compact count, so a third datum group imports
  `compact-count.ts` and both "the count formatter two of them share" and the formatter's own header
  go false. The only placement that avoids it splits one datum across files by data type, which the
  workspace grouping rule forbids.
- **S-2.** pi's miss rule's "one home" is a notice requirement that also states the display gate the
  re-billing then carves out.
- **S-3.** A normative requirement defers the counts' observable text to a change-local consult.
- **S-4.** The proposal's Impact predates the binding variable-table ruling: it omits the registration
  test's two lists, that ruling's comment edits, and the `AGENTS.md:44` sentence that goes false if
  pi's rule changes home.
- **S-5.** Mechanism in the repaint spec.
- **S-6.** Two restatements: the percentage text, and an instant rule borrowed from sums for a ratio,
  whose spurious case is a ratio unchanged while its inputs both move.
- **S-7.** Two known limits unrecorded: the leaf-keyed price, and an append that fires no boundary.
- **S-8.** The notice's read path is not a symmetric open question: the cached scan can be stale at
  `message_end`, so reading it makes the notice depend on a render having happened.

### Readiness — `council-readiness.md`

Not ready for design as written: RDY-1 blocking, RDY-2 to RDY-6 major, RDY-7 to RDY-10 minor.

- **RDY-1.** The re-billing cites a notice requirement whose MUST says the display gate applies, then
  says it MUST NOT reach the figures. A normative contradiction, and not a scenario the statusline
  validation covered.
- **RDY-2.** The counts' text: a public output deferred to a dated document, with no scenario at a
  count of 1,000 or more. It also decides which files import `compact-count.ts`.
- **RDY-3.** The notice's read path, with a concrete case where a cache-warm entry is appended and
  `message_end` fires before any render.
- **RDY-4.** The price lookup gains no totality, laziness or disposal contract now that it runs inside
  `sample()`, and the peer range is `*`.
- **RDY-5.** The MODIFIED repaint body silently drops "MUST NOT rely on the host repainting for its
  own reasons".
- **RDY-6.** The instants are unsettled: how many, where in `INSTANT_NAMES`, and `$cachedPercent`'s.
- **RDY-7 to RDY-10.** A scenario that cannot fail; boundary and test-surface gaps including a
  call-site miscount ("six" for seven); migration and rollback unstated; and no stated proof for the
  refactor, the invariant lists, reference identity and Joel's live check.

Its migration verdict was favourable: every figure is derived at each scan, nothing is persisted, the
additions are additive.

### Codebase — `council-codebase.md`

- **CB-1 (blocking).** The requirement MUSTs compact counts and its own scenario says `$promptTokens`
  "shows 1,282,049", which the live `compactCount` renders `1.3M`. A behavioural test written from the
  scenario fails against the requirement.
- **CB-2 (major).** "unknown while the prompt total is 0" trails a three-subject sentence; under ADR
  0020 the two readings differ by a visibly empty row. And `$cachedPercent` with no cache activity is
  unpinned.
- **CB-3 (major).** The one home named for the misses is the notice requirement, whose MUST is the
  gated notice set. A coder who reuses `missNotice` gets 0 misses and fails "A miss the notice never
  showed".
- **CB-4 (major).** A foreign call lands on the read path with no stated answer for an unknown model;
  `data/` cannot reach `faults.ts`, so a swallowed failure would have no observable.
- **CB-5 (major).** `$rebilledCost` is a function of the model registry, but the derivation's named
  invalidations are entry appends alone.
- **CB-6 (major).** The proposal's docs list misses `docs/formats.md:24` and `:35`.
- **CB-7 (major).** Read literally, "one copy of the rule" turns every `message_end` into a full totals
  scan whose totals nobody reads, and puts a derivation outside a render.
- **CB-8 (major).** The layout delta is forced by the delta under review, not open for the design.
- **CB-9 (minor).** The fourth hand list, in "Freshness".
- **CB-10 (minor).** The counts' text.
- **CB-11 (minor).** `Object.keys(sample)` and `unreadable()`'s `unknown` literal are hand lists a new
  datum escapes.

It checked the delta's other current-state claims against the tree and found them true: the scan, the
notice's gates, the rate lookup, `/jefferson` reading the shared set dynamically, eight `Readings`
literals, the registration and configuration test lines, and the docs counts.

### Comprehension — `council-comprehension.md`

Three majors and a minor, told from a reader's side of the prose: the instant scenario contradicts the
stated `$uncachedTokens` formula; the re-billing says nothing about a historical price it cannot
resolve; the requirement defers the rule it depends on and never shows how a partly cached turn becomes
dollars; and the compact-count MUST sits beside a scenario showing `1,282,049`.

Its distinct contribution is the third one. It is the only lens that asked for the arithmetic to be
shown rather than restated, and its request is what the worked example answers.

### Catalyst — `council-catalyst.md`

- **CAT-01.** The proposal does not separate sharing the miss calculation from sharing the traversal or
  the notice's final selection. It prefers one cached scan with separate report aggregates and a
  minimal notice candidate retained.
- **CAT-02.** The leaf-keyed cache now has a second input, the rate reader, and the contract does not
  say whether a cached result's inputs are stable. Either declare a rate snapshot or split entry facts
  from pricing and name the invalidation.
- **CAT-03.** Each derived figure's instant should come from the latest observation of the inputs its
  own formula uses.

### Where the lenses agreed

- **The rule's one home (five lenses).** Critic CR-6, Readiness RDY-1, Structural S-2, Codebase CB-3
  and Comprehension COM-3, in the same words: pi's miss rule must be split from the notice's gate.
- **The instant defect (five).** Critic CR-2, Readiness RDY-6, Structural S-6(b), Comprehension COM-1,
  Catalyst CAT-03.
- **The counts' text (four).** Critic CR-4, Readiness RDY-2, Structural S-3, Codebase CB-10 — and with
  them the finding that a requirement may not defer an observable to a change-local file.
- **The fourth hand list (three).** Critic CR-3, Readiness's freshness finding, Codebase CB-9, with
  Codebase adding the `!command` lag and Critic the cached price.
- **The price lookup's contract (three).** Readiness RDY-4, Codebase CB-4, Catalyst CAT-02 — three
  different demands on one boundary.
- **The usage-less message (one, undisputed).** Critic CR-1 alone found it; no lens disagreed.
- **The layout delta (two).** Structural S-1 and Codebase CB-8 reached it independently.

### Where they diverged

- **A count's text.** Critic CR-4 and Structural S-3 leaned compact; Readiness RDY-2 and Codebase
  CB-10 recommended a whole number. Both sides agreed the defect was the deferral, not the form.
- **The notice's read path.** Readiness RDY-3 and Structural S-8 wanted the notice to walk the entries;
  Catalyst CAT-01 preferred one cached scan with a retained notice candidate.
- **A ratio's instant.** Structural S-6(b) and Catalyst CAT-03 wanted `$cachedPercent` to count from its
  own value's change; Readiness RDY-6 was content with the latest of its inputs.
- **The rate reader's failure.** Readiness RDY-4 wanted a never-throw guard and a scenario for it;
  Codebase CB-4 wanted the failure observable, or said the `data/` boundary leaves it unobservable.
- **The re-billed figures' files.** Readiness RDY-2 wanted them split by unit into `tokens.ts` and
  `cost.ts` so that no layout delta was needed; Structural S-1 and Codebase CB-8 held that split to be
  the forbidden grouping by data type.

## Synthesis & Recommendation

Proceed to `design.md` on the direction below. Each line names what settled it.

1. **Eleven names, one shared set, no new mechanism.** The three derived token figures are arithmetic
   over totals the store already holds; the five counts and the three re-billed figures are store data
   from the one entry scan, under the same key, with no new subscription (`michael-orientation.md` S3,
   S4; Zoom Out's reuse case).
2. **pi's miss rule becomes a requirement of its own,** stated once, with its constants named beside
   pi's file and line, and cited by both the notice's requirement and the figures' requirement
   (Critic CR-6, Readiness RDY-1, Structural S-2, Codebase CB-3, Comprehension COM-3).
3. **One home for the rule under `data/`,** carrying the pi 1.4.0 `shortcut:` pin, with the display
   gate, the variants and the text left in `data/notice.ts` (Zoom Out's placement preference; the
   layout ruling).
4. **One cache-read rate reader,** built by the feed from the model registry divided by a million,
   taken by the store at creation beside `readEntries`, consulted only where pi's rule consults it, and
   dropped at disposal (Readiness RDY-4, Codebase CB-4).
5. **The notice walks the entries at `message_end`** through the one shared scan function, and the
   store's cached scan keeps its one meaning: what the last sample read (Readiness RDY-3, Structural
   S-8, Catalyst CAT-01 declined).
6. **The re-billed figures are one datum group,** which is what writes the layout delta (Structural
   S-1, Codebase CB-8; Readiness RDY-2's split declined).
7. **The counts write whole numbers and the token figures compact counts,** so the delta states a text
   no implementer has to choose (Readiness RDY-2, Codebase CB-10, corrected against pi's report).
8. **No invalidation and no subscription for a price change;** the dollars are as current as the scan's
   leaf (Codebase CB-5; Catalyst CAT-02's split declined).

## Accepted & Rejected Feedback

**Accepted, with the ruling that carries it.**

| Feedback | Where it landed |
|---|---|
| CR-1, the usage-less assistant message | A scenario on "A cache miss is the miss pi's own rule names"; a deliberate-departure line in the proposal |
| CR-2, COM-1, CAT-03, S-6(b), RDY-6: the derived figures' instants | "A derived figure's instant", rewritten; `$cachedPercent` named |
| CR-3, CB-9: the fourth hand list | MODIFIED "Freshness never exceeds the host's delivery" |
| CR-3, S-7: the `!command` append | Widened "An append no turn boundary announces" |
| CR-3, CB-5, CAT-02: the cached price's currency | "A price that changes with no append" |
| CR-4, S-3, RDY-2, CB-10: the counts' text | A whole-number MUST, "A count past a thousand", and the pointer removed |
| CR-5, S-5, RDY-5: mechanism in the repaint spec | The repaint body rewritten; "Expensive derivations" restored to the living text |
| CR-6, S-2, RDY-1, CB-3: the rule's one home | The rule split into its own requirement |
| COM-3: show the arithmetic | "A partly cached turn" |
| CB-1, COM-4: the compact-count contradiction | The THEN rewritten to `1.3M` and 1282049 |
| CB-2: the fresh session and no cache activity | Scenarios on the Input, Uncached and cached requirement |
| CB-4, RDY-4: the unknown model | "A model the registry does not know" |
| CB-6: the missing docs counts | `docs/formats.md:24` and `:35` in the proposal's Impact |
| CB-8, S-1: the layout delta | A delta for `extension-source-layout`, and the proposal's bullet and capability list |
| RDY-3, S-8: the notice's read path | "A previous request taken as the message ends"; the proposal reworded |
| RDY-7: a scenario that cannot fail | "No subscription for the counts" made observable |
| RDY-8(a), (b), (e), (g): boundary and test surfaces | A content-not-a-list scenario; the worked example; the report test and the call sites to the tasks |
| RDY-9: migration and rollback | The design's Migration Plan |
| RDY-10: the proofs | The tasks' first, second and last groups and Joel's live check |
| S-4, CB-6, CB-11: the proposal's Impact gaps | A pointer to the ruling's table; the docs and `AGENTS.md:44` lines |

**Set aside, with the reason.**

- **RDY-2's placement and CAT-01's cached scan.** Reading the store's cache at `message_end` can be
  stale, and refreshing it there would change what "what the store last read" means. The two readers
  share one function, not one walk.
- **RDY-4's never-throw guard and CB-4's observable.** The one way the call throws is a stale context,
  which disposal already prevents; a swallowing guard would be a silent fallback nothing needs, and
  with no guard there is nothing to observe.
- **RDY-4's peer-range `*` concern.** The feed has called `modelRegistry.find` since the notices
  change, and the workspace rules forbid warning about what an upstream might change.
- **S-6(a)'s citation of `$contextPercent`'s text.** It is not the same rule: for a null estimate
  `$contextPercent` writes `?` and `$cachedPercent` reads unknown. The one-home work belongs in code,
  which the design carries.
- **S-6(b)'s instant from the ratio's own value.** It would make the store derive and hold the ratio,
  which the change's no-new-store-datum rule forbids, and it fails the deletion test.
- **S-7's `shortcut:` note and extra proposal bullet.** With no host event there is no condition under
  which the limit could be upgraded, and the spec scenario is the one home of the limit.
- **CAT-02's split that re-prices each render.** It adds a retained list of misses and a lookup per
  render to close a gap that lasts until the next message.
- **CB-7's cost premise.** pi runs the same full scan on every `message_end`, Jefferson already walks
  every entry there, and the walk is an event handler's computation rather than a value served to a
  read.
- **CB-11's `Object.keys(seed)` comparison** for the sample's key order. That test pins the order
  against a hand literal on purpose; another hand literal adds no protection. The other two hand lists
  are named in the tasks instead.
- **RDY-8(d)'s scenario per requirement for disposal.** The living disposal requirement already binds
  every datum; a scenario per requirement would be a second copy.

## Michael's Rulings

Nineteen disputes, all settled. Each entry gives the ruling, what decided it, and where it landed. The
labels are this document's; `michael-council-rulings.md` carries the rulings in the same order.

**1. Where pi's cache-miss rule has its one home.** Split the rule from the notice's gate. The archive
constraint shapes the remedy: openspec 2.1.1 refuses a MODIFIED block that drops a living scenario, so
the notice requirement keeps all four of its scenarios and the rule becomes a new requirement, “A cache
miss is the miss pi's own rule names”. The re-billing drops its carve-out. *Decided by* the orientation's
one-statement rule, the living text at `openspec/specs/session-data-store/spec.md:459-464`, the
measured MODIFIED-scenario check, and pi's own `computeCacheWaste` run for the worked example.
*Landed:* the new store requirement that states the rule; the re-billing body; the MODIFIED notice
body; the proposal's re-billing bullet. *Landed in the design and tasks:* one `data/` home for the rule with the
pin, `data/notice.ts` keeping the gate, the variants and the text, and `AGENTS.md:44` on the docs-pass
list if the rule leaves that file.

**2. A usage-less assistant message on the render path.** The one shared copy guards it: no miss
counted, the previous request left as it was, the message still counted, and the same guard covers the
message the notice evaluates. *Decided by* the living "A read is synchronous and total" and "A latest
response carrying no usage", and the `doesNotThrow` test at `tests/session-data-store.test.ts:255`;
measured, pi throws on the same input. *Landed:* the scenario "An assistant message carrying no
usage"; a deliberate-departure line in the proposal. *Landed in the design and tasks:* the departure
recorded, and a test beside the existing one.

**3. Whether the notice reads the store's cached scan or the entries.** The entries as they stand at
`message_end`, through the shared function, never the cache; the cached scan keeps one meaning, what
the last sample read. *Decided by* measurement: the cache refreshes only in `sample()`, `messageEnded`
walks `readEntries()` fresh, and pi's own `detectCacheMiss` runs the whole scan per message.
*Landed:* "A previous request taken as the message ends"; the proposal's "share one scan function" and
the sentence on where the notice gets its previous request. *Landed in the design:* the cached scan's
one meaning. Reading the cache, refreshing it behind a key check, and a second narrower walk were each
refused with a reason.

**4. What the cache-read rate reader promises.** One reader, `(provider, model) → rate per token`,
built by the feed from the registry divided by a million — that division in the reader and nowhere
else — taken by the store at creation beside `readEntries`, consulted only where pi's rule consults it,
dropped at disposal, used by both readers; today's per-message lambda goes. A model the registry does
not know reads 0, as pi does. No try/catch, and therefore nothing to observe. The peer-range `*`
concern is declined. *Decided by* pi's own fallback and the live feed's, the living rule against
touching a captured context, and the measured call path, which cannot throw for any provider or model
string. *Landed:* "A model the registry does not know"; the rule requirement's price clause. *Landed
in the design and tasks:* the reader's shape, its creation, its disposal, its single division.

**5. How current the re-billed dollars are.** The registry's price at the scan that read it, as
current as the scan's leaf, catching up at the next append; no invalidation and no subscription.
*Decided by* the living "Freshness never exceeds the host's delivery" and the measured absence of any
extension event announcing a price change. *Landed:* "A price that changes with no append". CAT-02's
split and S-7's note were declined.

**6. Stale lists of the scan's outputs, and appends no event announces.** Add a MODIFIED "Freshness
never exceeds the host's delivery": the body verbatim, the scenario's name kept, and only its WHEN
changed to "a render reads the context usage or any datum the entry scan yields". Widen "An append no
turn boundary announces" to include a `!command` entry. Nothing else — no subscription, no repaint
promise. *Decided by* the orientation's name-the-output-once rule and the measurement that every
append moves the leaf while pi announces nothing after a `!command`. *Landed:* both requirements in
the store delta.

**7. The MODIFIED repaint requirement.** A 447-character body that restores "MUST NOT rely on the host
repainting for its own reasons" and drops the mechanism, with the scenarios as the delta had them; and
"Expensive derivations" back to the living body verbatim, with only its scenarios changed. *Decided
by* the rule that a MODIFIED block replaces the living text, so every clause it does not mean to
change must survive, and openspec's length rule for MODIFIED bodies. *Landed:* both MODIFIED
requirements. *Landed in the design:* the mechanism — the turn-end comparison covers every datum the
scan yields, and scan state that is not a datum is kept out of the compared value.

**8. What `$promptTokens` writes.** A compact count: `1.3M` rendered, 1282049 handed out; `|group`
gives pi's exact figure. Not a question for Joel. *Decided by* the delta's own MUST, the living tokens
requirement, Joel's naming of the figure, and the measured formatter. *Landed:* the THEN of "pi's Input
beside Jefferson's input count".

**9. The fresh session.** Only the percentage is unknown while the prompt total is 0; the two sums read
`0`. *Decided by* the living fresh-session precedent, the rule that a ratio over nothing is unknown,
and the measurement that a fresh store's totals are known zeros. *Landed:* the requirement's closing
sentences, and the scenarios "A fresh session" and "No cache activity".

**10. Which instant each derived token figure counts from.** The latest instant of the totals its
formula reads — all three for `$promptTokens`, input and cache-write for `$uncachedTokens`, its three
for `$cachedPercent`. *Decided by* the orientation's rule, the code precedent in `$totalTokens` and
`$path`, and the change's rule that the three figures add no store datum. *Landed:* "A derived
figure's instant", rewritten. S-6(b)'s alternative was declined.

**11. The instants of the store's new figures, and the hand lists in the tests.** One instant per new
store figure, eight in all; their place follows the datum grouping, not an append-after-`notice` that
would shape production code for a test; the configuration test takes each expected instant by name and
its completeness from the shared set's own keys; the key-order assertion and the `unknown` literal are
named in the tasks; the new `Readings` members are required so the type check forces every fixture to
name them. *Decided by* the store stamping each field on its own and the measured test shapes.
*Landed in the design and tasks:* all of it. CB-11's `Object.keys(seed)` comparison was declined.

**12. The text of the five message counts and `$cacheMisses`.** A whole number, as pi's report writes
it; `|group` gives the grouped form and `|compact` the compact one. Not Joel's. *Decided by* Joel's
rulings that pi is the source of truth and that an instrument hands out already-formatted variables,
the bare-count precedent for `$blocks` and `$idle`, and pi's own report body. *Landed:* the counts'
body, "A count past a thousand", and "the misses a whole number" in the re-billing requirement. This
revised the orientation's lean toward a compact count, whose ground was the host footer's convention
for tokens rather than a convention for counts.

**13. Whether this change writes an extension-source-layout delta.** It does. The three re-billed
figures share one datum group, because they are one concept and one store datum; splitting them by unit
groups by data type, which the workspace rule forbids. So `compactCount` gains a third importer.
*Decided by* the workspace grouping rule, the layout spec's one-datum-group-per-file rule, the
delta's own compact-count MUST, and openspec's length rule for MODIFIED bodies. *Landed:*
`specs/extension-source-layout/spec.md`, MODIFIED "A grouping directory this change adds has a stated
rule", its body verbatim except "the count formatter two of them share" becoming "the text formatters
the datum groups share"; the proposal's capability list, Impact bullet and What Changes. *Held for the
design:* MODIFIED "The source tree has the ruled homes", which the ruling makes conditional on the
design adding a shared formatter file — the living body measures 499 characters, so its replacement
must stay at or under that, and the design names the home of the dollar text and of the
one-decimal-and-`%` text.

**14. Whether the percentage clause should cite `$contextPercent`'s text.** Declined; "one decimal and
`%`" stays in the requirement. *Decided by* measurement: `$contextPercent` writes `?` for a null
estimate and `$cachedPercent` reads unknown, and the living spec states "one decimal" nowhere else.
*Landed:* nothing in the specs; the one-home work is in the design, as the layout ruling's second
half.

**15. A scenario that cannot fail.** Replace "No subscription for the counts" with an observable one:
with only counts and re-billing formats placed, the feed holds the subscriptions it holds when no
format names them, and no `message_end`. *Decided by* the implementation-readiness standard and the
existing subscription-list tests, which show a real document can reach the branch. *Landed:* the
scenario in the counts requirement. *Landed in the tasks:* a test built from a real document, as
`tests/jefferson.test.ts:601-609` does.

**16. Boundary scenarios and test surfaces.** (a) A scenario for content that is not a list. (b) Covered
by the worked example. (d) Declined. (e) The tasks pin the new rows of the `/jefferson` report test.
(g) Readiness is right: `createSessionDataStore` has seven call sites, not six. *Decided by* pi's
`Array.isArray` guard, the living disposal requirement, the call-site search and the report test's
assertion. *Landed:* "An assistant message whose content is not a list". *Landed in the proposal and the
tasks:* the call-site count dropped from the proposal and the sites listed by file and line in the
tasks, with the report test's rows.

**17. Gaps in the proposal's Impact list.** The proposal gains `docs/formats.md:24` and `:35` under the
same remove-the-count remedy, a pointer to the ruling's "Edits outside the delta" table and to the
registration test's two lists, and `AGENTS.md:44` conditional on where the rule's copy lands. Text the
rulings make false also changes. *Decided by* Joel's standing ruling that documentation never blocks a
feature, and the variable-table ruling. *Landed:* `proposal.md` — the docs bullet, the tests bullet,
the layout bullet, "share one scan function", the uncounted wording for the requirements that name the
scan's output, the dropped call-site count, and a shortened "Open for the design" list.

**18. Migration and rollback.** No data migration; a revert is safe for sessions, with a document that
names one of the eleven refused as unknown on an older version, the default row rendering, and the
warning naming the instrument and the name; the pin moves with the rule. Joel's own configuration file
is never edited by a task. *Decided by* the living retired-name scenario and the ruling that no task
edits Joel's file. *Landed in the design:* its Migration Plan. Nothing in the specs.

**19. What the tasks must prove.** The notice's characterization already exists in
`tests/notice.test.ts` and stays green across the move without an edited assertion; the registration
test's two lists gain the eleven names red-first; the new datums get identity assertions; the final
group holds Joel's live check, marked his. *Decided by* the workspace rule that nothing is done until
Joel has watched it work, and the test-first bar. *Landed in the tasks:* all four.

## Owner Decisions Required

**None.** Michael marked no dispute `joel` or `escalate`, and both owner questions the lenses raised
were settled without Joel:

- **What `$promptTokens` and `$uncachedTokens` render** (Codebase's first owner question, with
  Comprehension's concern): a compact count, decided against the delta's own MUST and the living
  tokens requirement (ruling 8).
- **What the five message counts and `$cacheMisses` render** (Readiness's, Codebase's and
  Structural's shared question): a whole number, decided against Joel's rulings that pi is the source
  of truth and against pi's own report body (ruling 12).

Both are conventions the living specs and pi's report settle rather than product choices, which is why
neither is Joel's. No material trade-off is left for him before `design.md`.
