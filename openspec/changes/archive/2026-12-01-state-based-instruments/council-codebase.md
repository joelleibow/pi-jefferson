{
  "mode": "council",
  "lens": "council-codebase",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "The delta is implementable inside the files the proposal names, and its current-state citations check out against the tree (registration-listener.ts:544-545, registration.ts:93-113, configuration.ts:825-843, format.ts:767, thresholds.ts:54, instrument.ts:40, tests/registration.test.ts:2327, docs/configuration.md:177). Three code facts, none of them in the orientation's trap list, must be settled before design: (1) the binding's bar-read gate skips the bar for a format only a state picks, so the delta's own bar-in-a-state shape renders a blank row with no fault; (2) the join reports every fault it finds to the ledger and refuses that instrument alone, so the promise of whole-document rejection for Jefferson's own instruments is unreachable once a check waits on a registration; (3) the only flag classifier is typed on `Readings`, which the load-time check does not have. Two smaller items: the docs pass omits the two pages that tabulate the option set, and two requirement sentences need one word narrowed. With those settled the change needs no new file, no new dependency and no provider change, as the proposal says.",
  "findings": [
    {
      "id": "C1",
      "severity": "blocking",
      "location": "extensions/jefferson/components/instruments/instrument-binding.ts:405-418 and extensions/jefferson/format.ts:726-730; delta specs/statusline/spec.md, \"Both keys are formats…\" (A bar in one state) and \"The flag picks one state per sample\" (A fill that comes and goes)",
      "finding": "The binding decides once, from the top-level format and the thresholds' written keys, whether a sample reads the bar at all (`readsBar`, :407-408). A bar that only `active` or `inactive` draws is not seen, so `atSample` returns `number: undefined` (:417-418), `render` passes no `bar` option, and `resolveFormat` returns `{ text: \"\" }` for the whole state when the state's segments contain a bar and `options.bar` is undefined (format.ts:730). The row renders empty, label included.",
      "rationale": "The failure is silent: no fault is recorded, no warning is shown, and `fills` is still true (a bound state with a bar fills), so width-planning allots the cell its spare columns and draws nothing in them. Trap 6 settles that the new parses join the inspector and the state lists; trap 9 settles the sample cache; neither reaches this gate, which reads `topState.segments` and the thresholds' written key names rather than the inspector's answer. configuration.ts:425's `drawsBar` follows automatically only because it is computed from the state list trap 6 requires.",
      "concrete_case": "The delta's own scenario shape: instrument settings `\"format\": \"$taiknr.recallRunning\"`, `\"active\": \"$taiknr.recallRunning $bar(taiknr.pct)\"`, no `thresholds` written (so DEFAULT_THRESHOLDS contribute only `fill`), flag true. `readsBar` is false, `outcome.number` is undefined, and the row renders blank instead of `deciding` plus a drawn bar. The companion scenario 'A bar in one state' asserts the bar draws.",
      "recommendation": "State in the design that the bar-read predicate spans every variant the pick can choose, as `drawsBar` spans `states`, and make one scenario assert the bar's drawn columns or its number, not only that the instrument fills."
    },
    {
      "id": "C2",
      "severity": "blocking",
      "location": "delta specs/statusline/spec.md, \"The check waits for the flag's field declarations\"; extensions/jefferson/registration-listener.ts:244-250 and :442-454; number-modifiers specs/instrument-registration/spec.md, \"A boolean field a later registration declares\"",
      "finding": "The requirement says no document may be refused for writing `active`/`inactive` 'because a provider registered later', but it only covers the case where the *namespace* is pending. A variable's field may be declared by a later registration from the same extension: only `variables` are fixed by the first registration (`variables-after-first`, :245-249), and `checkFields`/`declare` accept new fields afterwards. When the variable exists and the field does not, the namespace answers `known`, not `pending`, so the flag check runs and refuses — the false refusal the requirement forbids.",
      "rationale": "A load-time 'names no flag' refusal cannot know a field is coming, and `number-modifiers` explicitly supports and tests a field arriving after the variable ('A boolean field a later registration declares'). This is distinct from trap 1: trap 1 is about which registration's join runs first, this is about a field arriving after the variable was registered.",
      "concrete_case": "acme's registration 1 declares the variable `archiving` with no field; registration 2 declares `archiving: \"boolean\"` (the exact shape number-modifiers' scenario uses). A document whose instrument names `$acme.archiving` writes `active`. If acme registered before the read, the read rejects the whole document for a definition or Jefferson's own instrument; if acme registers after the read, the join refuses that instrument alone. `declaredType` would answer \"boolean\" at registration 2.",
      "recommendation": "Narrow the requirement: the check judges the field declarations in hand and MUST NOT refuse on a variable whose field is undeclared; only the pick follows the fields live. Add the later-field scenario so the design cannot silently choose the other reading."
    },
    {
      "id": "C3",
      "severity": "major",
      "location": "delta specs/statusline/spec.md, \"An instrument that names no flag refuses the two keys\" and \"An instrument answers to one flag\"; extensions/jefferson/configuration.ts:825-838 (join), :487 (second-composed's channel); docs/configuration.md:160",
      "finding": "Both flag checks need `declaredType`, so they cannot run before the pending gate, and every fault the join finds goes to `source.report(...)` and refuses that instrument alone — the join does not consult the refusal's `channel` (:831-833). So 'the whole document for one of Jefferson's own instruments or a document's definition' holds only when the instrument's formats name no unregistered namespace.",
      "rationale": "The codebase already has both precedents side by side: `second-bar` is judged from the parse alone and takes `own` (the document for Jefferson's own instruments) at :424-426, while `second-composed` is judged after the wait and takes `channel` at :487. The docs already state the rule the flag requirements should borrow: 'A fault that depends on another extension's registration refuses that definition alone' (docs/configuration.md:160).",
      "concrete_case": "`context` configured with `\"format\": \"$contextPercent $taiknr.saved\"` and `\"active\": \"working\"`, with taiknr's session_start after Jefferson's: the read holds `context` for taiknr, the join finds no flag, records a warning and refuses `context` alone; the document renders. The requirement says the document MUST be rejected.",
      "recommendation": "Word both requirements as `second-composed` is worded — the whole document where the check can be judged before the wait, that instrument alone once it waits on a registration — and add the held-instrument scenario. Pick the same wording for the second-flag check so the two requirements read alike."
    },
    {
      "id": "C4",
      "severity": "major",
      "location": "proposal.md, \"Impact\" (docs); docs/instruments.md:60-80, 122, 126; docs/extension-authors.md:250-262; AGENTS.md \"Adding an instrument\"; extensions/jefferson/components/instruments/instrument.ts:35-40",
      "finding": "The docs-pass list names only `docs/formats.md` and `docs/configuration.md`. The pages that tabulate the option set are elsewhere and go stale: docs/instruments.md:62 says 'Every instrument takes three options' and :70 'Three more options depend on what the instrument's formats name'; docs/extension-authors.md:252 says 'Jefferson offers three keys' and tabulates the very `options` union the delta widens; docs/configuration.md:156 and :212 restate the option set. `docs/formats.md` is also the wrong page for two option keys — it documents the format language, not an instrument's options.",
      "rationale": "These are exactly the pages a provider author reads to learn which names it may put in `options` and a user reads to learn which keys exist. Leaving them out means the widening ships undocumented on the page that documents it. The code comments go stale too: instrument.ts:35-40 calls `OFFERED_OPTIONS` 'the foundational three and the three the parse decides'.",
      "concrete_case": "After implementation, docs/extension-authors.md still tells a provider that `options` takes one of `formats`, `thresholds`, `fill`, and docs/instruments.md still says an instrument takes three options plus three conditional ones.",
      "recommendation": "Add docs/instruments.md and docs/extension-authors.md to the docs pass (configuration.md keeps its thresholds and definition sections); keep docs/formats.md only for a syntax example. Update instrument.ts's comment and AGENTS.md's `OFFERED_OPTIONS` sentence with the code."
    },
    {
      "id": "C5",
      "severity": "major",
      "location": "extensions/jefferson/components/variables/variable.ts:31-36; extensions/jefferson/components/instruments/instrument-binding.ts:272-276; extensions/jefferson/format.ts:683; extensions/jefferson/data/session-data-store.ts:34-44; extensions/jefferson/data/provider-fields.ts:20-36",
      "finding": "The only flag classifier is `isBoolean?: (readings: Readings) => boolean`, and `Readings` is the live render sample. The load-time check in `configuration.ts` has no `Readings` in hand, and the standard forbids a fabricated one or a test-only hook. One member therefore cannot answer both questions the change asks: whether a variable is a flag (load time, no readings) and which state is in force (render time, from the provider's latest report).",
      "rationale": "The artifacts record this as open ('How D4's one member also answers the flag's value, outside the `number` branch, so there is still no second reader'), but not the constraint that makes the obvious route impossible: `format.ts:683` calls `isBoolean(readings)`, so narrowing its signature breaks that call site, and widening it to an optional parameter turns a value reading into a classifier. The value side is cheap: the adapter already closes over its extension's field store (`view()`, instrument-binding.ts:161-164), so a member can read `view()[name]` without any provider code.",
      "concrete_case": "configuration.ts asking 'is `$taiknr.recallRunning` a Boolean?' at read time has no `Readings` to pass to `isBoolean`, while `format.ts:683` asks the same variable with one on every render.",
      "recommendation": "The design names `InternalVariable`'s members explicitly — a readings-free classification (or `isBoolean` widened to an optional readings parameter) and a value read from the provider's view in the adapter — and states that format.ts:683 keeps asking the same member so the change still adds no second Boolean reader."
    },
    {
      "id": "C6",
      "severity": "minor",
      "location": "delta specs/statusline/spec.md, \"Each key's value is a format string\"; extensions/jefferson/faults.ts:47-56",
      "finding": "The ledger drops a second fault with the same scope and kind for the whole session. If `active` and `inactive` refuse under one shared kind, a document wrong in both shows one warning naming one key, while the requirement promises a warning naming the instrument and the key, for each key.",
      "rationale": "Existing kinds split per value (`settings-format`, `settings-parse`, `settings-label`, `settings-fill`), so a per-key kind is the house style and costs nothing; `noticeOf` already joins distinct kinds into one notice.",
      "concrete_case": "`\"active\": {\"fg\": \"warning\"}, \"inactive\": 3` on `model`: with one shared kind only the first refusal is ever reported.",
      "recommendation": "Give each key its own fault kind (or one kind per fault shape per key) and add a scenario with both keys wrong that asserts both parts reach the one warning."
    },
    {
      "id": "C7",
      "severity": "minor",
      "location": "delta specs/statusline/spec.md, \"A flag with no reported value is not false\" versus \"Inside a threshold the two keys layer as format does\"",
      "finding": "The first requirement says that with no reported value 'the instrument MUST render `format`'. Inside a threshold that wrote only `format` and is in force, the format that renders is that threshold's, not the top level's, as the second requirement's first scenario says. A coder can read the first sentence as the top-level format and break the second.",
      "rationale": "The state in force is chosen by the bar before the flag is consulted (ADR 0022's order), so `format` always means 'the format of the state in force' in this codebase; the requirement should say so once rather than leave the two readings to the implementer.",
      "concrete_case": "Top level writes `active: \"deciding\"`; a threshold at 90 writes `format: \"$contextPercent\"`; the bar reads 95 and the flag has no reported value. The threshold's `format` renders; a literal top-level reading of the first requirement would render the top-level `format`.",
      "recommendation": "Say 'the format of the state in force' in the no-value requirement and let the threshold requirement's scenario carry the layered case."
    }
  ],
  "assumptions": [
    {
      "assumption": "The delta's cited line numbers and titles for current state are accurate: registration-listener.ts:544-545 (accept before declare), registration.ts:93-113 (watches run synchronously), configuration.ts:825-843 (the join), format.ts:767 (inspectFormats), format.ts:683 (isBoolean before number), thresholds.ts:54 (layerThreshold), instrument.ts:40 (OFFERED_OPTIONS), instrument-contract.ts:57-58 (options union), tests/registration.test.ts:2327 (hard-coded union), docs/configuration.md:177 and docs/instruments.md:66.",
      "status": "verified"
    },
    {
      "assumption": "A declared boolean field's report is refused unless it is a boolean, so the field store can never hand the pick a non-boolean value (provider-fields.ts:87-95).",
      "status": "verified"
    },
    {
      "assumption": "A field may be declared by an extension's later registration while its variables stay fixed by the first (registration-listener.ts:244-250, :442-454; number-modifiers' 'A boolean field a later registration declares').",
      "status": "verified"
    },
    {
      "assumption": "`isBoolean` is attached only where the variable carries a numeric reading (instrument-binding.ts:272-276), so the delta's 'with or without a number' moves it out of that branch, as the brief already settles.",
      "status": "verified"
    },
    {
      "assumption": "taiknr declares no instrument and pushes `recallRunning: false` at its own session start, so the unreported window is real but short for Joel's case (TAIKNR_REGISTRATION.instruments = [], taiknr jefferson-session-start.ts:31-32).",
      "status": "verified"
    },
    {
      "assumption": "A format's outer whitespace is trimmed, so the delta's whitespace scenario matches today's parser (format.ts:243-244).",
      "status": "verified"
    },
    {
      "assumption": "`/jefferson` reads each variable's own text and never an instrument's settings, so the Shows requirement is already true and stays true unless the variable's text changes (variables-report.ts:53-58).",
      "status": "verified"
    },
    {
      "assumption": "The three live requirement titles the delta cites exist in openspec/specs/statusline/spec.md (lines 1891, 2620, 3032).",
      "status": "verified"
    },
    {
      "assumption": "pi runs session_start handlers in the order settings.json lists packages.",
      "status": "unverified"
    },
    {
      "assumption": "The worktree's suite and typecheck are green at this commit (the orientation measured 915/915 on a clone at 78ce638).",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "When an instrument's flag check cannot run until a provider registration arrives, which channel should its refusal take?",
      "options": [
        "That instrument alone on the ledger, its rows blank, as every provider-dependent fault already does",
        "The whole document, even though the document is already installed and the code would have to re-read it"
      ],
      "recommended_option": "That instrument alone on the ledger",
      "why": "J1(b)'s precedent, docs/configuration.md:160, and the join's existing behaviour (configuration.ts:831-833) all refuse that instrument alone; `second-composed` is already worded that way at configuration.ts:487. Promising the whole document here cannot be implemented without re-reading an installed footer."
    },
    {
      "question": "A document writes `active`/`inactive` around a variable whose boolean field a later registration declares. Refuse it at load, or accept it and pick once the field arrives?",
      "options": [
        "Accept: the keys wait, the instrument renders `format` until the field is declared, then picks",
        "Refuse at load, because no flag is declared when the document is read"
      ],
      "recommended_option": "Accept and pick once the field arrives",
      "why": "`number-modifiers` already rules that a Boolean's answer follows the fields the extension holds when the instrument renders, and its own scenario has a field arriving in a second registration. Refusing would reject a document that works a moment later, and the user would see the whole row fall back to the default row for a transient reason."
    }
  ],
  "not_checked": [
    "No shell in this pass: `pnpm test`, `pnpm typecheck` and `openspec validate --strict` were not run.",
    "Only greps and targeted reads of the test suite were done; not every test file was read in full.",
    "`number-modifiers/design.md` and the full docs tree were not read; only the lines the claims depend on.",
    "pi's session_start handler ordering against Joel's settings.json was not checked (the orientation also left this unchecked).",
    "The trap-1 probe was not re-measured; the code path was read instead.",
    "Joel's live ~/.pi/agent/pi-jefferson.json was not opened; the research reports' description of `recallState` was relied on."
  ]
}