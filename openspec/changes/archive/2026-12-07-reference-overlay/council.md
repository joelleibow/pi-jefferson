# Council Synthesis

## Question and Scope

**The question.** How does `/jefferson` become an overlay — one frame, one header, one section with
source tabs, one live table per tab — without a second report, a new configuration key, a timer, a
subscription, or a second copy of any fact the footer already holds? This change is part 1 of three
stacked changes (`owner-rulings.md` R17): the overlay and its Variables section.

**The constraints in play.**

- Joel's rulings R1–R9, R11 and R13–R17 bind, and R10 and R12 belong to parts 2 and 3
  (`owner-rulings.md`).
- The overlay only reads: it never expires or commits the footer's readings, never subscribes and
  never polls (`michael-orientation.md` traps 2 and 3).
- No new configuration key, no change to warnings, no change to the footer, the store or the
  registered names (`michael-orientation.md` §2).
- The published contract keeps its path and its CI pin, and the two new keys are additive and
  optional (`michael-orientation.md` §2).
- `AGENTS.md`'s standing rules: erasable TypeScript only, CI on Node 22 and Node 26 so a pinned
  string must match both, pads need a reset, measure columns rather than characters.
- Users read "row" and "instrument", never "cell" or "entry" (ADR 0015).

**The evidence the council read.**

- `research-chidi.md`: pi's overlay surface, key handling, the clipboard, the colour-mode path and
  the overlay layout arithmetic.
- `research-eleanor.md`: the codebase as it stands — the report, the registry, the adapter, the store
  and the test harness.
- `michael-orientation.md`: the binding decisions, the traps he measured, and the open questions he
  handed on.
- `owner-rulings.md`: Joel's words, quoted and dated.
- `proposal.md` and the four delta specs.

**Seven lenses reported.** All seven sent the change on to design with conditions, and none blocked
the concept: six said proceed, and the catalyst said revise the delta first. Between them they raised
three blocking findings and thirty-two major ones, and four lenses put seven questions to Joel that
Michael declined to forward (below).

## Lens Findings & Trade-offs

**Zoom-out (1 finding, minor).** ZO-1: the Impact list names the contract and the registration
listener for the two new keys and omits `components/instruments/instrument-binding.ts`, where
`adaptProvidedVariables` rebuilds every provider variable member by member. The change otherwise
reuses the registry, the name rules, the composed-text resolution and the host's own UI utilities,
and needs no dependency, no polling and no machinery for parts 2 and 3.

**Critic (14 findings: 6 major, 8 minor).** The majors: CR-1, a short terminal cannot hold the frame,
the six-row wordmark, the column header, the hints and the highlighted line, so "at every terminal
height" is unachievable; CR-2, the overlay's own width is stated nowhere and pi's default of 80
columns would hide `Meaning` on every screen; CR-3, column widths measured from live values would
move as values change, so `Meaning` could drop and return while the user reads; CR-4, a raw number
shows the binary-float tail; CR-5, a provider's `group` and `meaning` reach the terminal unfiltered;
CR-6, awaiting `custom()`'s promise and a copy in flight at close both leak past the overlay. Its
minors: CR-7 (tab and highlight behaviour unstated), CR-8 (the tab's label stated two ways),
CR-9 (truecolor and 256-colour art scenarios contradict), CR-10 (clipping at the terminal's width
would cut the right edge off the art rows), CR-11 (wording drift in the MODIFIED layout
requirement), CR-12 (a cache for the art and frame), CR-13 (the corners named only by the lab),
CR-14 (a wrong-typed key refusing the whole registration).

**Structural (13 findings: 5 major, 8 minor).** The majors: S1, the proposal calls file placement
open while the delta settles it; S2, the builder's top-level slot fits none of ADR 0009's six
responsibilities and `ARCHITECTURE.md` would not describe it; S3, the eight-heading gathering rule is
ambiguous exactly where `tokens.ts` forced it; S4, the extension tab's shape is stated two ways
across two deltas; S5, the clipboard seam is unargued against the living "Separation uses plain
imports". Its minors: S6 (the wrong-type requirement restates a living rule and describes a type
detail), S7 (a stale source and an over-broad import allowance), S8 (staging written into living
requirement text), S9 (unmeasurable conditions), S10 (the stops restated, and part 1 claiming part
3's dependency), S11 (an untestable prohibition), S12 (the two restructure requirements misread as
governing this change), S13 (the proposal restating the specs).

