# Design Review

`reference-overlay` was reviewed in four fresh-context stages against `design.md`, with Michael as
Resolver. The full review for each stage is kept beside this file; this record is the synthesis, the
triage, and what is left for `tasks.md`.

## Stage 1: Initial Zoom Out

Full report: `design-review-1-zoom-out.md`. `council-zoom-out` against `zoom-out-standard.md`, over
the design as it stood before any fix. Two findings, both major, and four assumptions it checked and
confirmed: the existing report already resolves and sanitizes variable text through `format.ts`, so
replacing its presentation needs no parallel format implementation; `components/reference/` has a
responsibility distinct from the variables, row and visuals directories; the compositor respects
vertical margins with `maxHeight` absent; and the current containment export is an instrument
wrapper.

- **ZO-1 (major) — the height budget ignores the overlay's margins.** D3 budgeted against the
  terminal's full row count, while D1's `margin: 1` reserves a row at the top and the bottom. The
  compositor computes available height after margins and pins an overlay's start row to at least the
  top margin, and it does not shrink an over-tall component when `maxHeight` is absent. Returning
  `terminal.rows` lines therefore puts the last line outside the viewport: on a two-row terminal the
  highlighted line lands at row 2, and on a populated 24-row terminal the frame loses its bottom
  edge. Recommended: one geometry contract shared by the wiring and the view, the budget derived
  from the rows and the actual margins, and a test through the host's layout arithmetic rather than
  the view's returned lines.
- **ZO-2 (major) — the claimed reuse of `containProvided` has no compatible contract.** The existing
  export wraps a `BoundInstrument`, takes namespaces and a fault recorder, and reports
  namespace-scoped instrument wording with an empty string as its fallback. D8 instead needs a
  plain-data per-variable read, a variable-scoped fault and unknown fallback lines, and neither the
  builder's arguments nor `VariableSet` carried a recorder. Recommended: keep the single-boundary
  policy, but name the minimal shared containment operation with its ownership, its callback and
  fallback contract, and the variable-scoped reporting path — no second catch policy and no
  synthetic instruments.

Its recommendation as given: "Revise two boundary contracts before proceeding: budget the overlay
against margin-adjusted height, and specify how the existing instrument-specific containment becomes
usable for per-variable content reads. The report replacement, component placement, host utility
reuse, and lack of timers or caches otherwise address the root problem simply."

Not checked: no implementation was edited or executed and no test was run; interactive terminal
behaviour, clipboard delivery and the wordmark's fidelity were not exercised.

## Stage 2: Comprehension Test

Full report: `design-review-2-comprehension.md`. `council-comprehension`, strictly doc-only over
`design.md` alone, paraphrasing before finding fault. Four findings major, two minor.

**What this proposes (naive paraphrase):**

> Replace the `/jefferson` transcript report with a keyboard-operated terminal overlay showing a
> live, tabbed variable reference. A content builder samples the store once per frame, resolves only
> the selected source's variables, and passes lines to a separate view that handles layout,
> navigation and copying. The provider contract gains optional grouping and meaning text, and the
> approved wordmark and frame appear when the available space permits. Documentation and the
> report-retirement ADR follow implementation approval, before the stacked changes are released
> together.

**How the existing system works, per design.md:**

> Today `/jefferson` samples the store once and prints a two-column variable report into the
> transcript. Variable sets are kept in registration order, and the existing formatter resolves
> variable text and privately determines the number read by a number modifier. The footer already
> receives repaint requests from store and provider activity, while an instrument boundary catches
> provider exceptions during rendering. The document also says pi supplies overlay, keyboard,
> clipboard, sizing and theme facilities that the new view can reuse.

- **C1 (major) — D3 and D13 demand mutually exclusive output at two and three terminal rows.** D3
  gives the one usable row to the highlighted line alone; D13 puts both the hints and the
  highlighted line among the returned lines at every tested height, those two included.
- **C2 (major) — a settled copy has no visible outcome.** D10–D12 both forbid the view a frame
  request and imply that a copy settling while the overlay is open requests one, and never say how
  an asynchronous confirmation becomes visible.
- **C3 (major) — a "form" is never defined.** The goal, D4, D8 and D10 use a variable's form and a
  form line without saying what forms exist, how they are found or ordered, how a form's value is
  resolved, or what its copy action produces.
