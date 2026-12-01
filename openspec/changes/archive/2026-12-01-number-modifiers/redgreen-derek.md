# Red/green spike: number-modifiers

I built the smallest change `design.md` specifies inside a throwaway copy, wrote the proof it and the two delta specs imply, showed 31 of those checks red at the base and the other pins already green, and the whole suite green on both Node versions afterwards. Nothing was committed to the project checkout and no model call was made.

## How the spike ran

- **Base.** Branch `number-modifiers`, HEAD `9a36ff65ceff61e1396f2a4453a74b3148c1e10c` ("Let users define their own instruments and time a variable with `$timed` (#28)"), which is `main`'s code. The change's own documents are untracked and were copied in, so `tasks.md` (absent) is the only artifact missing from the tree the spike saw.
- **The copy.** `mktemp -d` (a temporary directory under `/var/folders/…`), the base commit unpacked with `git archive 9a36ff6 | tar -x`, `openspec/changes/number-modifiers/` copied in, then `pnpm install --frozen-lockfile` inside the copy (125 packages, reused from pnpm's store; nothing linked to the project's own `node_modules`). The project's checkout was left exactly as found: `git status` reports only the untracked change directory, before and after.
- **Platforms.** Node `v26.13.1` (ICU 78.3) is the machine default, pnpm `12.17.0`. Node `v22.22.0` (ICU 77.1) comes from fnm and is run as `~/.local/share/fnm/node-versions/v22.22.0/installation/bin/node --test`, so the floor is measured without touching the install.
- **Baseline, before any edit.** `pnpm typecheck` clean; `pnpm test` → `ℹ tests 861 / ℹ pass 861 / ℹ fail 0` on Node 26.13.1.
- **After the change.** `pnpm typecheck` clean on both versions; `pnpm test` → `ℹ tests 910 / pass 910 / fail 0` on 26.13.1 and `# tests 910 / # pass 910 / # fail 0` on 22.22.0. 861 + 49 new tests, no existing test deleted or renamed.
- **Scratch.** `.pi/marbleization/number-modifiers/` **inside the copy** (the project's `.pi/` was not written): the Intl measurement scripts and the captured base-red output. The copy was removed when the spike closed; the commands above and in each section reproduce it.

## The checks, and what they did at the base

Red means: the base code was run against the test as written, and the test failed at its assertion — usually because the base refuses `|group` and friends as unknown names (`format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|group"`), which is exactly the base behaviour the design's rollback section describes. Nothing red here failed from a typo, a fixture or an import — with the one exception marked, which is structural.

### A. The formatter — `tests/number-format.test.ts` (new file, 18 cases)

The file's red is structural: at the base `extensions/jefferson/number-format.ts` does not exist, so the module is `ERR_MODULE_NOT_FOUND` and its cases never run. The behaviour each case pins is red at an assertion through the `B` checks below, one per family; this file then pins the strings directly, with explicit locales and code points.

| ID | Check | Green |
|---|---|---|
| A1 | `group` writes the locale's separators, and nothing else does | `117,986` / `117.986`; `0.0973` → `0.1`; `round` 117986.6 → `117987`; `decimal` 200000 → `200000.00`; `currency` → `$117986.00` |
| A2 | `compact` writes the platform's short form | `118K`, `1M`, `1.2M`, `43`, `117.986` (de), `1⍽Mio.` with U+00A0, `999.999` → `1K`, `999999` → `1M` |
| A3 | A notation grouped on request | de-DE `compact` 1234 → `1234`; `compact\|group` → `1.234` |
| A4 | `long` writes the platform's long notation | `118 thousand` (U+0020), `118 Tausend`, `0.0973` → `0.1` |
| A5 | At most two decimals | `11.798599999999999` → `11.8%`; `compact` 0.0973 → `0.1`; 1.2451 → `1.2`; `round\|compact` 1499.5 → `1K`; `decimal\|compact` 117986 → `117.99K`; `currency\|compact` → `$118K` |
| A6 | Each path pinned at a half on the third decimal | plain 2.675 → `2.68`; bytes 2675 → `2.68 kB`; duration 2.675 → `2.68s`; percent 1.005 → `1.01%` |
| A7 | `decimal` writes two decimals | `5.00`, `200000.00`, `-0.10` |
| A8 | `percent` reads the 0–100 scale | `43.2%`, `0.5%`, de-DE `43,2⍽%` (U+00A0), `decimal\|percent` → `43.20%` |
| A9 | `currency` writes US dollars in the locale's place | `$0.42`, `$117986.00`, de-DE `0,42⍽$`, `round\|currency` → `$0` |
| A10 | `accounting` writes the locale's own negative, no symbol of its own | `(0.10)`, `0.10`, `-0,10` (de), `(0,10)` (nl), `($0.10)` beside currency, `$0.00` |
| A11 | `sign` writes a plus and nothing on zero | `+5`, `-5`, `0`; `sign\|accounting` → `+5.00` / `(5.00)`; `percent\|sign` → `+43.2%` |
| A12 | Two number modifiers in either order render alike | `percent\|sign` and `sign\|percent` both `+43.2%` |
| A13 | `round` writes the nearest whole number, a half away from zero | `43`, `0.5` → `1`, `-0.5` → `-1` |
| A14 | No number renders as negative zero | `round`/`decimal`/`accounting`/`currency`/`compact`/`sign`/`duration`/`bytes` on negatives that round to zero |
| A15 | `duration` reads its number as seconds | `1m 6s`, `1h 2m 5s`, `45s`, `1 Min., 6 Sek.`, `0s`, `1d 1h`, `1m 6.75s`, `1m 6.00s`, `1h` |
| A16 | `duration` rounds before the split | 59.999 → `1m`; `round` 59.6 → `1m`; -66 → `-1m 6s` |
| A17 | `bytes` scales by 1000 to the petabyte | `1.2 MB`, `1.34 kB`, `512 byte`, `1,34 kB`, `999999` → `1 MB`, `999994` → `999.99 kB`, `995000` → `995 kB`, `round` 999600 → `1 MB`, `0 byte`, `0.4 byte`, `-1.34 kB`, `1e18` → `1000 PB` |
| A18 | An exponential input still renders | `1e-7` → `0 byte` / `0s`; 1e21, `MAX_VALUE`, `MIN_VALUE`, -1e21 against eleven specs: text, no `NaN` |

### B. The format language — `tests/format.test.ts` (18 new cases, 16 red and 2 pins)

| ID | Check | At the base |
|---|---|---|
| B1 | A number modifier formats the number, never the text | **red**: `format … "|group"` |
| B2 | A form and a number modifier compose | **red** (`|decimal` unknown) |
| B3 | A form written after a number modifier is refused | **red**: base threw `"|compact"` where the check expects `"|short"` |
| B4 | A chain applies its modifiers by kind, not as written | **red** (`|percent`) |
| B5 | Two number formattings that cannot both apply are refused, naming both | **red** (unknown name, not a clash) |
| B6 | Everything else composes | **red** |
| B7 | A number modifier on a value that has no number is ignored | **red** |
| B8 | A number modifier cannot make known what the text leaves unknown | **red** |
| B9 | A Boolean is not a number | **red** |
| B10 | A number modifier changes the value's text alone (colour, bar, form's text) | **red** |
| B11 | A modifier on the width-taking variable is refused | **red**: base refuses it as an unknown name, so the bar's own sentence was never reached |
| B12 | A number modifier after a timed piece formats its number, and the piece still hides | **red** |
| B13 | Every chain the parser accepts renders text, in every locale and with none | **red** |
| B14 | A numeric reading that fails renders the text and records one fault | **red** |
| B15 | A digit count in a modifier's name is refused | **pin**, green at the base: every name is unknown there, so `decimal2` is refused too |
| B16 | A provider's negative zero renders as zero | **red** |
| B17 | A bar still draws a Boolean's number | **pin**, green at the base: the bar never read the Boolean mark |
| B18 | A form's text decides blanking, never the number beside it | **red** |

