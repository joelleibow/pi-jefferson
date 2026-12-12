# Tasks

Every automated check below cites Derek's `redgreen-derek.md` Check Inventory label as `RG:A1`. Each of
that inventory's 36 rows was red on the base commit `ce629d8` with a nonzero exit and green on the
design's implementation with `exit 0`, in a throwaway copy, and each row's command runs its whole test
file. The red/green evidence is the inventory's; this plan does not re-derive it, because the change is
one parse and several checks share one implementation. Where a check below asserts more than its
inventory row describes, that assertion was derived from the design and the code and was not run in
Derek's spike: its red is the row's recorded failure, and its green is first measured at Implement.

Every decimal string a check below pins is rendered in `en-US` unless the check names another locale:
through `rendered()`'s `locale` option in `tests/format.test.ts`, `instrumentBindings`'s fifth argument in
`tests/instrument.test.ts`, and the document's top-level `"locale": "en-US"` in
`tests/configuration.test.ts` and `tests/registration.test.ts` (design, Trap-9).

Groups 1, 2 and 6 change the shipped source. Groups 3, 4 and 5 write the proofs for readers the design
leaves unchanged — `configuration.ts`, `registration-listener.ts`, `thresholds.ts`,
`components/visuals/bar.ts` and `number-format.ts` — so a failure there is a defect in what groups 1 and
2 changed (`format.ts`'s parse and evaluator, or `instrument-binding.ts`'s slot and number adapter), not
in the reader. Every group ends with `pnpm typecheck` and `pnpm test` green.

Nothing here is Markdown documentation. The ADR the design records (*A format calculates*),
`docs/formats.md`, `docs/configuration.md`, `docs/extension-authors.md`, `README.md` and
`ARCHITECTURE.md` belong to Doug's docs pass after the implementation gate, and no task bumps a version,
opens a release or edits `.github/workflows/` (R5).

`tests/reference-view.test.ts` is deliberately absent from the table below, because the change edits nothing
there (design, Module & File Placement, "Deliberately unchanged", gives the reason); 6.1 proves the
builder's entries, and the view's generic handling is proven by its existing tests (Trap-13).

## File Boundary

| Action | Path | Purpose |
| --- | --- | --- |
| Modify | `extensions/jefferson/format.ts` | The calculation's tokeniser, grammar and `Calculation`; the one evaluator; every refusal sentence; the blanking loop; the inspector's names and the bar's identity; the plain-format bounds |
| Modify | `extensions/jefferson/components/instruments/instrument-binding.ts` | The once-per-sample slot: one number from the evaluator feeding the state choice and the drawing, with a throw counting as no number |
| Modify | `extensions/jefferson/reference-modifiers.ts` | `Calculations` as Modifiers' sixth group, in `teal`, with one live example |
| Modify | `tests/format.test.ts` | The language's checks and the bar's checks, and every expectation this change edits under ruling 1, Trap 4, S17 and O6 |
| Modify | `tests/instrument.test.ts` | The states: the number a calculated bar draws, one read per sample, an unknown operand judged per state |
| Modify | `tests/configuration.test.ts` | The gates that read operand names, `thresholds`, `active` and `formats`, and the second-bar message |
| Modify | `tests/registration.test.ts` | A provider default's calculation, a foreign namespace, and a numeric reading that throws |
| Modify | `tests/number-format.test.ts` | The empty spec's strings, pinned beside the formatter's existing pins |
| Modify | `tests/reference-content.test.ts` | The `Calculations` line's live, empty and parsed cases, and the five-group pins |
| Modify | `tests/jefferson.test.ts` | `format.ts`'s exported keys gain `calculatedNumber` (G1), and the Modifiers heading order becomes six |

## Scenario proofs

A scenario the deltas carry with its behaviour and wording unchanged — under a MODIFIED block, or
under an ADDED requirement that replaces a REMOVED one — is proven by the test that proves it today,
which 7.1 reruns: removing a requirement from a spec removes no test from the suite. Every scenario the
deltas add or reword has a row below, even where only its wording moved.

