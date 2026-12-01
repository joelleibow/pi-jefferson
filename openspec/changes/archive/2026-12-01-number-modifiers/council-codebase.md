{
  "assumptions": [
    {
      "assumption": "`MODIFIERS` is the one modifier table at format.ts:48, and a `|name` in it is looked up before the live theme's foreground colours (format.ts:273-286).",
      "status": "verified"
    },
    {
      "assumption": "`parsePlain` refuses every `|name` (format.ts:359-362), so a notice kind's text needs no change for the ten new names.",
      "status": "verified"
    },
    {
      "assumption": "`$bar(...)` refuses a modifier written directly after it (format.ts:289-291), so the new names are refused there without new code.",
      "status": "verified"
    },
    {
      "assumption": "The contract's `number` is optional, types-only, and a comment-only edit keeps `tests/jefferson.test.ts:356-364` (\"the contract and field-value strip to nothing\") green.",
      "status": "verified"
    },
    {
      "assumption": "`readConfiguration`/`ConfigurationSource` is the only value boundary into a render (configuration.ts:60-85, 883; startup.ts:149) and ~20 test call sites construct that source (tests/configuration.test.ts, tests/registration.test.ts, tests/footer-setup.test.ts, tests/instrument.test.ts).",
      "status": "verified"
    },
    {
      "assumption": "No file under `extensions/` reads `process.env` today (grep over extensions/: no matches), so the machine-locale read is a new environment read.",
      "status": "verified"
    },
    {
      "assumption": "Every shipped `.ts` under `extensions/` must be listed with its exact export keys in the pin at tests/jefferson.test.ts:337-354, and a new grouping directory needs a rule in extension-source-layout (spec:330-337, :523-540).",
      "status": "verified"
    },
    {
      "assumption": "A provider's `number` that throws already renders the variable's text and records one fault deduped by scope (instrument-binding.ts:181-188, 271-286; faults.ts record), answering the orientation's open question for that path.",
      "status": "verified"
    },
    {
      "assumption": "Neither taiknr's declaration nor Jefferson's own variables declare a form named for any of the ten new names (taiknr declaration has no `forms`; path declares base/absolute/relative), so the new names shadow no live form.",
      "status": "verified"
    },
    {
      "assumption": "de-DE short compact renders `117.986` (not `117986`) on Node 22.22 and Node 26.13.1.",
      "status": "unverified"
    },
    {
      "assumption": "Locale-sensitive outputs contain U+00A0/U+202F where the deltas write a typed space (de-DE percent `43,2 %`, de-DE compact `1 Mio.`, de-DE bytes `1,3 kB`).",
      "status": "unverified"
    },
    {
      "assumption": "`openspec validate --strict` rejects a delta whose MODIFIED requirement header is absent from the canonical spec.",
      "status": "unverified"
    }
  ],
  "findings": [
    {
      "concrete_case": "A Linux machine with `LANG=en_US.UTF-8` and no `LC_ALL` -- this repository's own host environment (research-chidi.md §1) -- starts pi: the locale boundary hands `en_US.UTF-8` to the formatter, `RangeError: Invalid language tag` is thrown inside `session_start`, `readConfiguration` rethrows it (configuration.ts:929-940 catches only `RejectedConfiguration`), the handler exits and no footer is ever installed.",
      "finding": "The requirement pins the raw environment values -- \"`LC_ALL` when it is set, otherwise `LANG`, resolved once when the extension starts and handed in as a value\" -- and says nothing about converting a POSIX spelling or about a machine tag that is malformed or unsupported.",
      "id": "F-01",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"Number modifiers follow the machine's locale\" (lines 603-624); extensions/jefferson/startup.ts:136-200; extensions/jefferson/configuration.ts:929-940",
      "rationale": "`Intl.NumberFormat` throws `RangeError` on `en_US.UTF-8`, which is the ordinary POSIX spelling on Linux and macOS (research-chidi.md §3), and the composition root has no try/catch, so the failure is not \"US separators instead of German\" -- it is a statusline that never renders, with no warning. The document path refuses a POSIX tag explicitly (\"A POSIX spelling\" scenario), which makes it likely the same strict check will be applied to the machine value.",
      "recommendation": "Say in the delta that the machine's locale is resolved, never refused: hand in `new Intl.NumberFormat().resolvedOptions().locale` (already BCP 47, never throws, already fallback-resolved), or convert POSIX (`_`→`-`, drop `.encoding`/`@modifier`) and fall back to `en-US`. Keep the strict refusal for the document's `locale` only, and let the design name the one conversion point.",
      "severity": "blocking"
    },
    {
      "concrete_case": "`openspec validate --strict` on this change (AGENTS.md:16), or the archive step: \"A number modifier formats the number a variable hands out\", \"group writes the locale's group separators\" and seventeen siblings have no requirement of that name in openspec/specs/statusline/spec.md, so the delta cannot validate or merge.",
      "finding": "The file has one `## MODIFIED Requirements` heading, and 19 of the 22 requirement headers under it do not exist in the canonical spec; they are new requirements filed as modifications.",
      "id": "F-02",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:3-661 (single `## MODIFIED Requirements` section)",
      "rationale": "Every archived delta in this repository splits the three sections (archive/2026-11-29-shared-variables/specs/statusline/spec.md:12 ADDED, :567 MODIFIED, :1905 REMOVED), and the instrument-registration delta of this same change correctly uses `## ADDED Requirements`. OpenSpec's MODIFIED operation requires a matching requirement in the current capability, so this artifact's merge is ill-defined as written.",
      "recommendation": "Split the file: `## ADDED Requirements` for the 19 new headers (\"A number modifier formats the number a variable hands out\" through \"A number modifier changes the value's text alone\"), `## MODIFIED Requirements` for the three that exist (\"An instrument's format is plain text and variables\", \"A modifier follows a variable or literal text\", \"The string modifiers are capitalize, upper and lower\").",
      "severity": "blocking"
    },
    {
      "concrete_case": "`Intl.NumberFormat(\"de-DE\",{notation:\"compact\"}).format(117986)` is `117.986`. A coder who honours the pinned THEN must set `useGrouping:false` on compact, which then contradicts the same requirement's \"MUST write the platform's short compact notation\" and drags percent/bytes/currency locale strings with it; a coder who honours the platform leaves a red test.",
      "finding": "The scenario \"A locale that abbreviates no thousands\" pins de-DE `117986` \"because German's short form abbreviates no thousands and no separator is written\", but the platform writes `117.986` for that input in de-DE, and the same requirement forbids adding a form of Jefferson's own.",
      "id": "F-03",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"compact writes the platform's short form\", scenario \"A locale that abbreviates no thousands\" (lines 331-359)",
      "rationale": "research-chidi.md §1 records the de-DE short-compact row as `117.986`, and michael-orientation.md trap 8 repeats `117.986` and reports the same output on Node 22.22 (ICU 77.1) and 26.13.1 (ICU 78.3). R10 bound the change to option A, \"the locale's own short form, as the platform writes it\"; producing `117986` is the layout rule over the platform's output that R10 rejected in options B and C.",
      "recommendation": "Change the scenario to `117.986` (U+002E), or take the grouping question back to Joel before pinning it. If the platform output is kept, F-04's universal sentence must be scoped at the same time.",
      "severity": "blocking"
    },
    {
      "concrete_case": "`$contextTokens|compact` for 117986 on a de-DE machine: the compact requirement renders `117.986` (the platform's grouped short form), and the group requirement says no separator may appear because `group` was not written. Same number, two requirements, opposite outputs.",
      "finding": "The requirement says \"`group` MUST write the locale's group separators in the number. Without it a number MUST carry none: no other modifier MAY add one of its own\", which is false for `compact` in every locale whose short form keeps grouping.",
      "id": "F-04",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"group writes the locale's group separators\" (lines 308-330), sentence and scenario \"No other modifier groups\"",
      "rationale": "research-chidi.md §1 states plainly that de-DE and es-ES short compact \"can therefore return a full grouped number\" (`117.986`, `1234`), and R10 chose that platform-driven form. A universal no-separator sentence silently overrides a binding ruling in one locale and not another, which is the hardest kind of rule to test.",
      "recommendation": "Scope the sentence to the modifiers that choose a digit count, sign, style or scale (`round`, `decimal`, `sign`, `percent`, `currency`, `accounting`, `duration`, `bytes`) and say that `compact` renders the platform's notation including whatever grouping it carries.",
      "severity": "major"
    },
    {
      "concrete_case": "`$cost|percent|sign` with cost 5: a written-order rule applies `percent` first (`0.05%`) and then `sign` (`+0.05%`), while `$cost|sign|percent` gives `+5%`; the spec requires whichever the coder picks to render `+43.2%`-style identical output for both orders, which is exactly what a within-kind written order forbids.",
      "finding": "The requirement names exactly four kinds -- style, colour, text mutation and number formatting -- then says \"within one kind the order written MUST decide\"; its first scenario writes two number modifiers, `$contextPercent|percent|sign` and `$contextPercent|sign|percent`, and requires both to render `+43.2%`. Two number modifiers are one kind, so the clause and the scenario cannot both hold.",
      "id": "F-05",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"A chain applies its modifiers by kind, not as written\" (lines 276-307)",
      "rationale": "This is the single rule the coder implements first, and it is unsatisfiable as written. The proposal deliberately leaves contradictions between two number modifiers to the design, but the delta has already decided it against itself, so the design cannot settle it without contradicting a MUST.",
      "recommendation": "Drop the within-kind clause for number formatting and say the number kind's internal order is Jefferson's to fix (scale, then notation, then digits, then sign, then grouping), or list number sub-kinds in the requirement so `percent|sign`, `sign|percent` and combinations such as `currency|accounting` are all decided.",
      "severity": "blocking"
    },
    {
      "concrete_case": "The delta's own \"A count of dollars\" scenario -- `cost` 117986, format `$cost|currency` -- renders `$100.00` if the modifier formats the clamped number, and `$117986.00` only if it reads the raw reading. `$cost|group` shows the same fault on any session above $100.",
      "finding": "No requirement says a number modifier reads the variable's raw `number(readings)`. The only number that reaches a render today is the bar's, and its normaliser clamps to 0-100.",
      "id": "F-06",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"A number modifier formats the number a variable hands out\" (203-227); extensions/jefferson/components/visuals/bar.ts:18-24; extensions/jefferson/components/instruments/instrument-binding.ts:415-422",
      "rationale": "`percentDrawn` returns `Math.min(100, Math.max(0, reading))` before anything else reads the number, and it is wired into `resolveFormat` through `options.bar` (instrument-binding.ts:462-466). A first implementation reusing that path is the natural one, and it silently produces wrong money and wrong counts above 100 -- with no warning, because R3 covers only a missing number.",
      "recommendation": "State \"the number the variable hands out, unclamped\" in the requirement, add one scenario that fails on a clamped value (the existing 117986-dollar scenario already does, so name it there), and have the design name the raw read beside `preResolved`.",
      "severity": "major"
    },
    {
      "concrete_case": "`$timed(contextPercent, 5)|round` -- `contextPercent` carries the number 43.2, so the piece must render `43` for five seconds and keep its hide instant; an implementation that formats only `kind === \"variable\"` segments leaves the modifier inert, and no scenario in the deltas fails.",
      "finding": "A chain after `$timed(...)` reads as one written after the variable (ADR 0027, formats.md:137), and R6 lets a number modifier sit anywhere in a variable's chain, but no requirement or scenario says what a number modifier does to a timed piece -- which the resolver handles in a separate branch with its own text map and expiry bookkeeping.",
      "id": "F-07",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"A chain applies its modifiers by kind\" (276-307); extensions/jefferson/format.ts:534-559 (`timedPiece`, `timedPieces`, `arrived`, `texts`)",
      "rationale": "`resolveFormat` builds timed text through `timedPiece`/`timedPieces` and then applies mutations in `texts`; the number-formatting step has to be inserted for both segment kinds or the timed chain silently diverges. The delta's silence makes that an unstated design decision rather than a testable rule.",
      "recommendation": "Add one sentence and one scenario: \"A number modifier on a timed piece formats that variable's number, and the piece keeps the instant it hides at\" -- or state that a number modifier is refused after `$timed(...)`, which would contradict ADR 0027's chain rule.",
      "severity": "major"
    },
    {
      "concrete_case": "taiknr's `recallRunning` -- declared `boolean`, numeric reading true=1 -- must be no number to `$taiknr.recallRunning|round` and still the number 1 to `$bar(taiknr.recallRunning)`. Stripping the number in `adaptProvidedVariables` satisfies the modifier and breaks the bar scenario, so the fact must travel registration → lookup → resolver, which edits `registration.ts` (and probably `variable.ts`), neither of which the Impact names.",
      "finding": "The Boolean requirement is well-formed but no live code path carries the fact it turns on: `Registry.accept(extension, variables, declarations)` never receives the registration's `fields`, `VariableSet` holds only `variables`, the declared types live in `provider-fields.ts`'s private `Held.types` (`view()` returns values only), and the render path sees only `VariableLookup` → `InternalVariable`.",
      "id": "F-08",
      "location": "openspec/changes/number-modifiers/specs/instrument-registration/spec.md §\"A variable named for a boolean field counts as a Boolean\"; proposal.md \"Impact → Source\"; extensions/jefferson/registration.ts:29-32, 53-56, 93; extensions/jefferson/components/variables/variable.ts:44-58; extensions/jefferson/data/provider-fields.ts:56-66",
      "rationale": "The proposal's Source list names `format.ts`, `configuration.ts`, one new number file and the contract's comment; not one of them can learn a field's declared type. The delta's own second scenario (`$bar(taiknr.recallRunning)` keeps drawing 1) rules out the easy fix of dropping the number at adaptation, so a new carried fact is mandatory and currently unplanned.",
      "recommendation": "Add `registration.ts` (and whichever of `variable.ts`/`instrument-binding.ts`/`registration-listener.ts` the design picks) to the Impact's Source list, and require the design to name the carried fact -- e.g. a boolean mark set on `InternalVariable` at accept from the payload's `fields`, leaving `number` intact for the bar.",
      "severity": "major"
    },
    {
      "concrete_case": "A coder resolves the locale inside `configuration.ts`; `readConfiguration` now depends on the host's environment, and every test that goes through `configurationSource` (tests/configuration.test.ts:64, 149, 421-451, 949-1051, 1336-1442, 1742, 2032, 2478; tests/registration.test.ts:859, 2384, 3283; tests/footer-setup.test.ts:49; tests/instrument.test.ts:352) renders German separators on a German laptop and US separators in CI -- trap 10's order dependence, in ~20 places.",
      "finding": "The machine locale must be resolved \"once when the extension starts and handed in as a value\", but nothing under `extensions/` reads `process.env` today and the only value boundary into a render is `ConfigurationSource`, built at `startUp`. The Impact names `configuration.ts` only, so either the environment read lands in the configuration reader (against the delta's own sentence) or `startup.ts` changes and is unlisted.",
      "id": "F-09",
      "location": "proposal.md \"Impact → Source\"; openspec/changes/number-modifiers/specs/statusline/spec.md §\"Number modifiers follow the machine's locale\" (603-624); extensions/jefferson/startup.ts:149-161; extensions/jefferson/configuration.ts:60-85",
      "rationale": "`readConfiguration(source)` receives one options object and returns a `Configuration`; there is no other seam. A required field breaks every construction; an optional one that defaults to the machine re-introduces host dependence in tests. Either way the file boundary in the Impact is incomplete, and the test surface is materially larger than \"no number-modifier test exists yet\".",
      "recommendation": "List `startup.ts` as Modify, add an optional `locale` to `ConfigurationSource` resolved by `startUp` from `Intl` (never from a raw env string, see F-01), and say in the delta that the resolution happens at the composition root so tests pass one explicitly.",
      "severity": "major"
    },
    {
      "concrete_case": "`components/numbers/format-number.ts` fails the pin with \"a shipped file the pin does not cover\" and leaves the layout spec's grouping-directory list untrue; `components/variables/format-number.ts` violates \"one datum group's names per file\" and the import-rule test's allowance for that home; a file directly under `extensions/jefferson/` passes both but still has to be added to the pin with its exact export keys.",
      "finding": "Adding any `.ts` under `extensions/` fails `tests/jefferson.test.ts`'s shipped-tree export pin until it is listed with its exact export keys, and if the formatter gets its own grouping directory the change must carry an `extension-source-layout` delta stating that directory's membership and imports -- which the Capabilities section does not have.",
      "id": "F-10",
      "location": "tests/jefferson.test.ts:337-354 and :990-1017; openspec/specs/extension-source-layout/spec.md:330-337 (\"The source tree has the ruled homes\") and :523-540; proposal.md \"Capabilities\"",
      "rationale": "The pin asserts `shippedFiles.filter(path => !covered.includes(path))` is empty, so a new source file is a guaranteed test edit; and \"The grouping directories MUST be `components/instruments/`, `components/variables/` and `components/row/`\" means a fourth directory needs this change to state its rule. The proposal says only that \"the design decides where the formatter lives\", which leaves a conforming design unable to place it.",
      "recommendation": "Place the formatter directly under `extensions/jefferson/` as a file named for its job (beside `format.ts`), name it in the Impact's Source list, add `tests/jefferson.test.ts` to the touched tests, and state the placement in the proposal; if a directory is chosen instead, add the `extension-source-layout` delta to Modified Capabilities.",
      "severity": "major"
    },
    {
      "concrete_case": "A user writes `$taiknr.saved|group` and sees `$4.10` (the delta's own scenario), and `/jefferson` prints `$taiknr.saved  $4.10` with nothing saying taiknr declared no number. A coder who tries to fix that rewrites the pinned layout assertion at tests/variables-report.test.ts:90 and the pinned instruction line at :73.",
      "finding": "R3 makes a misapplied number modifier silent by ruling, and the one diagnostic surface shows text only -- no number column -- so \"does this variable carry a number, and is it a Boolean\" cannot be observed anywhere. The shipped instruction line \"Modifiers and theme colours follow it like any other variable: $taiknr.savingDollars|warning.\" stays in source and in a pinned test while becoming misleading, because a number modifier does nothing on a text-only variable.",
      "id": "F-11",
      "location": "extensions/jefferson/variables-report.ts:20-32 (`INSTRUCTIONS`) and :33-34 (`COLUMNS`); tests/variables-report.test.ts:73, 90; openspec/changes/number-modifiers/specs/statusline/spec.md §\"A number modifier on a value that has no number is ignored\" (228-257)",
      "rationale": "For an on-call engineer, the triage question after this change is \"is the modifier inert because the variable has no number, because the number is null this render, or because the provider marked it a Boolean?\" -- three different causes with one silent symptom. The proposal's Impact covers `docs/` for wording but not this user-facing string that ships in source and is pinned by a test.",
      "recommendation": "Have the design add a number column (or a `number: yes/no` note) to `/jefferson` -- it also proves R13's Boolean rule by inspection without a warning -- and mark `variables-report.ts` as Modify for the wording rather than leaving it to the docs pass.",
      "severity": "minor"
    },
    {
      "concrete_case": "`$contextTokens|duration` with 0 renders \"\" (a blank cell, label kept), while `$contextTokens|bytes` with 0 renders `0 B` under the same reading; `|duration` on a negative number (a provider's signed turn count, e.g. taiknr's `stubActiveTurns`) renders nothing rather than `0s` or a negative.",
      "finding": "Neither requirement pins 0 or a negative: `duration` says a part whose value is zero is left out, so 0 drops every part and renders an empty piece, and `bytes` leaves 0 and negatives open.",
      "id": "F-12",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md §\"duration reads its number as seconds\" (538-558) and §\"bytes scales its number by 1000\" (559-584)",
      "rationale": "The implementation-readiness standard requires boundary cases named explicitly or stated `none`; an empty render is also a visible geometry change (the piece collapses and the bar beside it grows) that no scenario pins, and the two requirements disagree by omission on the same input.",
      "recommendation": "Pin `0s` and `0 B`, and say what a negative does (clamp to zero, or render the variable's own text), in the two requirements.",
      "severity": "minor"
    },
    {
      "concrete_case": "A test written from the delta as `\"43,2 %\"` with U+0020 fails on Node 26 (the platform writes U+00A0 before `%`), while the same assertion with U+00A0 passes on 22 and 26; the same applies to de-DE `1 Mio.` and `1,3 kB`.",
      "finding": "The locale-sensitive THEN strings do not name the code points they need: de-DE percent `43,2 %` and compact `1 Mio.` are the no-break variants, and the deltas write a typed space while the proposal itself requires tests to assert code points.",
      "id": "F-13",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md scenarios \"A locale's own per-cent pattern\" (line ~421), \"A locale whose short form writes a space\" (line ~349), \"A locale's own unit\" (line ~578); proposal.md \"Tests\"",
      "rationale": "These scenarios are the contract the coder turns into assertions, so a typed space in the spec becomes a failing or a silently narrowed test. The proposal already says tests assert code points (trap 9) but leaves the specification itself ambiguous, which is where the coder reads first.",
      "recommendation": "Write the code point in each locale scenario (\"U+00A0 between the number and `%`\") or state the rule once in \"Number modifiers follow the machine's locale\": every space a locale writes is asserted by code point.",
      "severity": "minor"
    }
  ],
  "lens": "council-codebase",
  "mode": "council",
  "not_checked": [
    "Node 22.22 and Node 26.13.1 outputs for each modifier were not run here; they come from research-chidi.md §1 and michael-orientation.md traps 5, 8 and 16.",
    "The exact code points of the de-DE/fr-FR spaces were not measured with `charCodeAt`; research-chidi.md §1 and michael-orientation.md trap 9 flag them as probable.",
    "`openspec validate --strict` was not executed; the MODIFIED/ADDED finding rests on the canonical spec's headers and the archived deltas' section split.",
    "ICU output for fr-FR and ja-JP compact, and the `Intl.DurationFormat` absence on Node 22, were not re-measured.",
    "taiknr's own test suite and its live `~/.pi` configuration were not inspected beyond the declaration file, so no statement is made about which number modifiers its users already write.",
    "Whether the design would add a runtime dependency (`pretty-bytes`, `pretty-ms`) was not decided or evaluated here; the manifest currently declares `lodash-es` alone and no `engines` field."
  ],
  "owner_questions": [
    {
      "options": [
        "Keep R10: compact renders the platform's output, so de-DE shows `117.986`, and the group requirement is scoped to the other modifiers.",
        "Suppress grouping everywhere but `group`, so de-DE compact shows `117986` and Jefferson owns a rule over the platform's output."
      ],
      "question": "In a locale whose short form keeps grouping (de-DE, es-ES), should `|compact` keep the platform's separator (`117.986`) or drop it so only `|group` ever separates digits?",
      "recommended_option": "Keep R10: compact renders the platform's output, so de-DE shows `117.986`, and the group requirement is scoped to the other modifiers.",
      "why": "R10 bound the change to the platform's locale-driven form, and the measured output on Node 22 and 26 is `117.986`; dropping it makes Jefferson add a rule the platform contradicts, which is the objection that ruled out options B and C."
    },
    {
      "options": [
        "Add a number column (or a `number: yes/no` note) to `/jefferson`, and update the shipped instruction line that currently says modifiers follow a variable like any other.",
        "Leave `/jefferson` text-only and accept that a number modifier that does nothing is indistinguishable from one that cannot work."
      ],
      "question": "Should `/jefferson` show whether each variable carries a number, so a silently ignored number modifier can be triaged?",
      "recommended_option": "Add a number column (or a `number: yes/no` note) to `/jefferson`, and update the shipped instruction line that currently says modifiers follow a variable like any other.",
      "why": "R3 forbids a warning on a missing number, which leaves `/jefferson` as the only surface that can answer \"why did `|group` do nothing\"; the column also shows R13's Boolean rule without any new warning. It costs one column in `variables-report.ts` and one pinned test line."
    }
  ],
  "paraphrase_existing": "",
  "paraphrase_proposes": "",
  "recommendation": "Research and current-state citations hold against disk (format.ts:48/:105/:273-291/:551-560/:608, the contract's optional `number`, the top-level keys in configuration.ts, statusline :555/:566/:761/:825/:2897, ADR 0003:22, ci.yml:26, pi's `node >=22.19.0`), but the design cannot start on four blocking items: F-01 the machine-locale requirement hands raw POSIX env values to `Intl` from an uncaught `session_start` handler (a stock `LANG=en_US.UTF-8` machine installs no footer); F-02 the statusline delta files 19 new requirements under `## MODIFIED`, so it cannot validate or archive; F-03 compact's de-DE scenario pins `117986` where the platform writes `117.986`, against R10; F-05 \"within one kind the order written MUST decide\" contradicts its own `percent|sign` / `sign|percent` scenario. Six major items are missing scope rather than wrong rules: the unclamped-vs-clamped number (F-06), timed pieces (F-07), the Boolean fact's route from registration to the renderer (F-08), the locale boundary's unlisted `startup.ts` and ~20 test sources (F-09), the new source file's collision with the pin and the ruled-homes spec (F-10). Fix the four blockers and add the six files to the Impact list, and the design has a conforming target."
}