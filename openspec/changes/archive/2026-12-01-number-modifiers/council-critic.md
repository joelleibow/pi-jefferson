{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready for design yet. Fix one blocking and six major problems in the delta specs first. (1) No platform setting produces the `bytes` scenarios as written (`512 B` beside `1.2 MB`). (2) The two-decimal limit conflicts with `compact`'s own rounding. (3) Combinations of number modifiers have no defined result, and the rule that written order decides within a kind is contradicted by the spec's own `percent|sign` scenario. (4) The `literal text with nothing before it` clause clashes with today's rejection of a modifier that has nothing before it. (5) `duration` does not say what 0, fractions, negatives or long spans render, nor whether it follows the locale. (6) The machine-locale rule invites a startup `RangeError` when it meets real POSIX values. (7) The bytes precision and unit roll-over rule is missing. The economics hold: formatter cost is microseconds per render (`research-chidi.md` §7), and no new state needs to scale. The Boolean rule and a provider number that throws need design-level invariants, flagged as minor.",
  "findings": [
    {
      "id": "CR-01",
      "severity": "blocking",
      "location": "specs/statusline/spec.md — Requirement: bytes scales its number by 1000 (scenarios 'A megabyte', 'Below a kilobyte')",
      "finding": "The requirement says `bytes` writes the locale's unit name, and its en-US scenarios require `1.2 MB` and `512 B`. No setting of the platform's unit display gives both.",
      "rationale": "`research-chidi.md` §5 measured en-US output. `unitDisplay:'short'` gives `1,234.5 byte` for a byte and `1,234.5 MB` for a megabyte. `unitDisplay:'narrow'` gives `1,234.5B` and `1,234.5MB`, with no space. `512 B` and `1.2 MB` together need one display for kB and up, a different one for bytes, plus a space Jefferson adds itself. That breaks both 'the locale's unit name' and the 2026-11-06 ruling's preference for platform output (`michael-orientation.md` §1).",
      "concrete_case": "`|bytes` after a variable whose number is 512, locale en-US. A platform-short formatter renders `512 byte` and a narrow one renders `512B`. Neither matches the scenario's `512 B`, so a test written from the spec fails whichever display the design picks.",
      "recommendation": "Pick one rule and rewrite the scenarios from measured output. Option A: platform short throughout, so `512 byte`, `1.3 kB`, `1.2 MB`. Option B: Jefferson's own suffix table (`B`/`kB`/`MB`/`GB`/`TB`), stated as an exception to the locale-unit rule, with only the digits localized. This lens recommends A. It is the platform form, as R10 chose for `compact`."
    },
    {
      "id": "CR-02",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: bytes scales its number by 1000 (scenario 'A kilobyte')",
      "finding": "The spec never states how many decimals `bytes` shows, or how a unit rolls over. 1337 must render `1.3 kB`, but the two-decimal rule would round 1.337 to `1.34`. A value just under a unit boundary is also undefined.",
      "rationale": "Under 'A number shows at most two of its decimals', 1.337 at two decimals is `1.34`. Nothing in the bytes requirement explains the `1.3`. `Intl` never scales bytes (`research-chidi.md` §5; `michael-orientation.md` trap 6), so Jefferson's own scaling loop decides the unit before rounding. Compact handles the boundary itself (Chidi: 999999 → `1M`). A hand-written loop does not.",
      "concrete_case": "999999 bytes. The loop picks kB because 999.999 ≥ 1 and < 1000. Rounding to two decimals then gives `1000 kB` where `1 MB` is meant. Separately, 1337 renders `1.34 kB` under the two-decimal rule while the scenario expects `1.3 kB`.",
      "recommendation": "State bytes' precision in the spec, for example 'at most one decimal' or 'three significant digits as pretty-bytes'. Add a scenario at 999999 or 999950 that fixes the roll-over result. The design should then scale after rounding, or re-check the unit once rounded."
    },
    {
      "id": "CR-03",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirements: compact writes the platform's short form; A number shows at most two of its decimals; Long compact",
      "finding": "The two-decimal limit (R11) and compact notation's own rounding contradict each other on numbers below 1. The obvious fix of a two-decimal cap breaks the compact scenarios.",
      "rationale": "Compact's platform default keeps two significant digits with no fraction digits, whichever keeps more precision. That gives `118K` and `43`, but `-0.097` for -0.0973 (`research-chidi.md` §1, compact short row). Three decimals violates 'MUST show at most two'. If the design instead sets maximumFractionDigits to 2 to obey R11, compact stops using its default rounding. Chidi's 'compact + maximumFractionDigits:1' row already shows 43.2 → `43.2`, breaking the 'A fraction below a thousand' scenario (`43`). A two-decimal cap would likewise turn 117986 into `117.99K`. The proposal says 'the notation's own convention decides the rest', but the spec's MUST has no compact exception.",
      "concrete_case": "`$taiknr.rewriteDollars|compact` at -0.0973 renders `-0.097` (three decimals, against R11). Capping at two decimals instead makes `$totalTokens|compact` at 117986 render `117.99K` (against 'A count, compacted', which expects `118K`).",
      "recommendation": "Write compact's rounding into the spec: the platform's two significant digits, never more than two decimals. Add a scenario for 0.0973 → `0.1`. The design needs `roundingPriority` (verify it exists on Node 22.19) or a pre-round step. Apply the same rule to long compact."
    },
    {
      "id": "CR-04",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: A chain applies its modifiers by kind, not as written; proposal.md 'Deliberately not in this change'",
      "finding": "The chain-order requirement contradicts itself. It also leaves the result of combining number modifiers unstated, though a user can see that result.",
      "rationale": "The requirement makes number formatting one kind, and says that 'within one kind the order written MUST decide'. Yet its own scenario 'Two number modifiers in either order' has `|percent|sign` and `|sign|percent` render the same `+43.2%`. The proposal hands conflicts to the design, but whether a document loads or is rejected is behaviour a user can see, so it belongs in the spec (feature-spec-standard §1). Measured clashes: compact under accounting loses the parentheses (`-$118K`, trap 7). Accounting needs currency style while percent needs percent style. `|currency|compact` gives `$118K`, against 'A style that writes money MUST write both' decimals.",
      "concrete_case": "`$cost|round|decimal` and `$cost|decimal|round`: the spec does not say whether each renders `0`, `0.10`, or is rejected. `$taiknr.delta|percent|accounting` at -5: the spec gives no result. `$x|compact|accounting` at -117986 renders `-118K` with no parentheses.",
      "recommendation": "Define the number classes in the spec: style (currency, percent, bytes, duration), notation (compact, long compact), digits (decimal, round), sign (sign, accounting) and grouping. State which pairs compose and which reject the document when it is read, citing the precedent 'An unknown modifier rejects the document'. Fix the within-kind sentence so it covers style, colour and mutation only. Add scenarios for one composing pair and one refused pair. See owner question 1."
    },
    {
      "id": "CR-05",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: A number modifier on a value that has no number is ignored (first sentence) vs unchanged scenario 'A modifier with nothing before it'",
      "finding": "The new requirement says a number modifier does nothing on 'literal text with nothing before it'. The unchanged rule rejects the document when a modifier has no variable and no non-whitespace text before it.",
      "rationale": "`format.ts:302-305` throws 'has a modifier with nothing before it' when no non-whitespace run comes before the pipe. The spec keeps that scenario (`🧠 |dim $model` → rejected). R3 says ignore on literal text, and the proposal says 'literal text with no variable before it'. Read literally, the delta's wording makes `🧠 |round $model` both rejected and ignored.",
      "concrete_case": "The format `🧠 |round $model`. Under 'A modifier with nothing before it' the document is rejected. Under the new requirement the modifier does nothing and the row renders.",
      "recommendation": "Reword to 'and literal text, which carries no number'. Keep the existing rejection for a pipe with nothing before it, whatever kind the modifier is. Add one scenario: `🧠 |round $model` is still rejected."
    },
    {
      "id": "CR-06",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: duration reads its number as seconds; Requirement: Number modifiers follow the machine's locale",
      "finding": "`duration` does not say what renders for zero, fractional seconds, negatives or long spans. It also breaks 'Every number modifier MUST use the machine's locale'.",
      "rationale": "'Leaving out a part whose value is zero' leaves nothing when the value is 0. `Intl.DurationFormat` is absent on Node 22 (trap 5), so Jefferson writes the `h`/`m`/`s` letters itself. Those are English on every machine, while another requirement says every number modifier follows the locale. The spec gives no rule for fractions (R11 allows two decimals), negatives, or more than 24 hours.",
      "concrete_case": "`|duration` at 0 renders an empty piece. At 66.7 it is unclear whether the result is `1m 6.7s` or `1m 7s`. At 90000 it is unclear whether the result is `25h` or `1d 1h`. At -66 there is no stated result. On `LANG=de_DE.UTF-8`, 66 renders English `1m 6s` although the locale requirement says every number modifier follows the locale.",
      "recommendation": "Add scenarios for 0 → `0s`, a fraction (for example rounded to whole seconds), a negative, and a span over a day. State that the unit letters are fixed and only the digits follow the locale, and carve `duration` out of the locale MUST in so many words."
    },
    {
      "id": "CR-07",
      "severity": "major",
      "location": "specs/statusline/spec.md — Requirement: Number modifiers follow the machine's locale",
      "finding": "The requirement names environment variables (`LC_ALL`, then `LANG`) as the source. It gives no rule for POSIX values that are not BCP 47 tags, which the platform throws on when passed as a tag.",
      "rationale": "`research-chidi.md` §3: `new Intl.NumberFormat('en_US.UTF-8')`, `'C'` and `''` throw `RangeError`. ICU's own default resolution reads the same chain and never throws. Read literally, the spec invites the design to read `process.env.LANG` and pass it on. Only the scenario with no locale set is covered. `LANG=C`, `C.UTF-8` and `de_DE.UTF-8@euro` are not.",
      "concrete_case": "A machine with `LANG=de_DE.UTF-8`, the most common value. If the design passes it as a tag, `RangeError: Invalid language tag` is thrown when the extension starts, and every number modifier fails or Jefferson fails to load. With `LANG=C`, a naive conversion produces `C`, which also throws.",
      "recommendation": "Say the machine locale is 'the locale the platform resolves from the environment', and leave the mechanism to the design, which can read `new Intl.NumberFormat().resolvedOptions().locale`. Add scenarios: `LANG=C.UTF-8` and `LANG=C` render as en-US with no fault."
    },
    {
      "id": "CR-08",
      "severity": "minor",
      "location": "specs/instrument-registration/spec.md — Requirement: A variable named for a boolean field counts as a Boolean; proposal.md 'What Changes' (Boolean bullet)",
      "finding": "Field types and variables live in different places with different lifetimes. The change does not say where 'this variable is a Boolean' is decided, or that it must track the field's declared type.",
      "rationale": "Field types are held per extension in `data/provider-fields.ts` (`Held.types`). `declare` merges fields from every accepted registration, the first type winning (lines 64-69). Variables are stored only on an extension's first accepted registration (`registration.ts` `accept`, lines 85-89). The format layer sees only `VariableLookup` and `InternalVariable` (`components/variables/variable.ts`), and `adaptProvidedVariables` (`instrument-binding.ts:152`) is not handed `fields`. A flag fixed when the variables are adapted misses a boolean field declared in a later registration. Reading field types live couples `format.ts` to the data layer.",
      "concrete_case": "taiknr's first registration declares variables, and a second declares `fields: { recallRunning: 'boolean' }`. If the flag is fixed at adapt time, `$taiknr.recallRunning|round` renders `1`, against R4 and R13. Separately, a provider variable `recallState` that reads the boolean field `recallRunning` under another name still renders `1`, by Janet's reading under R13.",
      "recommendation": "The design should name one home for the Boolean answer, for example a field-type query handed to the binding beside the lookup. It should state the invariant that the answer follows the extension's current field types. `docs/extension-authors.md` should say that only a variable named the same as a boolean field is treated as a Boolean."
    },
    {
      "id": "CR-09",
      "severity": "minor",
      "location": "specs/statusline/spec.md — Requirement: A number modifier on a value that has no number is ignored",
      "finding": "Nothing says what a number modifier shows when a provider's `number` throws or returns a value of the wrong type. The two answers already mean different things to the bar.",
      "rationale": "`instrument-binding.ts:271-283` maps a throw to `undefined` (unknown) and a promise or a value of the wrong type to `null` (no number), recording the fault. For the bar, `undefined` leaves `options.bar` unset and blanks the instrument (`format.ts:591`), while `null` draws 0. The spec does not say whether a piece formatting such a number renders its text or blanks. `michael-orientation.md` §5 leaves it open.",
      "concrete_case": "Under a modifier, `$taiknr.contextTokens|group` with a `number` that throws renders either `118k` (the text, plus a fault recorded) or nothing. The spec does not say which, so the design and the tests could disagree.",
      "recommendation": "Add one scenario: a provider's number that throws leaves the variable's own text in place and records the fault, as R3 implies. If the outcome should instead blank the piece, ask Joel."
    },
    {
      "id": "CR-10",
      "severity": "minor",
      "location": "proposal.md 'What Changes'; specs/statusline/spec.md — the 'ignored' requirement",
      "finding": "A number modifier that does nothing never tells the user why. Neither the proposal nor the spec gives anything a user can check, and the only listing of variables prints text alone.",
      "rationale": "R3 forbids a warning. `/jefferson` prints each variable's name and text only (`variables-report.ts:57-59`), so a user cannot tell which provider variables carry a number, or which Jefferson treats as a Boolean. feature-spec-standard §4 asks how a user sees the change work or fail.",
      "concrete_case": "A user writes `$taiknr.saved|group` and sees `$4.10` unchanged. Nothing tells them whether `saved` carries no number, is a Boolean, or whether the modifier is misspelt (it is not, since the document loaded).",
      "recommendation": "Either add a 'number' column to the `/jefferson` report (yes, no or Boolean), or state that only the docs (`docs/instruments.md`, `docs/extension-authors.md`) explain it. See owner question 2."
    },
    {
      "id": "CR-11",
      "severity": "minor",
      "location": "specs/statusline/spec.md — the 'ignored' requirement and 'A number modifier changes the value's text alone'",
      "finding": "No scenario pins the rule that a known number cannot rescue an unknown text, nor how a `$timed(...)` piece behaves with a number modifier.",
      "rationale": "Whether a variable is known comes from its text (ADR 0020; `format.ts:524-526`). The modifier now reads `number`, a separate function, so a design could format a number whose text is `undefined`. `michael-orientation.md` §5 treats this as settled, but no scenario holds it in place.",
      "concrete_case": "A provider variable whose text returns `undefined` and whose number returns 5, written `$taiknr.x|group`. The instrument must render nothing, but no scenario rejects an implementation that renders `5`.",
      "recommendation": "Add two scenarios: unknown text with a known number renders nothing; `$timed(contextTokens, 5)|group` formats the number while the piece shows and hides as today."
    },
    {
      "id": "CR-12",
      "severity": "minor",
      "location": "specs/statusline/spec.md — Requirements: percent, currency, Number modifiers follow the machine's locale",
      "finding": "Several MUSTs state mechanism rather than behaviour a user can see.",
      "rationale": "feature-spec-standard §1 says field names, data shapes and mechanism belong in the design. The spec says 'Jefferson MUST divide by 100 before it formats', 'The code MUST be a named constant', 'handed in as a value' and 'The format language MUST read no environment variable'. Each fixes an implementation detail that tests on output cannot check.",
      "concrete_case": "If percent is done with a literal `%` suffix instead of a divide, it renders the same `43.2%` yet breaks a spec MUST. The design is then bound to one implementation with no behaviour gained.",
      "recommendation": "Keep the behaviour (`0.5` → `0.5%`; 'currency is always US dollars and no setting changes it') and move the mechanism into the design."
    },
    {
      "id": "CR-13",
      "severity": "minor",
      "location": "specs/statusline/spec.md — scenarios 'A provider's variable with no number' and 'A variable's own colour'",
      "finding": "The same taiknr variable, `saved`, is given no number in one scenario and the number 4.10 in another, and both are configured under the `model` instrument.",
      "rationale": "Under 'one home per fact', a reader cannot tell which fixture is real. taiknr has no `saved` variable, and its real dollars variables are `*Dollars` (`research-eleanor.md` §3). This makes test fixtures harder to derive.",
      "concrete_case": "A tester builds one taiknr stub from both scenarios, and `saved` cannot both lack a number and carry 4.10.",
      "recommendation": "Use two distinct invented names (for example `taiknr.note` with no number and `taiknr.saved` with 4.10), and configure a neutral instrument."
    },
    {
      "id": "CR-14",
      "severity": "minor",
      "location": "proposal.md 'Impact' / 'Nothing else moves'",
      "finding": "A provider's default format may now use number modifiers, but a provider doing so against an older Jefferson has that instrument refused at registration. The proposal does not mention this version skew.",
      "rationale": "`registration-listener.ts:398-416` parses a default format when the registration arrives and refuses the instrument on a fault, for example the unknown-modifier sentence from `format.ts:282-284`. taiknr builds against the published contract, but the format grammar is not part of those types.",
      "concrete_case": "taiknr ships `defaultFormat: \"$taiknr.contextTokens|compact\"`. A user on an older Jefferson finds the instrument refused (`unparseable-default-format`), and it never renders.",
      "recommendation": "Add a line to `docs/extension-authors.md` saying which Jefferson version first reads number modifiers in a default format."
    }
  ],
  "assumptions": [
    {
      "assumption": "Formatter cost is negligible at statusline render rates: about 2.8 µs to construct a formatter and 0.18 µs per format call, so a cache is optional (`research-chidi.md` §7).",
      "status": "verified"
    },
    {
      "assumption": "A provider's `number` is reached through one guarded adapter that already maps a throw to `undefined` and a wrong-type value to `null` (`instrument-binding.ts:271-283`).",
      "status": "verified"
    },
    {
      "assumption": "Field types live per extension in `data/provider-fields.ts`, merged across registrations, while variables are stored only from the first accepted registration (`registration.ts` `accept`).",
      "status": "verified"
    },
    {
      "assumption": "The project document replaces the agent document whole, so a project document with no `locale` drops the agent's override (`configuration.ts:878-889`).",
      "status": "verified"
    },
    {
      "assumption": "The `/jefferson` report prints only each variable's name and text (`variables-report.ts:57-59`).",
      "status": "verified"
    },
    {
      "assumption": "de-DE compact notation with grouping turned off renders 117986 as `117986`, as the 'A locale that abbreviates no thousands' scenario expects. Chidi measured only the grouped default, `117.986`.",
      "status": "unverified"
    },
    {
      "assumption": "`roundingPriority` and `signDisplay:'exceptZero'` behave on Node 22.19, pi's floor, as they do on 26. With `exceptZero`, a value that rounds to zero shows no sign. Michael measured `signDisplay:'negative'` on 22.22 only.",
      "status": "unverified"
    },
    {
      "assumption": "No foreground colour name in a user's theme collides with any new modifier name. Only pi's dark theme was checked (`michael-orientation.md` §1).",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "When a format writes number modifiers that cannot combine, such as `$cost|round|decimal`, `$x|percent|currency` or `$x|bytes|compact`, what should happen?",
      "options": [
        "Refuse the document when it is read, naming the instrument and the two modifiers",
        "Apply a fixed precedence and render (for example, the last one written in a class wins)",
        "Ignore the later conflicting modifier silently, in the spirit of R3"
      ],
      "recommended_option": "Refuse the document when it is read, naming the instrument and the two modifiers",
      "why": "A contradiction is visible when the document is read, unlike a missing number. Refusing matches 'An unknown modifier rejects the document' and the refusal of a second bar, and it stops `|compact|accounting` from silently dropping the parentheses (trap 7). R3's 'ignore' was ruled for a missing number only."
    },
    {
      "question": "Since an ignored number modifier never warns (R3), should `/jefferson` show whether each variable carries a number?",
      "options": [
        "Add a number column to the `/jefferson` report: yes, no or Boolean",
        "Leave `/jefferson` as is and document which variables carry numbers"
      ],
      "recommended_option": "Add a number column to the `/jefferson` report: yes, no or Boolean",
      "why": "For a provider's variables, the user has no other way to learn why `$taiknr.x|group` changed nothing. The docs cover only Jefferson's own nine variables."
    },
    {
      "question": "What should `|bytes` write for a value under 1 kB, and for the unit spelling generally, in en-US?",
      "options": [
        "The platform's short unit: `512 byte`, `1.3 kB`, `1.2 MB`",
        "Jefferson's own suffixes with a space: `512 B`, `1.3 kB`, `1.2 MB`, with only the digits localized",
        "The platform's narrow unit: `512B`, `1.3kB`, `1.2MB`"
      ],
      "recommended_option": "The platform's short unit: `512 byte`, `1.3 kB`, `1.2 MB`",
      "why": "It is the only option that matches the spec's 'the locale's unit name' and R10's choice of the platform's form. The spec's current `512 B` scenario cannot be produced by the platform (CR-01)."
    }
  ],
  "not_checked": [
    "Reading of the whole living statusline spec beyond the four sections the delta modifies and the nine-variable table",
    "Exact re-parse path for a Jefferson-owned instrument holding `|compact` as a pending form until the provider registers (trap 13); only the provided-settings join in `configuration.ts` was traced",
    "ICU output on Node 22.19 for compact, percent, accounting and units; I ran no Node commands",
    "Whether `Intl.NumberFormat.supportedLocalesOf` answers differ between ICU 77 and 78 for any plausible user tag",
    "Whether pi's theme schema allows custom foreground keys that could collide with the new names",
    "The archived rulings of earlier changes, beyond the summaries in `michael-orientation.md`"
  ]
}