- **C4 (major) — the Number column's rationale overstates what it can hold.** D2 claimed D5 writes
  numbers of at most nine columns, while D5 permits any finite number, and no overflow rule was
  stated.
- **C5 (minor) — undersized geometry is left open.** The rules do not say what happens below the
  frame plus the fixed Number budget, or which furniture survives between the smallest framed height
  and the full six-row budget; the width arithmetic reaches negative values.
- **C6 (minor) — the hints row omits `c` and reverse tab.** A user cannot discover the alternate
  copy key or how to move backward through sources.

One assumption it marked unverified: that provider numbers can exceed the Number column's width,
since the design stated no bound on a finite value.

## Stage 3: Critic Review Loop

Two rounds against `feature-spec-standard.md`. The reports and Michael's triage are in
`.pi/marbleization/reference-overlay/`: `dr-s3-r1-council-critic.md`, `dr-s3-r1-council-structural.md`,
`dr-s3-r2-council-critic.md`, `dr-s3-r2-council-structural.md`, with `dr-s3-r1-resolve.md` and
`dr-s3-r2-resolve.md` beside them.

Convergence: two rounds of the five-round cap, closed on two consecutive clean rounds, with no churn
stop. Every finding in both rounds was triaged and its fixes applied.

**Round 1 — 15 findings (critic 9, structural 6): one major, fourteen minor.**

- **CR-R1 (major) — the extension sentence's instruction never shows.** D10's literal is 128 columns
  for `taiknr`, D3 reserves one row for it, and D1 clips inside the frame, so at every laptop width
  the clip lands before `$<name>.<variable>` — the one fact R7 kept the sentence for.
- **CR-R2 (minor) — D11 leaves the copy queue open.** A copy queued before escape can be dropped, a
  pending copy shows nothing, and the queue has no bound, on Linux where one clipboard run can take
  ten seconds.
- **CR-R3 (minor) — the containment wraps Jefferson's own work.** D8 ran `collapse`, `numberOf`,
  the number writer and the composed path inside the provider boundary, so a Jefferson defect is
  recorded as the provider's fault and never fails a test.
- **CR-R4 (minor) — a provider sets the Variable column's width with no cap.** One long name drops
  `Meaning` and `Shows` for every line on that tab.
- **CR-R5 (minor) — D13's fake does not type-check.** `Pick<TUI, "requestRender" | "terminal">` says
  its `terminal` is a full `Terminal`, so compiling needs a cast, and a cast loses the rename guard
  D13 gives as its reason.
- **CR-R6 (minor) — two false statements about existing and new code.** Context lists
  `containVariable` as an existing boundary, and the `startup.ts` entry hands the view "the
  rejection path" (the handler's `.catch`) while naming no way to close.
- **CR-R7 (minor) — the installed components are never weighed.** The design hand-rolls highlight,
  wrapping and scrolling without a Rejected entry for pi-tui's `SelectList` and `ScrollView`.
- **CR-R8 (minor) — the frame fills the terminal on every tab.** That departs from the approved lab,
  which sized itself to its content, and Joel's live check did not name the look.
- **CR-R9 (minor) — the tab strip can clip the selected label away.** The design never scrolls or
  windows the strip, so the highlight can fall on no visible label.
- **ST-1 (minor) — two store guards have no stated home.** The no-footer branch and the
  released-store sample are observable requirements the deltas carry, and the design names neither.
- **ST-2 (minor) — the Number claim is wider than the measurement.** "Holds every number D5 writes
  in 10 columns or fewer" is contradicted two sentences later by the clipping rule.
- **ST-3 (minor) — `minWidth: 76` encodes two facts held elsewhere.** The art's 72 columns and the
  frame's 4 are stated in D1's Reason but not in code.
- **ST-4 (minor) — Migration Plan step 1 names the change as its own base.**
- **ST-5 (minor) — the spec's body minimum reads against D3's table.** The requirement asks for the
  design's body floor at every height; D3 draws one body line at six terminal rows.
- **ST-6 (minor) — the proposal describes a second fake the design rejects.** It calls
  `tests/fake-theme.ts` "a theme that renders in either colour mode"; D13 builds pi's real `Theme`.

