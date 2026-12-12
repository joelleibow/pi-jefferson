{
  "mode": "council",
  "lens": "council-readiness",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready to design against. The migration story is sound: it is additive, every `$calc(` and whitespace-in-`$bar` spelling is refused today so no loading format changes meaning, there is no schema or contract change, and no release comes from this change. But the delta specs leave several choices open that a coder would have to invent, and some existing requirements go stale. Before design, the delta must: (1) settle the Boolean-in-bar split and a throwing numeric reading, (2) state the number-literal versus all-digit-name token rule and the bar-equality rule as scenarios, (3) MODIFY or retarget the unmodified requirements and cross-references that still say 'the bar's variable' or point at the removed requirement, (4) add scenarios for provider-operand vetting, flags and the label, and (5) fix the overlay example and its copy text.",
  "findings": [
    {
      "id": "RDY-1",
      "severity": "major",
      "location": "specs/statusline/spec.md REMOVED 'A $bar names the variable it draws'; openspec/specs/statusline/spec.md:764, :828, :2589-2611, :2682-2703, :4581-4590",
      "finding": "The delta removes and replaces 'A $bar names the variable it draws' but leaves other live requirements and cross-references that still assume one named bar variable. Two lines cite the removed requirement by name ('The bar's own modifier rejection lives in \"$bar names the variable it draws\"' at :764, and 'as \"A modifier on a bar\" in \"$bar names the variable it draws\" says' at :828). 'A threshold compares the bar's own reading' reads 'from the variable its `$bar(name)` names'. 'The bar is read only when its reading can change what renders' says 'An instrument's one bar variable MUST be read once per sample'. 'The flag is the Boolean a provider's field declares' says 'wherever it names the variable, `$bar(...)` included'.",
      "rationale": "After archive, the spec would cite a requirement that no longer exists and would contradict itself about what a bar reads. Michael's O7 lists only five statusline requirements to change and misses these. A coder cannot tell which text wins, and one-home-per-rule (M26) breaks.",
      "concrete_case": "The scenario 'A format that draws the bar → the bar's variable is read once for that sample' has no calculation counterpart. Nothing says `$bar(contextTokens / contextWindow * 100)` evaluates its operands once per sample (DEC-6, atSample slot in instrument-binding.ts ~541-566), so no test is pinned to that.",
      "recommendation": "Add MODIFIED deltas for 'A threshold compares the bar's own reading', 'The bar is read only when its reading can change what renders' and 'The flag is the Boolean...'. Retarget the references at :764 and :828 to the new 'A $bar draws a variable or a calculation' requirement. Add a scenario that a calculated bar evaluates once per sample, shared by every placement."
    },
    {
      "id": "RDY-2",
      "severity": "major",
      "location": "proposal.md O4; specs/statusline/spec.md 'A calculation's variable operands read numeric values'; openspec/specs/statusline/spec.md:3655 'A Boolean is not a number'",
      "finding": "The delta keeps 'A Boolean is not a number' untouched, so it says a bar MUST still draw a Boolean's 1 or 0. The new operand requirement says a Boolean has no number. That decides the O4 split by omission, while the proposal still lists O4 as open and Michael leans toward unifying on `numberOf`.",
      "rationale": "Two inputs that look the same to a user now give different bars. If design later unifies, a MODIFIED delta of 'A Boolean is not a number' is missing. If it keeps the split, no single requirement states it, which Michael himself said it must.",
      "concrete_case": "`$bar(taiknr.recallRunning)` draws a 1% sliver and `$bar(taiknr.recallRunning * 1)` draws empty (the operand has no number, so 0). Existing scenario 'A bar of a flag' at spec :4605 pins the first. Nothing pins the second against the first.",
      "recommendation": "Settle O4 before design (see the owner question). Then either add a MODIFIED delta of 'A Boolean is not a number' with a scenario pair, or add one scenario that states the split on purpose."
    },
    {
      "id": "RDY-3",
      "severity": "major",
      "location": "proposal.md O5; specs/statusline/spec.md 'A number modifier cannot make known...' and 'A calculation with no number renders ? and draws 0'; instrument-binding.ts:335-338, :541-566",
      "finding": "No scenario covers a provider's numeric reading that throws inside a calculation. Today a throw in a bar's number leaves the bar unknown (`call(...)` returns undefined; the `atSample` catch makes `outcome.kind` 'thrown'), which blanks the instrument. A throw under a number modifier renders the text and records a fault. The delta now says 'a calculation MUST NOT add a new way for an instrument to go blank'.",
      "rationale": "A bar of a calculation that blanks on a throw breaks that sentence. A coder has to pick a text rule, a bar rule and a fault-report shape, which are error-shape decisions.",
      "concrete_case": "taiknr's `saved` number throws. `$calc(taiknr.saved * 2)` renders `?` or the instrument blanks, and `$bar(taiknr.saved * 2)` draws 0 or blanks. Both outcomes are plausible and neither is written down.",
      "recommendation": "Pick one rule for text and one for the bar, for example `?` and 0 plus one recorded fault, matching the modifier path. Write two scenarios and say what the fault names."
    },
    {
      "id": "RDY-4",
      "severity": "major",
      "location": "proposal.md 'Trap 3'; specs/statusline/spec.md 'A format calculation computes with + - * /' and '$bar draws a variable or a calculation'; format.ts:203-206 NAME",
      "finding": "The delta defines literals as 'digits, optional `.` and digits' and operands as names in the shared grammar, but never says which wins when a token fits both. NAME already reads `1.5` and `100` as names. There is also no rule for what a lone number is inside `$bar(...)`.",
      "rationale": "The token rule is the central interface decision of the parser, and Michael recommends one. A coder has to invent it, and a boundary test cannot be written from the spec as it stands.",
      "concrete_case": "`$calc(1.5 * 2)` is 3 if `1.5` is a number, or a pending provider name `1`.`5` if it is a name (today `$bar(1.5)` parses as that held name). `$bar(50)` is a literal bar if `50` is a number, or an unknown name if it is a name. `$calc(100x)` and `$calc(1.5.3)` are neither clearly valid nor clearly refused.",
      "recommendation": "State the rule in the spec: a digit run with an optional `.` and digits is a number, and the all-digit provider name is the one casualty. Add scenarios for `$calc(1.5 * 2)`, `$bar(50)` (accepted or refused), `$calc(100x)` and `$calc(1.5.3)`."
    },
    {
      "id": "RDY-5",
      "severity": "major",
      "location": "proposal.md O3; specs/statusline/spec.md 'A bar's name is the one its thresholds watch'; format.ts:851",
      "finding": "The requirement says 'at most one distinct `$bar(...)` argument' but does not define 'distinct' for calculations. Its only two-bar scenario compares variables. The refusal's quoted text is not specified either.",
      "rationale": "Today's check is `format.bar !== bar` on strings. Whitespace is now free, so string comparison would reject `$bar(a/b*100)` against `$bar( a / b * 100 )`. The equality rule decides which documents load, and it belongs in the spec.",
      "concrete_case": "Top-level `$bar(contextTokens / contextWindow * 100)` with a threshold `$bar(contextTokens/contextWindow*100)` must be one bar. `$bar(a + b)` against `$bar(b + a)` and `$bar(a / b)` against `$bar(b / a)` must be two. No scenario fixes any of these, or what the refusal quotes.",
      "recommendation": "Define 'distinct' as a different token sequence, ignoring whitespace. Add scenarios for the same bar written with different spacing across states (accepted) and two different calculations (rejected, quoting the second as written)."
    },
    {
      "id": "RDY-6",
      "severity": "major",
      "location": "specs/statusline/spec.md 'A calculation's variable operands read numeric values'; openspec/specs/statusline/spec.md:4581 and :4631-4678; configuration.ts ~668",
      "finding": "The delta does not say whether a Boolean operand inside `$calc(...)` or `$bar(...)` counts as naming a flag for `active`, `inactive` and 'An instrument answers to one flag'. Today 'a format names a flag wherever it names the variable'. Operands are said to join the format's named variables, so a Boolean operand would unlock `active` and `inactive` while the calculation treats it as no number.",
      "rationale": "This is a user-visible gate (`active` and `inactive` refused or offered) with no scenario. It is also the one place where a provider's flag field and a calculation interact.",
      "concrete_case": "The format is `$calc(taiknr.recallRunning * 100)` with `active: \"busy\"`. The document is either accepted, with the flag picking the state while the text shows `?`, or refused with 'names no flag'. A second flag as an operand could also trip the one-flag rule.",
      "recommendation": "State the rule explicitly. The existing rule (any naming counts) is probably right. Add scenarios for one Boolean operand beside `active`/`inactive`, and for two flags across one calculation."
    },
    {
      "id": "RDY-7",
      "severity": "major",
      "location": "specs/statusline/spec.md 'A calculation's variable operands...'; format.ts:868-885 providerNameFault; registration-listener.ts ~426",
      "finding": "The spec proves only the pending case for a provider operand (`$calc(taiknr.saved * 2)` before registration). It has no scenario for an operand the provider does not provide, an unknown form, or a foreign namespace in a provider's `defaultFormat`, even though Trap 6 shows `providerNameFault` reads one `segment.name` per segment.",
      "rationale": "The rule that a name an extension does not provide is refused is vetted by a function that would silently miss operands inside a calculation. With no scenario, no test is required to fail first, so the miss ships.",
      "concrete_case": "taiknr registers and a user writes `$calc(taiknr.nosuch + 1)`, or taiknr's own `defaultFormat` writes `$calc(other.x + 1)`. Today's refusals ('names $taiknr.nosuch, which taiknr does not provide') must apply, but nothing proves they do.",
      "recommendation": "Add scenarios for an unprovided provider operand (user config and provider default, refusing that instrument alone) and a foreign-namespace operand in a provider default. Add one for `$bar(taiknr.nosuch / 2)`."
    },
    {
      "id": "RDY-8",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md 'Calculations shows one live example' and 'Copying the calculation example'; tests/reference-content.test.ts:1435, :1499, :1878; tests/jefferson.test.ts:1831; extensions/jefferson/reference-modifiers.ts:125,196",
      "finding": "The overlay requirement never names the example. It says only 'one valid `$calc(...)` example' that 'does not widen `write` beyond existing lines'. The copy scenario asserts 'its written `$calc(...)` text' and 'followed by that written text'. The example text, its operands, its meaning and its live value are all left open (Trap 13 and a proposal open item).",
      "rationale": "Under the zero-decision rule the coder cannot write the failing copy test or the 'looks like' assertion without choosing the example. The 20-column cap leaves little room: `$calc(contextTokens / contextWindow * 100)` is 42 columns. Several existing tests also pin exactly five headings (reference-content.test.ts:1435, 1499, 1878; jefferson.test.ts:1831; reference-view.test.ts fixtures) and must be edited as expected changes.",
      "concrete_case": "At the 78-column minimum, an example wider than 20 columns widens the write column on every Modifiers line, which changes the 'width where the meaning column drops' scenarios. The overlay delta also has no case for a known operand with no number, where `looks like` should be `?` or empty, and the unknown-operand case reads as empty only.",
      "recommendation": "Settle one literal example of at most 20 columns with real Jefferson operands (for example one that uses only short names), and its meaning text, and write it into the scenarios. Add a scenario for a known operand with no number. List the five-heading tests as edits in the tasks."
    },
    {
      "id": "RDY-9",
      "severity": "minor",
      "location": "specs/statusline/spec.md 'A format calculation computes with + - * /' and '$bar draws a variable or a calculation'; proposal.md O6",
      "finding": "The malformed-shape scenario omits several shapes and never fixes the refusal wording. Missing shapes: `$calc(1 2)`, `$calc(a b)`, `$calc(a,b)`, a leading `*` or `/` as in `$calc(* 2)`, an unclosed `$calc(1 + 2`, a bare `$calc`, `$calc(1 + 2)` with a stray `)`, and the same malformed shapes inside `$bar(...)`. The calc scenarios say 'naming the instrument' while the bar scenarios say 'naming the instrument and what it wrote'.",
      "rationale": "The error shape at the boundary is part of the interface, and the standard requires an explicit error behavior. If the test asserts only the instrument name, the sentences can be wrong and still pass. Whether each refusal quotes what was written is a decision the coder would make per case.",
      "concrete_case": "`$calc(1 2)` could parse as an implicit product or as two numbers. Neither is refused by the listed shapes, so a loose parser passes every listed scenario.",
      "recommendation": "Add the missing shapes, and state one refusal rule: names the instrument and quotes what was written, in user words ('row' and 'instrument', never 'cell'). Fix the sentences in design, not in the coder's head."
    },
    {
      "id": "RDY-10",
      "severity": "minor",
      "location": "specs/statusline/spec.md 'A calculation with no number renders ? and draws 0'; 'An unmodified calculation formats its finite result'",
      "finding": "The boundary cases that matter are not all named: a negative result (`$calc(1 - 3)`), a negative result in a bar (clamped to 0, with a threshold at 0), `0 / 0`, a literal-only division by zero (`$calc(1 / 0)`), an unknown operand inside `$bar(...)` (blank rather than 0), and a very large finite result such as 1e21 (Intl prints digits where String would use an exponent).",
      "rationale": "The standard asks for explicit boundary cases or `none`. Each of these exercises a different branch: the finite check, the clamp, blanking, or number-format's no-grouping path. The both-Node pin in the proposal covers formatting only.",
      "concrete_case": "`$bar(thinking / 2)` with an unknown `thinking`. The requirement text says only an unknown operand blanks, but only the text scenario proves it, so the bar branch could draw 0 and pass.",
      "recommendation": "Add one scenario per case above, or state `none` with a reason. Pin results with an explicit `locale: en-US` and run them on Node 22 and Node 26."
    },
    {
      "id": "RDY-11",
      "severity": "minor",
      "location": "proposal.md 'Open questions' (rollback); specs/statusline/spec.md 'Calculations work across instrument states and refuse plain and timed formats'; configuration.ts:206, :280",
      "finding": "The skew and rollback behavior is not stated. Reverting to a Jefferson that predates this change leaves any config using `$calc(...)` or `$bar( x )` refused with 'the document is rejected', and for shipped instruments that is the whole document, so one calculation drops all of a user's customization (configuration.ts:280). A provider default using `$calc` is refused for that provided instrument alone on an older Jefferson, and the extension-author guide must say so (Trap 15).",
      "rationale": "There is no data to migrate, which is good: no schema change, no stored state, and no change to `exports['./instruments']`. But the rollback story belongs in design's Migration Plan, and nothing in the delta or proposal records it. R5 makes the exposure window the PR branch only, but the behavior outlasts the branch.",
      "concrete_case": "A user writes one calculated bar in their agent document, then downgrades. Every row falls back to the defaults, with a warning naming the instrument.",
      "recommendation": "Record in the Migration Plan: no migration, whole-document refusal on older versions, per-instrument refusal for providers, no release from this change, and the user's `~/.pi/agent/pi-jefferson.json` is never edited (use a scratch agent directory)."
    },
    {
      "id": "RDY-12",
      "severity": "minor",
      "location": "specs/statusline/spec.md 'Calculations work across instrument states...' Source line; proposal.md Why/What Changes; specs/reference-overlay/spec.md",
      "finding": "The specs cite `michael-consult-label.md` as a source. That file lives in `.pi/marbleization/format-arithmetic/`, and `.pi/` is gitignored (`.gitignore:7`), so the citation resolves nowhere after archive. Also, 'labels stay unparsed literal text' appears in the proposal but no scenario proves it.",
      "rationale": "The standard requires every scenario to name the task and test that prove it, and an unreachable source cannot back a requirement. Michael's ruling (b) says a calculation in a label renders as written, which is a testable behavior.",
      "concrete_case": "A label of `$calc(1 + 1)` renders literally as `$calc(1 + 1)`. Without a scenario no test is demanded, and a parser change in `format.ts` could start evaluating or refusing it.",
      "recommendation": "Cite `michael-orientation.md` S12 (or fold the ruling into `owner-rulings.md`) instead of the ignored file, and add a scenario that a calculation in a label renders as written."
    }
  ],
  "assumptions": [
    {
      "assumption": "The statusline and reference-overlay requirement headers named in MODIFIED and REMOVED match the live specs exactly (checked: spec.md:553, 2926, 3045, 3637 and reference-overlay :1074, :1259, :1328, :1459).",
      "status": "verified"
    },
    {
      "assumption": "Every scenario of the removed 'A $bar names the variable it draws' reappears in the ADDED requirement, with the space-inside scenario split in two.",
      "status": "verified"
    },
    {
      "assumption": "Existing tests pin five Modifiers headings (reference-content.test.ts:1435, 1499, 1878; jefferson.test.ts:1831) and pin `$bar( contextPercent )` as refused (format.test.ts:1217), so these must be edited as expected changes.",
      "status": "verified"
    },
    {
      "assumption": "A bar's number that throws blanks the instrument today (instrument-binding.ts:335-338 and the atSample catch), and `numberOf` (format.ts:667) is the single home of 'is this a number'.",
      "status": "verified"
    },
    {
      "assumption": "There is no JSON schema file for the config and no published contract change, so the only persistent artifact exposed to skew is the user's format string.",
      "status": "verified"
    },
    {
      "assumption": "Older Jefferson refuses a whole document for a shipped instrument and only that instrument for a provided one, per the 'whole document, or that instrument alone' channel split at configuration.ts:280.",
      "status": "unverified"
    },
    {
      "assumption": "No existing format that loads today contains the literal `$calc(` outside an escape.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "Should `$bar(flag)` for a Boolean variable keep drawing its 1 or 0, or follow the calculation rule and draw empty (a Boolean has no number)?",
      "options": [
        "Unify on `numberOf`: `$bar(flag)` draws 0, and 'A Boolean is not a number' is amended",
        "Keep the split: `$bar(flag)` draws 1 or 0, `$calc(flag)` has no number, and one requirement states it"
      ],
      "recommended_option": "Unify on `numberOf`: `$bar(flag)` draws 0, and 'A Boolean is not a number' is amended",
      "why": "R4 ('It's not a number. It's a Boolean.') is unconditional, the current bar exception was recorded as scope only, and the visible change is a 1% sliver of bar disappearing. The split makes `$bar(flag)` and `$bar(flag * 1)` disagree. I would pick unify, but this is Joel's call because it changes a shipped, specified behavior."
    },
    {
      "question": "Should a calculation whose operand has known text but no number (a null context estimate, a division by zero) render `?` in text, or render nothing for that piece?",
      "options": [
        "Render `?` in text and draw 0 in a bar, as the delta states",
        "Render nothing for that piece and draw 0 in a bar"
      ],
      "recommended_option": "Render `?` in text and draw 0 in a bar, as the delta states",
      "why": "Joel ruled 'unknown is always 0' for thresholds and kept the percent's `?` text unchanged. Michael settled the `?` text by analogy with `contextPercent`, but no ruling covers a calculated number, and it is a user-visible string. It is a low-risk confirm, not a blocker."
    }
  ],
  "not_checked": [
    "The design.md Migration Plan, file boundary and Check Inventory do not exist yet, so zero-decision, test-first and task-hygiene checks were not run.",
    "Whether ARCHITECTURE.md and tests/jefferson.test.ts A60 can accept a new leaf module (O1), which depends on the design's module placement.",
    "The full text of all 27 archived owner-rulings.md files.",
    "Node 22 against Node 26 formatter output (only Michael's and Chidi's measurements were relied on).",
    "docs/formats.md, the ADRs and the extension-author guide, which are Doug's pass.",
    "The taiknr repository and its default formats.",
    "Whether any currently loading format or fixture contains the literal text `$calc(` outside an escape."
  ]
}