**Readiness (15 findings: 10 major, 5 minor).** The majors: RDY-01 the tab label, RDY-02 the overlay's
width and the art's threshold, RDY-03 the Number column's rule and its single home, RDY-04 nothing a
test can assert for the highlight, hints and confirmation, RDY-05 no thresholds for height or width,
RDY-06 provider strings drawn raw, RDY-07 `instrument-binding.ts` omitted, RDY-08 parts 2 and 3
cannot MODIFY requirements that exist only in part 1's unarchived delta, RDY-09 no oracle for the
approved art, RDY-10 `fakeTheme` cannot prove the theme scenarios. Its minors: RDY-11 a copy in
flight at close, RDY-12 the tab list read at open or every frame, RDY-13 scenarios proved only by
absence, RDY-14 wording drift and unnamed paths, RDY-15 the heading list written as prose that reads
as more than eight.

**Codebase (11 findings: 3 blocking, 5 major, 3 minor).** CO-1 (blocking): the adapter that builds
each provider's variable drops both new keys and TypeScript cannot catch it. CO-2 (blocking): two
living layout requirements — "A layout change preserves behavior and the configuration surface" and
"The existing tests are the proof of unchanged behavior" — forbid this change as written. CO-3
(blocking): a throw out of the overlay's per-frame render is unguarded all the way to pi's
`uncaughtException` handler, which exits the process. The majors: CO-4 the missing test scaffolding,
CO-5 the private rule for the number a modifier reads, CO-6 the width policy, CO-7 no legal home for
the eight heading strings, CO-8 the gathering rule ambiguous at `tokens.ts`. Its minors: CO-9 the
statusline's `$taiknr` heading, CO-10 `components/visuals/` missing from the closed list, CO-11
nothing proves the shipped art is the approved art.

**Comprehension (5 findings: 4 major, 1 minor).** C1 and CAT-1 both ask what causes a frame when a
provider reports a value, since the spec promises live updates and forbids the overlay a timer or
subscription. C2 and CAT-2 ask what yields when the terminal cannot hold the header, the table, the
highlighted row and the hints together. C3 asks how a mixed grouped and ungrouped registration, an
empty string and a control character render. C4 asks what `enter` copies on opening and after a tab
change, and what happens at the ends of the list. C5 (minor): the proposal calls confirmation length
and file placement open while the deltas settle both.

**Catalyst (3 findings: 2 major, 1 minor).** CAT-1 asks for proof that a provider's update is held
before the frame that redraws the overlay. CAT-2 asks for a minimum usable geometry and a stated
priority when the height runs short. CAT-3 (minor): the "After closing" scenario compares with the
transcript as it was before opening, which reads as a frozen transcript although the overlay is meant
for use mid-turn.

**Where the lenses converged.** The adapter's dropped keys (CO-1, RDY-07, ZO-1 — three lenses, three
severities), the width and height rules (CR-1, CR-2, RDY-02, RDY-05, CO-6, C2, CAT-2, S9), the
Number column (CR-4, RDY-03, CO-5), provider text (CR-5, RDY-06, C3), the frame's cause (C1, CAT-1),
the tab label (CR-8, S4, RDY-01, CO-9) and the art's oracle (RDY-09, CO-11, CR-9).

**Where they disagreed.** Severity, mostly. The dropped keys were blocking to codebase, major to
readiness and minor to zoom-out. The two layout requirements were blocking to codebase and minor to
structural (S12 read them as governing restructures only). CR-7 asked the highlight to stop at both
ends; R5's word is "cycle", and pi's own select list wraps.

## Synthesis & Recommendation

Proceed to design, with the delta specs carrying the rules the lenses found missing.

**The shape.** A content builder directly under `extensions/jefferson/`, because it is the
reference's per-frame flow and because the grouping rule bars `components/reference/` from importing
`format.ts`, the registry or the configuration. A view in `components/reference/` that takes plain
data and pi-tui and nothing else. `startup.ts` wires the command and hands the view a content
function built over one `store.sample()` and the registry, and the copy function — never the store.
The wordmark ships as a source file inside the load root and joins the export pin. The two contract
keys travel through the copy table, the vet and the adapter. Jefferson's headings are written once,
in `components/variables/`.

**Why this shape.** It reuses the registry, the name rules, the composed-text resolution and the
host's UI utilities; it keeps the overlay a read-only consumer, so "never expires or commits the
footer's readings" is true by construction; and it keeps every new fact in one home — the width in
one overlay-options object, the height in one budget read from `tui.terminal.rows`, the number rule in
one exported function, the heading strings in one file, the approved grid in one fixture.

