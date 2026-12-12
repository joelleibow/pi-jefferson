# Design

## Context

A format substitutes variables and writes two visuals, and it formats no number but by a number modifier ([`docs/formats.md`](../../../docs/formats.md), ADR 0028). The pieces that constrain this change already exist:

- `format.ts` owns the name grammar (`NAME`, `format.ts:203-206`), the one home of "is this a number" (`numberOf`, `:663-670`), the bar's parse and the blanking that follows its name (`:776-790`), the modifier table, the plain-format bounds (`parsePlain`, `format.ts:484-506`), and the inspector that gathers the names and the composed variable from every state's `format`, `active` and `inactive` (`inspectFormats`, `:844-859`; `providerNameFault`, `:868-890`).
- `components/instruments/instrument-binding.ts` evaluates a bar's argument once per sample in one slot and hands that number to the state choice and to the drawing (`:543-600`; DEC-6). The provider adapter turns a throw into `undefined` and records one fault (`:333-338`), and today the slot tells that apart from a missing number (`:560`).
- `components/visuals/bar.ts:22` is the one clamp, `percentDrawn`, and the drawing and the state read its answer.
- The configuration read gates on the `names`, `pending` and `bar` each state's parse carries and on `inspectFormats`'s `names` and `composed`; the binding builds the containment decision's namespaces and the notice feed's bound names from its own `inspectFormats` answer. Each gate, with its line, is a row of the reader table under Decisions.
- `reference-modifiers.ts` builds Modifiers from the one modifier table, five groups in the painting's colours, one live example per line gated by `exampleAt` (`:113-141`), and the page's note names `$totalTokens` and `$model`.
- `docs/formats.md:53` publishes "`$` and `|` are the format's two special characters", and the shipped defaults write `/` as text (`model.ts:6`, `context.ts:6`).

### Terms this design uses

- **Variable.** A name a format writes after `$`. For a reading it answers a text, where none means unknown, and it may carry a number, where `null` or none means no number. It may also carry named forms that a `|name` selects (ARCHITECTURE.md, "Instrument").
- **State.** An instrument's top-level settings, plus each honoured entry of its `thresholds` list layered on them key by key. The bar's number picks the state: the last threshold whose `activeAt` is at or below it, else the top level (`thresholds.ts:69-75`). With no list written, two defaults at 70 and 90 change only the bar's fill, and a written list replaces them whole (ARCHITECTURE.md, "Thresholds"; `docs/configuration.md`, Thresholds).
- **`format`, `active` and `inactive`.** The three formats each state carries. `format` renders until the instrument's flag is reported. After that, the flag's latest value picks `active` (true) or `inactive` (false). Every reader of an instrument's formats walks all three of every state (AGENTS.md, "A state is three formats").
- **Flag.** A provider's variable whose extension declares a boolean field of the same name. `active` and `inactive` are usable only on an instrument whose formats name exactly one flag (ADR 0030).
- **Composed variable, kind and kind text.** A variable such as `$notice` whose text is chosen for each reading from a set of kinds.
  - Each kind's text is a *plain format*. It names only the set's own values (for `$notice`: `$tokens`, `$cost`, `$idle`, `$blocks`). It takes no modifier, no form and no visual, and after this change no calculation either.
  - A user rewrites a kind's text under the instrument's `formats` key.
  - That key is usable only when the instrument's formats name the composed variable. This check is "the composed gate" (ARCHITECTURE.md, "Instrument"; ADR 0012).
- **Notice feed.** The host subscriptions that fill `$notice`. They stay off until some placed instrument's formats can name `$notice` (AGENTS.md, "Adding a notice kind").

One document using each term:

```json
{
  "instruments": {
    "context": {
      "format": "$calc(contextTokens / contextWindow * 100)|percent $bar(contextTokens / contextWindow * 100)",
      "thresholds": [{ "activeAt": 90, "fill": { "fg": "error" } }]
    },
    "notice": { "formats": { "miss": "Cache miss: $tokens re-sent" } },
    "recall": { "format": "$taiknr.recallRunning", "active": "recalling", "inactive": "idle" }
  },
  "rows": [[{ "instrument": "context" }, { "instrument": "notice" }, { "instrument": "recall" }]]
}
```

At 150,000 of 200,000 tokens the calculation is 75, so `context` shows `75%` with three quarters of its bar filled in the top-level state, and from 90 the threshold's state fills it in `error`, because the written list replaced the two defaults. `notice`'s `formats` sets the miss kind's text, which shows while a cache-miss notice is shown. `recall`, a key that names no shipped instrument and so defines one, is held until taiknr registers ("A provider's names"), and then shows `recalling` or `idle` as taiknr reports its flag.

### A provider's names

A bare name is Jefferson's. A name with one dot, `taiknr.saved`, belongs to the extension `taiknr`, and its variables arrive when that extension registers (ARCHITECTURE.md, "Configuration" and "Instrument"). For an operand, worked through `$calc(taiknr.saved * 2)` in a document's own instrument:

1. Before taiknr registers, its namespace is pending. The instrument is held, it renders `blank` as an instrument no extension has registered does, and once session startup completes one warning names the namespace.
2. When taiknr registers and declares `saved`, the instrument renders from the next render: `8.2` when `saved` reads 4.10.
3. When taiknr registers without `saved`, that instrument alone is refused. It renders `blank`, one warning names it and reads `names $taiknr.saved, which taiknr does not provide`, and the rest of the document renders.
4. A fault the format carries on its own, such as `$calc(taiknr.saved *)`, needs no provider to find. In a document's own instrument it rejects the whole document and the default row renders. In an instrument an extension registered it refuses that instrument alone (`configuration.ts:549-550`).
5. Jefferson wraps every instrument whose formats name a provider's variable, an operand included. A throw that escapes the provider's adapter therefore costs that instrument one sample: it renders nothing, one fault is reported, the next sample tries again, and pi keeps running (instrument-registration, "The boundary follows the variable"). Which throws reach this boundary and which the adapter absorbs is the reading table under "The evaluator and the results".

Constraints the design works under: the operators are `+`, `-`, `*` and `/`, with no `^`, no `%` and no grouping parentheses (R3); a calculation is its own piece `$calc(...)`, `$bar(...)` takes the same piece, and the four operator characters stay text outside it (R6); no variable, provider contract, dependency or release changes (R5); every user is the audience (R4); the overlay lists calculations (R7). What changes for a document that loads today, and only those four cases, is `proposal.md`'s list; this design does not restate it.

## Goals / Non-Goals

**Goals:**

- Let a format calculate a number from numeric variables and literals, through one grammar and one evaluator, so that no percentage has to be published as a variable (R1, R2).
- Let `$bar(...)` draw that calculation, with one identity across states and thresholds that watch the number it draws.
- Keep one home for every rule the existing language already owns: the name grammar, "is this a number", the clamp, the once-per-sample read, and the inspector's list of names.
- Show `$calc(...)` in `/jefferson` as Modifiers' `Calculations` group, after `Number`, with one live example that copies as written (R7, R8).

**Non-Goals:**

- No grouping parentheses, so `contextTokens / (contextWindow - reserve)` cannot be written; no unary minus, no `^`, no `%` (R3, S3).
- No new variable, and no compaction limit; that exploration follows the PR (R5).
- No change to any shipped default format, to the published `exports["./instruments"]` contract, to a provider extension, or to `$timed(...)` (S12, S14, S15).
- No runtime dependency, no `eval` and no `new Function` (S13; `research-chidi.md` Q4).
- No release: the branch stops at PR and PR review, because a push to `main` releases (R5; Trap 14).
- No change to a label, which stays literal text and never reaches the parser.
- `calc` is no reserved word: `$calc.x` stays a provider's variable, as `$bar.x` does (ruling 12).

