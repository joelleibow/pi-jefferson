# Number modifiers: codebase research

Repository: `/Users/joelleibow/Projects/pi-jefferson` (`number-modifiers`; branch and base are as stated in the brief). Scope: Jefferson source, tests, docs, ADRs, and the specified sibling declaration. This is reconnaissance only; no source/configuration changed.

## Binding decisions read in full

- `openspec/changes/number-modifiers/owner-rulings.md`: provider supplies numeric reading; user formats it; modifiers are `group`, `compact`, `accounting`, `decimal`, `percent`, `currency`, `sign`, `round`, `duration`, `bytes`; long compact only if easy. No number/literal/Boolean means ignored. Machine locale with override. Classify and apply kinds in a logical order irrespective of written position. Decimal is two digits without arguments. Percent always treats the number as 0–100 (43.2 means 43.2%).
- `openspec/changes/number-modifiers/plan-context.md`: scope stems from prior variable modifiers, theme colors, thresholds, shared variables and custom instruments changes. Taiknr is unchanged; example provider declaration is the sibling file specified in the brief.

## 1. Format pipeline (`extensions/jefferson/format.ts`)

- Name after `|` is parsed by `pipeNameAt` (letters/digits/underscore), `:105-106`. Parsing occurs in `parseFormat`, `:130+`; each pipe name is applied to the immediately preceding segment when `afterName` is true, otherwise to the trailing non-whitespace run of literal text (`:279-343` approximately; see exact symbols `parseFormat`, `pipeNameAt`).
- A name directly after a variable can first select a declared form, only when no form, color or modifier has already been attached. If the provider namespace is pending, the name is held as a potential form pending registration. Otherwise resolution is form, `MODIFIERS`, then live-theme foreground via `check(name)`. Thus `dim` wins over a theme color. Unknown name rejects parse with “names neither a modifier Jefferson implements nor a foreground colour of the theme”. Provider-name validations are later performed by `providerNameFault`.
- `MODIFIERS` currently combines two kinds in one union: style attributes (`bold`, `dim`, `italic`, `underline`, `inverse`, `strikethrough`) and text mutations (`capitalize` via `upperFirst`, `upper`, `lower`). `mergedStyle` adds attributes; text mutations reduce in written order in `resolveFormat`. Color is stored separately on segment; last chain color wins. Forms resolve variable text before modifiers. The resolver builds `arrived` from `variable.text` or `variable.forms`, then mutates `texts`, then styles (`resolveFormat`, `:510-621`).
- Variable text lookup is in `arrivedText`; no number is currently read there. New numeric kinds therefore need a segment representation/classification and access to the same looked-up variable alongside its reading; current `InternalVariable` lookup is available in `resolveFormat` and the `values` map caches only text. The exact number hook is not implemented.
- Literal pipe modifiers only mutate literal text; no associated variable reading exists. `parsePlain` expressly rejects all modifiers in composed notice formats (`:255-282`). `bar` disallows modifiers. Timed segments carry the named variable and its modifiers.
- Names and pending namespaces are collected in `Parsed`; `inspectFormats` consolidates names and bar; `providerNameFault` checks provider variables/forms. Configuration parses top-level and threshold formats in `configuration.ts` (`settingsFor`, around 262-530). It checks unknown modifier/color through parse, then pending/unregistered names and provider forms during registration joins. Unknown extension names can be pending; Jefferson own missing names refuse parse. Notices' composed `formats` are parsed with `parsePlain` and refuse pipes.

## 2. Numeric data contract and render availability

- `components/variables/variable.ts`: `InternalVariable` is the contract variable with optional internal `changedAt`; lookup returns known/unknown/pending.
- `instrument-contract.ts:32-45`: ordinary variable has required text, optional forms, optional `number(readings): number | null | undefined`, and optional foreground; composed variables exclude number/forms/text. Provider declarations are types-only.
- `data/field-value.ts`: provider field is string/number/boolean; undefined represents unreported/unknown. `data/provider-fields.ts:75-81` validates finite numeric provider fields; boolean fields are distinct at provider-input layer. The field type does not automatically constrain what a variable's `number` resolver returns beyond contract validation.
- `registration.ts`: registration stores extension variable maps; lookup returns the same `InternalVariable` beside its functions. `registration-listener.ts` handles validation/registration; `shipped.ts` assembles Jefferson variables.
- `$bar(name)` is parsed in `format.ts`; binding (`components/instruments/instrument-binding.ts`) reads the named variable's number, normalizes via `percentDrawn` (`components/visuals/bar.ts:22-25`), and supplies a number to the renderer. `bar` and thresholds use the same normalized reading; thresholds state choice is in `thresholds.ts:stateAt` and binding.
- Runtime forms: a number resolver may return finite number, `null`, or `undefined`; provider return validation refuses non-finite/non-number/non-null. Jefferson resolvers can return `undefined` for unavailable readings or `null` for unavailable context token/percent estimates. The bar treats anything not finite number as zero, and clamps finite values to 0–100. Text and number are sibling functions on one variable and receive the same `Readings` sample in a render; they may represent different presentation and raw value, not two readings. Readings are shared by all cells for that render (architecture and store model). `$bar` tests specifically establish number beside text.

