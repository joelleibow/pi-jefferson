# Red/green spike: format-arithmetic

Thirty-six checks, covering each requirement the three delta specs add or modify and each reader row of the
design's tables, were proved red on the base commit and green on the smallest change the design specifies, in
a throwaway copy; the feature builds and the repository's whole suite passes, and five places where the design
did not survive contact with the code are under `## Gaps`. No model call was spent.

## How this spike ran

- **Base commit**: `ce629d8` on branch `format-arithmetic`, whose tree is unchanged from `main` (the change
  adds only documents under `openspec/changes/format-arithmetic/`). The checkout at
  `/Users/joelleibow/Projects/pi-jefferson` was never written to: after the spike `git status --short` there
  still shows only the pre-existing untracked change directory.
- **The copy**: `mktemp -d` → `/tmp/fa-spike.EObaDM/pi-jefferson`, made with
  `rsync -a --exclude node_modules --exclude .git`, then `pnpm install` inside it (125 packages from the
  shared store). Nothing links to the original checkout's `node_modules`.
- **No model call** was needed: every check is offline arithmetic, parsing and rendering through the code
  already in the tree.
- **Red and green**: the tests were written first, against the APIs the tree already exports (no new import
  appears in any red run, so every red fails at its own assertion, not at a missing symbol). The three files
  the design says change were kept beside the copy: `base-on.sh` put the base `format.ts`,
  `instrument-binding.ts` and `reference-modifiers.ts` back to record red, and `impl-on.sh` restored the
  implementation for green. The implementation lived only in the copy and the copy is removed, as the spike
  rules require; the repository-relative paths below are the ones an Implement run would change.
- **Node**: `v26.13.1` unless a row says otherwise; `fnm exec --using=22.22.0` and `--using=26.13.1` ran the
  ICU-sensitive files on both, as CI does.
- **Commands run, at the end**: `pnpm typecheck` → exit 0; `node --test` → exit 0, `ℹ tests 1308`,
  `ℹ pass 1308`, `ℹ fail 0`; `openspec validate format-arithmetic --strict` → `Change 'format-arithmetic' is valid`.

## What was built

The smallest change the design's Module & File Placement asks for, and no fourth file:

- `extensions/jefferson/format.ts` (+308 lines): `Calculation` (`tokens`, `key`, `written`), the tokeniser
  and the three-pass refusal order (`readCalculation`), the one evaluator (`calculatedNumber`, exported for
  the binding's slot), `calc` and `bar` segment kinds that carry a `Calculation` in place of a name, operand
  names joined into `names`, `inspectFormats` comparing identity keys, `providerNameFault` walking operands,
  the blanking loop and the bar blanking judged by "no operand's text is unknown", the plain-format refusal,
  and `resolvePlain`'s totality branch.
- `extensions/jefferson/components/instruments/instrument-binding.ts` (+12 lines): the slot calls
  `calculatedNumber` once per sample and reads no text, and `percentDrawn` still turns its answer into the one
  number the state and the track take.
- `extensions/jefferson/reference-modifiers.ts` (+30 lines): `Calculations` as the sixth group in `teal`, one
  line, `$calc(cost * 100)`, meaning "The session's cost in cents."
- Tests: `tests/format.test.ts` (+235), `tests/instrument.test.ts` (+83), `tests/configuration.test.ts` (+100),
  `tests/registration.test.ts` (+53), `tests/reference-content.test.ts` (+44), `tests/number-format.test.ts`
  (+17), and the two expectation edits `tests/jefferson.test.ts` (+2) and the pins the design names.
- **Untouched, as the design says**: `configuration.ts`, `registration-listener.ts`, `thresholds.ts`,
  `components/visuals/bar.ts`, `number-format.ts`, `components/reference/reference-sections.ts` and
  `reference-content.ts`. All of them kept working through the gates they already read, which is the evidence
  that the design's "Deliberately unchanged" list is right.

## Claims the design asked to be checked, which held

- **`configuration.ts`, `registration-listener.ts`, `thresholds.ts`, `bar.ts` and `number-format.ts` needed no
  edit.** Every gate the design lists (the namespace gate, `pending`, the bar-and-thresholds gate, the flag
  gate, the composed gate, `boundNames`, `namespaces`) reads the parse's `names`, `bar`, `pending` or
  `inspectFormats`'s answer, and operand names in `names` reach all of them; the listener's foreign-namespace
  check reads the same list (A30). The spike changed none of them and the suite stayed green.
- **A60's file list and the leaf rule needed nothing.** The arithmetic is in `format.ts`, which A60 does not
  cover, and no import was added to any leaf.
- **`tests/reference-view.test.ts`'s walk count needed no edit.** The pin recomputes from the drawn body rather
  than counting a constant, so the sixth group left it green — which is what Trap-13 asked for.
- **`reference-sections.ts`'s `MODIFIERS_COLUMNS` and `bodyFloor` needed no change.** `bodyFloor` is a floor, so
  the two more lines fit; the `write` column keeps the 20 columns `$bar(contextPercent)` already sets (A33
  measures the new line at 17).
- **The `$bar(1.5)` exception is real and harmless here.** With a provider naming extension `1` and variable
  `5`, the argument is still read as the number 1.5 (A12); no shipped file, test, doc or archived example
  writes `$bar(` before a digit.

## The checks, one by one

Each label is one `test(...)` in the file its row names; the row's command runs that whole file, so a row's
green summary is its file's. Reds below are the base tree's.

### The calculation language (`tests/format.test.ts`)

- **A1** Operators bind as the grammar says and each level reads left to right: `2 + 3 * 4` is `14`,
  `10 - 3 - 2` is `5`, `8 / 4 / 2` is `1`, and `$calc(2+2)`, `$calc( 2 + 2 )` and the non-breaking-space
  spelling all render `4`.
- **A2** The unmodified result is the number formatter's empty spec, and the strings are ICU's:
  `3.33`, `0.3`, `1234567.89`, `0`, `-2`, `1000000000000000000000`, and `3,33` in `de-DE`. This is the one
  check that is ICU-sensitive; A36 runs it on both Node versions.
- **A3** Operands read their numeric readings — `contextTokens`/`contextWindow` give `43.2` — and a
  one-operand and a literals-only calculation both render.
- **A4** A known text with no number renders `?`, an unknown operand's text blanks the instrument with its
  label, and a null estimate renders `Context: ?` without blanking.
- **A5** `$calc(2 + 2))` renders `4)`: a parenthesis after the closed piece is text.
- **A6** Modifiers after `)` apply as after a variable: `|percent` writes `43.2%`, `|accent|bold` styles, and a
  variable's form name after `)` is refused by the existing sentence.
- **A7** 27 malformed shapes each carry the design's sentence, from the empty piece to `U+1F600`, plus the bare
  `$calc`, the too-large literal, and two `$timed(...)` pins that must keep their refusal.
- **A8** A bar draws a calculation: 43.2% of 20 columns is 8 filled, `$bar(50)` is 10, a count draws full,
  `0 - contextTokens` draws empty, and `contextWindow - contextTokens` clamps to full.
- **A9** A calculated bar blanks on an unknown operand's text, label included; a composed operand with no kind
  text blanks it too.
- **A10** Whitespace makes no second bar, `100 * a / b` does, and `100` against `100.0` is two bars.
- **A11** A second bar in one format is refused as `format draws a second bar: "$bar(cost * 100)"`.
- **A12** The argument is read as a number before it is read as a name: with a provider naming extension `1`
  variable `5` whose number is 50, `$bar(1.5)` still draws 1.5% and not 50%.
- **A13** A modifier on a calculation's bar quotes the piece as written, and the lone-name sentence is unchanged.
- **A14** A bar's argument takes the one grammar; a shape fault takes the bar's sentence (now hinting
  `$bar(name) or $bar(calculation)`), while a literal's fault keeps its own (`divides by zero`) and a provider's
  name defers to the check that knows the registration.
- **A15** The inspector gathers operand names, reports the bar as one `Calculation`, and finds the composed
  operand.
- **A16** `providerNameFault` reads the operands of `$calc(...)` and of `$bar(...)` and names the one the
  provider does not provide.
- **A17** A plain format refuses `$calc(1 + 1)` naming the kind, and a bare `$calc` stays a value name.

### The bar's slot and the states (`tests/instrument.test.ts`)

- **A18** A calculated bar whose operand the registry does not know at that render renders nothing, throws
  nothing, and still takes the row's spare columns.
- **A19** A threshold is chosen by the number a calculated bar draws: 75 takes the threshold at 70 (whose state
  renders `hot`), 50 takes the top level's 50% track.
- **A20** One read per sample, operands included: two renders of one sample draw one number and the operand's
  `number` ran once.
- **A21** An unknown operand blanks only the state in force that draws the bar; a state at 0 that names neither
  renders its own text.

### The configuration gates (`tests/configuration.test.ts`)

- **A22** An operand's namespace holds the instrument while the provider is pending, and it renders `8.2` after
  the registration.
- **A23** A calculated bar is a bar: `thresholds` and `fill` load on `$bar(50 + 50)`, and 100 takes the
  threshold at 90, whose fill colours the full track.
- **A24** An operand naming `notice` makes `formats` usable, opens the notice subscriptions, draws an empty
  `dim` track while a notice shows and nothing while none does.
- **A25** A Boolean operand names the flag (`active` loads and `busy` renders), and two flag operands are
  refused with `names two flags: $taiknr.b`.
- **A26** An operand the provider does not provide refuses that instrument alone, one warning naming
  `$taiknr.nosuch`, and the rest of the document renders.
- **A27** A calculation in a notice kind's text is refused naming the kind.
- **A28** The second-bar guard's full message a document surfaces is now `draws a second bar` (the design's
  Expected-test-edits row for `tests/configuration.test.ts:1182`).