**What the design must still decide, from Michael's rulings below.** The overlay's percentage, anchor
and margin; the column plan's numbers; the height budget's `N` and its smallest height; the home of
the extracted number rule; the eight headings' file; every new file by path with its pin entry and
imports; the literal hint and confirmation strings; the fake `ctx` shape; the fixture's path; the
three stacked changes' archive order. Nothing in that list is Joel's.

## Accepted & Rejected Feedback

**Adopted, as the ruling says below.**

- The dropped keys (CO-1, RDY-07, ZO-1), the adapter named in the Impact list, and two end-to-end
  tests from a `jefferson:registration` payload to the builder's output.
- Containment around each provider variable in the reference (CO-3's class), but not CO-3's remedy:
  no catch-all around the view's own render.
- The width policy (CR-2, RDY-02, CO-6), the column plan (CR-3, S9), the height budget (CR-1,
  RDY-05, C2, CAT-2) and the corner characters (CR-13).
- The Number column's reading and its written form (CR-4, RDY-03, CO-5), with the rule extracted
  from `format.ts`'s closure.
- Collapsing provider text and ordering a partly grouped registration (CR-5, RDY-06, C3).
- Refusing a wrong-typed `group` or `meaning`, with the wording S6 asked for.
- The overlay's lifetime (CR-6, RDY-11): no await, an idempotent `dispose()`, a closed flag, copies
  in key order, a fixed message for a non-`Error` rejection.
- Tabs and the highlight (CR-7, RDY-04, C4, RDY-12): read every frame, held by name, wrapping,
  assertable marker and strings, uppercase ignored.
- Naming the frame's cause (C1, CAT-1) and rewording "After closing" (CAT-3).
- One tab label, `taiknr` (CR-8, S4, RDY-01, CO-9).
- The headings' gathering and their single home (S3, CO-8, CO-7, RDY-15).
- Placement settled in the deltas, and the proposal's open list cut to two documentation questions
  (S1, C5, S13).
- The clipboard seam named and argued (S5), the test scaffolding in the Impact list (CO-4, RDY-10),
  the art's oracle (RDY-09, CO-11, CR-9), the stacking mechanics (RDY-08, S8), the wording drift
  (CR-11, RDY-14, CO-10) and the staging language (S8).

**Set aside, with Michael's reason.**

- **CO-2's remedy** — a MODIFIED requirement narrowing the two restructure proofs. Declined: they
  govern a restructure by their own text and their Source line, this change moves no source file, and
  three archived precedents left them untouched. The design states the non-restructure in one line
  instead (S12's ask).
- **CO-3's catch-all** — a degraded frame for Jefferson's own throws. Declined: the footer wraps only
  the renders that reach provider code, and a Jefferson bug is for tests to catch, not to hide.
- **CR-7's stop-at-both-ends** — declined in favour of wrapping, because R5 says the keys "cycle"
  and pi's select list wraps in both pinned versions.
- **CR-12's cache** — declined on measurement: styling 732 cells a frame costs 0.097 ms, under 1% of
  pi's 16 ms throttle, so a cache would buy nothing and carry its own invalidation.
- **S10's first half** — pointing at the art file instead of stating the stops. Declined: the spec
  states the colours a user sees once, in the frame requirement, and the code holds them once, in the
  art file. Its second half held: the theme's colour names left the proposal's Dependencies.
- **CR-14's tolerant option** — dropping a bad key with a warning. Declined: once the keys are
  contract members the living wrong-type rule decides, and no known provider sends either key.
- **S11's cost-per-model requirement** — dropped, because no input can produce one and no test can
  fail it.

**Lens questions Michael declined to put to Joel**, each with what decided it: the short-terminal
priority (CR-1, CAT-2 — R9, R4 and R3 together), the overlay's width (CR-2, RDY-02, CO-6 — R3 and
R4), the Number column's written form (RDY-03 — R6 and number-modifiers R4, R13), the headings'
home (CO-7 — code locations are ours), and the two layout requirements (CO-2 — precedent).

## Michael's Rulings

Each ruling is his, not Joel's. Every item he marked is `settled`; none is marked `joel`.

**1. The two new keys get lost on the way to the registry (CO-1, RDY-07, ZO-1).**
Real and major. `VARIABLE_COPY` gains both keys (its `satisfies` clause forces it),
`variableMemberFault` gains the two string checks (nothing forces it), and `adaptProvidedVariables`
carries both keys into the adapted variable in its text branch and its composed branch (nothing
forces that either). Two tests start at a `jefferson:registration` payload and end at the content
builder's output, one for a text variable and one for a composed one; Jefferson gets no second path
for recovering raw registrations.
*Decided by:* the instrument-registration delta's own scenario and his measurement of the adapter.
*Landed:* `proposal.md` Impact — Changed, which now names `components/instruments/instrument-binding.ts`;
`instrument-registration`'s "A variable declaration may carry a group and a meaning" and its two
scenarios; and the design, which names all three touch points and the two tests.

**2. What happens when the overlay's per-frame render throws (CO-3).**
The class is valid; the remedy is narrower. The crash that can happen comes from provider code: the
adapter deliberately leaves a thenable whose `then` getter throws to the outer boundary, which in the
footer is `containProvided` and in the overlay would be nothing. So the boundary follows the variable
into the reference — one containment per variable, covering its text, each form, its number and a
composed variable's select and values — the fault goes to the existing ledger under the existing
per-variable scope, that variable shows unknown in that frame, every other line draws, and the next
frame tries again. A catch-all around the view's own render is rejected.
*Decided by:* two living instrument-registration requirements, "The boundary follows the variable"
and "A provider variable's fault is reported for the variable".
*Landed:* `reference-overlay`'s "A provider's variable is contained inside the reference" and its
scenario "A then getter that throws"; the design names the containment and the ledger's scope.

**3. Whether two living layout requirements forbid this change (CO-2, S12).**
S12 is right and CO-2 is contested. Both requirements govern a restructure by their own text and
their Source line, and this change moves and separates no file. No MODIFIED requirement is added; the
design states in one line that the change moves no source file and is not a restructure, so the
restructure proofs do not apply.
*Decided by:* the two requirements' own scope and Source line, and three archived precedents.
*Landed:* `proposal.md`'s `extension-source-layout` bullet, which no longer claims the report's
retirement; the design carries the one line.

**4. How wide the overlay is, and where a too-wide line clips (CR-2, RDY-02, CO-6, CR-10, S9).**
Not Joel's question: R3 and R4 together decide that the art shows whole at laptop and monitor widths.
The overlay's `minWidth` is 76 — the art's 72 columns plus the frame's four. The percentage, anchor
and margin are the design's to state once, in the one overlay-options object that is the only home of
the width, keeping the lab's `center` and margin 1. Every line clips inside the frame: the inner text
is truncated to width − 4 and both edges are drawn, so nothing is left to pi's compositor. The art
scenarios are restated against the overlay's render width, with boundary cases at 75, 76 and the
smallest width pi can give, and a laptop-width case where all four columns show.
*Decided by:* R3 and R4, the approved lab's frame arithmetic, and pi's `resolveOverlayLayout`.
*Landed:* `reference-overlay`'s "The overlay is drawn for laptop and monitor widths" (clipping inside
the frame, and the narrowest render), "The header shows the approved wordmark" with "The art at 76
columns" and "One column narrower", and "The columns and their widths come from fixed facts" for the
laptop case; the design states the overlay-options object.

