# Research (Chidi): format-arithmetic

Scope: documentation and prior art for the four questions in `.pi/marbleization/format-arithmetic/brief-research-chidi.md`. I read `owner-rulings.md` and `plan-context.md` first. I did not design the solution or read the codebase. Facts are marked **verified** when I ran or fetched them myself, and **not verified** otherwise.

Runtime facts below came from running Node v22.22.0, v24.16.0, v26.8.1 and v26.13.1 via `fnm`. Node 22 ships ICU 77.1 and V8 12.4. Node 26.13.1 ships ICU 78.3 and V8 14.6.

## Summary

- Few statusline languages do arithmetic inside a format. tmux does, with one operator per `#{e|op:a,b}` and no precedence. Starship, Waybar and Polybar have no arithmetic in the docs I checked. Oh My Posh gets it from Go template functions (sprig), and Powerlevel10k gets it from zsh `$(( ))`. Liquid, Jinja and Handlebars each handle it differently (see Q1).
- For `+ - * /` with no `()`, the convention is the C/zsh/Jinja one: `* /` bind tighter than `+ -`, and both levels are left-associative.
- Node 22 and Node 26 gave identical output for every arithmetic and formatting case I tried, despite different ICU versions.
- A hand-written recursive-descent or Pratt parser for four operators is a few dozen lines. The npm options are heavy or have a poor safety record. `expr-eval` is unpatched (CVEs, no fix). `mathjs` has had several CVEs.
- Jefferson's own grammar has a hazard the brief hints at. `/` and `-` already appear as literal text (for example `$contextTokens|compact/$contextWindow|compact`). How an operator is told apart from literal text is the central open question. Prior art answers it by keeping arithmetic outside plain text (tmux, Oh My Posh, Liquid, Jinja) or by using whitespace-delimited shell syntax (zsh).

---

## Q1. Prior art

### tmux formats (`#{e|+:a,b}`)

- **Syntax**: `#{e|OP:left,right}`. `OP` is `+ - * / m` (or `%`, doubled as `%%` because of strftime) plus comparisons. An optional second field `f` selects floating point, and an optional third field sets decimals. [S1][S2][S3]
- **Telling operators from text**: the operator is a modifier argument, never inline text. The operands are expanded sub-formats separated by a comma. Literal `-` or `/` elsewhere in the format string is untouched.
- **Whitespace**: not relevant. There are no infix tokens.
- **Precedence**: none. Each `e` takes exactly two operands, and nesting `#{e|*:#{e|+:1,2},3}` is the only grouping. [S3]
- **Unary minus**: not an operator. Negative values come from `strtod` parsing of the operand text.
- **Number literals**: `strtod`. Integer mode (default) truncates the operands to `long long`. Floating-point mode is opt-in with `f`, where the default is 2 decimals. [S3]
- **Missing or non-numeric**: any parse failure makes the whole expression expand to an empty string. `strtod` must consume all of the operand, otherwise "expression left side is invalid" is logged and the result is `""`. The wiki says an unknown or missing variable is replaced with nothing. [S1][S3]
- **Division by zero**: in floating-point mode it is plain C `double` division. In integer mode the source shows the operands being truncated and then divided as `double` (`result = mleft / mright`), so it is not a crash. How the result prints for `1/0` I did not run, so that is **not verified**. [S3]

### Starship

- **Syntax**: `$variable`, `${scoped:name}`, `[text](style)` and `(conditional group)`. The pest grammar has only `text | variable | textgroup | conditional`, with no expression or operator rule. [S4][S5]
- Searching the Starship configuration docs for "arithm" and "calculat" found nothing (**verified** by grep on the docs README). So there is no arithmetic. Computed values come from `custom` modules that run shell commands.
- **Variable names**: `[a-zA-Z_][a-zA-Z0-9_]*`. Braces disambiguate (`${version}beta`). [S4]

### Oh My Posh

- **Syntax**: segment `template` strings are Go `text/template` extended with sprig. [S6][S7]
- Arithmetic is by function call, not infix: `add`, `sub`, `mul`, `div` (int64), `mod`, and float variants `addf`, `subf`, `mulf`, `divf` (float64). They accept two or more arguments. [S8][S9] A published theme uses `{{ (div ((sub .PhysicalTotalMemory .PhysicalFreeMemory)|float64) 1000000000.0) }}`. [S7]
- **Operators vs text**: unambiguous. Everything inside `{{ }}` is code, and everything outside is text.
- **Precedence**: none. Grouping is by parentheses or nested calls. sprig's `divf 10 2 4` is documented as `10 / 2 / 4`, so it is left-to-right. [S9]
- **Number literals and non-numeric values**: Go template literals. The sprig behaviour on a non-numeric input, or on integer division by zero, I did not verify, so it is **not verified**.