The critic's recommendation was to revise before tasks. The structural lens passed with minor
revisions, finding the two-home split, the clipboard seam, the containment export and the extracted
number rule each with one argued home, and the specs, proposal and design agreeing on placement,
labels and archive order.

**Round 2 — 9 findings (critic 5, structural 4): one major, eight minor.**

- **CR2-1 (minor) — D5's strip corrupts exponent notation.** `toFixed(6)` returns exponent form from
  10^21 up, and a strip applied to a string holding `e` eats the exponent's last zero, so `1.5e30`
  writes `1.5e+3`; the pinned `1e21` case cannot catch it because that string has no `.`.
- **CR2-2 (minor) — the source list is unfiltered.** `variableSets()` returns extensions whose
  registration carried only instruments (`registration.ts:80-82`, `:97-100`;
  `registration-listener.ts:307`), so one would get a tab with no selectable line, against the
  spec's "A source with nothing in the section MUST have no tab".
- **CR2-3 (minor) — D8 never answers a source that is gone.** D10's fallback needs the answer inside
  one call per render; a throw in `render` is uncontained, and an empty tab would cost a second
  sample.
- **CR2-4 (minor) — nothing says where key handling gets the line order.** Of the two answers, one
  reads against the spec's "MUST keep no line cache" and the other is uncovered by D8's and D12's
  "one call per render".
- **CR2-5 (minor) — a rejected copy can crash the session.** D11 guards only what touches the view
  and does not say every rejection is caught; pi installs no `unhandledRejection` listener, so under
  Node's default an unhandled rejection reaches `uncaughtCrash` and exits pi.
- **ST-R2-1 (major) — D13 names none of the tests the rulings assign to the design.** Rulings 12, 14
  and 20 place the shared-TUI redraw test, the heading and meaning pins, and the footer's timed-piece
  test on the design, no `tasks.md` exists yet to hold them, and the scroll and uppercase scenarios
  had no named test either.
- **ST-R2-2 (minor) — one fact in two requirements.** The builder requirement's only scenario
  restates the grouping rule's import scenario, while its own rule is asserted under a different
  requirement.
- **ST-R2-3 (minor) — the Shows rule is pinned from two requirements.** The REMOVED block says the
  unknown-value rule moves to the added requirement, whose scenarios never test it.
- **ST-R2-4 (minor) — the proposal still calls settled questions open,** against D15 and the
  design's "Open Questions: None".

The critic found the design ready for tasks once its minor gaps were closed, re-checking the
round-1 fixes and D2's and D3's worked tables against their own rules. The structural lens approved
with edits and recorded no blocking item and no placement regression since round 1.

## Stage 4: Intermediate Zoom Out

Full report: `design-review-4-zoom-out.md`. One finding, minor.

- **ZO4-1 (minor) — three passages drop below contracts into helper and test mechanics.** D5
  prescribes the number writer's three-step string algorithm; D13 spells out the fake factory's
  `Pick<TUI>` / `Pick<Terminal>` parameter expression and the exact `t.mock.method` timer-mocking
  technique. The lens read that as documentation bloat rather than an unnecessary abstraction, and
  recommended keeping the numeric examples, the narrowed capability contract and the observable
  assertions in the design while moving the recipes into `tasks.md` or the tests.

Its recommendation as given: "Pass with minor documentation cleanup. The review fixes resolve the
earlier geometry and containment gaps without adding architectural layers, dependencies, timers,
caches or neighboring feature scope."

No triage: the workflow sends Stage 4 to Michael only when a finding is above minor, so ZO4-1 passed
without a resolver entry. `design.md` stays as Stage 3 left it, because those three passages were
ordered in by Stage 3's rulings (CR2-1, CR-R5, ST-R2-1, CR2-5) and nothing later overrides them. The
lens's recommendation stands as advice for the tasks writer: the detail may be restated in
`tasks.md`, but nothing is removed from `design.md` and nothing `design.md` requires changes.

## Michael's Resolutions

| Stage | Findings | `propose_fix` applied | Declined | Untriaged |
|---|---|---|---|---|
| 1 | 2 | 2 | 0 | 0 |
| 2 | 6 | 5 | 1 | 0 |
| 3, round 1 | 15 | 10 | 5 | 0 |
| 3, round 2 | 9 | 9 | 0 | 0 |
| 4 | 1 | 0 | 0 | 1 (minor) |
| **Total** | **33** | **26** | **6** | **1** |