**5. Whether the column layout moves with live values (CR-3, S9, CR-2).**
R6 already decides the trigger: `Meaning` drops "on a narrow screen", so the condition is a fact about
the screen, never about a value. Which columns show and each column's width depend only on the
overlay's render width and the tab's fixed facts. `Shows` and `Number` clip inside the widths the plan
gives them, in columns, with a reset before every pad. After `Meaning`, `Shows` gives way next and
`Variable` last, because a copied name must be readable. The design states the plan as numbers.
*Decided by:* R6, R9, and `AGENTS.md`'s "A pad needs a reset" and "Measure columns, never
characters".
*Landed:* `reference-overlay`'s "The columns and their widths come from fixed facts" with its three
scenarios, and "A column's text clips in columns, and a pad carries a reset"; the design carries the
numbers.

**6. What gives way when the terminal is too short (CR-1, RDY-05, C2, CAT-2, S9).**
Not Joel's question, and nothing stops for it: R9 makes the reference a keyboard lookup, R4 targets
laptop and monitor terminals, and R3 decides which art the header shows but not that it shows at
every height. The budget has one home, read once per render from `tui.terminal.rows`: the hints and
the highlighted line first; then the frame edges, the tab strip, the extension sentence and the
column header; then the table body, at least `N` rows, which the design states; then the wordmark,
which shows only when the rows can hold it as well, and is left out whole rather than clipped row by
row. Below the smallest height that holds the hints, the highlighted line and the frame, the design
states what draws. `maxHeight` is not used, because it cuts from the bottom and would drop the hints.
*Decided by:* R9, R4 and R3, and `research-chidi.md` §1.
*Landed:* `reference-overlay`'s "The keys and the highlighted line stay in view" with "A short
terminal", "Moving below the last visible line" and "Below the smallest height", and "The wordmark
shows only when the rows can hold it" with its three scenarios; the design states `N` and the
smallest height; the short-height look is flagged for Joel's live check.

