# Council Synthesis

## Question and Scope

The design question: how the reference overlay gains its second and third sections — Instruments,
one table per source, and Rows, a page that answers "why you see that there and where it's coming
from" (`owner-rulings.md` R1, R2) — using the overlay the first change built, without a second
overlay, a second binding, a timer or a subscription in the overlay, and without changing a warning,
a configuration key, the footer, the store's timing or a registered name
(`michael-orientation.md` §2).

Constraints in play:

- `owner-rulings.md` R1–R16 as `michael-orientation.md` reports them, and part 1's council rulings by
  reference.
- `michael-orientation.md` §5's fifteen open points, and its traps 1–19: the store's expiry, the
  fallback instrument's placeholder text, the provider strings, the measured path and reason widths,
  the 72-column inner width at the 76-column minimum, "row" now meaning a footer row, and the trust
  edge part 1 settled as D9.
- ADR 0015 and 0026: users read "row" and "instrument"; a document defines the instruments its rows
  place.
- `openspec/specs/instrument-registration`'s living boundary requirements: "The boundary follows the
  variable", "A state is chosen inside a provided instrument's boundary", and "A provider variable's
  fault is reported for the variable".

Evidence inputs the lenses were given: `proposal.md`, this change's three delta specs,
`research-eleanor.md`, `michael-orientation.md`, `owner-rulings.md`, and part 1 as implemented in the
working tree at 3a0cc31. All seven lens reports are in this directory. Michael settled every open
contradiction and question; his rulings are `michael-council-rulings.md`, and the changes they forced
are in `proposal.md` and `specs/`.

## Lens Findings & Trade-offs

**Zoom-out (`council-zoom-out.md`, ZO-1, major).** The feature is owner-requested and needs no new
dependency, polling mechanism, parallel binding or plugin framework. The one finding: the new
containment requirement promises the footer's boundary while specifying different ownership and
fault semantics. The boundary follows the *variable*, not the instrument, and its sentence names no
instrument; a requirement demanding one warning naming the instrument cannot be met by the boundary
it mandates. Its concrete case — a file-defined instrument naming two extensions' variables — also
condemns the requirement's extension-only scope.

**Critic (`council-critic.md`, 1 blocking, 8 major, 5 minor).** The architecture is sound and
buildable as the proposal describes: one binding read through a draw path that forwards no expiry, a
read model kept off `Cell`, section machinery that takes `m` as one more entry. It found the delta
not ready: containment (CR-1, blocking), no words for a refused placement (CR-2), a late-registration
scenario contradicting the warning it is bound to (CR-3), provider and file strings drawn unfiltered
(CR-4), a 45-column path and a 75–110-column reason on one 72-column row (CR-5), scenarios that
cannot fail (CR-6), no stated width or colour mechanism for a Rows value (CR-7), and an Impact list
missing `configuration.ts`, `instrument-binding.ts` and `registration.ts` (CR-8). Its minors ran from
the hints scenario contradicting its own requirement (CR-10) to leftovers that were written when
"row" meant a table line (CR-14).

**Comprehension (`council-comprehension.md`, 4 major, 2 minor).** Read the delta as a user would and
found contract conflicts rather than code faults: "a letter no section takes does nothing" against
`c` and `j` (COM-1); a blank-value rule that assumes every blank has a startup warning, when no
sample, an empty render and a contained throw also draw nothing (COM-2); no answer for placements the
footer never draws (COM-3); liveness promised with no account of what requests a frame (COM-4); and,
as minors, copy's confirmation lifetime (COM-5) and no way to read a clipped reason (COM-6). It read
only the three delta specs and said so.

**Structural (`council-structural.md`, no blocking, 2 major, 8 minor).** The deltas are complete
under the carry-every-scenario rule, keep staging out of requirement text, and put the builders where
ADR 0009 puts them. S1 (major) matched the critic's Impact omission; S2 (major) found the "why
blank" rule with two homes — `acceptedWarning` holds the words, `startup.ts` filters the pending
namespaces, and the rejection reason exists only inside the warning string. Its minors were about
one home for each fact: a proposal bullet pre-committing the read model to a live per-placement state
(S3), duplicated tab rules (S5), an undefined "the instrument's format" (S6), three calibration slips
in Source lines (S9) and one name used two ways in the layout requirement (S10).

