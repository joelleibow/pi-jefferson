# Council Synthesis

## Question and Scope

The design question: does an instrument's `active` and `inactive` formats belong in the format
inspector, the instrument binding and the refusal channels that already exist, or does choosing a
format from a reported Boolean need a selection mechanism of its own?

What bound the answer:

- **Joel's rulings R1–R3** (`owner-rulings.md`): the user owns the words for a state, the provider
  owns the value, no provider changes, and the two keys are the names.
- **Michael's settled points** (`michael-orientation.md` §2–§5, held by R3): the scope, the traps, and
  eleven design decisions already taken.
- **The ADD-only delta decision** (trap 3): the change adds requirements and modifies none, so it
  archives whether or not `number-modifiers`, which it stacks on, has archived.
- **Pre-1.0 terms**: a break is cheap, so a version-skew cost is acceptable if it is recorded.

What the lenses read: `proposal.md`, `specs/statusline/spec.md`, `research-chidi.md`,
`research-eleanor.md`, `michael-orientation.md`, and `owner-rulings.md`. No design existed, so every
lens reported on the proposal and the delta alone.

## Lens Findings & Trade-offs

**zoom-out — reuse, with two contradictory clauses.** It recommended the existing-module approach and
no new selection framework, dependency or source directory. Two findings. ZO-1 (major): the
unconditional one-flag limit rejects instruments that write neither key, contradicting the
byte-for-byte compatibility promise; source inspection puts today's limits on bars and composed
variables, not on ordinary Boolean variables. ZO-2 (minor): the claim that a threshold writing only
`format` shows it only before a report ignores the case where only one Boolean key is inherited.

**critic — the refusal channel is the blocker.** CC-01 (blocking): every flag is a provider's
namespaced variable, so every check that needs its answer travels `channel`, which is `instrument` as
soon as a format names a namespace, and at the join that is the only channel left; the four scenarios
promising a rejected document could not hold, and where they could, the outcome would turn on
`settings.json` order. Four majors followed: CC-02, a refusal for a field a later registration
declares contradicts "no document refused because a provider registered later"; CC-03, the binding can
freeze "no flag" if it is not bound to the flag the check accepted; CC-04, `readsBar`,
`topLevelFills`, `namespaces`, `names`, `pending` and `providerNameFault` are fixed at bind from the
top-level and threshold formats only, so a bar drawn only in `active` draws with no number; CC-05,
whether a flag named only inside `$bar(...)` or `$timed(...)` counts was unstated. Three minors:
CC-06, the living threshold requirement keeps an unconditional scenario the deltas cannot amend;
CC-07, version skew for a provider that opts in; CC-08, a new session's reset to no value. It put
cost, memory and latency at negligible: at most 15 bound states per instrument and one field-store
read per sample, running no provider code.

**comprehension — compatibility and the deferred check's lifecycle.** COMP-1 (major): the one-flag
limit contradicts the compatibility promise, since it rejects on an instrument's formats even when no
state key is written. COMP-2 (major): "a threshold writing only `format` shows it only while the flag
is unreported" contradicts the missing-state fallback. COMP-3 (major): the deferred check defines
neither when startup is complete nor whether a late registration restores a held instrument, so an
operator cannot tell how long blank rows are expected.

**structural — sound structure, two majors to resolve before the binding is drafted.** CS-1 (major):
the trap-1 join-order fix changes the timing of every join-time check, which the proposal's blanket
claim does not cover. CS-2 (major): the delta does not say whether a `$bar` in `active` or `inactive`
makes `thresholds` and `fill` acceptable, nor what a threshold reads while the picked format draws no
bar. CS-3 (minor): the Boolean-recognition rule is restated while `number-modifiers` already states
it. CS-4 (minor): three hand-kept copies of the option list get widened again with no tie. CS-5
(minor): format-string scenarios say "the document is rejected" without a channel qualifier. It
raised three owner questions: bar drawing in state formats (CS-2), whether this change owns the
join-order fix, and whether `activeAt` should be renamed before 1.0.