**7. What the Number column shows, how it writes a number, and where its rule lives (CR-4, RDY-03,
CO-5).**
Not Joel's question. It shows the number a number modifier receives — nothing for a Boolean, `null`,
`undefined`, a non-finite value or a composed variable — and "or `$bar`" is dropped, because the bar
reads through `percentDrawn`, has no Boolean gate, and draws a missing number as 0. The rule moves out
of `resolveFormat`'s closure into one exported function that `resolveFormat` and the content builder
both call, joining the export pin, with the design naming its home. An integer is written as it is;
any other number is rounded for display without `Intl`, pinned with 0.1 + 0.2 showing 0.3, a tiny
cost keeping its significant digits, and a large non-integer not becoming a different integer. A
form's line shows its variable's number.
*Decided by:* R6, number-modifiers R4 and R13, and `AGENTS.md`'s Node 22 and Node 26 rule.
*Landed:* `reference-overlay`'s "The Number column shows the number a number modifier receives" and
"The Number column writes an integer as it is and rounds any other number"; `proposal.md` Impact —
Changed, which now names `format.ts`; the design names the function's home and the three pinned cases.

**8. How a provider's `group` and `meaning` strings are drawn (CR-5, RDY-06, C3).**
One rule, applied in the content builder at the trust edge: every `group` and `meaning` goes through
`format.ts`'s `collapse` and is trimmed, as `Shows` already is; an empty or whitespace-only result
counts as absent; a long meaning clips by columns. Order, for every source including Jefferson's:
variables with no group come first, in registration order, under no heading; then each group appears
once, in the order of its first member, gathering its members in registration order.
*Decided by:* R7 and R8, and the existing `collapse` rule for provider text.
*Landed:* `reference-overlay`'s "A group and a meaning are drawn as plain, single-line text" with its
four scenarios, and "A partly grouped registration lists its ungrouped variables first".

**9. Whether a wrong-typed `group` or `meaning` refuses the whole registration (CR-14, S6).**
Refuse: once the keys are contract members, a member of the wrong type refuses the registration and
the first fault refuses the whole registration; the compatibility case has no instance. One ADDED
requirement says a variable may carry both keys as optional strings and that a composed variable may
carry them too; its wrong-type scenario points at "Jefferson reads both messages tolerantly" and reads
"the registration is refused, one warning names the extension, the variable and the member, and none
of that registration's instruments renders". The separate second requirement is dropped, and with it
the phrase "the part both halves share".
*Decided by:* the living tolerant-reading requirement, the vet order, and R8.
*Landed:* `instrument-registration`'s single ADDED requirement and its "A meaning that is not a
string" scenario; the second requirement is gone.

**10. The overlay's lifetime (CR-6, RDY-11).**
Do not await the overlay: the handler opens it and does not await its promise, because in 1.7.0 a
session invalidation removes overlays but leaves their promises pending, and an idle `/jefferson` runs
inside pi's main input loop. A rejection is still handled, through a path the design names, and never
swallowed. `dispose()` is idempotent and sets a closed flag that every continuation after an `await`
checks, so a copy that settles after close changes nothing and requests no frame. Copies run in key
order, each waiting for the one before, and the confirmation names the text it copied. A rejection
that is not an `Error` shows one fixed message.
*Decided by:* pi 1.7.0's source, as he re-checked it, and the spec's own "requests no further frames
of its own".
*Landed:* `reference-overlay`'s "The command opens the overlay without awaiting its promise",
"Closing disposes the view once and guards every continuation", "Copies run in the order the keys
were pressed" and "A copy the clipboard refuses shows a message and changes nothing else", with their
scenarios; the design names the rejection path.

