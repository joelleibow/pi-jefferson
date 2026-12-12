# Council Synthesis

## Question and Scope

What must change so a format can calculate with the numeric variables it already has, and so
`$bar(...)` draws either a variable or a calculation, without giving a new meaning to any format that
loads today (owner-rulings.md R1–R3, R6; proposal.md)?

Joel settled the shape of the language before the council convened: a calculation is its own piece,
`$calc(...)`, `$bar(...)` takes the same piece, names inside it are written without `$`, modifiers
follow `)`, the four operator characters stay text outside a piece, and a calculation may not hold
parentheses of its own (owner-rulings.md R6, with the alternative in michael-orientation.md §4). R3
leaves only `+`, `-`, `*` and `/`. R7 puts `$calc(...)` in the reference overlay; R5 keeps the change
to PR and review with no release; R4 says every user is the audience, never the author's own
configuration.

Constraints the council worked under:

- `docs/formats.md:53` publishes "`$` and `|` are the format's two special characters", and the
  shipped defaults `$provider/$model` and `$contextPercent/$contextWindow` depend on it, so an
  undelimited operator grammar was out (michael-orientation.md §2, Traps 1–2).
- No variable, no provider contract, no dependency and no release (R5; michael-orientation.md
  S13–S16).
- The overlay's look is Joel's approved mock: names never clip, so the example must fit the name
  column (reference-look R2 item 6; michael-orientation.md Trap 13).

Evidence inputs: `research-chidi.md`, `research-eleanor.md`, `michael-orientation.md`,
`proposal.md`, the two delta specs as the council received them, `owner-rulings.md`, and the seven
lens reports (`council-zoom-out`, `council-critic`, `council-structural`, `council-readiness`,
`council-codebase`, `council-comprehension`, `council-catalyst`).

## Lens Findings & Trade-offs

Fifty-one findings across seven lenses, in eight groups. Severity is the lens's own.

**The language boundary.** ZO-1 (major) measured that today's name grammar reads `1.5` as extension
`1`, variable `5`, and that a numeric-first tokeniser would silently turn that provider lookup into a
constant. CR-2 (major), RDY-4 (major), S7 (minor), C7 (codebase, minor), C3 (comprehension, major) and
CAT-1 (major) reached the same place from different sides: the delta defined a literal and an operand
and never said which wins, and no test could be written from the spec as it stood. Trade-off: keeping
today's lone-name reading for `$bar` needs two tokenisers for one grammar; numeric-first costs exactly
one loading format, a provider that names extension `1` and variable `5`.

**A throw, and two number readers.** S1 (blocking) found the delta's "only an unknown operand text
blanks" contradicted `instrument-registration:486`, so two living specs would mandate opposite
outcomes for the same input; the capability was not even in the change. CR-1, RDY-3 (major), CAT-3
(major), C2 (comprehension, major) and C1 (codebase, blocking) found the same seam from the code side:
the bar reads `answer.variable.number(readings)` directly and blanks on `undefined`, while `numberOf`
collapses throw, null, Boolean and non-finite into "no number". Trade-off: one rule removes a second
number reader and changes a provider's flag and throw rendering; keeping the split leaves
`$bar(x)` and `$bar(x + 0)` disagreeing about the same input.

**Bar identity.** CR-3, S5, RDY-5, C1 (comprehension) and CAT-2 (all major) found that
"at most one distinct `$bar(...)` argument" had no definition once whitespace became free and the
inspector still compares strings (`format.ts:851`). Trade-off: a token key needs a place in the parse
shape; a normalised string loses the user's spelling from the refusal.

**Readers of the parse.** C2 (codebase, blocking) found `providerNameFault` walks `segment.name` per
segment and would throw a `TypeError` on a calculation rather than refuse. C3 (codebase, major), CR-6,
RDY-6 and RDY-7 (major) found the operand name-join scoped to two checks while one names list also
feeds the flag gate, the composed gate and the namespace gate. S6 (major) asked which homes stay
single. Trade-off: one names list is the shipped design; a second operand list would be a second home
for one fact.