**Readiness (`council-readiness.md`, 8 major, 7 minor).** Code-only: no persisted data, no new
configuration key, no contract change, so rollback is a revert and nothing migrates. The one real
mid-flight risk is the stacked specs: nothing machine-checks that the nine MODIFIED blocks carry
part 1's text until part 1 archives, and a MODIFIED block replaces the whole requirement (R-08). Its
majors otherwise overlapped the critic's (R-01 hints, R-02 containment, R-03/R-04 the warning's
words and the missing refusal words, R-05 no Rows column rule, R-06 no value width or colour, R-07
the one-row source statement). R-15 contested the layout requirement's citation, arguing that the
allowlist does not name the configuration.

**Codebase (`council-codebase.md`, 2 blocking, 6 major, 3 minor).** Every current-state citation it
checked holds. It made the two owner-shaped questions concrete: whether Rows' warning names the
instrument (CB-01), and — the sharper one — that the blank-reason requirement has no data path at
all, because `reading.refused` is read-scoped and the ledger exposes no read (CB-02). It also found
that `FALLBACK` is the shipped `blank` instrument drawing `DEFAULT_CELL_TEXT`, so "draws blank" is
not what the user sees (CB-08); that the content seam carries neither theme nor width (CB-04); that
"the name a row writes" admits two spellings per source (CB-05); that part 1's column rule reads
universally but names only Variables' columns (CB-06); and that entries past the tenth are not
recorded as placements at all (CB-09).

**Catalyst (`council-catalyst.md`, 2 major, 1 minor; returned in review mode, not council).**
Separated freshness from scheduling: a read-only sample makes each render current but does not make a
render happen, so the event-to-repaint path must be named and tested with no key pressed (CAT-1);
listing a placement and calling its renderer are separate operations, so a line past the ceiling must
skip rendering or provider code runs for an instrument nobody sees (CAT-2); and a tab's remembered
key must be distinct from its label, or an extension can shadow the file's tab (CAT-3).