**readiness — migration-safe, but the refusal channel must be fixed first.** RD-1 (blocking): the
"document is rejected" scenarios name provider variables, which the channel rule refuses on the
instrument alone. RD-2 (major): the same check also runs at the join, where the outcome depends on
load order. RD-3 (major): nothing proves the offered list and the contract's union widen together —
three hand-written copies, no tie, and a one-sided edit keeps every test green. RD-4 (major): no
scenario pins which format's variables may blank the instrument while a state is in force. RD-5
(major): both load-order scenarios are worded around `settings.json` package order, which nobody had
verified, so the proof boundary must be named. RD-6 (major): the variable member, fault kinds,
refusal sentences, inspector output, per-sample pick, layering and log fields must be settled before
coding. RD-7 (minor): rollback and version skew are unstated. RD-8 (minor): whether `$bar(flag)`
counts as naming a flag. It also judged the behaviour migration-safe: additive, unchanged without the
keys, no provider change.

**codebase — three code facts outside the trap list.** C1 (blocking): the binding's bar-read gate
reads only the top-level format and the thresholds' written keys, so a bar only a state draws renders
an empty row with no fault while still claiming to fill. C2 (blocking): a field a later registration
declares is the case the requirement's "registered later" promise forbids, and it recommended the
check never refuse a variable whose field is undeclared. C3 (major): the join reports every fault and
refuses that instrument alone, so whole-document rejection is unreachable once a check waits on a
registration. C4 (major): the docs-pass list omits `docs/instruments.md` and
`docs/extension-authors.md`, the pages that tabulate the option set. C5 (major): the only flag
classifier is typed on `Readings`, which a load-time check does not have. C6 (minor): one fault kind
per scope is kept per session, so two wrong keys would report once. C7 (minor): "the instrument MUST
render `format`" can be read as the top-level format inside a threshold. It also asked two owner
questions: which channel a deferred refusal takes, and whether a later-declared field
refuses-or-waits.

**catalyst — no false compromise.** It found no compromise to break up: provider-owned values stay
separate from user-owned presentation, the design reuses the format and Boolean paths, and state
selection is independent of layout. No finding, and no architectural transform.

## Synthesis & Recommendation

Reuse, with the deltas corrected before the design is drafted. Nothing in the seven reports justifies
a second Boolean reader, a selection subsystem, a new directory or a dependency; every reported
defect was a statement in `proposal.md` or the delta that the code cannot hold, and every one of them
was a text remedy.

The converged direction:

1. **Refusals are the code's two channels**, not a per-instrument-kind rule. A flag is always an
   extension's variable, so a key check that turns on a field declaration refuses that instrument
   alone, in both load orders; only a fault judged from the parse alone rejects the document.
2. **The one-flag limit is scoped** to instruments that write either key, so an existing document
   naming two Booleans still loads.
3. **One rule for which format renders**: the bar's number chooses and layers the state, and the
   flag's latest value then picks that state's `active`, `inactive`, or its `format` where it carries
   no key for the value.
4. **The readers span every format the pick can choose**, so a bar drawn only in a state still gets
   its number, still chooses the state, and still decides `thresholds` and `fill` acceptance.
5. **Both lists of offered keys are tied by one compile-time assertion**, retiring the third copy.
6. **The flag named anywhere the one inspector's `names` holds it counts**, `$bar(...)` included.

## Accepted & Rejected Feedback

**Adopted, every one answered by a ruling in the next section.**

- ZO-1, COMP-1 — scope the one-flag limit to instruments writing either key.
- ZO-2, COMP-2, CC-06, C7 — state the threshold rule once, qualify the living requirement it
  touches, and say "the format of the state in force" everywhere else.
- CC-01, RD-1, C3, CS-5 — restate every refusal on the two channels.
- RD-2 — add the held-definition case in both load orders.
- CC-02 — narrow the "registered later" promise to the provider's first registration and add the
  later-field scenario.
- CC-03 — bind the pick to the flag the check accepted.
- CC-04, C1 — name the reading in the bar-in-one-state scenario, and list every reader for the
  design.
