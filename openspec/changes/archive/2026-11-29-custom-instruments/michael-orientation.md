# Orientation: custom-instruments

This is Michael's orientation pass. It is a consult: it approves nothing, and every gate still runs.

**Baseline, measured on `custom-instruments` at `76fb548`.** `pnpm typecheck` is clean, and `pnpm test` passes 648 of 648. The only untracked files are the two research reports.

**How the research holds up.** Chidi's report is sound for prior art and the pi API. Eleanor's is a map, not evidence: it line-checks neither the grammar nor the corpus, and it never read taiknr. Every line cited below is my own read or measurement. The council should not cite Eleanor's report for line numbers.

---

## 1. The decisions that bind this change

### Joel's rulings for this change (`owner-rulings.md`)

Where I read a ruling, the reading is marked. Three lines in that file are the recorder's glosses, not quotes, and I flag them where they carry weight.

- **R1. The goal and the model, 2026-11-30.**
  - Jefferson provides three things: data (variables about the session), footer rows, and instruments composed from that data.
  - A custom instrument is *"defined in the config"*, *"doesn't collide with any others"* and *"uses data from anywhere."*
  - The card's acceptance example, from 2026-11-07, is an instrument named `llm` with the format `$model via|dim $provider 🤔 $thinking|capitalize`.
- **R2. Variables are namespaced by who provides them,** *"exactly the same way we did the instruments that taiknr is providing."*
  - `$name` is Jefferson's own variable and `$ext.name` is a provider's. That bold line is a gloss, and it is consistent with the quotes.
  - There is one level of namespace and no `pi` namespace.
  - Simplest for users first, providers second.
- **R3. Everything after the name stays.** Modifiers, forms and theme colours chain after any variable, a namespaced one included (`$taiknr.tokensWithheld|warning`).
- **R4. A dot joins the name only when a letter or digit follows it.** So `on $model.` is the variable then a full stop, and `$model\.x` is the variable then the text `.x`.
- **R5. Jefferson's shared names.**
  - The table's nine renames:
    - `$level` becomes `$thinking`.
    - `$tokens`, `$window` and `$percent` become `$contextTokens`, `$contextWindow` and `$contextPercent`.
    - `$input`, `$output`, `$cacheRead` and `$cacheWrite` become `$inputTokens`, `$outputTokens`, `$cacheReadTokens` and `$cacheWriteTokens`.
    - `$name` becomes `$sessionName`.
  - The rest are unchanged, which gives 17 shared names in all.
  - A notice kind's values stay local to the kind's formats: `$tokens`, `$cost`, `$idle` and `$blocks`.
  - `$bar` is a visual, not data.
- **R6. A clean break.** *"No one is using this and we're pre 1.0.0. Breaking changes allowed."* The question asked was about the old variable names. Whether it reaches the provider contract is in Q1.
- **R7. `$bar(x)`.**
  - `$bar(x)` names what the bar draws.
  - The argument is a percentage. *"Required … Yes"* was refined in the same session:
    - A value that isn't a number draws 0.
    - A variable that is never a number draws an empty bar (`$bar(model)`, *"That's an empty bar"*).
    - Out-of-range values clamp (*"yeah"*).
  - The bar's thresholds "compare against the number the bar draws". That is an unquoted gloss; see Q2.
  - A name that does not exist rejects like any other unknown variable. Also a gloss, and it restates the standing rule.
- **R8. The shipped instruments stay, built like custom ones.** *"Yes. I think that's the right decision."*

### Inherited rulings that bind

- **J1(b), 2026-11-15** (`archive/2026-11-16-extensions-provide-instruments/owner-rulings.md:31-36`).
  - A fault in a provided instrument's settings refuses that instrument alone.
  - Jefferson's own instruments keep the whole-document rejection.