### C. Configuration and the locale — `tests/configuration.test.ts` (10 new cases, all red)

| ID | Check | Red at the base |
|---|---|---|
| C1 | A document's `locale` sets every number modifier (`en-US` → `3,000`, `de-DE` → `3.000`) | the document is rejected instead: `|group` is unknown, so the default row renders |
| C2 | A tag in another case is accepted and used canonically (`de-de`, `en-us`) | same |
| C3 | A locale the platform cannot use rejects the document (`en_US.UTF-8`, `xx`, `5`, `""`), naming `locale` and `en-US` | the document loads and carries no warning — the base warns on no unknown top-level key |
| C4 | A project document's `locale` replaces the agent's | rejected as C1 |
| C5 | An instrument held for a namespace binds in the document's locale | the held entry renders the `blank` fallback |
| C6 | A chain waiting on a registration is read as the modifier once the namespace lands | renders the fallback, expected `118K` |
| C7 | A chain that cannot apply rejects a document for Jefferson's own instruments | base rejects it as an unknown modifier name |
| C8 | A clash in a provided instrument the document configures refuses that instrument alone | no fault recorded; the instrument renders |
| C9 | A clash found when the extension registers refuses that instrument alone, and its neighbour renders | no fault; both render |
| C10 | Number modifiers follow the machine's locale when the document sets none | the child process throws the unknown-name refusal |

