{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The approach holds up: the `$calc(...)` piece is delimited and has no runtime dependency, and parsing and evaluating it costs very little. The spec deltas should go to design only after four major gaps are closed, because each one leaves a behaviour users can see undefined or contradicted by the main spec.\n\n1. Inside `$bar(...)`, the spec does not say whether a lone name takes the variable path or the calculation path. The two paths treat Booleans and throwing readings differently. R6 points to keeping lone names on today's variable path.\n2. The spec does not decide whether a token like `1.5` is a number literal or an all-digit provider name.\n3. The spec does not define what makes two calculated bars the same bar across states.\n4. Four unmodified main-spec requirements still say a bar reads exactly one variable.\n\nThe minor findings cover citation hygiene, readers of the parse that Trap 6 misses, refusing a literal zero divisor, plain formats with a composed value named `calc`, and the overlay example's 20-column budget.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED \"$bar draws a variable or a calculation\" and \"A calculation's variable operands read numeric values\"; openspec/specs/statusline/spec.md:3655-3671 (\"A Boolean is not a number\", unmodified); proposal.md Open questions O4, O5",
      "finding": "The delta never says whether a lone name inside `$bar(...)` (or a single-operand `$calc(x)`) takes the variable path or the calculation path. The two paths already behave differently for Booleans and for throwing readings. The delta also fixes Booleans as having no number inside calculations, but leaves \"A Boolean is not a number\" saying a bar MUST draw a flag's 1/0. Its stated reason, \"because this change leaves the bar and the thresholds alone\", is no longer true for this change.",
      "rationale": "Live code has two number readers.\n- The bar slot calls `answer.variable.number(readings)` directly (`instrument-binding.ts:553-556`). The provider adapter returns `undefined` for a throw and `null` for no number (`instrument-binding.ts:332-347`). An `undefined` leaves `outcome.number` unset, and `resolveFormat` then blanks the instrument (`format.ts:783`).\n- `numberOf` (`format.ts:667-670`) collapses throw, null, Boolean and non-finite into one `undefined`.\n\nA calculation read through `numberOf`, as the delta requires, cannot tell a throw apart from no number. The delta's rules (operand reads through the numeric rule, no number gives `?`/0, only unknown text blanks) therefore lead to different results for two spellings of the same bar.",
      "concrete_case": "- A user has `$bar(taiknr.recallRunning)` with a threshold at `activeAt: 1`, so the format switches while recall runs. Today the bar reads 1 and the threshold applies.\n- `$bar(taiknr.recallRunning * 1)` reads 0, and the threshold never applies.\n- When taiknr's number closure throws, `$bar(taiknr.pct)` blanks the whole instrument, label included, while `$bar(taiknr.pct + 0)` draws an empty track under the state at 0.\n- If the design routes lone names through the calculation path to unify the behaviour, the first configuration silently breaks. R6 says \"every format that works today renders the same afterwards\".",
      "recommendation": "State the rule in the spec now rather than leaving O4 and O5 to design.\n- A lone name inside `$bar(...)`, with or without inner whitespace, is the variable path and keeps today's Boolean, throw and blanking behaviour. This keeps R6.\n- Anything with an operator or a literal is a calculation read through `numberOf`.\n- Amend \"A Boolean is not a number\" in one MODIFIED block: replace its stale reason and add one scenario each for `$bar(flag)` (draws 1) and `$bar(flag * 1)` (draws 0).\n- Add one scenario for a throwing operand in text (`?`, fault recorded) and one in a bar (draws 0, state at 0).\n- Say whether a single-operand `$calc(x)` is accepted. It is useful as a raw unformatted number, e.g. `86400` instead of `86.4k`."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "specs/statusline/spec.md, ADDED \"A format calculation computes with + - * /\" and \"A calculation's variable operands read numeric values\"; proposal.md Trap 3",
      "finding": "The delta defines number literals as `digits[.digits]` and operands as names in the shared name grammar. The name grammar also matches every literal (`format.ts:206`: `^[A-Za-z0-9_]+(?:\\.[A-Za-z0-9][A-Za-z0-9_]*)?`). The delta gives no tokenisation rule and no scenario for tokens that start with a digit.",
      "rationale": "`NAME` reads `100` as a bare Jefferson name and `1.5` as extension `1`, variable `5`. Provider names may be all digits (`registration-listener.ts:70-71`; `instrument-contract.ts` NameCharacter). Without a stated rule, two implementations can both pass the current scenarios and still disagree on observable results: a refusal versus an instrument held forever.",
      "concrete_case": "- `$calc(1.5x)`: under longest-match on `NAME` it becomes provider namespace `1`, variable `5x`. That namespace is pending forever, so the instrument is held and blank with no warning. Under number-first tokenisation it is refused as two adjacent operands.\n- `$calc(2x)`: refused either as an unknown Jefferson name `2x` or as a syntax error, with different wording.\n- `$bar(50)`: refused today as unknown Jefferson name `50`. Afterwards it becomes a constant 50% bar, and the delta never states that this is accepted.",
      "recommendation": "Add one sentence and scenarios to the calculation requirement.\n- A token matching exactly `[0-9]+(\\.[0-9]+)?` is a number.\n- Any other token that starts with a digit and would only parse as a name is refused at load with a specific message. It never pends.\n- A provider name whose extension and variable are both all digits cannot be written as an operand.\n- Add scenarios for `$calc(1.5)`, `$calc(1.5x)` and `$bar(50)`."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/statusline/spec.md, MODIFIED \"A bar's name is the one its thresholds watch\"; format.ts:844-856; proposal.md O3",
      "finding": "The requirement says a second distinct `$bar(...)` argument rejects the document, but it never defines \"distinct\" for calculations. Today the inspector compares written strings (`format.ts:851`: `format.bar !== bar`) and quotes `$bar(${format.bar})`.",
      "rationale": "Users have no way to predict whether a threshold may write a calculated bar with different spacing. Nor can they predict whether two algebraically equal calculations count as one bar. This is user-observable load behaviour, so it belongs in the spec, not only in the design.",
      "concrete_case": "- Top-level format `$bar(contextTokens/contextWindow*100)` with a threshold at 90 whose format writes `$bar(contextTokens / contextWindow * 100)`. A plain port of the current string comparison rejects the document, even though S17 says whitespace is free.\n- `$bar(contextTokens / contextWindow * 100)` against `$bar(100 * contextTokens / contextWindow)` is unspecified either way.",
      "recommendation": "Add two scenarios to the MODIFIED requirement.\n- Spellings that differ only in whitespace are one bar and are accepted.\n- A different token sequence is a second bar and is refused, even when it is algebraically equal. The warning quotes the second argument as written.\n\nThis makes equality structural and token-based, which is cheap and predictable."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "openspec/specs/statusline/spec.md:2583-2590 (\"A threshold compares the bar's own reading\"), :2680-2686 (\"The bar is read only when its reading can change what renders\"), the clamp requirement ending at :3044 (\"A bar of a value that is no number draws empty\"), :3655 (\"A Boolean is not a number\"); none modified by the delta",
      "finding": "Several unmodified requirements still define a bar as reading exactly one variable: \"from the variable its `$bar(name)` names\", \"An instrument's one bar variable MUST be read once per sample\", and the clamp scoped to \"A known variable whose number is...\". After archive they will sit beside the new calculation requirements without covering them. The only home of the clamp and the once-per-sample rule therefore never mentions a calculated bar.",
      "rationale": "Feature-spec-standard §1 asks for each rule to be stated once with one home. A reader of the archived spec cannot tell whether a calculated bar clamps, or whether thresholds read the clamped value. They also cannot tell whether operands are read once per sample under DEC-6.",
      "concrete_case": "`$bar(contextWindow - contextTokens)` with 200,000 − 86,400 = 113,600 and a threshold at 100. The only clamp rule, \"above 100 to 100\", is scoped to \"a known variable\", so the spec does not say whether the track draws full or whether the threshold at 100 applies. Likewise `$bar(0 - contextTokens)` never says it clamps to 0.",
      "recommendation": "Make the minimal edit: MODIFY these requirements so they say \"the bar's argument (a variable or a calculation)\" and \"the bar's number is read once per sample\". Alternatively, add one sentence to \"$bar draws a variable or a calculation\" that routes a calculated number through the same one normaliser (`percentDrawn`, `components/visuals/bar.ts`), with scenarios for above 100 and below 0. Also drop the stale \"this change leaves the bar alone\" reason (see CR-1)."
    },
    {
      "id": "CR-5",
      "severity": "minor",
      "location": "specs/statusline/spec.md, Source lines of \"A bar's name is the one its thresholds watch\", \"$bar draws a variable or a calculation\", \"A calculation with no number renders ? and draws 0\", \"Calculations work across instrument states...\"; specs/reference-overlay/spec.md \"Jefferson and Modifiers groups take their painting colours\"",
      "finding": "Several source citations are ambiguous or point to the wrong place.\n- \"`owner-rulings.md`, 2026-11-30, R6\" joins an archived ruling date to this change's R6, which is dated 2026-12-10.\n- \"`owner-rulings.md`, 2026-11-25, 2026-11-30\" and \"R2 item 4\" refer to archived files that share the filename. This change's R2 says something else.\n- The MODIFIED block drops the original \"(Q2, *\\\"2 is 1.\\\"*); S9; M6\" sources.\n- `michael-consult-label.md` is cited but lives under `.pi/marbleization/format-arithmetic/`, not in the change directory. It covers only labels, not the plain-format and `$timed` refusals it is cited for.",
      "rationale": "Feature-spec-standard §1 requires every constraint to trace to a source. These citations do not resolve, or resolve to the wrong ruling, once the change is archived.",
      "concrete_case": "A reviewer following \"Source: `owner-rulings.md` R2 item 4, R7\" opens this change's owner-rulings.md. Its R2 is \"users get the values they want\", which says nothing about colours. The plain and `$timed` refusal's source file does not exist under `openspec/changes/format-arithmetic/`.",
      "recommendation": "Cite archived rulings by path, e.g. `archive/2026-11-29-shared-variables/owner-rulings.md` 2026-11-30 and `archive/…reference-look/owner-rulings.md` R2 item 4. Keep the original Q2/S9/M6 sources. Cite ADR 0012, ADR 0027 and michael-orientation.md S12 for the plain and `$timed` refusals, and either copy the label consult into the change directory or stop citing it there."
    },
    {
      "id": "CR-6",
      "severity": "minor",
      "location": "proposal.md Open question O2 / michael-orientation.md Trap 6; configuration.ts:554, :665-680; instrument-binding.ts:479; format.ts:688-700",
      "finding": "Trap 6 lists the readers that walk `names` and `segments`, but it misses several that change behaviour once calculation operands join `names`:\n- the composed-variable gate (`instrument-binding.ts:479`, `inspectFormats` composed check);\n- the flag gate (`configuration.ts:668`), which picks the first named Boolean;\n- the thresholds/fill gate (`configuration.ts:554`, `state.bar !== undefined`).\n\nThe composed pre-resolution (`preResolved`) must also reach calculation operands, or a composed operand's known-ness is judged from the wrong text.",
      "rationale": "Each missed reader makes an operand behave differently from a `$name` the format writes directly. For a calculation, \"is it known\" is decided only by operand text (S7), so every reader of `names` needs a stated answer.",
      "concrete_case": "- `$calc(taiknr.recallRunning * 100)` with an `active` key loads. The Boolean operand becomes the instrument's flag even though the piece itself renders `?`.\n- `$calc(notice + 1)` makes `notice` the composed variable. The instrument then accepts `formats`, renders `?` while a notice shows, and blanks otherwise.\n- `$calc(taiknr.a + taiknr.b)`, both flags, with `active`, is refused as \"names two flags\".",
      "recommendation": "In the design's O2 answer, list every reader by file and line, including these three. Pin the flag and composed cases with one scenario each. Accepting them is consistent with S11, but it should be a deliberate choice."
    },
    {
      "id": "CR-7",
      "severity": "minor",
      "location": "specs/statusline/spec.md, ADDED \"A calculation with no number renders ? and draws 0\", scenario \"Division by zero in text and in a bar\"",
      "finding": "A literal zero divisor such as `$calc(contextTokens / 0)` is accepted at load and renders `?` forever. Neither division by zero nor overflow produces any fault or log event, so `?` from a misconfiguration looks the same as `?` from a host that has not reported yet.",
      "rationale": "Feature-spec-standard §4 says invalid input that can be detected where it enters fails loudly. A divisor that is the literal `0` (or `0.0`) is always wrong, and refusing it at parse time costs nothing. Runtime division by a variable that reads zero rightly stays `?`.",
      "concrete_case": "A user writes `$calc(contextTokens / 0 * 100)|percent`, meaning `/ 100`. The footer shows `Context: ?` permanently with no warning, which looks the same as a session with no estimate yet.",
      "recommendation": "Refuse a literal-zero divisor at load with a specific sentence. Keep `?`/0 for divisors that are only zero at runtime. Change the scenario to use a variable that reads 0, or a provider number of 0, as the divide-by-zero vector."
    },
    {
      "id": "CR-8",
      "severity": "minor",
      "location": "format.ts:484-506 (parsePlain); proposal.md \"What Changes\" bullet 3 (\"every existing format ... renders identically\")",
      "finding": "Today `parsePlain` refuses only `$bar(` and `$timed(`. A provider's composed set may carry a value named `calc`, and its plain format `$calc(x)` currently loads as that value followed by the literal text `(x)`. A new refusal of `$calc(` in plain text would refuse that registration.",
      "rationale": "The proposal says every format that loads today renders identically. This edge case is narrow but real, and the published contract lets providers name composed values freely.",
      "concrete_case": "A provider registers a composed set with `values: { calc: ... }` and a format `Total $calc(est)`. Today it renders `Total 12(est)`. After the change, the registration is refused with a \"puts a calculation in a plain format\" sentence.",
      "recommendation": "In plain formats, refuse `$calc(` only when `calc` is not one of the set's values, mirroring how a value name is checked. Alternatively, state the break explicitly and cite the 2026-11-15 \"safe to break before 1.0\" ruling."
    },
    {
      "id": "CR-9",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, ADDED \"Calculations shows one live example\" and \"Modifiers is one page with six group headings\"; reference-modifiers.ts:137-141",
      "finding": "Three issues with the overlay example:\n- The example must fit within the existing 20-column `write` width (`$bar(contextPercent)`). A spaced two-operand calculation over Jefferson's names (`$calc(contextTokens / contextWindow * 100)` is 42 columns) cannot.\n- The statement line names only the modifier and colour groups' example variables, so the user cannot check the calculated value against its operands.\n- `exampleAt` gates on a single variable being known, but a calculation has several operands.",
      "rationale": "Without a candidate measured now, the design may meet a spec requirement it cannot satisfy except with an example that teaches nothing, such as `$calc(2 + 2)`, or with a widened column that violates reference-look R2 item 6.",
      "concrete_case": "`$calc(contextPercent / 100)` is 27 columns and widens the name column on every Modifiers line at the 78-column minimum. `$calc(2 + 2)` fits but shows nothing live.",
      "recommendation": "Have the design name the exact example string and its measured width, and confirm it reads a live variable. Say whether Calculations' operand joins the statement line. Generalise the `exampleAt` gate to \"every operand known\", or rely on `resolveFormat`'s own blanking, and pin both with a test."
    }
  ],
  "assumptions": [
    {
      "assumption": "The provider adapter maps a throwing number closure to `undefined` and a no-number answer to `null`, and the bar path blanks on `undefined` (instrument-binding.ts:332-347, :553-561; format.ts:783).",
      "status": "verified"
    },
    {
      "assumption": "`numberOf` collapses Boolean, null, undefined and non-finite into `undefined` and cannot tell a throw apart (format.ts:667-670).",
      "status": "verified"
    },
    {
      "assumption": "`formatNumber({}, v, locale)` writes no grouping, at most 2 decimals and no `-0` (number-format.ts optionsOf/noNegativeZero), which matches the delta's default-text requirement.",
      "status": "verified"
    },
    {
      "assumption": "Thresholds accept `activeAt: 0`, so the delta's 'threshold at 0' scenarios are valid (thresholds.ts readThresholds).",
      "status": "verified"
    },
    {
      "assumption": "CI runs Node 22 and Node 26 in one job (.github/workflows/ci.yml:29, :39), so pinned formatter strings are checked on both.",
      "status": "verified"
    },
    {
      "assumption": "Inline `$calc(` in an instrument format is refused today as an unknown Jefferson name, so it is new ground there (format.ts parseFormat readName).",
      "status": "verified"
    },
    {
      "assumption": "No shipped Jefferson variable or provider in use carries an all-digit namespace and variable, or a composed value named `calc`.",
      "status": "unverified"
    },
    {
      "assumption": "The cost of evaluating a calculation on every render is negligible. Each operand's provider number closure runs at most once per sample in the bar slot and once per resolve in the text path, as `$x|group $bar(x)` already does.",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "Should a lone name inside `$bar(...)` keep today's variable path, where a flag draws its 1/0 and a throw blanks, while calculations read operands through `numberOf`? Or should both unify on `numberOf`?",
      "options": [
        "Keep the split: a lone name is the variable path, unchanged, and calculations use numberOf. State both in one MODIFIED \"A Boolean is not a number\" block.",
        "Unify on numberOf: `$bar(flag)` draws 0 and a throw draws 0. Amend \"A Boolean is not a number\" and accept that thresholds keyed on a flag's 1 break."
      ],
      "recommended_option": "Keep the split: a lone name is the variable path, unchanged, and calculations use numberOf. State both in one MODIFIED \"A Boolean is not a number\" block.",
      "why": "R6 says every format that works today renders the same afterwards. Unifying silently changes `$bar(taiknr.recallRunning)` with a threshold at 1. The conductor or design can settle this without Joel because R6 already decides it."
    }
  ],
  "not_checked": [
    "Behaviour on Node 22 of formatNumber with an empty spec (Michael measured Node 26 only; Chidi measured equivalent Intl calls on both)",
    "taiknr's registered variable names and composed sets, for the all-digit and `calc`-value edge cases",
    "Every user-facing refusal sentence (O6) and docs/ADR scope (O8), which are left to design",
    "Fault-ledger deduplication when one throwing operand is read in both the bar slot and the text path within one sample",
    "reference-view column-width computation beyond the 20-column claim in michael-orientation Trap 13"
  ]
}