**11. How tabs and the highlight behave (CR-7, RDY-12, C4, RDY-04).**
The source list is read every frame, from the same registry read as the values. The selected tab is
held by its source's name, never by index, with Jefferson found by its own extension name, and falls
back to Jefferson's tab when that source disappears. `tab` and `shift+tab` wrap, because R5 says they
"cycle". The highlight opens on the first selectable line of Jefferson's tab, moves to that tab's
first selectable line on a tab change, is held by its line's name and falls back to the first. `j`,
`k` and the arrows wrap at the ends, as pi's own select list does in both pinned versions, and not
stop as CR-7 proposed. What a test can assert: the `→ ` marker and the theme's selection style, the
literal hint and confirmation strings the design writes out, that any key clears the confirmation,
and that an uppercase letter does nothing.
*Decided by:* R5, R9, R13, Joel's 2026-11-03 "That lets pi-tui do its thing", and pi-tui's
`SelectList`.
*Landed:* `reference-overlay`'s "Tab and shift-tab cycle a section's sources", "The tab strip is read
every frame, and the tab follows its source's name", "Arrows or j and k move the highlight", "The
highlighted line is marked as pi's select list marks its own" and "Enter or c copies the highlighted
line's name", with their scenarios; the design writes the literal strings.

**12. What causes a new frame when a value changes (C1, CAT-1).**
The evidence settles it and no new mechanism is needed: the overlay's values are exactly as fresh as
the footer's, because the two share one TUI and its frames. Every push already asks that TUI for a
frame, pi composites every visible overlay on every frame, and a pulled datum is read on whatever
frame pi draws. The requirement's source line names that, and one end-to-end test through the harness
— the fake overlay and the fake footer sharing one TUI — shows a provider report redrawing the
overlay with no key pressed.
*Decided by:* his orientation's trap 3, re-checked, and the store's living rule that it requests its
own repaint on every push.
*Landed:* `reference-overlay`'s "The values update while the overlay is open", whose source line names
the shared frame and `footer-setup.ts:30`; the design and the tasks carry the end-to-end test.

**13. What an extension's tab is labelled (CR-8, S4, RDY-01, CO-9).**
R7 decides it: `taiknr`, and Jefferson's tab is `Jefferson`. One home for the tab's shape: the
statusline MODIFIED requirement keeps only the command-level facts — the overlay opens on Jefferson's
tab in the terminal mode, an extension that published a variable gets a tab, the no-footer line, every
other mode as today, the argument changing nothing — and points at `reference-overlay`'s "An
extension's tab lists only what it published" for the label, the sentence and the lines. The
`$taiknr` heading and the `contextTokens` line leave the statusline scenarios.
*Decided by:* R7.
*Landed:* `reference-overlay`'s "An extension's tab lists only what it published", with "Jefferson's
own tab"; `statusline`'s MODIFIED "A command lists every variable and what it shows", its
"An extension's table" scenario rewritten and its body cut to the command-level facts.

**14. The eight headings: how they gather, where their strings live, how the spec writes them
(S3, CO-8, CO-7, RDY-15).**
Every member is gathered under its heading wherever it registered, each heading appears once, and
members keep registration order within it; a scenario's expected table puts `promptTokens`,
`cachedPercent` and `uncachedTokens` under "Tokens, this session", above the turn block. The home is
not Joel's question: one file in `components/variables/` holds the eight heading strings, each written
once, and each datum file imports it, on the precedent of `number-text.ts`; both layout requirements
that describe `components/variables/` are amended to admit the headings in the same edit. The spec
writes the eight as quoted strings, in order, and carries no member counts, which are a live count
over a set later changes will move.
*Decided by:* his orientation's gathering rule, R6, `AGENTS.md`'s `number-text.ts` precedent and ADR
0032.
*Landed:* `reference-overlay`'s "Jefferson's variables are gathered under eight headings" with "A
member that registers after another heading"; `extension-source-layout`'s "The source tree has the
ruled homes" and "A grouping directory this change adds has a stated rule", both amended for the
headings; the design names the headings file.