## 3. Variables carrying numbers and scales

Jefferson shared set has nine numeric names (ADR 0024 / 0023); variables are in `extensions/jefferson/components/variables/`:

- `context.ts`: `contextTokens` = tokens; `contextWindow` = context-window token count; `contextPercent` = percent on 0–100 scale. Their text uses compact counts or one-decimal percent; `null` token/percent estimate displays `?`, number is null. No Boolean.
- `tokens.ts`: `inputTokens`, `outputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `totalTokens` are token counts. Text uses `compactCount`; number is raw count.
- `cost.ts`: `cost` is cost in dollars, text `$` + 3 decimals; raw dollars.
- Remaining variables (`branch`, `model`, `path`, `session`, `status`, `thinking`, `notice`) do not have numbers; composed notice does not allow number. `compact-count.ts` is a helper, not a variable.

Taiknr exact declaration: `/Users/joelleibow/Projects/taiknr/src/infra/adapters/jefferson-instruments-declaration.ts` (read in full). Nineteen declarations:

- Counts: `contextTokens`, `tokensHeldBackTurn`, `tokensHeldBack`, `pendingArchive`, `recallIds`, `sizesMeasured`, `sizesEstimated`, `unreportedCalls`, `unpricedCalls` (numbers; tokens/items/IDs/calls as integers).
- `contextPercent` (0–100 percent, displayed one decimal); `stubActiveTurns` (displayed one decimal; numeric duration-like turn measure, exact domain unit not specified here).
- Dollars: `stubSavingDollars`, `rewriteDollars`, `recallDollars`, `savingDollars`, `spendDollars`, `trueTotalDollars`, `taiknrLessTotalDollars` (raw dollar values; four decimals in text).
- Boolean represented as number: `recallRunning` is declared field type `boolean`, text true=`deciding`, false=`idle`, numeric resolver true=1/false=0. **This is a Boolean semantic number**, and per R4 number modifiers should ignore it. The sibling code currently deliberately gives it a number for bars. No other declaration variable is Boolean.
- The declaration's field map/type tells Jefferson the source field type (`recallRunning` boolean vs others number); `FieldType` and provider validation preserve it. But `ContractVariable.number` is merely optional number-valued function: registry does not associate it with the field type or semantically flag Boolean-derived numbers. Thus Jefferson cannot tell that the `recallRunning` numeric resolver is Boolean-derived from the number result as currently modeled. `FieldType` alone is not connected to the number function.

No shipped Jefferson duration-seconds or bytes variables were found. Taiknr declaration has no explicit seconds/bytes field. The semantics of `stubActiveTurns` beyond its name/display precision are not established by this file.

## 4. Existing number-to-text rules

`components/variables/compact-count.ts:6-13` defines `compactCount`: `<1,000` as integer string; `<100,000` one decimal `k`; `<1,000,000` rounded whole `k`; `<10,000,000` one decimal `M`; otherwise rounded whole `M`. Used by `contextTokens`, `contextWindow`, and five token-total variables. `data/notice.ts` independently formats notice token counts (`formatTokens`, around lines 42-48): less than 1k raw, 1k–10k one decimal k, then whole thousands (pi transcript rule), and costs via two decimals with minimum-cent suffix. Provider taiknr text has its own units/precision (above). These are existing text rules, not number formatting of a variable.

## 5. Load-time checks and special formats

- Format parsing checks forms → Jefferson names → theme colors as above. A form is variable-specific and only first directly adjacent pipe can be a form. Existing built-in names are globally reserved through `MODIFIERS`; a new `group` etc must be checked before theme color to prevent same-named theme color capture.
- Jefferson own unknown variables reject at parse; provider namespace may be pending; once known provider name/form faults are raised by `providerNameFault`. Configuration errors for Jefferson-owned instruments reject whole document; provider-owned settings may refuse that instrument alone (architecture, configuration).
- `parsePlain` for notice composed formats refuses any `|name` (the notice text is plain), as well as visual syntax. `$timed(name, seconds)` is a timed variable segment with own lookup/change instant and special blanking rules; owner decisions include direct-pipe chain behavior. `$bar(name)` is a visual and prohibits modifiers.
- `notice` values are not shared variables; notice formats name only the composed set's values, no modifiers/forms/visuals. Ordinary unknown variables named outside timed pieces can blank an instrument; a variable only in timed piece does not.

## 6. Settings and locale/Intl

- Top-level configuration is read by `configuration.ts`; current top-level accepted settings are `rows`, `instruments`, `rowGap`, with `rowGap` validated as integer 0–3. Configuration resolution and source selection also live here; docs `docs/configuration.md` documents user configuration. There is no existing locale key or top-level settings object apparent in the code read; a locale override would need a new top-level key and validation/documentation rather than an existing settings slot.
- Search of Jefferson source surfaced no existing `Intl` or locale usage. Existing numeric conversions use `toFixed`, `Math.round`, `String` and `toString` (including compact count and percentage). No machine locale behavior has been verified here, per brief direction that platform/Intl questions go to Chidi.

## 7. Tests, docs and ADRs likely requiring updates

- Relevant tests found: `tests/format.test.ts` (format parsing/rendering and modifier lookup), `tests/configuration.test.ts` (load-time and instrument rendering, provider variable/bar tests), `tests/instrument.test.ts`, `tests/notice.test.ts` (compact-count and notice number text), `tests/session-data-store.test.ts` (readings), `tests/registration.test.ts` (provider contract), `tests/jefferson.test.ts` (package/source guard), `tests/thresholds.test.ts` (threshold number). Test tree has no dedicated number-modifier test yet.
- `docs/formats.md`: modifier/form/color/lookup order and plain composed format rules; primary format user-facing update.
- `docs/instruments.md`: nine variables carrying numbers and bar meaning; update if discussion expands from bars to formatting.
- `README.md`: check modifier usage/list if it includes examples or format vocabulary. `docs/extension-authors.md`: number contract and variable modifier order, provider contract implications. `docs/configuration.md`: format errors and any locale override setting. `docs/notices.md`: plain format prohibition if still intended.
- Relevant ADRs, exact paths and concise summaries:
  - `docs/adr/0003-a-format-carries-modifiers.md` — original global modifier set and string/style behavior.
  - `docs/adr/0004-string-mutations-come-from-lodash-es.md` — mutation implementation choice and capitalize semantics.
  - `docs/adr/0010-a-variable-declares-the-forms-it-accepts.md` — variable-specific form position and selection ordering; later placement superseded by 0023.
  - `docs/adr/0012-a-composed-format-is-chosen-by-a-reading.md` — composed formats are plain and selected by reading; variable ownership placement later superseded by 0023.
  - `docs/adr/0021-a-foreground-colour-of-the-theme-is-a-modifier.md` — lookup order form, own modifier, foreground theme; theme colors are dynamic and strongest.
  - `docs/adr/0023-variables-are-one-shared-set.md` — variables own text/forms/number/color/composition; nine of seventeen carry number; shared registry.
  - `docs/adr/0024-bar-draws-the-variable-it-names.md` — number is raw variable reading, not parsed display text; finite normalization/clamping shared with thresholds.
  - `docs/adr/0025-an-extension-declares-its-variables-once.md` — provider variable declarations are registered once at extension scope.
  - `docs/adr/0027-a-timed-piece-names-its-variable-in-the-format.md` — timed pieces and their modifier-chain interpretation; format applies visual to variable text.

## Gaps / risks / questions for conductor

- Boolean-derived numeric value ambiguity is concrete: taiknr `recallRunning` has numeric 0/1 for bars despite the binding ruling that Boolean is not a number for number modifiers. Jefferson currently has no semantic marker on the numeric resolver. Do not resolve this in research; owner direction explicitly says Boolean modifiers ignore it.
- Exact duration and bytes scales are not present in shipped variables or taiknr declaration. `stubActiveTurns` unit is not clarified.
- The brief says ask conductor for platform questions (Intl behavior and machine locale detection). No such platform conclusion is included here; locale behavior remains for Chidi.
- ADR status/title enumeration above is restricted to directly relevant records; other ADRs could mention modifier vocabulary only incidentally. The format docs/README were identified but not read in full during this pass, so any exhaustive line-by-line inventory of every mention remains to verify.