- CC-05, RD-8 — a flag counts wherever `names` holds it, `$bar(...)` included.
- CC-07, RD-7 — record version skew and rollback (design's Migration Plan and the docs pass), with
  the critic's sentence corrected: an older Jefferson refuses the whole registration, not one
  instrument.
- CS-1, RD-5 — this change owns the join-order fix; the proposal's claim stands, measured, and the
  tests drive the real listener, registry and field store.
- CS-2 — a `$bar` in a state format makes `thresholds` and `fill` acceptable.
- CS-3 — point to `number-modifiers`' recognition requirement instead of restating it.
- CS-4, RD-3 — one compile-time tie, proven to fail on either one-sided edit.
- RD-4 — only the picked format's variables blank the instrument.
- RD-6, C5, C6 — every name, kind and sentence is the design's to settle, with the four constraints
  the ruling fixes.
- COMP-3 — contested on substance: the living spec and the code already define the hold's lifecycle;
  the only change is that the "never registers" scenario now names the requirements that own it.

**Set aside.**

- C2's alternative — never refuse a variable whose field is undeclared — is declined. It cannot
  refuse a key written beside a provider variable that carries no field, because that field might
  still arrive, so a common user mistake would load silently; a second flag would also be undecidable
  while a field is undeclared. A loud refusal in a rare provider shape is the better trade.
- Re-running the join on every registration, which would have made C2's route work, is not taken: it
  changes ADR 0019's one-shot join for every key.
- CC-08's new-session scenario is declined as a second statement of a fact the existing
  `fields.clear()` behaviour and "Before the provider's first report" already cover.
- Structural's second and third owner questions are not Joel's: §5 point 11 (held by R3) already
  requires the join fix, and the `activeAt` / `active` pair is Joel's own 2026-11-25 and 2026-11-30
  shape. C6's both-keys-wrong scenario is declined because `settingsFor` returns its first refusal.
- Catalyst accepted nothing and rejected nothing: it found no false compromise.

## Michael's Rulings

Each row is Michael's, on the evidence the row names. "Landed" says where the ruling's required
changes went.

**1. Which channel refuses a flag-dependent fault.** Settled, and not Joel's question: council ruling
M11, now living, already answers it. Every check that turns on whether a named variable is a flag
takes the channel the composed check for `formats` takes today — `channel`, judged after the wait — so
in both load orders a key beside provider variables none of which is a flag, a second flag, and a
second composed variable across the states refuse that instrument alone: rows `blank`, one warning
naming it and the key or the second name, the rest of the document rendering. Where no format names an
extension's variable, `channel` equals `own`, so `path` writing `active` or a definition over `$model`
rejects the document. Faults judged from the parse alone stay on `own`: a value that is not a string,
a key whose format does not parse, a key the declaration does not offer, and a second bar. Decided by
living statusline "A provider's variable is checked when both are in hand" and "formats belongs to the
instrument whose formats name a composed variable", `extensions-provide-instruments` J1(b), and
`configuration.ts` :441–442, :487, :829–833. **Landed:** `proposal.md` "Refusals follow the existing
channels"; spec "An instrument that names no flag refuses the two keys" body and its first four
scenarios; new scenario "A definition held for a provider's registration"; the rewritten THEN in "A
number field is no flag", "A field another name reads", "Two flags in one instrument", "A second flag
named in a bar", "A threshold's own key names another flag", "A second composed variable across the
two states"; a new provided-instrument scenario in "Each key's value is a format string".

**2. Whether the one-flag limit applies to every instrument.** Settled: no. An instrument MUST name at
most one flag only where it writes `active` or `inactive`, a threshold's included, on the channel row
1 sets. Decided by `michael-orientation.md` §2 and the proposal's own compatibility promise; the
deletion test is that the second-flag rule answers only which flag picks, and nothing asks that
without a key. **Landed:** spec "An instrument answers to one flag" body and new scenario "Two flags
and neither key written"; `proposal.md` "Refusals follow the existing channels".

**3. Which format renders in a threshold's state when the flag picks.** Settled: the rule is stated
once. The bar's number chooses and layers the state; the flag's latest value then picks that state's
`active` (true) or `inactive` (false) where the state carries that key, and that state's `format`
otherwise — before any report, or when the state carries no key for the reported value. Decided by
`bar-thresholds` 2026-11-25, ADR 0020 as amended by ADR 0022, `thresholds.ts` :48–60 and
`instrument-binding.ts` :350–353. **Landed:** spec "Inside a threshold the two keys layer as format
does" body, which now names living "A threshold sets the instrument's state at a percentage" as the
requirement it qualifies; new scenario "A threshold's format where the top level writes one key"; the
reworded THEN in "A threshold that writes only a format"; "the format of the state in force" replacing
"`format`" in "A flag with no reported value is not false" and "One of the two formats written alone is
enough", bodies and scenarios alike.

**4. A field only a later registration declares.** Settled: the critic's reading, and C2's alternative
declined. The check judges the declarations in hand and runs once; a later-declared boolean reaches
the pick through number-modifiers D4's live answer, and an instrument refused for it stays refused
until the next session reads the document. Decided by `michael-orientation.md` §5 point 11, held by
R3, and ADR 0019. **Landed:** spec "The check waits for the flag's field declarations" body narrowed
to the provider's first registration, and new scenario "A boolean field a later registration
declares".

**5. The flag the check accepted must be the flag the pick reads.** Settled: add the invariant, and
sharpen the load-order THEN to the user's words. Decided by R1, trap 1 and number-modifiers D4.
**Landed:** spec "The check waits for the flag's field declarations" body and scenario "The provider's
first registration arrives after the read".

**6. Whether the readers fixed at bind must count the state formats.** Settled: yes, and the scenario
must name the reading. `taiknr.pct` reads 60, and while the flag is true the bar draws 60% of its
columns filled. **Landed:** spec "Both keys are formats and take every rule a format takes", scenario
"A bar in one state". **For `design.md`:** list every reader that must span every state's formats —
the inspector, `drawsBar` (`configuration.ts` :444), `pending`, `namespaces`, `names`,
`providerNameFault`, `readsBar` (`instrument-binding.ts` :404–406) and `topLevelFills` — and show
`readsBar` true whenever any format the flag can pick draws the bar.

**7. Whether a flag named only in a bar counts.** Settled: a flag counts wherever the one inspector's
`names` holds it — bare, with a form, with modifiers or a colour, and inside `$bar(...)`; `$timed(...)`
can never hold one, because the parse refuses an extension's variable inside it. Decided by
`inspectFormats` as the single home of "the formats name a variable", living "A provider's variable is
checked when both are in hand", number-modifiers "A bar of a flag", and a probe in a throwaway clone.
**Landed:** spec "The flag is the Boolean a provider's field declares" body, with new scenarios "A bar
of a flag" and "A second flag named in a bar" under "An instrument answers to one flag".

**8. Whether this change owns the trap-1 join-order fix.** Settled: it does, and the proposal's claim
stands because it was measured — no existing check reads a declared type at the join, and swapping
`fields.declare` before `registry.accept` kept the suite at 915/915 with a clean typecheck. An
`instrument-registration` delta is added only if the design's route observably changes that
capability. Decided by `michael-orientation.md` §5 point 11 and the grep showing `declaredType` is read
only by `isBoolean`. **No `proposal.md` change**: its Impact already names the registration join.
**For `design.md`:** name the route, and test it in both load orders through the real listener,
registry and field store, covering the five number-modifiers scenarios and the living
provided-instrument scenarios that run before or after the read.

**9. Whether a `$bar` in a state format lets the instrument take `thresholds` and `fill`.** Settled:
yes. `thresholds` and `fill` are accepted; the instrument keeps the one bar variable found across all
its formats; that bar's number is read every sample, whichever text the flag picks, and chooses the
state; an unknown number counts as 0. Decided by `custom-instruments` 2026-11-30 Q2 ("2 is 1"), living
"An instrument takes thresholds and fill only when a format draws a bar" and "A bar's name is the one
its thresholds watch", `bar-thresholds` 2026-11-25, and `configuration.ts` :444 /
`instrument-binding.ts` :413–432. **Landed:** spec "Both keys are formats and take every rule a format
takes", new scenario "Thresholds a state's bar makes acceptable".

**10. `activeAt` beside `active` in one threshold object.** Settled: both names stand, nothing is
renamed; `activeAt` is the percentage a threshold applies from and `active` is the format for a true
flag, which `thresholds.ts` :98 already keeps apart because `activeAt` is taken off an entry before
its settings are read. Decided by R1 and `bar-thresholds` 2026-11-25. **Landed for the docs pass and
`design.md`**, not in the delta.

**11. How the two lists of offered keys are proven to agree.** Settled: one compile-time tie that
`pnpm typecheck` runs, in the file that also retires the hard-coded copy at
`tests/registration.test.ts:2327`; the design places it. Decided by trap 7, the requirement itself,
and a clone run in which adding a key to either list alone failed tsc with TS2322. **Landed:** new spec
requirement "The offered keys and the contract's option list name the same keys". **For `design.md`:**
the assertion's text, and the existing assertion sites that must change
(`tests/instrument.test.ts:109`, `tests/jefferson.test.ts:310`).

**12. Which format's variables can blank the instrument while a state is in force.** Settled: only the
picked format's. Decided by Joel's 2026-11-16 ruling, ADR 0020 as amended by ADR 0022, and
`format.ts` :636–641 with `instrument-binding.ts` :455–475. **Landed:** spec "The chosen format is the
instrument's whole text", new scenarios "An unavailable variable the chosen format does not name" and
"An unavailable variable the chosen format names". **For `design.md`:** `namespaces` spans every
format, so every extension any format names keeps wrapping the instrument against faults.

**13. How the two load-order scenarios are worded and proven.** Settled: as Jefferson's own observable
order — the first registration arriving after the read, and before it — with a proving test that drives
the real registration listener, registry and field store, carries no stubbed `declaredType`, and is
shown failing on today's order before the fix. Decided by trap 1 and the measured pi 1.4.0 handler
order. **Landed:** spec "The check waits for the flag's field declarations", both load-order scenario
titles and their WHEN clauses.

**14. Which names and shapes the design must settle.** Settled: all of it is the design's — the
variable member, the fault kinds and their sentences, the inspector's output, where the pick sits
relative to `atSample`, the two keys' layering, and the file list — with four constraints: D4's one
home is the adapter and neither `configuration.ts` nor `format.ts` reads `data/`; each key gets its own
fault kind and one warning results because `settingsFor` returns its first refusal, so C6's
both-keys-wrong scenario is declined; `layerThreshold` replaces a string whole, so no layering rule is
added; and the extension has no logger, so a refusal's record is its warning and kind. Decided by the
proposal's closing paragraph, number-modifiers D4, and the implementation-readiness standard.
**Landed in `design.md`**, which does not exist yet; the first two are also recorded in ruling 6 and
ruling 19 rows.

**15. When the deferred check finishes and what happens to a held instrument.** Settled, and CONTESTED
on substance: the living spec and the code already define the lifecycle, and this change adds nothing
to it. Startup completes at pi's `resources_discover`, a still-pending namespace is warned about once
then, and a held instrument keeps its extension watch so a later registration still joins and binds.
Decided by living "A provider's variable is checked when both are in hand" and "A custom instrument is
held, contained and configured as a shipped one is", `extensions-provide-instruments` 2026-11-15, and
`startup.ts` :65–84 with `registration.ts` :110–120. **Landed:** spec "The check waits for the flag's
field declarations", scenario "A provider that never registers", which now names those two living
requirements instead of saying "as they do today".

**16. Which pages the docs pass covers.** Settled as real but minor, since documentation never blocks a
feature: `docs/instruments.md` (:62, :70) and `docs/extension-authors.md` (:252) are added,
`docs/configuration.md` keeps its settings and threshold sections, and `docs/formats.md` gets only a
syntax example; the `OFFERED_OPTIONS` comment and `AGENTS.md`'s sentence about that list go on Derek's
report for the docs pass. **Landed:** `proposal.md` Impact, "Docs, in the docs pass".

**17. Version skew and rollback.** Settled, with a correction to the critic's sentence: an older
Jefferson refuses a provider's whole registration, not one instrument. The design's Migration Plan
states that a document writing `active` on a Jefferson-own instrument or a definition is rejected
whole there, and that a provider declaring `options: ["active"]` has its whole registration refused;
the docs pass states the second; and Joel's live check runs from a scratch agent directory, never by
editing `~/.pi/agent/pi-jefferson.json`, with his observation before the archive. Decided by living
instrument-registration "An option Jefferson does not implement", the pre-1.0 terms, and Joel's
2026-11-06 and 2026-11-08 rulings. **Landed in `design.md`'s Migration Plan, `tasks.md` and the docs
pass**, not in the delta.

**18. Whether a new session needs a scenario.** Settled: no change. Every session starts with no
provider registered and no value reported, so the existing requirement and its "Before the provider's
first report" scenario already describe it. Decided by `startup.ts` :98–112 and :149. **Landed:**
nothing; the scenario was already right.

**19. Whether the Boolean-recognition rule is restated.** Settled: take the pointer, minor. The
statusline requirement names instrument-registration's "A variable named for a boolean field counts as
a Boolean" and keeps only what is statusline's own — the keys answer to the Boolean the instrument's
formats name, with or without a number; a composed variable names no flag; no Jefferson variable is
one. The composed exclusion stays here because the registration requirement does not state it. Decided
by one-fact-one-place and number-modifiers' R13. **Landed:** spec "The flag is the Boolean a provider's
field declares" body. **For `design.md`:** record that moving the Boolean member out of the `number`
branch (`instrument-binding.ts` :272–276) serves both requirements from the one home.

## Owner Decisions Required

None. Michael marked no item `joel` or `escalate`. Three items reached him as lens questions to Joel,
and he ruled that each was already settled: the refusal channel by living requirement M11, the
join-order fix by `michael-orientation.md` §5 point 11 held by R3, and the `activeAt` / `active`
pair by Joel's own 2026-11-25 and 2026-11-30 rulings. Nothing else is a trade-off `owner-rulings.md`
leaves open.

## Where Each Ruling Landed

| Ruling | Landed in |
| --- | --- |
| 1, refusal channels | `proposal.md` "Refusals follow the existing channels"; spec "An instrument that names no flag refuses the two keys", "Each key's value is a format string", "The flag is the Boolean a provider's field declares", "An instrument answers to one flag", "Both keys are formats and take every rule a format takes" |
| 2, one-flag limit scoped | spec "An instrument answers to one flag"; `proposal.md` "Refusals follow the existing channels" |
| 3, threshold layering | spec "Inside a threshold the two keys layer as format does", "A flag with no reported value is not false", "One of the two formats written alone is enough" |
| 4, a later-declared field | spec "The check waits for the flag's field declarations" |
| 5, check and pick agree | spec "The check waits for the flag's field declarations" |
| 6, readers span states | spec "Both keys are formats and take every rule a format takes"; `design.md` (readers list) |
| 7, a bar names a flag | spec "The flag is the Boolean a provider's field declares", "An instrument answers to one flag" |
| 8, join-order ownership | no proposal change; `design.md` (route and both-order tests) |
| 9, a state bar takes thresholds | spec "Both keys are formats and take every rule a format takes" |
| 10, `activeAt` kept | `design.md` and the docs pass |
| 11, offered keys tied | spec "The offered keys and the contract's option list name the same keys"; `design.md` (assertion and sites) |
| 12, blanking | spec "The chosen format is the instrument's whole text"; `design.md` (`namespaces`) |
| 13, load-order wording | spec "The check waits for the flag's field declarations" |
| 14, design's to settle | `design.md` |
| 15, deferred check's lifecycle | spec "The check waits for the flag's field declarations" |
| 16, docs pages | `proposal.md` Impact |
| 17, version skew | `design.md` Migration Plan, `tasks.md`, the docs pass |
| 18, new session | nothing, declined |
| 19, pointer for Booleans | spec "The flag is the Boolean a provider's field declares"; `design.md` (one home) |
