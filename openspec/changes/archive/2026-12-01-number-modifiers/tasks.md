# Tasks

Every test named below cites the label `redgreen-derek.md` recorded: where the check went red at
`9a36ff6` (the base) and green with the change in place. The labels are the spike's — A1–A18 for the
formatter, B1–B18 for the format language, C1–C10 for configuration and the locale, D1–D3 for Booleans,
E1 for the export pin — and a check already green at the base is called a pin where it appears.

Markdown documentation is not a task in this list. `design.md`'s "Post-merge hand-off" names every file
the docs pass writes after the implementation gate, and M34 keeps all of it out of `tasks.md`.

## File Boundary

### Create

- `extensions/jefferson/number-format.ts` — the one exported formatting function `formatNumber`, the
  `NumberSpec` type it consumes, and the four paths D7–D9 place (plain, notation, bytes, duration). It
  imports no file of this package and holds no modifier name.
- `tests/number-format.test.ts` — the formatter's own proof, one case per family with its locale named
  and its code points asserted (A1–A18).
- `tests/fixtures/machine-locale.ts` — the child-process fixture C10 spawns, which builds a binding
  with no locale argument, as `rendered()` does, over a configured `tokens` whose format is
  `$totalTokens|group`.
- `extensions/jefferson/components/instruments/spacer.ts` — the `spacer` declaration (7.0).

### Modify

No modified source file gains or loses a runtime export. The `pinned` array at
`tests/jefferson.test.ts:279-337` changes by `number-format.ts`'s row (1.2) and `spacer.ts`'s (7.0), and every helper 2.4,
2.5 and 4.3 add stays private to the source file it is written in.

- `extensions/jefferson/format.ts` — the eleven names in the one table with the slot and value each
  fills; slot filling and the four refusals at parse; the fold into one formatting at resolve; the
  number read from the answer the resolver already holds and, for a timed piece, from `timedPiece`'s;
  formatting before the mutation reduce and never into `arrived`; the locale on `ResolveOptions`; the
  `isBoolean` read.
- `extensions/jefferson/components/variables/variable.ts` — `InternalVariable.isBoolean?: (readings) =>
  boolean`, set by the adapter alone (D4).
- `extensions/jefferson/data/provider-fields.ts` — `declaredType(extension, field)`, the one new reader
  over the declarations it already holds (D4).
- `extensions/jefferson/components/instruments/instrument-binding.ts` — `adaptProvidedVariables` takes
  `declaredType` last, after `record`, and sets `isBoolean` beside `number`, only on a variable that
  declares a number; `instrumentBindings` takes the locale as a new trailing parameter after
  `configured` and hands it to every render's resolve options (D5).
- `extensions/jefferson/registration-listener.ts` — the second live closure over the one field store,
  `field => fields.declaredType(extension, field)`, beside `() => fields.view(extension)`
  (`:308-309`; D4).
- `extensions/jefferson/configuration.ts` — `locale` accepted, validated, canonicalised beside `rowGap`
  in `normalizeDocument`, and handed to the binding it already builds there; `readConfiguration`'s
  default-row binding passes none (D5).
- `extensions/jefferson/instrument-contract.ts` — `ContractVariable`'s doc comment only (3.4). No type
  changes (D3).
- `tests/format.test.ts` — B1–B18, the width test, the number-modifier-with-nothing-before-it case, and
  `rendered()`'s `locale` and `lookup` options.
- `tests/configuration.test.ts` — C1–C10.
- `tests/registration.test.ts` — D1–D3, and the four existing `adaptProvidedVariables` call sites
  (`:2265`, `:2281`, `:2381`, `:3280`) passing the new reader.
- `tests/jefferson.test.ts` — the `pinned` array at `tests/jefferson.test.ts:279-337` gains the row
  `["../extensions/jefferson/number-format.ts", ["formatNumber"]]` beside the `provider-fields.ts` row
  at `:295`, which satisfies the coverage assertion at `:353`; and a test that each number modifier is
  one entry of `format.ts`'s table and no other file holds one; and A60's list of files that import
  nothing of this package gains `number-format.ts`; the spacer pin row and the spacer row test (7.0).
- `extensions/jefferson/shipped.ts` — `spacer` joins `SHIPPED` after `blank` (7.0).
- `extensions/jefferson/components/row/width-plan.ts` — `CellMeasure.fills`'s comment names no instrument (7.0).
- `tests/instrument.test.ts` — the spacer test, and the shipped-set, label and default-render tests widened to twelve (7.0).
- `.github/workflows/ci.yml` — the one `check` job runs Node 22, then Node 26, then the tarball step.

### Delete

None. Nothing in this change removes a file.

## 1. The number formatter and its own proof

- [x] 1.1 Write `tests/number-format.test.ts` before any production code: one case per family, every
  locale named explicitly, and every space that is not U+0020 asserted as its code point. Cover A1
  grouping, A2 the platform's short form, A3 a notation grouped on request, A4 the long notation, A5
  the two-decimal bound, A6 a half on the third decimal on each path, A7 two decimals, A8 the 0–100
  percent scale, A9 US dollars, A10 accounting, A11 sign, A12 two number modifiers in either order,
  A13 whole-number rounding, A14 no negative zero, A15 duration, A16 duration's rounding before the
  split, A17 the byte ladder, A18 an exponential input against every spec (`redgreen-derek.md`,
  "A. The formatter").
  Test: A1–A18, red at the base as `ERR_MODULE_NOT_FOUND` because `extensions/jefferson/number-format.ts`
  does not exist.
  Boundary: `0`, `-0`, `-0.001`, `-0.0001`, `0.4` bytes, `1e-7`, `1e21`, `-1e21`, `Number.MAX_VALUE`,
  `Number.MIN_VALUE`, the petabyte cap at `1e18`, the empty chain through a spec that fills no slot, and
  `formatNumber` called with no locale at all.
