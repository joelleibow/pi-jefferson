{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The delimited $calc grammar and the reuse of the existing parser, per-sample binding slot and overlay seams are structurally sound, and the scope boundaries are clear. But the delta specs are not yet a coherent, traceable whole: they contradict the untouched instrument-registration faulting-bar rule (blocking), leave dangling cross-references and variable-worded sibling rules, misattribute sources, silently decide the open Boolean/throw behaviors, and omit the whitespace bar-identity case. Reconcile the capabilities, fix provenance, make O3/O4/O5 explicit, and constrain the evaluation/name-grammar/clamp homes before design.",
  "findings": [
    {
      "id": "S1",
      "severity": "blocking",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (MODIFIED 'A number modifier cannot make known what the text leaves unknown'; ADDED 'A calculation with no number renders ? and draws 0') vs openspec/specs/instrument-registration/spec.md:486 ('A faulting bar is unknown, and blanks only a drawn bar') and :440; proposal.md Capabilities lists only statusline + reference-overlay.",
      "finding": "The delta's no-new-blanking rule for calculations contradicts the instrument-registration capability's faulting-bar requirement, and instrument-registration is not in the change's capability set or delta.",
      "rationale": "Applied as-is, two living specs mandate opposite outcomes for the same provided calc-bar input. The delta amends neither instrument-registration requirement nor scopes its blanket 'only an operand whose text is unknown blanks it' sentence, so the conflict is unresolved rather than deferred.",
      "concrete_case": "A provided instrument whose default format is $bar(taiknr.pct * 1) and whose taiknr.pct numeric reading throws while its text is known: instrument-registration:486 mandates the instrument blank (label included) with one fault; the statusline delta ('only an operand whose text is unknown blanks it' + 'no number -> draw 0') mandates an empty track at 0 with text and label kept. Same input, opposite required results.",
      "recommendation": "Resolve O5 explicitly and add instrument-registration to the delta: MODIFY 'A faulting bar is unknown, and blanks only a drawn bar' to state the calc-bar throw policy, and reconcile 'A provider's default format is checked against the theme':440's 'refused still' clause with the deliberate new acceptance of $calc in provider defaults. Alternatively qualify the statusline blanket sentence so the two capabilities agree on throwing operands."
    },
    {
      "id": "S2",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (REMOVED '$bar names the variable it draws'; MODIFIED set) vs openspec/specs/statusline/spec.md:758, :764, :828, :2992, :2583, :2680.",
      "finding": "Removing '$bar names the variable it draws' leaves two dangling cross-references and several sibling rules unamended for calculation bars and calculation modifier subjects.",
      "rationale": "'A modifier follows a variable or literal text' (:758) points twice to the removed requirement (:764 body, :828 scenario) and restricts modifier subjects to 'a variable or literal text', excluding $calc(...). The clamp home 'A bar of a value that is no number draws empty' (:2992), 'A threshold compares the bar's own reading' (:2583) and 'The bar is read only when its reading can change what renders' (:2680) stay worded for one bar variable while bars now hold multi-operand calculations.",
      "concrete_case": "After applying the delta, a reader following :764/:828 reaches a requirement that no longer exists; $calc(2+2)|bold is permitted by the new 'Modifiers after a calculation' requirement while :758 still says a modifier follows only 'a variable or literal text'; and a calculated bar result of 150 has no spec home stating it clamps to 100, because :2992 speaks of 'a known variable whose number...'.",
      "recommendation": "Add MODIFIED entries for 'A modifier follows a variable or literal text' (fix both references, add $calc to the subject list) and extend the clamp / once-per-sample / threshold-reading requirements to 'the bar's argument (a variable or a calculation)', keeping percentDrawn the single clamp home."
    },
    {
      "id": "S3",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (Sources of '$bar draws a variable or a calculation', 'A bar's name is the one its thresholds watch', 'A calculation with no number renders ? and draws 0'); specs/reference-overlay/spec.md (Sources of the colours, copy, six-group and no-live-sample requirements).",
      "finding": "Source citations misattribute the new bar behavior and conflate different changes' owner-rulings.md and michael-orientation.md files.",
      "rationale": "The bar requirements cite 'owner-rulings.md, 2026-11-30, R6', but the 2026-11-30-era archived rulings use dated sections and contain no R6; the R6 that decides '$bar takes the same calculation' is this change's R6 (2026-12-10). The reference-overlay delta cites 'owner-rulings.md R2 item 4, R7' / 'R1, R2, R7', mixing reference-look's R2 (which has items) with this change's R1/R2/R7 (which have none) in one unqualified line; 'michael-orientation.md §2 rows 8, 17' points at a different change's orientation table. The no-number rule's ?-text side is cited only to bar-side rulings (2026-11-25/30) though it rests on S8's synthesis of existing behavior.",
      "concrete_case": "An engineer tracing 'owner-rulings.md, 2026-11-30, R6' opens the archived 2026-11-29-shared-variables/custom-instruments rulings and finds no R6, so the new bar-calculation rule appears unsourced; tracing 'R2 item 4' in this change's owner-rulings.md finds an R2 about why arithmetic exists, with no items.",
      "recommendation": "Qualify every citation with its change directory (e.g. 2026-12-07-reference-look/owner-rulings.md R2 item 4), cite this change's R6 (2026-12-10) for bar-takes-calculation and S17 for the whitespace revision of M17, and ground the ?-text side explicitly in S8 / the existing known-no-number text behavior."
    },
    {
      "id": "S4",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (ADDED 'A calculation's variable operands read numeric values'; scenario 'A Boolean operand') vs openspec/specs/statusline/spec.md:3655 ('A Boolean is not a number'); proposal.md Open questions O4.",
      "finding": "The delta silently keeps the Boolean split (O4) by omission instead of stating it, leaving two homes for 'is a Boolean a number' and a stale rationale.",
      "rationale": "The delta mandates calc operands treat Booleans as no-number but leaves 'A Boolean is not a number' (:3655, 'a bar MUST still draw that number') untouched, so $bar(flag) draws 1/0 while $bar(flag*1) draws 0/?. Michael's O4 requires the split, if kept, to be stated in one requirement; the frozen scenario's rationale 'because this change leaves the bar and the thresholds alone' now refers to a superseded change. The proposal still lists O4 open.",
      "concrete_case": "$bar(taiknr.recallRunning) with the flag true draws a 1% sliver (number 1), while $bar(taiknr.recallRunning * 1) draws an empty track and $calc(taiknr.recallRunning * 100) renders ? — three outcomes for the same Boolean across three spellings, with no requirement stating the split.",
      "recommendation": "Decide O4 explicitly: either unify on numberOf and amend 'A Boolean is not a number' to remove the bar exception, or keep the split and restate it in one requirement with a current rationale; sync the proposal's open list."
    },
    {
      "id": "S5",
      "severity": "major",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (MODIFIED 'A bar's name is the one its thresholds watch'; ADDED '$bar draws a variable or a calculation'); extensions/jefferson/format.ts:851; michael-orientation.md Trap 7 / O3.",
      "finding": "The delta allows whitespace inside $bar(...) but never defines bar identity under whitespace, nor how a second-bar refusal quotes a calculation.",
      "rationale": "The rule says 'at most one distinct argument' but no scenario pins that whitespace-only variants are the same bar. The existing inspector compares strings (format.bar !== bar, format.ts:851) and quotes $bar(${format.bar}), so a design keeping that shape would reject whitespace variants and quote a normalized form rather than what the user wrote.",
      "concrete_case": "Top-level $bar(contextTokens/contextWindow*100) and a threshold's $bar( contextTokens / contextWindow * 100 ) are the same calculation; with string equality the document is rejected as a second bar, and the refusal quotes a reconstructed $bar(...) rather than the written text.",
      "recommendation": "Add a scenario accepting whitespace-variant calculations as one bar across states, and a scenario that a second-bar refusal quotes the written text; define identity on the parsed structure (O3) and carry the written span in the parse shape."
    },
    {
      "id": "S6",
      "severity": "major",
      "location": "proposal.md O1/O2; extensions/jefferson/format.ts:206 (NAME), :667 (numberOf); components/instruments/instrument-binding.ts:543-557 (DEC-6 slot); components/visuals/bar.ts:22 (percentDrawn); ARCHITECTURE.md (format.ts value-import exception); tests/jefferson.test.ts A60 (~:919).",
      "finding": "The artifacts name no constraint keeping calculation evaluation, the bar clamp, the name grammar and numeric reading single-home, so the new calc call sites can grow second homes.",
      "rationale": "Evaluation already has one per-sample home (the binding's DEC-6 slot feeding both stateAt and the bar hand-off); the clamp has one home (percentDrawn, read by drawing and threshold); NAME and numberOf each have one home. The calc-bar, the $calc text piece and the overlay's new live example are three new call sites that could each re-evaluate, re-clamp, re-spell NAME or bypass numberOf. A new leaf cannot import NAME (A60 leaf rule) and must join A60 + the file pin + ARCHITECTURE's exception (Trap 12).",
      "concrete_case": "If the overlay's Calculations example evaluates its expression through a bespoke path while the footer evaluates through the binding slot, a throwing operand or a rounding edge makes the reference's 'looks like' differ from the footer's value, breaking the 'reference's value is the footer's by construction' invariant; if a calc evaluator clamps independently of percentDrawn, the bar and its threshold can read different numbers.",
      "recommendation": "Constrain the design: keep NAME (format.ts:206) and numberOf (format.ts:667) single-home; evaluate the bar's calculation once in the binding's DEC-6 slot and feed both readers; route the result through percentDrawn; render the overlay example through the same parse/resolve path (instrumentBindings), not a second evaluator; enumerate every Trap 6 name/segment reader in tasks.md. If a new leaf is chosen, state how it receives the name grammar without a relative import and update A60/file-pin/ARCHITECTURE."
    },
    {
      "id": "S7",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (ADDED 'A format calculation computes with + - * /'); proposal.md Trap 3; michael-orientation.md Trap 3.",
      "finding": "The calc grammar settles the literal shape but not the all-digit-name shadowing consequence, and the proposal still lists Trap 3 open.",
      "rationale": "The grammar reads digits-with-optional-single-dot as a literal and rejects .5 / 5. / 1e3 / 0x10, but never states that an all-digit dotted provider name (extension and variable both digits) is therefore shadowed by a literal and can no longer be an operand inside a calculation — the one user-observable restriction Michael says the design must state.",
      "concrete_case": "A provider registering extension 12 with variable 34 (both all-digit, permitted by the contract's NameCharacter) can write $12.34 today, but inside $calc(12.34 + 1) the token is a literal, so that variable cannot be named there; no requirement or scenario states this loss.",
      "recommendation": "State the shadowing consequence in the calc requirement (or a scenario), and mark the literal-shape part of Trap 3 settled in the proposal."
    },
    {
      "id": "S8",
      "severity": "minor",
      "location": "openspec/changes/format-arithmetic/specs/statusline/spec.md (ADDED 'An unmodified calculation formats its finite result'; '$bar draws a variable or a calculation'; 'A format calculation computes with + - * /'); openspec/specs/statusline/spec.md:4091 ('No number renders as negative zero'), :3893 ('A number shows at most two of its decimals').",
      "finding": "Inherited formatting rules and the whitespace rule are restated across requirements rather than pointed to their homes.",
      "rationale": "'never writing -0' restates :4091 and 'at most two decimal places' restates :3893 inside the new calc requirement; whitespace-between-tokens is stated separately in the bar and calc requirements. The genuinely new fact is 'no number modifier -> still format with a default spec'; the inherited aspects already have homes.",
      "concrete_case": "A later change to the negative-zero rule lands in :4091 but leaves the calc requirement's restated 'never writing -0' behind, so the two drift.",
      "recommendation": "Keep the new default-formatting rule as the home for 'no modifier still formats', and point the negative-zero, two-decimal and whitespace aspects at their single homes instead of restating them."
    },
    {
      "id": "S9",
      "severity": "minor",
      "location": "proposal.md Impact ('matching the CI matrix'); .github/workflows/ci.yml:16-17.",
      "finding": "'CI matrix' misstates the infrastructure.",
      "rationale": "ci.yml is explicitly 'One job, not a matrix' (the required status check is check), running Node 22 then Node 26 sequentially in one job. The substance — pin the new default-calc strings on both Node versions — is correct and grounded; only the word 'matrix' is wrong.",
      "concrete_case": "A reader expecting matrix jobs check (22) / check (26) looks for required checks that ci.yml deliberately does not produce.",
      "recommendation": "Say 'matching CI's two Node versions (22 then 26 in one job)' instead of 'the CI matrix'."
    }
  ],
  "assumptions": [
    {
      "assumption": "The cited code homes and line numbers are accurate: NAME format.ts:206, numberOf format.ts:667, blanking loop format.ts:691, inspectFormats format.ts:844 with string compare :851, providerNameFault format.ts:868, percentDrawn bar.ts:22, DEC-6 slot instrument-binding.ts:543 with bar number read :556 and clamp :557.",
      "status": "verified"
    },
    {
      "assumption": "The living-spec cross-references and requirement wording are as cited: statusline :758/:764/:828 (modifier subjects and two refs to the removed bar requirement), :2992/:2583/:2680 (variable-worded clamp/threshold/once-per-sample), :3655 (Boolean bar exception); instrument-registration :440/:486 (default-format 'refused still' and faulting-bar throw->blank).",
      "status": "verified"
    },
    {
      "assumption": "The 2026-11-30-era archived owner-rulings (2026-11-29-shared-variables / custom-instruments / bar-thresholds) use dated sections and contain no R6; reference-look R2 item 4 (group colours) and item 6 (names never clip) exist.",
      "status": "verified"
    },
    {
      "assumption": "ci.yml runs one job 'check' with Node 22 then Node 26 (not a matrix); A60 pins visuals/thresholds/number-format/number-text as importing nothing relative; ARCHITECTURE.md lists format.ts's value imports as the whole exception.",
      "status": "verified"
    },
    {
      "assumption": "Runtime parser/formatter outputs (e.g. $bar(1.5) pending, formatNumber({},Infinity)='∞', default-spec formatting) are as Michael's measured probes and Eleanor's research report; I did not execute node or the test suite.",
      "status": "unverified"
    },
    {
      "assumption": "taiknr's actual default formats and numeric readings (e.g. recallRunning boolean, contextPercent dividing by the full window) are as described; I did not read taiknr source.",
      "status": "unverified"
    },
    {
      "assumption": "Node 22 vs 26 ICU output for the new default-calc formatting path is identical; Chidi measured identical output for his cases but the empty-spec default path is unmeasured (Trap 9).",
      "status": "unverified"
    },
    {
      "assumption": "The full set of name/segment readers is the Trap 6 list; I confirmed the named format.ts readers but did not read configuration.ts / registration-listener.ts gates in full.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "When a provider's numeric reading throws inside a calculation (known text), should the instrument blank or render ?/0 — and how is instrument-registration's faulting-bar rule reconciled? (O5 / S1)",
      "options": [
        "Treat a throw as 'no number': calc text renders ?, calc-bar draws 0, no blank; amend instrument-registration's faulting-bar requirement to scope throw->blank to single-variable bars.",
        "Keep throw->unknown->blank for calc-bars to match single-variable bars and instrument-registration; qualify the statusline delta's blanket 'only unknown text blanks' sentence to preserve it.",
        "Unify all numeric reading (bar, calc, text) behind one contained reader with a single throw policy, removing the existing bar/text throw split."
      ],
      "recommended_option": "Keep throw->unknown->blank for calc-bars to match single-variable bars and instrument-registration; qualify the statusline delta's blanket 'only unknown text blanks' sentence to preserve it.",
      "why": "It preserves the authoritative instrument-registration behavior and the existing bar throw path (the binding slot already distinguishes throw->unknown from null/non-finite->0) with the smallest change; the delta's blanket sentence is the newcomer and should be qualified rather than silently overriding a capability it does not amend. Unifying all reading is cleaner long-term but a larger refactor than this change's scope."
    },
    {
      "question": "Should $bar(flag) unify with numberOf (Boolean is no number, drawing 0) or keep drawing the Boolean's 1/0? (O4 / S4)",
      "options": [
        "Unify on numberOf: amend 'A Boolean is not a number' to remove the bar exception, so $bar(flag), $bar(flag*1) and $calc(flag*100) all treat the Boolean as no number.",
        "Keep the split: $bar(flag) draws 1/0 while calc operands treat Boolean as no number; restate the split in one requirement with a current rationale."
      ],
      "recommended_option": "Unify on numberOf: amend 'A Boolean is not a number' to remove the bar exception.",
      "why": "It removes a two-home rule and makes the three spellings agree; R4 ('a Boolean is not a number') is unconditional, the split was recorded as scope-only, and the visible change is a 1% bar sliver disappearing. Keeping the split is defensible but must be stated explicitly, not left to omission."
    },
    {
      "question": "Where should calculation parsing and evaluation live? (O1 / S6)",
      "options": [
        "Keep both in format.ts (the format-language module) as pure functions, preserving NAME and numberOf single-home with no pin churn.",
        "Split: parsing stays in format.ts (owns NAME); evaluation is a small pure leaf taking a parsed expression and numbers only.",
        "A new leaf owns both parse and eval, receiving the name grammar by injection or by moving NAME to a shared leaf; update A60, the file pin and ARCHITECTURE."
      ],
      "recommended_option": "Keep both in format.ts (the format-language module) as pure functions, preserving NAME and numberOf single-home with no pin churn.",
      "why": "Calculation is part of the format language, the grammar is used in exactly two places both parsed by format.ts, and a new leaf cannot import NAME without injection or pin churn (Trap 12). The simplest option that solves the whole problem keeps the name grammar and numeric reading single-home; split out an evaluation leaf only if format.ts's size genuinely forces it."
    }
  ],
  "not_checked": [
    "Did not execute the parser, formatter, or test suite (read-only; relied on Michael's measured probes and Eleanor's research for runtime behavior).",
    "Did not read taiknr source or its default formats beyond what the research reports cite.",
    "Did not read configuration.ts / registration-listener.ts in full; confirmed the Trap 6 readers named in format.ts and took the other gates from Eleanor/Michael.",
    "Did not read every archived owner-rulings.md in full (Michael did); spot-checked the 2026-11-29/30 and reference-look files relevant to the citations.",
    "Did not verify Node 22 vs 26 ICU output for the new default-calc formatting path (unmeasured per Trap 9).",
    "Did not audit the full reference-overlay living spec beyond the requirements the delta touches.",
    "Did not assess the overlay example's concrete wording/width (Trap 13 open) beyond the <=20-column write-column constraint."
  ]
}