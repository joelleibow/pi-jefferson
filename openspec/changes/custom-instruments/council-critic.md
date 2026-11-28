{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready for design yet. Fix two blocking gaps in the delta specs first. (1) After archive, about nine PR #26 requirements would contradict the new model. They are keyed to the retired declaration `bar` member, a bare `$bar` or `$percent`. Add MODIFIED or REMOVED blocks for each. (2) Living statusline requirements this delta does not touch still use retired names and a bare `$bar`. Next, close five behaviour holes in the specs so the design is not left inventing them: when `$notice` shows and hides on any instrument; checks on a provider's variables in non-provided instruments when the provider registers late, early or without the variable; a second registration from the same extension; variable names a format cannot spell; and which extension and variable a provider-variable fault names. Make re-diffing every MODIFIED block against the archived #26 text a gate before archive. The rest are minor wording and documentation fixes.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "blocking",
      "location": "specs/statusline/spec.md and specs/instrument-registration/spec.md (whole delta), against openspec/changes/bar-thresholds/specs/statusline/spec.md:464-569, :619-672 and bar-thresholds/specs/instrument-registration/spec.md:5-37, bar-thresholds/specs/extension-source-layout/spec.md:5-30",
      "finding": "The delta does not modify or remove the PR #26 requirements that this change contradicts. Once both archive, the living spec contradicts itself. The requirements left untouched: \"The bar is read only when its reading can change what renders\", \"A shipped declaration that can draw a bar declares the two options\", \"A registration naming an option Jefferson cannot honour is refused\", \"A provided instrument takes only the options Jefferson implements\", \"A threshold's format decides whether the instrument fills\", the provider scenarios in \"The default thresholds are 70 and 90\", instrument-registration's \"A faulting bar is unknown, and blanks only a drawn bar\" and \"A state is chosen inside a provided instrument's boundary\", and extension-source-layout's \"The bar has its own file\".",
      "rationale": "Each of these is keyed to the declaration `bar` member, which S1 removes, or to a bare `$bar` or `$percent`, which this change refuses. When the archived spec contradicts itself, the task writer and the tests derived from scenarios have no single rule to follow. That breaks the standard's \"state each rule once\".",
      "concrete_case": "(a) bar-thresholds :511-513 says that with a top-level format of `$percent` and a threshold that sets a label, the state is chosen from the bar's reading and the instrument renders. The new \"A bar's number is what its thresholds watch\" refuses that same document. (b) bar-thresholds :540-547 accepts `fill` and `thresholds` on `context`, whose default format `$percent/$window` draws no bar. The new rule refuses `context` with thresholds and its default format. (c) bar-thresholds instrument-registration :5-17 says a provided bar returning \"50\" is unknown and blanks the entry. The new \"A bar that returns text\" says it draws an empty track. (d) bar-thresholds :556-565 refuses `options: [\"thresholds\"]` on a declaration that carries no `bar`. After S1, no declaration carries `bar`, so read literally, every provider that opts in is refused.",
      "recommendation": "Add a MODIFIED or REMOVED block for each requirement listed. Restate the provider opt-in without the `bar` member: say what makes a provided declaration eligible to name `thresholds` and `fill`. Options include a default format that draws `$bar(x)`, or the opt-in alone. State which one in the spec."
    },
    {
      "id": "CR-2",
      "severity": "blocking",
      "location": "openspec/specs/statusline/spec.md:776-800, :822-830, :840-945, :1098-1115, :1685-1710 (requirements outside the delta)",
      "finding": "Living statusline requirements that this delta does not modify still write retired variable names and the bare `$bar` in their scenarios. Under this change's own rules, those scenarios describe documents that are refused.",
      "rationale": "OpenSpec archive merges only the requirements a delta names. Everything else survives verbatim. Once archived, a scenario whose WHEN is now a rejected document cannot reach its THEN, and the task writer cannot tell whether the old behaviour is meant to survive.",
      "concrete_case": "\"A width-taking bar stays accounted for in a row's geometry\" (:1106) has `context` with the format `$percent $bar` render bar geometry. After this change, that document is rejected for the bare `$bar` and the unknown `$percent`. The default row renders and the THEN is impossible. The same applies to \"The string modifiers are capitalize, upper and lower\" (`$level|capitalize`, :786-797), \"An instrument's label is placed in front of its format\" (`$percent`, `$percent $bar`, :931, :938), and \"A cell takes the width its content needs\" (`$bar` cells, :1687-1708).",
      "recommendation": "Grep the living statusline and instrument-registration specs for `$level`, `$percent`, `$window`, `$tokens` (outside kind texts), `$input`, `$output`, `$cacheRead`, `$cacheWrite`, `$name` and the bare `$bar`. Add a MODIFIED block for every requirement that matches, so the archived spec writes only syntax this change accepts."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/statusline/spec.md, \"The notice instrument\", Scenario \"A custom instrument naming the notice\"; proposal.md Open Questions O4",
      "finding": "The scenario promises that a custom instrument naming `$notice` shows the notice. It says nothing about when that notice hides. Today both the visible time and the feed gate belong to the `notice` instrument, so \"exactly as it is today\" has no defined meaning for `llm`.",
      "rationale": "The notice feed is turned on only when a row places the cell named `notice` (configuration.ts:648-651). The hiding is the notice declaration's `shownUntil` (notice.ts:41, instrument-binding.ts:433-435). The store never hides the datum (session-data-store.ts:115-117). So the outcome for a custom instrument depends on whether `notice` is also placed. The scenario covers neither outcome.",
      "concrete_case": "(a) The rows place only `llm` with the format `$notice`. `noticeSeconds` is then undefined, `showNotice` returns early (session-data-store.ts:134), and `llm` never shows a notice, contrary to the scenario. (b) The rows place both `notice` and `llm`. At t=0 a cache miss arrives. At t=11s `notice` is blank, but `llm` still shows \"Cache miss: …\" until the next notice replaces it, because `llm` has no `shownUntil`.",
      "recommendation": "State in the spec that `$notice` reads as unknown once its shown-until instant has passed, whichever instrument names it. Unknown then blanks under ADR 0020, so the timed visual follows the variable. Also state that the feed runs when any placed instrument names `$notice` in any of its states' formats. If the owner wants O4 left open, remove the scenario rather than ship a promise the design has not made."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "specs/statusline/spec.md, \"A variable's name carries at most one namespace\" (Scenario \"A dot and a name after it\"); michael-orientation.md S7, O8",
      "finding": "The spec states only one of S7's timing cases: an unregistered namespace. It does not say what happens when the provider registers without the variable, registers before the read, or registers after startup completes. The existing mechanism cannot rebind a Jefferson or custom cell.",
      "rationale": "Watches are keyed by a provided instrument name (registration.ts:93-97). Holders exist only for unresolved provided names (configuration.ts:574-583). Bindings are cached by declaration name (instrument-binding.ts:353-356). Formats are parsed at read against one declaration. Under ADR 0021's order, `|name` after a provider variable may be a form the provider declares, so `$taiknr.x|dim` cannot even be segmented until taiknr registers. A shipped or custom cell naming `$taiknr.x` therefore needs a deferred parse and a holder swap that no path offers today.",
      "concrete_case": "(a) `thinking` has the format `$thinking $taiknr.savd`, and taiknr registers without `savd`. The spec does not say whether the document is rejected, `thinking` alone is refused, or the cell blanks silently. (b) `llm` names `$model.v2`, the startup warning fires, and an extension named `model` registers 30s later. The spec says `llm` is \"refused\". Yet \"A name that registers during the session\" brings late provided instruments back without a restart. Users will see the two rules disagree. (c) taiknr registers before the read: S7 says instrument-alone \"in either load order\", but no scenario pins it.",
      "recommendation": "Add a requirement that states S7 as observable behaviour, with scenarios for: provider registered before the read; provider registered after the read and before startup completes; provider registered after startup completes; and the namespace registered without the variable or form. Each scenario gives the cell's render, the warning text and whether the cell recovers. The design then has a target for O8's namespace watch."
    },
    {
      "id": "CR-5",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md, \"A registration carries one declaration per instrument\"",
      "finding": "Variables are now declared once per extension, but today an extension may post several registrations. The spec does not say what a second registration's variables do.",
      "rationale": "The vet refuses only per instrument name (`name-taken`, registration-listener.ts:177-182) and per field type (`field-type-conflict`). The living scenario \"One field with two types\" assumes a later registration from the same extension is ordinary. Registration-level variables make the second registration ambiguous, and the delayed namespace check (O8) cannot know when an extension's variable set is complete.",
      "concrete_case": "taiknr posts registration A, declaring the variable `saved` and the instrument `savings`, then registration B, declaring the variable `recalled` and the instrument `recall`. A namespace watch that fires on A refuses `llm`'s `$taiknr.recalled` as unknown before B arrives. And if B redeclares `saved` with a different resolver, nothing says which resolver `$taiknr.saved` runs.",
      "recommendation": "Rule this in the spec. Recommended: an extension's variables are fixed by its first accepted registration, and a later registration from the same extension that carries `variables` is refused with one warning. The delayed check is then decidable at the first acceptance. If the owner wants merging instead, the spec must state the collision rule and when the check fires."
    },
    {
      "id": "CR-6",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md, \"A provided instrument's name is namespaced to its extension\" and \"A registration carries one declaration per instrument\"",
      "finding": "The spec requires an extension name a format can spell, but places no rule on a provider's variable names or form names. A provider can register a variable that no format can name.",
      "rationale": "S2's grammar allows `[A-Za-z0-9_]+` after the one dot, and a second dot rejects the whole document. The vet copies variable keys as they are (registration-listener.ts DECLARATION_COPY; instrument-binding.ts:226-229) and checks none of them. A spellable extension name with an unspellable variable reproduces the T14 failure one level down.",
      "concrete_case": "taiknr declares the variable `tokens.withheld`. The registration is accepted. A user writes `$taiknr.tokens.withheld`, the format has two levels, and the whole document is rejected. Or taiknr declares `tokens-withheld`, and `$taiknr.tokens-withheld` parses as `taiknr.tokens` followed by the text `-withheld`. The cell is then blanked by an unknown variable, with a warning naming a variable the author never declared.",
      "recommendation": "Add to the registration requirement: a variable or form name that is not letters, digits and underscores refuses the registration with one warning naming it, as an unspellable extension name does. Add one scenario."
    },
    {
      "id": "CR-7",
      "severity": "major",
      "location": "specs/instrument-registration/spec.md, \"Provider code costs one entry and no more\"; proposal.md O7",
      "finding": "When a provider's variable faults inside a shipped or custom instrument, the warning blames the instrument. It never names the extension or the variable. Under the once-per-scope ledger, how many warnings appear depends on how many instruments name the variable.",
      "rationale": "`containProvided` records `scope: name` with \"its variable threw\" (instrument-binding.ts:310-331). The adapter's `fault` also uses the instrument name as its scope (:120-123). Once variables are registration-level, the instrument is no longer where the defect lives. An operator reading the warning would look in the wrong place.",
      "concrete_case": "taiknr's `$taiknr.saved` resolver throws, and the rows place `thinking` (format `$thinking $taiknr.saved`), `llm` and `taiknr.savings`, all naming it. Three warnings appear: `\"jefferson.default.thinking\" failed to render: its variable threw`, `\"jefferson.default.llm\" …` and `\"taiknr.savings\" …`. None of them names taiknr or `saved`, and the first two point at Jefferson.",
      "recommendation": "Give the spec the observable answer to O7: a provider variable's fault is reported once per session per extension and variable, and the warning names both (for example `taiknr's variable \"saved\" threw`). Add a scenario with two instruments naming one throwing variable."
    },
    {
      "id": "CR-8",
      "severity": "major",
      "location": "specs/statusline/spec.md, \"The thinking level takes the color of the input box's thinking rules\"",
      "finding": "The requirement still scopes the level's colour to \"the `$thinking` segment of the `thinking` instrument\". Meanwhile S1 and O2 move the foreground onto the variable, and nothing says whether `$thinking` in a custom instrument takes the colour.",
      "rationale": "Foreground is listed as part of a variable's shape (O2). R8 (\"built like custom ones\") and DEC-13 (no code names an instrument) rule out colouring that applies only inside `thinking`. The card's acceptance case, `llm`, names `$thinking|capitalize`, and its scenario says nothing about colour.",
      "concrete_case": "`llm` with the format `$model via|dim $provider 🤔 $thinking|capitalize` and the level `high`. One reading of the spec gives `High` in the `thinkingHigh` colour; the other leaves it in the instrument's style. Joel's live check of the card example could go either way, and both would be spec-compliant.",
      "recommendation": "Rewrite the requirement to cover the `$thinking` segment in any instrument, with one scenario using `llm`. The same applies to `$notice`'s `warning` foreground (notice.ts:39)."
    },
    {
      "id": "CR-9",
      "severity": "major",
      "location": "proposal.md, Impact, Baseline; specs/statusline/spec.md header comment",
      "finding": "The MODIFIED blocks start from PR #26's unarchived text. MODIFIED replaces a whole requirement, so anything Joel's live check of #26 changes in those requirements is silently reverted when this change archives.",
      "rationale": "The proposal says the branch \"rebases after it merges, absorbing anything Joel's live check of #26 changes\". A git rebase absorbs code. It does not reconcile spec text copied into a delta, and nothing in the proposal names a check that would.",
      "concrete_case": "Joel's live check of #26 adds a scenario to \"A threshold compares the bar's own reading\" or rewords \"$bar takes the width the rest of the format leaves\". custom-instruments later archives its MODIFIED copy of the pre-check text, and the added scenario disappears from `openspec/specs/statusline/spec.md` without a diff anyone reviews.",
      "recommendation": "State a gate in the design's Migration Plan, not in tasks.md: after #26 archives, diff every MODIFIED block in this delta against `openspec/specs/` and fold in any differences before this change is verified."
    },
    {
      "id": "CR-10",
      "severity": "minor",
      "location": "specs/statusline/spec.md, \"A document defines a custom instrument\" (Scenario \"A dotted key\"); \"Only a variable the format names can blank an instrument\" (Scenarios \"A variable the format leaves out\", \"A composed variable the format leaves out\")",
      "finding": "Several delta scenarios write a provider's variables bare (`$saved`, `$stubs`, `$state`) inside provided instruments. Under S2, those bare names are Jefferson's and would be refused as unknown.",
      "rationale": "The delta's own registration scenario \"A default format that writes its own variable bare\" refuses exactly this spelling, so these scenarios contradict it.",
      "concrete_case": "`{\"taiknr.savings\": {\"format\": \"$saved\"}}`. Once taiknr registers, `saved` is not one of Jefferson's 17 names, so the format faults and `taiknr.savings` is refused. Yet the scenario presents this as an ordinary entry.",
      "recommendation": "Respell them `$taiknr.saved`, `$taiknr.stubs` and `$taiknr.state`."
    },
    {
      "id": "CR-11",
      "severity": "minor",
      "location": "specs/statusline/spec.md, \"A bar's number is what its thresholds watch\" (last sentence); michael-orientation.md S9",
      "finding": "After this change, the provider opt-in governs only the provider's own instrument entry, not its data. A user can wrap the same provider variable in a custom instrument and get thresholds anyway.",
      "rationale": "Under Q2(1), any instrument whose formats draw `$bar(x)` takes thresholds, and custom instruments need no opt-in. The 2026-11-25 opt-in let a provider decide whether thresholds suit its bar. That decision no longer reaches the provider's numbers.",
      "concrete_case": "taiknr does not opt in on `taiknr.savings`. A user writes `{\"sav\": {\"format\": \"$bar(taiknr.pct)\", \"thresholds\": [{\"activeAt\": 50, \"fill\": {\"fg\": \"error\"}}]}}`, the document is accepted, and the fill turns red at 50 over taiknr's data.",
      "recommendation": "No change to the ruling: Q2's option (1) text keeps the opt-in. Have the design and the extension-author guide say that the opt-in governs the provider's instrument entry and not its variables, so authors do not rely on it as a guard."
    },
    {
      "id": "CR-12",
      "severity": "minor",
      "location": "specs/statusline/spec.md, \"$bar names the variable it draws\" (Scenario \"A bar of a count\")",
      "finding": "Clamping, together with the 70 and 90 defaults reaching every bar, makes a bar of any count or cost draw permanently full and `error`-coloured, and nothing warns.",
      "rationale": "The owner ruled out a load-time type check (T13), and the defaults are the list in force for every bar (ADR 0022). The combination is a likely first-use mistake that this change silently accepts.",
      "concrete_case": "`{\"tok\": {\"format\": \"$bar(totalTokens)\"}}` in any session past 100 tokens draws a full red track. The user reads that as context pressure, when it is a token count clamped to 100.",
      "recommendation": "Spec stays as ruled. The docs pass should say that `$bar(x)` expects a percentage and should show `$bar(contextPercent)` as the canonical case."
    },
    {
      "id": "CR-13",
      "severity": "minor",
      "location": "specs/instrument-registration/spec.md, \"A provided instrument's name is namespaced to its extension\" (Scenario \"A provider's type check\")",
      "finding": "The published type rejects `jefferson` at `tsc`, but an extension name a format cannot spell compiles cleanly and is refused only at runtime.",
      "rationale": "`ProviderExtension` (instrument-contract.ts:66-68) guards only the reserved prefix. The sample authors copy uses `\"sample-provider\"` (tests/fixtures/sample-provider/provider.mts:25-26), which this change starts refusing.",
      "concrete_case": "An author types `Registration<\"taiknr-pro\">`. `tsc` passes and CI packs it, then at runtime the registration is refused and every row naming its instruments renders `blank`.",
      "recommendation": "Either add a template-literal type guard for the character set, or state in the spec that only the runtime vet enforces it and have the author guide say so. Either way, the renamed sample must compile under the new rule."
    },
    {
      "id": "CR-14",
      "severity": "minor",
      "location": "specs/statusline/spec.md, \"A variable is shared, and any instrument may name it\"",
      "finding": "A shared provider variable is resolved once per instrument that names it, on every render. No sample-level reuse is specified.",
      "rationale": "The DEC-6 slot caches only the bar's reading, per instrument. Composing provider variables into several instruments multiplies provider calls per repaint, and the footer repaints on every store push.",
      "concrete_case": "`thinking`, `llm` and `taiknr.savings` all name `$taiknr.saved`. Each repaint calls taiknr's resolver three times, plus each form. A slow resolver now costs three times what it costs today.",
      "recommendation": "Optional design note. If it is memoised per sample, keep \"the next render MUST try again\" and keep one fault per variable (CR-7). Otherwise, record the multiplication as an accepted cost in the design's risks."
    }
  ],
  "assumptions": [
    {
      "assumption": "The store never hides a notice after its shown-until instant; hiding is done only by the notice declaration's `shownUntil` in the binding (session-data-store.ts:115-117, instrument-binding.ts:433-435, notice.ts:41).",
      "status": "verified"
    },
    {
      "assumption": "The notice feed is turned on only when a row places the cell named `notice` (configuration.ts:648-651), and `showNotice` drops every notice when `noticeSeconds` is undefined (session-data-store.ts:134).",
      "status": "verified"
    },
    {
      "assumption": "Watches are keyed by instrument name, holders exist only for unresolved provided names, and bindings are cached by declaration name (registration.ts:93-97, configuration.ts:574-583, instrument-binding.ts:353-356).",
      "status": "verified"
    },
    {
      "assumption": "The PR #26 requirements listed in CR-1 exist, are keyed to the declaration `bar` member or a bare `$bar`, and are not modified by this delta (grep of both delta headers against bar-thresholds/specs).",
      "status": "verified"
    },
    {
      "assumption": "The living statusline requirements named in CR-2 use retired names or a bare `$bar` and fall outside this delta (grep of openspec/specs/statusline/spec.md).",
      "status": "verified"
    },
    {
      "assumption": "An extension may post more than one registration today: the vet refuses per instrument name and per field type only (registration-listener.ts:177-182, the living \"One field with two types\" scenario).",
      "status": "verified"
    },
    {
      "assumption": "OpenSpec archive replaces each MODIFIED requirement whole and leaves unnamed requirements verbatim, so copied #26 text can overwrite later edits.",
      "status": "unverified"
    },
    {
      "assumption": "`containProvided` and the adapter's fault both record the instrument name as the fault scope (instrument-binding.ts:120-123, :310-331).",
      "status": "verified"
    }
  ],
  "owner_questions": [
    {
      "question": "When you put `$thinking` in your own instrument (for example the card's `llm`), should the level take the same colour the `thinking` instrument gives it?",
      "options": [
        "Yes: the colour belongs to the thinking level wherever it is shown",
        "No: only the `thinking` instrument colours it, and everywhere else it takes the instrument's style"
      ],
      "recommended_option": "Yes: the colour belongs to the thinking level wherever it is shown",
      "why": "Your ruling that shipped instruments are \"built like custom ones\" means the colour cannot depend on which instrument shows the level. The card's acceptance example renders differently under the two answers, so your live check needs one."
    }
  ],
  "not_checked": [
    "taiknr's repository and its registration, beyond Michael's citations",
    "ADR bodies 0010, 0012, 0019, 0020, 0021 and 0022",
    "format.ts's lexer and parse loop line by line, including how `(` and `.` are handled today",
    "The test suites, docs/notices.md, README.md and docs/extension-authors.md for rename impact",
    "Joel's ~/.pi/agent/pi-jefferson.json and settings.json",
    "The other council lens reports in this change directory",
    "Whether Joel's live check of PR #26 has changed any requirement text yet"
  ]
}