## Module & File Placement

| File | Change | Single responsibility | Why it lives here |
| --- | --- | --- | --- |
| `extensions/jefferson/format.ts` | Modify | The format language: the tokeniser and the calculation grammar, the parse shape, the one evaluator, the refusal sentences, the plain-format bounds, and the blanking rule | It already owns `NAME`, `numberOf`, the bar's parse and every refusal wording a format produces. A leaf file cannot import `NAME` under A60 (`tests/jefferson.test.ts:919-939`), so a second home for the grammar would be the only alternative. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | Modify | Binding a declaration to a reading: the once-per-sample slot's number, read without a text, the bar's hand-off, and the bar's kind | The slot is already the only place a bar's number is read and the only caller of the clamp (DEC-6). The adapter's throw convention is here too. |
| `extensions/jefferson/reference-modifiers.ts` | Modify | The Modifiers page: its six groups and the one live calculation example | The page's rows, colours and copy text are built here. |
| `docs/adr/` | Create one file | The record: *A format calculates*, numbered next in the directory | Reasons that outlive a change belong in an ADR (`AGENTS.md`, "Where decisions live"). |
| `docs/formats.md` | Modify | The format language as users read it: a Calculations section, the bar's argument, the Boolean sentence, the refusal list | It is the page that publishes what a format may write. |
| `docs/configuration.md` | Modify | Thresholds, the two-bar warning and the formats a key is read by | Its threshold section says the percentage compared is "the number the bar's variable carries", which a calculated bar makes false. |
| `docs/extension-authors.md` | Modify | The extension author's guide: the `number` reading's four outcomes, the Boolean sentence, the fault list, and the `defaultFormat` version note | Its lines on a throwing reading and on a flag in a bar become false (O8). |
| `README.md` | Modify | The Modifiers bullet and the Formats link description | The README lists the overlay's page content and each doc page's subject. |
| `ARCHITECTURE.md` | Modify | The model: `format.ts`'s description, the Instrument paragraph's blanking rule, the Thresholds paragraph's source, and the Visuals paragraph's bar parse | It is the model a change can break. |
| `tests/format.test.ts`, `tests/instrument.test.ts`, `tests/configuration.test.ts`, `tests/registration.test.ts`, `tests/number-format.test.ts`, `tests/reference-content.test.ts`, `tests/jefferson.test.ts` | Modify | The pins each owns | Tests live under `tests/` and never beside a source file. |

Deliberately unchanged: `number-format.ts` (it already writes an unmodified number from an empty spec), `components/visuals/bar.ts` (`percentDrawn` stays the one clamp), `components/visuals/timed.ts`, `thresholds.ts`, `registration.ts`, `placement.ts`, `configuration.ts` (its gates read the `names`, `bar` and `pending` each state's parse carries and `inspectFormats`'s `names` and `composed`, so operands reach them once `format.ts` joins them into those lists; its second-bar warning interpolates the piece `inspectFormats` quotes, `configuration.ts:557`), `registration-listener.ts` (its foreign-namespace check reads `parsed.names`, `:418-433`, and every other format question goes through `format.ts`), `reference-content.ts`, `components/reference/palette.ts` (`teal` is already a group colour, used by Variables' Messages), `components/reference/reference-sections.ts` (`MODIFIERS_COLUMNS` and `bodyFloor` stay; a body floor is a minimum, so two more lines need no constant change), `AGENTS.md` (every rule it states stays true: an operand is a shared name, a bar still fills, and a state is still three formats), and `tests/reference-view.test.ts` (its Modifiers walk, copy and layout cases read the hand-built `modifiersContent()` at `:2276-2318` and the eleven-line `modifierLines` at `:2329-2332`. Its one case that reaches the builder, `redgreen look-mods-note` at `:3013-3033`, keeps only the rows holding the page's note, which this change does not alter, so the whole file passes with the sixth group built, measured on Node 22.22.0 and 26.13.1).

No new module. The arithmetic is an evaluator over the token list the parser already produced, a few dozen lines inside `format.ts`; a leaf beside `number-format.ts` was weighed and is recorded under Decisions as "A leaf file for the arithmetic".

## Council Obligations