No resolve file records an `escalate`, and every `owner_decisions` list is empty, so nothing went to
Joel from this loop.

**Applied, by stage.**

- **Stage 1** replaced both boundary contracts: the usable-rows closure shared by the wiring and the
  view, with D3's budget restated against it, and `containVariable` as one new export over a shared
  `contained`, with the ledger wired from `startup.ts`.
- **Stage 2** turned D3's heights into one order, one priority list and one table (C1); gave a
  settled copy its single frame request (C2); defined a form and its line in D8 (C3); replaced D5's
  algorithm with `toFixed(6)` and the clipping rule (C4); and rewrote D2's width plan from measured
  numbers with the frame's 4-column floor (C5).
- **Stage 3, round 1** shortened the extension sentence to `Write them as $<name>.<variable>, from
  your extension "<name>".` and pinned it at the narrowest render (CR-R1); bounded the copy queue at
  one waiting copy (CR-R2); narrowed the containment to the reads that reach provider code (CR-R3);
  typed the fake through `Pick<TUI, "requestRender"> & { terminal: Pick<Terminal, "rows" |
  "columns"> }` (CR-R5); made the `startup.ts` entry the one complete list of the view's inputs
  (CR-R6); recorded `SelectList` and `ScrollView` as rejected (CR-R7); recorded the fill-to-height
  choice and put the tall-terminal look on Joel's live check (CR-R8); named the no-footer guard and
  the no-sample rule (ST-1); narrowed the Number claim (ST-2); and corrected the spec's body floor
  (ST-5).
- **Stage 3, round 2** guarded the exponent strip (CR2-1); filtered the source list (CR2-2); made the
  builder answer a missing source with Jefferson's tab (CR2-3); gave the view's key handling its kept
  names and reworded the spec to "no cache of drawn lines" (CR2-4); made every copy's rejection
  unconditional and a refusal start the waiting copy (CR2-5); and named five missing tests
  (ST-R2-1), split the layout spec's scenarios (ST-R2-2) and the statusline's Shows scenarios
  (ST-R2-3), and pointed the proposal at D15 (ST-R2-4).

Two of Michael's own earlier rulings were narrowed inside the loop rather than defended: the
"narrowest render pi can give" became the frame holding from 4 columns, and ruling 6's body minimum
became the floor that applies only before the wordmark takes rows.

**Declined, with the reasons Michael gave.** CR-R4: the give-way order is ruled — `Meaning` first,
then `Shows`, then `Number`, `Variable` last — and a copied name is always the whole name. CR-R9:
the strip clips like every other line, and the sentence and the `$<name>.<variable>` lines identify
the source in view; with the known providers it uses 31 of 72 inner columns. ST-3: the art and the
frame come from Joel's rulings, and the "art at 76 columns" scenario catches a wider art. ST-4: the
sentence is accurate; the branch is `reference-overlay`, cut from `main` at `6fa834d`. ST-6: pi's
real `Theme` does render in either colour mode, and D13 says the helper builds it. C6: the fuller
hints measure 80 columns against 72 inside the minimum frame, and the current 68 show whole at 76.

**Fixes outside `design.md`.** One item patched `proposal.md` (ST-R2-4). Requirement text and
scenarios changed in `specs/reference-overlay/spec.md` for "An extension's tab lists only what it
published" and "A form is an indented line under its variable" (CR-R1, C3); "The keys and the
highlighted line stay in view", "The wordmark shows only when the rows can hold it" and "Copies run
in the order the keys were pressed" (C1, ST-5, CR-R2); "Closing disposes the view once and guards
every continuation" and "Copies run in the order the keys were pressed" (CR-R2, CR2-5); "The Number
column writes an integer as it is and rounds any other number" (C4) and "Enter or c copies the
highlighted line's name" (C2); "The overlay leaves the store's
readings alone", "The overlay is drawn for laptop and monitor widths", "The columns and their widths
come from fixed facts" and "A column's text clips in columns, and a pad carries a reset" (CR2-4, C5).
`specs/extension-source-layout/spec.md` gave its builder requirement its own placement scenario and
narrowed "Looking for the reference" (ST-R2-2). `specs/statusline/spec.md` split the Shows scenario
between the command requirement and "The Shows column is the variable's own text" (ST-R2-3).