Contradictions across lenses, and how they resolved: the critic and the codebase lens both offered
"change the startup warning" as an option for the pending case and for naming the instrument; the
proposal's own "Not this change" excludes any change to a warning, so both options were declined.
The structural lens and the critic disagreed on where a Rows line's per-placement facts live
(S3 versus CR-6's narrower draw seam); Michael took the structural lens's static-facts form and the
critic's no-expiry read together.

## Synthesis & Recommendation

Proceed to design on the direction the lenses agree on: one overlay with three sections, section
builders directly under `extensions/jefferson/`, one read of the configuration extended to carry
static per-placement facts, definitions and file state, one read added to the registry for
Instruments' sources, one no-expiry, contained read added to the binding for Rows' values, and one
pure outcome rule shared by the startup warning and Rows. No new dependency, no timer, no
subscription, no second overlay, no new fault kind, no change to a warning's text.

What the design still owns: each column's numbers, the hints literals, the height thresholds, the
file tab's key and label, the mechanism that renders a value with no escape sequence, the width it
renders at, and the width at which a measured reason shows whole.

## Accepted & Rejected Feedback

**Adopted.** ZO-1 and CB-01/CR-1/R-02 (the living boundary, unchanged). CR-2, R-04, CB-02 (the third
blank outcome). CR-3, R-03 (split the late-registration scenario, keep the warning's words). S2 and
S3 with CR-6 (one pure rule, static facts only, one held file state). CR-4 (one trust-edge
requirement). CR-5 and R-07 with COM-6's diagnosis but not its remedy (two rows, no expander).
CR-6 and R-11 (a scenario that can fail, and the read in the requirement's input list). CR-7, R-06
and CB-04 (plain text, mechanism and width named by the design). CR-8, S1, CB-03, R-13 and CB-10
(Impact completed, the description's test called new). CR-9, COM-3, CAT-2 and CB-09 (past the tenth:
no value, no call). CR-10, S4, R-01, CB-07 (the hints scenario reworded). CR-11 (identity as
behaviour). CR-12, R-05 and CB-06 (a Rows column rule, and part 1's rule scoped to Variables).
CR-14 and R-14 (part 1's liveness requirement modified, "line" for a table line). COM-1 (letters that
are also other keys' are taken). COM-2 with CB-08 (fallback versus resolving). CAT-1 and COM-4 (the
existing repaint path, tested). CAT-3 (a source key no registration can take). CB-05 (the three
spellings). CB-11 with CR-13 (the unreadable file uses the warning's words). R-08 (a migration-plan
check and a final task). S5–S10 (one home for each fact; the layout requirement's one name).

**Set aside.** CR's first owner question, option 2 (improve the shared rule so an unknown dotted name
reads as pending): it changes the startup warning's text, which the proposal excludes, and no ruling
of Joel's asks for it. CB-01's owner question, option 2 (a fault that names the instrument): two
living requirements forbid it. CR's second owner question, option 1 (the source statement on one
row): measured, the reason would be entirely clipped at laptop width. COM-5 (copy timing against a
key that arrives first): part 1 settled it and this change does not touch it. COM-6's expander: the
startup warning already prints the whole reason, and no ruling asks for one. R-15: contested and
declined — the allowlist in "A grouping directory this change adds has a stated rule" bars every
import but its own directory, the types of `data/`, the contract's types and host packages, so it
does bar `configuration.ts` and `registration.ts` and the citation stands. Orientation open 3's live
per-placement state was a recommendation, not a decision, and is withdrawn.

## Michael's Rulings

Michael settled every contradiction and question himself; no item was marked `joel` or `escalate`.
The full rulings, with their evidence, are in `michael-council-rulings.md`; this is each ruling, what
decided it, and where it landed.

**Ruling 1 — Rows' containment is the footer's, unchanged** (ZO-1, CR-1, CB-01, R-02). Drawing any
instrument for Rows whose formats name a provider's variable goes through the boundary the read's
`bind` already wraps it in, whoever declared the instrument; a throw records the fault those
boundaries already record (the variable's own sentence, or `an instrument naming <ext>'s variables
failed to render` scoped to each extension its formats name), deduplicated with the footer's record
by scope and kind; the line draws no value and the rest draw. No fault kind and no warning text is
added. Decided by `instrument-registration`'s "The boundary follows the variable" ("whoever
registered it") and "A provider variable's fault is reported for the variable" ("no warning MUST
name those instruments"), the living "A state is chosen inside a provided instrument's boundary",
and the proposal's "Not this change". This also settles orientation open 4 as its option (i): the
binding gains a read for Rows, reached through the holder and wrapped by `containProvided` as `fills`
and `render` are. Landed in `specs/reference-overlay` — "A provided instrument Rows draws is
contained", rewritten with a second scenario naming a file-defined instrument; "The overlay leaves
the store's readings alone", which now says the read never calls a holder's `render`; and
`proposal.md`, the containment bullet, whose citation `ADR 0015's words` was wrong and is now
`instrument-registration`'s two requirements.

**Ruling 2 — A refused placement says so in the refusal's own words** (CR-2, R-04, CB-02, part of
COM-2). The shared rule has three blank outcomes, and refused is one of them. The placement carries
the sentence the read or the join already builds and hands the ledger — for example "'taiknr.usage"
is configured with "width", which the instrument does not declare; it renders blank' — and the read
keeps each refused name's part, once per name, at both moments (`reading.refused.add` and the join's
refusal). This records a part already sent: not a new fault kind, not a new sentence. The design
states from `settingsFor` whether a file's definition can be refused on the instrument's own
channel, and adds a third refusal scenario if it can. Decided by
J1(b) of 2026-11-15, R1's "why you see that there", and a measured probe in a clone. Landed in
`specs/reference-overlay` — "One rule decides what a placement says" (new) and "An instrument in Rows
says whose it is, or why it renders the blank instrument", with a scenario each for a refusal found
at the late join and one found as the read ran; `proposal.md`, the "whose it is" bullet, which now
names the refusal's words; and `proposal.md`, Impact, which names each refused name's own part.

**Ruling 3 — Keep the warning's words and split the scenario** (CR-3, R-03). (a) A row places
`taiknr.recallRunning` before taiknr registers: its line says it is not a known instrument, and says
taiknr provides it from the frame after taiknr registers. (b) A row places `model`, configured with
`$taiknr.saved`, before taiknr registers: its line says `"model" names taiknr, which has not
registered` until it does. The alternative — improving the shared rule so the instrument reads as
pending — would change the startup warning's text, which the proposal excludes. Decided by
`startup.ts:84-92` and `acceptedWarning` at `configuration.ts:952-962`, both measured in a clone.
Landed in `specs/reference-overlay` — "An instrument in Rows says whose it is, or why it renders the
blank instrument", the old scenario replaced by two, and `proposal.md`'s Rows bullet.

**Ruling 4 — One pure rule, static facts, and one held file state** (S2, S3). One pure function
decides a placement's outcome — unknown, refused, pending, or otherwise whose it is (Jefferson ships
it, the file defines it, `<ext>` provides it) — from the written name, the registry, the read's
definitions and its per-name facts; the startup warning's own filters move into it, and a test pins
the warning's text for the unknown and pending cases before and after the extraction. The read
carries only static facts per placement: row, position, name as written, full name, alignment, and
whether the footer draws it. No state per placement is updated live; the rule runs per frame. The
file's state and the rejection reason are held once in the read's result — no file, unreadable or
unparseable, rejected with its reason, accepted with rows, accepted with none — and both the warning
and Rows render from that one value. Orientation open 3's live state is withdrawn, so S's first owner
question does not go to Joel. Decided by the one-home standard in `AGENTS.md` and measurements of
`pendingNamespaces` being the array the join mutates. Landed in `specs/reference-overlay` — "One rule
decides what a placement says" (new, with the registry-and-read input and no sample), "The overlay
leaves the store's readings alone" (the content function's inputs), and every Rows requirement that
reads an outcome "each frame"; `proposal.md`'s Impact bullet, where "a state a late registration
updates" is gone.