| ID | Design answer | Evidence |
| --- | --- | --- |
| O1 | Parsing and evaluation stay in `format.ts`, one unit, because it owns `NAME` and `numberOf` and A60 forbids a leaf importing them. Whether an operand's text is known is judged only by the resolver's blanking loop. One evaluator reads operand numbers only through `numberOf` and answers no number or a finite number. Text pieces call it from the resolve path once every operand is known. Its only bar caller is the binding's once-per-sample slot, which reads no text and whose number feeds `stateAt` and the drawing. Operands read only through `numberOf`, the bar's number only through `percentDrawn`, and the overlay only through the binder. The blanking check at `format.ts:784` becomes "no operand's text is unknown"; the slot's `number: reading === undefined ? undefined : number` at `instrument-binding.ts:560` has no work left and goes; so does the number adapter's `called.fault === "throw" ? undefined : null` at `:338`, which answers `null` for every fault, because no reader then tells `undefined` from `null` (the slot and `numberOf` are a `number`'s only readers, and `numberOf` reads both as no number); the adapter's private `Called` then tells no reader a throw from a promise, so its fault member becomes `{ readonly fault: true }` (`instrument-binding.ts:219`, `:230`, `:237`); the recorded `Fault.kind` keeps `throw` (`:229`) and `promise` (`:236`), because the fault ledger bounds each fault once per session by scope and kind (`faults.ts:55`), and the adapter's comments at `:214-218` and `:335-337` say a throw and a promise both answer no number; the slot's `thrown` outcome remains only for a throw that escapes the adapter. A leaf is refused, with its reason, under Decisions. | `format.ts:203-206`, `:663-670`, `:776-790`; `instrument-binding.ts:333-338`, `:543-600`, `:560`; `components/visuals/bar.ts:22`; `tests/jefferson.test.ts:919-939`; `council.md` O1 and `michael-council-rulings.md` ruling 8. Tests: one text piece, one bar, one overlay line, and instrument-registration's "A numeric reading that throws under a drawn bar". |
| O2 | Every reader is listed under Decisions › Every reader of the names a format writes, with its new answer and the test that pins it. The rule they share: a calculation is its own segment kind carrying its operands, operand names join `names` for every reader of that one list, a segment's name is read only where its kind carries one — a `bar` and a `calc` segment carry their `Calculation` in its place (O3) — a calculated bar keeps kind `bar`, an operand's namespace joins `namespaces` so the containment boundary covers it, and `pending` and both `boundNames` reads see operands. | `format.ts:404`, `:443`, `:484-506`, `:620`, `:689-701`, `:724-730`, `:734-741`, `:747-752`, `:798`, `:844-859`, `:868-890`; `configuration.ts:538-545`, `:554`, `:593`, `:611-618`, `:662-681`, `:983-987`, `:994`, `:1042`; `registration-listener.ts:418-433`; `instrument-binding.ts:459`, `:461-463`, `:479`, `:496`, `:520-522`, `:593`; `reference-modifiers.ts:137-141`; `council.md` O2; `michael-council-rulings.md` ruling 7. One test per row, including a provider default of `$calc(1 + 1)`, which must register rather than throw. |
| O3 | The parse carries a `Calculation` of three parts: the ordered tokens, the identity key they spell, and the written text. Its types, and where the parse holds it, are under Decisions › The parse's shape. Identity compares the key, so a spaced spelling is one bar, and `100` and `100.0` are two. The second-bar refusal quotes the written text, from `$` to the first `)`. | `format.ts:844-856`; `tests/format.test.ts:1231-1232` (`:1267`'s `bar: undefined` stays as it is); `statusline` scenarios "One calculation spaced two ways" and "Two calculations that differ"; `council.md` O3 and `michael-council-rulings.md` ruling 5. |
| O6 | The shape-to-sentence table is under Decisions › The refusals a user reads. One reason, one sentence, quoting the piece as written; a bare `$calc`, an unknown name, a digit-led name and a name more than one namespace deep keep today's sentences, which name the name; the bar keeps its one sentence, now quoting the written piece; a plain format gets its own sentence naming the kind. The hint at `format.ts:262` is reworded, and its four tests change with it. | `format.ts:262`; `tests/format.test.ts:1203`, `:1208`, `:1213`, `:1225`; `docs/formats.md`'s refusal list; `council.md` O6; `michael-council-rulings.md` rulings 10 and 11. |
| O8 | One new ADR, *A format calculates*, numbered next in `docs/adr/`. It amends ADR 0024's one-name decision, its four-way reading of a provider's numeric reading, and its one-bar sentence, and ADR 0028's "a bar still draws it"; ADR 0028's "never parses a number out of text" stands. The docs that move are listed under Decisions › The documentation and the record, with the sentence each one changes. | `docs/adr/0024-bar-draws-the-variable-it-names.md:22`; `docs/adr/0028-a-format-formats-a-number.md:24`; `docs/extension-authors.md:210`, `:214`, `:323`; `docs/formats.md:53`; `council.md` O8 and `michael-council-rulings.md` rulings 1, 2 and 16. |
| RDY-11 | The Migration Plan carries all five statements: no data migration and no contract change; an older Jefferson refuses a calculation as it refuses any unreadable format, the document for a document's own instrument and that instrument alone for a provider's; the extension-author guide says so; no release, because a merge to `main` releases; and the live check uses a scratch agent directory. | `configuration.ts:549-550`; `.github/workflows/release.yml` (`on: push: branches: [main]`); R5; `council.md` RDY-11 and `michael-council-rulings.md` ruling 18. |
| Trap-13 | `Calculations` shows one example, `$calc(cost * 100)`: 17 columns by `visibleWidth`, against `$bar(contextPercent)`'s 20, so the `write` column keeps its width. Its one operand is Jefferson's `cost`, whose number is the session's dollars, so the line reads the session's cost in cents, and its meaning reads "The session's cost in cents." Calculations does not join the page's note. The four pins that count five groups change, and `redgreen M22`'s terminal grows to the height the file's overlay cases use (task 6.1), because at 100 rows the overlay's body holds 82 rows and today's Modifiers page fills 81 of them: the note, a blank, the five groups, and a blank before each of the last four. The new group adds three rows: a blank, its heading and its line. Measured on Node 22.22.0 and 26.13.1, with the group after `Number` (R8): at 100 rows M22 draws 98 lines and every heading draws, but `Visuals`' two lines fall below the frame, so it fails `the bar line is drawn`; at 101 rows the `$timed(notice, 8)` line still does not draw; at 102 rows and at 220 it passes. | `reference-modifiers.ts:113-141`; `components/variables/cost.ts`; `components/reference/reference-view.ts:66`, `:158-200`; `startup.ts:26`; `council.md` Trap-13 and `michael-council-rulings.md` ruling 15; `tests/reference-content.test.ts:1435`, `:1499`, `:1878-1879`, `tests/jefferson.test.ts:226`, `:1821`, `:1831-1833`; `owner-rulings.md` R8. |
| C9 | No fault is recorded for a calculation's own no number, as a number modifier records none for a missing number. The triage path is the docs: the Calculations section names the three causes (an operand with no number, a divisor that reads 0, a result that is not finite), and `/jefferson`'s Variables table shows each operand's number in its Number column, so a reader can check the operands there. | `council.md` C9; `michael-council-rulings.md` ruling 14; `components/variables/context.ts:11,27`; number-modifiers R3. |
| Trap-9 | Every pinned string is pinned with `locale: en-US`, and CI's one job runs Node 22 then Node 26: `3.33`, `0.3`, `1234567.89`, `0` for `-0.001`, `3,33` in de-DE, `43.2`, `8.2`, `14`, `5`, `1`, `-2`, `75`, `1000000000000000000000`. The formatter's empty-spec strings are pinned beside its existing pins in `tests/number-format.test.ts`, and one `$calc` end-to-end pin in `tests/format.test.ts` proves the path. | `council.md` Trap-9; `michael-council-rulings.md` ruling 14's measurements on Node 22.22.0 and 26.13.1; `number-format.ts`; `.github/workflows/ci.yml:16-17`, `:29`, `:39`; `research-chidi.md` Q3. |
| Expected-test-edits | The expectations this change edits, each with its authorising ruling: `tests/format.test.ts:1538-1543` (B17, a bar of a Boolean) by ruling 1; `tests/format.test.ts:1231-1232`, where the bar's parse and the inspector's answer carry the `Calculation` (Decisions › The parse's shape), by O3; `tests/registration.test.ts:1688-1690` (A6, a bar that throws) by ruling 2; `tests/format.test.ts:1216-1221` (the space inside the bar's argument) splits by Trap 4 and S17: `$bar( contextPercent )` loads, and `$bar (contextPercent)` stays refused and pins the refusal table's whole bar sentence for it; a new pin that `$timed(contextTokens + 1, 5)` keeps today's refusal, by ruling 12; the second-bar-in-one-format pins `tests/format.test.ts:1191-1199` and `tests/configuration.test.ts:1182`, whose sentence becomes `format draws a second bar`, by O6; and the four hint pins `tests/format.test.ts:1203`, `:1208`, `:1213`, `:1225` by O6; `tests/jefferson.test.ts:821-824`, the exported keys pinned for `format.ts`, which gain `calculatedNumber` in its sorted place, by O1. Trap-13's four overlay pins change under its own row. `tests/configuration.test.ts:3794-3801` (F3) stays as it is. Nobody may edit an expectation this table does not name. | The test sites read by `council.md`'s Expected-test-edits row and `michael-council-rulings.md` rulings 1, 2, 10, 12 and 15; F3's reason: naming still counts for `active`. |

## Decisions

### The piece and its grammar

A calculation is written `$calc(...)`, with the parentheses belonging to the piece, and `$bar(...)` takes the same text. Inside the piece a token is one of two things, read by the one name grammar:

- the longest match of the one name grammar, `NAME` (`format.ts:206`): a run of letters, digits and underscores, then at most one `.` that joins only when a letter or a digit follows it, and a second such run. A run of further dots directly after a match is refused with today's sentence for a name more than one namespace deep, as `nameAt` refuses one after `$` (`format.ts:213`, `:243`). Otherwise the match is classified once: digits with at most one `.` followed by digits is a **number literal**; any other match is a **variable name**, read as every name is;
- a single character `+`, `-`, `*` or `/`, which is an **operator**.

