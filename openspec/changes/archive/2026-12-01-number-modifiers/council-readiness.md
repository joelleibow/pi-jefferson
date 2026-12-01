{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready to design against as written. Fix one blocking structural problem: the statusline delta files about twenty new requirements under a single MODIFIED header, so validate and archive will fail. Then settle the spec points that would otherwise force the coder to invent behaviour. Compact on de-DE contradicts R10 and the research. Compact and bytes contradict the two-decimal rule (R11). `bytes` unit text (`512 B`) is not what Intl produces. `duration` edge cases are undefined. The locale-from-environment path cannot be tested as written. The Boolean rule can misfire on non-0/1 numbers. The behaviour when a provider's `number` throws is unspecified. The pairwise combination matrix and negative-zero coverage are thin. The migration facts for rollback and the Node 22 floor are missing. Nothing here needs Joel except the three owner questions below. I picked a default for each.",
  "findings": [
    {
      "id": "RD-1",
      "severity": "blocking",
      "location": "specs/statusline/spec.md line 3 (the only `## ` header in the file)",
      "finding": "Every requirement in the statusline delta sits under `## MODIFIED Requirements`. About twenty of them are new: 'A number modifier formats…', 'group…', 'compact…', 'decimal…', 'percent…', 'currency…', 'accounting…', 'sign…', 'round…', 'duration…', 'bytes…', 'Long compact…', 'Number modifiers follow the machine's locale', 'A top-level locale overrides…' and others. The instrument-registration delta correctly uses `## ADDED Requirements`.",
      "rationale": "OpenSpec merges MODIFIED headers by matching an existing requirement title. A MODIFIED title that is absent from `openspec/specs/statusline/spec.md` fails validation and archive. Only three requirements here exist today: 'An instrument's format is plain text and variables', 'A modifier follows a variable or literal text' and 'The string modifiers…'.",
      "concrete_case": "Run `openspec validate number-modifiers` or archive: 'A number modifier formats the number a variable hands out' is a MODIFIED target with no base requirement, so the run errors or the requirement is dropped.",
      "recommendation": "Split the file into `## MODIFIED Requirements` (the three existing titles, each with its full scenario list kept) and `## ADDED Requirements` (everything else). Re-run validate before design starts. I compared the three modified bodies with the live spec at lines 552–842 and found no scenario dropped except the intentional rewording in 'Chained modifiers'."
    },
    {
      "id": "RD-2",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'compact writes the platform's short form' scenario 'A locale that abbreviates no thousands', and 'group writes the locale's group separators' (`no other modifier MAY add one of its own`)",
      "finding": "The spec says de-DE `compact` on 117986 renders `117986`, with no separator. Chidi §1 measured `117.986` for de-DE compact on that input. Michael's trap 8 and R10 both say German shows `117.986`. The spec invents a grouping-off rule that departs from the platform output R10 chose ('A' = locale-driven, as the platform writes it).",
      "rationale": "The spec says compact is the platform's own form (R10), but the scenario pins output that only a hidden `useGrouping:false` would produce. A coder following R10 and the research gets `117.986`. A coder following the scenario overrides the platform. Both read as compliant.",
      "concrete_case": "`LANG=de_DE.UTF-8`, format `$totalTokens|compact`, total 117986. R10, trap 8 and Chidi give `117.986`. The scenario demands `117986`. Also unsaid: whether `|compact|group` is allowed and what it renders.",
      "recommendation": "Resolve with Joel (owner question 1). Default: follow R10, so de-DE renders `117.986`, and reword 'no other modifier MAY add a separator' to exempt notation-carried separators. If instead grouping-off stays, state `useGrouping:false` explicitly for compact, say so in the ADR, and add a scenario where compact and `group` are written together."
    },
    {
      "id": "RD-3",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A number shows at most two of its decimals' and the compact requirement",
      "finding": "R11 says every number modifier shows at most two decimals. Intl compact's default keeps two significant digits, not two decimals. Chidi's en-US table gives `-0.097`, `0.097` for ±0.0973. That is three decimals, so it breaks 'at most two' on compact. Forcing `maximumFractionDigits:2` instead changes 117986 to `117.99K` and 1234000 to `1.23M`, which breaks the pinned `118K` and `1.2M`.",
      "rationale": "The spec requires both outputs and offers no rule that yields both. The coder has to choose a rounding strategy, which breaks the zero-decision rule.",
      "concrete_case": "`$cost|compact` with cost 0.0973 gives `0.097` by default, so the 'at most two' MUST fails. The same format with `maximumFractionDigits:2` and `$totalTokens|compact` on 117986 gives `117.99K`, so the `118K` scenario fails.",
      "recommendation": "Add a rule and scenarios: for example, compact keeps the platform's notation rounding at or above 1000 and caps decimals at 2 below 1000. Or amend the two-decimal requirement to except compact. Test with 0.0973, 1.2345, 999.999, 999999 and 1234000."
    },
    {
      "id": "RD-4",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'bytes scales its number by 1000'",
      "finding": "Scenarios pin `1.3 kB` for 1337 and `512 B`. `1.3 kB` is one decimal, but R11's two-decimal cap gives `1.34 kB`, and the spec states no one-decimal rule for bytes. `512 B` is not what Intl writes. Chidi §5: en-US short writes `512 byte` and narrow writes `512B` with no space. Only the kilobyte and megabyte symbols match. The spec says 'write the locale's unit name'.",
      "rationale": "Four things the coder must pick are unstated: the significant-digit or decimal rule, which `unitDisplay` to use, the spacing, and what happens past the unit table. Intl stops at petabyte. Negatives and the rollover boundary are also open.",
      "concrete_case": "1337 gives `1.34 kB` under R11 and `1.3 kB` under the scenario. 512 gives `512 byte` from Intl and `512 B` in the scenario. 999999 gives `1000 kB` or `1 MB` depending on which rounding happens first. 1e18 is also unspecified.",
      "recommendation": "Decide in the spec: the digit rule (a fixed 1 decimal, or 2 sig digits, plus how it fits R11), the byte unit's display and spacing (a Jefferson rule or Intl `narrow`), the rollover boundary, the top unit and negative handling. Add scenarios for 0, 999, 1000, 999999, 1e18 and -1337. Fix whichever of 1337's `1.3 kB` or R11 is wrong."
    },
    {
      "id": "RD-5",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'duration reads its number as seconds' vs 'Number modifiers follow the machine's locale'",
      "finding": "`duration` has three scenarios (66, 3725, 45). It states nothing for 0, a negative, a fractional second (59.6, 0.4), a value of a day or more (90000), or exactly 3600. It does not say whether the unit letters follow the locale. 'Every number modifier MUST use the machine's locale', yet Intl.DurationFormat is absent on Node 22 (trap 5) and `1m 6s` is English.",
      "rationale": "'Leaving out a part whose value is zero' gives an empty string for 0. A renderer cannot place an empty text. Locale conformance depends on whether `Intl.DurationFormat` is used when present, which would make Node 22 and Node 26 differ for the same format.",
      "concrete_case": "`|duration` on 0 renders nothing (or `0s`?). `|duration` on 59.6 renders `59.6s`, `1m` or `0m 60s`. `|duration` on 90000 renders `25h` or `1d 1h`. On de-DE, `1m 6s` or `1 Min., 6 Sek.`.",
      "recommendation": "Add a spec line and scenarios for: 0 (propose `0s`), negative, fractional (round to whole seconds before splitting, and pin the carry), at least 1 day (hours-only is simplest), and locale (state that the letters are fixed `h m s` and carve duration out of the locale rule, or use Intl where it exists and fall back on 22; the second path breaks Node 22 and Node 26 parity)."
    },
    {
      "id": "RD-6",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'Number modifiers follow the machine's locale' and its scenarios",
      "finding": "The spec does not say how the environment becomes a BCP 47 tag, or where Jefferson reads it. Chidi §3 shows ICU reads `LC_ALL` then `LANG` at process start. Node's default locale does not change when `process.env.LANG` is set at runtime. The scenarios ('the machine sets `LANG=de_DE.UTF-8`') can be tested only if Jefferson parses an injected env object, or if the test runs in a child process. 'A locale variable the platform ignores' is a vacuous test if Jefferson parses env itself.",
      "rationale": "The zero-decision rule is broken on four points: the seam (injected env or `resolvedOptions().locale`), the POSIX-to-BCP47 conversion (strip `.UTF-8` and `@euro`, `_` to `-`), the `C`, `POSIX` and `C.UTF-8` mapping, and the treatment of an empty `LC_ALL`.",
      "concrete_case": "`LC_ALL=C LANG=de_DE.UTF-8`: ICU gives en-US because `LC_ALL` wins. `LC_ALL=` (empty) with `LANG=de_DE.UTF-8`: POSIX treats empty as unset, Jefferson-side parsing might not. `LANG=en_US.UTF-8` gives RangeError if passed to Intl unconverted. `LANG=xx_YY` should silently fall back, unlike the config key, which rejects.",
      "recommendation": "Decide the seam in design: a pure function `machineLocale(env)` called once at the composition root, with its result passed as a value. Spec the conversion and fallback table. Add scenarios for `LC_ALL` over `LANG`, empty `LC_ALL`, `C`, `C.UTF-8`, `en_US.UTF-8`, a malformed `LANG` (falls back, never throws or rejects), and `LANGUAGE` (ignored). Drop or reword the 'platform ignores' scenario to name Jefferson's own rule."
    },
    {
      "id": "RD-7",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md ('A variable named for a boolean field counts as a Boolean'); owner-rulings.md R13",
      "finding": "The rule says a variable named for a boolean field has 'no number' whatever the number is. R13 says Jefferson 'ignores the 1 or 0 number'. The live registration spec already has a scenario: a boolean field `deciding` with a variable rendering `deciding 3`. A variable named for a boolean field can carry a meaningful count. The rule also does not say where the field type reaches the number path, because `instrument-binding.ts` (the adapter around lines 261–275) wraps `number()` with only `view()`.",
      "rationale": "The name-match rule gives false positives. A user who writes `$ext.deciding|group` for a count of 3 silently gets the text, and no provider can opt out without renaming. The layer that holds the extension's field types versus the layer that formats numbers is also undecided.",
      "concrete_case": "Boolean field `deciding`, variable `deciding` with text `deciding 3` and number 3: `$ext.deciding|round`. The spec says text (`deciding 3`). A reasonable user expects `3`. Also: variable `x` registered before its boolean field `x` is declared in a later registration. Is it a Boolean at the first render?",
      "recommendation": "Owner question 2. Default: apply the Boolean rule only when the boolean-named variable's number is exactly 0 or 1 (R13's words), and add a scenario with 3. Spec that the field type is read at render time, not registration time, so late field declaration works. Decide the seam now: the binding passes an `isBoolean` flag with the resolved number, so the format layer never sees field types. Add a scenario for a late-declared field."
    },
    {
      "id": "RD-8",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A number modifier on a value that has no number is ignored'",
      "finding": "The requirement lists 'missing, null or not finite' but no scenario covers a non-finite number or a throwing `number()`. The adapter turns a non-finite or wrong-type return into `null` and records a wrong-type fault. A throw returns `undefined`, which the bar treats as unknown. The spec says 'no warning MUST be drawn', which collides with the fault ledger that already records the wrong-type return.",
      "rationale": "Michael's orientation leans to 'text renders, fault recorded once'. The spec does not say so. The coder has to decide whether a throw blanks the piece, renders text, or whether the fault is recorded once per render or once per session.",
      "concrete_case": "Provider `number` returns NaN or throws on `$taiknr.x|group`. Is the row `x`'s text (R3), blank, or a thrown render? Does the ledger record it every repaint?",
      "recommendation": "Add scenarios: number returns NaN, Infinity and a string (text renders, wrong-type fault recorded once as today), and `number()` throws (text renders, fault recorded once). Scope 'no warning MUST be drawn' to the document-load warning. Say that the format never calls `number()` more than once per cell per sample."
    },
    {
      "id": "RD-9",
      "severity": "major",
      "location": "proposal.md 'Deliberately not in this change'; specs/statusline/spec.md (combination coverage)",
      "finding": "The proposal leaves 'a contradiction between two number modifiers on one piece' to the design. The spec's only pair scenarios are `percent|sign` in either order, `currency|accounting`, `accounting|currency` (implied) and a number modifier beside a text mutation. Unspecified pairs include `round|decimal`, `compact|group`, `compact|decimal`, `percent|round`, `percent|currency`, `bytes` and `duration` with anything, `sign|accounting`, `accounting` on a non-money count, `round|round`, and `group|group`.",
      "rationale": "The zero-decision rule needs the matrix before the tasks exist, since each cell needs its own failing test. 'Refuse at load' (Michael's lean) and 'last wins' are both possible. Refusing at load must also work for a provider name that registers late (the held-form path).",
      "concrete_case": "`$cost|round|decimal`. Two digit counts, so it is either refused at load or last wins. `$totalTokens|accounting` gives `117986.00` today under the 'A style that writes money MUST write both' rule. A user probably did not expect that. `$x|bytes|compact`: Chidi §5 `118K kB` if combined.",
      "recommendation": "Design must settle a full pairwise table (compose, refuse at load or last wins), and the spec should carry one scenario per rule. Include refused combos at load and the late-registration timing of that refusal. Settle in the spec what `accounting` does to a non-money number."
    },
    {
      "id": "RD-10",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'No number renders as negative zero'",
      "finding": "Two scenarios cover only `round` (-0.001) and `decimal` (-0.001). Not covered: an input of literal `-0`, and `accounting`, `currency`, `compact`, `percent`, `bytes`, `duration`, `sign` with sub-rounding negatives. The proposal and Michael's trap 4 note that accounting gives `($0.00)` for -0.0973 rounded at zero decimals, and `signDisplay:'negative'` handles it only if every modifier sets it.",
      "rationale": "The requirement says 'whatever modifier wrote it'. With the current scenarios the rule is provable for two modifiers out of eleven.",
      "concrete_case": "`$cost|accounting` on -0.001 gives `($0.00)` under default sign handling and should give `0.00`. `$x|compact` on -0.0001 gives `-0`. `$x|bytes` on -0.4 gives `-0 B`. Provider `number` of `-0` through `$x|group` gives `-0`.",
      "recommendation": "Add scenarios for -0 input and one sub-rounding negative per modifier family. State that sign suppression applies after rounding. Name Node 22 and Node 26 as both being verified (trap 4 measured both)."
    },
    {
      "id": "RD-11",
      "severity": "major",
      "location": "proposal.md Impact 'Runtime'; ci.yml:26; tsconfig.json lib ES2023; specs (all pinned strings)",
      "finding": "Spec scenarios pin ICU strings. CI runs Node 26 only, while pi's floor is Node 22.19. The proposal records 'CI pins strings on Node 26's ICU only', but no scenario or task proves the same strings on Node 22 (ICU 77.1). The proposal also states the platform has `Intl.DurationFormat` absent on Node 22 and ES2023 lib typing fails TS2550 for it. I could not confirm that the repository's TypeScript lib types `signDisplay:'negative'` or `currencySign` for `NumberFormatOptions`. Neither file turned up under `node_modules/typescript/lib` through my search.",
      "rationale": "A passing Node 26 suite does not show the claim that formats behave on the floor. Michael measured only en-US and de-DE compact. fr, ja, es and nb were not run on 22.",
      "concrete_case": "`signDisplay:'negative'` or `roundingMode` typed as unknown option names triggers a tsc error under `lib: ES2023`. Node 22.19 with small-icu returns en-US for de-DE, so every de-DE scenario fails there.",
      "recommendation": "In design: add a Node 22 job (or a stated manual check) running the number-modifier tests, or restrict the pinned strings to en-US and de-DE and state the floor check. Verify `tsc` accepts every Intl option the formatter uses. If not, plan a typed wrapper (a local interface) rather than raising `lib`."
    },
    {
      "id": "RD-12",
      "severity": "major",
      "location": "specs/statusline/spec.md, 'A top-level locale overrides the machine's'; configuration.ts:756–763 (rowGap precedent) and the `RejectedConfiguration` path",
      "finding": "Rollback and version skew are untouched by the spec. After reverting, a document using `$x|group` hits the old 'names neither a modifier Jefferson implements nor a foreground colour' error, which rejects the whole document, so every instrument shows the default row. A document with `locale` is silently accepted by the old code (it warns on no unknown top-level key, per the `shortcut:` comment at configuration.ts:753). Mid-flight reload is safe because documents are re-read per session.",
      "rationale": "The two fail differently on revert: a loud whole-document rejection versus a silently ignored locale. The design's Migration Plan must say so, because no task can handle it afterwards. The `locale` rejection on machines whose ICU lacks the tag also rejects the whole document, a new failure that depends on the machine, not the config.",
      "concrete_case": "Joel adds `|group` and `locale: \"de-DE\"`, then the release is rolled back. The footer reverts to defaults for all rows with a warning naming `group`. A shared agent config on a small-ICU Node 22 build rejects `locale: \"de-DE\"` there while loading on his Mac.",
      "recommendation": "Put these facts in design.md's Migration Plan (not in tasks.md): note that revert rejects documents using new names, tell users to strip them before downgrading, and decide whether an unsupported-ICU locale rejects the document or warns and falls back. If it rejects, add a scenario saying the warning names the Node ICU limitation."
    },
    {
      "id": "RD-13",
      "severity": "minor",
      "location": "specs/statusline/spec.md, 'A number modifier on a value that has no number is ignored' (first sentence)",
      "finding": "The text says 'literal text with nothing before it'. Literal text such as `via|round` has text before the pipe. The existing requirement 'A modifier with nothing before it' rejects a pipe preceded by nothing. The wording of the new requirement points at that rejected shape instead. The proposal says the right phrase: 'literal text with no variable before it'.",
      "rationale": "A coder reading the new requirement could implement either rejection or ignoring for `🧠 |round $model`.",
      "concrete_case": "`🧠 |round $model`: the existing scenario says reject the document. The new text suggests ignore.",
      "recommendation": "Reword to 'literal text, which is not a variable and carries no number', and add a scenario stating that `|round` with nothing before it is still rejected by 'A modifier with nothing before it'."
    },
    {
      "id": "RD-14",
      "severity": "minor",
      "location": "proposal.md 'What Changes' (long compact); specs/statusline/spec.md 'Long compact writes the platform's long notation'",
      "finding": "The long-compact modifier has no name. The scenarios say 'the long-compact modifier', which cannot be written as a test. A name can collide with a theme foreground (the foreground check runs after Jefferson's names), with a provider form named the same, or with R7's rule that no name carries a digit count.",
      "rationale": "Public names must be settled before tasks exist. Joel only said 'include if easy'. The platform makes it one option beside compact, so it is easy.",
      "concrete_case": "Test title 'A long form in English' has no `|name` to write.",
      "recommendation": "Design picks the name before tasks. Check it against pi's foreground names, and add the name to the scenarios. Re-check the collision measurement (none of the 49 names matched) for every added name."
    },
    {
      "id": "RD-15",
      "severity": "minor",
      "location": "specs/statusline/spec.md, 'A name carried in two places' (inherited, unchanged)",
      "finding": "The one-table scenario still reads 'the style and string modifier names'. The proposal says the number modifiers join the one table. The scenario is in the MODIFIED requirement but not extended.",
      "rationale": "The one-table property would not be proven for the eleven new names, and the proposal's own claim ('join the one modifier table') has no test.",
      "concrete_case": "A coder could add a second list of number names in the formatter and every scenario still passes.",
      "recommendation": "Edit the scenario to read 'style, string and number modifier names'. Give the test: a source inspection that finds no second list of the names."
    },
    {
      "id": "RD-16",
      "severity": "minor",
      "location": "specs/statusline/spec.md, 'A top-level locale overrides the machine's'",
      "finding": "Boundary cases for the `locale` value are partly covered. Missing: non-string values (a number, `null`, an array), an empty string, a tag with a Unicode extension (`en-US-u-nu-arab`, accepted by Intl, would render non-Latin digits), a well-formed tag whose region is unsupported (`en-XX`, which `supportedLocalesOf` may accept), a lowercase `en-us`, and `locale` placed inside an instrument (not top-level). The warning wording for the unsupported tag ('names `locale` and the expected form') is stated only for the POSIX spelling.",
      "rationale": "Michael says validate 'as strictly as rowGap'; rowGap has explicit scenarios for each type.",
      "concrete_case": "`\"locale\": 5` or `\"locale\": \"\"`: reject or fall back? `\"locale\": \"en-US-u-nu-arab\"` renders digits tests cannot match.",
      "recommendation": "Add scenarios for non-string, empty, extension tag (decide: accept or reject), `en-us` (canonicalise or reject), and a stated test for the unsupported check (name the Intl call). Add: every rejection names `locale` and `en-US`."
    },
    {
      "id": "RD-17",
      "severity": "minor",
      "location": "specs/statusline/spec.md (new requirements generally); research-eleanor.md §1 (`$timed`)",
      "finding": "Several existing paths have no scenario for number modifiers: a modifier after `$timed(name, seconds)`, which the live spec treats as a chain written after the variable; the form-then-number chain `$x|form|compact` (the proposal leaves it to the design); `$thinking|group` on an unknown value (text blanks, per ADR 0020); literal digit text `1234|group` (the 'never parse a number out of text' rule); and a variable whose text looks numeric but carries no number. The last is covered in part by `$taiknr.saved|group`.",
      "rationale": "'Never parses a number out of text' is a MUST with only one scenario. The timed path is a separate segment kind in `format.ts`.",
      "concrete_case": "`1234|group` as literal text in a format: the rule says it renders `1234`; no test pins it. `$timed(cost, 5)|decimal`: the segment holds a variable and modifiers, and nothing says number modifiers apply.",
      "recommendation": "Add the five scenarios, or state explicitly in design that they are covered by an existing scenario."
    },
    {
      "id": "RD-18",
      "severity": "minor",
      "location": "specs/statusline/spec.md, 'accounting writes a negative in the locale's pattern'; research-chidi.md §1; michael-orientation.md trap 7",
      "finding": "The spec pins en-US `(0.10)` and de-DE `-0,10`. It adds no currency symbol, so the implementation must format as currency and drop the symbol parts. Chidi measured a dangling no-break space in de-DE after the symbol is removed. Locales that put a space between symbol and number (nl-NL, pt-BR) or use a different position are unspecified.",
      "rationale": "The trimming rule is an implementation detail the tests have to pin. Two coders will trim different things.",
      "concrete_case": "nl-NL `€ -0,10` after symbol removal leaves `-0,10` or ` -0,10`. fr-FR leaves a U+00A0 before the removed `$US`.",
      "recommendation": "State: remove the currency part and any literal whitespace adjacent to it, then trim. Add a scenario for one symbol-first locale (nl-NL or pt-BR) and one symbol-last locale besides de-DE. Test with code points."
    },
    {
      "id": "RD-19",
      "severity": "minor",
      "location": "proposal.md Impact 'Docs' and 'ADR 0003 … superseded by a new ADR'",
      "finding": "The proposal lists the docs, README and a new ADR as part of the change. If the design carries any of these as tasks, they break the rule that `tasks.md` has no Markdown doc tasks (Bambadjan owns the docs pass). The new ADR is required by AGENTS.md and is itself Markdown.",
      "rationale": "The task-hygiene rule is mechanical.",
      "concrete_case": "A task 'Write ADR 0028' or 'Update docs/formats.md' in `tasks.md`.",
      "recommendation": "Keep every doc and the ADR out of `tasks.md`. Put them in design.md as handed to Bambadjan. The contract's `number` comment is a code comment and is allowed in a code task."
    }
  ],
  "assumptions": [
    {
      "assumption": "The statusline delta has only one `## ` header (confirmed by grep), and the new requirements are absent from the live spec (confirmed: the live spec has no 'number modifier' requirement).",
      "status": "verified"
    },
    {
      "assumption": "Unknown top-level keys are ignored by the current reader (configuration.ts comment at line 753) and an unknown modifier name rejects the whole document.",
      "status": "verified"
    },
    {
      "assumption": "The adapter's `number()` returns `undefined` only when the provider throws, `null` for no number or a non-finite or wrong-type return, and that it has no access to field types (instrument-binding.ts around lines 261–275).",
      "status": "verified"
    },
    {
      "assumption": "CI runs on Node 26 only (ci.yml:26) and tsconfig uses `lib: [\"ES2023\"]`.",
      "status": "verified"
    },
    {
      "assumption": "Chidi's and Michael's Intl measurements (de-DE compact `117.986`, `512 byte` in en-US short, `($0.0973)`, LC_ALL then LANG) are accurate on Node 26. I did not re-run them.",
      "status": "unverified"
    },
    {
      "assumption": "TypeScript with `lib: ES2023` types `signDisplay:'negative'`, `currencySign` and `useGrouping` values the formatter needs. My search of node_modules/typescript/lib returned nothing for them.",
      "status": "unverified"
    },
    {
      "assumption": "OpenSpec archive errors on a MODIFIED header whose requirement title is not in the live spec.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "For `compact` on a German machine and 117986, which output do you want: `117.986` (the platform's compact form, which does not abbreviate thousands in German) or `117986` (the spec's current text, which turns off grouping)?",
      "options": [
        "`117.986` (platform form, as R10 option A quoted)",
        "`117986` (compact never writes a separator)"
      ],
      "recommended_option": "`117.986` (platform form, as R10 option A quoted)",
      "why": "R10 quoted option A as 'German shows 117.986 and 1 Mio.' and Joel answered 'A'. The spec's own scenario departs from that without a ruling. Pick the first and I reword 'no other modifier MAY add a separator'."
    },
    {
      "question": "Should a variable named for a boolean field ignore its number whatever the value, or only when the number is 0 or 1?",
      "options": [
        "Only when the number is exactly 0 or 1",
        "Whenever the variable's name matches a boolean field"
      ],
      "recommended_option": "Only when the number is exactly 0 or 1",
      "why": "R13 says 'ignore the number version that is 1 or 0'. The live spec already has a boolean field `deciding` with a variable whose text carries a count (`deciding 3`). Name-only matching would silently ignore a real count on `$ext.deciding|group`."
    },
    {
      "question": "How many decimals does `bytes` show: R11's two (`1337` gives `1.34 kB`), or one (`1.3 kB`, as the spec writes it)? And is the byte unit written `512 B` (a Jefferson spelling) or the platform's `512 byte`?",
      "options": [
        "Two decimals and the platform's unit text",
        "One decimal and `B` spelled by Jefferson"
      ],
      "recommended_option": "Two decimals and the platform's unit text",
      "why": "R11 says two decimals is the default everywhere and R10 prefers the platform's own output over a rule of Jefferson's. The spec's `1.3 kB` and `512 B` follow neither."
    }
  ],
  "not_checked": [
    "Whether tests/ and docs/ files named in research-eleanor.md exist at the quoted paths. I read only configuration.ts, instrument-binding.ts, the two live specs, ci.yml, tsconfig.json and package.json.",
    "The taiknr repository's declaration file (`jefferson-instruments-declaration.ts`) beyond the claims in research-eleanor.md.",
    "Whether pretty-bytes, pretty-ms or another package is needed for `bytes` and `duration` (design's choice) and whether it fits the Node 22 floor and the erasable-TypeScript rule.",
    "ICU behaviour on Node 22 for any locale or modifier pair (I ran nothing; Michael measured en-US and de-DE compact only).",
    "Behaviour when pi launches from a GUI with LANG unset (Chidi's open gap).",
    "The `.openspec.yaml` schema and OpenSpec CLI validation output; I did not run `openspec validate`."
  ]
}