**Stale siblings and dangling references.** CR-4 and RDY-1 (major), with S2 (major), listed five
living requirements still written for a bar of one variable, two of them citing the removed
requirement by name. RDY-1 also showed no scenario forced a calculated bar to be evaluated once per
sample.

**Refusal shape and observability.** C5 (codebase, major), RDY-9, C5 (comprehension) and C9 (minor)
found one fourteen-shape scenario whose single THEN names only the instrument, so a coder could ship
one sentence for every shape and pass. CR-7 (minor) found `$calc(x / 0)` would load and show `?`
forever with no warning. RDY-10 listed missing boundary cases: a negative result, `0 / 0`, an unknown
operand inside a bar, and a very large finite result.

**The overlay's example and its pins.** CR-9, RDY-8 (major) and C12 (minor) found the delta never
names the example, that `$calc(contextTokens / contextWindow * 100)` is 42 columns against a
20-column name column, and that six existing tests pin five groups, including an 11-step walk that
must be recomputed rather than incremented. CAT-2's separate point — that identity and diagnostic text
must be kept apart — is the same shape one level down.

**Citations, wording and skew.** S3, CR-5, C10, C11 (minor) found sources that do not resolve: an
archived ruling date joined to this change's R6, "R2 item 4" pointing at an R2 that has no items, and
a label consult that lives under the gitignored `.pi/`. RDY-12 asked for a label scenario. RDY-11
(minor) found rollback and version skew unrecorded. S8, S9 and RDY-8's sibling points found inherited
rules restated instead of pointed at. C4 (comprehension, minor) asked whether a one-operand
calculation is legal; C6 (codebase, major) found two delta scenarios already green at the base commit;
CR-8 (minor) found a provider's composed value named `calc` would lose its plain format.

## Synthesis & Recommendation

Settle the format language before any design work, and keep the change's own capabilities honest.
Five things follow.

1. **One rule for a bar's number.** A lone name inside `$bar(...)` is a calculation of one operand,
   read exactly as `$calc(x)` reads it: through the existing "is this a number" rule. That removes the
   second reader rather than documenting it, and it retires the bar's Boolean exception and its
   throw-blanks-instrument behaviour with it. `instrument-registration` therefore joins the change.
2. **One token rule.** A token is read by the name grammar and classified once: an all-digit match
   with at most one `.` and digits is a number, anything else is a name read as names are read. The
   casualty — a provider variable whose extension and variable are both all digits — is stated in the
   requirement instead of being discovered by a user.
3. **One bar identity.** Two arguments are one bar when their tokens match, whitespace aside. The
   parse carries both that key and the written text, so a refusal quotes what the user typed.
4. **Every reader of the names a format writes sees a calculation's operands**, in one list, with one
   test per reader. No reader may receive a segment without a name.
5. **The overlay's sixth group is one data row and one colour**, drawn through the same binder as
   every other example, with an example short enough to leave the name column where it is.

Reuse is total: `format.ts` owns the name grammar, the pending providers and the refusal wording;
`numberOf` stays the one home of "is this a number"; `number-format.ts` already writes the default
form with an empty spec; `percentDrawn` stays the one clamp; the binding's once-per-sample slot stays
the one place a bar's number is read; and the reference draws through the binder. No parser library,
no new variable, no provider change and no release.

Where the council did not follow a lens: the lone-name exception ZO-1 and CAT-1 proposed, the
legacy-branch split CR-1, S1's owner question to keep throw-blanks for calculated bars, and the
reserved word C7 proposed, are all declined below.

## Accepted & Rejected Feedback

**Accepted in substance, all seven lenses' blocking and major findings.** ZO-1's collision, CR-1
through CR-9, S1 through S9, RDY-1 through RDY-8 and RDY-10 through RDY-12, C1 and C2 (codebase,
blocking) with C3 through C6 and C8 through C12, C1 through C5 (comprehension), and CAT-1 through
CAT-3.

**Accepted with the recommendation replaced:**

- **ZO-1** proposed keeping today's lone-name reading for `$bar` arguments that already match the name
  grammar. Accepted as a real collision, resolved the other way: one rule, so `$bar(50)` is a number
  and `$bar(1.5)` is 1.5%. Michael's row 4 replaces the recommendation because the exception needs two
  tokenisers for one grammar and protects a provider no file outside this change writes.