### The provider boundary (`tests/registration.test.ts`)

- **A29** A provider's `defaultFormat` of `$taiknr.saved $calc(1 + 1)` registers and renders `12 2` — it does
  not reach `splitVariableKey(undefined)`.
- **A30** A default naming another namespace's operand is refused by the foreign-namespace check, which now
  reads the operand.
- **A31** A numeric reading that throws under a calculated bar draws 0, keeps the text, and reports one fault.
- **A32** `A6`'s throwing-bar row now expects the text and the empty track instead of a blank instrument
  (ruling 2's authorising edit).

### The overlay (`tests/reference-content.test.ts`)

- **A33** `Calculations` draws one line, `$calc(cost * 100)`, whose live column is the session's cents (0.5
  dollars → `50`), meaning "The session's cost in cents.", last, in `teal`, 17 columns against the 20 the
  `write` column already needs, and the written text parses.
- **A34** With no live sample or an unknown operand the live column is empty, the written text and meaning
  draw, and nothing throws.
- **A35** The three five-group pins become six, with `Calculations` last in `teal`.

Two checks are **pins**, already green on the base tree, so they are not rows:

- `tests/number-format.test.ts` `FA-NF1` — the empty spec's strings (`3.33`, `0.3`, `1234567.89`, `0`, `-2`,
  `1000000000000000000000`, `3,33` in `de-DE`), green at base and after on both Node versions. The design's
  Trap-9 calls it a pin beside the existing ones; that is what it is.
- `tests/instrument.test.ts` `FA-I4` — a provider's number beside an unknown text still chooses the state at
  90, green at base and after: the bar's state choice reads the number alone today, and the change leaves it
  so.

## Check Inventory

