# Design Review

Four stages ran in fresh contexts over the design for `format-arithmetic`. Stage 1 raised one minor finding, Stage 2 raised eight, Stage 3 ran three rounds and closed on two consecutive clean rounds, and Stage 4 found nothing. Every finding either became a `propose_fix` that landed or was declined with evidence. No item reached Joel.

Sources: `design-review-stage1-zoom-out.md`, `design-review-stage2-comprehension.md`, `design-review-stage4-zoom-out.md`, and under `.pi/marbleization/format-arithmetic/` the Stage 3 round reports (`stage3-r1-critic.md`, `stage3-r1-structural.md`, `stage3-r2-critic.md`, `stage3-r2-structural.md`, `stage3-r3-critic.md`, `stage3-r3-structural.md`) with Michael's resolutions (`michael-stage1.md`, `michael-stage2.md`, `michael-stage3-r1.md`, `michael-stage3-r2.md`, `michael-stage3-r3.md`, `michael-stage3-final-patch.md`). Finding IDs are role-qualified as those files write them.

The exact patch instructions, with every location they touched, live in the round files. This review records what each lens found, what Michael ruled, and what closed.

## Stage 1: Initial Zoom Out

Lens: `council-zoom-out` against `zoom-out-standard.md`. Stage 1 closed clean with one minor finding.

| ID | Severity | Location | Finding |
| --- | --- | --- | --- |
| `zoom-out/ZO-S1-1` | minor | Decisions › The piece and its grammar | The design prescribed the evaluator's internal two-pass fold rather than stopping at its observable arithmetic contract. §4 of the standard puts helper internals and loop mechanics in `tasks.md` or implementation. The lens's case: a single-traversal evaluator could meet every result the design specifies yet contradict the sentence. |

It filed no TRIZ contradiction finding, no layering violation and no placement fault, and its recommendation states that no new dependency, module, configuration mechanism or neighbouring feature is needed. Its placement checks, all verified: `format.ts` already owns name parsing, numeric eligibility, format inspection and render integration; `instrument-binding.ts` owns the per-sample bar slot and state selection while `components/visuals/bar.ts` owns `percentDrawn` and drawing; `number-format.ts` accepts an empty specification and delegates finite output to `Intl`; `reference-modifiers.ts` already renders its examples through `instrumentBindings`; the package declares no arithmetic parser, only `lodash-es`.

Not checked by Stage 1: implementation correctness and test execution; an exhaustive audit of every configuration and registration reader; independent reproduction of the Node/ICU measurements.

## Stage 2: Comprehension Test

Lens: `council-comprehension`, doc-only over `design.md` alone. The lens's recommendation was to clarify the conflicting unknown-value and error-quoting rules, then define the existing language and configuration concepts the change relies on. Stage 2 closed `needs_fixes`; COMP-1 through COMP-6 were patched and COMP-7 and COMP-8 were declined.

**What this proposes (naive paraphrase):**

> The design adds a delimited arithmetic expression, `$calc(...)`, and allows the same expression syntax inside `$bar(...)`, using a shared evaluator and the existing number formatter. It propagates operand names through configuration and binding checks, bases bar thresholds on the clamped drawn result, and adds documentation and a live overlay example. It also specifies parsing refusals and a small set of compatibility changes without changing the published provider contract.

**How the existing system works, per design.md:**

> Formats currently substitute named variables and can draw a bar from one named variable; number modifiers format numeric readings. A binding reads the bar's argument once per sample, and the clamped result feeds both drawing and state selection. The format inspector supplies names to configuration and provider checks, while the Modifiers overlay shows live examples from the existing modifier table.

### Findings