- **Unused settings, 2026-11-16** (same file, `:57`; ADR 0019). Joel chose *"Silent (Recommended)"*: a block entry whose instrument never registers draws no warning. A row naming an unregistered instrument still warns after startup.
- **Providers get what Jefferson's instruments get, 2026-11-16** (same file, `:90-94`). `shownUntil` for providers is an explicit follow-up, out of this change.
- **The contract is types-only, 2026-11-15** (same file, `:38-42`; `instrument-contract.ts:1-10`).
- **Variables are never coupled, 2026-11-16** (same file, `:96`; ADR 0020).
- **The bar-thresholds rulings, 2026-11-25** (`openspec/changes/bar-thresholds/owner-rulings.md`):
  - the 70 and 90 defaults;
  - a written list replaces the defaults;
  - `>=`;
  - at most four thresholds, a warning past four;
  - integer `activeAt` from 0 to 100;
  - thresholds are independent of each other;
  - layering key by key;
  - unknown is always 0;
  - a provider opts in with `options: ["thresholds", "fill"]` (*"That's exactly it"*);
  - *"only those that include a bar by default. If someone sticks a bar into an instrument besides any that are context-specific then it is just the default bar."* That last ruling is in tension with R7 and R8; see Q2.
- **Colour and name order, 2026-11-24** (ADR 0021). After a variable, `|name` is read as a form first, then Jefferson's own names, then a theme foreground.
- **User-facing docs, 2026-11-15** (`archive/.../owner-rulings.md`, after J1). Docs get a complete editorial pass by the documenter seat on `anthropic/claude-opus-5-5` with high thinking, using the what-the-fork, my-voice and clear-prose skills.
- **Standing principles.**
  - *"A user shouldn't have to configure any more than truly necessary"* (2026-11-07).
  - *"Don't invent what we don't have to"* (2026-11-03).
  - Documentation never blocks a feature.

### Approved design that binds: bar-thresholds (PR #26, approved, not merged)

- **DEC-6.** The state is chosen once per instrument per sample, and every placement reads it.
- **DEC-7.** `fills` is answered per sample.
- **DEC-9.** The state choice sits inside the provider boundary.
- **DEC-10.** Blanking is judged against the state in force.
- **DEC-5.** Layering is one level deep.
- **DEC-13.** Opt-ins are declaration-driven, and no code names `context`.

This change moves only where the state's reading comes from, today `declaration.bar` (`instrument-binding.ts:393-408`). It must keep the rest.

### Standing records this change leans on or revises

- **ADR 0010.** Forms hang off the instrument. They move to the variable, so the ADR is superseded or amended.
- **ADR 0012.** The composed set is on the instrument. It moves to `$notice`'s variable. The rule that the two variable sets do not mix stays.
- **ADR 0019.** Its clause "a name in Jefferson's namespace alike" is revised by S5.
- **ADR 0020.** Its `$bar` wording changes.
- **ADR 0022.** The source of the reading and the negative case change (S4).
- **Living specs.** The `statusline` spec's per-instrument requirements name instrument-local variables (`spec.md:107`, `:317`, `:371-387`, `:552-554`), and so do the provided-options requirements (`:1831-1870`).
  - `instrument-registration`'s requirement "A provider's resolver reads only its own declared fields" (`spec.md:163`) stays true and must stay true.

---

## 2. What the change must not touch or foreclose

- **bar-thresholds as approved.** The decisions above, the defaults reaching every bar (ADR 0022), the four-item cap and the `activeAt` rules all stay.
  - This branch rebases after PR #26 merges, and it must absorb anything Joel's live check of #26 changes.
- **The published contract's home and shape.** `exports["./instruments"]` points at `instrument-contract.ts`, the file holds types only, and CI packs it.
- **The two notice variable sets (ADR 0012).** A kind format names only kind values, and a cell format names `$notice`.
- **The language's other rules:** the `|name` order and colour precedence (ADR 0021), backslash escapes (ADR 0014), the label gap (ADR 0006), and the injected clock with no polling (ADR 0011).
- **A provider's code reads only its own fields** (`instrument-registration` `spec.md:163`; `data/provider-fields.ts`).
- **The neighbouring spinner card** ("Show pi's spinner while a provider reports work", `$working|spinner`).
  - The variable model must carry a boolean as well as a number.
  - `|name` after a namespaced variable must stay open.
  - The timer is that card's, not this one's.
- **The provider `shownUntil` follow-up** (2026-11-16). Don't build it, and don't close it off.
- **Unchanged shapes:** rows as `{instrument, align}`, `rowGap`, `blank` as the fallback, and the import direction in `ARCHITECTURE.md`.