C10 spawns `tests/fixtures/machine-locale.ts` (new) six times with `env`: `LANG=de_DE.UTF-8` → `3.000`; `LC_NUMERIC=de_DE.UTF-8` → `3,000`; `LC_ALL=C` beside `LANG=de_DE.UTF-8` → `3,000`; `LANG=C.UTF-8` → `3,000`; `LANG=de_DE.UTF-8@euro` → `3.000`; an empty environment → `3,000`. The fixture renders `$totalTokens|group` through the real binding built **with no locale**, which is the path `readConfiguration`'s default-row binding takes.

### D. Which values are Booleans — `tests/registration.test.ts` (3 new cases, all red)

| ID | Check | Red at the base |
|---|---|---|
| D1 | A variable named for a boolean field counts as a Boolean, and no other name does (declared `number` field and a variable that is no field both still format) | the format is refused, so nothing renders |
| D2 | A boolean field a later registration declares applies from the next render | same |
| D3 | A provider's default format with a chain that cannot apply is refused as `unparseable-default-format` | base refuses it as `… names neither a modifier Jefferson implements nor … "|currency"` |

D1–D3 run through the real `createRegistrationListener` and `createProviderFields`, so the Boolean answer is proved live rather than injected.

### E. The export pin — `tests/jefferson.test.ts` (1 line added, red at the base)

| ID | Check | Red at the base |
|---|---|---|
| E1 | The shipped-file pin covers `extensions/jefferson/number-format.ts` with its exact keys (`["formatNumber"]`) | `a shipped file the pin does not cover` + `ERR_MODULE_NOT_FOUND` |

The pin is the check the design's "What the placement costs" row promised. I also watched it fail on its own line: with the file present and the pin line absent, the existing test reported `a shipped file the pin does not cover` → `['../extensions/jefferson/number-format.ts']`, and adding the line made it green. That is the M33 red, witnessed at an assertion rather than at an import.

### What red looked like, in the base's own words

```
✖ a number modifier formats the number, never the text
  Error: format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|group"
✖ two number formattings that cannot both apply are refused, naming both
  AssertionError [ERR_ASSERTION]: $cost|percent|currency
    actual: Error: format names neither a modifier Jefferson implements nor a foreground colour of the theme: "|percent"
    expected: { message: 'format cannot apply |percent and |currency: a chain takes at most one style' }
✖ a document's locale sets every number modifier
    actual: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor'
    expected: '3,000'
```

## The smallest change the design specifies