| ID | Severity | Location | Finding |
| --- | --- | --- | --- |
| `comprehension/COMP-1` | blocking | Decisions › The evaluator and the results; The bar | The document gave incompatible instrument-blanking behaviour for an unknown bar operand: the evaluator blanked the whole instrument, label included, while the bar section said the instrument rendered nothing only when no other piece did. |
| `comprehension/COMP-2` | major | Decisions › The piece and its grammar | The `NAME` grammar the token rule depends on was referenced but never defined, so a reader could not tell whether an underscore or a multi-part dotted spelling was one name, invalid input or several tokens. |
| `comprehension/COMP-3` | major | Every reader of the names a format writes; Plain formats, the timed piece and the word `calc` | Plain formats and kinds, composed variables and sets, flags, `active`/`inactive` and the notice feed were used as if already defined, so an operator could not configure what the examples described. |
| `comprehension/COMP-4` | major | Context; Every reader of the names a format writes; Migration Plan | Provider namespaces, registration, pending instruments, containment, and the difference between refusing a document and refusing an instrument were not explained as an end-to-end lifecycle. |
| `comprehension/COMP-5` | major | The evaluator and the results; Every reader of the names a format writes; The documentation and the record | The reading model and fault boundary did not let a reader distinguish missing data, a numeric reading that throws, and a throwing provider-value getter. |
| `comprehension/COMP-6` | major | The refusals a user reads | The rule for how much malformed text to quote stopped at the first `)`, but the pinned `$calc((1 + 2))` refusal quoted both parentheses. |
| `comprehension/COMP-7` | minor | The refusals a user reads; Plain formats, the timed piece and the word `calc` | The bare `$calc` refusal was stated unconditionally even though the design also keeps a bare `$calc` a value name. |
| `comprehension/COMP-8` | minor | Context; The evaluator and the results; The bar | The relationship between a bar, threshold states and the three state formats was not described before the new one-bar and state-selection rules relied on it. |

The lens verified two assumptions: the design must be understandable without opening the proposal, the specs, the research, source files or docs; and a bare `calc` can resolve when the applicable variable or plain-format value set supplies that name. It read no source, docs, specs, proposal, research, rulings or tests, and verified no runtime behaviour.

## Stage 3: Critic Review Loop

Three rounds, 24 findings: 3 major, 21 minor, none blocking after Stage 2. **Convergence: clean round.** Round 1 closed `needs_fixes`; rounds 2 and 3 closed clean, and the final patch check after round 3 ran clean with no resolutions, no settled findings and no owner decisions. The loop stopped on two consecutive clean rounds, not on the 12-round cap and not on churn.

### Round 1 — 13 findings

Critic filed nine (2 major, 7 minor); structural filed four (1 major, 3 minor). The two majors were the same defect seen from two sides: the bar's once-per-sample slot had been given operand texts to read.

| ID | Severity | Finding |
| --- | --- | --- |
| `critic/CRIT-R1-01` | major | "A bar whose answer is unknown hands the state choice 0" changes behaviour that loads today for a provider variable whose text is unknown while its number is known, and that change is not one of the proposal's four exceptions. |
| `critic/CRIT-R1-02` | major | The slot's new three-way outcome had no consumer, and the slot cannot judge a composed operand's known-ness because that depends on the state the slot is choosing. |
| `critic/CRIT-R1-03` | minor | The design described `exampleAt` as gating on known text and widened the gate to every operand; the live gate is registry presence, and ruling 15 chose the one-operand example so the gate stays as it is. |
| `critic/CRIT-R1-04` | minor | Two reader rows pointed at the wrong code: the plain-format refusal lives in `parsePlain`, and the composed gate is in `configuration.ts`, not in the binding. |
| `critic/CRIT-R1-05` | minor | Leaving the bar-modifier refusal "unchanged" rebuilds its quote from a name a calculated bar does not carry. |
| `critic/CRIT-R1-06` | minor | The design did not say which sentence wins when one piece has several faults, nor how `$calc (` with a space differs from a bare `$calc`. |
| `critic/CRIT-R1-07` | minor | A provider name with an underscore-led variable was told it wrote a decimal mark, a sentence about a number where the user wrote a name. |
| `critic/CRIT-R1-08` | minor | A literal whose value is not finite passed the load check and then showed `?` with no warning, and a fraction too small for a double took the zero-divisor sentence. |
| `critic/CRIT-R1-09` | minor | The spec said a form after a calculation refuses that instrument alone; the design and the code reject the whole document. |
| `structural/STRUCT-S3-1` | major | `configuration.ts` was marked Modify although no code there changes, and `registration-listener.ts`, a reader the design relies on staying unchanged, was placed in neither list. |
| `structural/STRUCT-S3-2` | minor | The widened `exampleAt` gate was speculative, departed from ruling 15, and was described wrongly in the reader row. |
| `structural/STRUCT-S3-3` | minor | The plain-format refusal was attributed to `resolvePlain`, which refuses nothing. |
| `structural/STRUCT-S3-4` | minor | The second-bar refusal within one format was missing from the refusal table, and its "width-taking variable" wording goes stale once a bar holds a calculation. |