---

## 3. The traps, measured where I could

- **T1. Joel's own settings file rejects whole on first start.**
  - `~/.pi/agent/pi-jefferson.json` uses `$level` in `thinking`, `$tokens/$window` in `context`, and a bare `$bar` with four thresholds.
  - Every one of those is unknown after R5 and R7, so the whole file is refused and the default placeholder row renders.
- **T2. taiknr's whole registration is refused, and Joel places three of its rows.**
  - Joel's `~/.pi/agent/settings.json` loads `../../Projects/taiknr` and `../../Projects/pi-jefferson` from their checkouts, and his rows place `taiknr.archive`, `taiknr.savings` and `taiknr.recall`.
  - taiknr's `context` default format names a bare `$bar` and carries a `bar` member, and all four of its instruments carry per-instrument `variables` (`taiknr/src/infra/adapters/jefferson-instruments-declaration.ts`).
  - The vet refuses a whole registration at its first fault (`registration-listener.ts:131`). Under any contract that lifts variables or needs `$bar(x)`, all three of Joel's taiknr rows render placeholders.
- **T3. taiknr's fields are not its variables, so fields cannot be the shared names.**
  - The field `deciding` is a boolean, while the variable `$deciding` renders `idle` or `deciding N`.
  - `$approx` has no field at all.
  - The dollars variables format with `toFixed(4)`.
  - Variables repeat across instruments: `withheld` twice, `stubbed` twice, `recalled` twice, `approx` four times. Lifting them to one per provider loses nothing, because each repeat is the same function.
- **T4. Provider code escapes the adapter's guard.**
  - Measured with a probe: a provided variable that returns an object with a throwing `then` getter escapes `adaptProvidedDeclaration`'s guard. The `then` check at `instrument-binding.ts:105-107` sits outside its `try`.
  - Today only provided instruments get the outer boundary (`configuration.ts:640-642`, keyed by `isProvidedName(declaration.name)`).
  - A custom or shipped instrument whose format names `$taiknr.x` would run provider code unwrapped, and that would take down the footer render.
- **T5. The bar cannot read a variable's text.**
  - `$contextPercent` renders `45.2%`, and `Number("45.2%")` is `NaN`.
  - `parseFloat("20.4k")` is `20.4`, so parsing the text would make the bar draw a display decision.
  - The numbers exist in the store: `contextUsage` and `totals` (`session-data-store.ts:32-33`).
- **T6. Threshold choice and the drawing disagree below zero today.** Measured:
  - `stateAt` with a reading of `-5` or `NaN` picks the top level.
  - `drawBar` draws 0 columns for both.
  - `stateAt(150)` and `stateAt(100)` agree.
  - Under R7 ("clamps", "isn't a number → 0"), a negative or `NaN` value draws 0, so the threshold at 0 should apply. The clamp needs one home that both the drawing and the state choice read: `thresholds.ts:72` and `bar.ts:23` each clamp on their own today.
- **T7. Two meanings move.** Measured on today's parser:
  - `$model.v2` parses as `model` followed by the text `.v2`. After R4 it is a variable `v2` in a namespace called `model`.
  - `$bar(percent)` parses as `$bar` followed by the text `(percent)`.
  - The clean break covers both, but `$model.v2` must not fail silently; S7 makes it warn.
- **T8. The notice gate keys on the instrument's name.**
  - `configuration.ts:648` turns the notice feed on only when a row places the instrument named `notice`.
  - A custom instrument naming `$notice` would never receive a notice.
- **T9. A blind rename breaks the notice.**
  - `$tokens` is both a context variable (renamed) and a notice kind's local value (not renamed).
  - It appears 5 times in `notice.ts`, 8 times in `docs/notices.md`, and in kind-format tests (`format.test.ts:403`, `:663-684`, `configuration.test.ts:1373-1384`).
  - `$cost` stays a shared name and also stays a kind-local value, with two meanings depending on whether it is written in `format` or `formats`. ADR 0012 allows that; the docs must say it.
- **T10. "Provider" is overloaded.**
  - `$provider` is the model's provider; `$provider.x` is a variable of an extension named `provider`.
  - The rulings themselves write `$provider.name` as the placeholder, and docs must not.