**Ruling 5 — The fallback's placeholder shows; a resolving instrument carries no reason** (CB-08,
COM-2). A placement the footer draws with the blank instrument in place of the one it names carries
its reason and shows what the footer draws for it — the blank instrument's placeholder, clipped —
because Rows' values are the rendered rows (R13) and showing nothing would make Rows disagree with
the footer. An instrument that resolves always says whose it is, whatever it draws now, and carries
no reason: `spacer`'s empty text, `blank` placed on purpose, an empty render, a contained draw. With
no live sample no line draws a value, and the reason column still answers because the rule reads the
registry and the read, not the sample. Decided by R1, R13, orientation §5 settled 9, and the
refusal sentences' own "it renders blank". Landed in `specs/reference-overlay` — "Rows shows what
each placed instrument draws now" and "An instrument in Rows says whose it is, or why it renders the
blank instrument", both retitled and given the placeholder, `spacer`, resolved-instrument and
no-sample scenarios.

**Ruling 6 — One trust-edge requirement for everything the two sections draw** (CR-4). Every string
Instruments or Rows draws that came from a provider or the configuration file is collapsed and
trimmed in the builder, through part 1's one helper, never a second one: a declaration's default
label and default format, a definition's key and format, a row's spelling and a written format, a
refusal's part, a rejection reason and the file's path. The copy text stays the name as written, and
the confirmation draws it collapsed. Decided by part 1's approved D9 and its requirement "A group and
a meaning are drawn as plain, single-line text", and by the measurement that `JSON.stringify` escapes
U+001B but leaves U+009B raw. Landed in `specs/reference-overlay` — the new "A provider's or the
file's text is drawn as plain, single-line text", whose text states the universal rule and whose
scenarios carry the kinds ruling 6 enumerated (an OSC 52 in a `defaultLabel`, a control character in
a `defaultFormat`, a newline in a row's spelling, a C1 in a rejection reason, and a refusal's part or
the path); the copied-name case sits in "Enter or c copies the highlighted line's name" instead,
where the copy's two texts are stated. Also `proposal.md`'s What Changes.