- [x] 1.2 Create `extensions/jefferson/number-format.ts` with `formatNumber(spec, value, locale?)` and
  the `NumberSpec` type, assembling the platform's options from the six slots: `useGrouping` is `true`
  whenever `group` is written, beside a notation too; otherwise it is left unset when a notation is
  written, so the notation's own grouping decides, and it is `false` on every other path; `long` mapped
  to `{ notation: "compact", compactDisplay: "long" }`; `plus` as `signDisplay: "exceptZero"`; a
  written digit count replacing the style's decimals exactly; `accounting` setting the accounting currency sign
  and, with no `currency`, dropping the currency part and any part beside it holding only whitespace;
  the `style` slot's `currency` as `{ style: "currency", currency: "USD" }`, the code one named constant
  (design Non-Goals), and its `percent` as `{ style: "unit", unit: "percent" }`, never the per-cent
  style, which multiplies by 100 (D7); and, where no digit count is written and no notation, a style's
  own decimals for money and at most two fraction digits elsewhere, with a trailing zero dropped (D6);
  the single rounding step read back in en-US with grouping off; and no path writing `-0`. Until 1.3
  and 1.4 add their paths, a spec whose `style` is `bytes` or `duration` takes the plain path and
  passes no `style` to the platform, which refuses both values with a `RangeError` (measured on Node
  22.22.0 and 26.13.1). After 1.2, A15–A17 are therefore red at their assertions: `66` where `1m 6s`
  is expected, and `1337` where `1.34 kB` is. `NumberSpec` is an `export interface` with one optional
  `readonly` member per slot in D1. Each member holds D1's
  Value column as a string literal, except `digits`, which holds the number `0` or `2`. An unfilled slot
  is an absent key, never `undefined`. The signature is `formatNumber(spec: NumberSpec, value: number,
  locale?: string): string`. `tests/jefferson.test.ts`'s scan forbids `toUpperCase`, `toLowerCase`,
  `toLocaleUpperCase` and `toLocaleLowerCase` in every shipped file, this one included. In the same
  task add the file's exact export keys, `["formatNumber"]`, to the `pinned` array at
  `tests/jefferson.test.ts:279-337`, as the row `["../extensions/jefferson/number-format.ts",
  ["formatNumber"]]` beside the `provider-fields.ts` row at `:295`, which satisfies the coverage
  assertion at `:353` (M33). Its header records the Node and ICU versions its strings were checked
  against, as `data/notice.ts` records pi's pin (D13). Before creating the file, and beside that pin
  row, extend A60 in `tests/jefferson.test.ts:371-388`: add `join(root, "number-format.ts")` to its
  `files` after `join(root, "thresholds.ts")`, raise its guard to
  `assert.ok(files.length > 3, "the visuals, the reader and the number formatter are the files read")`,
  retitle it "A60 a visual, the threshold reader and the number formatter import nothing of this
  package", and replace its comment with:

  ```ts
  // The bar is a visual another file mixes in, the reader is the innermost rule in the change, and
  // the number formatter is the leaf the format language calls: each must depend on the platform
  // alone, so none can reach a row, a host or a settings path (ADR 0009; design DEC-1, DEC-3; the
  // number-modifiers design, "Dependencies run one way"). The check reads the files rather than their
  // exports, because a relative import is what would couple them.
  ```

  Test: A1–A14 green, except A6's byte and duration halves and A14's duration and byte families, which
  land with those paths in 1.3 and 1.4; E1 green, red at the base as `ERR_MODULE_NOT_FOUND`, because
  the file the new row imports does not exist, and with the file present and the row absent the pin
  reports `a shipped file the pin does not cover` over `['../extensions/jefferson/number-format.ts']`
  (`redgreen-derek.md`, "E. The export pin"). A60 is green with the extended check, and red before the
  file exists as `ENOENT … number-format.ts`.
  Boundary: as 1.1, for the plain, notation, style, digit-count, sign and accounting paths.
  Boundary behaviour: the function refuses nothing, throws nothing and writes no `NaN`; a caller that
  hands it a spec the parser accepts always gets text. It records no log event, and this change adds
  none (D11, `design.md` Observability).
  Shown catching its mistake: the spike's first deliberate break returned a negative zero unchanged and
  its second rounded every notation to two decimals, and A10 and A14 went red for the first while A5
  and A6 went red for the second (`redgreen-derek.md`, Deliberate breaks); and a relative import in
  `number-format.ts`, such as one from `./format.ts`, turns A60 red as `…number-format.ts imports
  ./format.ts`.
- [x] 1.3 Add the duration path: the number read as seconds, split into days, hours, minutes and seconds
  after the rounding step, each part that is not zero written with the platform's narrow unit and the
  parts joined with the platform's narrow unit list, the sign on the first part, `sign`'s plus included,
  and `group`'s separators in each part's number, the digits of the seconds part alone set by a written
  digit count, and a duration that rounds to zero rendering its seconds part alone.
  Test: A15 and A16 green, red after 1.2 at their assertions, before the duration path exists (at the
  base the whole file fails on import, 1.1) (`redgreen-derek.md`, "A. The formatter").
  Boundary: `0`, `45`, `66`, `66.75`, `59.999`, `59.6` under `round`, `3725`, `90000`, `-66`, `-0.001`,
  a day or more, a written digit count beside the modifier, and, as assertions in A15 in en-US, `66`
  under `sign` rendering `+1m 6s`, `-66` under `sign` rendering `-1m 6s`, `0` under `sign` rendering
  `0s`, and `1e9` under `group` rendering `11,574d 1h 46m 40s`.
- [x] 1.4 Add the byte path: the number scaled by 1000 from the byte to at most the petabyte while the
  number, rounded as it will be shown, is 1000 or more, written with the platform's short unit for the
  locale, the magnitude scaled and the sign kept, `sign`'s plus included, with `group`'s separators.
  Test: A17 green, red after 1.2 at its assertions, before the byte path exists; A14's byte family and
  A6's byte half go green with it (`redgreen-derek.md`, "A. The formatter").
  Boundary: `0`, `0.4`, `512`, `1337`, `-1337`, `2675`, `-2675`, `995000`, `999994`, `999999`,
  `999.999`, `999600` under `round`, `1e18`, a locale whose unit and separator differ (de-DE), and, as
  assertions in A17 in en-US, `1337` under `sign` rendering `+1.34 kB`, `0` under `sign` rendering
  `0 byte`, and `1e18` under `group` rendering `1,000 PB`.
- [x] 1.5 Prove every path on an input whose shortest string is exponential or extreme: each of the
  eleven specs renders text for `1e-7`, `1e21`, `-1e21`, `Number.MAX_VALUE` and `Number.MIN_VALUE`, in
  en-US and with no locale, with no throw and no `NaN`.
  Test: A18 green. At the base the file fails on import (1.1). A18 turns red if any path writes `NaN` or
  throws on an extreme input, as a duration split by subtraction does on `Number.MAX_VALUE`
  (`redgreen-derek.md`, "A. The formatter").
  Boundary: the absent-locale case, which a formatter built with `[locale]` throws on, and `1e-7`, which
  renders `0 byte` and `0s`.
- [x] 1.6 Close the group: `pnpm typecheck` clean and `pnpm test` green, the suite being the base's 861
  plus this group's cases.
  Boundary: none.

## 2. The one table and the format language