- **T11. Custom definitions must not enter the session registry.**
  - Jefferson's own names survive `clearProvided` (`startup.ts:91-94`, `registration.ts:72-80`).
  - A custom instrument registered as `jefferson.default.<name>` would leak into the next read, where the file may no longer define it.
  - Rows must resolve against the read's own definitions before the registry, or `unknownNames` warns about them.
- **T12. The option check runs before the format is parsed.**
  - `configuration.ts:451` checks keys against `declaration.options` before `ownValues` parses the format.
  - Options that come from what a format names need the parse first.
- **T13. "Required" invites a load-time type check.** R7's later sentences forbid one: `$bar(model)` is an empty bar, not a rejection.
- **T14. The sample provider's name cannot be written as a namespace.**
  - The published sample authors are told to copy is `extension: "sample-provider"` (`tests/fixtures/sample-provider/provider.mts:26`).
  - `$sample-provider.saved` reads as `$sample` followed by text.
  - The vet accepts any non-Jefferson string as a name (`registration-listener.ts:151`).
- **T15. A future shipped instrument can capture a custom name.** If Jefferson later ships an instrument under a name a user has customised, the user's entry starts configuring the shipped one, and its default label appears. This is minor, and only worth an ADR line.

---

## 4. The questions only Joel can answer

There are two, batched. Each is written for Joel, so it uses what he sees and types.

### Q1. Whether taiknr and your own footer settings get updated as part of this work

Once this ships, Jefferson stops accepting taiknr's current registration. taiknr's bar is written the old way, and its variables live inside each instrument. Your three taiknr rows would show placeholder text. Your own footer settings use three of the old names and the old bar, so the whole file would be refused and you'd see the placeholder row until it's rewritten.

The clean-break ruling said *"No one is using this"*, and your own setup is the one that is using it.

- **(a) Do both now.** A taiknr change in its own repository moves taiknr to the new shape, and your settings file is rewritten during the live check. Both land with this one.
  - Where it goes wrong:
    1. Jefferson's PR merges first.
    2. taiknr's PR is still in review.
    3. You restart pi from your checkouts.
    4. taiknr's three rows show placeholders and one warning until its PR merges.
- **(b) Ship Jefferson alone, and update taiknr later on its own card.**
  - Where it goes wrong:
    1. You pull the merged Jefferson and start pi.
    2. Your footer is the placeholder row, with a "rejected" warning.
    3. You rewrite your settings.
    4. The three taiknr rows still show placeholders, with a warning that taiknr was refused, until someone updates taiknr.
- **(c) Jefferson accepts taiknr's current shape alongside the new one for a while.**
  - Where it goes wrong:
    1. A later change edits the contract.
    2. It has to change two shapes and keep them in step.
    3. Nothing visible breaks; the cost is the second contract.

**My pick: (a).** Nothing is done until you've watched it work on the real thing, and your real footer includes taiknr's rows. (b) makes the live check show breakage, and (c) keeps a second contract the clean break was meant to avoid.

*Rests on:* the clean-break ruling (2026-11-30), taiknr's current registration, your `pi-jefferson.json`, and pi loading both projects from their checkouts.

### Q2. Which instruments can take thresholds, and what number they watch

Two of your rulings pull apart here.

- On 2026-11-25: *"only those that include a bar by default. If someone sticks a bar into an instrument besides any that are context-specific then it is just the default bar."*
- On 2026-11-30: `$bar(x)` exists *"so that anyone can make a bar show any amount of 'fullness' of whatever they desire"*, and the shipped instruments are *"built like custom ones."*

Today a threshold watches the context instrument's own percentage, even when no bar is drawn. A context format of `$percent` with a threshold at 90 that sets `$percent|error` turns the text red at 90% with no bar on screen. After this change no instrument owns a percentage. The only number is the one inside `$bar(…)`.