**Ruling 7 — Two rows for the source statement** (CR-5, R-07, S7, COM-6). The first row carries the
outcome and then the path, so a clip keeps the outcome; the second carries the reason, clipped by
columns. D3 already reserves both rows on every tab and Rows uses neither otherwise, so no height
moves. "Once" means one statement for the whole footer, not one row. The design writes each case's
literal, picks the path's spelling, and states the render width at which the measured 112-column
reason shows whole. A 76-column scenario proves the outcome words show whole and only the reason
clips. COM-6's expander is declined: the startup warning already prints the whole reason. Decided by
R1, R4, part 1's D2, D3 and D10, and the measurements of a 45-column path, a 112-column reason and a
72-column inner width. Landed in `specs/reference-overlay` — "Rows states where the footer comes
from, once", rewritten for two rows with a 76-column scenario and one per state; and the budget and
wordmark requirements, whose lists now name the `source statement` where they named the extension's
sentence.

**Ruling 8 — Five states, and the default row's ten lines** (CR-13, R-09, CB-11). Rows tells five
states apart: no file; a file that could not be read or parsed; a rejected file; an accepted file
that places no rows; an accepted file with rows. "With the reason" applies to a rejection only; an
unreadable file's statement uses the warning's words, "could not be read or parsed", and the parser's
message is not kept. Every default-row case lists the default row as `Row 1` with its ten lines, each
written `blank`, each saying Jefferson ships it, each copying `blank`. Decided by R1's wording, the
ruling of 2026-11-16 that bare names are Jefferson's, and three measured default-row returns. Landed
in `specs/reference-overlay` — "Rows states where the footer comes from, once" (five states, a
malformed-file scenario), "Rows lists each footer row and the instruments it places" (the default
row's lines), and "Enter or c copies the highlighted line's name" (a copy from a default-row line).

**Ruling 9 — The guarantee is structural, and the scenario can fail** (CR-6, R-11). The content
function is built over one sample, the registry and the read that installed the footer, and is never
handed the store. Rows never calls a holder's `render`: what it draws comes from a read on the bound
instrument that forwards no expiry, reached through the holder and wrapped by the containment. The
"Rows draws a timed piece" scenario is replaced by one the forbidden path fails — while a timed piece
is showing, building Rows hands the read's expiry nothing — testable through
`tests/configuration-source.ts`'s `expired` list, which part 1's own test already reaches. Decided by
part 1's "The overlay leaves the store's readings alone" and the measurement that `expireAt` keeps
the earliest instant, so a duplicate from Rows is invisible to a footer-repaint scenario. Landed in
`specs/reference-overlay` — "The overlay leaves the store's readings alone", whose scenario is now "A
timed piece Rows shows".

**Ruling 10 — Plain text in the default foreground, and the design names the mechanism and width**
(CR-7, R-06, CB-04). Part 1's D10 binds: every table line is drawn in the default foreground. The
design states, with no branch that exists only for tests, the mechanism that removes the bound
instrument's escape sequences — a theme that writes none, or a named strip helper; `collapse` is not
that mechanism, measured — the width Rows renders at, and how both reach the builder, which today
takes no theme and no width. If it names pi-tui's `stripTerminalSequences`, it first confirms that
export across the pi range the package supports; Michael checked 1.4.0 and no further version. The
scenario is proved against the real bound instrument for a coloured instrument and one drawing
`$bar(...)`. Decided by D10's last rule, orientation §5 settled 9, and R13.
Landed in `specs/reference-overlay` — "Rows shows what each placed instrument draws now" (plain text,
no escape byte, with a scenario for each way styling would otherwise reach the line) and
`proposal.md`'s Rows bullet.

**Ruling 11 — Impact names the files and the tests** (CR-8, S1, CB-03, R-13, CB-10). Impact names
`configuration.ts`, `registration.ts`, `components/instruments/instrument-binding.ts` and `startup.ts`,
each with its one-line reason; the tests list gains `tests/configuration.test.ts`,
`tests/registration.test.ts`, `tests/instrument.test.ts`, `tests/session-harness.ts` if it gains
anything, and the height numbers as stated changed expectations. For the description, Impact says a
test is added, not that an expectation changes, because no test reads a command's description today.
Which new files the change adds stays the design's. Decided by part 1's council ruling that an Impact
omission leaving a scenario unbuildable is major, and the implementation-readiness standard. Landed in
`proposal.md`'s Impact, bullet by bullet.

**Ruling 12 — Past the tenth: listed, marked, never called** (CR-9, COM-3, CAT-2, CB-09, R-09). Such
a line is listed and selectable, copies its written name, shows the not-drawn mark where the value
would be, calls no instrument — so no provider code runs and no fault is recorded for an instrument
the footer never draws — and says whose it is by the same rule. The read carries these entries as
static placements, with no holder. Decided by `statusline`'s "A row's entries are its cells and their
places" (only the first ten render) and a measured row of eleven entries returning ten cells. Landed
in `specs/reference-overlay` — "An instrument past the tenth is listed and marked as not drawn"
(no value, no call, a copy, and a scenario whose eleventh resolver throws), "Rows lists each footer
row and the instruments it places" ("every instrument the row writes"), and "Rows shows what each
placed instrument draws now" ("each line the footer draws").

**Ruling 13 — The carried hints scenario is reworded** (CR-10, S4, R-01, CB-07). The requirement text
holds; the scenario's THEN now reads that the Variables table is in view, the menu bar marks
`v variables` as the open section, and the hints name the key that closes the overlay and no section's
letter. Its title stays. The design writes each section's hints literal and pins them where part 1's
are pinned. Decided by R3 (the letters go in the header, like a menu bar) and part 1's carry-every-
scenario rule. Landed in `specs/reference-overlay` — "A section is chosen by a letter key".

**Ruling 14 — The highlight is held by an identity unique within its tab** (CR-11). Lines are rebuilt
every frame, so the requirement is written as behaviour: two lines carrying one name are each
reachable, and when the identity is gone the highlight falls back to the first line. What makes up the
identity is the design's, which also names its revision of D10's "held by its line's name" and of the
comment on `name` in `reference-lines.ts`. Decided by R9 and the measured freeze on duplicates.
Landed in `specs/reference-overlay` — "The highlighted line is marked as pi's select list marks its
own".

**Ruling 15 — A column rule for Rows, and part 1's rule scoped to Variables** (CR-12, R-05, CB-06).
Part 1's "The columns and their widths come from fixed facts" is modified, carrying its three
scenarios: every section's columns and widths depend only on the render width and that tab's fixed
facts, never on a sampled value or a live state, and Variables keeps its four columns with `Meaning`
dropping first, then `Shows`, then `Number`, `Variable` last. Rows states its own four columns, its
one header, its widths from the render width and fixed facts, and the name giving way last, with
scenarios for a value that changes length and a reason that changes. "A column's text clips in
columns, and a pad carries a reset" stays as written. The proposal's count of modified requirements
gains the block. Decided by part 1's council ruling that widths never come from sampled values (the
overlay redraws every frame) and R6. Landed in `specs/reference-overlay` — the MODIFIED "The columns
and their widths come from fixed facts" and the new ADDED "Rows' columns and their widths come from
its fixed facts"; `proposal.md`'s Capabilities and What Changes.

