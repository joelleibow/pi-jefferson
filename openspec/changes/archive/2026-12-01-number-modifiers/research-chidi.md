# Research: platform and prior art for number modifiers (Chidi)

Scope: brief `.pi/marbleization/number-modifiers/brief-research-chidi.md`. Binding rulings read in full (`owner-rulings.md`, R1–R9). Report only; no design.

**Environment tested:** Node `v26.13.1`, ICU 78.3, Unicode 17.0, full ICU (`icu_small=false`), host `LANG=en_US.UTF-8`. `package.json` has **no `engines` field** (`"type": "module"`, version 0.1.1), no `.nvmrc`. All outputs below were produced by `node -e` on this machine. Output uses ordinary spaces unless noted; in several locales ICU actually emits U+00A0/U+202F (narrow no-break space), which JSON-printed output and the terminal hide. **Check that with `charCodeAt` before writing tests.**

## 1. `Intl.NumberFormat` output (Node 26 / ICU 78)

Inputs in order: 117986, 1000000, 999999, 1234000, -0.0973, 0.0973, 43.2, 0.5, 5, -5, 0.

### en-US

| Modifier / options | Output |
|---|---|
| `group` (`useGrouping:true`, the default) | 117,986 · 1,000,000 · 999,999 · 1,234,000 · -0.097 · 0.097 · 43.2 · 0.5 · 5 · -5 · 0 |
| `compact`, short | 118K · 1M · **1M** (999999) · 1.2M · -0.097 · 0.097 · **43** · 0.5 · 5 · -5 · 0 |
| `compact`, long | 118 thousand · 1 million · 1 million · 1.2 million · -0.097 · 0.097 · 43 · 0.5 · 5 · -5 · 0 |
| `compact` + `maximumFractionDigits:1` | 118K · 1M · 1M · 1.2M · -0.1 · 0.1 · 43.2 · 0.5 · 5 · -5 · 0 |
| `compact` + min/max fraction 1 | 118.0K · 1.0M · 1.0M · 1.2M · -0.1 · 0.1 · 43.2 · 0.5 · 5.0 · -5.0 · 0.0 |
| `accounting` = `style:'currency',currency:'USD',currencySign:'accounting'` | $117,986.00 · $1,000,000.00 · $999,999.00 · $1,234,000.00 · **($0.10)** · $0.10 · $43.20 · $0.50 · $5.00 · **($5.00)** · $0.00 |
| accounting with `maximumFractionDigits:4` on -0.0973 | **($0.0973)** (parentheses, `-` sign is dropped) |
| plain `currency` (`currencySign` standard) | $117,986.00 … -$0.10 · $0.10 · $43.20 … -$5.00 · $0.00 |
| `currencySign:'accounting'` **without** `style:'currency'` | No effect: output is identical to plain grouping (-0.097, 117,986 …). Needs `style:'currency'` (and therefore a currency code). |
| `decimal` (min=max fraction 2) | 117,986.00 · 1,000,000.00 · 999,999.00 · 1,234,000.00 · **-0.10** · 0.10 · 43.20 · 0.50 · 5.00 · -5.00 · 0.00 |
| `percent` input on 0–100 scale, via `style:'percent'` fed the raw number | **Wrong**: 43.2 → `4,320%`, 0.5 → `50%`, 5 → `500%`. `style:'percent'` multiplies by 100. |
| `percent` done as `format(n/100)` with `style:'percent',maximumFractionDigits:1` | 117,986% · 1,000,000% · 999,999% · 1,234,000% · -0.1% · 0.1% · **43.2%** · 0.5% · 5% · -5% · 0% |
| `percent` raw with `maximumFractionDigits:1` (no divide) | -9.7% · 9.7% for the ±0.0973 pair (still ×100) |
| `signDisplay:'always'` | +117,986 … -0.097 · +0.097 · +43.2 · +0.5 · +5 · -5 · **+0** |
| `signDisplay:'exceptZero'` | same, but **0 → `0`** |
| `signDisplay:'negative'` | no `+`; **-0 shown without sign**; others plain |
| `round` = `maximumFractionDigits:0` (default `halfExpand`) | … -0.0973 → **`-0`**, 0.0973 → 0, 43.2 → 43, **0.5 → 1**, 5, -5, 0 |
| `roundingMode:'trunc'` | 0.5 → 0, 43.2 → 43, 0.0973 → 0, -0.0973 → `-0` |
| `roundingMode:'ceil'` | 0.0973 → 1, 43.2 → 44, 0.5 → 1, -0.0973 → `-0` |
| `roundingMode:'halfEven'` | 0.5 → 0, 43.2 → 43 |