### Round 2 — 8 findings

Critic filed six, structural two, all minor. The critic's recommendation was to go ahead once wording left over from round 1's patches was fixed; the structural lens recommended proceeding after two imprecise attributions. Round 2 closed clean.

| ID | Severity | Finding |
| --- | --- | --- |
| `critic/CRIT-R2-01` | minor | The no-number requirement still tied a bar number's known-ness to operand texts, contradicting the patched threshold rule that reads the number alone. |
| `critic/CRIT-R2-02` | minor | The too-large literal row described the refusal by digit count; the rule that landed is by value, and the two disagree in both directions. |
| `critic/CRIT-R2-03` | minor | The sentence-order rule listed a closed set of characters, leaving every other character without a sentence or a row. |
| `critic/CRIT-R2-04` | minor | The evaluator's opening sentence said the blanking loop judges "every name the format writes", which would wrongly include a `$timed(...)` name. |
| `critic/CRIT-R2-05` | minor | The `arrived` and `texts` reader rows cited shifted lines and left unstated where a calculation's published text lives. |
| `critic/CRIT-R2-06` | minor | A new claim that a Jefferson operand with unknown text never has a number carried no source. |
| `structural/STRUCT-R2-1` | minor | The reader map's Where lines were shifted by one reader, and the number lookup the `texts` row names was uncited. |
| `structural/STRUCT-R2-2` | minor | The "Deliberately unchanged" sentence misstated which list feeds which gate; `inspectFormats` returns no `pending`, and three gates read the per-format parses. |

### Round 3 — 3 findings

Critic filed three, all minor; structural filed none and recommended approval. Round 3 closed clean.

| ID | Severity | Finding |
| --- | --- | --- |
| `critic/CRIT-R3-01` | minor | The design never said which characters count as whitespace, and the catch-all quote cannot show an invisible character, so a pasted non-breaking space would give a warning that looks like valid input. |
| `critic/CRIT-R3-02` | minor | The design never said a `bar` segment carries a `Calculation` in place of a name, though `providerNameFault` reads `segment.name` on every segment that is not literal text; only the `$calc` case was pinned. |
| `critic/CRIT-R3-03` | minor | The reading table gave no answer for an operand the registry does not know at render, a case today's slot and blanking loop both handle. |

### What the loop did not cover

No test was run in any round; every review was read-only. Rounds 2 and 3 recorded that Bambadjan's list of the extra corrections made while applying earlier rounds arrived as `undefined`, so each verified the locations Michael named and the documents' internal consistency rather than diffing against that list. Node and ICU numbers came from `research-chidi.md` and Michael's recorded measurements, not from the reviewers' own runs, except where a round states a measurement it took itself.

## Stage 4: Intermediate Zoom Out

Lens: `council-zoom-out` against the current design, the proposal and all three spec deltas. **Zero findings.** Its recommendation: pass.

Its assessment, in its own terms: the Stage 2 glossary, worked configuration, provider lifecycle and reading table clarify existing contracts without adding mechanisms. The Stage 3 rounds strengthened the original boundaries — numeric evaluation stays in `format.ts`, text known-ness stays in the resolver, sample orchestration stays in `instrument-binding.ts`, and `percentDrawn` remains the sole clamp. The speculative multi-operand overlay gate and the unnecessary `configuration.ts` edit are gone. Stage 1's two-pass evaluator prescription is gone, and what replaced it states observable language contracts rather than evaluator internals. It found no new layer, indirection, neighbouring scope or actionable altitude drop.

