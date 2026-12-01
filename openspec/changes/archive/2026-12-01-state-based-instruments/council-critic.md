{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Revise the spec before the design starts. The blocker is CC-01. A flag is always a provider's namespaced variable, so every check that depends on the flag takes the configuration's `channel`. That channel is \"instrument alone\" whenever a format names a namespace, and at the join it is the only channel left. Yet four scenarios promise a rejected document and the default row, so the outcome would change with the order in `settings.json`. Four major gaps follow. The spec promises no refusal for a later registration, which §5.11 accepts (CC-02). Which variable is the flag must be decided from the same field declarations as the check, or the binding freezes \"no flag\" during the join (CC-03). Every per-state reader has to count the two new formats (CC-04). And it is unspecified whether a flag named only inside `$bar(...)` or `$timed(...)` counts (CC-05). Cost, memory and latency are negligible: at most 15 bound states per instrument, and one field-store read per sample, which runs no provider code.",
  "findings": [
    {
      "id": "CC-01",
      "severity": "blocking",
      "location": "specs/statusline/spec.md — 'An instrument answers to one flag' (scenario 'Two flags in one instrument'); 'The flag is the Boolean a provider's field declares' (scenario 'A number field is no flag'); 'Both keys are formats and take every rule a format takes' (scenario 'A second composed variable across the two states'); 'An instrument that names no flag refuses the two keys' (body); 'The check waits for the flag's field declarations' ('Both load orders MUST render the two states alike'); proposal.md 'Refusals follow the existing channels'",
      "finding": "The spec routes every flag refusal on one of Jefferson's own instruments, or a document's definition, to whole-document rejection. Every flag is a provider's namespaced variable, though. Live code sends every check that needs a provider's answer down `channel`, which is \"instrument\" as soon as a format names a namespace. At the join, refusing the instrument alone is the only channel there is. So the four scenarios that promise \"the document is rejected, the default row renders\" for a flag case can't hold. Where they would hold, the outcome depends on which extension starts first.",
      "rationale": "`configuration.ts` line 442 sets `channel = provided || namespaces.length > 0 ? \"instrument\" : \"document\"`. `second-composed` (lines 469-470) and `formats` without a composed variable (line 487) already use it. That is the precedent the spec says it follows. A held instrument is re-read at the join, and the join's comment (lines 829-832) reads: \"A fault found at the join refuses that instrument alone ... the document it belongs to is already installed, so there is nothing left to reject.\" Joel's `recallState` is a definition naming `$taiknr.recallRunning` (`~/.pi/agent/pi-jefferson.json:194-197`). His `settings.json` lists `pi-jefferson` before `taiknr` (michael-orientation trap 1), so his instrument is checked only at the join. The scenario 'A second composed variable ... as a second composed variable is refused today' is wrong against today's code: `$notice` beside `$taiknr.state` is refused for that instrument alone.",
      "concrete_case": "Take a document defining `recall` with `format: \"$taiknr.recallRunning\"` and `active: \"$taiknr.archiving on\"`, where both fields are declared boolean. If pi-jefferson starts first, the definition is held. At the join it is refused alone: its rows render blank, one ledger warning appears, and the rest of the document renders. If taiknr starts first, the spec requires the whole document rejected and the default row. One document, two different results, depending only on `settings.json` order. The same split applies to `active` beside `$taiknr.pendingArchive`.",
      "recommendation": "Restate the refusal rule as the code's two channels. A refusal that needs no provider's answer stays on `own`: `path` with `active`, or `$model` with `active`, rejects the document. Any refusal that depends on a provider's field declarations goes on `channel`: that instrument alone, a warning naming it, and its rows render blank, for Jefferson's own instruments and definitions too. Rewrite 'Two flags in one instrument', 'A number field is no flag', 'A threshold's own key names another flag' and 'A second composed variable across the two states' to match. Add a scenario that runs one of them in both load orders and expects the same result."
    },
    {
      "id": "CC-02",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The check waits for the flag's field declarations' (body: 'no document MUST be refused for writing either key because a provider registered later'); michael-orientation.md §5 point 11",
      "finding": "The requirement promises that no document is refused because a provider registered later. One case contradicts that: an extension that registers more than once and declares the boolean field only in a later registration. §5 point 11 explicitly lets that case be refused at the join, and the spec neither states this nor tests it.",
      "rationale": "`registration.ts` `accept` (lines 93-112) stores variables only on an extension's first registration. It runs the extension's watches once and deletes them. `provider-fields.ts` `declare` merges fields across registrations. number-modifiers already pins 'A boolean field a later registration declares' as a supported sequence. Nothing reruns `settingsFor` on a second registration, so a refusal at the first join is final for the session.",
      "concrete_case": "Extension `ext` first registers the variable `working` with no fields, then registers again with `fields: { working: \"boolean\" }`. A document writes `active: \"busy\"` around `$ext.working`. At the first join, `working` is no flag, so the instrument is refused and renders blank with a warning. After the second registration, number modifiers treat `working` as a Boolean (number-modifiers D2), but the instrument stays refused until the next session. That breaks the requirement's 'no document MUST be refused because a provider registered later'.",
      "recommendation": "Narrow the requirement to the order between Jefferson's read and the provider's first registration, which is trap 1 and the case the scenarios test. Add a scenario: a boolean field declared only by a later registration of an extension that has already registered is refused at the join, on the instrument-alone channel with a warning, as §5.11 accepts. Re-running the join on every registration is the alternative. It is not recommended because it would change ADR 0019's one-shot join for every key."
    },
    {
      "id": "CC-03",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The check waits for the flag's field declarations'; 'The latest value the provider reported picks the format'",
      "finding": "The spec makes only the load-time check wait for the field declarations. It never requires the binding to name the same variable as the flag. The bind runs inside the same join, while the declarations are still missing. If the binding works out which variable is the flag from the live `isBoolean` when it binds, it can freeze \"no flag\" for good, and the instrument shows `format` in every state with no warning.",
      "rationale": "At the join, `configuration.ts:844-846` calls `bind(declaration)`. `instrumentBindings` memoises one bound instrument per name in `bound` and works out `barName`/`composedName` once, at bind (`instrument-binding.ts:340-350`). The join runs inside `registry.accept`, which `applyRegistration` calls before `fields.declare` (`registration-listener.ts:544-545`; trap 1 measured `isBoolean` false there). If the route for trap 1 fixes the check but not the order of those two calls, the bind still sees `declaredType` as undefined.",
      "concrete_case": "Suppose the design fixes trap 1 by handing `settingsFor` the incoming registration's fields, but leaves `registry.accept` before `fields.declare`. Then Joel's `recallState`, with `active: \"deciding\"` and `inactive: \"idle\"`, passes the check at the join. The binding's flag lookup still answers none, so the instrument always shows `$taiknr.recallRunning`'s own text and never the user's words, and no warning names it.",
      "recommendation": "Add an invariant to that requirement: the variable the check accepted as the flag is the one the binding reads, decided from the same declarations. Add a scenario: with pi-jefferson first in `settings.json`, after taiknr's first report the row renders `active`'s text, not the variable's. The mechanism, whether to reorder `declare` before `accept` or carry the check's answer into the binding, stays the design's."
    },
    {
      "id": "CC-04",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'Both keys are formats...' (scenario 'A bar in one state'); 'The flag picks one state per sample' (scenario 'A fill that comes and goes with the flag')",
      "finding": "Several per-instrument facts are fixed at bind from the top-level and threshold formats only. If they don't count the `active` and `inactive` formats, a bar drawn only in `active` draws without a reading, and the fallback `fills` answer is wrong.",
      "rationale": "`instrument-binding.ts:404-406` computes `readsBar` only from `topState.segments` and the threshold keys. `atSample` reads no number when `readsBar` is false (line 418). `render` passes `bar` only when `outcome.number !== undefined` (line 471). `containProvided.fills` falls back to `topLevelFills`, which comes from the top-level state alone. Trap 6 names the inspector, but these three readers aren't part of the inspector.",
      "concrete_case": "Take `format: \"$taiknr.recallRunning\"`, `active: \"$bar(taiknr.pct)\"`, and no thresholds written. `readsBar` is false, so while the flag is true the bar renders with no number. It draws empty instead of `pct`, against 'the bar draws where that format puts it'.",
      "recommendation": "Make the spec's 'every rule a format takes' explicit for these consumers. An instrument whose top-level format, `active`, `inactive`, or any of these inside a threshold, draws a bar reads its bar every sample. Add a scenario where only `active` draws `$bar(x)` and x reads 60, so the bar draws 60%. The design must list `readsBar`, `topLevelFills`, `namespaces`, `names`, `pending` and `providerNameFault` among the readers that take the new formats."
    },
    {
      "id": "CC-05",
      "severity": "major",
      "location": "specs/statusline/spec.md — 'The flag is the Boolean a provider's field declares' ('a Boolean some format of the instrument names')",
      "finding": "The spec never says whether \"names a flag\" counts a flag named only as `$bar(flag)` or `$timed(flag, n)`. That answer decides whether the keys are accepted and whether a second flag is counted.",
      "rationale": "`inspectFormats` collects `format.names` and treats `format.bar` separately (`format.ts:767-780`). number-modifiers pins 'A bar of a flag' as valid. The spinner consumer (2026-11-15) will put a visual in the text a flag picks. A `$timed(taiknr.recallRunning, 5)` piece is a plausible way to show a flag briefly.",
      "concrete_case": "`format: \"$bar(taiknr.recallRunning)\"` with `active: \"busy\"`. If a bar name counts, the instrument is accepted and picks `busy` while true. If it doesn't, the instrument is refused as naming no flag. Separately, `format: \"$taiknr.recallRunning\"` with `active: \"$bar(taiknr.otherFlag)\"`: whether that is two flags (refused) or one depends on the same unstated rule.",
      "recommendation": "Add one sentence and two scenarios fixing that a flag named anywhere a format names a variable counts: bare, with a form, inside `$timed(...)`, or inside `$bar(...)`. This matches the one-inspector rule in trap 6."
    },
    {
      "id": "CC-06",
      "severity": "minor",
      "location": "specs/statusline/spec.md — 'Inside a threshold the two keys layer as format does'; proposal.md Capabilities ('No existing requirement's behaviour changes')",
      "finding": "Because the deltas only add requirements, the living requirement 'A threshold sets the instrument's state at a percentage' keeps its unconditional scenario 'renders that threshold's format'. Once the top level writes `active`, that format renders only while the flag has no value. A reader of the archived spec meets two requirements that disagree unless they find the new one.",
      "rationale": "Living `openspec/specs/statusline/spec.md:2151-2167` says a reached threshold renders its format. Trap 3 forces the deltas to only add, so nothing can amend that text.",
      "concrete_case": "Top level `active: \"deciding\"`, a threshold at 90 writing `format: \"$bar(x)|error\"`, the flag true, and the bar at 95. The living requirement says the threshold's format renders. The added requirement says `deciding` renders.",
      "recommendation": "Have the added requirement name the living one it qualifies, for example 'where the top level writes active or inactive, a reached threshold's format renders only while the flag has no value'. Note in the proposal or Migration Plan that a later change should fold the two together once number-modifiers archives."
    },
    {
      "id": "CC-07",
      "severity": "minor",
      "location": "proposal.md 'A provided instrument takes the two keys by its opt-in'; specs 'A provided instrument takes the two keys by its opt-in'",
      "finding": "A provider that writes `active` or `inactive` in `options` against the widened contract type has its whole instrument refused by any Jefferson without this change. The spec and proposal don't name this version-skew failure for extension authors.",
      "rationale": "`adaptProvidedDeclaration` (`instrument-binding.ts:121-125`) refuses any option outside `OFFERED_OPTIONS` with `option-unimplemented`. Today the contract union is `\"formats\" | \"thresholds\" | \"fill\"` (`instrument-contract.ts:58`).",
      "concrete_case": "An extension built against the new types declares `options: [\"thresholds\", \"active\"]`. A user on the previous Jefferson release sees that instrument refused and its rows blank, including the thresholds that used to work.",
      "recommendation": "No behaviour change is needed, since breaks are cheap before 1.0. The docs pass should state it in `docs/extension-authors.md`: opting in to `active`/`inactive` needs a Jefferson that offers them, and an older one refuses the whole instrument."
    },
    {
      "id": "CC-08",
      "severity": "minor",
      "location": "specs/statusline/spec.md — 'A flag with no reported value is not false'",
      "finding": "`fields.clear()` runs on every new session and drops both the field declarations and their values. Until the provider registers again and reports, the flag has no value and the instrument renders `format`. With Joel's format, that means nothing at all. The spec covers the first report but not this reset.",
      "rationale": "`startup.ts:107-108` calls `registry.clearProvided()` and `fields.clear()` before the next session's `session_start`.",
      "concrete_case": "Recall is running (true), and the user starts a new session. Until taiknr's own `session_start` reports again, `recallState` renders blank rather than `deciding` or `idle`.",
      "recommendation": "Add one scenario stating that a new session starts with no value, so `format` renders until the provider's next report. That makes the blank interval deliberate and covered by a test, not a surprise."
    }
  ],
  "assumptions": [
    {
      "assumption": "Every flag is a provider's namespaced variable, because none of Jefferson's own variables is Boolean.",
      "status": "verified"
    },
    {
      "assumption": "Every check that depends on a provider's answer uses `channel`, which is \"instrument\" whenever a format names a namespace. The join can only refuse an instrument alone.",
      "status": "verified"
    },
    {
      "assumption": "An extension's watches fire once, on its first registration, and are deleted; later registrations rerun no join.",
      "status": "verified"
    },
    {
      "assumption": "`createProviderFields().report` asks for a repaint only when a value changes, and every footer render builds a new `Readings` object, so the per-sample cache keyed on object identity cannot serve a stale pick across renders.",
      "status": "verified"
    },
    {
      "assumption": "taiknr's `recallRunning` text is undefined before the first report, so a format naming only the flag blanks the whole instrument, label included.",
      "status": "verified"
    },
    {
      "assumption": "Joel's `recallState` is a document definition. Under his `settings.json` order it is held and checked at the join.",
      "status": "verified"
    },
    {
      "assumption": "pi runs `session_start` handlers in `settings.json` package order.",
      "status": "unverified"
    },
    {
      "assumption": "None of the 15 added requirement headers collides with a requirement in the living spec or in number-modifiers, so archiving the add-only deltas succeeds.",
      "status": "verified"
    }
  ],
  "owner_questions": [],
  "not_checked": [
    "The design is not drafted, so I reviewed no binding shape, refusal wording or fault kinds.",
    "I did not run tests or the `openspec validate` / `archive` commands.",
    "I did not check whether `resolveFormat` draws an empty bar or throws when a bar segment gets no `bar` option. CC-04's concrete case assumes it draws empty.",
    "I did not check the `/jefferson` table code (`variables-report.ts`) beyond what the research says.",
    "I did not read the `docs/` pages or ADRs beyond the research citations."
  ]
}