**Ruling 16 — Part 1's liveness requirement is modified, and Rows stops restating it** (CR-14,
R-14). It now says every line the overlay draws reads that one sample, and covers Rows' values,
carrying both of part 1's scenarios. "Rows shows what each placed instrument draws now" drops the
"with no key pressed" clause, the "no live sample" clause and those two scenarios. `statusline`'s "A
command lists every variable and what it shows" stays as written: the command still lists every
variable and still opens on Jefferson's tab. The description string is code, and a test pins it.
Decided by the one-home standard and orientation trap 16 — in Rows, "row" means a footer row, so text
that means a table line says "line". Landed in `specs/reference-overlay` — the MODIFIED "The values
update while the overlay is open" and the trimmed Rows requirement — and in `proposal.md`'s
Capabilities.

**Ruling 17 — Nothing here changes what causes a frame** (COM-4, CAT-1). Contested: part 1 settled
it, and nothing in this change alters it. A frame pi draws for any reason redraws the overlay, and
every push already requests one — a provider's report sets the value and repaints, an accepted
registration repaints after the registry runs its watches, the store's pushes and its timed repaint
request renders, and pi-tui draws every visible overlay on every frame. Rows adds no timer and no
subscription; its liveness clause moved into part 1's requirement, whose source line already names
that path, and part 1's existing harness test gains a Rows case. Decided by part 1's requirement and
council ruling, and `footer-setup.ts:30`, `startup.ts:58` and `registration-listener.ts:553-557`.
Landed in `specs/reference-overlay` — "The values update while the overlay is open" — and CAT-1's
request for a named mechanism is met by that requirement's own sentence.