### Go `text/template` (the base of Oh My Posh)

- The package has comparison functions (`eq`, `lt`, ...) but no arithmetic operators. Arithmetic comes from added function maps such as sprig. [S10] (I did not find an arithmetic section in `text/template` docs; this is based on a search of the fetched page, which returned no arithmetic match.)

### Waybar

- Module `format` strings use `{name}` placeholders, for example `{capacity}%`. Waybar documents no arithmetic on them. Modules publish ready-made numbers (`{capacity}`, `{percentage}`). [S11][S12] **Absence claim**: I did not find arithmetic in the pages I read. I did not read Waybar's source.

### Polybar

- Formats use `%token%` labels and `<tag>` format tags, with width and truncation options such as `%output:0:15:...%`. I found no arithmetic in the Formatting and script-module wiki pages. [S13] Same absence caveat as Waybar.

### Powerlevel10k (zsh)

- P10k segments are zsh code, so arithmetic is zsh's `$(( ... ))`, which the P10k README itself uses (`${$((i%6))...}`, `$((COLUMNS-12))`). [S14]
- zsh arithmetic: C-like precedence. Highest to lowest: unary `+ - ! ~`, shifts, bit ops, `**`, then `* / %`, then `+ -`, then comparisons. Floating point is supported and constants are recognised by a decimal point or exponent. Whitespace is optional. [S15]
- **Operators vs text**: `$(( ))` delimits the expression. Outside it nothing is arithmetic.

### Liquid (Shopify)

- **Syntax**: filters chained with `|`: `{{ 5 | plus: 3 | times: 2 }}`. There are no infix operators. Each filter is one step, so the order is the pipeline order and there is no precedence. [S16]
- **Integer vs float**: `divided_by` returns the divisor's type. `5 | divided_by: 3` gives `1` (floor), and `20 | divided_by: 7.0` gives `2.857142857142857`. Docs advise `times: 1.0` to force float. [S16]
- **Non-numeric**: `Utils.to_number` returns `0` for `nil` and other non-numeric objects, and for strings uses a decimal regexp, falling back to `String#to_i`. So a missing or non-numeric value silently becomes 0. [S17]
- **Division by zero**: raises `Liquid::ZeroDivisionError`. [S17]

### Jinja

- **Syntax**: infix `+ - * / // % **` in `{{ }}` expressions. [S18]
- **Precedence** (from the parser): `parse_math1` handles `+ -`, then concat `~`, then `parse_math2` handles `* / // %`, then `parse_pow`, then `parse_unary`. All levels are left-associative loops. [S19]
- **Unary minus**: binds tighter than `**`, so `-2 ** 2` is `(-2) ** 2` in Jinja. Docs also say chained `**` is evaluated left to right, unlike Python. [S18][S19]
- **Missing values**: the default `Undefined` raises `UndefinedError` on `+ - * /` and on unary `-`. It can only be printed, iterated or tested for truth. [S20]
- **Whitespace**: not required.

### Handlebars

- No arithmetic in the built-in helpers. Docs say helpers "are the proposed way to add custom logic", and sub-expressions are `(helper a b)`. Math has to be registered by the host (`{{add a b}}`). [S21]

### Summary table

| Language | Inline infix in text? | Precedence | Missing/non-numeric | Division by zero |
|---|---|---|---|---|
| tmux `e` | no; `#{e\|op:a,b}` | none (binary only) | whole expression becomes `""` | C double division (not run) |
| Starship | no arithmetic | n/a | n/a | n/a |
| Oh My Posh | no; function calls | none | not verified | not verified |
| Waybar / Polybar | not found in docs | n/a | n/a | n/a |
| P10k/zsh | inside `$(( ))` | C-like | zsh rules (not checked) | not checked |
| Liquid | no; filter pipeline | none (sequential) | becomes `0` | raises |
| Jinja | yes, inside `{{ }}` | `* /` over `+ -`, left-assoc | raises on `Undefined` | not checked (Python raises) |
| Handlebars | none built in | n/a | n/a | n/a |

**Pattern across the prior art**: every system that does arithmetic separates it from literal text with delimiters (`#{e|..}`, `{{ }}`, `$(( ))`). None lets `-` or `/` in free text act as an operator. Jefferson's draft would be unusual in that respect, because `$a/$b` already appears in the wild as text. I did not find a statusline or template language that mixes inline infix operators into free text.