- **(1) Any instrument that draws `$bar(x)` takes thresholds, and they watch x.** That covers shipped instruments, yours, and an extension's that opts in. The 70 and 90 defaults reach every bar, as today. An instrument with no bar in any of its formats takes no thresholds, and writing thresholds there refuses the settings file with a message that says so.
  - Where it goes wrong:
    1. You set context's format to `$contextPercent`, with no bar.
    2. You add a threshold at 90 that sets `"format": "$contextPercent|error"`.
    3. You start pi.
    4. The settings file is refused, and the message says thresholds need a bar.

    To get red text at 90% you have to draw a bar. A context entry that writes thresholds but keeps the default format, which has no bar, is refused too.
- **(2) As (1), plus one new setting naming the variable the thresholds watch,** so text-only thresholds keep working without a bar.
  - Where it goes wrong:
    1. You draw `$bar(contextPercent)` and set the watched variable to `contextTokens`.
    2. The bar fills by percent, but its colour switches on a token count that is nearly always above 100.
    3. It sits at the top threshold.

    And every user now reads about one more key.
- **(3) Keep 2026-11-25 as written:** only context, and extensions that opt in, take thresholds.
  - Where it goes wrong:
    1. You build `llm` with `$bar(contextPercent)`.
    2. You write thresholds to colour it.
    3. The settings are refused, because `llm` takes no thresholds.

    Context also becomes the one instrument the code names, which "built like custom ones" rules out.

**My pick: (1).** Both rulings tie thresholds to the bar, it adds no setting (*"A user shouldn't have to configure any more than truly necessary"*), and nobody asked for the case it loses. It revises the 2026-11-25 "just the default bar" sentence, and that sentence is all it revises.

*Rests on:* both rulings quoted above, and the recorded but unquoted line "Thresholds compare against the number the bar draws."

---

## 5. What is settled and what stays open

### Settled here, with the source

- **S1. The model.**
  - Variables are a shared set: Jefferson's own over the store, and each provider's at the registration level, resolving over that provider's own fields only.
  - An instrument, whether shipped, provided or custom, is a name, a format and a label. It holds no variables of its own.
  - Fields stay the provider's inputs, never the shared names.
  - *Source:* R1, R2, R8, the 2026-11-16 providers ruling, and T3.
- **S2. Spelling.**
  - A variable name is `[A-Za-z0-9_]+`, optionally followed by one `.` and then a letter or digit (R4).
  - A second joined dot, as in `$a.b.c`, refuses, because there is one level (R2), by the strict-at-boundaries rule.
  - `$jefferson.x` refuses as unknown at read: no provider can claim `jefferson` (`registration-listener.ts:151`), and a bare name is the only spelling of Jefferson's own (R2).
  - A provider's own default format spells its variables with the namespace (`$taiknr.x`), because a bare name is Jefferson's (R2).
- **S3. Renames.**
  - The nine renames in R5, with no alias and no rename table in code. Its one home is the spec delta and the docs (R6).
  - The kind-local values stay local (R5; T9).
- **S4. `$bar(x)`.**
  - The argument is required, and a bare `$bar` refuses (R6, R7). Modifiers on it and a second bar stay refused (`format.ts:87-88`, `:127`).
  - It reads x's numeric reading, never its text (T5).
  - A known non-number, `null`, `NaN`, or a variable with no numeric reading draws 0, an empty track (R7). That matches today's `null`.
  - An unknown x blanks the instrument: it is a variable the format names (ADR 0020), and that keeps today's no-usage context behaviour.
  - The number is clamped to 0 to 100 once, and both the drawing and the state choice read it (R7; T6). This changes one approved behaviour: a negative or non-number value now picks the threshold at 0.
  - `$bar(` collides with nothing. Jefferson's grammar has no conditional groups, and `(` is plain text today (`format.ts` parse loop; T7). Chidi's Starship collision does not apply.
- **S5. A custom instrument is an `instruments` block entry under a bare name no shipped instrument has, and it must write a `format`.**
  - A bare name can never register later. Jefferson's own payload answers before the read (`registration-listener.ts:373-374`). So the reason behind ADR 0019's Jefferson-namespace clause, a late provider, no longer holds. Joel's own reason, *"only check them once we're aware of them"*, now covers a definition.
  - So `{"modle": {"label": ""}}` now rejects the file for writing no `format`, where today it is silent. A superseding ADR records the change.
  - Dotted keys stay provider settings, under ADR 0019 as written.
  - Writing a shipped name configures the shipped instrument, so no collision is possible (R1).