| Label | Test path | Command | Red | Green |
| --- | --- | --- | --- | --- |
| A1 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A1` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ tests 197 / ℹ pass 197 / ℹ fail 0` |
| A2 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A2` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A3 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A3` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A4 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A4` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A5 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A5` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A6 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A6` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A7 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-A7` — `exit 1` — `AssertionError: $calc()` (actual `names a variable Jefferson does not provide: "$calc"`) | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A8 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B1` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(contextTokens / contextWindow * 100)"; a bar is written $bar(name)` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A9 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B2` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(thinking / 2)"; a bar is written $bar(name)` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A10 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B3` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(contextTokens/contextWindow*100)"; a bar is written $bar(name)` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A11 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B4` — `exit 1` — `AssertionError: actual: Error: format writes a bar it cannot read: "$bar(cost * 100)"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A12 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B5` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(12.34 + 1)"; a bar is written $bar(name)` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A13 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B6` — `exit 1` — `AssertionError: actual: Error: format writes a bar it cannot read: "$bar(contextTokens / contextWindow * 100)"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A14 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B7` — `exit 1` — `AssertionError: actual: Error: format writes a bar it cannot read: "$bar(contextTokens +)"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A15 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B8` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A16 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-B9` — `exit 1` — `Error: format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A17 | `tests/format.test.ts` | `node --test tests/format.test.ts` | `FA-P1` — `exit 1` — `AssertionError: actual: Error: formats.miss names a value its composed variable does not carry: "$calc"` | `exit 0` — `ℹ pass 197 / ℹ fail 0` |
| A18 | `tests/instrument.test.ts` | `node --test tests/instrument.test.ts` | `FA-I1` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(taiknr.saved * 2)"; a bar is written $bar(name)` | `exit 0` — `ℹ tests 61 / ℹ pass 61 / ℹ fail 0` |
| A19 | `tests/instrument.test.ts` | `node --test tests/instrument.test.ts` | `FA-I2` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(contextTokens / contextWindow * 100)"` | `exit 0` — `ℹ pass 61 / ℹ fail 0` |
| A20 | `tests/instrument.test.ts` | `node --test tests/instrument.test.ts` | `FA-I3` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(counted / 2)"` | `exit 0` — `ℹ pass 61 / ℹ fail 0` |
| A21 | `tests/instrument.test.ts` | `node --test tests/instrument.test.ts` | `FA-I5` — `exit 1` — `Error: format writes a bar it cannot read: "$bar(thinking / 2)"` | `exit 0` — `ℹ pass 61 / ℹ fail 0` |
| A22 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C1` — `exit 1` — `AssertionError: an accepted document says nothing at the read` (the document was rejected: `names a variable Jefferson does not provide: "$calc"`) | `exit 0` — `ℹ tests 304 / ℹ pass 304 / ℹ fail 0` |
| A23 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C2` — `exit 1` — `AssertionError: a calculated bar accepts thresholds and fill` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A24 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C3` — `exit 1` — `AssertionError: a composed operand sets what the composed gate reads` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A25 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C4` — `exit 1` — `AssertionError: a Boolean operand names the flag` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A26 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C5` — `exit 1` — `AssertionError: actual: … was rejected ("llm"'s format names a variable Jefferson does not provide: "$calc")` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A27 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `FA-C6` — `exit 1` — `AssertionError: The input did not match the regular expression /formats\.miss puts a calculation in a plain format: "\$calc\(1 \+ 1\)"/` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A28 | `tests/configuration.test.ts` | `node --test tests/configuration.test.ts` | `the document surfaces the second-bar guard's full message` — `exit 1` — `actual: … '"context"'s format names a second width-taking variable: "$bar(contextTokens)"'` | `exit 0` — `ℹ pass 304 / ℹ fail 0` |
| A29 | `tests/registration.test.ts` | `node --test tests/registration.test.ts` | `FA-R1` — `exit 1` — `AssertionError: actual: 'Lorem ipsum …' expected: /^12 2$/` (the default was refused) | `exit 0` — `ℹ tests 215 / ℹ pass 215 / ℹ fail 0` |
| A30 | `tests/registration.test.ts` | `node --test tests/registration.test.ts` | `FA-R2` — `exit 1` — `actual: … default format names a variable Jefferson does not provide: "$calc"` | `exit 0` — `ℹ pass 215 / ℹ fail 0` |
| A31 | `tests/registration.test.ts` | `node --test tests/registration.test.ts` | `FA-R3` — `exit 1` — `AssertionError: the track draws empty and the text stays` (actual `Lorem ipsum …`) | `exit 0` — `ℹ pass 215 / ℹ fail 0` |
| A32 | `tests/registration.test.ts` | `node --test tests/registration.test.ts` | `A6 every provided member fault part is exact` — `exit 1` — `AssertionError: a bar that throws` — `actual: 'Model: anthropic/claude-opus-4'`, `expected: /Model: anthropic\/claude-opus-4 ?x ░+$/` | `exit 0` — `ℹ pass 215 / ℹ fail 0` |
| A33 | `tests/reference-content.test.ts` | `node --test tests/reference-content.test.ts` | `FA-OV1` — `exit 1` — `AssertionError: no line named $calc(cost * 100)` | `exit 0` — `ℹ tests 72 / ℹ pass 72 / ℹ fail 0` |
| A34 | `tests/reference-content.test.ts` | `node --test tests/reference-content.test.ts` | `FA-OV2` — `exit 1` — `AssertionError: no line named $calc(cost * 100)` | `exit 0` — `ℹ pass 72 / ℹ fail 0` |
| A35 | `tests/reference-content.test.ts` | `node --test tests/reference-content.test.ts` | `redgreen M5`, `redgreen M9`, `redgreen look-mods-roles` — `exit 1` — `actual: ['String','Text attributes','Number','Colours','Visuals']`, `expected: [ … , 'Calculations']` | `exit 0` — `ℹ pass 72 / ℹ fail 0` |
| A36 | `tests/format.test.ts` | `fnm exec --using=22.22.0 node --test tests/format.test.ts tests/number-format.test.ts` | `the same ICU run on both Node versions` — `exit 1` — Node 22 on `tests/format.test.ts` alone: `# tests 197 / # pass 172 / # fail 25` (the 17 new checks plus the 8 expected-test edits) | `exit 0` — Node 22.22.0: `# tests 216 / # pass 216 / # fail 0`; the same command on Node 26.13.1: `ℹ tests 216 / ℹ pass 216 / ℹ fail 0` |


## Gaps

Each is a place the design, the specs or the plan did not survive contact with the code. None changes a
behaviour the delta specs state.

- **G1. The export pin in `tests/jefferson.test.ts` must change, and the Expected-test-edits table does not
  name it.** O1 has the binding's slot call "one evaluator in `format.ts`", which means the evaluator is
  exported; `tests/jefferson.test.ts` pins every shipped file's exported keys
  (`format.ts`'s list at `:822`), and it fails on the base as soon as the implementation lands:
  `AssertionError: ../extensions/jefferson/format.ts — actual: ['calculatedNumber', 'collapse', …]`. Module &
  File Placement does list `tests/jefferson.test.ts` under Modify, while Expected-test-edits says "Nobody may
  edit an expectation this table does not name". The spike added `calculatedNumber` to the list; the design
  needs the two statements reconciled and the row named.
- **G2. The backslash refusal's wording cannot be pinned as the refusal table writes it.** The table writes
  `format writes a backslash inside a calculation: "$calc(a\b)"`; the codebase's one quote rule is
  `JSON.stringify`, which writes a backslash escaped, so the message is
  `format writes a backslash inside a calculation: "$calc(a\\b)"` (two backslash characters). A test pinning the
  table's literal text would need a second quoting mechanism, which the design rules out by saying one reason
  earns one sentence quoting the piece as written. The spike pinned the escaped form; the row should say the
  quote is JSON-escaped, or the table's text is what a future reader will get wrong.
- **G3. `$bar (contextPercent)`'s quote widens, and the Expected-test-edits row does not say so.** The table
  says a bar's bare sentence now quotes "the piece as written instead of a reconstructed one", which changes
  the space-before shape's message from `"$bar"` to `"$bar (contextPercent)"`. The row for
  `tests/format.test.ts:1216-1221` says only that the test "splits by Trap 4 and S17"; the refused half's
  message is a second, unmentioned edit (and S17's "names the instrument and what it wrote" is what forces
  it). The spike made the split with the widened quote.
- **G4. A name more than one namespace deep has to be deferred past the shape pass, and the order the table
  gives is unpinned for a piece with two faults of different passes.** `1.5.3` is tokenised as the literal
  `1.5` and a trailing deeper dot, so the fault cannot be raised where it is found without breaking the
  design's "characters and tokens before names" order; the spike records the fault and raises it in the
  name pass, which is what makes `$calc(1.5.3 + 1)` name `$1.5.3` as the table says. The consequence the
  design does not pin: `$calc(1.5.3 ^ 2)` reports the `^` (pass 2) rather than the deeper name (pass 3). No
  spec scenario writes such a piece.
- **G5. "The slot's number is now always a number" holds only where a bar can draw.** The design's O1 says the
  slot's `number` is always a number and `number: reading === undefined ? undefined : number` has no work
  left. It has none in the bar case, and the spike deleted it there, but the slot also serves the
  `readsBar === false` case, where no format any flag picks draws a bar and nothing reads the number; that
  branch still hands `undefined`, as it did. The sentence should say "wherever the instrument draws a bar".
