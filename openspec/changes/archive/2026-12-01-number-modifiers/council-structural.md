{
  "mode": "council",
  "lens": "council-structural",
  "paraphrase_proposes": "The change adds eleven number modifiers (group, compact, long compact, decimal, percent, currency, accounting, sign, round, duration, bytes) to the existing `|` chains, formatting the number a variable already carries and never its text. Jefferson classifies a chain's modifiers by kind and applies them in its own order (R6); a modifier with no number, a Boolean included, does nothing (R3/R4/R13). Output follows the machine's locale (LC_ALL then LANG, resolved once at startup) with a new top-level BCP 47 `locale` override, and a variable named for an extension-declared boolean field counts as a Boolean so no provider changes.",
  "paraphrase_existing": "Today a format substitutes a variable's text and may chain style, colour and string-mutation modifiers; the plain-text rule forbids formatting a number (ADR 0003), and a variable's optional `number` is read only by `$bar` and thresholds, never by the format. Nine Jefferson variables carry numbers; extensions declare text, forms and `number` per variable through a types-only contract, and modifier names live in one table read by parsing, validation and rendering. The document reader takes top-level `rows`, `instruments` and `rowGap`, ignores unknown keys, and rejects unknown modifier names at read time.",
  "recommendation": "The proposal's scope boundaries are well drawn and every binding ruling is traceable, but the statusline delta is structurally invalid as filed — fifteen brand-new requirements sit under `## MODIFIED Requirements` — and the delta carries three unsatisfiable-as-written tensions (the by-kind ordering clause vs its own scenario, compact's de-DE form vs the group requirement, duration's pinned strings vs the locale requirement) plus a requirement for a modifier the spec never names. Re-file the delta, settle those four (two need Joel's call, batched below), and extend the one-table guard before design starts; no provider-contract or module-boundary concerns beyond the items the proposal already defers to the design.",
  "findings": [
    {
      "id": "S1",
      "severity": "blocking",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:3-203 (and the whole file)",
      "finding": "The statusline delta files every requirement under `## MODIFIED Requirements`, but only three (An instrument's format is plain text and variables, A modifier follows a variable or literal text, The string modifiers are capitalize, upper and lower) modify requirements that exist in openspec/specs/statusline/spec.md (:552, :757, :823). The other fifteen — from `A number modifier formats the number a variable hands out` (:203) through `A number modifier changes the value's text alone` (:661) — are new requirements that match nothing in the current spec. The sibling instrument-registration delta in this same change correctly uses `## ADDED Requirements`.",
      "rationale": "OpenSpec delta semantics distinguish ADDED from MODIFIED precisely so tooling and readers can apply a change: a MODIFIED requirement must correspond to an existing requirement header. Misfiling fifteen requirements breaks validation of the change and would corrupt any later apply, and it is the structural lens's core check on delta completeness.",
      "concrete_case": "`openspec validate` on this change looks for `### Requirement: group writes the locale's group separators` in openspec/specs/statusline/spec.md, finds no counterpart, and reports a failed MODIFIED delta; a reader diffing the delta against the current spec cannot tell which behaviour is new.",
      "recommendation": "Split the delta: keep the three genuine modifications under MODIFIED, and move the fifteen new requirements under `## ADDED Requirements`, preserving their cross-references (e.g. the string-modifier requirement's pointer to `A number modifier formats the number a variable hands out`)."
    },
    {
      "id": "S2",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:276-306 (`A chain applies its modifiers by kind, not as written`)",
      "finding": "The requirement is internally contradictory. It enumerates exactly four kinds — style, colour, text mutation and number formatting — and says `within one kind the order written MUST decide`, yet its first scenario requires `$contextPercent|percent|sign` and `$contextPercent|sign|percent` to render identically (`+43.2%`). percent and sign are both number modifiers, i.e. one kind, so written order must decide — and the scenario pins equality. Deeper: number modifiers can never compose sequentially (R1 — they format the number and never parse text), so they must merge into one formatting operation, making written order vacuous for the number kind.",
      "rationale": "A requirement no implementation can satisfy as written is the worst kind of spec debt: the design will either silently ignore the `within one kind` clause for numbers or be forced into sequential text-based composition that R1 forbids. The four-kind enumeration also forecloses the finer classification the orientation says the design needs for contradiction handling (style, notation, digit count, sign display, grouping).",
      "concrete_case": "A user writes `$contextPercent|sign|percent` and `$contextPercent|percent|sign`: the scenario demands both render `+43.2%`; the clause demands written order decide within the single number kind; an implementer reading the requirement literally would try to apply `sign` to the text `43.2%`, which R1 forbids parsing back.",
      "recommendation": "State in the requirement that number modifiers merge into one formatting operation (written order is never observable among them), scope `the order written decides` to text mutations (upper|lower) and styles, and leave the sub-classification of number modifiers explicitly to the design rather than enumerating kinds in spec text."
    },
    {
      "id": "S3",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:308-358 (`group` requirement vs `compact` requirement, de-DE scenarios)",
      "finding": "The group requirement says `Without it a number MUST carry none: no other modifier MAY add one of its own`, but compact's own de-DE scenario renders `117.986` — German's thousands-grouped form, which Chidi measured as the platform's short compact output for a locale that abbreviates no thousands — while its rationale claims `no separator is written`. `|compact` without `|group` therefore produces a grouped number on a German machine, and the compact scenario is self-incoherent (the rendered string contains the very separators the rationale denies).",
      "rationale": "Two normative requirements and a scenario cannot all hold; the design cannot satisfy both without layering a Jefferson rule over the platform's output, which R10 and the 2026-11-06 ruling both resist. Left unsettled, the design picks a side silently and one requirement ships unimplementable.",
      "concrete_case": "On a de-DE machine (`LANG=de_DE.UTF-8`), `$totalTokens|compact` for 117986: the compact scenario requires `117.986`; the group requirement forbids any separator without `|group`; both cannot pass the same test.",
      "recommendation": "Decide which rule wins (owner question 1 below) and carve the exception explicitly: either compact writes the platform's form including whatever grouping it carries (amend the group requirement to forbid only separators of Jefferson's own), or compact suppresses grouping (amend the de-DE scenario to `117986` and drop the false rationale)."
    },
    {
      "id": "S4",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:538-557 (`duration`) vs :603-623 (`Number modifiers follow the machine's locale`)",
      "finding": "duration's requirement pins locale-unqualified strings (`66 MUST render 1m 6s`, `3725` `1h 2m 5s`, `45` `45s`) — en-US narrow forms, per Chidi — while the locale requirement says `Every number modifier MUST use the machine's locale`. Every other modifier has a de-DE scenario; duration has none, and Chidi measured de-DE narrow duration as `1 Min., 6 Sek.`, not `1m 6s`. The proposal also defers duration's mechanism to the design, and `Intl.DurationFormat` is absent on Node 22 (pi's floor), so a locale-driven form cannot come from the platform.",
      "rationale": "The spec pins an observable that contradicts a cross-cutting requirement on most of the world's machines, and defers to the design a decision the spec has already half-made. This is exactly the unmeasurable boundary that invites drift: two implementers ship different duration behaviour and both claim conformance.",
      "concrete_case": "A de-DE user writes `|duration` on a 66-second reading: following the locale requirement yields `1 Min., 6 Sek.` (violating the pinned `1m 6s`); keeping the pinned string violates `Every number modifier MUST use the machine's locale` as plainly read.",
      "recommendation": "Take the exemption to Joel (owner question 2): either the spec states that duration writes one compact h/m/s form in every locale (exempting it from R5, with the package/own-rule question judged against the 2026-11-06 ruling), or duration gains de-DE scenarios and its form is deferred wholesale — not half-pinned — to the design."
    },
    {
      "id": "S5",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/proposal.md (`Deliberately not in this change`) and specs/statusline/spec.md:299-306, 473-476",
      "finding": "The combination boundary is unspecified while the delta already pins two combinations (`percent|sign` → `+43.2%`; `currency|accounting` → `($0.10)`). The proposal defers `a contradiction between two number modifiers on one piece` to the design, but nothing in the spec says whether `$cost|compact|accounting`, `$contextPercent|percent|currency`, `$totalTokens|bytes|compact` or `$cost|round|decimal` is refused at load, silently degraded, or merged. The orientation records concrete wrong results for the unpinned conflicts: currency+compact+accounting on -117986 gives `-$118K` (accounting silently lost), and bytes+compact double-scales to `118K kB`.",
      "rationale": "Pinning two chosen combinations while leaving the conflict rule unstated is a scope boundary the design cannot measure itself against: any handling of the remaining pairs is conformant, and the recorded failure modes are silent wrong output, the class R3's `ignore` was never meant to cover.",
      "concrete_case": "A user writes `$cost|currency|compact|accounting` on -117986 and, on the platform as measured, sees `-$118K` — the accounting promise of R12 silently gone — and no requirement says whether that document should have been rejected.",
      "recommendation": "Add one requirement that names the rule (the orientation's lean, with the unknown-modifier and second-bar refusals as precedent: a contradictory pair rejects the document when it is read) and enumerate the conflicting classes; or remove the two pinned combination scenarios and defer every combination output explicitly to the design. Owner question 3 below."
    },
    {
      "id": "S6",
      "severity": "major",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:585-601 (`Long compact writes the platform's long notation`)",
      "finding": "The delta contains a requirement for a modifier it never names: the requirement text says `The platform's long compact notation MUST be one of the number modifiers` and the scenarios say `the long-compact modifier is written`, while the proposal records that `the design picks its spelling`. No user, test, task, or doc can reference the trigger; the one-table guard and the unknown-modifier refusal cannot include it; and validation of the requirement is impossible until the design exists.",
      "rationale": "A spec requirement whose subject term is undefined is an unmeasurable goal: the readiness gate cannot write the test, docs/formats.md cannot list the name, and drift between the design's chosen name and the spec's intent is undetectable. Naming is not a mechanism detail — it is the requirement's trigger.",
      "concrete_case": "A user reads docs/formats.md after this change ships and finds no way to write long compact; a test author cannot write `$totalTokens|<what>` for the `118 thousand` scenario; `openspec validate --strict` sees a requirement whose behaviour cannot be exercised by any named input.",
      "recommendation": "Name the modifier in the spec now (any spelling the design will confirm, e.g. a `longCompact`-style name), or hold the requirement out of the delta until the design names it and record the deferral as an explicit open item in the proposal, so the gate can check it."
    },
    {
      "id": "S7",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:148-155 (`A name carried in two places` scenario)",
      "finding": "The one-table guard was not extended to the change's own surface: the modified scenario still reads `the style and string modifier names that parsing, validation and rendering read come from one table`, though the proposal's whole structural claim is that eleven number-modifier names join that table (`format.ts`'s MODIFIERS, ahead of theme colours in the lookup order).",
      "rationale": "That scenario is the spec's only source-level enforcement of the single-home invariant for modifier names. Left as is, a design that puts number names in a second table beside the formatter violates nothing the spec inspects, and parse-time validation and the form → Jefferson-names → colour lookup can diverge from rendering.",
      "concrete_case": "A design adds `NUMBER_MODIFIERS` in the new number-formatting source file; `format.ts` reads it for rendering but validation resolves `|compact` against the old table, so on a custom theme with a foreground colour named `compact` the name resolves as a colour at load and as a modifier at render.",
      "recommendation": "Extend the scenario to `the style, string and number modifier names ... come from one table`, matching the proposal's `join the one modifier table`."
    },
    {
      "id": "S8",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:559-580 (`bytes`) and :360-378 (`A number shows at most two of its decimals`)",
      "finding": "bytes' fraction rule is pinned only by example. The cross-cutting rule says a number modifier shows at most two decimals, but every bytes scenario shows one (`1.2 MB`, `1.3 kB`, `1,3 kB`), and the bytes requirement text states no precision of its own. For an input between the examples the two candidate rules give different answers and neither is normative.",
      "rationale": "R11 was a contested default; leaving bytes' precision to inference from two examples is an unmeasurable rule that two implementers resolve differently — `1.2 kB` (one decimal) vs `1.34 kB` (pretty-bytes' three significant digits) vs `1.23 kB` (the two-decimal cap).",
      "concrete_case": "A variable's number is 1234 bytes: one decimal gives `1.2 kB`, the at-most-two cap gives `1.23 kB`; the spec's requirements support both and its scenarios answer neither.",
      "recommendation": "State the rule in the bytes requirement (e.g. one decimal after scaling, trailing zero dropped), so the cross-cutting cap and the scenarios agree by derivation rather than by luck."
    },
    {
      "id": "S9",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:5-11 vs openspec/specs/statusline/spec.md:555-558",
      "finding": "The rewrite of `An instrument's format is plain text and variables` silently drops a normative clause: the original requires that a bare unknown `$name` `MUST reject the document, naming the instrument and the name`; the delta's text ends at `MUST reject the document` while its own scenario still demands the warning name the instrument and the variable.",
      "rationale": "A MODIFIED requirement should change only what the change intends; an accidental clause loss makes the requirement text weaker than its scenario and weaker than the shipped behaviour, and the next editor may treat the scenario as over-specified.",
      "concrete_case": "A future change cites the requirement text to argue that an unknown-variable warning need not name the offender, while the scenario (and today's behaviour) still requires it — the document's two halves disagree.",
      "recommendation": "Restore `naming the instrument and the name` in the delta's requirement text, or note the removal as deliberate with a reason."
    },
    {
      "id": "S10",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/proposal.md (`Why`, first paragraph)",
      "finding": "The proposal's motivation misstates the existing system: `A user holding $taiknr.contextTokens at 117986 can read 118k — the provider's own text`. taiknr's `contextTokens` text is `String(value)` (jefferson-instruments-declaration.ts:51, :81), so it renders `117986`; `118k` is Jefferson's own `compactCount` default, not the provider's text.",
      "rationale": "The structural lens checks calibrated claims about existing behaviour; the Why grounds the change in a wrong attribution even though the gap it argues (no way to ask for `117,986` or `118K`) is real and the rest of the artifact states it correctly.",
      "concrete_case": "A reader checks `$taiknr.contextTokens` on a 117986-token session and sees `117986`, not the `118k` the proposal says the provider writes.",
      "recommendation": "Correct the sentence to `117986 — the provider's own text` or cite Jefferson's own `$contextTokens` as the variable whose text reads `118k`."
    },
    {
      "id": "S11",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/instrument-registration/spec.md (`The bar keeps its number` scenario) vs specs/statusline/spec.md (`A bar of a flag` scenario)",
      "finding": "The bar-of-a-Boolean behaviour is stated twice as normative scenario text in two capability deltas: instrument-registration's `The bar keeps its number` and statusline's `A Boolean is not a number` → `A bar of a flag`. The statusline requirement is otherwise correctly the single home for the user-visible rule and already cross-references the registration requirement for the mechanism.",
      "rationale": "One home per fact: if a later change alters the bar's reading of a Boolean, two deltas must be found and edited in step; a cross-reference would survive the edit.",
      "concrete_case": "A later ruling lets a Boolean's number feed thresholds as well; an editor updating the statusline scenario misses the restated registration scenario, and the two specs then disagree on what a bar of a flag draws.",
      "recommendation": "Keep the scenario in the capability that owns the bar (statusline) and have the registration scenario point to it, or vice versa — one states, the other references."
    },
    {
      "id": "S12",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:419-422 (`A locale's own per-cent pattern` scenario)",
      "finding": "The percent de-DE scenario pins an exact string `43,2 %` with a typed space, but Chidi recorded the German percent space as `probably U+00A0` (unverified code point) and the orientation's trap 9 requires tests to assert code points, not typed spaces. The same hazard applies to the `1 Mio.` and `0,42 $` scenarios.",
      "rationale": "A test written from this scenario with an ordinary space fails against ICU's actual output; the spec is the place the code-point caveat belongs, since it is what test authors read.",
      "concrete_case": "A test asserts `'43,2 %'` with U+0020; ICU 78 emits `43,2 %` with U+00A0 and the test fails on every machine.",
      "recommendation": "Write the THEN as `the space that locale writes` or measure and pin the code point (U+00A0) before the readiness gate writes the test."
    },
    {
      "id": "S13",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/specs/statusline/spec.md:603-610 (`Number modifiers follow the machine's locale`)",
      "finding": "The requirement embeds design mechanism in spec text: `resolved once when the extension starts and handed in as a value` and `The format language MUST read no environment variable` are placement decisions, not observable behaviour — though `resolved once at startup` itself has a user-visible consequence (a mid-session locale change never applies) worth pinning.",
      "rationale": "The feature-spec standard reserves field names, data shapes and mechanism for the design; a spec that mandates the wiring shape constrains the design without a behavioural reason and ages badly if the wiring changes.",
      "concrete_case": "The design hands the locale through an already-passed render context instead of a startup-injected value; the observable behaviour (one resolution per process) is identical but the requirement's `handed in as a value` is violated on paper.",
      "recommendation": "Keep the observable pin (the locale is resolved once at startup and a mid-session environment change has no effect) and move the injection phrasing to the design."
    },
    {
      "id": "S14",
      "severity": "minor",
      "location": "openspec/changes/number-modifiers/proposal.md (Impact → Docs)",
      "finding": "The R13 Boolean mechanism binds extension authors but the docs impact does not name it: the proposal lists docs/extension-authors.md for `what a variable's number is for`, while the fact an extension author must actually learn is that a variable whose name matches a declared boolean field loses its number to number modifiers while keeping it for the bar — with no load-time signal and no way to opt out.",
      "rationale": "The rule is keyed on string equality between two declaration surfaces (field name and variable name), the most brittle coupling in the change; without a doc obligation the drift path is silent: a provider renames a boolean field or coincidentally names a count variable after a boolean field and its number-modifier behaviour changes with no warning.",
      "concrete_case": "A provider declares boolean field `archiving` and later adds a count variable also named `archiving` (how many items are archiving): `$archiving|group` renders the flag's text instead of the count, silently, because the name matches a boolean field.",
      "recommendation": "Add the Boolean name-match rule explicitly to the docs/extension-authors.md item in the Impact list, and consider a load-time fault or doc note for a number resolver on a variable named for a boolean field."
    }
  ],
  "assumptions": [
    {
      "assumption": "de-DE short compact renders 117986 as `117.986` — grouped, no thousands abbreviation",
      "status": "verified"
    },
    {
      "assumption": "`Intl.DurationFormat` is undefined on Node 22.22.0 (pi's runtime floor)",
      "status": "verified"
    },
    {
      "assumption": "pi 1.4.0 declares `node >=22.19.0` and CI pins Node 26 only",
      "status": "unverified"
    },
    {
      "assumption": "taiknr's `contextTokens` text is `String(value)` (`117986`), and `recallRunning` hands text `deciding`/`idle` with number 1/0 over a boolean-declared field",
      "status": "verified"
    },
    {
      "assumption": "The statusline main spec contains no locale or number-modifier requirements today, so all fifteen non-matching delta requirements are new",
      "status": "verified"
    },
    {
      "assumption": "Jefferson's style and string modifier names live in one table in format.ts, read by parsing, validation and rendering",
      "status": "verified"
    },
    {
      "assumption": "None of the 49 theme foreground names collides with the eleven new modifier names",
      "status": "unverified"
    },
    {
      "assumption": "The de-DE percent space is U+00A0 rather than a typed space",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "When `|compact` renders in a locale whose short form does not abbreviate thousands (de-DE: 117986 → `117.986`), does the platform's grouped form win, or does only `|group` ever write a separator?",
      "options": [
        "The platform's form wins: `|compact` may carry the locale's own separators, and the group requirement is amended to forbid only separators of Jefferson's own",
        "Only `|group` groups: `|compact` suppresses grouping and renders `117986` on de-DE, layering a `useGrouping:false` option over the platform's form"
      ],
      "recommended_option": "The platform's form wins: `|compact` may carry the locale's own separators, and the group requirement is amended to forbid only separators of Jefferson's own",
      "why": "R10 binds compact to the platform's locale-driven form, the 2026-11-06 ruling prefers the platform's (or de facto library's) output over Jefferson's own, and a suppression rule is a Jefferson overlay that must be rechecked on every ICU/Node upgrade."
    },
    {
      "question": "Does `duration` follow the machine's locale like every other number modifier (R5), or does it write one compact h/m/s form in every locale?",
      "options": [
        "Exempt duration from R5: it writes `1h 2m 5s` in every locale, from the de facto package or Jefferson's own rule, and the spec says so",
        "Follow the locale: the requirement gains de-DE scenarios and needs `Intl.DurationFormat` (absent on pi's Node 22 floor) or a localizing package",
        "Drop `duration` from this change until the Node floor rises"
      ],
      "recommended_option": "Exempt duration from R5: it writes `1h 2m 5s` in every locale, from the de facto package or Jefferson's own rule, and the spec says so",
      "why": "The delta already pins locale-unqualified strings, `Intl.DurationFormat` is absent on Node 22.22 so a locale-driven form cannot come from the platform at pi's floor, and the de facto packages (pretty-ms and kin) write a locale-independent compact form anyway — so the exemption is the only option that keeps the spec testable and the floor intact."
    },
    {
      "question": "What happens when a format writes two number modifiers that conflict (`|percent|currency`, `|bytes|compact`, `|currency|compact|accounting`, `|round|decimal`)?",
      "options": [
        "The document is rejected when it is read, the way an unknown modifier is, and one requirement names the conflicting classes",
        "Every pair is given a defined merged output in the spec",
        "The design decides per pair, and the two pinned combination scenarios (percent+sign, currency+accounting) are removed from the delta until then"
      ],
      "recommended_option": "The document is rejected when it is read, the way an unknown modifier is, and one requirement names the conflicting classes",
      "why": "Load-time refusal is decidable without knowing the number, matches the unknown-modifier and second-bar precedents, and the orientation records concrete silent-wrong outputs for the conflicts (accounting lost under compact: `-$118K`; bytes double-scaled: `118K kB`) — the failure class R3's `ignore` was never meant to cover."
    }
  ],
  "not_checked": [
    "No Node/Intl measurements were re-run; en-US and de-DE outputs are taken from research-chidi.md and michael-orientation.md as recorded.",
    "pi's package.json engines floor and CI's Node pin (ci.yml) were not opened; the Node 22/26 claims rest on the orientation.",
    "docs/ (formats.md, configuration.md, instruments.md, extension-authors.md), the ADR bodies and README.md were not read; their current text is taken from the proposal's Impact list and the research reports.",
    "The theme's 49 foreground names were not enumerated for collisions with the eleven new modifier names.",
    "openspec validation tooling was not executed; the ADDED/MODIFIED misfiling is concluded by comparing the delta's headers and requirement titles against the current spec's requirement list.",
    "Jefferson source files (format.ts, configuration.ts, bar.ts, tests) were not opened; structural claims about them rest on research-eleanor.md's line references.",
    "taiknr was inspected only at src/infra/adapters/jefferson-instruments-declaration.ts; its design document (§3.9) and other sources were not read.",
    "Behaviour under pi launched from a GUI (LANG unset) and ICU differences beyond en-US/de-DE were not examined, matching the gaps the orientation already records."
  ]
}