- **CR-1** asked for the rule to be stated, and recommended keeping the split. Accepted as a demand,
  declined as a recommendation: row 1 unifies on the one number rule.
- **CAT-1** offered `$bar(1.5 + 0)` as the way to write an overlapping constant. Superseded: under
  row 4 the literal needs no workaround.
- **CR-8** offered refusing `$calc(` in a plain format only when `calc` is not one of the set's
  values. Declined for an unconditional refusal, which is what the change already does for `$bar(`
  and `$timed(`, with the narrow break allowed before 1.0.
- **C7 (codebase)** asked that `calc` become a word no provider namespace may use. Declined: `$calc.x`
  stays a provider's variable, as `$bar.x` does.

**Accepted, then narrowed or moved:**

- **RDY-9**'s missing malformed shapes are added; its stray `)` after a closed piece is declined,
  because a `)` after `$bar(...)` is literal text today and this change keeps it so.
- **RDY-12**'s label scenario is declined. The label requirement is the one home for "a label is
  literal text", its "The label is not a variable" scenario and `tests/configuration.test.ts:749`
  already pin it, and a label never reaches the parser.
- **RDY-2** recommended unifying on `numberOf` and called the Boolean split Joel's because it changes
  a specified behaviour. That reading did not stand: Michael ruled it from R6 and the standing number
  rulings, and no item went to Joel.
- **S1**'s owner question recommended keeping throw-blanks for calculated bars. Declined: Michael's
  row 2 makes a throw no number everywhere, because a throw-aware reader kept for bars alone would be
  the second number reader row 1 removed.
- **S4** asked that O4 be decided explicitly, either way; the council unified.
- **CR-9**'s demand that the design name the example, its width and its operands is accepted; its
  suggestion to add an overlay scenario for a known operand with no number is declined, because
  "Modifiers draws each live example through the format language" already binds the line to the
  statusline rule.
- **C6 (codebase)** is accepted as a tasks instruction rather than a spec change: the notice-kind
  refusal is a wording pin, already refused at the base commit.

**Declined outright:** nothing raised by a lens was dropped without a ruling. Each declined
recommendation above is Michael's decision, with its reason, and each is recorded in the row that
settled it.

## Michael's Rulings

All 18 disputes are settled. "Landed" says which artifact now carries the ruling.