- [x] 2.1 Write the new cases in `tests/format.test.ts` before any production code: B1–B18, a format
  that writes a number modifier rendering the same text at width 0 and at width 200, and the case for a
  number modifier with nothing before it; and widen `rendered()` with two options:
  - `locale?: string`, passed as `instrumentBindings`' fifth argument;
  - `lookup?: VariableLookup`, defaulting to a fresh `lookupWith()`, used for both `parseFormat` and
    `instrumentBindings`.

  In the same task, and still before any production code, write C7, C8 and C9 in
  `tests/configuration.test.ts`, and D3 in `tests/registration.test.ts`. They need no locale and no
  Boolean. At the base each is red as `redgreen-derek.md`'s C and D tables quote:
  - C7, the document rejected as an unknown modifier name;
  - C8, no fault recorded;
  - C9, no fault and both instruments rendering;
  - D3, refused as `… names neither a modifier Jefferson implements nor … "|currency"`.

  After 2.3 they are red at their assertions, because the chain parses with no refusal. They go green
  with 2.4.

  The width test renders each of `$totalTokens|compact`, `$contextPercent|percent`,
  `$cost|currency|accounting`, `$totalTokens|bytes` and `$cost|duration` through
  `rendered("model", format, { readings, width, locale: "en-US" })`, with `readings` set to `{ ...seed,
  totals: { input: 117986, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0.0973 } }`. For each format it
  asserts that the width-0 text equals the width-200 text.

  Two rules for building a provider's variables:
  - A case that needs a provider's variable with the adapter's guard builds it with
    `adaptProvidedVariables(extension, declarations, () => ({}), fault => faults.push(fault))` and hands
    the result to `lookupWith`'s provider set. B14 is that case, for the reading that throws and the
    reading that answers `NaN`.
  - Every other case that needs a provider's variable hands `lookupWith` a provider set of plain
    variables. B2, B16 and the colour case in B10 are such cases. B9 and B17 are such cases too: each
    builds taiknr's `recallRunning` as a plain variable whose text is `deciding`, whose `number` answers
    1 and whose `isBoolean` answers `true`. Neither can use the adapter, which sets `isBoolean` only
    from 3.3, while B9 must be green from 2.3.

  The import line from `instrument-binding.ts` widens to bring in `adaptProvidedVariables`. Until 2.2
  adds `isBoolean`, `pnpm typecheck` also reports that member on B9's and B17's literals (TS2353), and
  until 2.5 adds the parameter it reports the fifth argument; `node --test` still runs the cases, and
  they are red at their assertions. B15 and B17 are pins, green at the base; the other sixteen are
  red, most of them as `format names neither a modifier Jefferson implements nor a foreground colour of
  the theme: "|group"`, B3 (`$path|group|relative`) as the refusal naming `"|group"` where the check
  expects `format names neither a modifier Jefferson implements nor a foreground colour of the theme:
  "|relative"`, and B5 as that refusal where the check expects
  `format cannot apply |percent and |currency: a chain takes at most one style`.
  Test: B1–B18 at the base, quoted above; the width test red at the base, because every one of its five
  formats names a modifier that is unknown; and the nothing-before-it case red at the base as
  `format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|round"`,
  green with 2.3.
  Boundary: a variable with no number, `null`, a non-finite, a Boolean, literal text, literal digits, an
  unknown text beside a known number, a provider's `-0`, a hidden timed piece, `$bar(...)` with a
  modifier, `decimal2`, a form a variable declares, written after a number modifier
  (`$path|group|relative`), a form on a variable that carries no number (`$path|relative|group` with the
  directory `/a/b` under the home `/a` renders `~/b`), as an assertion in B2, the two orders of one pair
  of number modifiers, and, in B1 with the total at 117986 in en-US, `$totalTokens $totalTokens|group`
  rendering `118k 117,986` and `$totalTokens|compact $totalTokens|group` rendering `118K 117,986`. B5's
  chains each carry their exact refusal: `$cost|duration|compact` →
  `format cannot apply |duration and |compact: duration splits its own number and a notation would scale
  it again`; `$cost|long|duration` → `format cannot apply |long and |duration: duration splits its own
  number and a notation would scale it again`; and `$cost|bytes|compact|accounting` →
  `format cannot apply |bytes and |compact: bytes scales its own number and a notation would scale it
  again`; and three chains carrying one refusal, `format cannot apply |percent and |currency: a chain
  takes at most one style`, whatever the chain's subject: `$model|percent|currency`, on a variable that
  carries no number; `via|percent|currency $model`, on literal text; and
  `$timed(contextPercent, 5)|percent|currency`, after a timed piece.
- [x] 2.2 Add `InternalVariable.isBoolean?: (readings) => boolean` to
  `extensions/jefferson/components/variables/variable.ts`: an optional member the adapter sets and
  Jefferson's own variables never carry (D4).
  Test: none. The member is a type, and `pnpm typecheck` is its check. What reads it is proven by B9
  under 2.5's third deliberate break and by D1 and D2 (3.3).
  Boundary: a variable carrying no member, a member answering false, and a member answering true.