- **S6. Shipped instruments become definitions over the shared variables:** a name, a default format and a default label (R8).
  - `blank` keeps `fills` as a member the definition carries and the document never writes.
  - `blank` composes no data, no request asks users to stretch an instrument, and a document key would sit next to the bar's `fill` key with a confusingly close name ("Don't invent what we don't have to").
  - `blank` stays the fallback.
- **S7. When a fault is found depends on what it depends on.**
  - A name of Jefferson's that is wrong in a custom or shipped instrument rejects the whole document at read.
  - Anything that turns on a provider's registration is checked when that provider registers, in either load order, and refuses that instrument alone. That covers a provider variable, a `|name` after one, and `$bar(ext.x)`.
  - *Source:* J1(b); ADR 0019; the load-order invariant at `configuration.ts:664`.
  - A placed instrument naming a namespace that is still unregistered when startup completes gets one warning (ADR 0019's row rule, `startup.ts:59-68`). That catches T7's `$model.v2`.
- **S8. Every instrument that names a provider variable runs inside the outer boundary** (T4; DEC-9).
- **S9. A provider still opts in to `thresholds` and `fill`** (2026-11-25, which 2026-11-30 did not revise).
- **S10. No `shownUntil` for provider variables** (2026-11-16 follow-up).
- **S11. An extension name the format language cannot spell is refused at registration with one warning,** and the sample provider is renamed (T14).
  - R2's *"whatever a provider declares as their name"* chooses the namespace's source and says nothing about characters.
  - The approved name rule (R4) and the users-first-then-providers order decide the rest.
- **S12. No new session data.** Chidi §3 finds what Jefferson reads complete against pi 1.4.0, and no ruling asks for more.
- **S13. Unknown names reject at load,** unlike every tool Chidi surveyed. That is Jefferson's standing whole-document rule, and R7's gloss restates it.

### Open for the council and the design

- **O1. Where Jefferson's shared variables live in source.** It must be a part under the ADR 0005/0009 frame, not another file dropped into the tree. The design also has to say how `format.ts` reads a set of variables instead of a declaration within the import rules.
- **O2. The variable's shape and the contract that changes with it.**
  - A variable has text; optional forms; an optional foreground; an optional numeric reading, plus room for a boolean (spinner card); a composed set (`$notice`); and timing (`$notice` only).
  - The new registration-level `variables`, and what a provided instrument's declaration keeps.
- **O3. What a provider's default format may name.** My lean is its own variables and Jefferson's, so the vet stays synchronous at arrival (`instrument-binding.ts:289`). A user can still compose across providers in their own instruments.
- **O4. `$notice` on any instrument.**
  - `formats` goes on any instrument that names it.
  - Where `seconds` lives (one datum, one visible time; Joel's file writes it on `notice`).
  - The gate (T8).
  - Whether a format may name two composed variables, whose kind keys would collide.
- **O5. One bar variable per instrument across all its states,** with my lean to refuse two different `$bar(x)` arguments. DEC-6's slot reads that variable, and DEC-8's read rule re-bases on it. This depends on Q2.
- **O6. Options that come from what the formats name,** and the order of option check and parse (T12).
- **O7. The scope and sentence of a provider variable's fault,** keeping one fault per session (`faults.ts`).
- **O8. How the delayed check is triggered.** Today a watch is keyed by an instrument name (`registration.ts:64`). The check needs a watch keyed by namespace; `hasRegistration` exists (`:61`).
- **O9. Custom names in rows:** the full-name spelling, and resolving the read's own definitions before the registry (T11).
- **O10. One home in the spec delta for the 17-name table.**
- **O11. The ADRs:** amend or supersede 0010, 0012, 0019, 0020 and 0022, and add a new ADR for the data, variables and instruments model.

### Prototypes

None requested. Every open item can be settled from source, and no answer turns on behaviour that only a build would show.

### What this pass did not cover

- I searched the four living specs and `docs/`, but did not read them in full.
- I did not read the brain card.
- I did not run taiknr's tests or read its use cases beyond the declaration and the bus adapter.
- I did not check whether Joel's live check of PR #26 is producing changes.
- Oh My Posh's behaviour stays unconfirmed, as in Chidi's report.