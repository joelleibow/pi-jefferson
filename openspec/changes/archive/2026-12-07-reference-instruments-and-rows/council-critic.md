{
  "mode": "council",
  "lens": "council-critic",
  "paraphrase_proposes": "",
  "paraphrase_existing": "",
  "recommendation": "Not ready yet: one blocking and eight major findings, five of which the specs must settle before the design starts. (1) The containment requirement asks for a fault and warning that `containProvided` does not produce. (2) The 'whose it is, or why it draws blank' rule has no answer for a refused provided instrument. (3) That rule's late-registration scenario contradicts the startup warning it is bound to. (4) The new columns draw provider and user strings with no rule at the trust edge. (5) Rows' source statement puts a 45-column path and a 75–110-column reason on one 72-column row. Also: the scenarios meant to prove the store is left alone cannot fail, and the Impact list leaves out `configuration.ts`, `instrument-binding.ts` and `registration.ts`. The architecture itself is sound and can be built as the proposal describes: one binding read through a draw path that forwards no expiry, a read model kept off `Cell`, and section machinery that takes `m` as one more entry.",
  "findings": [
    {
      "id": "CR-1",
      "severity": "blocking",
      "location": "specs/reference-overlay/spec.md, ADDED 'A provided instrument Rows draws is contained'; extensions/jefferson/components/instruments/instrument-binding.ts:380-397; extensions/jefferson/faults.ts:50-60",
      "finding": "The requirement says a throw through 'the boundary the footer's render goes through' records 'that instrument's own fault once', and its scenario says 'exactly one warning names the extension and the instrument'. That boundary, `containProvided`, records one fault per namespace the formats name: scope = the extension, kind `render-threw`, part `an instrument naming <ext>'s variables failed to render`. It never names the instrument and is never scoped to it.",
      "rationale": "The proposal's 'Not this change' rules out any change to a warning. So the spec demands a warning that names the instrument, while the boundary it requires, and the proposal's scope, guarantee a warning that does not. No implementation can satisfy both, so Derek's red/green would be forced to edit either a warning or the requirement.",
      "concrete_case": "taiknr registers `recallRunning`, whose format names `$taiknr.recall`, and the provider's getter throws. Rows draws it through `containProvided`. The ledger records `{scope: 'taiknr', kind: 'render-threw'}`, and the transcript reads 'pi-jefferson: an instrument naming taiknr's variables failed to render', with no instrument named. If a second taiknr instrument then throws, no second warning appears, because dedupe is by scope and kind. And an instrument whose formats name two extensions records two faults.",
      "recommendation": "Restate the requirement and its scenario in terms of the existing boundary. Rows' draw goes through `containProvided`; a throw records the fault that boundary already records (scope = the extension, the existing 'render-threw' sentence) and leaves that line with no value. Drop 'that instrument's own fault' and 'names … the instrument'. Also require that any new no-expiry draw method the binding gains (see CR-6) is wrapped by `containProvided` just as `render` is, so Rows cannot bypass the boundary."
    },
    {
      "id": "CR-2",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, ADDED 'An instrument in Rows says whose it is, or why it draws blank'; configuration.ts:742-744 (normalizeRow refused), :897-905 (join refusal); startup.ts:84-92",
      "finding": "The requirement takes the blank reason from 'the words the startup warning uses … read live by the rule that warning uses'. That rule only covers unknown names (`registry.instrument` is undefined) and pending namespaces (`!hasRegistration`). There is a third cause of a blank: a provided instrument refused under J1(b), at the read (`reading.refused`) or at the join. It never enters `unknownNames` or `pendingNamespaces`. Its reason goes only to the fault ledger, and the holder stays on the fallback.",
      "rationale": "R1's whole point is 'why you see that there'. For the one blank the user most needs explained, applying the warning rule live gives a false answer, not a missing one. Michael's trap 3 flags this ('Nothing else records it'), but no requirement or scenario covers it.",
      "concrete_case": "The file writes `instruments: {\"taiknr.recallRunning\": {\"active\": \"on\"}}` and no `$taiknr.*` variable in that format is a boolean flag. The settings are refused (`settings-active`) and row 1 draws `blank`. In Rows, `registry.instrument('taiknr.recallRunning')` is defined and `hasRegistration('taiknr')` is true, so the line says 'taiknr provides it' with an empty value and no reason. The refusal sentence was delivered once to the transcript and is gone.",
      "recommendation": "Add a scenario: a provided instrument whose settings were refused says so in the refusal's own sentence (the ledger part the read or the join already builds). Require the read model to keep each refusal's part per name, at both the read and the join (`configuration.ts:902-905`), because the ledger dedupes and forgets. The one shared rule then has three outcomes, not two."
    },
    {
      "id": "CR-3",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, 'An instrument in Rows says whose it is…', scenario 'An extension that registers later'; configuration.ts:746-765; startup.ts:84-92",
      "finding": "The scenario says a line for an instrument 'whose extension has not registered' says 'the extension has not registered until then'. Under the startup warning's rule, a row naming `taiknr.recallRunning` with no `instruments`-block entry is not held (`reading.waits` has no entry). It joins `unknownNames`, and the warning says `row 1: \"taiknr.recallRunning\" is not a known instrument`. The words 'names taiknr, which has not registered' apply only to held instruments: ones the block configures, or ones whose formats name an unregistered namespace.",
      "rationale": "The requirement binds Rows to the warning's words and rule, and its own scenario contradicts that for the ordinary case (a row placing a provider's instrument with no settings). Whichever way the design reads it, a test fails or Rows disagrees with the warning the user just saw.",
      "concrete_case": "Joel's file places `{\"instrument\": \"taiknr.recallRunning\"}` in row 2 and configures nothing for it, and taiknr loads late. The startup warning says it 'is not a known instrument'. The scenario says Rows must say taiknr 'has not registered'.",
      "recommendation": "Pick one rule and write the scenario to match it. The cheapest option, with no warning change: the scenario says the line reads 'is not a known instrument' until the extension registers it, then says whose it is. The alternative is to improve the shared rule so that an unknown dotted name whose namespace has not registered reads as pending. That changes the startup warning's text, which the proposal excludes, so it needs Michael's ruling."
    },
    {
      "id": "CR-4",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, ADDED 'Each Instruments tab is one table per source', 'The file's own tab…', 'Rows lists each footer row…', 'Rows states where the footer comes from, once'; registration-listener.ts:146-147; instrument-binding.ts:444; format.ts:244,252; configuration.ts:149-180; part 1 design D9",
      "finding": "The new columns draw strings that, until now, only reached the terminal after `collapse`: a provider's `defaultLabel` and `defaultFormat` (copied raw by `copyThrough` and collapsed only at parse or bind), a row's instrument spelling (any non-empty string), the file's definition keys (no name validation), user format text, and the rejection reason, which embeds values through `JSON.stringify`. That escapes C0 controls but not C1 ones such as U+009B. No requirement applies part 1's trust-edge rule (D9, 'A group and a meaning are drawn as plain, single-line text') to any of them.",
      "rationale": "Part 1 explicitly rejected 'drawing provider text unfiltered, on the grounds that a provider is trusted — the contract vets a type, not a string's contents'. The footer is safe only because `format.ts` and the binding collapse at parse and bind. Rows and Instruments read the raw source text the footer never draws.",
      "concrete_case": "A provider registers `{name: 'cost', defaultLabel: 'ctx\\u001b]52;c;ZXZpbA==\\u0007', defaultFormat: '$x'}`. The footer draws `ctx ]52;c;ZXZpbA== ` (collapsed at instrument-binding.ts:444). Instruments' label column draws the raw OSC 52 and overwrites the user's clipboard. Likewise a row entry `{\"instrument\": \"foo\\nbar\"}` is an unknown name, and Rows' line splits over two terminal rows, breaking the one-line-per-placement count and the height budget.",
      "recommendation": "Add one ADDED requirement, modelled on part 1's 'A group and a meaning are drawn as plain, single-line text'. Every string Instruments or Rows draws that came from a provider or the configuration file is collapsed and trimmed in the builder before the view sees it, with scenarios for a newline and for an OSC 52 sequence in a `defaultLabel` and in a row's spelling. Rows' copy text must also be decided: copy the name as written, or collapsed. R9 says 'as written'; the design should state which, and why a control character in a copied name is acceptable or not."
    },
    {
      "id": "CR-5",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, ADDED 'Rows states where the footer comes from, once' ('in the row the tab strip takes, and MUST clip it by columns'); part 1 design D3 (sentence row reserved on every tab)",
      "finding": "The rejected-file statement must hold the path, the reason and 'the default row is what shows', all in one row that clips by columns. Measured lengths (michael-orientation trap 8): Joel's agent path is 45 columns and rejection reasons run 75–110. The inner width is 72 at the 76-column minimum.",
      "rationale": "R1 ('with the reason if a document was rejected') is the reason Rows exists. With everything in one row, the reason is entirely clipped at laptop widths, which leaves R1 unmet in exactly the case it was written for. D3 already reserves a sentence row on every tab, so a second row costs no height.",
      "concrete_case": "`~/.pi/agent/pi-jefferson.json` is rejected with `row 1, instrument 1: has an unrecognised key \"width\"; an instrument in a row takes only \"instrument\" and \"align\"`. At inner width 72 the row reads `/Users/joelleibow/.pi/agent/pi-jefferson.json was rejected: row 1, in…`. The key that caused it, and the fact that the default row is showing, never appear.",
      "recommendation": "Let the statement use the tab-strip row and the reserved sentence row: the source and its outcome ('…was rejected; the default row shows') on the first, the reason on the second, both clipped by columns. Have the design pick the path's spelling (as the warning writes it, or under `~`) and state the render width at which a measured reason shows whole. Add a scenario at 76 columns where the outcome words show whole and only the reason clips."
    },
    {
      "id": "CR-6",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, MODIFIED 'The overlay leaves the store's readings alone' and its scenario 'Rows draws a timed piece'; session-data-store.ts:376-388; instrument-binding.ts:576; startup.ts:179-182",
      "finding": "(a) The new scenario cannot fail against the implementation it forbids. `store.expireAt` only collects the earliest instant, `rendered()` commits it, and a timed piece Rows draws is also drawn by the footer with the same instant. If Rows draws through `holder.current.render`, which forwards `expireAt`, the footer's piece still hides on its repaint, so the scenario passes. (b) The requirement text still says the content function is 'built over one sample and the registry', but Rows' builder now also holds the read model and its bound instruments. Part 1's guarantee that the store is left alone 'by construction' (D8: `expireAt` cannot be reached) is therefore gone. The builder can now reach `expireAt` through any holder's `render`.",
      "rationale": "A MUST whose only scenario passes either way is unproven. The guarantee moves from construction to discipline, so it needs a test that can fail.",
      "concrete_case": "An implementer has Rows call `placement.holder.current.render(sample, width, theme)`. Every scenario in the spec passes, yet trap 1's measurement (expireAt called with 6000) reproduces on every overlay frame, and an instant Rows collects after the footer's `rendered()` is carried into the next footer commit.",
      "recommendation": "Change the scenario to something observable that the forbidden path breaks: while Rows draws an instrument whose timed piece is showing, the store collects no hide instant from the overlay's frame (a harness spy on the `expireAt` slot sees only the footer's calls). Restate the input list as 'one sample, the registry and the read that installed the footer'. In the read model, expose only a narrowed draw-now seam that forwards no expiry (Michael's option (i)) and never the holder's `render`."
    },
    {
      "id": "CR-7",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, ADDED 'Rows shows what each placed instrument draws now' ('in the default foreground'); instrument-binding.ts:556-578 (render resolves with the theme and the given width); part 1 design D9, D10",
      "finding": "A bound instrument's `render(readings, width, theme)` returns theme-styled SGR text, and its result depends on `width` (a `$bar` fills it; a `fills` instrument takes the leftover). The spec requires the default foreground and clipping inside a column, but says nothing about the width passed in or how the styles are removed.",
      "rationale": "Every way to remove the styles has a concrete failure, and the choice belongs in the design, guarded by a scenario. Passing the output through D9's `collapse` turns every ESC into a space and leaves visible `[38;2;253;48;100m` fragments. Passing it through unstripped breaks the default-foreground rule, and needs SGR-aware clipping with a reset before the pad. A bar rendered at the column's width is not the bar the footer shows.",
      "concrete_case": "`context` with format `$bar(contextPercent) $contextPercent%` in a fill style. If Rows renders it at a value-column width of 14 and collapses it, the line reads ` [38;2;…m▓▓▓ [0m 41%`. Unstripped, it is a coloured bar 14 cells wide, while the footer draws 30.",
      "recommendation": "Have the design choose one plain-render path: render through a theme whose styling is the identity (no SGR is produced), or strip SGR with a named helper before the builder hands the text over. Collapse stays reserved for raw provider strings. State the width Rows renders at (the value column's planned width) and that a bar's length in Rows is therefore not the footer's. Add a scenario: an instrument with a coloured style shows in Rows with no escape bytes and no visible SGR fragments."
    },
    {
      "id": "CR-8",
      "severity": "major",
      "location": "proposal.md, Impact ('Changed'); michael-orientation.md traps 2, 12, 19; part 1 michael-council-rulings.md ruling 1 (precedent)",
      "finding": "The Impact list names the builder, 'the read model', the view and `startup.ts`. It leaves out the source files the proposal's own requirements force to change. `configuration.ts`: the `Configuration` result gains placements, definitions, the file's state, refusals, and the parse failure's state. `components/instruments/instrument-binding.ts`: a no-expiry draw, the format in force, and `containProvided` wrapping the new method. `registration.ts`: no API lists declarations by source. The tests are missing too: configuration, binding and registry tests, plus `tests/session-harness.ts` for the expiry spy.",
      "rationale": "Part 1's council ruled the same omission major (`adaptProvidedVariables` left out of Impact) because built as listed, a spec scenario cannot pass. Here 'An Instruments tab exists only for a source that provided instruments' cannot be built without a registry listing, and Rows' live value cannot be built without changes to the binding.",
      "concrete_case": "A planner builds the task list from Impact. No task adds a listing to `Registry` (registration.ts:34-68 has `instrument(name)` and `variableSets()` only), so taiknr's Instruments tab has no source, and the scenario 'An extension that provided an instrument' fails at the implementation gate.",
      "recommendation": "Add `configuration.ts`, `instrument-binding.ts` and `registration.ts` to 'Changed', each with the reason in one line, and add their test files. Keep 'which new files' as the design's call, as the proposal already does."
    },
    {
      "id": "CR-9",
      "severity": "major",
      "location": "specs/reference-overlay/spec.md, ADDED 'Rows shows what each placed instrument draws now' and 'An instrument past the tenth is listed and marked as not drawn'; configuration.ts:767-777",
      "finding": "Entries past the tenth are validated but never bound: no holder, no join, no bound instrument. Yet 'Rows shows…' says 'Each line in Rows MUST show what its placed instrument draws on the frame's sample', with no exception for those lines.",
      "rationale": "Read literally, the requirement forces the design either to bind past-tenth entries (a second bind path, and provider code running that the footer never runs, which can raise transcript faults for instruments nobody sees) or to fail the requirement.",
      "concrete_case": "Row 1 writes eleven entries and the eleventh is `taiknr.recallRunning`. No holder exists for it. If an implementation binds it so Rows can show 'what it draws now' and its provider getter throws, the user gets a 'failed to render' warning for an instrument the footer never draws.",
      "recommendation": "Add one clause and one scenario: a line marked as not drawn shows no value, and Rows calls no instrument for it. Its 'whose it is' is still answered by the shared rule over the registry."
    },
    {
      "id": "CR-10",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, MODIFIED 'A section is chosen by a letter key', scenario 'Opening on Variables'",
      "finding": "The carried scenario says 'the keys it offers include the one that closes the overlay and `v`'. The modified requirement text now says 'no section's letter MUST appear among' the key hints. Part 1 proved that scenario against the hints literal, which held `v variables`.",
      "rationale": "Within one requirement, a test author can assert `v` in the hints from the scenario, or its absence from the text. The pinned literal at tests/reference-view.test.ts:342 is the one that will be argued over.",
      "concrete_case": "Derek keeps part 1's assertion that the hints contain `v`, and it passes against the old literal and fails against the new one. Or he drops it, and the scenario's `v` has no test.",
      "recommendation": "Keep the scenario's title and reword its THEN: the closing key is among the hints, and `v variables` shows in the menu bar marked as the open section."
    },
    {
      "id": "CR-11",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, MODIFIED 'The highlighted line is marked as pi's select list marks its own'",
      "finding": "'The highlight MUST be held by the line itself, never by a name.' Lines are rebuilt every frame (no line cache), so 'the line itself' has to mean an identity key. Michael's open point 2 recommends that in Variables and Instruments the identity is the copy text, which is a name.",
      "rationale": "Read literally, the requirement forbids the recommended design for two of the three sections, or it is untestable.",
      "concrete_case": "The design keys a Variables line by `$model`, as part 1's D10 does, and a reviewer cites 'never by a name' as a violation.",
      "recommendation": "Write it as behaviour: the highlight is held by an identity unique within its tab, so two lines carrying one name are each reachable. Leave the identity's composition to the design."
    },
    {
      "id": "CR-12",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, ADDED Rows requirements; part 1 'The columns and their widths come from fixed facts' (Variables-scoped, unmodified)",
      "finding": "Instruments gets the fixed-facts width rule, but Rows does not. Two of Rows' four columns change while the overlay is open: the value every frame, and the whose/why text when a late registration arrives. Part 1's council made exactly this a ruling (CR-3, columns jumping with values).",
      "rationale": "Without the rule in the spec, a width plan sized from the drawn values passes every Rows scenario while its columns jump each frame.",
      "concrete_case": "`$tokenUsageInTurn` grows from `9k` to `12.4k`, and the format column narrows by three columns on the next frame. Or the why column shrinks from 'is not a known instrument' to 'taiknr provides it' when taiknr registers, and every other column shifts.",
      "recommendation": "Add one sentence to 'Rows lists each footer row…': which columns show, and their widths, depend only on the render width and fixed facts (the names as written, the formats, the set of possible whose/why texts). Give the name as the column that gives way last, with a scenario of a value changing length."
    },
    {
      "id": "CR-13",
      "severity": "minor",
      "location": "specs/reference-overlay/spec.md, 'Rows lists each footer row…' and 'Enter or c copies…' scenario 'Copying a line of Rows'; configuration.ts:687-693, 980-991",
      "finding": "When the default row shows (no file, unreadable, rejected, or no `rows`), Rows lists ten `blank` cells that no row wrote. 'The name the row wrote' and its copy text are then undefined. Separately, the unreadable case has no reason to state: the `JSON.parse` catch discards the message (configuration.ts:982), yet the requirement says 'name the file that could not be read or was rejected, with the reason'.",
      "rationale": "Both are edge cases the design will otherwise settle silently, and Derek cannot write a test that fails for them.",
      "concrete_case": "No file exists, and the user highlights the first of the ten default lines and presses `c`. The spec does not say whether `blank`, `jefferson.default.blank` or nothing reaches the clipboard. Separately, a file with a trailing comma cannot be parsed, and Rows has no reason to print.",
      "recommendation": "State that a default-row line copies the bare shipped name (`blank`), and that 'with the reason' applies to a rejection only. Alternatively, keep the parse error's message in the read model without changing the warning's text."
    },
    {
      "id": "CR-14",
      "severity": "minor",
      "location": "part 1 specs/reference-overlay 'The values update while the overlay is open' (unmodified); michael-orientation trap 16",
      "finding": "The unmodified requirement says 'every row MUST read that one sample'. That wording was written when 'row' meant a table line. In Rows, 'row' now means a footer row, and the user-facing vocabulary rule says drawn text never calls a table line a row.",
      "rationale": "Once Rows exists, the living spec's 'row' becomes ambiguous for exactly the section where the distinction matters.",
      "concrete_case": "A reviewer reads 'every row MUST read that one sample' as 'each footer row in Rows reads its own sample' and accepts one sample per heading.",
      "recommendation": "MODIFY it, carrying both scenarios, to say 'every line the overlay draws reads that one sample', and add Rows' value to what it covers."
    }
  ],
  "assumptions": [
    {
      "assumption": "`store.sample()` returns a fresh object per call (session-data-store.ts:366), so the footer and the overlay take different samples per frame. The binding's per-sample slot (instrument-binding.ts:515) recomputes for each caller, which costs work but is correct.",
      "status": "verified"
    },
    {
      "assumption": "A row naming a provider instrument with no `instruments`-block entry is never held, joins `unknownNames`, and is warned as 'is not a known instrument' (configuration.ts:746-765; startup.ts:84-92).",
      "status": "verified"
    },
    {
      "assumption": "`containProvided` scopes its fault to each extension the formats name, never to the instrument (instrument-binding.ts:380-397), and the ledger dedupes by scope and kind (faults.ts:53-56).",
      "status": "verified"
    },
    {
      "assumption": "Entries past the tenth get no holder and no join (configuration.ts:767-777).",
      "status": "verified"
    },
    {
      "assumption": "A provider's `defaultLabel` and `defaultFormat` are copied through raw and collapsed only when bound or parsed (registration-listener.ts:146-147; instrument-binding.ts:444; format.ts:244). Row spellings and definition keys go through no name validation (configuration.ts:149, 712-718).",
      "status": "verified"
    },
    {
      "assumption": "`JSON.stringify` in the rejection and warning texts escapes C0 controls but not C1 controls such as U+009B, so a rejection reason drawn raw in Rows can carry a C1 CSI.",
      "status": "unverified"
    },
    {
      "assumption": "The footer renders every bound cell on every frame, so any timed piece Rows draws from a holder also has its expiry forwarded by the footer. CR-6's 'harmless either way' reasoning depends on this, and I did not trace width-plan cases where a cell gets 0 columns.",
      "status": "unverified"
    }
  ],
  "owner_questions": [
    {
      "question": "For a placement naming an unregistered extension's instrument that no `instruments` entry configures, what does Rows say before the extension registers? (This is for Michael or the council, not Joel: it turns on 'no warning changes'.)",
      "options": [
        "'is not a known instrument', exactly as the startup warning says today; fix the scenario",
        "'names <ext>, which has not registered', by improving the shared rule, which changes the startup warning's text"
      ],
      "recommended_option": "'is not a known instrument', exactly as the startup warning says today; fix the scenario",
      "why": "The proposal rules out any change to a warning, and Rows must agree with the warning the user already saw (CR-3)."
    },
    {
      "question": "Where does Rows put a rejected file's reason?",
      "options": [
        "One row (the tab strip's), clipped by columns, as the spec now says",
        "Two rows: the source and its outcome on the tab strip's row, the reason on the reserved sentence row"
      ],
      "recommended_option": "Two rows: the source and its outcome on the tab strip's row, the reason on the reserved sentence row",
      "why": "With one row, a 75–110-column reason is fully clipped behind a 45-column path at laptop width, defeating R1's 'with the reason'. D3 already reserves the sentence row, so the second row costs no height (CR-5)."
    }
  ],
  "not_checked": [
    "Did not run `pnpm test`, `pnpm typecheck` or `openspec validate`; relied on Michael's Node 26 baseline.",
    "Did not read `components/reference/reference-view.ts` or `reference-content.ts`; the line-type and hints observations rest on part 1's design D8/D10 and Michael's traps 4, 5 and 9.",
    "Did not read the living `openspec/specs/` copies of statusline, instrument-registration or extension-source-layout; checked the MODIFIED blocks only against part 1's deltas (each carries part 1's scenarios).",
    "Did not trace whether `row-renderer.ts`'s width plan can give a cell 0 columns and skip its render, which would leave a Rows-drawn timed piece with no footer expiry.",
    "Did not inspect the taiknr or OpenRouter console repos; relied on Michael's note that both register `instruments: []`.",
    "Did not read the brain note `report-commands-as-overlays.md` or ADR 0026/0030 directly.",
    "Read part 1's `research-chidi.md` §7–8 only, not every section."
  ]
}