**15. Where the content builder lives, and whether the proposal and the deltas agree (S1, S2, C5,
S7, S13).**
Placement is settled as the deltas had it: the builder directly under `extensions/jefferson/`, as the
reference's per-frame flow, the way startup gathers what the footer installs; the view in
`components/reference/`, taking plain data. The design states the seam and records the alternative it
beat — the builder inside `components/reference/` with the import rule relaxed — and
`ARCHITECTURE.md` gains both homes and their imports. The requirement is retitled "The reference's
content builder sits directly under extensions/jefferson/", its scenario reworded to name the drawing
and the rows, the view's contract-type allowance dropped, the import rule pointed at rather than
restated, and the new directory sourced to this change's design. The proposal removes placement and
confirmation length from its open list, keeps two documentation-only questions, and names each
change by the requirement that states it.
*Decided by:* ADR 0009, the living grouping rule, and custom-instruments' precedent.
*Landed:* `extension-source-layout`'s "The reference's content builder sits directly under
extensions/jefferson/" and "The grouping directories are the ruled ones"; `proposal.md`'s
"What Changes" bullets, its "Open questions for the design" and its Capabilities section.

**16. Whether the clipboard may be injected (S5).**
Name the one seam in the design: `startup.ts`, the composition root, imports `copyToClipboard` from
the host package and hands it to the view as a function, as it already hands the data feed `homedir`,
the clock and the scheduler; the key handler stays pure over (lines, highlight, copy). This is not
the test-only seam ADR 0001 rejects — it puts an operating-system effect in the one file that names
process APIs, which is ADR 0011's reason — and "Separation uses plain imports" governs a layout
change. The spec stays behaviour-only; the proposal's Impact names the seam.
*Decided by:* ADR 0011, the `startup.ts` precedent, and ADRs 0001 and 0005 for what is not allowed.
*Landed:* `proposal.md` Impact — "The one seam"; the design names it.

**17. How three stacked changes share specs (RDY-08, S8).**
Requirement text states the present shape, never staging: "The overlay opens on Variables under `v`;
a letter no section takes does nothing", never "i, r and m belong to the changes stacked on this
one", and neither "the retired `$taiknr` example lines MUST NOT appear" nor "the text report retires"
in requirement text. Part 1 describes `components/reference/` as the overlay's drawing, with no file
list, so parts 2 and 3 add files inside an existing home without modifying the ruled homes again. All
three archive on branch 1, in the order 1, 2, 3, after Joel's single live check of the combined
release; parts 2 and 3 MODIFY part 1's requirements, and each MODIFIED block carries part 1's final
text with every scenario.
*Decided by:* R17, OpenSpec 2.1.1's behaviour as he measured it, and the layout spec's "Growth is a
named change".
*Landed:* `reference-overlay`'s "A section is chosen by a letter key" and "An extension's tab lists
only what it published", both stripped of staging; `extension-source-layout`'s directory entry for
`components/reference/`, which lists no files; the design carries the archive order.

**18. How a test proves the shipped art is the approved art (RDY-09, CO-11, CR-9).**
Commit the approved grid as handed off — characters and literal per-cell hex — under `tests/fixtures/`.
The test renders the art source file's cells in a truecolor theme and compares each cell's character
and SGR with the fixture's literals, never with the module's own stops or positions, and shows the
mutations it catches: the middle stop moved from 0.41 to 0.5, one glyph changed, a row dropped, a
trimmed row left unpadded. The delta says "source file", not "module". "Every cell matching the
approved grid in character and colour" applies in truecolor, and the 256-colour scenario asserts no
`38;2;` byte and the codes that mode gives.
*Decided by:* R3's "used as it is" and his orientation's trap 7.
*Landed:* `proposal.md` Impact — Added, which names the fixture; `reference-overlay`'s "The header
shows the approved wordmark" ("in a truecolor theme") and "The frame and the art follow the running
theme" (no 24-bit code); `extension-source-layout`'s "The approved wordmark ships as a source file";
the design names the art's path and exports.

**19. The test scaffolding (CO-4, RDY-10).**
`tests/session-harness.ts` and `tests/fake-theme.ts` join the Impact list. The harness's command
context gains `ui.custom` — the fake captures the factory, calls it with the same fake TUI the footer
gets, keeps `done` and resolves on close — and the fake TUI is typed `Pick<TUI, 'requestRender' |
'terminal'>` with `terminal { rows, columns }`. The frame, art and colour-mode scenarios use pi's real
`Theme`, built in truecolor and in 256color from every foreground and background token through one
helper the design names, and not `fakeTheme`.
*Decided by:* Derek's bar, "no fake too forgiving to fail", and the spec's "The frame and the art
follow the running theme".
*Landed:* `proposal.md` Impact — Changed; the design names the helper; the tasks carry the fixtures.