| Spec | Scenario | Task | Test |
| --- | --- | --- | --- |
| statusline | A bar of a calculation | 2.1 | FA-B1 (`RG:A8`) |
| statusline | A bar of a number literal | 2.1 | FA-B1 (`RG:A8`) |
| statusline | A bar of a decimal that also names a variable | 2.1 | FA-B5 (`RG:A12`) |
| statusline | A bare bar | 2.3 | S4a (`tests/format.test.ts:1201-1204`), whose hint pin at `:1203` changes under O6 |
| statusline | Whitespace inside the parentheses | 2.1 | FA-B3 (`RG:A10`) and the `:1216-1221` split |
| statusline | A space before the opening parenthesis | 2.3 | FA-B7 (`RG:A14`) and the refused half of `:1216-1221` |
| statusline | A malformed calculation inside the bar | 2.3 | FA-B7 (`RG:A14`) |
| statusline | Operator precedence and left associativity | 1.2 | FA-A1 (`RG:A1`) |
| statusline | Whitespace between tokens is free | 1.2 | FA-A1 (`RG:A1`) |
| statusline | A calculation made only of literals | 1.2 | FA-A3 (`RG:A3`) |
| statusline | A calculation of one operand | 1.2 | FA-A3 (`RG:A3`) |
| statusline | A decimal literal | 1.2 | FA-A1 (`RG:A1`) |
| statusline | A digit-led token that is no number | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A digit-led name that pends | 1.1 | FA-A7 (`RG:A7`) and FA-C1 (`RG:A22`) |
| statusline | A name more than one namespace deep | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A decimal mark with no digit beside it | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A provider variable of all digits | 1.2 and 2.1 | FA-A1 (`RG:A1`) and FA-B5 (`RG:A12`) |
| statusline | Unsupported operators and malformed shapes | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A calculation with no closing parenthesis | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A bare calculation | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A zero divisor written as a number | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A literal too large to calculate with | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A parenthesis after the piece | 1.2 | FA-A5 (`RG:A5`) |
| statusline | Calculating with Jefferson variables | 1.2 | FA-A3 (`RG:A3`) |
| statusline | Calculating with a provider variable | 4.1 | FA-C1 (`RG:A22`) |
| statusline | An operand whose variable carries no number | 1.2 | FA-A4 (`RG:A4`) |
| statusline | A Boolean operand | 1.2 | FA-A4 (`RG:A4`) |
| statusline | Form, modifier, or unknown variable inside a calculation | 1.1 | FA-A7 (`RG:A7`) |
| statusline | A Boolean operand beside a state format | 4.1 | FA-C4 (`RG:A25`) |
| statusline | Two flags in one calculation | 4.1 | FA-C4 (`RG:A25`) |
| statusline | A composed operand | 4.1 | FA-C3 (`RG:A24`) |
| statusline | An operand the provider does not provide | 4.1 | FA-C5 (`RG:A26`) |
| statusline | A provider default naming another namespace | 5.1 | FA-R2 (`RG:A30`) |
| statusline | Repeating decimals, binary floats, and ungrouped totals | 1.2 | FA-A2 (`RG:A2`) |
| statusline | Active locale override | 1.2 | FA-A2 (`RG:A2`) |
| statusline | Small negative rounding to zero | 1.2 | FA-A2 (`RG:A2`) |
| statusline | A negative result | 1.2 | FA-A2 (`RG:A2`) |
| statusline | A very large finite result | 1.2 | FA-A2 (`RG:A2`) |
| statusline | Division by zero in text and in a bar | 1.3, 2.1 and 3.1 | FA-A6 (`RG:A6`), FA-B1 (`RG:A8`) and FA-I2 (`RG:A19`) |
| statusline | A zero divided by zero at runtime | 1.2 | FA-A4 (`RG:A4`) |
| statusline | Overflow to non-finite | 1.2 | FA-A4 (`RG:A4`) |
| statusline | Missing numeric reading on an operand | 1.2 | FA-A4 (`RG:A4`) |
| statusline | A reading that throws | 5.2 | FA-R3 (`RG:A31`) |
| statusline | Formatting a calculated percentage | 1.3 | FA-A6 (`RG:A6`) |
| statusline | Styling and mutating a calculated value | 1.3 | FA-A6 (`RG:A6`) |
| statusline | A variable form after a calculation is rejected | 1.3 | FA-A6 (`RG:A6`) |
| statusline | Calculations in thresholds, active, inactive, and provider defaults | 3.1, 4.1 and 5.1 | FA-I2 (`RG:A19`), FA-C4 (`RG:A25`) and FA-R1 (`RG:A29`) |
| statusline | A calculation in a notice kind's plain text | 4.2 | FA-C6 (`RG:A27`) |
| statusline | A bare calc in a notice kind's plain text | 4.2 | FA-C6 (`RG:A27`) |
| statusline | Operator characters outside a calculation | 1.1 | the operator-text pin, green at the base |
| statusline | A modifier on the width-taking variable | 2.1 | FA-B6 (`RG:A13`) |
| statusline | A threshold on a calculated bar | 3.1 | FA-I2 (`RG:A19`) |
| statusline | A provider number beside an unknown text | 2.1 | the FA-I4 pin, green at the base |
| statusline | A calculated bar's operands | 3.2 | FA-I3 (`RG:A20`) |
| statusline | A calculated bar naming a composed variable | 4.1 | FA-C3 (`RG:A24`) |
| statusline | A calculated number above 100 | 2.1 | FA-B1 (`RG:A8`) |
| statusline | A calculated number below 0 | 2.1 | FA-B1 (`RG:A8`) |
| statusline | A reading that throws in a calculated bar | 5.2 | FA-R3 (`RG:A31`) |
| statusline | A calculation with an unknown operand in a bar | 2.1 | FA-B2 (`RG:A9`) |
| statusline | Thresholds watch a calculated bar | 3.1 | FA-I2 (`RG:A19`) |
| statusline | One calculation spaced two ways | 2.1 | FA-B3 (`RG:A10`) |
| statusline | Two calculations that differ | 2.1 and 2.2 | FA-B3 (`RG:A10`) and FA-B4 (`RG:A11`) |
| statusline | A calculation with an unknown operand | 1.2 | FA-A4 (`RG:A4`) |
| statusline | A calculation whose operand has known text and no number | 1.2 | FA-A4 (`RG:A4`) |
| statusline | A flag written as an operand | 1.2 and 2.1 | FA-A4 (`RG:A4`) and FA-B1 (`RG:A8`) |
| statusline | A bar of a flag (A Boolean is not a number) | 2.1 | B17 (`tests/format.test.ts:1538-1543`) and FA-B1 (`RG:A8`) |
| instrument-registration | A default format naming a calculation | 5.1 | FA-R1 (`RG:A29`) |
| instrument-registration | A numeric reading that throws under a drawn bar | 5.2 | FA-R3 (`RG:A31`) and the A6 row edited in 2.1 (`RG:A32`) |
| instrument-registration | A returned non-number | 7.1 | the A6 row "a bar that returns a boolean" (`tests/registration.test.ts:1702`), unchanged |
| reference-overlay | Variables group colours | 7.1 | `redgreen look-vars-body` (`tests/reference-content.test.ts:1701`), unchanged |
| reference-overlay | Modifiers group colours | 6.1 | the heading pins (`RG:A35`) |
| reference-overlay | Copying the calculation example | 6.1 | FA-OV1 (`RG:A33`) and `redgreen M18` |
| reference-overlay | No live sample | 6.1 | FA-OV2 (`RG:A34`) |
| reference-overlay | Six groups in order | 6.1 | `RG:A35` and redgreen M22's heading pin (`tests/jefferson.test.ts:1831-1833`), which presses m on the real overlay |
| reference-overlay | Headings are skipped | 6.1 | `RG:A35`'s heading pins and `redgreen M2` |
| reference-overlay | A live calculation example | 6.1 | FA-OV1 (`RG:A33`) |
| reference-overlay | The example parses | 6.1 | FA-OV1 (`RG:A33`) |
| reference-overlay | No live sample or unknown operands | 6.1 | FA-OV2 (`RG:A34`) |

## 1. The calculation language in `format.ts`