## Settled Findings

Closed across the loop, with the condition that would reopen each.

**Stage 1.**

1. A terminal one row high shows no overlay. pi pins the overlay's top to its margin row and
   resolves the overlay options once at show time. Below R4's laptop and monitor target, and
   accepted. Reopen only if D1's margin or D3's budget changes.
2. The same escaping `then` getter yields two warnings: "an instrument naming `taiknr`'s variables
   failed to render" in the footer, and "`taiknr`'s variable `saved` threw" in the reference. The
   living "The boundary follows the variable" pins the first and "A provider variable's fault is
   reported for the variable" governs the second; both are true and each is told once per session.
   Reopen only if D8 or either living requirement changes.
3. No test drives pi-tui's protected `compositeOverlays`. The design cites the measured available
   height and top-margin rules, and the height test asserts line counts against the margins in the
   options the command actually passed. Reopen only if D1 or D13 changes.

**Stage 2.**

4. The hints row leaves out `c` and `shift+tab` (C6). Reopen only if D10's hint string or D1's
   `minWidth` changes.
5. Below a render width of 4 — a terminal under 6 columns — every line is the framed line clipped to
   the render width with the right edge dropped. Accepted, as the one-row terminal is (C5). Reopen
   only if D1's frame or `minWidth` changes.
6. A written number wider than the Number column's 10 text columns clips with `…`, because the
   column's width comes from fixed facts and no value may widen it (C4). Reopen only if D2's Number
   width or D5's rule changes.
7. A form's line has a blank Meaning: the contract carries one meaning per variable and none per
   form (C3). Reopen only if the contract gains a per-form meaning.

**Stage 3, round 1.**

8. `Variable` takes its longest displayed name plus 2 with no share cap; the give-way order is ruled
   and the copied text is always the whole name (CR-R4). Reopen only if D2's plan or "The columns and
   their widths come from fixed facts" changes.
9. The tab strip clips from the right inside the frame with no windowing; the sentence row and every
   `$<name>.<variable>` line identify the source in view (CR-R9). Reopen only if D10's tab strip or
   D1's frame changes.
10. `minWidth: 76` stays a literal in the overlay-options object, and D1's Reason states 72 + 4 = 76
    (ST-3). Reopen only if the art, the frame or D1 changes.
11. Migration Plan step 1 is accurate: `reference-overlay` is the branch, cut from `main` at
    `6fa834d` (ST-4). Reopen only if the Migration Plan changes.
12. The proposal's "a theme that renders in either colour mode" is true, and D13 states that the
    helper builds pi's real `Theme` (ST-6). Reopen only if D13's theme helper changes.
13. The hints row shows no `copying <name>…` indicator while a copy is pending: the only delay is a
    failing Linux clipboard, and that failure ends in its own message (CR-R2, partly declined).
    Reopen only if D10's hints or D11's copy rule changes.
14. The body fills the usable rows on every tab, so the frame's size and position stay put across tab
    changes; the look on a tall terminal goes on Joel's live check rather than into the design
    (CR-R8). Reopen only if D3's budget changes.

**Stage 3, round 2.**

15. Between keys the view keeps the last render's ordered selectable names and source names, as plain
    navigation state like the highlight and the scroll offset; every render replaces them and
    `handleInput` never calls the content function. This is not a cache of drawn lines, which is all
    ruling 22 forbids, and the spec now says "no cache of drawn lines" (CR2-4). Reopen only if D10,
    D12 or that requirement changes.
16. The builder answers a request for a source that is gone with Jefferson's tab, in the same single
    call per render; the returned tab carries the name it was built from and the view holds that name
    (CR2-3). Reopen only if D8's contract changes.
17. D13 names the tests rulings 12, 14 and 20 assign to the design, plus the scroll and uppercase
    view tests. Mapping every remaining spec scenario to a test is `tasks.md`'s job at Stage 5, and
    the design is not required to list every test (ST-R2-1). Reopen only if D13 changes.

## Owner Decisions Required

None. No stage produced an `escalate`, and the one item the council had left for Joel's eyes — the
look below the height that holds the wordmark, together with the frame's evenly spaced stops — is on
his live-check list in Migration Plan step 4 rather than an open question, because rulings 6 and 23
decide both.