| # | Dispute | Ruling | What decided it | Where it landed |
| --- | --- | --- | --- | --- |
| 1 | Whether `$bar(x)` keeps its own number path, and what a flag draws (O4). | One rule. Every `$bar(...)` argument is read by the calculation grammar, every operand reads through the one "is this a number" rule, and a Boolean is no number everywhere, so `$bar(flag)`, `$bar(flag * 1)` and `$calc(flag * 100)` all treat it as no number. | R6 as Joel was asked it ("the bar taking the same calculation"); the number rulings R4 and R13 at full breadth; the bar exception's recorded reason ("this change leaves the bar alone"); pre-1.0 breaks allowed. | `statusline` MODIFIED "A Boolean is not a number" with its two new scenarios; "$bar draws a variable or a calculation" (a lone name is one operand); `proposal.md` What Changes, the four exceptions. |
| 2 | What a calculation shows and draws when a provider's numeric reading throws (O5). | A throw is no number everywhere: `?` in text, 0 in a bar with the state at 0, text and label kept, one fault per session. A throw that escapes the adapter is unchanged. Revises Michael's own earlier ruling M1. | Joel's "if the value isn't a number it's 0" (2026-11-30); R6; ADR 0020; the measured probe showing one fault across both paths. | `instrument-registration` REMOVED "A faulting bar is unknown…" and ADDED "A provided numeric reading that throws draws 0"; `statusline` "A calculation with no number renders ? and draws 0" and "A bar of a value that is no number draws empty"; `proposal.md` exception 2. |
| 3 | S1 (blocking): `instrument-registration` is missing from the change. | Valid. The capability joins the change with three requirement changes. First, the faulting-bar requirement is retired and replaced by 'A provided numeric reading that throws draws 0'. Second, the default-format requirement's 'refused still' clause now excepts a calculation. Third, the entry-cost requirement's bar reference now points at the replacement, and its 'A numeric reading that throws under a drawn bar' now expects the text, the label, an empty track and one fault. The entry-cost requirement keeps all ten scenarios, because a MODIFIED block replaces the whole requirement and archive refuses to drop one. The replacement carries no scenario the entry-cost requirement already holds. | Row 2; R6; Joel's 2026-11-16 'anything a Jefferson instrument can do should be open to extension authors'; the rule that a MODIFIED header must match its requirement; OpenSpec's refusal to let a MODIFIED block drop a scenario (`openspec validate --strict`); one fact, one place. | `proposal.md` Modified Capabilities and Impact. New `specs/instrument-registration/spec.md` with three entries: the faulting-bar requirement, retired and replaced by 'A provided numeric reading that throws draws 0', with 'A throwing bar counts as 0', 'A returned non-number' (a boolean) and 'A bar that faults where no bar is drawn'; 'A provider's default format is checked against the theme', gaining 'A default format naming a calculation'; and 'Provider code costs one entry and no more', whose bar reference points at the replacement and whose 'A numeric reading that throws under a drawn bar' is rewritten. |
| 4 | When a token is a number and when it is a name (Trap 3). | One classification: an all-digit match with at most one `.` and digits is a number; any other match is a name, read as names are read. A provider variable whose extension and variable are both all digits can be no operand and no bar argument; `$1.5` still names it in text. | The one name grammar's single home; Joel's 2026-11-30 rulings on the dot and one level; the measured probes on `$bar(1.5)`, `$bar(2.5)`, `$bar(50)`. | `statusline` ADDED "A calculation token is a number or a variable name" and the two `$bar` scenarios; `proposal.md` What Changes bullet 2 and exception 3; Trap 3 removed from the open questions. |
| 5 | When two bar arguments count as the same bar, and what the refusal quotes (O3). | One bar when their tokens are equal, whitespace aside; no algebraic or numeric-spelling equivalence; the refusal names the instrument and quotes the second argument as written; every state's `format`, `active` and `inactive` is covered. | Michael's S17 (whitespace is free inside the parentheses); the requirement's existing second-argument refusal; the quote-as-written convention. | `statusline` MODIFIED "A bar's name is the one its thresholds watch", reading "at most one distinct bar argument across the top level and every threshold, each state's `format`, `active` and `inactive` included", with "One calculation spaced two ways" and "Two calculations that differ"; C8's per-state narrowing is replaced by that full breadth. `proposal.md` O3 removed. |
| 6 | Six requirements still written for a bar of one variable, with two dangling cross-references (CR-4, S2, RDY-1). | Valid. Each gets a MODIFIED block: the modifier subjects gain `$calc(...)` and both references point at the new requirement; the threshold, once-per-sample, clamp and flag requirements say "the bar's argument". | One home per rule; the feature-spec standard; R6. | `statusline` MODIFIED "A modifier follows a variable or literal text", "A threshold compares the bar's own reading", "The bar is read only when its reading can change what renders" ("A calculated bar's operands"), "A bar of a value that is no number draws empty" (two clamp scenarios), "The flag is the Boolean a provider's field declares". |
| 7 | Which readers see a calculation's operands. | Operands join the names a format writes for every reader of that list. Five scenarios, one each. No reader may receive a segment without a name. | The flag requirement's "wherever it names the variable, `$bar(...)` included"; the inspector as the single home of "the formats name a variable"; Joel's 2026-11-16 rulings on blanking and coupling. | `statusline` MODIFIED "A calculation's variable operands read numeric values", widened from two checks to every reader, with five new scenarios; the design carries the reader table (O2). |
| 8 | Where calculation parsing and evaluation live (O1). | Architecture, not Joel's. Parsing stays in `format.ts`, which owns the name grammar. Known-ness judged only by the resolver's blanking loop; one evaluator answering no number or a finite number from operand numbers; the binding's once-per-sample slot is its only bar caller; operands only through the one number rule; the bar's number only through the clamp; the overlay only through the binder; the blanking check on the bar's name becomes "no operand's text is unknown". A leaf is allowed if it joins A60, the file pin and the architecture document. | One home per rule; the number rule's own comment; the name grammar's own comment; the clamp's requirement; the binding's slot and `resolveAt`; A60. | Design obligation O1. No artifact outside `design.md` carries it. |
| 9 | Whether a one-operand calculation is allowed. | Accepted. The grammar is an operand and zero or more operator–operand pairs. `$calc(contextTokens)` writes `86400` where `$contextTokens` writes `86.4k`. | R3 joins operands with no minimum; R2's "values of their own making"; the deletion test. | `statusline` "A format calculation computes with + - * /" and its scenario "A calculation of one operand"; the bar reads one operand by the same rule. |
| 10 | Refusal wording and the malformed shapes. | One rule: every calculation refusal names the instrument (the kind, in a kind's text) and quotes what was written, from `$` to the first `)`. The missing shapes are added, including the same set inside `$bar(...)`. A `)` after a closed piece is text, not a refusal. | The convention the bar and timed refusals already keep; the delta's own bar requirement; Joel's standing "strict and loud at contract boundaries". | `statusline` ADDED "A calculation that cannot be read is refused" with five scenarios; "A malformed calculation inside the bar"; the shape-to-sentence table is design obligation O6. |
| 11 | Whether a literal zero divisor is refused when the format loads. | Accepted. A divisor written as a number literal of value 0 is refused at load with its own sentence. A divisor that reads 0 at runtime still shows `?` and draws 0. | Joel's "strict and loud at contract boundaries": a literal zero divisor is always a configuration error, and the parser can see it. | `statusline` "A zero divisor written as a number"; "Division by zero in text and in a bar" now divides by a variable that reads 0. |
| 12 | Plain formats, `$timed` and the word `calc`. | A plain format refuses `$calc(` as it refuses `$bar(` and `$timed(`, whatever values the kind carries, naming the kind and quoting the piece; a bare `$calc` with no `(` stays a value name. The calculation requirement drops its `$timed` clause: the timed requirement already refuses every other shape. `calc` is no reserved word. | The existing plain-format rule and ADR 0012; the timed requirement's "any other shape"; pre-1.0 breaks allowed; one fact, one place. | `statusline` "Calculations work in every state and are refused in a plain format" (retitled, with three scenarios); `proposal.md` Out of scope, the `calc` and `$timed` entries. |
| 13 | What a calculation shows when an operand's text is known but it has no number. | `?` in text, 0 in a bar. Jefferson's existing text for a known value with no number, so not Joel's call. | The 2026-11-25 bar-thresholds ruling; `context.ts`'s `?` for a known usage with no number; the statusline scenario "A number the store has not reported". | `statusline` "A calculation with no number renders ? and draws 0", with a Source line naming the orientation synthesis and that convention rather than the bar-side rulings alone. |
| 14 | Missing boundary cases, and whether a calculation's own no-number records a fault. | Scenarios for a negative result, a negative calculated bar, a runtime `0 / 0`, an unknown operand inside a bar and a 1e21 result, each pinned with `en-US` on both Node versions. No fault is recorded for division by zero or overflow; the docs name the three causes. | Measurement on both Node versions CI runs; the number rulings' silence about a missing number; documentation never blocks. | `statusline` scenarios "A negative result", "A very large finite result", "A zero divided by zero at runtime", "A calculated number below 0", "A calculation with an unknown operand" (the text piece) and "A calculation with an unknown operand in a bar", under "A bar of a value that is no number draws empty"; the docs sentence and the Node pins are obligations C9 and Trap 9. |
| 15 | The overlay's example and its tests (Trap 13). | The design names one example whose written text is at most 20 columns, whose one operand is a Jefferson variable carrying a number, so the existing gate works unchanged; Michael's pick is `$calc(cost * 100)`. Calculations does not join the note at the top of the page. No overlay scenario for `?`. | R7's sixth group in teal; the approved mock's "names never clip"; the measured 42-column width of the long candidate; the binder rule that the reference's value is the footer's. | Design obligation Trap 13; `reference-overlay` unchanged beyond citation fixes; the six five-group pins go to `tasks.md`. |
| 16 | Citation hygiene and the label consult. | Cite archived rulings by path, cite this change's R6 for the bar's argument, keep the dropped sources on the thresholds requirement, drop the gitignored consult and the foreign orientation rows, and remove O3, O4, O5 and Trap 3 from the proposal's open questions. The label scenario is declined. | The feature-spec standard's requirement that every constraint name a source that resolves; the label consult's own ruling (b); `.gitignore` excluding `.pi/`. | Every Source line in the `statusline`, `instrument-registration` and `reference-overlay` deltas, which cite archived rulings by their archive directory; `proposal.md`'s label and impact sections, and its open-question section, which now points at this table instead of restating it. |
| 17 | Minor artifact wording. | The unmodified-calculation requirement states only the new fact and points at the two inherited formatting rules. Whitespace is stated once, in the calculation grammar. The proposal says "on CI's two Node versions, 22 then 26, in one job". | One fact, one place; `ci.yml`'s "one job, not a matrix". | `statusline` "An unmodified calculation formats its finite result"; "A format calculation computes with + - * /" as the one home of the whitespace rule, with "$bar draws a variable or a calculation" pointing at that grammar rather than repeating it; `proposal.md` Impact. |
| 18 | Rollback and version skew. | The Migration Plan records five things: no data migration and no contract change; an older Jefferson refuses a calculation as it refuses any unreadable format, the document for its own instrument and that instrument alone for a provider's; the extension-author guide says so; no release; and the live check uses a scratch agent directory. | R5; the earlier ruling that the preferred configuration is preserved; the release workflow's push-to-`main` trigger. | Design obligation RDY-11. |

## Design Obligations

| ID | Answer needed | Evidence needed |
| --- | --- | --- |
| O1 | Where the calculation's parsing and evaluation live, and how each keeps one home: the parse in `format.ts`, which owns the name grammar; the resolver's blanking loop the only judge of an operand's known text, and one evaluator answering no number or a finite number from operand numbers read through the one number rule; the binding's once-per-sample slot its only caller for a bar, feeding the state choice and the bar hand-off; text pieces calling the same evaluator; operands read only through the one number rule, the bar's number only through the clamp, and the overlay only through the binder; and the bar's name check in the resolver replaced by "no operand's text is unknown". The adapter's convention goes with it: its comment reads "A throw leaves the bar unknown" (`instrument-binding.ts:333-338`), where a throw returns `undefined` and every other failure returns `null`, and nothing may tell a throw apart from a missing number any more, so the slot's `number: reading === undefined ? undefined : number` (`:560`) has no work left and the slot's `thrown` outcome is only for a throw that escapes the adapter. If the pure arithmetic becomes a leaf, say what it joins. (Also S6, C1 (codebase), Trap 12.) | `format.ts:203-206` (`NAME`), `:663-670` (`numberOf`), `:776-790` (the bar's name lookup and the blanking at `:784`); `instrument-binding.ts:333-338` (the adapter's throw convention), `:543-600` (the once-per-sample slot and `resolveAt`), `:560` (the slot's number); `components/visuals/bar.ts:22` (`percentDrawn`); `tests/jefferson.test.ts:919-939` (A60) and `ARCHITECTURE.md`'s list of `format.ts`'s value imports if a leaf appears. One test per path: a text piece, a bar, and the overlay line; and 'A numeric reading that throws under a drawn bar' in `specs/instrument-registration/spec.md`'s 'Provider code costs one entry and no more'. |
| O2 | A table of every reader of segments, names and the bar, each with its new behaviour and one test: `arrived`, `texts`, the blanking loop, `providerNameFault` and `inspectFormats` in `format.ts`; the namespace gate, `drawsBar` and the flag gate in `configuration.ts`; the foreign-namespace check in `registration-listener.ts`; `barName` and the composed name in `instrument-binding.ts`; `exampleAt`; and the notice path's opening. The table also covers the containment boundary — `instrument-binding.ts:461-463` builds `namespaces` from `inspected.names`, which decides whether `configuration.ts:983-987` wraps the instrument in `containProvided`, so `$calc(taiknr.saved + 1)` whose `saved` number has a `then` getter that throws must blank the instrument, report one fault and leave pi running; `pending` at `configuration.ts:593`, which must receive an operand's pending namespace; the notice opening's `boundNames` reads at `configuration.ts:994` and `:1042`; the readers of the bar's kind, `instrument-binding.ts:496` (`fills`), `:519-521` (`readsBar`), `:593` (`drawsBar`) and `format.ts:620` (`resolvePlain`), which must say whether a calculated bar stays kind `bar`; and the modifier subjects, `format.ts:404` (`formable`) and `:443` (the bar's modifier refusal), where a `$calc` piece takes number modifiers and no form, and `:798`, the foreground lookup it has none of. No reader may receive a segment without a name. (Also C2 (codebase), CR-6, RDY-6, RDY-7, Trap 6.) | `format.ts:688-700`, `:724`, `:747-752`, `:844-859`, `:868-890`, `:404`, `:443`, `:620`, `:798`; `configuration.ts:538-545`, `:554`, `:593`, `:662-681`, `:983-987`, `:994`, `:1042`; `registration-listener.ts:418-433`; `instrument-binding.ts:459`, `:461-463`, `:479`, `:496`, `:519-521`, `:550-556`, `:575-580`, `:593`; `reference-modifiers.ts:137-141`; and one test per row, including a provider default of `$calc(1 + 1)`, which must register rather than throw. |
| O3 | What the parse holds for a calculation: the ordered token key that bar identity compares, and the written text a refusal quotes, so a spaced spelling is one bar and a different token sequence is a second. (Also CR-3, S5, RDY-5, C1 (comprehension), CAT-2.) | `format.ts:844-856` (`inspectFormats` compares the bar by string and quotes `$bar(${format.bar})`); `tests/format.test.ts:1231-1232`, `:1267`, the only two assertions on the parsed bar; the two `statusline` scenarios "One calculation spaced two ways" and "Two calculations that differ". |
| O6 | A table from each malformed shape to the sentence a user reads, one test per row: the empty piece, the space before `(`, `^`, `%`, nested `()`, a unary minus, a dangling operator, a doubled operator, two operands with no operator, a comma, a leading operator, a `$` or `\` inside, `\|` inside a piece (`$calc(path\|relative)`, `$calc(contextTokens\|group)`), `.5`, `5.`, a digit-led token (`2x`, `1e3`, `0x10`), a name more than one namespace deep (`1.5.3`), an unknown name (`nosuch`), an unclosed piece, a bare `$calc`, a literal zero divisor, and the same shapes inside `$bar(...)`; and the refusal in a kind's text, which names the kind. Every malformed-shape refusal quotes the piece as written; an unknown name, a digit-led name and a name more than one namespace deep keep today's sentences, which name the name. The hint at `format.ts:262`, "a bar is written $bar(name)", is reworded because a bar now holds a calculation, and the four tests pinning it, `tests/format.test.ts:1203`, `:1208`, `:1213` and `:1225`, change with it. (Also C5 (codebase), RDY-9, C5 (comprehension).) | The wording convention the bar and timed refusals already keep; the shapes listed in `statusline`'s "A calculation that cannot be read is refused" and "A malformed calculation inside the bar"; and the base commit, where the kind-text refusal already fires and only its sentence is new. |
| O8 | Which ADR this change writes or amends, and which docs move: an ADR for arithmetic that amends ADR 0028:24 — the line saying a bar draws a Boolean's 1 — and ADR 0024's one-name statement and its throw line, while ADR 0028's "never parses a number out of text" stands; `docs/formats.md`; the extension-author guide, whose throw-blanks sentences at `:210` and `:323` and flag-in-a-bar sentence at `:214` this change makes false, and which must say an older Jefferson refuses a provider default naming a calculation; and `ARCHITECTURE.md` if a leaf appears. (Also CR-5, S3, C10, C11.) | `docs/adr/0024-bar-draws-the-variable-it-names.md:22`, its one-name statement and its throw line; ADR 0028:24 ("a bar still draws it"), which is the Boolean line, and ADR 0028's "never parses a number out of text"; ADR 0012 as it stands; `docs/extension-authors.md:210`, `:214` and `:323`; `michael-orientation.md` Trap 15; `docs/formats.md:53`, which the operators-stay-text rule preserves. |
| RDY-11 | The Migration Plan's five statements: no data migration and no change to the published contract; an older Jefferson refuses a calculation the way it refuses any unreadable format, the document for a document's own instrument and that instrument alone for a provider's; the extension-author guide says so; no release comes from this change because a merge to `main` releases; and the live check uses a scratch agent directory and never edits the user's own file. (Also Trap 14, R5.) | `configuration.ts:549-550`, the fault's channel for a provided instrument against the document's; `.github/workflows/release.yml`, `on: push: branches: [main]`; this change's R5. |
| Trap-13 | The one `$calc(...)` example `Calculations` shows: its written text at most 20 columns by `visibleWidth`, its one operand a Jefferson variable that carries a number so the existing gate works unchanged, its meaning, and that Calculations does not join the note at the top of the page. (Also CR-9, RDY-8, C12.) | A measured `visibleWidth` for the picked string — `$calc(cost * 100)` is 17 against `$bar(contextPercent)`'s 20; `reference-modifiers.ts:113-141` (`exampleAt` and the note); and the six five-group pins the tasks must edit, `reference-content.test.ts:1435`, `:1499`, `:1878-1879`, `jefferson.test.ts:1831-1833`, `reference-view.test.ts:2294-2313`, `:2415`, whose walk count is recomputed from the drawn body. |
| C9 | The triage path for a `?` a user cannot explain, and the statement that no fault is recorded for a calculation's own no-number, as the number modifiers record none. (Also RDY-10.) | The three causes — an operand with no number, a divisor reading 0, a result that is not finite — measured on both Node versions; the number rulings' silence about a missing number; the Variables table's Number column as the place a reader checks the operands. |
| Trap-9 | The test plan's pins for the new default-format path and the boundary results, each with `locale: en-US` and run on Node 22 then Node 26 in the one CI job. (Also S9, RDY-10.) | Michael's measurements on Node 22.22.0 and 26.13.1: `3.33`, `0.3`, `1234567.89`, `0` for `-0.001`, `3,33` in de-DE, `43.2`, `8.2`, `14`, `5`, `1`, `-2`, `75`, `1000000000000000000000`, and `NaN`/`∞` for a non-finite result before it formats; `ci.yml:16-17`, `:29`, `:39`. |
| Expected-test-edits | Each changed expectation the plan names, with the ruling that authorises it: `tests/format.test.ts:1538-1543` (B17, "a bar still draws a Boolean's number") now draws empty (ruling 1); `tests/registration.test.ts:1688-1690` (the A6 row "a bar that throws") now renders the text and label over an empty track (ruling 2); `tests/format.test.ts:1216-1221` ("A space inside the argument") splits, so `$bar( contextPercent )` is accepted and `$bar (contextPercent)` stays refused (Trap 4, S17); a regression pin that `$timed(contextTokens + 1, 5)` keeps today's refusal (ruling 12); and the pinned sentence "a bar is written $bar(name)", written at `format.ts:262` and pinned by `tests/format.test.ts:1203`, `:1208`, `:1213` and `:1225`, whose four expectations the rewording changes. `tests/configuration.test.ts:3794-3801` (F3) stays as it is. Nobody may edit a test expectation this table does not name. | The test sites read directly, with their current assertions; the requirement each edit follows — "A Boolean is not a number", "A provided numeric reading that throws draws 0", "$bar draws a variable or a calculation", and "Calculations work in every state and are refused in a plain format" with `$timed`'s existing refusal; and F3's reason for staying: naming still counts for `active`. |

## Owner Decisions Required

None are required. All 18 disputes came back settled, no item carries a `joel` marker, and
`owner-rulings.md` holds no question this change left open: R1–R7 decide the language's shape, and
every remaining choice turned out to be architecture, wording or a rule the existing rulings already
decide. R4, R5 and R7 bind the design as written, and the PR itself is Joel's review point.