**Ruling 18 — The three spellings an Instruments line carries** (CB-05). Jefferson's line carries and
copies the bare shipped name (`model`); the file's own line carries and copies the bare definition key
(`pomodoro`); an extension's line carries and copies `<ext>.<name>`. `jefferson.default.` and
`jefferson.custom.` are never shown or copied, and a copy scenario is added for Jefferson's tab and
one for the file's. Decided by the ruling of 2026-11-16 that bare names are Jefferson's, ADR 0026 (a
definition is placed by its key), and the measurement that every declaration's own name is the full
one. Landed in `specs/reference-overlay` — "Each Instruments tab is one table per source" and two new
copy scenarios in "Enter or c copies the highlighted line's name".

**Ruling 19 — A line shows the format in force** (S6). A Rows line shows the format of the state in
force on the frame's sample, as the file wrote it, or the declaration's default where that state
writes none; with no live sample, the top level's. Choosing the state reaches provider code, so the
read runs inside the containment and uses the same per-sample choice the render makes; the read keeps
each state's written string, since a parsed format keeps no source text. Decided by R1 and
`instrument-registration`'s "A state is chosen inside a provided instrument's boundary". Landed in
`specs/reference-overlay` — the new "A Rows line carries the format in force", with three scenarios.

**Ruling 20 — Instruments lists each extension's declarations, in first-registration order** (S's
second owner question, R-12, part of CB-03). The registry gains one read listing each registered
extension's declarations: extensions in the order they first registered, the order `variableSets()`
already uses, so one phrase means one order in the spec; Jefferson's come first because its payload
is the first registration; the builder never splits a name at its dot, because the `<extension>.<name>`
rule lives in `registration.ts`; `clearProvided` drops a provider's entries as it does today. A
scenario separates the two possible orders. Decided by part 1's "Tab and shift-tab cycle a section's
sources" and the measurement that the declarations order and the registration order really differ.
Landed in `specs/reference-overlay` — "Instruments' tabs are the sources that provided instruments, in
order" (retitled to own order, cycling and absence) and `proposal.md`'s Impact.

**Ruling 21 — The file's tab is held by a key no registration can take** (CAT-3). One containing a
dot, such as `jefferson.custom`, kept apart from the label as part 1's `ReferenceSource` keeps `name`
apart from `label`; an extension name is `[A-Za-z0-9_]+` and never `jefferson`, so no registration can
take that key whatever the label reads. The design names the key and the label, and a test with an
extension spelled like the label proves the tabs stay distinct. Decided by `registration-listener.ts`'s
spellable check and Jefferson claim, and orientation trap 11. Landed in `specs/reference-overlay` —
the new "The file's tab is held by a key no registration can take", with a label collision scenario,
kept apart from the tabs' order, cycling and absence because a requirement here states one behaviour
— and in the design's to-name list in `proposal.md`.