- [x] 2.3 Before adding the entries, add this test to `tests/jefferson.test.ts`, beside "every modifier
  name is spelled once, in format.ts's table":

  ```ts
  test("every number modifier is one entry of format.ts's table, and no other file holds one", () => {
    // The eleven names are also Intl option and slot values number-format.ts must spell, so the check
    // is keyed to the table entry, not to the bare name.
    const root = join(import.meta.dirname, "..", "extensions", "jefferson");
    const files = sourceFiles(root);
    assert.ok(files.length > 20, `the shipped files are read: ${files.length}`);
    for (const name of ["group", "compact", "long", "currency", "percent", "bytes", "duration", "round", "decimal", "sign", "accounting"]) {
      const entry = `["${name}", {`;
      const holding = files.flatMap(path => {
        const count = readFileSync(path, "utf8").split(entry).length - 1;
        return count === 0 ? [] : [`${path.slice(root.length + 1)} x${count}`];
      });
      assert.deepEqual(holding, ["format.ts x1"], name);
    }
  });
  ```

  Then add the eleven names to the one table in `extensions/jefferson/format.ts`, one line each,
  `{ written, fills: { slot: value } }` with the slot and value D1's table gives, and give `Modifier` its
  number variant. The table stays the one map parsing, validation and rendering read, and Jefferson's
  names stay ahead of a theme foreground colour (ADR 0021).
  Test: B3, B7, B8, B9, B11 and B18 go green, each red at the base at its assertion as an unknown name.
  B3 and B11 go green because their own refusals are reached once the names are in the table. B7, B8, B9
  and B18 go green because each asserts that a number modifier leaves a text alone, which holds before
  the fold exists. B15 stays green, as it was at the base, where it is a pin. The one-table test is red
  at the base as `[]` where `['format.ts x1']` is expected for `group`; and the nothing-before-it case
  is green (`redgreen-derek.md`, "B. The format language").
  Boundary:
  - A name a form also declares is held by the existing 'An extension's variable in another instrument'
    (`tests/configuration.test.ts:2319`) and 'A6 a provided form renders through its resolver'
    (`tests/registration.test.ts:1414`), whose provider forms `compact` and `percent` still win
    (ADR 0021).
  - A theme foreground of the same name: none. No foreground token of pi 1.4.0 is one of the eleven
    names (M19). The parser reads the table before a theme colour (`format.ts:270-274`), and 'dim keeps
    its meaning where the theme carries a dim colour too' (`tests/format.test.ts:460`) holds that order
    for a table name a theme carries.
  - A name written twice belongs to 2.4.
  Shown catching its mistake: a second Map-shaped table of the names, in `number-format.ts` or in
  `format.ts`, turns it red.
- [x] 2.4 Fill the slots while parsing and refuse a chain that cannot apply, through the one refusal the
  unknown-name path already raises, so the message body is
  `cannot apply |A and |B: <reason>` with both names in the order the format wrote them and the reason
  one of `a chain takes at most one style`, `a chain takes at most one notation`,
  `a chain takes at most one digit count`, `bytes scales its own number and a notation would scale it
  again` when the style is `bytes`, `duration splits its own number and a notation would scale it again`
  when the style is `duration`, `accounting is written beside |currency or beside no style`, and
  `the platform writes no parentheses beside a notation`. Each rule is checked as each name is added:
  first the slot clash, then the cross-slot rules in the order D1 lists them. The first rule broken
  refuses the chain and names the earlier-written name it conflicts with, then the name being added.
  The existing prefixes (`format `, the instrument's name, `… 's default format`) and the join's
  `settings-parse` fault with `; it renders blank` carry it unchanged (`redgreen-derek.md`, My calls).
  Test: B5, C7, C8, C9 and D3 green, red at the base and after 2.3 at their assertions.
  Boundary: a name written twice, which is no clash; a slot filled twice with the same value; one chain
  for each of the four cross-slot rules: notation beside bytes, notation beside duration, accounting
  beside a style other than currency, accounting beside a notation; a clash on a variable that carries
  no number, on literal text, and after `$timed(...)` (B5), which the requirement's "whatever its
  subject" sentence names; a document refused whole (C7), a provided instrument the document configures
  refused alone (C8), a clash found when the extension registers (C9), and a provider's default format
  refused as `unparseable-default-format` (D3).
- [x] 2.5 Fold a chain's number modifiers into one formatting at resolve and apply it once: read the
  number from the answer the resolver's own lookup already returned for the piece's text, and a timed
  piece's from the answer `timedPiece` returned, only while the piece shows; ask the variable's
  `isBoolean` first, and when it answers true treat the piece as having no number without calling
  `number`; otherwise treat an answer that is not finite as no number (D3); format before the mutation
  reduce and leave `arrived` untouched, so the variable's own colour still reads the text it handed
  out. The number is held by the variable's name, not by the text map's name-and-form key. It is read
  the first time a piece that writes a number modifier asks for it, and every such piece of that
  variable reads it, whether or not an earlier piece resolved the same text. `ResolveOptions` gains
  `readonly locale?: string`, spread in only when present. `instrumentBindings` in
  `components/instruments/instrument-binding.ts` takes `locale?: string` as a new trailing parameter
  after `configured`, and hands it to every render's `ResolveOptions`. Every caller in this repository
  passes none and stays as it is, except `rendered()` (2.1) and `normalizeDocument` (4.3).
  Test: B1, B2, B4, B6, B10, B12, B14 and B16 go green, red at the base at their assertions
  (`redgreen-derek.md`, "B. The format language"); B7, B8, B9 and B18, green since 2.3, stay green,
  which proves the fold formats nothing where there is no number to format; the width test written in
  2.1 green; and the group's cases name their locale through `rendered()`'s `locale` option, which
  reaches the formatter through this parameter.
  Boundary: no number, `null`, a non-finite, a throwing reading, a Boolean, a hidden timed piece, a form
  whose text is the piece's text, a form whose variable carries no number, an unknown text beside a
  known number, and a colour and a style written on either side of a number modifier.
  Shown catching its mistake: the spike's third deliberate break ignored the Boolean mark in the
  resolver, and B9 goes red here (`redgreen-derek.md`, Deliberate breaks); and a resolver that
  clips a formatted piece to its render width turns the width test red on all five formats, because
  under those readings each renders at least two columns at width 200, while
  `tests/instrument.test.ts`'s comparison of the shipped defaults stays green under the same break.
- [x] 2.6 Prove that no chain the parser accepts is refused or throws: write each subset of the eleven
  names as one chain after a variable that carries a number, parse it, set the refused ones aside, and
  resolve the rest for `0`, `-0`, `2.675`, `1e-7`, `1e21` and `Number.MAX_VALUE` in en-US, de-DE,
  ar-EG and with no locale, asserting text with no throw and no `NaN`.
  Test: B13 green; in en-US, de-DE and ar-EG, red at the base at its assertion (`redgreen-derek.md`,
  "B. The format language"). B13 asserts that exactly 155 chains parse: the non-empty subsets of the
  eleven names M3's rules accept, a count written into the test and not read from the parser. The walk
  asserts that text renders, not which string, so the runner's own default serves the absent-locale
  case.
  Boundary: the absent-locale case, which only the walk reaches with every chain; the empty subset, which
  writes no number modifier and so is not a chain, leaving 155 subsets that can apply and not 156
  (`redgreen-derek.md`, the gap over the accepted count).
  Shown catching its mistake: two breaks each turn B13 red — a formatter built with `[locale]`, which
  throws a `TypeError` on the no-locale case; and a parser that refuses one legal pair (`sign` beside
  `accounting`), which leaves 143 chains, because every accepted chain that holds both names is refused.
- [x] 2.7 Close the group: `pnpm typecheck` clean and `pnpm test` green, with the base's 861 tests still
  passing unedited, which is what proves "a format that writes no number modifier renders byte for byte
  as it does today" (`redgreen-derek.md`, Pins). The notice path and `$bar(...)` need no change (D10),
  and their existing tests stay green.
  Boundary: none.

## 3. Which values are Booleans

- [x] 3.1 Write the new cases in `tests/registration.test.ts` before any production code: D1 and D2
  through the real `createRegistrationListener` and `createProviderFields`, so the Boolean answer is
  proven live rather than injected.

  D1 and D2 do not render through `registeredRow`. Its agent document `{ rows: [row] }` cannot carry a
  `locale`, and before 4.3 no document `locale` is read at all. Each builds what A8 builds
  (`tests/registration.test.ts:766-778`):
  - `createRegistry()`;
  - `createProviderFields(() => {})`;
  - `const faults = createFaultLedger();`, kept as a const rather than inlined in the listener's
    options, because D1 reads the ledger after the render;
  - `createRegistrationListener({ events, registry, faults, fields, repaint: () => {}, own: SHIPPED })`,
    handed `fakeTheme()` through `receiveTheme`.

  It posts the registrations on `jefferson:registration` and the field's value on `jefferson:update`. It
  renders `shippedInstrument("model")` configured as
  `{ parsed: parseFormat(lookup, format, check), style: {}, label: "" }` through
  `instrumentBindings(check, name => registry.variable(name), () => {}, configured, "en-US")`, which
  uses the fifth argument 2.5 adds. So `1,200` is asserted in en-US on any host.

  D1 carries one more assertion beside its `1,200`. taiknr declares the boolean field `recallRunning`
  and a variable of that name whose text is `deciding` and whose `number` throws, and the format
  `$taiknr.recallRunning|round` renders `deciding`. After the render,
  `faults.open(message => told.push(message))` leaves `told` empty. That assertion is red at the base as
  the format being refused, like the rest of D1, and after 2.5 it is red at `told`: the adapter sets no
  `isBoolean` yet, so the guarded `number` runs and records
  `taiknr's variable recallRunning's number threw`.

  The file's import lines widen to bring in `instrumentBindings`, `parseFormat` and
  `shippedInstrument` (`./shipped-instrument.ts`).

  Test: D1 and D2 red at the base as the format being refused.
  Boundary: a field declared `number`, a field declared `boolean`, a name that is no field of the
  extension, an extension that has declared no field at all, a boolean field a later registration
  declares, and a flag whose numeric reading throws.
- [x] 3.2 Add `declaredType(extension, field)` to `extensions/jefferson/data/provider-fields.ts`:
  `declaredType(extension: string, field: string): FieldType | undefined` on the `ProviderFields`
  interface, with `FieldType` taken from `data/field-value.ts`. It answers `undefined` where the
  extension declared no such field. It reads the declarations the store already holds and merges;
  `view()` keeps returning values alone.
  Test: D1 and D2 go green with 3.3, which reads it.
  Boundary: an undeclared field, a declared number, a declared boolean, and an extension with nothing
  declared.
- [x] 3.3 In `extensions/jefferson/components/instruments/instrument-binding.ts`, take
  `declaredType: (field: string) => FieldType | undefined` as `adaptProvidedVariables`'s last
  parameter, after `record`. It sets `isBoolean` beside `number`, only on a provided variable that
  declares a number, and answers per render from the live reader. `registration-listener.ts` hands it
  `field => fields.declaredType(extension, field)` beside `() => fields.view(extension)` (`:308-309`).
  Every existing call moves by the one argument in the same task: the four in
  `tests/registration.test.ts` (`:2265`, `:2281`, `:2381`, `:3280`), and B14's `adaptProvidedVariables`
  calls in `tests/format.test.ts`. Each of those calls passes `() => undefined`, because none of those
  cases reads `isBoolean`. `startup.ts` and `registration.ts` are not touched (D4).
  Test: D1 and D2 green, red at the base at their assertions, and D1's throwing-flag assertion, written
  in 3.1, goes green here.
  Boundary: a provided variable that declares no number, which gains no member; a field a later
  registration declares, which applies from the next render; and the bar's own read of the number, which
  is unchanged. No log event is added here: a numeric reading that throws or answers a non-number is
  recorded once under that variable's scope by the guard the adapter already owns, and a Boolean answers
  from the field store with no provider code run (D3, M14).
  Shown catching its mistake: apply 2.5's break again once this task is in place, so the resolver
  ignores `isBoolean`, and D1 and D2 go red (`redgreen-derek.md`, Deliberate breaks, item 3); a
  resolver that calls `number` before asking `isBoolean` turns that assertion red, delivering
  `pi-jefferson: taiknr's variable recallRunning's number threw` (measured). Restore it afterwards.
- [x] 3.4 In `extensions/jefferson/instrument-contract.ts`, in `ContractVariable`'s doc block
  (`:33-34`), change 'the number a bar may draw' to 'the number a bar draws and a number modifier
  formats'. That doc block is the only comment that speaks of the `number` member (`:41`), which has
  none of its own. No type moves, and the published export keeps its target.
  Test: none.
  Verify: `pnpm typecheck` is clean. In `tests/jefferson.test.ts`, "the contract and field-value strip
  to nothing" (`:356`) and "every shipped file's exported keys are pinned, and registration is the only
  contribution surface" (`:277`, whose `instrument-contract.ts` row at `:302` lists no export) stay
  green. The packed file list and the load contract are checked only by `.github/workflows/ci.yml`'s
  step "The tarball and the load contract are what we expect", and a comment changes nothing that step
  reads.
  Boundary: none.
- [x] 3.5 Close the group: `pnpm typecheck` clean and `pnpm test` green.
  Boundary: none.

## 4. The document's locale and the machine default

- [x] 4.1 Create `tests/fixtures/machine-locale.ts`. It builds the binding the way `rendered()` in
  `tests/format.test.ts` does, with no locale argument. That is the binding `normalizeDocument` builds
  for a document that sets no `locale` (D5). The binding is over a configured `tokens` whose format is
  `$totalTokens|group`, and the fixture renders readings whose total is 3000. The fixture writes the
  rendered text to stdout and nothing else, then exits 0.
  Test: the fixture is what C10 spawns; it cannot be proved before C10 is written in 4.2.
  Boundary: it must survive an empty environment, which C10's last spawn runs.
- [x] 4.2 Write C1–C6 and C10 in `tests/configuration.test.ts` before any production code, each locale
  case naming its locale and every space that is not U+0020 asserted as its code point (M27). C10 spawns
  the fixture with `process.execPath`, because a spawn of `node` by name fails with `ENOENT` under the
  empty environment. Each spawn's `env` is exactly the environment named. C10 asserts each spawn's stdout
  and an exit status of 0. The six results were measured identical on macOS (Node 22.22.0 and 26.13.1)
  and on Linux (Node 22.22.0). Node 26 on Linux is first run by the `check` job on ubuntu.
  Test: C1, C2, C4, C5, C6 and C10 red at the base, most as the document being rejected because `|group`
  is unknown; C3 red as the document loading with no warning; C10 red as the child throwing the
  unknown-name refusal (`redgreen-derek.md`, "C. Configuration and the locale"). C10 is green as soon as
  it is written, because its code is group 2's binding with no locale argument; the break below shows it
  catching. C6 rides the join's re-parse. It is green as soon as it is written on a host whose default
  locale is en-US, and with 4.3 everywhere, because 4.3 makes its document's `"locale": "en-US"`
  decide. Both were red at the base.
  Boundary: a tag in another case (`de-de`, `en-us`), `en_US.UTF-8`, `xx`, `5`, `""`, a project document
  replacing the agent's, an instrument held for a namespace and bound at the join, and the six
  environments C10 spawns: `LANG=de_DE.UTF-8`, `LC_NUMERIC=de_DE.UTF-8` alone, `LC_ALL=C` beside `LANG=de_DE.UTF-8`,
  `LANG=C.UTF-8`, `LANG=de_DE.UTF-8@euro`, and an empty environment. It also covers `de-XX`, which
  the platform answers from `de`: it is accepted, and `$totalTokens|group` for 3000 renders `3.000`,
  as an assertion in C2.
  Shown catching its mistake: a formatter that passes `process.env.LANG` as its locale turns C10 red. The
  spawns under `LANG=de_DE.UTF-8`, `LC_ALL=C` beside `LANG=de_DE.UTF-8`, `LANG=C.UTF-8` and
  `LANG=de_DE.UTF-8@euro` exit 1 with a `RangeError` (measured on macOS with Node 22.22.0 and 26.13.1,
  and on Linux with Node 22.22.0).
- [x] 4.3 In `extensions/jefferson/configuration.ts`, read and validate `locale` beside `rowGap` in
  `normalizeDocument`, before `readInstruments` and `instrumentBindings` run, and pass the tag at
  `:766`. `locale` is read after `rowGap`'s check, so a document wrong in both is rejected for `rowGap`.
  A value is accepted when it is a string, `Intl.getCanonicalLocales` accepts it, and
  `Intl.NumberFormat.supportedLocalesOf([canonical])` returns a non-empty list; that canonical form is
  the one used. The string check runs first. It rejects `5` (which `getCanonicalLocales` answers with
  `[]`), `null` (on which it throws `TypeError`) and an array (which it accepts). The `RangeError` that
  `getCanonicalLocales` throws for a malformed string (`en_US.UTF-8`, `""`) is caught and becomes the
  same rejection, because `readConfiguration` rethrows anything that is not a `RejectedConfiguration`
  (`configuration.ts:939`) and `startup.ts:149` would then install no footer. Every rejection is
  `locale must be a language tag such as "en-US": ${JSON.stringify(value)}`, as `rowGap` writes its
  value. The tag is validated at this boundary and nothing re-reads it later; no log event is added,
  because the existing document-rejection report carries the message (D5, D11).
  Test: C1, C2, C3, C4 and C5 green, red at the base at their assertions.
  Boundary: a number, `null`, an array, `""`, a POSIX tag, `en_US.UTF-8` and `""`, which hold the caught
  `RangeError`, an unsupported tag, a lower-case tag, `de-XX`, a tag the platform answers from a base
  language (C2), and no `locale` key at all, where the binding passes no tag and the platform's default
  decides.
  Shown catching its mistake: the spike's fourth deliberate break left the document's locale unhanded
  to the formatter, and C1, C2, C4 and C5 went red (`redgreen-derek.md`, Deliberate breaks).
- [x] 4.4 Close the group: `pnpm typecheck` clean and `pnpm test` green, with the machine-default case
  green in its own child process and the rest of the suite unaffected by the environment it runs in.
  Boundary: none.

## 5. The CI job that keeps the floor

- [x] 5.1 In `.github/workflows/ci.yml`, keep one job named `check`, because `main`'s ruleset requires the
  status check `check` and a matrix would report `check (22)` and `check (26)` instead. Its steps:
  - `actions/checkout@v7`, then `pnpm/action-setup@v4`, kept first and as they are, because `cache:
    pnpm` needs pnpm on PATH before setup-node;
  - `actions/setup-node@v7` with `node-version: 22` and `cache: pnpm`, then `pnpm install
    --frozen-lockfile`, `pnpm typecheck` and `pnpm test`;
  - a second `actions/setup-node@v7` with `node-version: 26` and no `cache`, because the store the first
    one restored serves it, then `pnpm test` again;
  - the step named "The tarball and the load contract are what we expect", kept as it is, last, on Node
    26 (D5, Migration Plan).

  Test: none. No GitHub run exists and none can be made from here (`redgreen-derek.md`, "Not verified").
  Verify: read the workflow step by step against the design's shape, and run the checks it carries by
  hand — `pnpm typecheck` clean and the whole suite green on Node 26.13.1 and on 22.22.0, one install
  serving both (`redgreen-derek.md`, "How the spike ran"). The first pull-request run is what proves the
  gate itself. The required status `check` blocks the merge if it fails, so it needs no separate
  observation.
  Shown catching its mistake: the Node 22 step catches what the Node 26 step cannot. Temporarily add to
  A15 an assertion that 3600 in de-DE renders `1h`, as ICU 78.3 writes it. The suite passes under Node
  26.13.1 and fails under 22.22.0, where ICU 77.1 writes `1 Std.` (measured on both). Remove the
  assertion afterwards, because no test pins a de-DE hour (`design.md`, Open Questions).
  Boundary: none.
- [x] 5.2 Close the group: `pnpm typecheck` clean and `pnpm test` green.
  Boundary: none.

## 6. The finished code proves every scenario

- [x] 6.1 Confirm no existing test's expectation changed and none was deleted. Apart from the added
  tests and cases and the added pin row, the diff's only edits to existing lines in `tests/` are:
  - `rendered()`'s `locale` and `lookup` options;
  - the import lines those cases widen;
  - the four `adaptProvidedVariables` call sites in `tests/registration.test.ts`;
  - A60's file list, its length guard, its title and its comment, which add `number-format.ts`.
  Test: the base's 861 tests, all still passing.
  Boundary: none.
- [x] 6.2 Rerun the two checks the design's Risks table rests on, against the finished code: the walk
  over every chain the parser accepts (B13), and the width-0-against-200 test over formats that write a
  number modifier (2.5).
  Test: B13 green, and that width test green.
  Boundary: as 2.6, including its count of 155, plus the formats that test names.
- [x] 6.3 Close the group: `pnpm typecheck` clean and `pnpm test` green on Node 26.13.1 and again on
  Node 22.22.0, the count being the base's 861 plus the change's new cases, with no failure on either
  ICU (`redgreen-derek.md`, "How the spike ran").
  Test: the whole suite on Node 26.13.1 and again on 22.22.0.
  Boundary: none.

## 7. The spacer instrument (R15)

- [x] 7.0 Add `spacer`: one declaration file `components/instruments/spacer.ts` (no label, empty
  default format, `fills: true`, `OFFERED_OPTIONS`) and one entry in `SHIPPED` after `blank`. Test:
  `tests/instrument.test.ts` "spacer renders nothing, reads no datum and fills at every reading", the
  shipped-set, label and default-render tests widened to twelve, and `tests/jefferson.test.ts` "a
  spacer pushes the next instrument to the row's edge with empty columns" plus the export pin row;
  first red was `jefferson.default.spacer` missing from the shipped names and the row's spare columns
  holding `blank`'s placeholder. The spelled-once guard skips an empty format, which has no words to
  spell. `CellMeasure.fills`'s comment in `components/row/width-plan.ts` names no instrument.

## 8. Joel's live observation

- [x] 8.1 **Joel's.** Watch it work on the real thing: with his own document, `$taiknr.contextTokens|group`
  reads `117,986` and `|compact` reads `118K`; `$taiknr.rewriteDollars|accounting` reads in parentheses
  while taiknr's rewrite figure is negative (-0.0973 reads `(0.10)`, R2); a document `locale` of
  `de-DE` reads German, and his formats that write no number modifier read exactly as they do today; a
  flag whose text is `deciding` still shows `deciding` and not `1`, and its bar still draws; and a row of
  `model`, `spacer` and `thinking` shows `thinking` at the right edge with empty columns between. This task is
  his, and this list's writer never ticks it: the conductor ticks it with his observation in his own
  words.
  Observed 2026-11-30 in Joel's own footer, after `/reload` on this branch: "spacer and number
  formatting 💥". His screenshot shows `208K/1M` (`|compact` on `$taiknr.contextTokens` and
  `$contextWindow`), `214K` and `4,971` (`|compact` and `|group` on taiknr counts), and `spacer` pushing
  the model and thinking instruments to the right edge.

## Scenario coverage

Every scenario the two deltas add or change is one row below. The Test column names the spike's label,
or the full title of a test this list adds. Where one test holds several scenarios, each scenario is its
own assertion and that assertion's message is the scenario's title, so the table can be audited against
the code.

| Requirement › Scenario | Task | Test |
|---|---|---|
| A modifier follows a variable or literal text › Chained modifiers | 2.5 | the existing `$provider\|bold\|underline` test and B4 |
| A modifier follows a variable or literal text › A name carried in two places | 2.3 | the new "every number modifier is one entry of format.ts's table, and no other file holds one" and the existing "every modifier name is spelled once, in format.ts's table" |
| A modifier follows a variable or literal text › A number modifier with nothing before it | 2.3 | the new `🧠 \|round $model` case in `tests/format.test.ts` |
| The string modifiers are capitalize, upper and lower › The dependency pi installs | 6.3 | the existing "the declared runtime dependency is the one the string mutations come from" |
| A number modifier formats the number a variable hands out › A count, formatted | 2.5 | B1 |
| A number modifier formats the number a variable hands out › The number, not the text | 2.5 | B1 |
| A number modifier formats the number a variable hands out › A percentage the variable already writes as text | 2.5 | B1 |
| A number modifier formats the number a variable hands out › A form whose variable carries a number | 2.5 | B2 |
| A number modifier formats the number a variable hands out › A form on a variable whose number is absent | 2.5 | B2, with the home `/a` the corrected scenario names |
| A number modifier formats the number a variable hands out › A form written after a number modifier | 2.3 | B3 |
| A number modifier on a value that has no number is ignored › A variable that carries no number | 2.5 | B7 |
| A number modifier on a value that has no number is ignored › A number the store has not reported | 2.5 | B7 |
| A number modifier on a value that has no number is ignored › Literal text | 2.5 | B7 |
| A number modifier on a value that has no number is ignored › Literal digits | 2.5 | B7 |
| A number modifier on a value that has no number is ignored › A provider's variable with no number | 2.5 | B7 |
| A number modifier on a value that has no number is ignored › A numeric reading that throws | 2.5 | B14 |
| A number modifier on a value that has no number is ignored › A numeric reading that is not a number | 2.5 | B14 |
| A number modifier cannot make known what the text leaves unknown › A known number beside an unknown text | 2.5 | B8 |
| A number modifier cannot make known what the text leaves unknown › An unknown level | 2.5 | B8 |
| A Boolean is not a number › A flag | 2.5 | B9 and D1 |
| A Boolean is not a number › A bar of a flag | 3.3, which leaves the bar's read unchanged | B17, a pin |
| A chain applies its modifiers by kind, not as written › Two number modifiers in either order | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › A colour written before a number modifier | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › A style written before a number modifier | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › A mutation after a short compaction | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › A mutation after a long compaction | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › Two mutations keep the order written | 2.5 | B4 |
| A chain applies its modifiers by kind, not as written › A number modifier that does nothing beside a mutation | 2.5 | B4 |
| Two number formattings that cannot both apply are refused › Two styles in one chain | 2.4 | B5 |
| Two number formattings that cannot both apply are refused › A style and a notation | 2.5 | B6 |
| Two number formattings that cannot both apply are refused › A notation beside a unit | 2.4 | B5 |
| Two number formattings that cannot both apply are refused › Two digit counts in one chain | 2.4 | B5 |
| Two number formattings that cannot both apply are refused › A digit count and a style | 2.5 | B6 |
| Two number formattings that cannot both apply are refused › Accounting beside a notation | 2.4 | B5 |
| Two number formattings that cannot both apply are refused › Sign beside accounting | 2.5 | B6 |
| Two number formattings that cannot both apply are refused › A name written twice | 2.5 | B6 |
| A refused chain names its instrument and its two modifiers › A document refused whole | 2.4 | C7 |
| A refused chain names its instrument and its two modifiers › One instrument refused alone | 2.4 | D3 |
| A refused chain names its instrument and its two modifiers › A provided instrument the document configures | 2.4 | C8 |
| A refused chain names its instrument and its two modifiers › A clash found when the extension registers | 2.4 | C9 |
| A number modifier after a timed piece formats its number › A rounded timed piece | 2.5 | B12 |
| A number modifier after a timed piece formats its number › A timed piece hides as it does today | 2.5 | B12 |
| group writes the locale's group separators › A count grouped | 2.5 | B1 |
| group writes the locale's group separators › A locale's own separators | 4.2 | C10, `LANG=de_DE.UTF-8` |
| group writes the locale's group separators › No other modifier groups | 2.5 | B1 |
| group writes the locale's group separators › A notation grouped on request | 2.5 | B6 |
| compact writes the platform's short form › A count, compacted | 2.5 | B1 |
| compact writes the platform's short form › A fraction below a thousand | 2.5 | B1 |
| compact writes the platform's short form › A locale whose short form writes a space | 1.2 | A2 |
| compact writes the platform's short form › A locale that abbreviates no thousands | 1.2 | A1 |
| A number shows at most two of its decimals › A long fraction | 1.2 | A5 |
| A number shows at most two of its decimals › Money keeps both decimals | 1.2 | A5 |
| A number shows at most two of its decimals › A fraction a compact notation rounds | 1.2 | A5 |
| A number shows at most two of its decimals › A fraction the notation keeps | 1.2 | A5 |
| A number shows at most two of its decimals › A digit count under a notation | 1.2 | A5 |
| A number shows at most two of its decimals › Money under a notation | 1.2 | A5 |
| decimal writes two decimals › A whole number | 1.2 | A7 |
| decimal writes two decimals › A negative fraction | 1.2 | A7 |
| decimal writes two decimals › A digit count in the name | 2.3 | B15, a pin |
| percent reads the number on the 0–100 scale › A percentage | 1.2 | A8 |
| percent reads the number on the 0–100 scale › A fraction of one percent | 1.2 | A8 |
| percent reads the number on the 0–100 scale › A locale's own per-cent pattern | 1.2 | A8 |
| currency writes US dollars › A cost | 1.2 | A9 |
| currency writes US dollars › A count of dollars | 1.2 | A9 |
| currency writes US dollars › A locale that puts the symbol last | 1.2 | A9 |
| accounting writes a negative in the locale's pattern › A negative cost | 1.2 | A10 |
| accounting writes a negative in the locale's pattern › A positive cost | 1.2 | A10 |
| accounting writes a negative in the locale's pattern › Beside currency | 1.2 | A10 |
| accounting writes a negative in the locale's pattern › A locale with no accounting pattern | 1.2 | A10 |
| accounting writes a negative in the locale's pattern › A locale whose brackets sit beside the number | 1.2 | A10 |
| sign writes a plus and no sign on zero › A positive number | 1.2 | A11 |
| sign writes a plus and no sign on zero › A negative number | 1.2 | A11 |
| sign writes a plus and no sign on zero › Zero | 1.2 | A11 |
| round writes the nearest whole number › A percentage rounded down | 1.2 | A13 |
| round writes the nearest whole number › A half | 1.2 | A13 |
| round writes the nearest whole number › Rounding a small negative to nothing | 1.2 | A13 |
| No number renders as negative zero › A rounded negative | 1.2 | A14 |
| No number renders as negative zero › A negative that keeps decimals | 1.2 | A14 |
| No number renders as negative zero › Accounting on a value that rounds to zero | 1.2 | A14 |
| No number renders as negative zero › Currency on a value that rounds to zero | 1.2 | A14 |
| No number renders as negative zero › A notation on a value that rounds to zero | 1.2 | A14 |
| No number renders as negative zero › Sign on a value that rounds to zero | 1.2 | A14 |
| No number renders as negative zero › Duration on a value that rounds to zero | 1.3 | A14 |
| No number renders as negative zero › A provider's negative zero | 2.5 | B16 |
| duration reads its number as seconds › A minute and six seconds | 1.3 | A15 |
| duration reads its number as seconds › Hours, minutes and seconds | 1.3 | A15 |
| duration reads its number as seconds › Less than a minute | 1.3 | A15 |
| duration reads its number as seconds › A locale's own units | 1.3 | A15 |
| duration reads its number as seconds › Zero | 1.3 | A15 |
| duration reads its number as seconds › A day or more | 1.3 | A15 |
| duration reads its number as seconds › A fraction of a second | 1.3 | A15 |
| duration reads its number as seconds › Two decimals on the seconds | 1.3 | A15 |
| duration reads its number as seconds › A value that rounds up a unit | 1.3 | A16 |
| duration reads its number as seconds › A rounded duration carries | 1.3 | A16 |
| duration reads its number as seconds › A negative duration | 1.3 | A16 |
| bytes scales its number by 1000 › A megabyte | 1.4 | A17 |
| bytes scales its number by 1000 › A kilobyte | 1.4 | A17 |
| bytes scales its number by 1000 › Below a kilobyte | 1.4 | A17 |
| bytes scales its number by 1000 › A locale's own unit | 1.4 | A17 |
| bytes scales its number by 1000 › Rounding to the next unit | 1.4 | A17 |
| bytes scales its number by 1000 › Just below the next unit | 1.4 | A17 |
| bytes scales its number by 1000 › Well below the next unit | 1.4 | A17 |
| bytes scales its number by 1000 › A rounded count of bytes | 1.4 | A17 |
| bytes scales its number by 1000 › Zero and a fraction of a byte | 1.4 | A17 |
| bytes scales its number by 1000 › A negative count of bytes | 1.4 | A17 |
| bytes scales its number by 1000 › The largest unit | 1.4 | A17 |
| long writes the platform's long notation › The long form in English | 1.2 | A4 |
| long writes the platform's long notation › The long form in German | 1.2 | A4 |
| Number modifiers follow the machine's locale › A German machine | 4.2 | C10, `LANG=de_DE.UTF-8` |
| Number modifiers follow the machine's locale › A locale variable the platform ignores | 4.2 | C10, `LC_NUMERIC=de_DE.UTF-8` alone |
| Number modifiers follow the machine's locale › `LC_ALL` over `LANG` | 4.2 | C10, `LC_ALL=C` beside `LANG=de_DE.UTF-8` |
| Number modifiers follow the machine's locale › A C locale with a codeset | 4.2 | C10, `LANG=C.UTF-8` |
| Number modifiers follow the machine's locale › A POSIX locale carrying a modifier | 4.2 | C10, `LANG=de_DE.UTF-8@euro` |
| Number modifiers follow the machine's locale › A machine with no locale | 4.2 | C10, an empty environment |
| A top-level locale overrides the machine's › An override | 4.3 | C1 |
| A top-level locale overrides the machine's › A POSIX spelling | 4.3 | C3 |
| A top-level locale overrides the machine's › A tag the platform does not support | 4.3 | C3 |
| A top-level locale overrides the machine's › A locale that is not a string | 4.3 | C3 |
| A top-level locale overrides the machine's › A tag written in lower case | 4.3 | C2 |
| A top-level locale overrides the machine's › A project's document | 4.3 | C4 |
| A top-level locale overrides the machine's › No override | 4.2 | C10 |
| A shipped instrument's default label renders as a configured label does › Every datum-showing instrument has a default label | 7.0 | the existing "the twelve shipped declarations own their names, defaults and foundational options" |
| Jefferson ships spacer, an instrument that fills and draws nothing › A spacer between two instruments | 7.0 | "a spacer pushes the next instrument to the row's edge with empty columns" |
| Jefferson ships spacer, an instrument that fills and draws nothing › A spacer reads nothing | 7.0 | "spacer renders nothing, reads no datum and fills at every reading" |
| Jefferson ships spacer, an instrument that fills and draws nothing › A mistyped name still shows | 7.0 | registration.test.ts placeholder tests, unedited |
| A number modifier changes the value's text alone › A variable's own colour | 2.5 | B10 |
| A number modifier changes the value's text alone › A bar beside a formatted number | 2.5 | B10 |
| A number modifier changes the value's text alone › A form's text decides blanking | 2.5 | B18 |
| A variable named for a boolean field counts as a Boolean › The recall flag | 3.3 | D1 |
| A variable named for a boolean field counts as a Boolean › A declared number is no Boolean | 3.3 | D1 |
| A variable named for a boolean field counts as a Boolean › A variable that is no field | 3.3 | D1 |
| A variable named for a boolean field counts as a Boolean › A boolean field a later registration declares | 3.3 | D2 |

Every scenario the three MODIFIED requirements carry unchanged from the living spec is held by the
base's existing tests, run unedited (6.1).

A scenario the table cannot place against an existing assertion gets a case in the task that owns its
requirement, and that task's Test line quotes its first red, as 2.1 quotes the others.