### de-DE

| Modifier / options | Output |
|---|---|
| `group` | 117.986 · 1.000.000 · 999.999 · 1.234.000 · -0,097 · 0,097 · 43,2 · 0,5 · 5 · -5 · 0 |
| `compact`, short | **117.986** (unchanged, no thousands abbreviation) · `1 Mio.` · 999.999 · `1,2 Mio.` · -0,097 · 0,097 · 43 · 0,5 · 5 · -5 · 0 |
| `compact`, long | 118 Tausend · 1 Million · 1 Million · 1,2 Millionen · … |
| `compact` + max fraction 1 | 117.986 · 1 Mio. · 999.999 · 1,2 Mio. · … |
| accounting (USD) | `117.986,00 $` · … · **`-0,10 $`** · `0,10 $` · `43,20 $` · `-5,00 $` · `0,00 $` (**no parentheses in de-DE**; the locale's CLDR accounting pattern equals the standard one) |
| accounting (EUR), -0.0973 | `-0,10 €` |
| `decimal` | 117.986,00 · … · -0,10 · 0,10 · 43,20 · 0,50 · 5,00 · -5,00 · 0,00 |
| `percent` via `n/100` | 43,2 % · 0,5 % · 5 % · -0,1 % · 0 % (space before `%`; probably U+00A0) |
| `signDisplay:'always'` | +117.986 … -0,097 · +0,097 · +43,2 · … · +0 |
| `round` | same as en-US with `,`/`.` swapped for grouping only: 43 · 1 · `-0` for -0.0973 |

### Other observations

- **Compact has no space before the suffix in en-US** (`118K`, `1.2M`), whereas the owner's example `118 K` and "puts a space after the number and the M" (R2) is a space the platform does not give in en-US. Locales that do have a space: de-DE (`1 Mio.`), fr-FR (`118 k`, `1,2 M`, spacing is probably U+00A0), pt-BR (`118 mil`, `1,2 mi`), es-ES (`118 mil`). ja-JP gives `12万` / `123万` (10⁴ steps), en-IN gives `1.2L` / `12L` (lakh).
- **Compact only affects the number's scale**: values below 1000 are untouched, and default compact rounds to 2 significant digits (1234000 → 1.2M). 999999 → `1M` (rounding up across the boundary is handled correctly in the output).
- **de-DE and es-ES short compact do not abbreviate thousands** (`117.986` stays; es-ES 1234 → `1234` with grouping `min2`, but 117986 → `118 mil`). A "compact" modifier with `compactDisplay:'short'` can therefore return a full grouped number in some locales.
- `useGrouping` accepts `true|false|'min2'|'always'|'auto'`. de-DE 1234 → `1.234` by default; `'min2'` gives `1234`; `false` gives `117986`. es-ES defaults to min2 behaviour (1234 → `1234`).
- `-0.0973` with 0 fraction digits renders as `-0` (signed zero kept); `signDisplay:'negative'` is documented to hide the sign on negative zero, but I did not test that; `-0` with default `signDisplay` through compact printed `-0`. `signDisplay:'negative'` and `roundingMode` both worked in Node 26.
- `format()` coerces (`ToIntlMathematicalValue`): `'abc'` → `NaN`, `true` → `1`, `null` → `0`, `''` → `0`, `Infinity` → `∞`. **Booleans and null silently become numbers**, so the caller must decide "is a number" before calling (relevant to R3/R4).
- `Intl.NumberFormat` does not scale or choose units automatically for bytes or durations (see §4, §5).

## 2. Currency choice

- `Intl.NumberFormat` **cannot find a locale's default currency**. `style:'currency'` without `currency` throws `TypeError`. Locale data stores currency names/patterns, not a currency for a region. `Intl.Locale` has no currency accessor (`typeof Intl.Locale.prototype.getCurrencies` → `undefined`; `Intl.supportedValuesOf('currency')` lists 162 codes but no mapping).
- Authoritative reasoning: UTS#35 (quoted in tc39/ecma402 #215) says a default currency "is an anti-pattern": "Currency values should never be interchanged without a known currency code. You never want the number 3.5 interpreted as $3.50 by one user and €3.50 by another." ICU4X issue #5316 ("Create a way to map a Locale to a default Currency") was closed. The region→currency mapping lives in CLDR supplemental `currencyData` (not exposed by ECMA-402).
- **Consequence for Jefferson:** the number a variable hands over is a count in a known currency (e.g. taiknr `rewriteDollars`, dollars), not a locale-dependent value. Prior art therefore takes the currency from the data or configuration, not the locale: `Intl` itself needs an explicit code; MDN examples always pass one (`de-DE` + `EUR`, `ja-JP` + `JPY`). Locale decides only the symbol position, separator and accounting pattern. Observed: USD in de-DE → `0,10 $`; EUR in en-US → `(€0.10)`; pt-BR USD → `-US$ 0,10`; fr-FR USD → `-0,10 $US`; en-IN/ja-JP USD → `-$0.10`.
- Currency codes have their own minor units (JPY 0 digits, USD 2), and `style:'currency'` rounds to them by default, which hides sub-cent amounts: -0.0973 USD → `($0.10)`, and R2's literal example "(-0.0973)" would need `maximumFractionDigits:4` and prints `($0.0973)` (no minus inside parentheses in `Intl`).
- Gap: I did not find a statusline tool that derives currency from locale; I did not run a survey of other tools' currency defaults beyond the sources above.

## 3. Machine locale in Node

- With full ICU, `new Intl.NumberFormat().resolvedOptions().locale` and `Intl.DateTimeFormat().resolvedOptions().locale` give the same default (ICU default locale from the environment). Both returned `en-US` here.
- Experiments (`env -u LANG -u LC_ALL …`; result is the resolved default locale, plus `(1234.5).toLocaleString()`):

| Env | Resolved locale | 1234.5 |
|---|---|---|
| `LANG=de_DE.UTF-8` | de-DE | 1.234,5 |
| `LC_ALL=de_DE.UTF-8` | de-DE | 1.234,5 |
| **`LC_NUMERIC=de_DE.UTF-8` alone** | **en-US** | 1,234.5 (ignored) |
| `LANG=en_US.UTF-8 LC_NUMERIC=de_DE.UTF-8` | en-US | 1,234.5 (ignored) |
| `LC_ALL=C` / `LANG=C.UTF-8` | en-US (fallback) | 1,234.5 |
| `LANG=fr_FR.UTF-8 LC_ALL=ja_JP.UTF-8` | ja-JP (`LC_ALL` wins) | 1,234.5 |
| `LANGUAGE=de LANG=en_US.UTF-8` | en-US (`LANGUAGE` ignored) | 1,234.5 |
| `LANG=xx_YY` | `xx-YY` (unknown locale passed through to resolved default; formatting falls back to root/en data) | 1,234.5 |
| nothing set | en-US | — |

  So Node/ICU honours `LC_ALL`, then `LANG` (the usual ICU `uloc_getDefault` chain), **not `LC_NUMERIC`** and not `LANGUAGE`. `LC_NUMERIC` support, if wanted, must be read by the application from `process.env`. On macOS the GUI "Region" setting is not obviously read; a terminal's `LANG` is what counts (not tested in a GUI-launched pi).
- Tags are BCP 47: `en-US`, not POSIX `en_US` or `en_US.UTF-8`.
- **Invalid tag behaviour in `new Intl.NumberFormat(tag)`:**

| Tag | Result |
|---|---|
| `en_US`, `en_US.UTF-8`, `""`, `"not a tag"`, `"C"` | **throws `RangeError: Invalid language tag: …`** |
| `xx`, `zz-ZZ`, `POSIX` (well-formed, unsupported) | **no throw**; falls back to default (`en-US`) |
| `en-US-u-nu-arab`, `de-DE-u-nu-latn` | accepted (Unicode extension kept) |

- Validation: `Intl.getCanonicalLocales(tag)` throws `RangeError` for malformed tags and returns canonical case for well-formed (`'posix'` for `POSIX`, `['zz-ZZ']`). `Intl.NumberFormat.supportedLocalesOf(tag)` returns `[]` for well-formed but unsupported tags (`xx`, `zz-ZZ`, `POSIX`) and throws for malformed ones. To catch "silently fell back", compare `supportedLocalesOf` (empty) or `resolvedOptions().locale` with the requested tag. A POSIX value must be converted (`en_US.UTF-8` → strip `.encoding`/`@modifier`, `_` → `-`) before use; `C` and `POSIX` have no locale meaning.
- Note: de-DE with `de` vs `de-DE` and similar regional variants resolve to supported neighbours (e.g. `fr-FR` → CLDR fr).

## 4. `Intl.DurationFormat`

- **Available** in Node 26.13.1 (`typeof Intl.DurationFormat === 'function'`). Not checked on older Node; `package.json` declares no minimum, so Jefferson cannot assume it unless an engines floor is set. (From memory, V8 shipped it in Chrome 129 / Node 23; not re-verified against a source here.)
- It takes an object of components (`{hours, minutes, seconds}`), **not a number of seconds**: seconds must be split by the caller. Results:

| Style | 66 s | 3725 s |
|---|---|---|
| en-US `narrow` | `1m 6s` | `1h 2m 5s` |
| en-US `short` | `1 min, 6 sec` | `1 hr, 2 min, 5 sec` |
| en-US `digital` | `0:01:06` | `1:02:05` |
| de-DE `narrow` | `1 Min., 6 Sek.` | `1h, 2 Min. und 5 Sek.` (mixed; hours stay `h`) |
| de-DE `short` | `1 Min., 6 Sek.` | `1 Std., 2 Min. und 5 Sek.` |
| de-DE `digital` | `0:01:06` | `1:02:05` |

  `{seconds:66}` alone in `narrow` gives `66s` (no carry), so splitting into h/m/s is the caller's job. de-DE `narrow` uses a list conjunction (`und`) and spaces, which is unlike statusline-style output.
- Prior art for compact duration without Intl: Oh My Posh `{{ secondsRound 3600 }}` → `1h`; Starship `cmd_duration` renders a built-in compact form (`took 1m 6s`, configurable `min_time` in ms); Go/Prometheus-style `1h2m5s`. (Oh My Posh and Starship forms are from their docs; Starship's exact format is not re-run here.)

## 5. Bytes

- `style:'unit'` supports `byte`, `kilobyte`, `megabyte`, `gigabyte` (and `terabyte`, `petabyte`, plus `bit`, `kilobit`…). **These are SI/decimal units** (1 kB = 1000 B); ECMA-402 has no `kibibyte`/`KiB`. en-US 1234.5, max fraction 1:

| `unitDisplay` | byte | kilobyte | megabyte |
|---|---|---|---|
| `short` | `1,234.5 byte` | `1,234.5 kB` | `1,234.5 MB` |
| `narrow` | `1,234.5B` | `1,234.5kB` | `1,234.5MB` |
| `long` | `1,234.5 bytes` | `1,234.5 kilobytes` | `1,234.5 megabytes` |

  de-DE: `1.234,5 Byte` / `1.234,5 B` (narrow, with space) / `1.234,5 kB` for all `kilobyte`. **en-US `narrow` has no space before the unit; de-DE does.**
- **`Intl` never scales.** Combining `notation:'compact'` with a byte unit double-scales: 117986 kB → en-US `118K kB`, de-DE `117.986 kB`. So the bytes modifier needs its own divide-by-1000 (or 1024) loop and then formats the scaled number with `style:'unit'`, or formats a plain number and appends its own suffix.
- Prior art on base:
  - `pretty-bytes` (sindresorhus): **base 10 by default** (`1337` → `1.34 kB`); `binary:true` option gives `KiB`; says binary "should not be used for presenting file sizes"; `locale` option localizes digits only, **units stay English**; default 3 significant digits; `bits`, `signed` options.
  - Jinja `filesizeformat(value, binary=False)`: **decimal default** (`13 kB`, `4.1 MB`, `102 Bytes`), `binary=True` gives Mebi/Gibi. Handlebars-helpers `{{bytes}}`: `1396 → 1.4 kB`, `13661855 → 13.66 MB` (decimal); on a string it formats its length; older `fileSize` helper returns the input unchanged on parse failure ("graceful degradation").
  - macOS Finder/Disk Utility: **base 10 since 10.6 Snow Leopard** (kB = 1000), while many Apple tools remained binary. Swift `ByteCountFormatStyle` has `.file` (decimal today), `.memory` (binary), plus `.decimal` / `.binary`.
  - Grafana units: separate ids `bytes` = **IEC** (binary), `decbytes` = **SI** (decimal), `Bps`/`binBps` for rates.
  - `df -h`/`ls -lh` default 1024-based (from memory, not re-verified).
  - What most statuslines show: not established by a source. Memory-oriented tools (Grafana "bytes", `free`) are binary, file-oriented consumer tools are decimal. Consensus recommendation in libraries: decimal, labelled `kB/MB/GB`, binary on request.
  - `filesize` (npm) not consulted directly (no source fetched): gap.

## 6. Prior art for number filters in template languages

| System | Names | Non-number input |
|---|---|---|
| Liquid (Shopify) | `round` (`round: 2`), `abs`, `plus`, `ceil`, `floor`; no thousand-separator or byte filters in core (Shopify adds `money`, `money_with_currency`) | Non-numeric string is coerced; in Ruby Liquid `to_i`/`to_f` semantics turn text into 0, so `"abc" \| round` is `0`. jg-rp/liquid issue #49 documents the divergence in coercion between implementations. Size filter returns 0 if no `size`. (Coercion-to-0 recalled from implementation; only the issue was fetched.) |
| Jinja2 | `round(precision, method)` with `common`/`ceil`/`floor`; `filesizeformat(binary=False)`; `float(default=0.0)`, `int`, `abs`, `format` | `float` returns the default (0.0) if conversion fails; `round`/`filesizeformat` raise on non-numeric (not verified by running); `{{ x \| float \| round }}` composition is idiomatic. A `number` test exists (`is number`) for guarding. |
| Starship | **No filters.** Format strings only substitute `$variable` and `[text](style)`; formatting is done inside each module (`cmd_duration` has `min_time`, a built-in duration renderer). | Variables are strings by then; absent variables hide the group. |
| Oh My Posh | Go `text/template` plus **sprig** (`round`, `floor`, `ceil`, `toString`, `int`, …) and custom `secondsRound` (`3600` → `1h`); no built-in locale number helper | Go template/sprig errors or zero values on wrong types; not verified. |
| tmux | Format modifiers `#{e\|+:a,b}`, `#{e\|/\|f\|2:a,b}` (arithmetic with a float flag and decimal places), `=`, `p` padding, `t` time; modifier chain order is explicit | Missing variable is replaced with nothing; non-numeric operands evaluate as 0 (recalled, not re-run). |
| Handlebars (+ handlebars-helpers) | `addCommas`, `toAbbr` (digits=2, default), `toFixed`, `toFloat`, `toInt`, `toPrecision`, `bytes`, `phoneNumber` | Helper-specific; `fileSize` older helper logs and returns input as-is. |
| Grafana | Unit **ids** rather than filters: `percent` (0–100), `percentunit` (0–1), `bytes` (IEC), `decbytes` (SI), `s`, `dtdurations`, `short` (compact K/Mil), `none`; `decimals` field | Non-numeric/null values go through a to-string processor and show as text; `NaN` shows `No data` / configured null text (partially verified from `displayProcessor.ts` snippet only). |

Naming overlap with the owner's list: `round` (Liquid, Jinja), `bytes` (handlebars-helpers, Grafana ids), `percent` (Grafana; note Grafana separates 0–100 `percent` from 0–1 `percentunit`, as R8 chooses `percent` as 0–100), `compact` (`Intl` name; Grafana `short`), `group` (Intl `useGrouping`; handlebars `addCommas`), `duration`/`seconds` (OMP `secondsRound`), `sign`/`signed` (pretty-bytes `signed`, Intl `signDisplay`), `accounting` (Intl `currencySign`). None of the prior art uses `decimal` as the two-digit modifier; Grafana's analogue is the `decimals` setting.

## 7. Cost of `Intl.NumberFormat`

Measured here (Node 26, en-US, 2000–20000 iterations):

| Operation | Cost |
|---|---|
| `new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1})` | ≈ 2.8 µs per construct |
| `.format(n)` on a cached instance | ≈ 0.18 µs |
| `(n).toLocaleString('en-US')` | ≈ 4.9 µs |
| First `de-DE` currency formatter in a fresh process | ≈ 9.6 µs (first-use ICU data load of a new locale is larger, but small here) |

Construction is ~15× the cost of formatting, and `toLocaleString` constructs on each call. Absolute numbers are microseconds, so a statusline render with a handful of modifiers is negligible; a cache saves roughly ~3 µs per use. Web sources on this: a 2026 measurement ("a 135 ms line in the profile that cost a tenth of a millisecond", marisstella.app) found the apparent cost was one-off ICU setup and caching saved ≈ 0.1 ms; zander.wtf and certificates.dev recommend a cache keyed by locale+options for lists of thousands of cells; `next-intl` issue #215 and the ecosystem cache `Intl.*` constructors. Caching by `locale + JSON(options)` is the usual practice, mainly for bulk rendering. First-use-per-locale costs are what matter most for startup.

## Differences from assumptions in the brief

- `Intl` compact short in en-US prints `118K`, **not** `118 K` (R2 example) and not `1.2 M`; the space the owner asked for is not given by the platform in en-US.
- `style:'percent'` multiplies by 100, so R8's 0–100 scale needs a divide by 100 first (or a literal `%` suffix).
- `currencySign:'accounting'` only works with `style:'currency'` and a currency code, and it gives `($0.10)` (en-US) not `(-0.0973)`; de-DE gives no parentheses at all.
- R2's `decimal` example `-0.0973` → `-0.10` matches `min/maxFractionDigits:2`.
- `LC_NUMERIC` is **not** honoured by Node/ICU; only `LC_ALL` then `LANG`.
- `Intl.DurationFormat` exists in Node 26 but wants components, and its `narrow` output in en-US is `1m 6s` as the owner's compact examples imply; de-DE `narrow` is not compact.

## Gaps

- No `engines` floor in `package.json`: availability of `Intl.DurationFormat`, `roundingMode`, `signDisplay:'negative'` on older Node was not verified (only Node 26.13.1 tested; I did not run other Node versions).
- Not verified by execution: non-number handling in Liquid, Jinja `round`, tmux and Oh My Posh; Grafana's NaN text; `filesize` npm; what most real statuslines show for bytes.
- Whitespace characters (U+00A0 / U+202F) in de-DE/fr-FR outputs were not enumerated by code point.
- GUI-launched macOS locale (Region setting vs `LANG`) not tested.
- Scratch file used for experiments was removed; no repository files changed other than this report.

## Sources

- MDN `Intl.NumberFormat()` constructor: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat
- ICU4X #5316 locale→currency: https://github.com/unicode-org/icu4x/issues/5316
- tc39/ecma402 #215 (UTS#35 quote on default currency): https://github.com/tc39/ecma402/issues/215
- pretty-bytes readme: https://raw.githubusercontent.com/sindresorhus/pretty-bytes/main/readme.md
- Jinja template docs: https://jinja.palletsprojects.com/en/stable/templates/
- Oh My Posh templates: https://ohmyposh.dev/docs/configuration/templates
- Shopify Liquid `round`: https://shopify.dev/docs/api/liquid/filters/round ; `standardfilters.rb`: https://github.com/Shopify/liquid/blob/main/lib/liquid/standardfilters.rb ; jg-rp/liquid #49: https://github.com/jg-rp/liquid/issues/49
- Starship config: https://starship.rs/config/ ; cmd_duration source: https://docs.rs/crate/starship/latest/source/src/modules/cmd_duration.rs
- tmux Formats wiki: https://github.com/tmux/tmux/wiki/Formats
- handlebars-helpers: https://github.com/helpers/handlebars-helpers ; Assemble numbers: https://assemble.io/helpers/helpers-numbers.html
- Grafana `categories.ts` / `displayProcessor.ts`: https://github.com/grafana/grafana/blob/main/packages/grafana-data/src/valueFormats/categories.ts
- macOS base-10 sizes: https://blog.hsoi.com/2009/09/21/snow-leopards-file-system-changes/ ; https://wadetregaskis.com/the-only-usable-bytecountformatstyle-is-decimal/
- Caching: https://marisstella.app/writing/a-135-ms-profile-line-that-cost-a-tenth-of-a-millisecond/ ; https://zander.wtf/notes/intl-numberformat/ ; https://github.com/amannn/next-intl/issues/215