---

## Q2. Precedence with no parentheses

- **Standard convention**: `* /` before `+ -`, left to right within a level. Seen in zsh (`* / %` above `+ -`) [S15] and Jinja's parser (math2 nested inside math1, with `while` loops that build left-leaning trees) [S19].
- **Left associativity matters for `-` and `/`**: `10 - 3 - 2` is `5`, not `9`. `8 / 4 / 2` is `1`, not `4`. A right-recursive grammar written naively gets these wrong. Matklad's Pratt-parsing write-up explains binding power as the way to get associativity right. [S22]
- **Pitfalls met elsewhere**:
  1. *tmux and Liquid skip precedence entirely* by being binary or pipeline-sequential. Users then nest or chain, which is the cost of having no grouping. [S3][S16]
  2. *Without grouping, users cannot write `(a+b)/c`.* They can only reach the same value by rearranging, or not at all. Liquid's docs show workarounds (multiplying by `1.0` to change a type). [S16] This is a language limitation Joel's R3 accepts.
  3. *Unary minus.* Languages differ on how tightly it binds (Jinja binds it tighter than `**`, Python looser). With no `^` here the `-2 ** 2` question disappears, but `a - -b`, `a*-b` and a leading `-a` still need a stated rule. zsh lists unary `+ -` above `* /`. [S15][S19]
  4. *`a-b` is ambiguous when `-` is allowed inside names.* This is a known issue in hyphenated-identifier languages (CSS `calc()` requires spaces around `+` and `-`; I am recalling that from CSS specs and **did not re-fetch it**). Starship pins names to `[a-zA-Z_][a-zA-Z0-9_]*` and uses braces to disambiguate. [S4]
  5. *Type drift.* Liquid's integer division (`5 | divided_by: 3` is `1`) surprises users who expect `1.666...`. Jinja splits `/` and `//`. JavaScript has only floats, so `/` is true division. [S16][S18]
  6. *Modifier vs operator order.* Not seen in the prior art because none has post-fix modifiers like `|compact`. Whether `$a|compact/$b|compact` divides numbers first or formats first is a Jefferson-specific question (the owner's example in the brief formats each, then writes `/` as text).

---

## Q3. JavaScript number behaviour in Node 22 and Node 26

I ran the same script on Node 22.22.0, 24.16.0, 26.8.1 and 26.13.1. **The md5 of the full output was identical on all four** (the script covered the values below and `toFixed`, `JSON.stringify`, `toLocaleString`, and `Intl.NumberFormat` in `en-US` and `de-DE`, with `compact`, `percent` and `signDisplay: 'negative'`). So I found no Node 22 vs 26 difference for these cases. ICU differs (77.1 vs 78.3), so locale data outside my cases could still differ. That is **not verified**.

| Expression | `String()` | `toLocaleString('en-US')` / `Intl.NumberFormat` default | notes |
|---|---|---|---|
| `0.1 + 0.2` | `0.30000000000000004` | `0.3` | Intl rounds to 3 fraction digits by default. `toFixed(2)` gives `0.30`. `de-DE` renders `0,3`. |
| `0.1 * 3` | `0.30000000000000004` | `0.3` | |
| `10 / 3` | `3.3333333333333335` | | |
| `1 / 0` | `Infinity` | `∞` | `percent` style gives `∞%`. `compact` gives `∞`. `toFixed` gives `"Infinity"`. `JSON.stringify` gives `null`. |
| `-1 / 0` | `-Infinity` | `-∞` | |
| `0 / 0` | `NaN` | `NaN` | `percent` gives `NaN%`. `JSON.stringify` gives `null`. |
| `0 * Infinity`, `Infinity - Infinity` | `NaN` | | |
| `-0` (`0 * -1`, `-0 / 5`) | `0` | `-0` | `String(-0)` is `"0"`, but `Intl.NumberFormat` and `toLocaleString` print `-0`. `percent` gives `-0%`. `compact` gives `-0`. `toFixed(2)` of `-0` gives `0.00`. |
| `1 / -0` | `-Infinity` | | `-0` is observable only through division and `Object.is`. |
| `-0.4`, `maximumFractionDigits: 0` | `-0.4` | default `signDisplay` gives `-0` | rounding a small negative gives `-0`. `(-0.0001).toFixed(2)` gives `"-0.00"`. |
| `1e308 * 10`, `Number.MAX_VALUE * 2` | `Infinity` | `∞` | overflow becomes `Infinity` silently |
| `5e-324 / 2` | `0` | `0` | underflow to 0, no error |
| `1e21` | `1e+21` | `1,000,000,000,000,000,000,000` | `String` switches to exponent at 1e21. Intl prints digits. `compact` gives `1,000,000,000T`. |
| `1e-7` | `1e-7` | `0` | `String` uses exponent below 1e-6. Intl default rounds to `0`. |
| `2**53 + 1` | `9007199254740992` | | precision loss beyond 2^53 |

`signDisplay` (MDN): `"auto"` is the default and shows a sign for negative numbers "including negative zero". `"negative"` shows a sign "excluding negative zero". `"exceptZero"` hides the sign on zero. [S23] I confirmed on Node 22 and 26 that `signDisplay: 'negative'` formats `-0` as `0` and also formats `-0.4` with `maximumFractionDigits: 0` as `0`, while the default gives `-0` for both. `signDisplay: 'exceptZero'` on `-0` gives `0`.

Other JavaScript facts relevant to reading numbers (all **verified** by running on Node 22): `Number('')` and `Number(' ')` are `0`, `Number('0x10')` is `16`, `Number('1e3')` is `1000`, and `parseFloat('1,5')` is `1`. So `Number()` as a gate for "is this text numeric" accepts empty strings, hex and exponent forms.

---

## Q4. Safe evaluation without `eval` or `new Function`

### Techniques

- **Recursive descent with precedence levels**: one function per level (`expression` for `+ -` calls `term` for `* /` calls `factor` for a number or unary minus). Each level loops, which gives left associativity. This is the structure Jinja's parser uses. [S19]
- **Pratt (top-down operator precedence)**: a binding-power table and one loop. It extends cleanly if more operators come later. [S22]
- **Shunting-yard**: converts to postfix with an operator stack. It suits when a postfix evaluator is wanted. I did not fetch a source for it. (Standard algorithm, **not re-verified** here.)
- For four binary operators plus unary minus and no parentheses, the grammar is flat enough that a tokenizer plus two loops is sufficient. That is my own sizing estimate, not a documented number. Because the grammar has no `()`, there is no recursion depth to guard.
- None of the three evaluates host code. The risk in "safe" libraries comes from features such as property access, function calls and sandboxed `eval`, which a four-operator language does not have.

### Maintained npm options (registry data fetched 2026-12, **verified**)

| Package | Latest | Licence | Runtime deps | Unpacked size | Weekly downloads | Last release | Advisories (GitHub Advisory DB) |
|---|---|---|---|---|---|---|---|
| `expr-eval` | 2.0.2 | MIT | 0 | 146 KB | ~633k | 2019-09 | CVE-2026-12866 (critical, code execution), CVE-2025-13204 (high, prototype pollution), CVE-2025-12735 (high, unrestricted functions). **No patched version listed for `expr-eval`.** |
| `expr-eval-fork` | 3.0.3 | MIT | 0 | 153 KB | ~4.69M | 2026-02 | CVE-2025-13204 fixed in 2.0.2. CVE-2025-12735 fixed in 3.0.1. |
| `mathjs` | 15.3.0 | Apache-2.0 | 9 | 9.5 MB | ~5.63M | 2026-11 | CVE-2026-40897 and CVE-2026-41139 (high; fixed in 15.2.0). Earlier CVE-2020-7743 (prototype pollution), CVE-2017-1001002/3 (critical code execution), all fixed. |
| `jsep` | 1.6.0 | MIT | 0 | 390 KB | ~22.6M | 2026-10 | none listed. It is a parser only (produces an AST), so the caller writes the evaluator. |
| `filtrex` | 3.1.0 | MIT | 0 | 678 KB | ~820k | 2024-10 | none listed |
| `math-expression-evaluator` | 2.0.7 | MIT | 0 | 68 KB | ~4.17M | 2025-06 | none listed |
| `subscript` | 10.8.7 | ISC | 0 | 184 KB | ~31k | 2026-12 | not queried |
| `safe-eval` | 0.4.1 | MIT | 0 | 7 KB | ~29k | 2018-07 | six advisories, several critical sandbox breakouts, no patch. Not a candidate. |
| `expression-eval` | 5.0.1 | MIT | 1 | 78 KB | ~148k | 2023-06 | **deprecated** by its author ("no longer maintained"). |

Sources: npm registry and downloads API, GitHub Advisory DB API (S24, S25). Advisory search used `affects=<package>`. For `jsep`, `filtrex` and `math-expression-evaluator` it returned empty, which means no advisory is recorded, not that the code was audited.

**Reading the data**: all candidates carry far more surface than four operators need (functions, variables, strings, member access). `mathjs` is heavy (9.5 MB, 9 deps). `expr-eval` has no patched release. `expr-eval-fork` and `math-expression-evaluator` are small and dependency-free but I did not audit their code. I did not check this repository's dependency policy, install size constraints or whether it ships any runtime dependencies. That belongs to Eleanor.

---

## Gaps and unverified items

- Waybar and Polybar: absence of arithmetic is based on the pages I read, not on a source review.
- Oh My Posh: how sprig `div` behaves on non-numeric input or integer zero division was not tested.
- tmux `1/0` output text was not run (tmux not exercised).
- Go `text/template` arithmetic absence is from a search of the fetched docs page.
- CSS `calc()` whitespace rule and shunting-yard are cited from memory and not re-fetched.
- Starship, Waybar, Polybar, Handlebars have no documented missing-value-in-arithmetic behaviour because they have no arithmetic.
- ICU 77.1 vs 78.3 differences outside the cases listed in Q3 were not exhaustively tested. Locales other than `en-US` and `de-DE` were not tried.
- I did not audit the source of any npm library.
- Jefferson's current grammar was not read (outside this brief). The `/` and `-` literal-text hazard is taken from the brief's own example.

## Sources

- S1 tmux wiki, Formats: https://github.com/tmux/tmux/wiki/Formats
- S2 tmux Formats.md mirror (expressions table): https://github.com/Breword/tmux/blob/main/Formats.md
- S3 tmux `format.c`, `format_replace_expression` (fetched and read from master): https://raw.githubusercontent.com/tmux/tmux/master/format.c
- S4 Starship grammar spec: https://docs.rs/crate/starship/latest/source/src/formatter/spec.pest
- S5 Starship configuration: https://starship.rs/config/ and https://raw.githubusercontent.com/starship/starship/master/docs/config/README.md
- S6 Oh My Posh templates: https://ohmyposh.dev/docs/configuration/templates
- S7 Oh My Posh theme using `div`/`sub`: https://gist.github.com/soshimozi/97863a6901c843d7791d7c40e8c7bea8
- S8 sprig integer math: https://masterminds.github.io/sprig/math.html
- S9 sprig float math: https://masterminds.github.io/sprig/mathf.html
- S10 Go text/template: https://pkg.go.dev/text/template
- S11 Waybar configuration: https://github.com/Alexays/Waybar/wiki/Configuration
- S12 Waybar man pages: https://raw.githubusercontent.com/Alexays/Waybar/master/man/waybar-battery.5.scd and https://raw.githubusercontent.com/Alexays/Waybar/master/man/waybar-custom.5.scd
- S13 Polybar Formatting wiki: https://github.com/polybar/polybar/wiki/Formatting and https://github.com/polybar/polybar/wiki/Module:-script
- S14 Powerlevel10k README: https://raw.githubusercontent.com/romkatv/powerlevel10k/master/README.md
- S15 zsh arithmetic evaluation: https://zsh.sourceforge.io/Doc/Release/Arithmetic-Evaluation.html
- S16 Liquid `divided_by`: https://shopify.github.io/liquid/filters/divided_by/
- S17 Liquid source (`standardfilters.rb`, `utils.rb`): https://raw.githubusercontent.com/Shopify/liquid/main/lib/liquid/standardfilters.rb and https://raw.githubusercontent.com/Shopify/liquid/main/lib/liquid/utils.rb
- S18 Jinja template docs, Math: https://raw.githubusercontent.com/pallets/jinja/main/docs/templates.rst
- S19 Jinja parser: https://raw.githubusercontent.com/pallets/jinja/main/src/jinja2/parser.py
- S20 Jinja runtime `Undefined`: https://raw.githubusercontent.com/pallets/jinja/main/src/jinja2/runtime.py
- S21 Handlebars built-in helpers: https://handlebarsjs.com/guide/builtin-helpers.html
- S22 Matklad, Simple but Powerful Pratt Parsing: https://matklad.github.io/2020/04/13/simple-but-powerful-pratt-parsing.html
- S23 MDN Intl.NumberFormat constructor (`signDisplay`): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat
- S24 npm registry and downloads API: https://registry.npmjs.org/ and https://api.npmjs.org/downloads/
- S25 GitHub Advisory Database API: https://api.github.com/advisories?ecosystem=npm
- Local runs: Node 22.22.0, 24.16.0, 26.8.1, 26.13.1 (script at `/tmp/t.js`, not committed).