**20. How the "never touches the store" scenarios get proved (RDY-13).**
The overlay is handed only what it needs: a content function the composition root builds over one
`store.sample()` and the registry, and the copy function. It is never handed the store, which makes
"never expires or commits the footer's readings" true by construction. A second sampler is harmless,
because `sample()` stamps a change at the first sample of any reader that sees it. A harness test
shows a timed piece in the footer still hiding on its own repaint while the overlay is open.
*Decided by:* the spec's "The overlay leaves the store's readings alone" and his orientation's trap 2.
*Landed:* `reference-overlay`'s "The overlay leaves the store's readings alone", whose body names what
the view is handed; the design names the fake `ctx` shape; the tasks carry the harness test.

**21. Wording in the MODIFIED "The source tree has the ruled homes" (CR-11, RDY-14, CO-10, S7).**
Copy the living text word for word — "the published contract", "one file per instrument", "one file
per datum group" — and change only three things: `components/reference/` joins as the overlay's
drawing, the headings join `components/variables/`, and `components/visuals/` (`bar.ts`, `timed.ts`)
joins the list, because leaving out a directory another requirement mandates would write the
contradiction into the new text. Keep "Source: `council.md`" for the existing homes and source the new
clauses to this change's design. The design names every new file by path, each with its pin entry and
its imports, and states the deletion of `variables-report.ts` and its test against the full-coverage
pin.
*Decided by:* OpenSpec's MODIFIED semantics and the living "The bar has its own file".
*Landed:* `extension-source-layout`'s "The source tree has the ruled homes" and "The grouping
directories are the ruled ones". **One deviation, forced by the gate:** the schema caps a
requirement's body at 500 characters and the living text already runs past it, so the directory list
moved into "The grouping directories are the ruled ones", copied verbatim plus the three additions,
and the ruled-homes requirement points at it. Every phrase Michael listed survives word for word; the
split is recorded here because `openspec validate --strict` refuses the single body.

**22. Whether the art and frame may be cached (CR-12).**
Declined. "MUST keep no line cache" stands as written: styling 732 cells a frame costs 0.097 ms, under
1% of pi's 16 ms throttle, so a cache keyed on width, theme and colour mode would be a mechanism with
its own invalidation, bought for nothing.
*Decided by:* that measurement and R13.
*Landed:* `reference-overlay`'s "The overlay leaves the store's readings alone", unchanged in this
respect.

**23. The frame's corners, and where the stop colours are stated (CR-13, S10).**
State the corners in the spec, because the lab archives: the rounded `╭ ╮ ╰ ╯`, the top-left and
bottom-left taking the first stop and the top-right and bottom-right the last. S10's first half is
declined — the spec states the three stops once, in the frame requirement, as the colours a user sees,
and the code holds them once in the art source file, which is a contract and its implementation
rather than two copies in one layer. S10's second half holds: "the running theme's colour names" leaves
the proposal's Dependencies, because part 1 reads none and part 3 does.
*Decided by:* R2 and R17.
*Landed:* `reference-overlay`'s "The frame is drawn in the wordmark's gradient" and its "The corners"
scenario; `proposal.md`'s Dependencies line.

**24. Whether the cost-per-model requirement stays (S11).**
Dropped. Nothing depends on it: no configuration key or variable can produce a cost per model, so no
test can fail it. R15 stays recorded in the proposal's "Not this change" and in the design's
non-goals.
*Decided by:* R15.
*Landed:* the requirement is gone from `reference-overlay`; `proposal.md`'s "Not this change" keeps
R15.

**25. What the transcript looks like after the overlay closes (CAT-3).**
Reword "After closing": once the overlay closes, the transcript holds what pi would have produced for
the same events without the overlay, and no line of the reference, with a case for a streamed turn
under the overlay. Comparing with a snapshot taken before opening would treat pi's normal output as a
defect.
*Decided by:* R1 and his orientation's trap 3.
*Landed:* `reference-overlay`'s "The reference is one overlay over the transcript", its "After
closing" scenario and its new "A streamed turn under the overlay".

## Owner Decisions Required

None.

Michael marked no item `joel`, and no material trade-off is left that `owner-rulings.md` does not
settle. Every question the lenses put to Joel — the short-terminal priority, the overlay's width, the
Number column's written form, the headings' home, and the two restructure requirements — is answered
by a ruling above, each with the ruling or measurement that decided it.

One item is not a decision but something for his live check: how the overlay looks below the height
that holds the wordmark, and the frame's evenly spaced stops, which is what he approved in the lab and
not the wordmark's own 0.41 position. Ruling 6 and ruling 23 record both, and the live check before
the archive is where he sees them.