| File | What it gained |
|---|---|
| `extensions/jefferson/number-format.ts` (new, 178 lines) | `formatNumber(spec, value, locale?)` and the `NumberSpec` type. Imports nothing of the package. Every string in A1–A18 comes from one of three paths: the platform's options, the byte ladder, the duration split. |
| `extensions/jefferson/format.ts` | The one table gains the eleven lines, each `{ written, fills: { slot: value } }`; `Modifier` gains a `number` variant; parsing fills slots and refuses a clash with the sentence the unknown-name channel already uses; `resolveFormat` folds a piece's entries into one spec, reads the variable's number from the answer it already looked up (a timed piece's from `timedPiece`'s), and feeds the formatted text to the mutation reduce while `arrived` keeps what the colour reads. `ResolveOptions` gains the locale. |
| `extensions/jefferson/components/variables/variable.ts` | `InternalVariable.isBoolean?: (readings) => boolean`. |
| `extensions/jefferson/data/provider-fields.ts` | `declaredType(extension, field)`, the one new reader. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | `adaptProvidedVariables` takes `declaredType` (last) and sets `isBoolean` beside `number`, only on a variable that declares a number; `instrumentBindings` takes a trailing `locale` and hands it to every render's options. |
| `extensions/jefferson/registration-listener.ts` | The second live closure, `field => fields.declaredType(extension, field)`. |
| `extensions/jefferson/configuration.ts` | `readLocale`/`supportedTag`, read beside `rowGap` before anything binds, and handed to the binding. |
| `extensions/jefferson/instrument-contract.ts` | The `number` comment: "the number a bar may draw and a number modifier formats". No type changes. |
| `.github/workflows/ci.yml` | The one `check` job sets up Node 22, installs, typechecks and tests, then sets up Node 26 and tests again, then the tarball step. |
| `tests/number-format.test.ts`, `tests/format.test.ts`, `tests/configuration.test.ts`, `tests/registration.test.ts`, `tests/jefferson.test.ts`, `tests/fixtures/machine-locale.ts` | The checks above. |

## Pins

- The 861 tests the base passes, all still passing: `A format that writes no number modifier renders byte for byte as it does today` is proved by them, unedited. `git diff` over `tests/` shows **no changed expectation and no deleted test** — the only edited lines are the `rendered()` helper's two new options, four imports, and the four `adaptProvidedVariables` call sites the design named (`:2265`, `:2281`, `:2381`, `:3280`).
- B15 and B17 (above) are new checks already green at the base.

## Deliberate breaks (each pin bites)

Restored after each; the suite was green again afterwards.

1. `noNegativeZero` returning its value unchanged → A10, A14 **red**.
2. The notation rounded to two decimals on every path instead of only below 0.1 → A5, A6 **red** (`1.3` where the design pins `1.2`, `2K` for 1499.5 under `round`).
3. The Boolean mark ignored in `resolveFormat` → B9, D1, D2 **red**.
4. The document's locale not handed to the formatter → C1, C2, C4, C5 **red**.

## My calls (inside the contract)