Whitespace is the class the format language already uses: the characters `\s` matches, which `.trim()` removes from a format's ends (`format.ts:293`) and at which the literal run before a modifier stops (`format.ts:457`). So a non-breaking or ideographic space is whitespace and a zero-width space (U+200B) is not (measured on Node 22.22.0 and 26.13.1). Whitespace between tokens is skipped, so `$calc(2+2)`, `$calc( 2 + 2 )` and `$calc(2 + 2)` written with non-breaking spaces are one calculation; whitespace inside a token is not a token, so `$calc(context Tokens)` is two operands and refused. The `)` after the tokens closes the piece. The grammar is an operand followed by zero or more operator-operand pairs, so one operand is legal (`$calc(5)`, `$calc(contextTokens)`) and a literal-only calculation needs no variable (`$calc(2 + 2)`). So `context_tokens2` and `taiknr.saved` are one name each, and `1.5` is a literal. `1.5x`, `2x`, `1e3` and `0x10` are names, so `2x` is refused as a name Jefferson does not provide and `1.5x` waits for an extension named `1`. `1.5.3` matches `1.5` with `.3` after it and is refused as a name more than one namespace deep. A `.` that no match takes is one of two faults. Directly after a variable name, as in `taiknr._saved` or `x.`, it is a dot no name takes, because a name joins a dot only when a letter or digit follows it. Anywhere else, as in `.5` or after the literal in `5.`, it is a decimal mark with no digit beside it.

`*` and `/` bind before `+` and `-`, and each level is left to right: `2 + 3 * 4` is 14, `10 - 3 - 2` is 5, and `8 / 4 / 2` is 1. There is no unary operator, so `-1 + 2` is refused and `0 - 1` negates. Nothing groups, so a sum cannot be divided. The decimal mark is `.` whatever the document's locale, because a format is configuration and not display, and there is no exponent, hex, sign, grouping or leading `.`. A `)` after the closed piece is text, as it is after `$bar(...)` today, so `$calc(2 + 2))` renders `4)`.

Evaluation uses the platform's own double arithmetic. Division is true division there, so `10 / 3` is 3.33 in text and never 3. `Number` reads a literal's value only after the classification has excluded the empty, signed, hex and exponent spellings the platform would otherwise accept (`research-chidi.md` Q3). A literal whose value is not finite, such as a `2` followed by 308 zeros, is refused when the format loads. A literal too small for a double reads as 0 (measured on Node 22.22.0 and 26.13.1).

`docs/formats.md:53`'s rule survives because the four characters are operators only inside a piece: outside it they are the text they are today, so the shipped `$provider/$model` and `$contextPercent/$contextWindow` render as they always have (`proposal.md`, What Changes, bullet 4).

### The parse's shape

The calculation's types live in `format.ts` and are not exported: every other file reaches them through the exported `Parsed`, `FormatSegment`, `FormatInspection` and `calculatedNumber`.

```ts
type CalculationToken =
  | { kind: "number"; value: number }
  | { kind: "name"; name: string }
  | { kind: "operator"; operator: "+" | "-" | "*" | "/" };

interface Calculation {
  readonly tokens: readonly CalculationToken[];
  readonly key: string;
  readonly written: string;
}
```

`FormatSegment` gains `{ kind: "calc"; calculation: Calculation; modifiers: readonly Modifier[]; colour?: ThemeColor }`, and its bar member becomes `{ kind: "bar"; calculation: Calculation }`. `Parsed.bar` and the accepted `FormatInspection`'s `bar` become `Calculation | undefined`; the refused answer's `second` stays a string, the second piece's `written`. `written` is the piece from `$` to its `)` as the parse read it. `key` is built as the parse reads the piece, from each token's spelling as written — a name's full spelling, a number's digits as written, an operator's character — joined by one space. It is never rebuilt from `tokens`, whose number carries only its value, so `100` and `100.0` keep two keys and are two bars. So `$bar(contextPercent)` parses to `{ tokens: [{ kind: "name", name: "contextPercent" }], key: "contextPercent", written: "$bar(contextPercent)" }`.

### The evaluator and the results

A calculation reaches one of three answers, in this order, because an unknown text outranks a missing number everywhere the language already looks. Answer 1 has one home, the resolver's blanking loop. It judges each variable piece, each calculation's operands, and the operands of a bar the state in force draws, by the text each arrives as (`arrivedText`, `format.ts:682-686`), so a composed operand is known by the kind text the binding pre-resolved. A `$timed(...)` piece's name is not among them: a timed piece hides rather than blanks the instrument, as today (`format.ts:702-706`). Answers 2 and 3 come from one evaluator in `format.ts`, exported as `calculatedNumber(calculation: Calculation, lookup: VariableLookup, readings: Readings): number | undefined` because the binding's slot calls it from another file. It answers a finite number, or `undefined` for no number as `numberOf` does (`format.ts:667-670`), reads each operand's number only through `numberOf`, and never reads a text. A text piece calls the evaluator only once the blanking loop has found every operand known. The binding's slot calls it for the bar and reads no text:

1. **unknown**: some operand's text is `undefined`, so the instrument renders nothing, label included, wherever the format of the state in force writes that piece or that bar, exactly as a named variable whose text is unknown does today;
2. **no number**: every operand's text is known, and some operand's number is no number (a `null` or missing reading, a Boolean, a value that is not finite, or a reading that throws and reaches `numberOf` as no number), or the result is not finite (a divisor that reads 0, a `0 / 0`, an overflow);
3. **number**: a finite result.

A variable answers `text(readings)` and, where it has one, `number(readings)`. `numberOf` (`format.ts:667-670`) is the only reader of a number: it never calls a Boolean's, and anything but a finite number is no number. A provider's calls run inside its adapter's guard (`instrument-binding.ts:224-240`), which records the fault once per session and answers in the variable's place. Each reading reaches one answer:

| What the operand's reading does | Where it is caught | Answer | Fault |
| --- | --- | --- | --- |
| Its text answers nothing | nowhere; it is a reading | unknown | none |
| The registry does not know the operand at that render, because the lookup is live (`registration.ts:148-157`), so it answers no text | the blanking loop, as for a variable today (`format.ts:697`, `:783`); the evaluator reads such an operand as no number without calling `numberOf`, so the slot never throws on one and chooses the state at 0, as it does today (`instrument-binding.ts:553-556`) | unknown | none |
| A provider's text throws, returns a promise, or returns no string | the adapter, which answers no text (`:243-252`) | unknown | one |
| Its number answers `null` or nothing, or the variable has no number | nowhere | no number | none |
| A provider's number returns a promise, a non-number or a non-finite number | the adapter, which answers `null` (`:333-347`) | no number | one |
| A provider's number throws | the adapter, which answers no number; today the slot reads it as unknown, and O1 retires that | no number | one |
| The variable is a Boolean | `numberOf`, which never calls its number | no number | none |
| Every operand has a number and the result is not finite (a divisor that reads 0, `0 / 0`, overflow) | the evaluator | no number | none |
| A provider's call returns a value whose `then` getter throws | nowhere inside: the `then` read sits outside the adapter's guard (`:233`), so the throw reaches containment ("A provider's names", step 5) | none; that instrument renders nothing for that sample | one |

The renderers read that answer:

- A text piece renders `?` for no number and the formatted value for a number. Any number modifier on it is ignored where there is no number, as it is on a variable (number-modifiers R3), and a string mutation, attribute or colour applies to whatever the piece wrote.
- A `|name` after `)` is read in the one order a variable's chain is read, minus forms: Jefferson's modifier names, then the theme's foreground colours. So `$calc(...)|percent` formats the result and `$calc(...)|accent` styles it, while a name that is neither is refused as it is after a variable. No form applies after `)`, because a form belongs to a variable that declares one.
- The bar renders 0 for no number and the clamped value for a number, and blanks on unknown where the format of the state in force draws it; the bar's section below states it.

An unmodified result is written by `number-format.ts` from an empty spec in the document's locale, or none: no grouping, at most two decimals and no `-0`, so `$calc(0 - 0.001)` renders `0` and `$calc(1 - 3)` renders `-2`. The last two rules are inherited from "A number shows at most two of its decimals" and "No number renders as negative zero" (`statusline`), and the formatter's measured strings are `3.33`, `0.3`, `1234567.89` and `0` for `-0.001` (Trap 9). A literal divisor whose value is 0 is refused when the format loads, judged by the value `Number` reads rather than by the digits, so `0`, `0.0`, `00` and a fraction too small for a double all take the zero-divisor sentence; a divisor that reads 0 at runtime, a `0 / 0`, an overflow and an operand with no number all reach no number at render and record no fault (C9).

A text piece evaluates once per resolve, as `$x|group` already reads its number once per resolve and `$x|group $bar(x)` already reads a variable twice; the bar's argument evaluates once per sample, in the slot.

### The bar

`$bar(...)`'s argument is the calculation grammar, and a lone name is a calculation of one operand read by the same rule, so `$bar(flag)` and `$bar(flag * 1)` agree (ruling 1). Two consequences are the proposal's stated exceptions: a Boolean argument draws empty with the state at 0, and `$bar(1.5)` is 1.5% even where a provider registers extension `1` and variable `5` (ruling 4).

- **One read.** The binding's slot calls the evaluator once per sample and reads no text. `percentDrawn` turns the evaluator's answer into the one drawn number: the clamped value for a number, and 0 for no number. The slot's outcome keeps its two kinds. Wherever the instrument reads its bar, a reading carries that number, now always a number, and the state it chose; an instrument that reads no bar carries none, as today (`instrument-binding.ts:546-547`), because no format of it draws a bar to take one. `thrown` remains only for a throw that escapes the adapter (O1). That one number feeds `stateAt`, and through `resolveAt` the drawing, whenever the state in force draws the bar. So a threshold can never read a different number from the one the track drew.
- **One clamp.** `percentDrawn` stays the only function that turns a reading into a fill: below 0 is 0, above 100 is 100, no number is 0.
- **One bar.** Two arguments are one bar when their identity keys match, and the comparison covers the top level's `format`, `active` and `inactive` and every threshold's three, walked through `stateFormats`. Whitespace makes no second bar; `100 * a / b` against `a / b * 100` is a second bar, and so are `100` and `100.0`. The refusal names the instrument and quotes the second piece as written. No algebraic equivalence and no numeric-spelling equivalence is computed, because a user cannot predict either from the format.
- The state is chosen from the drawn number alone. Whether the bar's operands are known is judged only when the state in force is resolved, by the blanking loop. When that state's format draws the bar and an operand's text is unknown, the instrument renders nothing, label included, as answer 1 says for a text piece. When it does not draw the bar, the unknown operand has no bearing on what renders. So a Jefferson operand whose text is unknown chooses the state at 0, because every shipped variable that declares a number reads its text and its number from the same input and leaves both undefined together (`components/variables/context.ts:11-28`, `tokens.ts:36-142`, `cost.ts:10-11`, `rebilling.ts:13-28`, `messages.ts:11-40`), and a threshold at 0 whose format drops the bar renders its own text (statusline "A state at 0 that drops the bar", "A calculation with an unknown operand in a bar"). And a provider operand whose text is unknown while its number reads 95 still chooses the state at 95, as a lone-name bar does today (statusline "A provider number beside an unknown text"). A bar whose answer is no number draws its whole track unfilled in `dim` and keeps the text and label, which is what `$bar(model)` does today.
- A format that draws a bar still fills the row, whether the bar's argument is a name or a calculation, because the bar's kind does not change.

### Every reader of the names a format writes