**Ruling 22 — "A letter no section and no other key takes"** (COM-1). The MODIFIED block is reworded
so `j`, `k`, `c` and the section letters are taken, the rest do nothing, and an uppercase letter does
nothing. Decided by part 1's arrow, copy and D10 requirements. Landed in `specs/reference-overlay` —
"A section is chosen by a letter key", with a scenario for `c` and `j` beside the one for a letter
nothing answers.

**Ruling 23 — Copy's timing is declined** (COM-5). This change does not touch copy timing, and part 1
settled it: copies run in the order the keys were pressed, the confirmation names the text that
reached the clipboard, any key clears it, and a copy that settles after a later key still reports its
own outcome, which is true. Decided by part 1's "Copies run in the order the keys were pressed".
Landed nowhere in `specs/`; `proposal.md`'s "Not this change" says why.

**Ruling 24 — The migration plan checks the stacked blocks** (R-08). The design's Migration Plan
states that any edit on any branch after 3a0cc31 to a part 1 requirement this change modifies is
carried into the matching MODIFIED block in the same series of commits, and a final task after the
docs pass and before archive diffs each block against part 1's delta as it then stands and runs
`openspec validate --strict`, which is valid with INFO lines saying archive would refuse until part 1
archives. Decided by part 1's carry-every-scenario rule, R6's merge order, and OpenSpec's rule that a
MODIFIED block replaces the whole requirement. Landed in the design's Migration Plan, which this
proposal's Impact does not own; recorded here so the design and tasks carry it.

**Ruling 25 — The small spec and proposal fixes** (S5, S8, S9, S10, R-10, R-15).
S5: the tab order, cycling and absence belong to one requirement whose title says so, and the file's
tab requirement owns only what it lists and where. S8: the proposal's fourth bullet names the
requirement and stops restating the order. S9(a): per-section memory cites orientation §5 open 8,
adopted here, not a ruling of Joel's. S9(b): Instruments' source list drops the "same read the values
use" clause, having no live values. S9(c): the ceiling cites `statusline`'s requirement, not its
scenario. S10: one name, "the configuration", in text and scenario, and "builders" in the title.
R-10: the scenario placing `gitInfo` uses `branch`, which Jefferson ships. R-15: contested and
declined, the citation stands. Decided by the one-home standard and the cited records themselves.
Landed in `specs/reference-overlay` — "Instruments' tabs are the sources that provided instruments, in
order", "The file's own tab lists the file's own definitions", "The file's tab is held by a key no
registration can take", "The tab strip is read every frame, and the tab follows its source's name",
"An instrument past the tenth is listed and marked as not drawn", "Rows' page" — in
`specs/extension-source-layout`'s modified requirement, and in `proposal.md`'s fourth bullet. S5's
absence scenarios moved to the requirement that owns absence.

One consequence S10 leaves to the design's Migration Plan (ruling 24): the layout requirement's header
is now plural, and a MODIFIED block is matched by its header, so part 1's own title must read
"builders" before this change archives, or the block will not be found.

**How the rulings were laid out** — a note on placement, not a ruling. A requirement in these specs
states one behaviour and keeps its text under 500 characters; `openspec validate --strict` reports a
longer one as a warning. Where a ruling enumerated content for one requirement that turned out to be
several behaviours, the content went into requirements of its own rather than one long body: Rows'
column plan (ruling 15), the file tab's source key (ruling 21), the format in force and the
fallback's placeholder (rulings 19 and 5), and the warnings-and-Rows agreement (ruling 4). Each split
is named where its ruling is recorded above, and `proposal.md`'s counts follow from them: nine
requirements modified in `reference-overlay`, sixteen added there, one each in `statusline` and
`extension-source-layout`.

## Owner Decisions Required

None. Every contradiction and question the lenses raised is settled above, and
`owner-rulings.md` settles the product choices this change rests on. Michael marked no item `joel`,
and no ruling of Joel's is denied by a ruling here. The design proceeds on these rulings.