- [x] 1.1 The tokeniser, the grammar and the refusal order. Write the refusal checks in
  `tests/format.test.ts` first (`FA-A7`): every malformed shape in the design's refusal table carries its
  own sentence — the empty piece, the space before `(`, `^` and `%`, a parenthesis inside, a minus with
  nothing before it, a leading operator, a trailing operator, two operators in a row, two operands with
  no operator, `,`, `$`, `\`, `|`, a decimal mark with no digit beside it, a dot no name takes, a
  character a calculation does not read named by its code point (U+00D7, U+200B, U+1F600), an unclosed
  piece, a divisor written `0`, `0.0` or `00`, and a literal whose value is not finite — plus the bare
  `$calc`, which keeps today's unknown-name sentence, and the regression pins that
  `$timed(contextTokens + 1, 5)` and `$timed($calc(2 + 2), 5)` keep today's refusal. The name-fault rows
  of that table are pinned here too: `$calc(nosuch + 1)` throws `format names a variable Jefferson does
  not provide: "$nosuch"`, and `$calc(2x)`, `$calc(1e3)` and `$calc(0x10)` throw it for `"$2x"`,
  `"$1e3"` and `"$0x10"`; `$calc(1.5.3 + 1)` throws `format names a variable more than one namespace
  deep: "$1.5.3"`; and the six examples in the design's "Which sentence a piece gets" each carry the
  sentence their refusal-table row gives. `providerNameFault([parseFormat(unknown, "$calc(taiknr.spent +
  1)", fgCheck)], unknown, ["taiknr"])` returns `names $taiknr.spent, which taiknr does not provide`, with
  `unknown = answering({})` as at `tests/format.test.ts:1271`; that assertion opens `FA-B9` (`RG:A16`),
  the check for the `calc` half of `providerNameFault`, which lands in this task; 2.1 adds the bar half
  to the same test. In `FA-A7`, `parseFormat(set, "$calc(1.5x)", fgCheck)` does not throw, and its
  `names` and `pending` are `["1.5x"]` and `["1"]`, which is what `parseFormat(set, "$1.5x", fgCheck)`
  answers, so a tokeniser that reads a leading digit as a number fails both. The base commit fails them with `format names a variable
  Jefferson does not provide: "$calc"` (`RG:A7`). Then add to `format.ts` the tokeniser over `NAME`
  (`:206`) and the four operators, the types in the design's "The parse's shape", the `calc` segment
  kind, and `readCalculation` in three passes — extent, then characters and tokens left to right, then
  names and literals — one reason to one sentence, every quote written as `JSON.stringify` writes it.
  After the piece's `)`, `afterName = true`, as after every `$` piece (`format.ts:366`, `:386`, `:392`),
  so a chain written after `)` attaches to the `calc` segment. Each operand name goes through
  `readName` (`format.ts:318-329`), so a Jefferson name nothing answers is refused and a provider's
  pending namespace joins `Parsed.pending` through `answerOf`, and through
  `note` (`:304-306`), so it joins `Parsed.names` — exactly as `$name` does at `:388-390`. The `calc`
  half of `providerNameFault` (`format.ts:868-890`) lands here too: its new `calc` branch walks a `calc`
  segment's operand names, and the bar's `name` read stays as it is until 2.1 rewrites it (`:874-880`), so
  the pin at `tests/format.test.ts:1275-1276` stays green through this task. No entry point, adapter,
  setting or log field is added: a refusal reaches the document's channel, or that instrument alone for a provider's
  declaration (`configuration.ts:549-550`). Beside the literal-text tests, a pin that is green at the
  base guards the tokeniser's reach, through that file's `rendered()` and `seed`: `$contextPercent/$contextWindow`
  renders `43.2%/200k`, `$contextTokens / $contextWindow * 100` renders `86.4k / 200k * 100`, and
  `$cost-$cost` renders `$0.000-$0.000`, so a tokeniser run over the whole format rather than only
  inside `$calc(` or `$bar(` turns it red. Boundary cases: the shapes listed above, plus a divisor written
  as a fraction too small for a double, such as `$calc(1 / 0.` followed by 400 zeros and `1)`. `Number`
  reads it as 0, so it takes the zero-divisor sentence. Verified by `node --test tests/format.test.ts`
  green.

- [x] 1.2 The evaluator, its three answers, and the unmodified result. Write `FA-A1` to `FA-A5` first
  (`RG:A1`, `RG:A2`, `RG:A3`, `RG:A4`, `RG:A5`): `2 + 3 * 4` is `14`, `10 - 3 - 2` is `5`, and
  `8 / 4 / 2` is `1`; `$calc(2+2)`, `$calc( 2 + 2 )` and the non-breaking-space spelling all render
  `4`; one operand is a calculation
  (`$calc(5)`, `$calc(contextTokens)`); `$calc(2 + 2))` renders `4)`, because a piece ends at its first
  `)`; `contextTokens` over `contextWindow` renders `43.2`; a calculation of literals needs no variable;
  a known text with no number renders `?`; an unknown operand blanks the instrument with its label; and
  a null estimate renders `Context: ?` without blanking. In `FA-A1`, `$calc(1.5 * 2)` renders `3`,
  because `1.5` is a number and not a name, and with `lookupWith({}, { "12": { "34": { text: () => "50",
  number: () => 50 } } })`, `$calc(12.34 + 1)` renders `13.34` and not `51`. In `FA-A4`, with `label: ""`
  and this provider set, one constant in `tests/format.test.ts` that 1.3's FA-A6 reuses:
  `lookupWith({}, { taiknr: { saved: { text: () => "4.10", number: () => 4.1 }, zero: { text: () => "0", number: () => 0 }, big: { text: () => "1e308", number: () => 1e308 }, recallRunning: { text: () => "deciding", number: () => 1, isBoolean: () => true } } })`,
  each of these renders `?`: `$calc(taiknr.saved / taiknr.zero)`, `$calc(taiknr.zero / taiknr.zero)`,
  `$calc(taiknr.big * 10)` and `$calc(taiknr.recallRunning * 100)`. In the same test, `$calc(taiknr.saved
  * 2)`, parsed against this provider set and bound through `instrumentBindings` with `lookupWith()`, which
  answers `taiknr.saved` pending, renders nothing and throws nothing, as a lone `$taiknr.saved` does
  today. `FA-A2` pins the unmodified result: `$calc(10 / 3)` is `3.33`,
  `$calc(0.1 + 0.2)` is `0.3`, `$calc(1234567 + 0.891)` is `1234567.89`, `$calc(0 - 0.001)` is `0`,
  `$calc(1 - 3)` is `-2`, `$calc(1000000000000000000000 * 1)` is `1000000000000000000000`, and `de-DE`
  writes `3,33`. Then add `calculatedNumber(calculation, lookup, readings): number | undefined`, exported
  because the binding's slot calls it from another file (O1), reading each operand's number only through
  `numberOf` (`:663-670`) and never a text; `arrived` (`:724-730`), which writes the result through
  `number-format.ts`'s empty spec, or `?`; and the blanking loop (`:689-701`), which judges a `calc`
  segment by each operand's arrived text through `arrivedText` (`:682-686`), a `$timed` piece's name not
  among them (`:702-706`). Add `calculatedNumber` to the exported keys pinned at
  `tests/jefferson.test.ts:821-824`, in its sorted place; that edit is the design's Expected-test-edits
  row under O1, and the pin fails without it (G1). Pin `FA-NF1` here too: the same strings beside the
  formatter's existing pins in `tests/number-format.test.ts`, green at the base, so a guard against drift
  and not a red/green proof. Boundary cases: a `null` reading; a divisor that reads 0 at runtime.
  Verified by `node --test` on `tests/format.test.ts`,
  `tests/number-format.test.ts` and `tests/jefferson.test.ts` green.

- [x] 1.3 Modifiers after `)`. Write `FA-A6` first: `$calc(contextTokens / contextWindow * 100)|percent`
  renders `43.2%`; `$calc(2 + 2)|accent|bold` draws `4` in the theme's `accent` foreground and bold; a
  colour after `)` paints the published text; and a variable's form name after `)` is refused by the
  existing sentence, because no form belongs to a calculation (`RG:A6`). With FA-A4's provider set and
  `label: ""`, `$calc(taiknr.saved / taiknr.zero)|percent` and `$calc(model + 1)|percent` each render `?`,
  because a number modifier where the calculation has no number is ignored. Pin the `texts` row with each
  case rendered through `rendered()` with `label: ""` and `locale: "en-US"`: `$contextPercent $calc(2 + 2)`
  renders `43.2% 4`; `$calc(10 / 3)|percent` renders `3.33%`; and
  `rendered("context", "$calc(2 + 2)|upper $bar(contextPercent)", { width: 20, locale: "en-US" })`
  stripped equals `"4 " + "█".repeat(7) + "░".repeat(11)`, which is what `4 $bar(contextPercent)` renders
  at the base (measured on both Node versions), so the bar's width (`:785`) is shown reading the
  calculation's text. With `let calls = 0` and
  `lookupWith({}, { taiknr: { saved: { text: () => "4.10", number: () => { calls += 1; return 4.1; } } } })`
  serving `rendered()`, `$calc(taiknr.saved * 2)|percent` with `label: ""` and `locale: "en-US"` renders
  `8.2%`, and `calls` is 1 after that one render; a `texts` that evaluates again makes it 2. A `calc`
  segment's `texts` (`:747-752`) takes the chain's number spec when the calculation has a number, then
  each string mutation, attribute and foreground colour in order; each `calc` segment's number is computed
  once per resolve, before `arrived`, into one per-segment list that `arrived` writes through the empty
  spec or as `?`, and that `texts` writes through the chain's spec; neither calls `calculatedNumber` a
  second time. A calculation declares no colour, so the foreground lookup (`:798`) reads nothing from it.
  `formable` (`:404`) stays false for a `calc` subject, so a form's name after `)` reaches the existing
  refusal at `:438-440`, and a number name passes `numberRefusal` (`:449`) as on a variable. Boundary
  cases, each read as after a variable: `$calc(2 + 2)|` renders `4|`, as the `|` after `$contextPercent|`
  stays text; `$calc(2 + 2)|percent|currency` is refused with
  `format cannot apply |percent and |currency: a chain takes at most one style`; and `$calc(2 + 2)|nosuch`
  is refused with `format names neither a modifier Jefferson implements nor a foreground colour of the
  theme: "|nosuch"`. Verified by `node --test tests/format.test.ts` green.

- [x] 1.4 The plain-format refusal and the total switch. Write `FA-P1` first: a kind's text writing
  `$calc(1 + 1)` is refused naming the kind and quoting the piece, a bare `$calc` stays a value name
  there (`RG:A17`), and `parsePlain(["calc"], "miss", "$calc(1)")` throws `formats.miss puts a
  calculation in a plain format: "$calc(1)"`. It parses at the base, which is the proposal's fourth
  exception (ruling 12). Add the `$calc(` refusal to `parsePlain` (`:484-506`) beside the `$bar(` and
  `$timed(` refusals, and add `|| segment.kind === "calc"` to `resolvePlain`'s
  `if (segment.kind === "bar") return ""` at `:620`, because the next line reads `segment.name`, which a
  `calc` segment does not carry, and `pnpm typecheck` refuses it otherwise. Boundary cases: a set
  carrying no value named `calc`. Verified by `node --test
  tests/format.test.ts` green and `pnpm typecheck`.

- [x] 1.5 Close group 1. Run `pnpm typecheck`, then `pnpm test`; both exit 0, `tests/format.test.ts`,
  `tests/number-format.test.ts` and `tests/jefferson.test.ts` are green, and nothing outside the File
  Boundary changed (`RG:A1`, `RG:A2`, `RG:A3`, `RG:A4`, `RG:A5`, `RG:A6`, `RG:A7`, `RG:A17`).

## 2. `$bar(...)` takes the same calculation

- [x] 2.1 The bar's argument and every reader its new shape reaches. Write `FA-B1`, `FA-B2`, `FA-B3`,
  `FA-B5`, `FA-B6`, `FA-B8` and `FA-B9` first (`RG:A8`, `RG:A9`, `RG:A10`, `RG:A12`, `RG:A13`, `RG:A15`,
  `RG:A16`): 43.2% of 20 columns is 8 filled, `$bar(50)` is 10, a count draws full,
  `0 - contextTokens` draws empty, and `contextWindow - contextTokens` clamps to full;
  `$bar(taiknr.saved / taiknr.zero)` and `$bar(taiknr.recallRunning * 1)` each draw
  `theme.style("░".repeat(10), { dim: true })` at width 10, the empty track `tests/format.test.ts:270`
  pins; a calculated bar blanks on an unknown operand's text, label included, and a composed operand
  with no kind text blanks it too; whitespace makes no second bar, `100 * a / b` does, and `100` against
  `100.0` is two (`FA-B3` parses each spelling as its own format and asks `inspectFormats` over the
  pair, as the spec's top level and threshold do, because two bars in one format are refused whatever
  their arguments, which is FA-B4's in 2.2. `$bar(contextTokens/contextWindow*100)` beside
  `$bar( contextTokens / contextWindow * 100 )` answers no `refused`, and its `bar.key` is
  `contextTokens / contextWindow * 100`. `$bar(contextTokens / contextWindow * 100)` beside
  `$bar(100 * contextTokens / contextWindow)` answers
  `{ refused: "second-bar", second: "$bar(100 * contextTokens / contextWindow)" }`.
  `$bar(100)` beside `$bar(100.0)` answers `{ refused: "second-bar", second: "$bar(100.0)" }`.); a
  modifier on a calculation's bar quotes the piece as written and the lone-name sentence stays as it
  is; the inspector merges each parse's `names` into one list, reports the bar as
  one `Calculation` and finds the composed operand; and `providerNameFault` names the operand a provider
  does not provide. `FA-B8` asserts
  `inspectFormats([parseFormat(set, "$calc(notice + 1)", fgCheck)], set)` deep-equals
  `{ names: ["notice"], bar: undefined, composed: "notice" }`, as `tests/format.test.ts:1265-1267` asserts
  for `$notice`, and for `$bar(notice + 1)` the answer's `names` is `["notice"]` and its `composed` is
  `"notice"`. `FA-B9`, with `unknown = answering({})` (`:1271`), asserts
  `providerNameFault([parseFormat(unknown, F, fgCheck)], unknown, ["taiknr"])` returns
  `names $taiknr.nosuch, which taiknr does not provide` for F = `$bar(taiknr.nosuch / 2)` and for
  F = `$bar(2 + taiknr.nosuch)`; these join the `calc` assertion 1.1 opened FA-B9 with. `FA-B5` renders
  through `rendered("context", …, { width: 200, lookup })`, stripped, at 200 columns, because 1.5% of a
  narrower bar floors to the same empty track as no number (`components/visuals/bar.ts:35`). With
  `lookupWith({}, { "1": { "5": { text: () => "50", number: () => 50 } } })`, `$bar(1.5)` equals
  `"█".repeat(3) + "░".repeat(197)`, where reading `1.5` as the provider's variable draws 100 filled,
  as the base does. With FA-A1's
  `lookupWith({}, { "12": { "34": { text: () => "50", number: () => 50 } } })`, `$bar(12.34 + 1)`
  equals `"█".repeat(26) + "░".repeat(174)`, where 50 + 1 would draw 102. Write the `FA-I4` pin in
  `tests/instrument.test.ts` here too,
  before the slot changes; it is green at the base:
  `lookupWith({}, { taiknr: { pct: { text: () => undefined, number: () => 95 } } })` serves both the parse
  and `instrumentBindings`, the format is `$bar(taiknr.pct)` with `label: ""`, a threshold at 90 has the
  format `hot`, and at width 20 it renders `hot`; a slot or evaluator that answers no number when an
  operand's text is unknown turns it red (actual `''`, expected `hot`). Then edit the expectations this
  step flips, each named by the design's Expected-test-edits row:
  - `tests/format.test.ts:1538-1543` (B17): retitle it `B17 a bar of a Boolean draws an empty track`,
    give it the expected value `theme.style("░".repeat(10), { dim: true })` and the message
    `a Boolean is no number, so the track is empty`, because it now draws empty at 0 instead of the full
    track its number 100 drew (ruling 1).
  - `tests/registration.test.ts:1688-1690` (A6): a bar that throws keeps its text and label and draws an
    empty track (ruling 2, `RG:A32`). Its `drawn` becomes `/Model: anthropic\/claude-opus-4 ?x ░+$/`, the
    regexp of the row for a bar that returns text at `tests/registration.test.ts:1693`; its part,
    `taiknr's variable saved's number threw`, stays as it is.
  - `tests/format.test.ts:1231-1232`, where the bar's parse and the inspector's answer carry the
    `Calculation`: `:1231` becomes
    `assert.deepEqual(one.bar, { tokens: [{ kind: "name", name: "contextPercent" }], key: "contextPercent", written: "$bar(contextPercent)" });`
    and `:1232` becomes
    `assert.deepEqual(inspectFormats([one], set), { names: ["contextPercent"], bar: one.bar, composed: undefined });`.
    `:1267`'s `bar: undefined` stays as it is.
  - the `$bar( contextPercent )` half of `tests/format.test.ts:1216-1221`, which now loads; the
    `$bar (contextPercent)` half keeps today's prefix assertion until 2.3.
  Then make one source change: read `$bar(`'s argument with `readCalculation`, so a lone name is a
  one-operand calculation read by the same rule, using 1.1's token classification. `readCalculation` is
  told which piece it reads, `$calc` or `$bar`: inside `$bar(`, a fault from the first two passes (its
  extent, then its characters and tokens) throws today's `barError` (`format.ts:261-263`), whose hint is
  unchanged, and it quotes from `$` to the first `)`, or to the format's end; a fault from the third pass
  keeps its own sentence, a name's fault taking today's sentence naming the name and a literal its own
  zero-divisor or too-large sentence; and a bare `$bar` and `$bar` followed by whitespace keep today's
  `barError("$bar")` (`:371`). The pins at `tests/format.test.ts:1203`, `:1208`, `:1213` and `:1225`
  therefore stay green through this task, and they are what shows the mapping is in place. Each of the
  bar's operands goes through `readName` and `note` exactly as a `calc` segment's does. `Parsed.bar`
  and a `bar` segment carry the `Calculation`, in place of a `name` (the design's "The parse's shape"),
  so no reader receives a segment without one. Fix every site the shape reaches: `format.ts:384`;
  `:444`, which quotes `calculation.written`; `:477`; `:782-784`, where the blanking check becomes "no
  operand's text is unknown" and judges the operands; `:851-859`, which compares `key` and quotes
  `written`; `:874-880`,
  which walks the bar's operands; `instrument-binding.ts:553-560`, where the slot calls
  `calculatedNumber` once, reads no text and hands that number to the state choice and, through
  `resolveAt` (`:575-580`), to the drawing, so the `:560` ternary goes and `percentDrawn`
  (`components/visuals/bar.ts:22`) stays the one clamp; and `instrument-binding.ts:338`, where the
  number adapter's `called.fault === "throw" ? undefined : null` answers `null` for every fault from now
  on, because no reader tells `undefined` from `null`; `Called` (`:219`) becomes
  `{ readonly value: unknown } | { readonly fault: true }` and its two returns at `:230` and `:237`
  become `{ fault: true }`, while the `record` calls at `:229` and `:236` keep their kinds, and the
  comments at `:214-218` and `:335-337` say a throw and a promise both answer no number
  (structural/structural/3). The slot's `thrown` outcome remains only for a throw that escapes the
  adapter (`:224-240`). Boundary cases: `2x`, `1e3` and
  `0x10`, which are names Jefferson does not provide; `1.5.3`, refused as a name more than one
  namespace deep (G4 records that a piece with two faults of different passes takes the earlier pass); a
  provider whose extension and variable are both all digits, which can be neither an operand nor a bar
  argument, while `$1.5` still names it in text, tested as `$bar(12.34 + 1)` in FA-B5 and as
  `$calc(12.34 + 1)` in 1.2's FA-A1. `tests/configuration.test.ts:3794-3801` (F3) stays as it
  is, because naming a flag still counts for `active`. Verified by `node --test tests/format.test.ts`,
  `node --test tests/instrument.test.ts` and `node --test tests/registration.test.ts` green, and
  `pnpm typecheck`, which passes once this task's source change has fixed every site the bar's new shape
  reaches.

- [x] 2.2 A second bar in one format. Write `FA-B4` first (`RG:A11`, `RG:A28`): a second bar in one
  format is refused as `format draws a second bar: "$bar(cost * 100)"`. Then reword `parseFormat`'s
  second-bar refusal (`format.ts:380`) to `format draws a second bar`, and change the two expectation
  sites that carry the sentence: `tests/format.test.ts:1191-1199` and `tests/configuration.test.ts:1182`.
  Boundary cases: the same calculation in a state's `format` and in another state's `active`; a second,
  different bar in another state. Verified by `node --test tests/format.test.ts` and `node --test
  tests/configuration.test.ts` green.

- [x] 2.3 The bar's shape faults and its hint. Write `FA-B7` first: a shape the argument cannot hold
  takes the bar's sentence, which now hints `a bar is written $bar(name) or $bar(calculation)`; a
  literal's own fault keeps its sentence (`divides by zero`, `too large to calculate with`); and a
  provider's name defers to the check that knows the registration (`RG:A14`). Then reword the hint at
  `format.ts:262`; 2.1 already gives every shape fault inside `$bar(` the bar's sentence, so this task
  changes only its hint, and the quote of `$bar` followed by whitespace and then `(`. Four hint pins
  change with it, named under O6: `tests/format.test.ts:1203`,
  `:1208`, `:1213`, `:1225`. The space-before shape splits as Trap 4 and S17 say, at
  `tests/format.test.ts:1216-1221`: `$bar( contextPercent )` loads, and `$bar (contextPercent)` stays
  refused and pins the whole bar sentence quoting `"$bar (contextPercent)"` (G3). Boundary cases:
  `$bar()`, `$bar(1, 2)`, `$bar(1 2)`, `$bar(contextTokens +)`, an unclosed `$bar(contextPercent`, a bare
  `$bar`, and `$bar((contextPercent))`, which quotes `"$bar((contextPercent)"`. Verified by `node --test
  tests/format.test.ts` green.

- [x] 2.4 Close group 2. Run `pnpm typecheck`, then `pnpm test`; both exit 0, and `tests/format.test.ts`,
  `tests/instrument.test.ts` and `tests/registration.test.ts` are green (`RG:A8`, `RG:A9`, `RG:A10`,
  `RG:A11`, `RG:A12`, `RG:A13`, `RG:A14`, `RG:A15`, `RG:A16`, `RG:A28`, `RG:A32`).

## 3. The states

- [x] 3.1 The drawn number chooses the state. Write `FA-I1` and `FA-I2` in `tests/instrument.test.ts`
  first: a calculated bar whose operand the registry does not know at that render renders nothing,
  throws nothing, and still takes the row's spare columns; a threshold is chosen by the number the
  calculation draws, so 75 takes the threshold at 70, whose state renders `hot`, and 50 takes the top
  level's 50% track (`RG:A18`, `RG:A19`); at 150,000 of a 200,000 window, a threshold at 70 whose format
  is `$calc(contextTokens / contextWindow * 100)` renders `75`; and with
  `lookupWith({}, { taiknr: { saved: { text: () => "4.10", number: () => 4.1 }, zero: { text: () => "0", number: () => 0 }, recallRunning: { text: () => "deciding", number: () => 1, isBoolean: () => true } } })`,
  defined in `tests/instrument.test.ts`, a threshold at 0 whose format is `zero` and one at 50 whose
  format is `half`, both `$bar(taiknr.saved / taiknr.zero)` and `$bar(taiknr.recallRunning * 100)`
  render `zero`. The flag half is the one that catches a mistake here: an evaluator that read a
  Boolean's number would draw 100 and render `half`. The quotient half proves the bar half of "Division
  by zero in text and in a bar" and catches nothing in the evaluator, because `percentDrawn` draws any
  reading that is not finite as 0 (`components/visuals/bar.ts:22`, pinned at
  `tests/format.test.ts:1182-1189`). The evaluator's finiteness check is caught by 1.2's FA-A4, where
  `$calc(taiknr.saved / taiknr.zero)` and `$calc(taiknr.big * 10)` render `?`. The code they prove is 2.1's
  hand-off: the state comes from the drawn number alone, and an operand's known-ness is judged only once
  the state in force is resolved, so an operand the registry does not know at bind answers no text, the
  slot reads no number, the state is chosen at 0, and nothing throws. FA-I1 is shown catching its
  mistake with one mutation. An evaluator that hands `numberOf` an operand the registry does not know,
  instead of reading it as no number, makes FA-I1 throw. `numberOf(undefined, readings)` throws
  `Cannot read properties of undefined (reading 'isBoolean')`, which the slot records as `thrown`
  (`instrument-binding.ts:564`) and `resolveAt` rethrows (`:581`). Apply it, run the task's command, see
  it exit nonzero, then revert it. Boundary cases: a threshold at 0 whose format drops the bar. Verified
  by `node --test tests/instrument.test.ts` green.

- [x] 3.2 One read per sample, and an unknown operand judged per state. Write `FA-I3` and `FA-I5` first:
  two placements of one calculated bar in a row draw one number, and the operand's number runs once; an
  unknown operand blanks only the state in force that draws the bar, and a state at 0 that names neither
  renders its own text (`RG:A20`, `RG:A21`). The code they prove is 2.1's: the one number feeds both
  readers, and `barName`, `fills`, `readsBar` and `drawsBar` (`instrument-binding.ts:459`, `:496`,
  `:520-522`, `:593`) read the calculation as a bar, so the fill is taken at any reading the state's
  format draws it. Each check is shown catching its mistake with one mutation: an evaluator run once per
  placement or once per reader makes FA-I3 count two number calls and fail, and a blanking check judged
  against any state other than the one in force makes FA-I5 fail, because its state at 0 that names
  neither renders its own text; apply it, run the task's command, see it exit nonzero, then revert it; a
  check that stays green is not proving its reader. Boundary cases: an instrument that draws no bar reads
  no number; a bar drawn only by an honoured threshold's own format. Verified by `node --test
  tests/instrument.test.ts` green.

- [x] 3.3 Close group 3. Run `pnpm typecheck`, then `pnpm test`; both exit 0, and
  `tests/instrument.test.ts` is green (`RG:A18`, `RG:A19`, `RG:A20`, `RG:A21`).

## 4. The configuration gates

- [x] 4.1 The gates that read operand names. Write `FA-C1` to `FA-C5` in `tests/configuration.test.ts`
  first. Each is red on the base commit because the format reads as naming an unknown `$calc`. Each
  passes on 2.1's parse with no edit to `configuration.ts`, which is what the task proves: an operand
  joins `names`, so the namespace gate (`:538-545`), `pending` (`:593`), the bar-and-thresholds gate
  (`:554`), the flag gate (`:662-681`), the composed gate (`:611-618`), `boundNames` (`:994`) and the
  notice opening (`:1042`) all see it. The five checks, one per label: an operand's namespace holds the
  instrument while the provider is pending, and it renders `8.2` after the registration (`RG:A22`);
  `thresholds` and `fill` load on `$bar(50 + 50)` and 100 takes the threshold at 90 (`RG:A23`); an
  operand naming `notice` makes `formats` usable, opens the notice subscriptions, draws an empty `dim`
  track while a notice shows and nothing while none does (`RG:A24`); a Boolean operand names the flag,
  so `active` loads and `busy` renders, and two flag operands are refused with
  `names two flags: $taiknr.b` (`RG:A25`); and an operand the provider does not provide refuses that
  instrument alone,
  with one warning naming `$taiknr.nosuch`, while the rest of the document renders (`RG:A26`). `FA-C3`
  writes out both of its formats. `notice` configured with `label: ""`, `format: "$calc(notice + 1)"` and
  `formats: { miss: "Cache miss: $tokens tokens$cost" }` loads with no warning, its `namesNotice` is
  `true`, and stripped it renders `?` while a miss notice shows and `""` with `seed`. `$bar(notice + 1)`
  at width 20 draws `"░".repeat(20)` while a notice shows and `""` while none does, beside the
  `$bar(notice)` case at `tests/configuration.test.ts:2987-3009`. `FA-C5` writes out both of its formats
  too: `$calc(taiknr.nosuch + 1)` and `$bar(taiknr.nosuch / 2)`, each as `llm`'s format through
  `readWithProvider` with taiknr registered. Each renders `DEFAULT_CELL_TEXT` and reports exactly
  `[{ scope: "jefferson.custom.llm", kind: "unknown-provider-name", part: '"llm"\'s format names $taiknr.nosuch, which taiknr does not provide' }]`
  as `:2028-2042` asserts for `$taiknr.nosuch`. In `FA-C4`,
  with `inactive: "$calc(2 + 2)"` beside `active: "busy"`, the instrument renders `4` in place of `busy`
  while the flag reads false. Boundary cases: a composed operand while no notice shows; a flag operand
  beside `active` on an instrument that draws the bar. `tests/configuration.test.ts:3794-3801` (F3) stays
  as it is. Each check is shown catching its mistake with one mutation: skipping the operand's `note`
  makes FA-C3 and FA-C4 fail, because `inspectFormats` finds a composed variable (`format.ts:853-857`)
  and the flag gate finds a flag (`configuration.ts:668`) only among `names`; leaving `Parsed.bar` empty
  for a calculated bar makes FA-C2 fail, because the bar-and-thresholds gate (`configuration.ts:554`,
  `:582-585`) then refuses `thresholds`; skipping a `calc` segment's operands in `providerNameFault`
  makes FA-C5 fail; and skipping the operand's `readName` makes FA-C1 fail, because its one warning
  naming `taiknr` once startup completes (design, "A provider's names", step 1) comes only from a held
  instrument's pending namespace (`configuration.ts:593`, `:764`). Apply it, run the task's command, see
  it exit nonzero, then revert it; a check that stays green is not proving its reader. Verified by
  `node --test tests/configuration.test.ts` green.

- [x] 4.2 The plain format end to end. Write `FA-C6` first: `formats.miss: "$calc(1 + 1)"` is refused
  naming the kind and quoting `$calc(1 + 1)`, and `formats.miss: "$calc"` with no value named `calc` is
  refused as naming a value the kind does not carry, not with a calculation's refusal (`RG:A27`). It
  fails on the base commit only because of its sentence, as the council ruling records. No production
  code follows: 1.4's `parsePlain` refusal is what the check proves. Boundary cases: a kind's text whose
  set carries a value named `calc`. Verified by `node --test tests/configuration.test.ts` green.

- [x] 4.3 Close group 4. Run `pnpm typecheck`, then `pnpm test`; both exit 0, and
  `tests/configuration.test.ts` is green (`RG:A22`, `RG:A23`, `RG:A24`, `RG:A25`, `RG:A26`, `RG:A27`).

## 5. The provider boundary

- [x] 5.1 A provider's default format writes a calculation. Write `FA-R1` and `FA-R2` in
  `tests/registration.test.ts` first: a provider's `defaultFormat` of `$taiknr.saved $calc(1 + 1)`
  registers and renders `12 2` instead of reaching `splitVariableKey(undefined)`, and a default naming
  another namespace's operand, `$calc(other.x + 1)`, is refused as a foreign namespace (`RG:A29`,
  `RG:A30`). `FA-R1` also registers the spec's default, `$taiknr.saved $calc(taiknr.saved * 2)`: with
  `saved` reading the text `12` and the number 12, it renders `12 24` in both registration orders. Both
  fail on the base commit because the default is refused as naming an unknown `$calc`. No production
  code follows: 2.1's parse puts operands in `names`, the one list the foreign-namespace check at
  `registration-listener.ts:418-433` and `inspectFormats` already read. Each check is shown catching its
  mistake with one mutation: letting `providerNameFault` read `segment.name` on a `calc` segment makes
  FA-R1 fail with `Cannot read properties of undefined (reading 'indexOf')`, and skipping the operand's
  `note` makes FA-R2 fail, because the foreign-namespace check reads only `parsed.names`
  (`registration-listener.ts:426`); apply it, run the task's command, see it exit nonzero, then revert
  it; a check that stays green is not proving its reader. Boundary cases: either registration order; a
  default naming its own variable bare, which stays refused. Verified by `node --test
  tests/registration.test.ts` green.

- [x] 5.2 A numeric reading that throws. Write `FA-R3` first: a numeric reading that throws under a
  calculated bar draws 0, keeps the text and label, and reports one fault (`RG:A31`), and the same
  throwing reading under `$taiknr.saved $calc(taiknr.saved * 2)` renders the text and `?`, keeps the
  label, and reports one fault. The A6 row edited in 2.1 is green here too (`RG:A32`), and the adapter's
  throw answer changed in 2.1, so it needs no further edit. Add the containment case: a document places
  `model` beside `taiknr.savings`, whose format is `$calc(taiknr.saved + 1)` with `label: ""`; register
  `faultyRegistration(() => ({ get then(): never { throw new Error("provider getter"); } }))` and report
  `saved("$4.10")`. `line(session)` is `Model: anthropic/claude-opus-4`, and after `settle()`,
  `session.notified` is
  `[{ message: "pi-jefferson: an instrument naming taiknr's variables failed to render", type: "warning" }]`,
  the assertions of the `then`-getter rows at `tests/registration.test.ts:1913-1933`. At the base, the
  format is refused for naming `$calc` and the row draws the placeholder, `Lorem ipsum …`, which A31's
  recorded red shows for a calculated format (`redgreen-derek.md`, row A31). Mutation: a
  `namespaces` that skips operand names leaves the instrument uncontained, the throw escapes
  `session.lines`, and the case fails. Boundary cases: a reading that returns a promise, a non-number or
  a non-finite number; a returned `null` beside a known text, which records no fault. The first two
  checks take no mutation: they are shown by the base itself, where the lone-name A6
  row (`RG:A32`) is red because the base blanks a bar whose number throws, which is the mistake ruling 2
  retires. Verified by `node --test tests/registration.test.ts` green.

- [x] 5.3 Close group 5. Run `pnpm typecheck`, then `pnpm test`; both exit 0, and
  `tests/registration.test.ts` is green (`RG:A29`, `RG:A30`, `RG:A31`, `RG:A32`).

## 6. The overlay's `Calculations` group

- [x] 6.1 The sixth group, its one line, and the heading pins. Write `FA-OV1` and `FA-OV2` in
  `tests/reference-content.test.ts` first; on the base commit they find no line named `$calc(cost * 100)`
  (`RG:A33`, `RG:A34`). In `FA-OV1`, the `Calculations` heading in `teal` directly follows the
  `$timed(notice, 8)` line, its one line's `id`, `name`, `shownName` and `texts[0]` all equal
  `$calc(cost * 100)`, read through `groupLines` as M5 reads them
  (`tests/reference-content.test.ts:1445-1447`), and `named(content, "$calc(cost * 100)").cells[1]?.role`
  is `"raw"`, as `tests/reference-content.test.ts:1883` asserts for the bar, and, with `modifiersPage()`,
  whose `numbered` sample carries `cost: 0.5` (`tests/reference-content.test.ts:1363-1366`),
  `lineNamed(content, "$calc(cost * 100)")`'s `texts[1]` is `50` and its `texts[2]` is
  `The session's cost in cents.`, as M16 asserts the visual lines' at `:1673-1674` and `:1690-1691`.
  `parseFormat(name => registry.variable(name), "$calc(cost * 100)", foregroundCheck(theme))` does not
  throw, with `registry = registryOf(...own)` and `theme = themeFor("truecolor")`, as M16 asserts for the
  two visuals at `:1693-1695`.
  In the same write, change the three heading pins that count Modifiers' groups,
  `tests/reference-content.test.ts:1435`, `:1499` and `:1878-1879`, where the heading order gains
  `Calculations` last, in `teal` (`RG:A35`). Then change `redgreen M22`'s heading pin
  (`tests/jefferson.test.ts:1831-1833`): its list gains `Calculations` last and its count becomes 6.
  That test's terminal at `:1821` becomes `rows: 220, columns: 120`: 220 is the height the file's overlay
  cases use (E1 at `tests/jefferson.test.ts:226`, S10 at `:144`), because the sixth group does not fit
  M22's 100-row terminal (design, Trap-13, which records the measurement).
  M22 is not one of A35's checks. Once edited it is red at the base (`every heading is drawn`, `5 !== 6`)
  and green once the group lands, measured on Node 22.22.0 and 26.13.1 with the group built as this
  task shapes it, where `tests/jefferson.test.ts` passes 81 of 81 at 220 rows.
  `tests/reference-view.test.ts`
  is not edited: its walk reads a hand-built fixture, not the builder (Trap-13 and the note at the top of
  this plan). Then add `Calculations` after `Visuals` in `reference-modifiers.ts`: after the timed
  entry's `entries.push({ … });`, which closes at `:216`, and before `return {` at `:218`; the `Visuals`
  group it follows is `:196-216`. The group is in the painting's `teal`, with one line: the written
  `$calc(cost * 100)` — 17 columns against `$bar(contextPercent)`'s 20, so the `write` column keeps its
  width — the live column drawn through the binder, and the meaning `The session's cost in cents.` The
  line's cells take the bar line's shape
  (`reference-modifiers.ts:202-206`): `{ text: "$calc(cost * 100)" }`, then
  `{ text: exampleAt("cost", "$calc(cost * 100)", 0), role: "raw" }`, then
  `{ text: "The session's cost in cents." }`. The line's live cell is
  `exampleAt("cost", "$calc(cost * 100)", 0)` (`:137-141`), at width 0 as the modifier lines' examples
  are (`:161`, `:188`), so the gate stays as it is; the binder's `drawn` leaves the live column empty
  when an operand's text is unknown; and the page's note keeps naming only `$totalTokens` and `$model`.
  Boundary cases: no live sample; an unknown operand. Verified by `node --test
  tests/reference-content.test.ts` and `node --test tests/jefferson.test.ts` green (`RG:A33`, `RG:A34`,
  `RG:A35`).

- [x] 6.2 Close group 6. Run `pnpm typecheck`, then `pnpm test`; both exit 0, and
  `tests/reference-content.test.ts` and `tests/jefferson.test.ts` are green (`RG:A33`, `RG:A34`,
  `RG:A35`).

## 7. The finished tree

- [x] 7.1 The whole suite, both Node versions, and the change's validation. Run
  `fnm exec --using=22.22.0 pnpm typecheck`, then `fnm exec --using=22.22.0 pnpm test`, then
  `fnm exec --using=26.13.1 pnpm test`, as CI runs them, then `openspec validate format-arithmetic
  --strict`; all exit 0. Then run A36's command on both versions CI runs — `fnm exec --using=22.22.0
  node --test tests/format.test.ts tests/number-format.test.ts`, then the same with `--using=26.13.1` —
  because the new strings are ICU's and one CI job runs Node 22 then Node 26 (`RG:A36`). Re-run each
  earlier group's checks against the finished tree, since a later edit can change an earlier one. Confirm
  nothing outside the File Boundary changed, no version in `package.json` moved, and
  `.github/workflows/` is untouched (R5). Verified by every command's exit 0.

## 8. The live check

- [x] 8.1 Joel observes the finished change in a real session, with a scratch agent directory and with
  `~/.pi/agent/pi-jefferson.json` never edited. Joel ticks 8.1; the coder does not: an instrument whose
  format writes `$calc(contextTokens / contextWindow * 100)|percent`, a calculated `$bar(...)` whose
  number takes a
  threshold's colour, the `?` a known text with no number renders, and Modifiers' `Calculations` line
  drawing its live value and copying as `$calc(cost * 100)`.
  Observed by Joel on 2026-12-11 with `pi --agent-dir .pi/marbleization/format-arithmetic/live-agent`.
  His screenshot showed `share of window: 2%`, `of 40k: [bar] 49.88%` in the theme's accent between
  the 25 and 50 thresholds, and `model + 1: ?`. Of the overlay: "overlay works", after which he moved
  Calculations after Number (R8), and of the result: "that's a beautiful thing you've done the[re]".