It verified that the only new file is an ADR in the existing `docs/adr/`, that formatting, visual drawing, configuration gates and provider registration keep their current owners and dependency direction, and that the added refusal precedence, whitespace definition and code-point diagnostic are input contracts rather than a diagnostic framework, parser dependency, setting, cache or future hook.

Not checked by Stage 4: implementation correctness, test execution and runtime measurements; independent reproduction of external or Node/ICU research; an exact historical patch diff, which its tools could not produce, so it audited the post-edit text against the saved stage reports and adjudication records; an exhaustive check of every source line the reader and documentation tables cite.

## Michael's Resolutions

33 resolutions across Stage 1 and the three Stage 3 rounds: 31 `propose_fix`, 2 `decline`. None was `contest`, `escalate` or `prototype`, and no round recorded an owner decision.

### What each stage's fixes did

- **Stage 1.** `propose_fix`. Removed the two-pass fold from Decisions › The piece and its grammar, the closing paragraph of Module & File Placement, and the last Risks bullet, and replaced "folded" in the two evaluator answers. Precedence and left associativity stay stated twice: in the grammar section's worked results and in the statusline requirement.
- **Stage 2.** `propose_fix` for COMP-1 through COMP-6; `decline` for COMP-7 and COMP-8. The fixes added "Terms this design uses" with its worked document, "A provider's names" with its five-step lifecycle, the reading table, the `NAME` grammar and its measured matches, a single quote boundary for nested and unclosed pieces, and the bar's state-in-force rule. COMP-1's first fix was replaced in round 1 (see below); COMP-2 through COMP-6 stand as written.
- **Round 1.** `propose_fix` for all thirteen. CRIT-R1-01 and CRIT-R1-02 changed the evaluator's shape: the slot reads numbers only, the resolver's blanking loop is the only judge of an operand's known text, and the slot's number feeds `stateAt` and the drawing. CRIT-R1-04 split the `resolvePlain` reader row into `parsePlain` and `resolvePlain`, re-pointed the composed gate to `configuration.ts`, and gave `composes` its own row. STRUCT-S3-2 and STRUCT-S3-3 were folded into CRIT-R1-03 and CRIT-R1-04; STRUCT-S3-1 moved `configuration.ts` to Deliberately unchanged and placed `registration-listener.ts`; STRUCT-S3-4 added the within-one-format second-bar row with its pins and named the two expectations it changes.
- **Round 2.** `propose_fix` for all eight. STRUCT-R2-1 was folded into CRIT-R2-05. The fixes separated the bar's number from an operand's known text in the no-number requirement's body, replaced the too-large row's digit count with a value test, added a catch-all character row and its place in the sentence order, narrowed the blanking loop's sentence to exclude a timed piece's name, corrected the `arrived`/`texts`/blanking-loop line citations and said where a calculation's published text lives, cited the variable files behind the Jefferson claim, and corrected both gate descriptions.
- **Round 3.** `propose_fix` for all three. These added one definition of whitespace (the `\s` class the format's own `trim()` uses), with a measured note that a zero-width space is not whitespace; made the catch-all sentence name the offending character by its code point; stated in O3 that a `bar` segment carries its `Calculation` in place of a name, and taught `providerNameFault` to walk a bar's operands; and added the reading-table row for an operand the registry does not know at render, keeping today's behaviour.

### Where the fixes landed

Mostly `design.md`. Five round-1 and round-2 rulings also edited the change's spec delta or `council.md`, because Michael judged the spec or the council row to be the wrong copy:

| Ruling | Artifact and location |
| --- | --- |
| `critic/CRIT-R1-01` | `specs/statusline/spec.md`, MODIFIED "A threshold compares the bar's own reading": the body separates the number from the known-ness judgment, and a new scenario "A provider number beside an unknown text" pins it. `council.md`: row 8's ruling wording and Design Obligations row O1. |
| `critic/CRIT-R1-02` | `specs/statusline/spec.md`, MODIFIED "A bar of a value that is no number draws empty": new scenario "A calculated bar naming a composed variable". |
| `critic/CRIT-R1-08` | `specs/statusline/spec.md`, ADDED "A calculation that cannot be read is refused": new scenario "A literal too large to calculate with". |
| `critic/CRIT-R1-09` | `specs/statusline/spec.md`, ADDED "Modifiers after a calculation apply as after a variable": the scenario's THEN states that the document is rejected, because no form applies after `)` and so no provider is needed to find the fault. |
| `critic/CRIT-R2-01` | `specs/statusline/spec.md`, MODIFIED "A bar of a value that is no number draws empty": the requirement body replaced. OpenSpec measured the replacement at 486 of the 500 characters `--strict` allows a longer MODIFIED body, so it is used verbatim. |

### Where a ruling settled a finding differently from the reviewer's recommendation

Each of these accepted the finding and changed the remedy, with evidence:

- `critic/CRIT-R1-04`: the reviewer said `resolvePlain` needs no change. A `tsc` probe showed a four-kind union breaks its switch, so `resolvePlain` gains a totality branch that returns `""` for the calculation kind.
- `critic/CRIT-R1-06`: a `-` directly after another operator takes "two operators in a row", not the minus sentence, because something does stand before the minus.
- `critic/CRIT-R1-08`: "zero divisor" is judged by the value `Number` reads, not the digits written, so a fraction too small for a double takes the zero-divisor sentence. A separate "too small" sentence was refused as a reason for input nobody writes.
- `critic/CRIT-R3-03`: the reviewer doubted the render window opens in practice. Michael agreed it may not, and kept the case anyway because the evaluator's answer must be total and the exported `instrumentBindings` can reach it with real inputs.

### Michael's correction of earlier rulings

`critic/CRIT-R1-01` revised two of Michael's own decisions, not any ruling of Joel's: Stage 2's COMP-1 remedy, which assumed an unknown text always comes with no number, and council ruling 8's "one evaluator with three answers", which invited the slot to read texts. The invariant holds for Jefferson's variables and not for a provider's, whose text and number are separate functions. The design's three answers survive; answer 1's home moved to the resolver's blanking loop, and `council.md` rows 8 and O1 were reworded to match.

### Declined

`comprehension/COMP-7` and `comprehension/COMP-8`, both minor, each closed with evidence. The reasons are in the next section, with the design locations that keep them closed.

## Settled Findings

Two findings were closed as settled rather than patched. Each carries the condition under which a later round should reopen it.

- `comprehension/COMP-7`: in an instrument's format a bare `$calc` is always refused by today's unknown-name sentence, because bare names are Jefferson's and Jefferson has no `calc`. In a plain format a bare `$calc` stays a value name, as "Plain formats, the timed piece and the word `calc`" says. Reopen only if that section or the refusal table's bare-`$calc` row changes.
- `comprehension/COMP-8`: the state/threshold relationship and a worked threshold example belong to COMP-3's "Terms this design uses" subsection and its example. Reopen only if that subsection drops the State entry or the example.

Both conditions still hold: the subsection carries its State entry and its worked document, the "Plain formats, the timed piece and the word `calc`" section keeps the bare-`$calc` sentence, and the refusal table keeps the bare-`$calc` row.

Two further items were settled before Stage 3 and recorded by the structural lens as settled, not reopened in any round: the instrument-registration throw rule keeps its pointer scenarios, because a MODIFIED block cannot drop a scenario (Michael's ruling 3), and no leaf file may hold the arithmetic, because a leaf cannot import `NAME` under A60 (Michael's ruling 8). Both are carried by the design's Alternatives weighed and its placement table.

## Owner Decisions Required

None. No Stage 1 or Stage 2 owner question, no Stage 3 `escalate` disposition and no `owner_decisions` entry exists in any round file, so nothing here waits on a ruling from Joel.