- **Spec shape.** Slots are `grouping | notation | style | digits | plus | accounting`; the table's value lands in the slot it fills, exactly as D1's columns read.
- **`long` is a slot value, not an Intl option.** `notation: "long"` throws a `RangeError` (`research`/D1's column is the parser's vocabulary, as CR-S3-03 settled); the formatter maps it to `{ notation: "compact", compactDisplay: "long" }`.
- **`useGrouping`.** `true` with `group`, `false` everywhere else **except** under a notation, where it is left unset so the notation's own pattern decides. Setting it `false` under a notation breaks de-DE's pinned `117.986` (it renders `117986`); setting it `true` breaks `compact|group`'s contrast at 1234 (it would group without `group`).
- **`plus` is `signDisplay: "exceptZero"`**, because `"always"` writes `+0` and the spec wants nothing on zero. It composes with `currencySign: "accounting"` on both ICU versions (measured).
- **The one rounding step** is the formatter's bound read back as a number, in en-US with grouping off. It decides three things and nothing else: the byte unit, the duration split, and the notation's below-0.1 step. A separate read at the digit count shown decides only whether a value is a negative zero, so the plain and percent paths never round twice.
- **`accounting` with no `currency`** formats with a currency formatter and drops the `currency` part plus any whitespace-only literal beside it (that is what turns nl-NL's `(US$ 0,10)` into `(0,10)`).
- **`duration` part arithmetic**: days by `floor`, hours by `floor(/3600) % 24`, minutes by `floor(/60) % 60`, seconds as the remainder, so a fraction of a second survives (`66.75` → `1m 6.75s`).
- **The chain folds at resolve from the entries the segment holds.** Parsing validates the clash; `resolveFormat` folds those same entries into one spec. Keeping the entries in `modifiers` (rather than a spec stored on the segment) is what makes D10's "a form and a number modifier need no code of their own" literally true: `$x|compact|short` is refused because the form is no longer the first name, with no new condition.
- **Names.** `isBoolean` (the member), `declaredType` (the field reader), `readLocale`/`supportedTag`, `numbersOf`/`foldNumber`/`numberSpecOf`/`slotOf`/`numberClash`/`inWrittenOrder`.
- **The refusal sentences** tasks.md will pin: `cannot apply |percent and |currency: a chain takes at most one style` (also `at most one notation`, `at most one digit count`); `cannot apply |bytes and |compact: bytes scales its own number and a notation would scale it again`; `cannot apply |accounting and |percent: accounting is written beside |currency or beside no style`; `cannot apply |accounting and |compact: the platform writes no parentheses beside a notation`. The two names always appear in the order the format wrote them, and the existing channel prefixes `format `, the instrument, or `… 's default format`, and the join's `settings-parse` fault carries `; it renders blank` for a configured provided instrument.
- **The locale refusal** is `locale must be a language tag such as "en-US": <value>`, and its check runs `typeof value === "string"` first, because `Intl.getCanonicalLocales(5)` answers `[]` rather than throwing.
- **`adaptProvidedVariables`'s new parameter goes last**, after `record`, so the four call sites the design names move by exactly one argument.

## Docs for Bambadjan

Every file below says something this change makes false or incomplete. This spike writes none of it (M34 makes the whole pass a docs job, and D12 makes the record an ADR).

- **`docs/adr/0003-a-format-carries-modifiers.md`**, Decision, "What survives of the retired rule is its purpose." → "The format language still never formats a number and never parses Markdown…". A number modifier now formats the number a variable carries, so that clause needs a superseding ADR (D12: the eleven names are one kind in the one table, the platform's `Intl` writes every number, the locale is the document's tag or the platform's default, and a chain that cannot apply is refused; the next free number under `docs/adr/`, 0027 the highest the design names).
- **`docs/formats.md`**, "## Modifiers" → "Modifiers chain, and they apply in the order the format writes them." Number modifiers do not: a chain's number modifiers become one formatting, and it runs before any string mutation. The same section's two tables need the eleven names, the four refusal rules, and the order number formatting takes; "A form is not a modifier" gains that `$x|form|decimal` composes while `$x|compact|short` is refused.
- **`docs/configuration.md`**, "## The configuration file" key table → it lists `rowGap` and nothing else top-level. It needs `locale`: a canonical language tag, its rejection sentence, and that its absence means the platform's own default. The project-document-replaces rule already stated there covers `locale` too.
- **`docs/instruments.md`** (line 51) → "Nine carry a number, and that number is what `$bar(name)` draws". The number is now also what a number modifier formats, on all nine and on any extension variable that declares one; the `Carries a number` column of the table above it keeps its meaning.
- **`docs/extension-authors.md`** (line 180) → "`number` | Optional. The number a `$bar(name)` draws of this variable". It is the variable's reading as a number: a bar draws it and a number modifier formats it. The same file needs the Boolean rule: a variable named for a field its extension declared `"boolean"` counts as a Boolean, so a number modifier leaves its 1 or 0 alone while a bar still draws it, and no provider has to change.
- **`README.md`** → the design's hand-off names "the modifier list it carries". This README carries none (its only mention is the link text "…with variables, forms, modifiers, styles, the bar and the timed piece"), so the pass may find nothing to change there.
- **`ARCHITECTURE.md`** (line 46) → "A variable carries its text, its forms, the foreground colour it owns, the number a bar may draw of it…" and "of the work, … runs a segment's string mutations in the order the format writes them". The number now also reaches a number modifier, and a chain's number modifiers are one formatting that runs before the mutations. `AGENTS.md`'s "Adding an instrument" section states the `|` lookup order and the shared-set rule and stays true as written.

## Not verified

- The `.github/workflows/ci.yml` edit was written to the design's shape (one job, Node 22 then 26, one install, the tarball step last on 26) and read back step by step, but no GitHub run exists: I proved the checks it carries (`typecheck` and the full suite on 22.22.0 and 26.13.1) by hand instead. Node 22.19 itself was not installed here; 22.22.0 is the nearest version above the floor, as the design's Migration Plan already says.
- `Intl` output was measured on this machine's two ICU versions only (77.1 and 78.3). No test pins de-DE's narrow hour, which is the one difference the design records.
- The "one table" scenario ("A name carried in two places") has no runtime test in this repository and I added none: it is a source-inspection scenario, and the shape carries it (one `MODIFIERS` map, no name in `number-format.ts`). Nothing mechanical prevents a later change from adding a second table.
- `$taiknr.recallRunning|loses`-style provider names that collide with a new modifier name still resolve as the provider's form first (ADR 0021's order, unchanged): no test pins that, and CR-R3-02 declined it as already-documented behaviour.
- A provider's numeric reading that throws from one of Jefferson's *own* variables (unguarded numbers) was not exercised: D3 keeps them unguarded, deliberately, and no spec scenario covers it.

## Gaps

- **`notation: "long"` is no Intl option.** D1's table writes `long → notation: long`, and `new Intl.NumberFormat(…, { notation: "long" })` throws `RangeError: Value long out of range for Intl.NumberFormat options property notation`. Design review CR-S3-03 settled that the Value column is the parser's slot vocabulary rather than an Intl option, so the design is not wrong — but a task that passes the slot value straight through to `Intl` fails loudly, and `number-format.ts` must translate it to `{ notation: "compact", compactDisplay: "long" }`. Evidence: a throwaway measurement script in the spike copy's `.pi/marbleization/number-modifiers/`, run on Node 26.13.1 (ICU 78.3) and 22.22.0 (ICU 77.1); the one line that measures it is `new Intl.NumberFormat("en-US", { notation: "long" })`.
- **`useGrouping` is a the-spec-decides-the-option rule the design does not state.** "compact writes the platform's short form" pins de-DE 117986 → `117.986` (which needs grouping on), and "A notation grouped on request" pins de-DE 1234 → `1234` without `group` (which needs grouping off). Both hold only if `useGrouping` is left **unset** under a notation and set `false` on every other path. Measured: `{notation:"compact", useGrouping:false}` → `117986`; `{notation:"compact", useGrouping:true}` → `1.234`; unset → `117.986` and `1234`. A tasks.md test for either string will catch a different choice, but D6/D7 should say which one is right.
- **The design's "accepted count 156" is 155 over the eleven names.** CR-R3-05's settled finding records "the accepted count under M3's rules is 156, measured" for the D13 walk, which enumerates "each subset of the eleven names". The non-empty subsets that can apply number 155: the 156th is the empty chain, which writes no number modifier and so is not a chain. My B13 asserts 155 and says why. A task that asserts 156 over non-empty subsets will fail.
- **`signDisplay` is unstated.** The spec's "sign writes a plus and no sign on zero" needs `"exceptZero"`; `"always"` writes `+0`, and `"never"` writes no plus. Nothing in D6/D7 names the option, and ICU documents `exceptZero` as invalid beside `currencySign: "accounting"` — it works on both ICU versions measured here, so a task on a third ICU would want the spec's `sign|accounting` strings in front of it.
- **No check proves the `locale` reaches an instrument's *threshold* formats.** C5 and C6 prove the document's tag reaches a joined instrument and a late-registered one, and the binding threads it through every state (top level and each threshold) by construction, but no scenario in the delta specs pins a threshold's own format in a document's locale, so no test does either. A task written for the locale row of the design's configuration line will find no scenario to cite.
- **The README hand-off may have nothing to do.** The design's docs list says "`README.md`, for the modifier list it carries", and this README carries no modifier list. The docs pass should confirm rather than hunt for one.
- **Nothing else failed.** The rest of the design held against the code: the four `adaptProvidedVariables` call sites the design names were exactly the four that needed the new argument; `startup.ts`, `registration.ts`, `shipped.ts`, `package.json`, `tsconfig.json` and the layout spec needed no change; the join re-parses a held chain as the modifier (C6); `configurationSource`, `readWithProvider` and `readAwaiting` in the suite needed no widening for a document `locale`; and every pinned string in both delta specs rendered as written on ICU 77.1 and 78.3.