A calculation is its own segment kind and carries its operands, and a `bar` segment carries its `Calculation` in place of a name (The parse's shape); every reader below switches on the kind, and none reaches a segment's name without one. These are the readers, each with its answer and its test.

| Reader | Where | What it answers now | Pinned by |
| --- | --- | --- | --- |
| `arrived` | `format.ts:724-730` | A calculation segment arrives as its unmodified text, evaluated once per resolve: the result `number-format.ts` writes from an empty spec, or `?` for no number. It reads no segment name, and the foreground lookup reads nothing from it, because a calculation has no declared colour. | `tests/format.test.ts`: `$calc(10 / 3)` renders `3.33` and `$calc(model + 1)` renders `?` |
| `texts` and the number lookup beside it | `format.ts:747-752` and `numberNamed` at `:734-741` | A calculation's text is its `arrived` text, or, when its chain has a number modifier and the calculation has a number, that number written by the chain's spec. Then each mutation in the chain applies, as for a variable. So the bar's width (`:785`) and the styling pass (`:791-803`) read it. `numberNamed` is asked only for a variable's name. A calculation's operands are read by the evaluator through `numberOf`. | `tests/format.test.ts`: `$calc(2 + 2)` beside a variable renders both; `$calc(10 / 3)\|percent` renders `3.33%`; with `label: ""`, `$calc(2 + 2)\|upper $bar(contextPercent)` at width 20 draws `4`, a space and an 18-column bar |
| The blanking loop | `format.ts:689-701`, `:784` | A variable blanks on its own unknown text as today; a calculation blanks when any operand is not known to the registry at that render or its text is unknown, as a variable does today (`format.ts:697`, `:783`); a bar the state in force draws blanks on the same rule, and its check stops reading a name | `tests/format.test.ts`: `$calc(model + 1)` renders, `$calc(thinking + 1)` blanks; `$bar(thinking / 2)` with `thinking` unknown blanks, label included, and under a threshold at 0 whose format drops the bar the state's own text renders; `tests/configuration.test.ts`, beside the `$bar(notice)` case: `$bar(notice + 1)` draws an empty `dim` track while a notice shows and renders nothing while none does; `tests/instrument.test.ts`, beside the `instrumentBindings` cases at `:105-113`: `$bar(taiknr.saved * 2)` parsed against a lookup that knows `taiknr.saved` and bound with `lookupWith()`, which does not, renders nothing and throws nothing |
| `providerNameFault` | `format.ts:868-890` | Reads `name` only on a variable or timed segment, and walks the operand names of every `calc` and `bar` segment's `Calculation`. So `$calc(taiknr.nosuch + 1)`, `$bar(taiknr.nosuch / 2)` and `$bar(2 + taiknr.nosuch)` are each refused by the operand's name, rather than throwing on a missing name or splitting the written argument. | `tests/format.test.ts`: `providerNameFault` names the operand for `$calc(taiknr.spent + 1)`, `$bar(taiknr.nosuch / 2)` and `$bar(2 + taiknr.nosuch)`; `tests/configuration.test.ts`: `$calc(taiknr.nosuch + 1)` and `$bar(taiknr.nosuch / 2)` each refuse that instrument alone, with one warning that reads `names $taiknr.nosuch, which taiknr does not provide` |
| `inspectFormats` | `format.ts:844-859` | Merges each parse's `names`, which hold every operand because the parse notes it as it notes `$name`, a composed variable named by an operand, and the bar's `Calculation`, compared by `key` and quoted by `written` | `tests/format.test.ts`, `tests/configuration.test.ts`: the composed operand and the two-bar cases |
| `formable` and the bar's modifier refusal | `format.ts:404`, `:443` | A `$calc` piece takes number modifiers and no form; a `$bar` piece still takes no modifier; the bar's refusal quotes the bar's written text | `tests/format.test.ts`: `$calc(2 + 2)` with number modifiers renders, with a form's name it is refused; `$bar(contextTokens / contextWindow * 100)\|bold` is refused with that sentence, and the existing lone-name pins stay as they are |
| `parsePlain` | `format.ts:484-506` | Refuses a `$calc(` piece whatever the set's values are, beside its `$bar(` and `$timed(` refusal at `:500-505`, and still reads a bare `$calc` as a value name | `tests/configuration.test.ts`: a kind's text with `$calc(1 + 1)` is refused, and `$calc` alone is refused as a missing value |
| `resolvePlain` | `format.ts:620` | No new behaviour: it renders only what `parsePlain` produced, which never holds a calculation. Its `if (segment.kind === "bar") return ""` at `:620` also returns `""` for the `calc` kind, because the next line reads `segment.name`, which a `calc` segment does not carry, and `pnpm typecheck` refuses it otherwise | `pnpm typecheck` |
| `parseFormat`'s second-bar check | `format.ts:380` | Refuses a second `$bar(...)` in one format whatever its argument, with the reworded sentence quoting the second piece as written | `tests/format.test.ts`, `tests/configuration.test.ts`: `$bar(cost) $bar(cost * 100)` and the two existing pairs |
| The foreground lookup | `format.ts:798` | A calculation has no variable and so no variable colour; a colour after `)` styles the published text | `tests/format.test.ts`: `$calc(2 + 2)` with a colour renders in it |
| The namespace gate | `configuration.ts:538-545` | Namespaces come from the one names list, so an operand's namespace is checked like any name | `tests/configuration.test.ts`: a provider operand before registration holds the instrument |
| `pending` | `configuration.ts:593` | Receives an operand's pending namespace, so the instrument is held and then checked | `tests/configuration.test.ts`: `$calc(taiknr.saved * 2)` renders after taiknr registers |
| The bar-and-thresholds gate | `configuration.ts:554` | A calculated bar is a bar, so `thresholds` and `fill` stay usable | `tests/configuration.test.ts`: thresholds accepted on `$bar(2 + 2)` |
| The flag gate | `configuration.ts:662-681` | A Boolean operand names the flag, so `active` loads and the piece renders `?`; two flag operands are refused as naming two flags | `tests/configuration.test.ts`: one operand with `active`, and two operands refused |
| The composed gate | `configuration.ts:611-618` | Reads `inspectFormats`'s `composed`, which a composed operand sets, so `formats` is usable as naming the variable directly makes it | `tests/configuration.test.ts`: `$calc(notice + 1)` with `formats` |
| `composes` | `instrument-binding.ts:479` | Reads the state's `format.names`, which hold operand names, so a state whose calculation names the composed variable pre-resolves its kind text, and the blanking loop reads that text for the operand | `tests/configuration.test.ts`: `$calc(notice + 1)` renders `?` while a notice shows and nothing while none does |
| `namespaces` and containment | `instrument-binding.ts:461-463`, `configuration.ts:983-987` | An operand's namespace joins the namespaces the containment decision reads, so `$calc(taiknr.saved + 1)` is contained and a provider value whose `then` getter throws, the reading table's last row, blanks that instrument for that sample, reports one fault and leaves pi running | `tests/registration.test.ts`: a provided value whose getter throws |
| `barName`, `fills`, `readsBar`, `drawsBar` | `instrument-binding.ts:459`, `:496`, `:520-522`, `:593` | All read the calculation as a bar: the argument once per sample, kind `bar`, and a fill at any reading the state's format draws it | `tests/instrument.test.ts`: two placements of one calculated bar draw one number; `tests/instrument.test.ts`: `$bar(taiknr.pct)` whose text is unknown and whose number reads 95, under a threshold at 90 whose format is `hot`, renders `hot` |
| `boundNames` and the notice opening | `configuration.ts:994`, `:1042` | An operand naming the notice opens the notice subscriptions, because the composed text decides known-ness | `tests/configuration.test.ts`: `$calc(notice + 1)` opens the feed and blanks while no notice shows |
| `exampleAt` | `reference-modifiers.ts:137-141` | Unchanged: it gates on the registry knowing the one variable it is handed, here `cost`, and the binder's `drawn` blanks the line when an operand's text is unknown | `tests/reference-content.test.ts`: the calculation line is empty with no live sample, empty when `cost`'s text is unknown (a sample with no totals), and drawn with live data |

The foreign-namespace check in `registration-listener.ts:418-433` reads the same names list, so a provider default writing `$calc(other.x + 1)` is refused as a foreign namespace, and a provider default of `$calc(1 + 1)` registers rather than reaching `splitVariableKey(undefined)` (council-codebase C2).

### The refusals a user reads

Every refusal names the instrument, or the kind in a kind's text. A shape that cannot be read quotes the piece as written, from `$` to the first `)`, or to the format's end when none follows, and one reason earns one sentence; a shape that is a name's fault names the name instead, as it does today. Each quote is the written piece as `JSON.stringify` writes it, as every format refusal's quote is today (`format.ts:250`, `:262`, `:272`), so a backslash or a double quote inside it appears escaped. The sentences below are the wording a test pins.

| Shape as written | Sentence |
| --- | --- |
| `$calc()` | `format writes an empty calculation: "$calc()"` |
| `$calc (2 + 2)` | `format puts a space before a calculation: "$calc (2 + 2)"` |
| `$calc(2 ^ 3)`, `$calc(5 % 2)` | `format writes an operator a calculation does not have: "$calc(2 ^ 3)"` |
| `$calc((1 + 2))` | `format writes parentheses inside a calculation: "$calc((1 + 2)"` |
| `$calc(-1 + 2)` | `format writes a minus with nothing before it: "$calc(-1 + 2)"` |
| `$calc(* 2)` | `format starts a calculation with an operator: "$calc(* 2)"` |
| `$calc(1 +)` | `format ends a calculation with an operator: "$calc(1 +)"` |
| `$calc(1 + * 2)` | `format writes two operators in a row: "$calc(1 + * 2)"` |
| `$calc(1 2)`, `$calc(a b)` | `format writes two operands with no operator: "$calc(1 2)"` |
| `$calc(1, 2)` | `format writes a comma inside a calculation: "$calc(1, 2)"` |
| `$calc($contextTokens)` | `format writes a dollar sign inside a calculation: "$calc($contextTokens)"` |
| `$calc(a\b)` | `format writes a backslash inside a calculation: "$calc(a\\b)"` |
| `$calc(path\|relative)`, `$calc(contextTokens\|group)` | `format puts a modifier inside a calculation: "$calc(path\|relative)"` |
| `$calc(.5)`, `$calc(5.)` | `format writes a decimal mark with no digit beside it: "$calc(.5)"` |
| `$calc(taiknr._saved * 2)`, `$calc(x.)` | `format writes a dot no name takes: "$calc(taiknr._saved * 2)"` |
| Any other character that is no name character, operator or whitespace, as in `$calc(cost × 100)`, `$calc(a = b)`, `$calc(contextTökens)` or `$calc(cost* 100)` with a zero-width space after `cost` | `format writes a character a calculation does not read (U+00D7): "$calc(cost × 100)"`, naming the first such character by its code point, `U+` followed by at least four uppercase hexadecimal digits and read whole, so 😀 is `U+1F600`, because the quote cannot show an invisible character |
| `$calc(1 + 2`, unclosed | `format never closes a calculation: "$calc(1 + 2"` |
| `$calc(contextTokens / 0)`, `$calc(contextTokens / 0.0)`, `$calc(contextTokens / 00)` | `format divides by zero: "$calc(contextTokens / 0)"` |
| a literal whose value `Number` reads as not finite, as a `2` followed by 308 zeros (a `1` followed by 308 zeros reads as 1e308 and loads): `$calc(contextTokens * 2000…)` | `format writes a number too large to calculate with: "$calc(contextTokens * 2000…)"`, quoting the piece as written |
| `$calc` with no `(` | Today's unknown-name sentence, naming `$calc`: a bare name is no piece |
| `$calc(nosuch + 1)`; `$calc(2x)`, `$calc(1e3)`, `$calc(0x10)` | Today's unknown-name sentence, naming the name it does not provide (`nosuch`, `2x`, `1e3`, `0x10`) |
| `$calc(1.5.3 + 1)` | Today's sentence for a name more than one namespace deep, naming `1.5.3` |
| A bare `$bar` with no `(`; `$bar()`; `$bar(1, 2)`; `$bar(1 2)`; `$bar(contextTokens +)`; `$bar (contextPercent)`; `$bar(contextPercent` | Today's sentences, unchanged in wording: `format writes a bar it cannot read: "$bar(contextTokens +)"` for a piece it cannot read, and for `$bar` with no `(` directly after it, the same sentence: `$bar` followed by whitespace and then `(` quotes from `$` to the first `)`, or to the format's end, as `$calc`'s space-before shape does (`"$bar (contextPercent)"`), and `$bar` followed by anything else quotes `"$bar"`, as today |
| A second bar in one format, `$bar(cost) $bar(cost * 100)` | `format draws a second bar: "$bar(cost * 100)"`, which replaces today's `names a second width-taking variable` and quotes the second piece as written |
| A second, different bar in another state, `$bar(100 * contextTokens / contextWindow)` | Today's second-bar sentence, which quotes the second piece as written |
| `$calc(1 + 1)` in a kind's text | `formats.miss puts a calculation in a plain format: "$calc(1 + 1)"`, naming the kind |
| `$timed(contextTokens + 1, 5)`, `$timed($calc(2 + 2), 5)` | Today's timed refusal, unchanged: the timed requirement already refuses every shape but one name and seconds |
| A modifier directly after `$bar(...)` | Today's bar-modifier sentence, now quoting the bar's piece as written, carried on its `Calculation`, instead of rebuilding it from a name: `format puts a modifier on "$bar(contextTokens / contextWindow * 100)": "\|bold"` |

Every malformed shape above, written inside `$bar(...)`, is refused with the bar's sentence quoting the `$bar(...)` piece from `$` to its first `)`. A shape that is a name's fault (an unknown name, a digit-led name, a name more than one namespace deep) keeps today's sentence naming the name wherever it sits, and the two literal sentences, a number too large and a zero divisor, keep their own wherever they sit, so `$calc(taiknr.nosuch + 1)` and `$bar(taiknr.nosuch / 2)` both name the name. Because every piece ends at its first `)`, a nested `(` is quoted only up to that `)`: `$calc((1 + 2))` quotes `"$calc((1 + 2)"` and `$bar((contextPercent))` quotes `"$bar((contextPercent)"`, which is what today's bar refusal already writes.

**Which sentence a piece gets.** When a piece has more than one fault, the first one found is the one reported, in three passes.

1. **Its extent.** With no `)` after the `(` it never closes. With only whitespace between its parentheses it is empty.
2. **Its characters and tokens, left to right.** The first fault wins: a character no token takes (`^`, `%`, `(`, `,`, `$`, `\`, `|` or a `.` no match takes, each with its own sentence, and any other character with the catch-all sentence); a `-` where the first operand belongs, which is the minus sentence; any other operator where the first operand belongs; an operator directly after another operator, a `-` included, which is two operators in a row; two operands with no operator; and an operator at the end.
3. **Its names and literals, left to right.** Today's sentences for an unknown name, a digit-led name and a name more than one namespace deep come first. The literal checks come last.

In an instrument's format, `$calc` followed by whitespace and then `(` is the space-before shape. `$calc` followed by anything else is a bare name and takes today's unknown-name sentence. So `$calc(1 * -2)` is two operators in a row, `$calc(-1 ^ 2)` is the minus sentence, `$calc( )` is empty, `$calc(nosuch +)` ends with an operator, `$calc(nosuch / 0)` names `nosuch`, and `Use $calc (beta)` puts a space before a calculation. Each of the six is pinned in `tests/format.test.ts` with its sentence.

Two consequences of the table: the hint at `format.ts:262` stops saying a bar holds only a name, becoming `a bar is written $bar(name) or $bar(calculation)`, and its four pins change with it; and a calculation's refusal in a kind's text is the plain-format refusal, which is the one home of "no visual and no calculation in a plain format".

### The overlay's Calculations group

Modifiers gains a sixth group, `Calculations`, which sits after `Number`, in the painting's `teal`, which `Variables` already uses for `Messages` and Modifiers does not use yet (`owner-rulings.md` R8). The group is one row:

| `write` | `looks like` | `meaning` |
| --- | --- | --- |
| `$calc(cost * 100)` | The live sample's cents, drawn through the format language | The session's cost in cents. |

`$calc(cost * 100)` is 17 columns by `visibleWidth`, so the `write` column keeps the 20 columns `$bar(contextPercent)` already needs and the 78-column layout does not change. Its one operand is Jefferson's `cost`, whose number is the session's dollars. The line calls `exampleAt` with `cost` and `$calc(cost * 100)`. The gate stays as it is: it gives an empty `looks like` with no live sample or when the registry does not know `cost` (`reference-modifiers.ts:137-141`). Whether `cost`'s text is known is judged by the binder's `drawn`, which renders nothing for an unknown operand (ruling 15). The entry copies as its written text, and the confirmation reads `✦ copied $calc(cost * 100)`. The page's note keeps naming only `$totalTokens` and `$model`. The four pins that count five groups change (Trap-13). The view needs no change and no test of its own for the new group: it selects any `line` entry and skips any `heading` entry (`isTableLine`, `components/reference/reference-view.ts:207-209`), and a copy takes a line's `name` and confirms its `shownName` (`:438`, `:358`), so the builder's `Calculations` heading and line are skipped and copied as every group's are. council-codebase C12's premise was wrong: the walk in `tests/reference-view.test.ts` reads a hand-built fixture.

### Plain formats, the timed piece and the word `calc`

A plain format refuses a `$calc(` piece as it refuses `$bar(` and `$timed(`, whatever values the composed set carries, naming the kind and quoting the piece; a bare `$calc` with no `(` stays a value name there. The narrow break (a composed set holding a value named `calc` whose text is followed by `(`) is allowed before 1.0 and is the proposal's fourth exception. `$timed(...)` needs no change: its requirement already refuses any shape but one name and seconds, and a regression pin keeps that refusal. A label never reaches the parser, so a `$calc` in a label renders as written.

### The documentation and the record

One new ADR, *A format calculates*, numbered next in `docs/adr/`. It records the delimited piece and the token rule with its one casualty, the operator set with no grouping, the one evaluator with its two answers beside `numberOf` and `percentDrawn`, the blanking loop as the only judge of a known text, the Boolean and throw unification, and the alternatives weighed below. It amends ADR 0024's one-name decision, its four-way reading of a provider's numeric reading, and its one-bar sentence, and ADR 0028's "a bar still draws it"; ADR 0028's "a format never parses a number out of text" stands, because a literal is a token in a piece and never a number read out of text.

| Page | What changes |
| --- | --- |
| `docs/formats.md` | A new Calculations section: the piece, the operators, precedence, no grouping or unary operator, the token rule and its casualty, one operand, the three answers and what each renders, the three causes of `?`, and a worked `$bar` example. The bar section's "one variable name goes between the parentheses", "no space", "a bar of the variable it names", "every format of it names the same variable" and "two different names are refused" become the argument, free whitespace between tokens, its identity and its clamp. The Boolean sentence in Number modifiers loses "while a bar still draws that 1". The refusal list gains a calculation's bullet, and its two bar bullets say a bar may hold a calculation and that two arguments are compared by their tokens. |
| `docs/configuration.md` | Thresholds' "the number the bar's variable carries" becomes the number the bar draws, a variable's or a calculation's; the two-bar warning and the refused-file list stop saying "bar variables"; `active` and `inactive`'s list of what a format may write gains a calculation. |
| `docs/extension-authors.md` | The `number` section's four outcomes: a throw is no number, so the bar draws 0 and the text and label stay, with one fault. The Boolean paragraph loses "a bar still draws that 1". The fault list's "A `number` that throws leaves the bar unknown" becomes the same. The `defaultFormat` bullet gains an older release's refusal of a default naming a calculation. |
| `README.md` | The Modifiers bullet names six groups and `Calculations`; the Formats link says the page covers calculations. |
| `ARCHITECTURE.md` | `format.ts`'s line gains the calculation and its evaluator; the Instrument paragraph's blanking rule becomes "no operand's text is unknown"; the Thresholds paragraph's "from the number the instrument's bar variable carries" becomes the bar's argument; the Visuals paragraph's `$bar(name)` becomes the bar's argument. |
| `AGENTS.md` | No change; Module & File Placement gives the reason. |

The version sentences docs use elsewhere ("needs Jefferson 0.19.0 or later") cannot be written for a feature with no release; they land with the release that ships it, and the Migration Plan records that hand-off.

### Alternatives weighed

- Undelimited operators between variables. Rejected: the shipped `$provider/$model` and `$contextPercent/$contextWindow` would divide, a user who never edited their settings would read `Context: 0`, and every `/`, `-`, `+` or `*` beside a variable would need a backslash (Trap 1; S4's alternative).
- Operators that act only when spaced. Rejected: whether a `/` divides would depend on spacing nobody can see, and `$contextTokens / $contextWindow` would stop showing two values (S4's alternative C).
- A lone-name exception in the bar. Rejected: `$bar(50)` would be an unknown name while `$calc(50)` is 50, one grammar would need two tokenisers, and it protects a provider no file outside this change writes (ruling 4, refusing ZO-1 and CAT-1).
- Refusing every digit-led token that is not a pure number. Rejected: it loses `$calc(9lives.x + 1)` and makes a calculation read `1.5x` differently from text (ruling 4).
- A parser dependency. Rejected: `expr-eval` has no patched release, `mathjs` is 9.5 MB with nine dependencies, and every candidate carries functions and member access that four operators do not need; the four operators are the platform's own (S13; `research-chidi.md` Q4).
- A leaf file for the arithmetic. Rejected: the parser must classify tokens by the one name grammar, which A60 forbids a leaf from importing, so a leaf would either move `NAME` or spell it twice, and it would join A60, the file pin and `ARCHITECTURE.md`'s exception list for a few dozen lines. Recorded here so a later change that finds `format.ts` too large has the reason and the cost in one place.
- Keeping the bar's Boolean and throw split. Rejected: it needs a second reader of the bar's number beside `numberOf`, and `$bar(x)` and `$bar(x + 0)` would disagree about one input (rulings 1 and 2).
- Refusing `$calc(` in a plain format only when `calc` is no value of the set. Rejected: an unconditional refusal is what the change already does for `$bar(` and `$timed(`, and the narrow break is allowed before 1.0 (ruling 12).
- Reserving `calc` so no provider namespace may use it. Rejected: `$calc.x` stays a provider's variable exactly as `$bar.x` does (ruling 12).

## Risks / Trade-offs

- **`$bar(1.5)` changes meaning where a provider names extension `1` and variable `5`.** → It is the proposal's third exception, named in the PR, the docs and the ADR; no shipped file, test, doc or archived example writes `$bar(` before a digit, so nothing in this repository changes.
- **A bar of a provider's flag draws empty instead of its 1%, and thresholds keyed on that 1 stop applying.** → The proposal's first exception; ADR 0024's amendment; B17's expectation changes under ruling 1, and `tests/configuration.test.ts` F3 stays because naming a flag still counts for `active`.
- **A throwing numeric reading no longer blanks the bar's instrument.** → The state is chosen at 0, the text and label stay, one fault is reported, and A6's expectation changes under ruling 2.
- **A malformed calculation rejects a document whole.** → It is loud on purpose, and its scope is step 4 of "A provider's names". The refusal names the instrument and quotes the piece, so the user can find it.
- **`?` has three causes and no fault.** → The docs name all three, and the Variables table's Number column lets a reader check each operand; nothing is recorded, as number modifiers record nothing for a missing number.
- **The published text depends on ICU.** → Every new string is pinned with `locale: en-US` in the one CI job, which runs Node 22 then Node 26, so a difference fails CI rather than a user's footer.
- **One more group and one more line could widen Modifiers or break its walk test.** → The example is 17 columns against a 20-column budget, and the view walks and copies the sixth group's entries as it does every group's (Decisions › The overlay's Calculations group).
- **A calculation in a provider's default is refused by an older Jefferson.** → The extension-author guide says so, and no release comes from this change, so no author sees the new default before the documentation does.
- **`format.ts` grows by a grammar and an evaluator.** → They are a tokeniser, an evaluator and the refusal wording that already lives there; the leaf alternative and its cost are recorded so a later change can take it deliberately rather than by drift.

## Migration Plan

1. No data migration and no change to the published contract: no key, no stored state, and no `exports["./instruments"]` type changes.
2. An older Jefferson refuses a calculation, or a bar argument it cannot read, as it refuses any unreadable format: the document for a document's own instrument, and that instrument alone for a provider's, because a fault goes to the instrument channel for a provided instrument and to the document channel otherwise (`configuration.ts:549-550`).
3. The extension-author guide says so, so an author supporting older releases keeps a calculation out of a `defaultFormat`.
4. No release comes from this change. `.github/workflows/release.yml` runs `on: push: branches: [main]` with no skip, so the branch stops at PR and PR review, and merging is Joel's later call (R5; Trap 14).
5. The live check uses a scratch agent directory and never edits `~/.pi/agent/pi-jefferson.json`.

Rollback is the PR's own revert: there is nothing to migrate back. Post-merge hand-off: the docs' version sentences ("needs Jefferson X or later") can only be written once a release exists, so they land with the release that ships this, and nothing else waits on the merge.

## Open Questions

None. `council.md`'s Design Obligations table is the one home of the questions design had to answer, and each is answered above.
